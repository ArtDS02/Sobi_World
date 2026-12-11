import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [source, output] = process.argv.slice(2);
if (!source || !output) throw new Error('Usage: node summarize_boar_benchmark.mjs <run directory> <output directory>');
const MiB = 1024 * 1024;
const oldKeys = ['skin', 'skin_attack', 'skin_cast', 'skin_hurt', 'skin_ko', 'skin_victory']
  .map((suffix) => 'rig_pig_boar_' + suffix);
const load = (dir) => {
  const log = readdirSync(dir).find((name) => name.startsWith('benchmark-'));
  return JSON.parse(readFileSync(join(dir, log, 'capture.json'), 'utf8'));
};
const median = (values) => {
  const sorted = [...values].sort((a, b) => a-b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
};
const p95 = (values) => [...values].sort((a, b) => a-b)[Math.ceil(values.length * 0.95) - 1];
const mem = (sample, field, filter) => {
  const rows = sample.electron.filter(filter);
  return rows.length && rows.every((m) => Number.isFinite(m.memory[field]))
    ? rows.reduce((sum, m) => sum + m.memory[field] / 1024, 0) : null;
};
const all = readdirSync(source).filter((name) => /^run-\d+$/.test(name)).sort().map((name) => {
  const { benchmark: b, gpu, errors } = load(join(source, name));
  if (!b || errors.length || b.actions.length !== 3) throw new Error('Incomplete benchmark: ' + name);
  const samples = b.actions.flatMap((a) => a.frames.deltas);
  const actionSpan = b.actions.reduce((sum, a) => sum + a.frames.ms, 0);
  const rendererMemory = (sample, field = 'privateBytes') => mem(sample, field, (m) => m.renderer);
  const gpuMemory = (sample) => mem(sample, 'workingSetSize', (m) => m.type === 'GPU');
  const end = b.actions.at(-1).memory;
  const readyKey = b.mode === 'cutout' ? ['rig_pig_boar_cutout'] : oldKeys;
  if (readyKey.some((key) => !Object.hasOwn(b.entry.textureTimes, key))) throw new Error('Missing ready textures: ' + name);
  return {
    name, gpu, ...b,
    summary: {
      fps: samples.length * 1000 / actionSpan, p95Ms: p95(samples), frameIntervals: samples.length, seconds: actionSpan / 1000,
      clickToFirstStageMs: b.entry.firstBattle,
      clickToFirstRigMs: b.entry.modes[b.mode],
      stageToFirstRigMs: b.entry.modes[b.mode]-b.entry.firstBattle,
      stageToRequiredTexturesMs: Math.max(...readyKey.map((k) => b.entry.textureTimes[k]))-b.entry.firstBattle,
      clickToAllObservedBoarTexturesMs: Math.max(...Object.values(b.entry.textureTimes)),
      boarPNGsMiB: b.textureRows.reduce((sum, t) => sum + t.pngBytes / MiB, 0),
      boarTexturesRgbaMiB: b.textureRows.reduce((sum, t) => sum+t.rgbaMiB, 0),
      rendererPrivateBaseMiB: rendererMemory(b.baseline),
      rendererPrivateLoadedMiB: rendererMemory(b.loaded),
      rendererPrivateEndMiB: rendererMemory(end),
      rendererPrivateDeltaMiB: rendererMemory(end) === null ? null : rendererMemory(end)-rendererMemory(b.baseline),
      rendererWorkingSetEndMiB: rendererMemory(end, 'workingSetSize'),
      gpuProcessWorkingSetEndMiB: gpuMemory(end),
      jsUsedHeapEndMiB: end.heap.usedSize / MiB,
    },
  };
});

if (all.length < 4) throw new Error('At least two runs per variant are required');
const scenario = ({ actions }) => actions.map(({ name, state }) => ({ name, key: state.key, motion: state.motion, actors: state.actors.map(({ id, art }) => [id, art]) }));
const canonical = JSON.stringify(scenario(all[0]));
for (const run of all) if (JSON.stringify(scenario(run)) !== canonical) throw new Error('Combat inputs or responses differed in ' + run.name);
const groups = Object.fromEntries(['legacy','cutout'].map((mode) => {
  const runs = all.filter((r) => r.mode === mode);
  const fields = Object.keys(runs[0].summary).map((key) => {
    const vals = runs.map((r) => r.summary[key]).filter(Number.isFinite);
    return [key, vals.length ? { median: median(vals), min: Math.min(...vals), max: Math.max(...vals) } : null];
  });
  return [mode, {
    runs: runs.length,
    bothTextureSets: runs.filter((r) => r.cutoutPresent && r.legacyPresent.length === oldKeys.length).length,
    textureKeysAtEnd: runs.map((r) => r.resident.textures),
    metrics: Object.fromEntries(fields),
  }];
}));

const report = {
  method: {
    resolution: '1280x720', renderer: 'Phaser WebGL on Electron',
    fixture: 'Same isolated save, Rift floor one, identical seed and verified action/response timeline.',
    sequence: 'Guard, basic attack, Gai Độc. Real UI, fixed observation windows with native frame clock.',
    timing: 'From final entry click or first rendered battle frame to first visible requested rig.',
    memory: 'Electron OS process snapshots and CDP heap. Texture RGBA allocation is an estimate from resident texture dimensions.',
  },
  groups, runs: all,
};
mkdirSync(output, { recursive: true });
writeFileSync(join(output, 'benchmark.json'), JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(groups, null, 2));
