// `npx tsx scripts/maps/map2dStatic.ts --out <dir>`: the items of design map-2d U5 §C that need no page: C1 (every file of the
// 2D map <= 300 lines), C5 (what changed in the classic drawing since before U5) and C6 (`npm run build` + `npm run verify:build`:
// only the two FXAAShader URLs may be left; no `m2d` / `art_inbox` in the JS; and the same build with the DEV condition taken out of
// the gate does contain them, i.e. the check can go red). The gate file is edited for that one build and put back at once.
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const arg = (name: string, fallback: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 && process.argv[i + 1] ? process.argv[i + 1]! : fallback;
};
const OUT = arg('out', join(process.cwd(), 'art_inbox', 'agent-loop', 'map-2d', 'U5i', 'v1', 'build'));
const LEAK = /art_inbox|["'`]m2d["'`]/g;
const GATE = 'src/areas/adventure/scene/map2d/map2dGate.ts';
const results: { step: string; pass: boolean; detail: Record<string, unknown> }[] = [];
const report = (step: string, pass: boolean, detail: Record<string, unknown>) => {
  results.push({ step, pass, detail });
  console.log(`${pass ? 'PASS' : 'FAIL'} ${step} ${JSON.stringify(detail)}`);
};
const git = (...args: string[]) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 64 << 20 });
const run = (cmd: string, args: string[]) => spawnSync(cmd, args, { encoding: 'utf8', shell: true, maxBuffer: 64 << 20 });

const walk = (dir: string): string[] => readdirSync(dir).flatMap((n) => (statSync(join(dir, n)).isDirectory() ? walk(join(dir, n)) : [join(dir, n)]));
/** Text of every .js file under a folder that matches the pattern, as [file, count]. */
const grepJs = (dir: string, re: RegExp) => walk(dir).filter((f) => f.endsWith('.js')).map((f) => [f, (readFileSync(f, 'utf8').match(re) ?? []).length] as const).filter(([, n]) => n > 0);

function lines() {
  const files = git('ls-files', '-co', '--exclude-standard', 'src/areas/adventure/scene/map2d', 'src/areas/adventure/logic/map2d', 'src/app/devMap2d.ts', 'scripts/maps', 'electron', 'tests/unit').split('\n').filter((f) => /map2d|devUrl/i.test(f) && /\.(ts|mjs)$/.test(f));
  const long = files.map((f) => [f, readFileSync(f, 'utf8').split('\n').length - 1] as const).filter(([, n]) => n > 300);
  report('C1_files_le_300_lines', long.length === 0, { filesChecked: files.length, over300: long });
}

/** C5: the classic drawing's code and terrain since 52f8cc33 (before U5): what could change a classic picture. */
function classic() {
  const code = git('diff', '--stat', '52f8cc33', 'HEAD', '--', 'src/areas/adventure/scene', ':!src/areas/adventure/scene/map2d').trim().split('\n');
  const old = (JSON.parse(git('show', '52f8cc33:content/adventure/maps.json')) as { maps: { id: string; terrain: string[] }[] }).maps.find((m) => m.id === 'map_forest_deep')!;
  const now = (JSON.parse(readFileSync('content/adventure/maps.json', 'utf8')) as { maps: { id: string; terrain: string[] }[] }).maps.find((m) => m.id === 'map_forest_deep')!;
  let changed = 0;
  now.terrain.forEach((row, y) => [...row].forEach((c, x) => { if (c !== old.terrain[y]![x]) changed += 1; }));
  const files = code.slice(0, -1).map((l) => l.trim().split(/\s+/)[0]!);
  report('C5_classic_changes_since_pre_U5', true, { classicSceneFilesChanged: files, terrainTilesChangedOnDeepForest: changed, note: 'no render of the pre-U5 commit: the diff of the classic drawing code and the terrain is what could change a classic P1 picture' });
}

function build() {
  const b = run('npm', ['run', 'build']);
  report('C6_build', b.status === 0, { exit: b.status, tail: (b.stdout + b.stderr).trim().split('\n').slice(-4) });
  const v = run('npm', ['run', 'verify:build']);
  const problems = (v.stdout + v.stderr).split('\n').filter((l) => /^\s{2}\S/.test(l));
  const other = problems.filter((l) => !/fxaa/i.test(l));
  report('C6_verify_build', other.length === 0 && problems.length <= 2, { exit: v.status, problems, notFXAAShader: other });
  // What would show the flag or the pack to a player: the folder name and the flag as a string. The code's own names (m2dTextures, the texture
  // prefix) stay in the JS as unreachable code behind import.meta.env.DEV; they are counted apart.
  const re = LEAK;
  const hits = grepJs('dist', re).concat(grepJs('dist-electron', re));
  const names = grepJs('dist', /m2d/g).concat(grepJs('dist-electron', /m2d/g));
  report('C6_dist_has_no_m2d_or_art_inbox', hits.length === 0, { leakFiles: hits.length, hits: hits.slice(0, 5), unreachableNamesWithM2d: names.map(([f, n]) => f + ':' + n) });
}

/** The red test: the same build with the DEV condition out of the gate must contain `m2d` (the file is put back at once). */
function mutate() {
  const original = readFileSync(GATE, 'utf8');
  const mutated = original.replaceAll('import.meta.env.DEV', 'true');
  const dir = join(tmpdir(), 'sobi-m2d-mutated-build');
  try {
    writeFileSync(GATE, mutated);
    const b = run('npx', ['vite', 'build', '--outDir', JSON.stringify(dir), '--emptyOutDir']);
    const hits = grepJs(dir, LEAK);
    report('C6_mutated_build_goes_red', b.status === 0 && mutated !== original && hits.length > 0, { exit: b.status, replaced: original.split('import.meta.env.DEV').length - 1, filesWithM2d: hits.length });
  } finally {
    writeFileSync(GATE, original);
  }
  report('C6_gate_restored', readFileSync(GATE, 'utf8') === original && git('status', '--porcelain', '--', GATE).trim() === '', { file: GATE });
}

mkdirSync(OUT, { recursive: true });
const only = arg('only', '');
for (const [name, fn] of [['lines', lines], ['classic', classic], ['build', build], ['mutate', mutate]] as const) if (!only || only === name) fn();
writeFileSync(join(OUT, 'static.json'), JSON.stringify(results, null, 1));
if (results.some((r) => !r.pass)) process.exitCode = 1;
