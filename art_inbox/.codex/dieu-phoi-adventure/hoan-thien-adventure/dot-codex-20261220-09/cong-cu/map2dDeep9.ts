// `npx tsx scripts/maps/map2dDeep.ts --base "http://localhost:5197/?dev&m2d" --userData <dir the dev server was started with>
// --out <dir> --gpu` plays the Deep Forest drawn by the layered 2D map (src/areas/adventure/scene/map2d/, flag ?dev&m2d) in the
// real game on the Vite dev server (`UNIN_USER_DATA=<dir> npx vite --port 5197 --strictPort`; ANIM_GPU=high | low). Review points
// are computed from maps.json and the pack (map2dDeepKit.ts). It prints PASS / FAIL per step with its numbers and the GPU adapter;
// a FAIL or a page error exits 1. `--steps p1,p2p3,p13,battle,edges,leave,noflag,fps,foes,water,fall,state` runs some of them (default all);
// `--fpsOnly` = `--steps perf` (the frame rate at every review point); `--cdp <port>` plays the same steps on the window of
// `npm run dev:desktop -- --m2d --remote-debugging-port=<port>` (map2dElectronDeep.ts starts it) with `--userData <its userData>`; `--loadMs <ms>` gives a slow machine longer per page load. Later units add their steps to STEPS.
// It only ever edits the throw-away save of the folder given (never a player's).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { packBaseOf } from '../../../../../../src/areas/adventure/logic/map2d/flag';
import { tileCenter } from '../../../../../../src/areas/adventure/logic/maps';
import type { Browser } from '@playwright/test';
import { openBrowser } from '../../../../../../scripts/anim-review/lib/session';
import { fps, hasRun, here, litShare, openGame, readRun, requireTempDir, shot, sleep, teleport, unlockWayBack, waitRun, type Env, type Session } from '../../../../../../scripts/maps/gameForestSteps';
import { DEEP, gameState, hasHook, loadDeep, overview, placeAt, pointsOf, type Deep } from '../../../../../../scripts/maps/map2dDeepKit';
import { MAPS } from '../../../../../../src/areas/adventure/logic/config/content';
import { foeStep } from '../../../../../../scripts/maps/map2dFoeStep';
import { waterStep } from '../../../../../../scripts/maps/map2dWaterStep';
import { fallStep } from '../../../../../../scripts/maps/map2dFallStep';
import { stateStep } from '../../../../../../scripts/maps/map2dStateStep';
import { edgeStep } from '../../../../../../scripts/maps/map2dEdgeStep';
import { resetDeep } from '../../../../../../scripts/maps/map2dStateKit';
import { adapter, assertTestSave, mapOf, prepareSave, waitInPage } from '../../../../../../scripts/maps/map2dPilotKit';
import { connectElectron, type Electron } from '../../../../../../scripts/maps/map2dCdp';
import { denseStep, greyStep, p11Step, saveStep, walkStep, type AcceptApi } from '../../../../../../scripts/maps/map2dAcceptStep';
import { classicWalkStep, cyclesStep, perfStep } from '../../../../../../scripts/maps/map2dPerfStep';
import { table } from '../../../../../../scripts/maps/map2dAcceptTable';

const arg = (name: string, fallback: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 && process.argv[i + 1] ? process.argv[i + 1]! : fallback;
};
const has = (name: string) => process.argv.includes(`--${name}`);
const BASE = arg('base', 'http://localhost:5197/?dev&m2d');
const USER = arg('userData', '');
const OUT = arg('out', join(process.cwd(), 'art_inbox', 'map2d_pilot', 'u5f'));
const ORIGIN = new URL(BASE).origin;
const CDP = arg('cdp', '');
const PACK = '/art_inbox/.codex/dieu-phoi-adventure/hoan-thien-adventure/dot-codex-20261220-09/map_forest_deep/web';

interface Ctx { env: Env; deep: Deep; session: Session | null; gpu: string; report: (step: string, pass: boolean, detail: Record<string, unknown>) => void }
type Step = (ctx: Ctx) => Promise<void>;

const round = (n: number, d = 3) => Number(n.toFixed(d));
const picture = (ctx: Ctx, page: Page, name: string) => shot({ ...ctx.env, view: 'm2d' }, page, name);

/** The walk's HUD is left out of a picture of the map itself (it stays for the one picture that shows it). */
const hud = (page: Page, show: boolean) =>
  page.evaluate(`(() => { let s = document.getElementById('m2d-hud'); if (!s) { s = document.createElement('style'); s.id = 'm2d-hud'; document.head.append(s); } s.textContent = ${show ? "''" : "'.adventure-ui { visibility: hidden !important; } .c-devtools { display: none !important; }'"}; })()`);
const ready = (page: Page) => waitInPage(page, 'window.map2dGame && window.map2dGame.state().active', 90_000);

/** Every group stands again (a battle won in an earlier run is kept in the save): the page must be closed. */
function restoreGroups(env: Env) {
  const save = JSON.parse(readFileSync(env.save, 'utf8')) as { areas: { sobi_adventure: { run: { defeated?: string[] } } } };
  save.areas.sobi_adventure.run.defeated = [];
  writeFileSync(env.save, JSON.stringify(save));
}

/** A page of the trip at the Deep Forest's spawn, drawn by the 2D map (the game is closed and opened again: the save file is the teleport). */
async function deepPage(ctx: Ctx, tile = ctx.deep.map.spawn, facing = 'right'): Promise<Page> {
  if (!ctx.session) {
    restoreGroups(ctx.env);
    teleport(ctx.env, DEEP, tile.x, tile.y, facing);
    ctx.session = await openGame(ctx.env);
    console.log(`GPU adapter: ${await adapter(ctx.session.page)}`);
    if ((await ready(ctx.session.page)) === null) throw new Error('the 2D map never became active (see the page errors)');
    await ctx.session.page.waitForTimeout(1500);
  }
  return ctx.session.page;
}

async function closeSession(ctx: Ctx) {
  await ctx.session?.context.close();
  ctx.session = null;
  await sleep(1500);
}

const p1: Step = async (ctx) => {
  const page = await deepPage(ctx);
  await hud(page, true);
  await picture(ctx, page, 'p1_with_hud');
  await hud(page, false);
  const s = await gameState(page);
  const png = await picture(ctx, page, 'p1_spawn');
  const spawn = ctx.deep.map.spawn;
  const at = tileCenter(ctx.deep.map, spawn.x, spawn.y);
  ctx.report('P1_spawn', s.active && s.m2dTextures > 0 && s.failed.length === 0 && Math.hypot(s.x - at.x, s.y - at.y) <= 40 && litShare(png) >= 0.85, { mapId: s.mapId, spawnTile: spawn, at: [Math.round(s.x), Math.round(s.y)], litShare: round(litShare(png)), m2dTextures: s.m2dTextures, loadMs: s.loadMs, buildMs: s.buildMs });
};

const p2p3: Step = async (ctx) => {
  const page = await deepPage(ctx);
  const at = pointsOf(ctx.deep);
  const key = at.trunk.key;
  await hud(page, false);
  await placeAt(page, at.front);
  await page.waitForTimeout(1200);
  await placeAt(page, at.behind);
  const took = await waitInPage(page, `window.map2dGame.state().fadedKeys.includes('${key}')`, 2000);
  await page.waitForTimeout(900);
  const behind = await gameState(page);
  await picture(ctx, page, 'p2_behind');
  ctx.report('P2_behind', took !== null && took <= 400 && behind.fadedKeys.includes(key), { trunk: key, height: at.trunk.h, at: at.behind, fadedAfterMs: took, faded: behind.faded });
  await placeAt(page, at.front);
  await page.waitForTimeout(1200);
  const front = await gameState(page);
  await picture(ctx, page, 'p3_front');
  ctx.report('P3_front', !front.fadedKeys.includes(key) && front.y > at.trunk.y, { trunk: key, at: at.front, trunkFootY: at.trunk.y, faded: front.faded });
};

const p13: Step = async (ctx) => {
  const page = await deepPage(ctx);
  await hud(page, false);
  await placeAt(page, tileCenter(ctx.deep.map, ctx.deep.map.spawn.x, ctx.deep.map.spawn.y));
  await overview(page, true);
  await page.waitForTimeout(1500);
  const png = await picture(ctx, page, 'p13_overview');
  const s = await gameState(page);
  const lit = litShare(png);
  const [w, h] = [ctx.deep.pack.width * s.screenPerPx, ctx.deep.pack.height * s.screenPerPx];
  const fits = w <= s.view.width + 1 && h <= s.view.height + 1 && (w >= s.view.width - 2 || h >= s.view.height - 2);
  await overview(page, false);
  await page.waitForTimeout(800);
  ctx.report('P13_overview', s.active && lit >= 0.85 && fits, { litShare: round(lit), zoom: round(s.view.zoom), pictureOnScreen: [Math.round(w), Math.round(h)], canvas: [s.view.width, s.view.height], textures: s.m2dTextures });
};

/** B6 2 + U5h fix 1: the surplus strips and their seam to the picture (map2dEdgeStep.ts). */
const edges: Step = (ctx) => edgeStep({ deep: ctx.deep, page: () => deepPage(ctx), picture: (page, name) => picture(ctx, page, name), hud, report: ctx.report });

/** B6 3: into a battle and back; the pictures stay (same count) and none piles up. */
const battle: Step = async (ctx) => {
  // Four tiles east of the first normal group, on a clear row (the page is opened there: the save file is the teleport).
  const g = ctx.deep.map.groups.find((q) => q.id === 'g_f2_a')!;
  await closeSession(ctx);
  const page = await deepPage(ctx, { x: g.x + 4, y: g.y }, 'left');
  const before = await gameState(page);
  const errors = ctx.env.errors.length;
  // Walking west into the group shows its fight prompt (the walk's own rule), Space starts the battle.
  await page.keyboard.down('KeyA');
  const prompt = page.locator('.adventure-explore__prompt', { hasText: 'Giao chiến' });
  let prompted = false;
  for (let i = 0; i < 60 && !prompted; i += 1) {
    await page.waitForTimeout(100);
    prompted = await here(prompt);
  }
  await page.keyboard.up('KeyA');
  if (prompted) await page.keyboard.press('Space');
  await picture(ctx, page, 'battle_prompt');
  await page.getByRole('button', { name: 'Bỏ chạy' }).first().waitFor({ timeout: 15_000 }).catch(() => ctx.report('battle_started', false, { prompted }));
  await page.waitForTimeout(1500);
  const during = await gameState(page);
  await page.getByRole('button', { name: 'Tự động' }).first().click({ timeout: 4000 }).catch(() => undefined);
  for (let i = 0; i < 40 && !(await here(page.locator('.adventure-explore'))); i += 1) {
    const ok = page.getByRole('button', { name: /Nhận thưởng|Tiếp tục|Đóng/ }).first();
    if (await here(ok)) await ok.click().catch(() => undefined);
    await page.waitForTimeout(1500);
  }
  await ready(page);
  await page.waitForTimeout(2500);
  const after = await gameState(page);
  const png = await picture(ctx, page, 'battle_back');
  ctx.report('battle_and_back', prompted && !during.active && after.active && after.m2dTextures === before.m2dTextures && ctx.env.errors.length === errors && litShare(png) >= 0.85, { prompted, activeDuringBattle: during.active, activeAfter: after.active, texturesBefore: before.m2dTextures, texturesDuring: during.m2dTextures, texturesAfter: after.m2dTextures, litShare: round(litShare(png)), newPageErrors: ctx.env.errors.length - errors });
};

/** B6 3: to another map (`m2dTextures` after `leave` must be 0) and back (drawn again, the same count). */
const leave: Step = async (ctx) => {
  // The way back from the edge map waits for the deep forest's guardian: mark it beaten in the throw-away save first.
  await closeSession(ctx);
  unlockWayBack(ctx.env, mapOf('map_forest_edge'), DEEP);
  const page = await deepPage(ctx);
  const first = await gameState(page);
  const errors = ctx.env.errors.length;
  const west = ctx.deep.map.exits.find((e) => e.id === 'exit_f2_west')!;
  await placeAt(page, tileCenter(ctx.deep.map, west.x, west.y + 1));
  const gone = await waitRun(ctx.env, (r) => r.mapId !== DEEP, 12_000);
  await page.waitForTimeout(3500);
  const away = await gameState(page);
  const classic = await picture(ctx, page, 'leave_other_map');
  ctx.report('leave_to_other_map', gone.mapId === west.to && away.m2dTextures === 0 && !away.active && ctx.env.errors.length === errors && litShare(classic) > 0.3, { map: gone.mapId, m2dTexturesAfterLeave: away.m2dTextures, active: away.active, litShare: round(litShare(classic)), newPageErrors: ctx.env.errors.length - errors });
  const east = MAPS.map_forest_edge!.exits.find((e) => e.to === DEEP)!;
  await placeAt(page, tileCenter(MAPS.map_forest_edge!, east.x, east.y + 1));
  const back = await waitRun(ctx.env, (r) => r.mapId === DEEP, 12_000);
  const drawn = await ready(page);
  await page.waitForTimeout(2500);
  const again = await gameState(page);
  const png = await picture(ctx, page, 'leave_back');
  ctx.report('back_to_the_map', back.mapId === DEEP && drawn !== null && again.m2dTextures === first.m2dTextures && ctx.env.errors.length === errors && litShare(png) >= 0.85, { map: back.mapId, texturesFirst: first.m2dTextures, texturesAgain: again.m2dTextures, loadMs: again.loadMs, buildMs: again.buildMs, litShare: round(litShare(png)), newPageErrors: ctx.env.errors.length - errors });
};

/** B6 4: no flag: the classic drawing, a picture that is not empty, nothing of the 2D map on the page. */
const noflag: Step = async (ctx) => {
  await closeSession(ctx);
  const plain = { ...ctx.env, base: `${ORIGIN}/` };
  const spawn = ctx.deep.map.spawn;
  teleport(plain, DEEP, spawn.x, spawn.y, 'right');
  const session = await openGame(plain);
  const png = await shot({ ...plain, view: 'classic' }, session.page, 'noflag_classic');
  const hook = await hasHook(session.page);
  const flagged = packBaseOf(new URL(plain.base).search) !== null;
  ctx.report('noflag_classic', !hook && !flagged && litShare(png) > 0.3 && (await here(session.page.locator('.adventure-explore'))), { hook, litShare: round(litShare(png)), mapId: readRun(plain).mapId });
  await session.context.close();
  await sleep(1500);
};

const rate: Step = async (ctx) => {
  const page = await deepPage(ctx);
  await hud(page, true);
  const idle = await fps(page, 3000);
  await page.keyboard.down('KeyD');
  const walking = await fps(page, 3000);
  await page.keyboard.up('KeyD');
  const s = await gameState(page);
  ctx.report('fps', idle >= 30 && walking >= 30, { gpuAdapter: ctx.gpu, idle: round(idle, 1), walking: round(walking, 1), loadMs: s.loadMs, buildMs: s.buildMs });
};

/** The table of steps in play order; a later unit adds its own here and in `--steps`. */
const foes: Step = (ctx) =>
  foeStep({ env: ctx.env, deep: ctx.deep, report: ctx.report, page: (tile, facing) => deepPage(ctx, tile, facing), closeSession: () => closeSession(ctx), picture: (page, name) => picture(ctx, page, name), ready, hud });

const water: Step = (ctx) =>
  waterStep({ env: ctx.env, deep: ctx.deep, report: ctx.report, page: () => deepPage(ctx), picture: (page, name) => picture(ctx, page, name), hud }, ctx.gpu);

const fall: Step = (ctx) =>
  fallStep({ env: ctx.env, deep: ctx.deep, report: ctx.report, page: () => deepPage(ctx), picture: (page, name) => picture(ctx, page, name), hud }, ctx.gpu);

const state: Step = (ctx) =>
  stateStep({ env: ctx.env, deep: ctx.deep, report: ctx.report, page: (tile, facing) => deepPage(ctx, tile, facing), closeSession: () => closeSession(ctx), picture: (page, name) => picture(ctx, page, name), ready, hud });

const accept = (ctx: Ctx): AcceptApi => ({ env: ctx.env, deep: ctx.deep, report: ctx.report, page: (tile, facing) => deepPage(ctx, tile, facing), closeSession: () => closeSession(ctx), picture: (page, name) => picture(ctx, page, name), hud });

const STEPS: Record<string, Step> = {
  p1, p2p3, p13, battle, edges, leave, noflag, fps: rate, foes, water, fall, state,
  p11: (ctx) => p11Step(accept(ctx)), dense: (ctx) => denseStep(accept(ctx)), walk: (ctx) => walkStep(accept(ctx)), gray: (ctx) => greyStep(accept(ctx)), save: (ctx) => saveStep(accept(ctx)),
  perf: (ctx) => perfStep(accept(ctx), ctx.gpu, CDP !== '', CDP !== ''), cycles: (ctx) => cycleProbe(accept(ctx)), classicwalk: (ctx) => classicWalkStep(accept(ctx), ORIGIN),
};

async function main() {
  if (!USER) throw new Error('--userData is required (the folder the dev server runs on)');
  if (packBaseOf(new URL(BASE).search) === null && !has('noflagOnly')) console.warn('note: --base has no ?dev&m2d flag; only the noflag step can pass');
  if (CDP) requireTempDir(USER);
  else await assertTestSave(BASE, USER);
  mkdirSync(OUT, { recursive: true });
  const wanted = (has('fpsOnly') ? 'perf' : arg('steps', Object.keys(STEPS).join(','))).split(',');
  const unknown = wanted.find((n) => !STEPS[n]);
  if (unknown) throw new Error(`unknown step '${unknown}' (have ${Object.keys(STEPS).join(', ')})`);
  let electron: Electron | null = null;
  let browser: Browser;
  let gpu = 'electron';
  if (CDP) {
    electron = await connectElectron(CDP, USER, `${ORIGIN}${PACK}/scene.json`);
    browser = electron.fake;
  } else ({ browser, gpu } = await openBrowser(has('gpu')));
  const env: Env = { browser, base: BASE, view: 'classic', out: OUT, save: join(USER, 'saves', 'save.json'), errors: [], steps: [], loadMs: Number(arg('loadMs', '')) || undefined };
  const report: Ctx['report'] = (step, pass, detail) => {
    env.steps.push({ step, pass, detail });
    console.log(`${pass ? 'PASS' : 'FAIL'} ${step} ${JSON.stringify(detail)}`);
  };
  const ctx: Ctx = { env, deep: await loadDeep(ORIGIN, PACK), session: null, gpu, report };
  // The analyzer uses pngjs on local alpha masks. The live game still fetches WebP.
  ctx.deep.dir = join(process.cwd(), PACK, '../../readback');
  for(const key in ctx.deep.pack.files)ctx.deep.pack.files[key] = key + '.png';

  try {
    if (CDP) {
      if (!hasRun(env)) throw new Error("--cdp: the window's save has no trip yet (map2dElectronDeep.ts prepares it)");
    } else await prepareSave(ctx);
    // A first visit to the Deep Forest: an earlier run's elite, chests and gates must not change what the steps expect.
    resetDeep(env, ctx.deep.map.gates.map((g) => g.id), ctx.deep.map.chests.map((c) => c.id));
    for (const name of wanted) {
      try {
        await STEPS[name]!(ctx);
      } catch (e) {
        report(name, false, { error: (e as Error).message });
      }
    }
    console.log(table(env.steps).join('\n'));
    console.log(JSON.stringify({ gpu, errors: env.errors, steps: env.steps.map((s) => `${s.step}:${s.pass ? 'PASS' : 'FAIL'}`) }, null, 2));
  } finally {
    await (electron ? electron.real.close() : browser.close()).catch(() => undefined);
  }
  if (env.errors.length > 0 || env.steps.some((s) => !s.pass)) process.exitCode = 1;
}

void main();

async function cycleProbe(api: AcceptApi) {
  const { deep, env, report } = api;
  await api.closeSession();
  unlockWayBack(env, MAPS.map_forest_edge!, DEEP);
  const page: Page = await api.page();
  const ready = (p: Page) => waitInPage(p, 'window.map2dGame && window.map2dGame.state().active', 90_000);
  const first = await gameState(page);
  const west = deep.map.exits.find((e) => e.id === 'exit_f2_west')!;
  const east = MAPS.map_forest_edge!.exits.find((e) => e.to === DEEP)!;
  const rows: { round: number; afterLeave: number; back: number; mapMs: number }[] = [];
  const errors = env.errors.length;
  for (let i = 1; i <= 6; i += 1) {
    await placeAt(page, tileCenter(deep.map, west.x, west.y + 1));
    await waitRun(env, (r) => r.mapId !== DEEP, 12_000);
    await page.waitForTimeout(2500);
    const away = await gameState(page);
    await placeAt(page, tileCenter(MAPS.map_forest_edge!, east.x, east.y + 1));
    await waitRun(env, (r) => r.mapId === DEEP, 12_000);
    await ready(page);
    await page.waitForTimeout(1500);
    const back = await gameState(page);
    rows.push({ round: i, installedOnEdge: away.m2dTextures, afterLeave: await page.evaluate('window.__left?.at(-1) ?? -1'), back: back.m2dTextures, mapMs: round(back.loadMs + back.buildMs, 0) });
  }
  const firstMs = first.loadMs + first.buildMs;
  const limit = 1500;
  report('C12_build_time_and_leave', firstMs <= limit && rows.every((r) => r.afterLeave === 0 && r.back === first.m2dTextures && r.mapMs <= limit) && env.errors.length === errors, {
    firstBuildMs: { load: first.loadMs, build: first.buildMs, total: round(firstMs, 0) }, limitMs: limit, texturesFirst: first.m2dTextures, rounds: rows, newPageErrors: env.errors.length - errors,
  });
}
