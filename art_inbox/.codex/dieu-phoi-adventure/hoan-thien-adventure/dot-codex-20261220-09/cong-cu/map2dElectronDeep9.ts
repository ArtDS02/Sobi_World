// `npx tsx scripts/maps/map2dElectronDeep.ts --out <dir> [--steps a,b] [--port 9333] [--userData <name in temp>]`: the Deep Forest
// of the 2D map in the real Electron window of `npm run dev:desktop -- --m2d` (design map-2d U5 §B9). It makes the throw-away save,
// starts the window with a debugging port, times its load, runs `map2dDeep.ts --cdp <port>` on it, then C3's second half: the window
// closed (WM_CLOSE, as its X button) right after the party stopped must leave run.x / run.y where the party stood. ANIM_GPU=high | low
// picks the adapter. Ports 5174 and --port must be free. The save folder has to be inside the temp folder (never a player's).
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { hasRun, openGame, readRun, sleep, teleport, type Env, type Session } from '../../../../../../scripts/maps/gameForestSteps';
import { killApp, launchApp, LOAD_MS, tempUserData, type App } from '../../../../../../scripts/maps/map2dElectronApp';
import { DEEP, gameState } from '../../../../../../scripts/maps/map2dDeepKit';
import { adapter, mapOf, prepareSave, waitInPage } from '../../../../../../scripts/maps/map2dPilotKit';

const arg = (name: string, fallback: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 && process.argv[i + 1] ? process.argv[i + 1]! : fallback;
};
const USER = tempUserData(arg('userData', join(tmpdir(), 'sobi-m2d5-electron')));
const OUT = arg('out', join(process.cwd(), 'art_inbox', 'agent-loop', 'map-2d', 'U5i', 'v1', 'electron'));
const PORT = arg('port', '9333');
const STEPS = arg('steps', 'p1,p13,save,perf,cycles,noflag');
const DEV = 'http://localhost:5174/';
const BASE = `${DEV}?dev&m2d`;
const errors: string[] = [];
const steps: Env['steps'] = [];
const report = (step: string, pass: boolean, detail: Record<string, unknown>) => {
  steps.push({ step, pass, detail });
  console.log(`${pass ? 'PASS' : 'FAIL'} ${step} ${JSON.stringify(detail)}`);
};
const env = { base: BASE, view: 'classic', out: OUT, save: join(USER, 'saves', 'save.json'), errors, steps, loadMs: LOAD_MS } as unknown as Env;
const launch = () => launchApp({ user: USER, map2d: true, flag: '--m2d', port: Number(PORT), errors });
const sessionOf = (app: App): Session => ({ context: app.context, page: app.page });

async function closeCleanly(app: App) {
  const closed = await app.close();
  if (!closed.ok) throw new Error(`the window did not close cleanly: ${JSON.stringify(closed.detail)}`);
}

async function prepare() {
  if (existsSync(env.save) && hasRun(env)) return;
  await prepareSave({ env }, {
    firstRun: async () => closeCleanly(await launch()),
    startTrip: async () => {
      const app = await launch();
      await openGame(env, sessionOf(app), false);
      await closeCleanly(app);
    },
  });
}

/** The deep-forest steps over CDP; resolves with their exit code. */
const runSteps = () =>
  new Promise<number>((done) => {
    const args = ['tsx', 'art_inbox/.codex/dieu-phoi-adventure/hoan-thien-adventure/dot-codex-20261220-09/cong-cu/map2dDeep9.ts', '--cdp', PORT, '--base', BASE, '--userData', USER, '--out', OUT, '--steps', STEPS];
    const child = spawn('npx', args.map((a) => (/[&\s]/.test(a) ? `"${a}"` : a)), { stdio: 'inherit', shell: true, env: process.env });
    child.on('exit', (code) => done(code ?? 1));
  });

async function main() {
  mkdirSync(OUT, { recursive: true });
  console.log(`test save folder: ${USER}; ANIM_GPU=${process.env.ANIM_GPU ?? 'unset'}`);
  writeFileSync(join(USER, 'settings.json'), existsSync(join(USER, 'settings.json')) ? (await import('node:fs')).readFileSync(join(USER, 'settings.json'), 'utf8') : JSON.stringify({ mapView: 'classic' }));
  writeFileSync(join(USER, 'window-state.json'), JSON.stringify({ width: 1616, height: 959, maximized: false }));
  await prepare();
  const started = Date.now();
  const app = await launch();
  const loadSeconds = Math.round((Date.now() - started) / 1000);
  console.log(`Electron load: ${loadSeconds} s from the start to the plaza; adapter ${await adapter(app.page)}`);
  // Count at the end of leave(), before the incoming renderer installs its own m2d textures.
  await app.page.route('**/map2dRenderer.ts*',async route=>{
    const res=await route.fetch();
    const text=await res.text();
    const needle='removePackTextures(this.scene.textures);';
    if (!text.includes(needle)) console.log('no leave probe');
    await route.fulfill({response:res,body:text.replace(needle,needle+'(window.__left??=[]).push(this.scene.textures.getTextureKeys().filter(k=>k.startsWith("m2d:")).length);')});
  }, {times:1});
  const code = await runSteps();
  report('deep_steps_over_cdp', code === 0, { exit: code, steps: STEPS });
  // C3, second half: the window closed as soon as the party has stopped.
  const spawn0 = mapOf(DEEP).spawn;
  teleport(env, DEEP, spawn0.x, spawn0.y, 'right');
  await openGame(env, sessionOf(app), false);
  await waitInPage(app.page, 'window.map2dGame && window.map2dGame.state().active', 90_000);
  await app.page.keyboard.down('KeyD');
  await app.page.waitForTimeout(1200);
  await app.page.keyboard.up('KeyD');
  await app.page.waitForTimeout(250);
  const s = await gameState(app.page);
  const closed = await app.close();
  const run = readRun(env);
  report('C3_flush_on_close', closed.ok && run.mapId === DEEP && Math.abs(run.x - s.x) <= 1 && Math.abs(run.y - s.y) <= 1, { party: [Math.round(s.x * 10) / 10, Math.round(s.y * 10) / 10], save: [Math.round(run.x * 10) / 10, Math.round(run.y * 10) / 10], close: closed.detail });
  await sleep(500);
  writeFileSync(join(OUT, 'summary.json'), JSON.stringify({ loadSeconds, gpu: process.env.ANIM_GPU ?? 'unset', steps: steps.map((x) => `${x.step}:${x.pass ? 'PASS' : 'FAIL'}`), errors }, null, 1));
  if (errors.length > 0 || steps.some((x) => !x.pass)) process.exitCode = 1;
}

main().catch((e: unknown) => {
  console.error(e);
  killApp();
  process.exit(1);
});
