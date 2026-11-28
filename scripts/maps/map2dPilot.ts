// `npx tsx scripts/maps/map2dPilot.ts --base "http://localhost:5197/?dev&map2d" --userData <dir the dev server was started
// with> --out <dir> --gpu` plays the layered 2D map pilot (src/app/devMap2d.ts) in the real game on the Vite dev server
// (`UNIN_USER_DATA=<dir> npx vite --port 5197 --strictPort`): the review points computed from the pack, the trial page at
// the same points, the checks that the real game and its save stay untouched, and the frame rate (ANIM_GPU=high | low).
// `--fpsOnly` measures the frame rate alone (`--trialFirst`: the trial page is measured before the pilot); `--pack <url>` opens that pack and checks it is refused; a `--base` without
// `map2d` checks that nothing of the pilot is there. Prints PASS / FAIL per step; a FAIL or a page error exits 1.
// It only ever edits the throw-away save of the folder given (never a player's).
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { parsePack, type Pack } from '../../src/areas/adventure/logic/map2d/pack';
import { openBrowser } from '../anim-review/lib/session';
import { openGame, type Env } from './gameForestSteps';
import { adapter, assertTestSave, hold, openPilot, picture, prepareSave, rate, type Ctx, type Rate, type Report } from './map2dPilotKit';
import { badPackCheck, chestCheck, hudChecks, noFlagCheck, saveChecks } from './map2dPilotSave';
import { panelCheck, stripChecks } from './map2dPilotStrip';
import { pointsOf, viewChecks, type Point, type Points } from './map2dPilotView';

const arg = (name: string, fallback: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 && process.argv[i + 1] ? process.argv[i + 1]! : fallback;
};
const has = (name: string) => process.argv.includes(`--${name}`);
const BASE = arg('base', 'http://localhost:5197/?dev&map2d');
const USER = arg('userData', '');
const OUT = arg('out', join(process.cwd(), 'art_inbox', 'map2d_pilot'));
const PACK_ARG = arg('pack', '');
const PACK = PACK_ARG || '/art_inbox/.codex/map-2d/game-thu';
const ORIGIN = new URL(BASE).origin;

async function loadPack(): Promise<Pack> {
  const result = parsePack(await (await fetch(`${ORIGIN}${PACK}/scene.json`)).json());
  if (!result.ok) throw new Error(`pack ${PACK}: ${result.reason}`);
  return result.pack;
}

async function openTrial(ctx: Ctx): Promise<{ page: Page; close: () => Promise<void> }> {
  const context = await ctx.env.browser.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
  const page = await context.newPage();
  page.on('pageerror', (e) => ctx.env.errors.push(`trial pageerror: ${e.message}`));
  await page.goto(`${ORIGIN}/tools/map2d/trial.html?pack=${PACK}`);
  await page.waitForFunction('window.trial && window.trial.state().fps > 0', undefined, { timeout: 60_000 });
  await page.waitForTimeout(2500);
  return { page, close: () => context.close() };
}

/** B2 6: the trial page, same pack and points, fades the same pieces. */
async function trialChecks(ctx: Ctx, at: Points, pilot: string[][]) {
  const trial = await openTrial(ctx);
  const stops: [string, Point, number][] = [['t2_behind', at.behind, 1200], ['t3_front', at.front, 1200], ['t4_hidden', at.hidden, 1300]];
  for (const [i, [name, p, wait]] of stops.entries()) {
    await trial.page.evaluate(`window.trial.place(${p.x}, ${p.y})`);
    await trial.page.waitForTimeout(wait);
    const faded = (await trial.page.evaluate('window.trial.state().faded')) as string[];
    await picture(ctx, trial.page, name);
    const a = [...(pilot[i] ?? [])].sort();
    const b = [...faded].sort();
    ctx.report(`B2_6_faded_equals_trial_${name}`, JSON.stringify(a) === JSON.stringify(b), { pilot: a, trial: b });
  }
  await trial.close();
}

/** C11: standing 3 s on P1, then 2 s of walking from P1 toward P3, on the pilot and then on the trial page. */
async function fpsChecks(ctx: Ctx, at: Points) {
  const keys = [at.front.x > at.start.x ? 'KeyD' : 'KeyA', at.front.y > at.start.y ? 'KeyS' : 'KeyW'];
  const measure = async (page: Page, hook: string) => {
    await page.evaluate(`${hook}.place(${at.start.x}, ${at.start.y})`);
    await page.waitForTimeout(1500);
    const idle = await rate(page, 3000);
    const from = (await page.evaluate(`${hook}.state()`)) as Point;
    const [walk] = await Promise.all([rate(page, 2000), hold(page, keys, 2000)]);
    const to = (await page.evaluate(`${hook}.state()`)) as Point;
    return { idle, walk, movedPx: Math.round(Math.hypot(to.x - from.x, to.y - from.y)) };
  };
  let gpu = '';
  const onPilot = async () => {
    const session = await openGame(ctx.env);
    gpu = await adapter(session.page);
    const opened = await openPilot(session.page);
    if (!opened.ready) throw new Error(`the pilot did not open: ${opened.packError}`);
    const result = await measure(session.page, 'window.map2dPilot');
    await session.context.close();
    return result;
  };
  const onTrial = async () => {
    const t = await openTrial(ctx);
    const result = await measure(t.page, 'window.trial');
    await t.close();
    return result;
  };
  const trialFirst = has('trialFirst');
  const early = trialFirst ? await onTrial() : null;
  const pilot = await onPilot();
  const trial = early ?? (await onTrial());
  const order = trialFirst ? 'trial then pilot' : 'pilot then trial';
  console.log(`GPU adapter: ${gpu} · order: ${order}`);
  const tier = process.env.ANIM_GPU === 'low' ? 'low' : 'high';
  const floor = (r: Rate) => (tier === 'low' ? Math.round(r.fps) >= 30 : Math.round(r.fps) >= 60 && r.worstMs <= 25);
  const against = (a: Rate, b: Rate) => a.fps >= 0.9 * b.fps;
  ctx.report('C11_fps_floor', floor(pilot.idle) && floor(pilot.walk) && pilot.movedPx > 50, { tier, adapter: gpu, order, pilot });
  ctx.report('C11_fps_vs_trial', against(pilot.idle, trial.idle) && against(pilot.walk, trial.walk), { tier, adapter: gpu, order, pilot, trial });
}

async function main() {
  if (!USER) throw new Error('--userData is required (the folder the dev server runs on)');
  await assertTestSave(BASE, USER);
  mkdirSync(OUT, { recursive: true });
  const noFlag = !new URL(BASE).searchParams.has('map2d');
  const base = PACK_ARG ? `${BASE}&pack=${PACK_ARG}` : BASE;
  const { browser, gpu } = await openBrowser(has('gpu'));
  const env: Env = { browser, base, view: 'classic', out: OUT, save: join(USER, 'saves', 'save.json'), errors: [], steps: [] };
  const report: Report = (step, pass, detail) => {
    env.steps.push({ step, pass, detail });
    console.log(`${pass ? 'PASS' : 'FAIL'} ${step} ${JSON.stringify(detail)}`);
  };
  const ctx: Ctx = { env, report, user: USER, packDir: join(process.cwd(), PACK) };
  try {
    await prepareSave(ctx);
    if (noFlag) await noFlagCheck(ctx);
    else if (PACK_ARG) await badPackCheck(ctx);
    else {
      const pack = await loadPack();
      const at = pointsOf(pack);
      if (!has('fpsOnly')) {
        const session = await openGame(env);
        console.log(`GPU adapter: ${await adapter(session.page)}`);
        const faded = await viewChecks(ctx, session.page, pack, at);
        await session.context.close();
        const strips = await openGame(env);
        if (!(await openPilot(strips.page)).ready) throw new Error('the pilot did not open for the strips');
        await stripChecks(ctx, strips.page, pack, at);
        await panelCheck(ctx, strips.page, at);
        await strips.context.close();
        await trialChecks(ctx, at, faded);
        await hudChecks(ctx);
        await saveChecks(ctx);
        await chestCheck(ctx);
      }
      await fpsChecks(ctx, at);
    }
    console.log(JSON.stringify({ gpu, errors: env.errors, steps: env.steps.map((s) => `${s.step}:${s.pass ? 'PASS' : 'FAIL'}`) }, null, 2));
  } finally {
    await browser.close();
  }
  if (env.errors.length > 0 || env.steps.some((s) => !s.pass)) process.exitCode = 1;
}

void main();
