// `npx tsx scripts/maps/map2dElectron.ts --out <dir>` plays the layered 2D map pilot in the real Electron window of
// `npm run dev:desktop -- --map2d` (design map-2d U3 §B3): the pilot opens, the save checks C2 / C5 / C8, the window
// closed with the pilot open, a restart, the frame rate (ANIM_GPU=high | low picks the adapter; unset = the system's
// own choice), and the run without the flag. One window at a time; ports 5174 and --port (9333) must be free.
// Loading the dev build in Electron takes minutes, so a run is cut into steps: `--only open|save|fps|noflag` (without
// it, all of them in that order). `--prepare` only makes the test save when it has no trip yet.
// The save folder is --userData (default <temp>/sobi-m2d-electron) and has to be inside the temp folder.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parsePack, type Pack } from '../../src/areas/adventure/logic/map2d/pack';
import { hasRun, openGame, readRun, type Env, type Session } from './gameForestSteps';
import { killApp, launchApp, LOAD_MS, tempUserData, type App } from './map2dElectronApp';
import { fpsChecks } from './map2dPilotFps';
import { adapter, openPilot, prepareSave, state, storage, type Ctx, type Report } from './map2dPilotKit';
import { saveChecks } from './map2dPilotSave';
import { pointsOf } from './map2dPilotView';

const arg = (name: string, fallback: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 && process.argv[i + 1] ? process.argv[i + 1]! : fallback;
};
const has = (name: string) => process.argv.includes(`--${name}`);
const USER = tempUserData(arg('userData', join(tmpdir(), 'sobi-m2d-electron')));
const OUT = arg('out', join(process.cwd(), 'art_inbox', 'map2d_pilot', 'electron'));
const PORT = Number(arg('port', '9333'));
const PACK = '/art_inbox/.codex/map-2d/game-thu';
const DEV = 'http://localhost:5174/';
const WINDOW = { width: 1616, height: 959, maximized: false };

const errors: string[] = [];
const steps: Env['steps'] = [];
const report: Report = (step, pass, detail) => {
  steps.push({ step, pass, detail });
  console.log(`${pass ? 'PASS' : 'FAIL'} ${step} ${JSON.stringify(detail)}`);
};
// No browser of Playwright's own here: the shared steps are always given the Electron window's page.
const env = { base: `${DEV}?dev&map2d`, view: 'classic', out: OUT, save: join(USER, 'saves', 'save.json'), errors, steps, loadMs: LOAD_MS } as unknown as Env;
const ctx: Ctx = { env, report, user: USER, packDir: join(process.cwd(), PACK) };

const launch = (map2d = true) => launchApp({ user: USER, map2d, port: PORT, errors });
const sessionOf = (app: App): Session => ({ context: app.context, page: app.page });
/** The game in this window, on the trip's map: a window just started is used as it is, otherwise the page is loaded again. */
async function walkIn(app: App) {
  const loaded = app.untouched && app.loaded === env.base;
  app.untouched = false;
  return openGame(env, sessionOf(app), loaded);
}

async function closeCleanly(app: App) {
  const closed = await app.close();
  if (!closed.ok) throw new Error(`the window did not close cleanly: ${JSON.stringify(closed.detail)}`);
}

/** A new test folder starts on the classic map under the pilot (the lighter one), as the browser runs do. */
function prepareSettings() {
  const file = join(USER, 'settings.json');
  if (!existsSync(file)) writeFileSync(file, JSON.stringify({ mapView: 'classic' }));
}

const prepare = () =>
  prepareSave(ctx, {
    firstRun: async () => closeCleanly(await launch()),
    startTrip: async () => {
      const app = await launch();
      await walkIn(app);
      await closeCleanly(app);
    },
  });

/** §B3 1: what main.ts loaded carries the flags, the hook is there and F8 opens the pack. */
async function openCheck() {
  const app = await launch();
  const { page } = app;
  const hook = await page.evaluate('typeof window.map2dPilot');
  await walkIn(app);
  console.log(`GPU adapter: ${await adapter(page)}`);
  const s = await openPilot(page);
  await page.screenshot({ path: join(OUT, 'e1_electron_open.png') });
  const size = await page.evaluate('[innerWidth, innerHeight]');
  report('E1_open', app.loaded === env.base && hook === 'object' && s.ready && s.packError === '' && s.m2dTextures > 0, { loadedByMain: app.loaded, hook, ready: s.ready, packError: s.packError, m2dTextures: s.m2dTextures, followers: s.followers, innerSize: size, userData: app.userData });
  await closeCleanly(app);
}

/** §B3 2: C2, C5, C8 in Electron, then the window closed with the pilot open, then a restart. */
async function electronSaveChecks() {
  const app = await launch();
  await saveChecks(ctx, {
    open: () => walkIn(app),
    // The desktop game keeps its settings in settings.json; localStorage is compared too.
    settings: async (page) => JSON.stringify({ localStorage: await storage(page), settingsFile: readFileSync(join(USER, 'settings.json'), 'utf8') }),
    marker: 'mapView',
    quit: () => app.close(),
  });
  const kept = readRun(env);
  const again = await launch();
  await walkIn(again);
  await again.page.waitForTimeout(3500);
  const now = readRun(env);
  const s = await state(again.page);
  report('E2_restart_after_close', !s.open && now.mapId === kept.mapId && now.x === kept.x && now.y === kept.y, { savedAtClose: { mapId: kept.mapId, x: kept.x, y: kept.y }, afterRestart: { mapId: now.mapId, x: now.x, y: now.y }, pilotOpen: s.open });
  await closeCleanly(again);
}

/** §B3 3: the pilot's frame rate in the window, and the trial page's in the same window. */
async function electronFps(pack: Pack) {
  const app = await launch();
  const { page } = app;
  const stay = async () => undefined;
  await fpsChecks(ctx, pointsOf(pack), {
    onPilot: async () => {
      await walkIn(app);
      return { page, close: stay };
    },
    onTrial: async () => {
      await page.goto(`${DEV}tools/map2d/trial.html?pack=${PACK}`);
      await page.waitForFunction('window.trial && window.trial.state().fps > 0', undefined, { timeout: 60_000 });
      await page.waitForTimeout(2500);
      return { page, close: stay };
    },
    trialFirst: has('trialFirst'),
  });
  // Back on the game, so that closing the window goes through its flush.
  await walkIn(app);
  await closeCleanly(app);
}

/** §B3 4: `npm run dev:desktop` without the flag loads the plain address and has nothing of the pilot. */
async function noFlag() {
  const app = await launch(false);
  const { page } = app;
  env.base = DEV;
  await walkIn(app);
  await page.keyboard.press('F8');
  await page.waitForTimeout(2000);
  const hook = await page.evaluate('typeof window.map2dPilot');
  await page.screenshot({ path: join(OUT, 'e4_no_flag_after_f8.png') });
  const requests = app.requests();
  report('E4_no_flag', app.loaded === DEV && hook === 'undefined' && requests > 100 && app.pilotRequests.length === 0, { loadedByMain: app.loaded, hook, requestsSeen: requests, pilotFilesAsked: app.pilotRequests });
  await closeCleanly(app);
}

async function main() {
  console.log(`test save folder: ${USER}`);
  prepareSettings();
  if (has('prepare')) {
    if (existsSync(env.save) && hasRun(env)) console.log('the test save already has a trip under way: left as it is');
    else await prepare();
    console.log('test save ready');
    return;
  }
  mkdirSync(OUT, { recursive: true });
  writeFileSync(join(USER, 'window-state.json'), JSON.stringify(WINDOW));
  await prepare();
  const result = parsePack(JSON.parse(readFileSync(join(ctx.packDir, 'scene.json'), 'utf8')));
  if (!result.ok) throw new Error(`pack ${PACK}: ${result.reason}`);
  const all: [string, () => Promise<void>][] = [['open', openCheck], ['save', electronSaveChecks], ['fps', () => electronFps(result.pack)], ['noflag', noFlag]];
  const only = arg('only', '');
  const chosen = all.filter(([name]) => !only || name === only);
  if (chosen.length === 0) throw new Error(`--only ${only}: not a step (${all.map(([n]) => n).join(', ')})`);
  for (const [, run] of chosen) await run();
  console.log(JSON.stringify({ userData: USER, errors, steps: steps.map((s) => `${s.step}:${s.pass ? 'PASS' : 'FAIL'}`) }, null, 2));
  if (errors.length > 0 || steps.some((s) => !s.pass)) process.exitCode = 1;
}

main().catch((e: unknown) => {
  console.error(e);
  killApp();
  process.exit(1);
});
