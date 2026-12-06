// `npx tsx scripts/maps/exploreHudShots.ts --base http://localhost:5197 --userData <temp dir the dev server runs on> --out <dir> [--states s-idle,s-coin,...]
// [--view classic|diorama] [--m2d] [--baseline] [--gpu] [--size 1024x640]`: takes the REAL game's exploration HUD pictures (1600 x 900 unless --size) for the explore-hud-minimal task
// (docs/agent-loop/explore-hud-minimal/design.md §A) and writes `<out>/report.json`. Start the dev server with
// `UNIN_USER_DATA=<dir> npx vite --port 5197 --strictPort` (the dir must lie inside the temp folder: the script edits its save).
// Each state starts from the same normalised save (coins, level, chests, one pig), so two runs are comparable.
//   s-idle    standing still 2 s on the area's spawn tile (nothing in reach)      s-coin    opens a chest: the picture at +0.5 s and +3.5 s
//   s-camp    the camp (no trip)   s-battle  a fight prompt, the fight, the win and the way back   s-garden  the Garden's HUD
//   s-menu    the Menu's list open (and the three ways to close it)   s-map  the big map opened by the small one and by M
//   s-hp-mixed  three pigs: one healthy, one at ~40% (orange ring), one at 0% (grey)
//   s-enter   the key strip: on at 1 s, gone at 9 s after the first walk into the map   s-lore  the lore card: on at 1 s, gone at 7 s
//   s-focus-chest / s-focus-foe  the bubble over the chest / foe in reach (U4): its words, its anchor, the leader clear of it, gone with the pill
//             (pictures `_leave-0ms` / `_leave-100ms`), the marks' rate
//   s-walk / s-dodge / s-hidden / s-scale80 / s-scale120 / s-reduce  (U5, exploreHudWalk.ts): the fade while walking, a cluster stepping aside for the leader, H hides the HUD,
//             the HUD size setting, no tweening with reduce motion; s-hurt  health falling while walking lights the HUD; s-menu-key  the Menu shows a rebound key
//   s-tip     a save that has not read the area's tip: the card is still there at 10 s and goes with "Đã hiểu"   s-dev  `?dev`: the dev bar, then folded
// `--baseline` records the pictures and the HUD markup (hud-camp.html, hud-battle.html, hud-garden.html) of the code BEFORE the change into
// --out (use art_inbox/explore_hud/baseline); a normal run compares its own markup with the baseline's (--baselineDir, default that folder).
// Every check prints PASS / FAIL; a FAIL or a page error makes the exit code 1 (in --baseline mode the checks of the new HUD only print INFO).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { MAPS } from '../../src/areas/adventure/logic/config/content';
import { reachableTiles } from '../../src/areas/adventure/logic/maps';
import { openBrowser } from '../anim-review/lib/session';
import { FOCUS_MEASURE, MEASURE } from './exploreHudMeasure';
import { walkState } from './exploreHudWalk';
import { chestSpots, closeWindows, hasRun, here, readRun, requireTempDir, shot, sleep, strongPig, teleport, waitRun, type Env, type MapJson } from './gameForestSteps';

const arg = (name: string, fallback: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 && process.argv[i + 1] ? process.argv[i + 1]! : fallback;
};
const has = (name: string) => process.argv.includes(`--${name}`);
const BASELINE = has('baseline');
const OUT = arg('out', join(process.cwd(), 'art_inbox', 'explore_hud', BASELINE ? 'baseline' : 'run'));
const BASELINE_DIR = arg('baselineDir', join(process.cwd(), 'art_inbox', 'explore_hud', 'baseline'));
const VIEW = arg('view', 'diorama');
const ROOT = arg('base', 'http://localhost:5197');
const BASE = ROOT + (has('m2d') ? '/?dev&m2d' : '');
const MAP = 'map_forest_edge';
const XP_TEXT = /[\d.,]+\/[\d.,]+ KN/g;
const ALL = ['s-idle', 's-coin', 's-menu', 's-map', 's-hp-mixed', 's-camp', 's-battle', 's-garden', 's-enter', 's-lore', 's-tip', 's-dev', 's-focus-chest', 's-focus-foe', 's-walk', 's-dodge', 's-hidden', 's-scale80', 's-scale120', 's-reduce', 's-hurt', 's-menu-key'];
const [W, H] = arg('size', '1600x900').split('x').map(Number) as [number, number];
/** The page's size: the run's own, or a state's (s-dodge makes the window short so the leader stands near a cluster). */
let vp = { w: 0, h: 0 };
const STATES = arg('states', ALL.join(',')).split(',');

interface Check { id: string; pass: boolean; detail: unknown }
type Box = { x: number; y: number; w: number; h: number } | null;
type Measure = Record<string, unknown> & { hudShare: number; centerHits: number; rects: Record<string, Box> };
const checks: Check[] = [];
const states: Record<string, unknown> = {};

/** The U1 checks only print INFO while recording the baseline (the old HUD cannot pass them). */
function check(id: string, pass: boolean, detail: unknown, info = false) {
  checks.push({ id, pass: pass || (BASELINE && info), detail });
  console.log(`${BASELINE && info ? 'INFO' : pass ? 'PASS' : 'FAIL'} ${id} ${JSON.stringify(detail)}`);
}

interface SaveShape { progression: { areas: Record<string, unknown> }; wallet: { coins: number }; settings: { tutorialDone: boolean; reduceMotion?: boolean }; areas: { sobi_adventure: { openedChests: string[]; tipsSeen?: string[]; loreFound?: string[]; fighters?: Record<string, { energy: number; exhaustedUntil: number | null }>; run: null | { defeated?: string[]; team: { key: string; hp: number; stats: { hp: number } }[] } } } }
const edit = (env: Env, fn: (s: SaveShape) => void) => {
  const s = JSON.parse(readFileSync(env.save, 'utf8')) as SaveShape;
  fn(s);
  writeFileSync(env.save, JSON.stringify(s));
};

/** The same save every state starts from: rich, the Adventure open, no chest opened, nobody beaten, one pig at full health. */
function normalise(env: Env, team = 1, shares = [0.55, 0.2]) {
  edit(env, (s) => {
    // Every Area's experience back to a fixed value (a win or a chest adds some), so the level pill reads the same in every run.
    for (const k of Object.keys(s.progression.areas)) s.progression.areas[k] = { ...(s.progression.areas[k] as object), xp: 0 };
    s.progression.areas.sobi_farm = { xp: 100_000 };
    s.wallet.coins = 20_000;
    s.settings.tutorialDone = true;
    s.settings.reduceMotion = false;
    const a = s.areas.sobi_adventure;
    if (!a) return; // a fresh save: the Adventure's slice is made when the game first opens it
    a.openedChests = [];
    // Trips and fights tire the pig (a tired pig cannot be picked in the camp): rested again for every state.
    for (const f of Object.values(a.fighters ?? {})) Object.assign(f, { energy: 100, exhaustedUntil: null });
    if (a.run) {
      a.run.defeated = [];
      const lead = a.run.team[0]!;
      lead.hp = lead.stats.hp;
      a.run.team = [lead];
      // A bigger party for the pictures that read the health ring: the same pig twice more, wounded.
      for (const [i, share] of shares.slice(0, team - 1).entries()) a.run.team.push({ ...structuredClone(lead), key: `${lead.key}-x${i}`, hp: Math.round(lead.stats.hp * share) });
    }
  });
}

/**
 * A page of the game on the trip's map (gameForestSteps' openGame, but it waits for the screen to take its first picture: on a slow machine
 * the world needs longer than openGame's 1.5 s to show the map or the camp). A camp gets a pig picked and the trip started.
 */
async function openTrip(env: Env, init = '') {
  const { context, page } = await plazaTo(env, 'adventure', 1000, init);
  const screen = page.locator('.adventure-explore, .adventure-ui__fighter-pick, .adventure-ui.is-camp').first();
  await screen.waitFor({ state: 'visible', timeout: 150_000 }); // the Adventure's layer shows only once its scene has loaded
  await page.waitForTimeout(2500);
  if (!(await here(page.locator('.adventure-explore')))) {
    // Pick the first pig until the start button takes the click (the camp may not be ready for clicks when it first shows).
    const go = page.getByRole('button', { name: /Lên đường/ });
    for (let i = 0; i < 6 && !(await go.isEnabled().catch(() => false)); i += 1) {
      await page.locator('.adventure-ui__fighter .adventure-ui__fighter-pick').first().click({ force: true, timeout: 15_000 });
      await page.waitForTimeout(800);
    }
    await go.click({ timeout: 15_000 });
  }
  await page.locator('.adventure-explore').waitFor({ timeout: 30_000 });
  await page.waitForTimeout(3000);
  const tip = page.getByRole('button', { name: 'Đã hiểu' });
  if (await here(tip)) await tip.click();
  await page.waitForTimeout(1500);
  return { context, page };
}

/** A trip must exist before a teleport can edit it: the first page starts one. */
async function ensureRun(env: Env) {
  normalise(env);
  if (hasRun(env)) return;
  const first = await openTrip(env);
  await first.context.close();
  await sleep(1500);
}

const measure = (page: Page): Promise<Measure> => page.evaluate(MEASURE) as Promise<Measure>;
const html = (page: Page, sel: string) => page.evaluate(`document.querySelector(${JSON.stringify(sel)})?.outerHTML ?? ''`) as Promise<string>;

async function plazaTo(env: Env, to: 'adventure' | 'garden', settle = 2500, init = '', quiet = false) {
  const context = await env.browser.newContext({ viewport: { width: vp.w || W, height: vp.h || H }, deviceScaleFactor: 1 });
  await context.addInitScript(`localStorage.setItem('sobiworld.settings', JSON.stringify({ mapView: '${env.view}' }));`);
  if (init) await context.addInitScript(init);
  const page = await context.newPage();
  page.on('pageerror', (e) => env.errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && env.errors.push(`console: ${m.text()}`));
  await page.goto(env.base);
  await page.locator('.plazabar__dock').waitFor({ timeout: 60_000 });
  await page.waitForTimeout(1500);
  if (to === 'garden') await page.locator('.plazabar__area--garden').click();
  else {
    const box = (await page.locator('.app__stage canvas').boundingBox())!;
    const zoom = Math.min(box.width / 1932, box.height / 900);
    await page.mouse.click(box.x + box.width / 2 + (300 - 966) * zoom, box.y + box.height / 2 + (380 - 450) * zoom);
  }
  await page.locator(to === 'garden' ? '.app:not(.is-plaza)' : '.app.is-adventure').waitFor({ timeout: 30_000 });
  // The world's loading screen covers the page and makes it inert (no click lands) until the Area's scene has loaded.
  await page.waitForTimeout(1500);
  await page.waitForFunction("!document.querySelector('.world-loading.is-visible')", undefined, { timeout: 150_000 });
  await page.waitForTimeout(settle);
  const gift = page.getByRole('button', { name: 'Nhận heo phiêu lưu đầu tiên' });
  if (await here(gift)) await gift.click();
  if (!quiet) await closeWindows(page); // a quiet page keeps what the screen shows by itself (a tip card would be dismissed)
  // A `?dev&m2d` run folds the dev bar (U3's fold) so the HUD's corners are measured where the shipped game has them.
  if (env.base.includes('m2d')) {
    const fold = page.locator('.c-devtools__fold');
    if ((await here(fold)) && (await fold.getAttribute('aria-expanded')) === 'true') {
      await fold.click();
      await page.waitForTimeout(400);
    }
  }
  return { context, page };
}

/** The HUD markup of Area `name`: written next to the pictures (baseline) or compared with the baseline's copy. */
function markup(name: string, text: string) {
  const file = `hud-${name}.html`;
  if (BASELINE) return void writeFileSync(join(OUT, file), text);
  const base = join(BASELINE_DIR, file);
  writeFileSync(join(OUT, file), text);
  // The level's "100.008/101.435 KN" is masked: the baseline was recorded before the experience was reset between runs.
  const same = (a: string, b: string) => a.replace(XP_TEXT, '<xp>') === b.replace(XP_TEXT, '<xp>');
  check(`markup-${name}`, text.length > 0 && existsSync(base) && same(readFileSync(base, 'utf8'), text), { file, bytes: text.length, baselineBytes: existsSync(base) ? readFileSync(base, 'utf8').length : null });
}

async function main() {
  if (!arg('userData', '')) throw new Error('--userData is required (the folder the dev server runs on)');
  requireTempDir(arg('userData', ''));
  mkdirSync(OUT, { recursive: true });
  const { browser, gpu } = await openBrowser(has('gpu'));
  const env: Env = { browser, base: BASE, view: VIEW, out: OUT, save: join(arg('userData', ''), 'saves', 'save.json'), errors: [], steps: [] };
  const maps = (JSON.parse(readFileSync('content/adventure/maps.json', 'utf8')) as { maps: MapJson[] }).maps;
  const map = maps.find((m) => m.id === MAP)!;
  try {
    if (!existsSync(env.save)) {
      const first = await browser.newContext({ viewport: { width: W, height: H } });
      const p = await first.newPage();
      await p.goto(BASE);
      await p.locator('.plazabar').waitFor({ timeout: 60_000 });
      await p.waitForTimeout(2500);
      await first.close();
    }
    normalise(env);
    for (const id of STATES) {
      console.log(`--- ${id}`);
      await ensureRun(env);
      normalise(env, id === 's-idle' || id === 's-hp-mixed' ? 3 : 1, id === 's-hp-mixed' ? [0.4, 0] : undefined);
      if (['s-idle', 's-coin', 's-battle', 's-menu', 's-map', 's-hp-mixed', 's-enter', 's-lore', 's-tip', 's-dev', 's-focus-chest', 's-focus-foe'].includes(id)) strongPig(env);
      if (id === 's-camp') edit(env, (s) => void (s.areas.sobi_adventure.run = null)); // no trip: the page opens on the camp
      if (id === 's-idle' || id === 's-hp-mixed' || id === 's-menu' || id === 's-map') {
        teleport(env, MAP, map.spawn.x, map.spawn.y, 'right');
        const { context, page } = await openTrip(env);
        await page.waitForTimeout(2000);
        await shot(env, page, id);
        const m = await measure(page);
        states[id] = { tile: [map.spawn.x, map.spawn.y], ...m };
        if (id === 's-idle') {
          await idleChecks(m, page);
          await rightChecks(m, page);
          npcChecks(m);
        } else if (id === 's-hp-mixed') hpChecks(m);
        else if (id === 's-menu') await menuState(env, page);
        else await mapState(env, page);
        await context.close();
      } else if (id === 's-coin') {
        // The nearest chest a walk from the spawn can reach, touched from the tile next to it (facing it).
        const reach = reachableTiles(MAPS[MAP]!, map.spawn);
        const c = chestSpots(maps, MAP, { tx: map.spawn.x, ty: map.spawn.y }, []).find((q) => q.spots.some((p) => reach.has(p.y * map.cols + p.x)))!;
        const spot = c.spots.find((p) => reach.has(p.y * map.cols + p.x))!;
        const chest = map.chests.find((k) => k.id === c.id)!;
        const facing = spot.x < chest.x ? 'right' : spot.x > chest.x ? 'left' : spot.y < chest.y ? 'down' : 'up';
        teleport(env, MAP, spot.x, spot.y, facing);
        const { context, page } = await openTrip(env);
        await coinState(env, page, c.id);
        await context.close();
      } else if (['s-walk', 's-dodge', 's-hidden', 's-scale80', 's-scale120', 's-reduce', 's-hurt', 's-menu-key'].includes(id)) {
        await walkState({ env, map, mapId: MAP, W, check, states, open: async (init, size) => { vp = size ?? { w: 0, h: 0 }; try { return await openTrip(env, init); } finally { vp = { w: 0, h: 0 }; } }, openQuiet: (init) => plazaTo(env, 'adventure', 1000, init, true), measure: (p) => measure(p) as never, prepare: (n) => (normalise(env, n), strongPig(env)), edit: (fn) => edit(env, fn as never) }, id);
      } else if (id === 's-focus-chest' || id === 's-focus-foe') {
        await focusState(env, id, map, maps);
      } else if (id === 's-enter' || id === 's-lore' || id === 's-tip' || id === 's-dev') {
        await wordsState(env, id, map);
      } else if (id === 's-camp') {
        const { context, page } = await plazaTo(env, 'adventure');
        await page.locator('.adventure-ui.is-camp').waitFor({ timeout: 10_000 });
        await shot(env, page, id);
        states[id] = await measure(page);
        markup('camp', await html(page, '.adventure-ui__hud'));
        check('camp-has-pills', await here(page.locator('.adventure-ui__hud .a-hud__pills')), {});
        await context.close();
      } else if (id === 's-battle') {
        await battleState(env, map);
      } else if (id === 's-garden') {
        const { context, page } = await plazaTo(env, 'garden');
        await shot(env, page, id);
        states[id] = await measure(page);
        markup('garden', await html(page, '.garden-ui__hud'));
        await context.close();
      }
      await sleep(1500);
    }
  } finally {
    await browser.close();
  }
  // A run of some states only (--states) keeps what an earlier run of the others wrote in the same folder.
  const file = join(OUT, 'report.json');
  const before = existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as { states: Record<string, unknown>; checks: Check[] }) : { states: {}, checks: [] };
  const ids = new Set(checks.map((c) => c.id));
  writeFileSync(file, JSON.stringify({ view: VIEW, gpu, baseline: BASELINE, states: { ...before.states, ...states }, checks: [...before.checks.filter((c) => !ids.has(c.id)), ...checks], errors: env.errors }, null, 2));
  console.log(`errors: ${env.errors.length}; report: ${join(OUT, 'report.json')}`);
  if (env.errors.length > 0 || checks.some((c) => !c.pass)) process.exitCode = 1;
}

/** U1 `s-idle`: the party cluster is small, in the corner, dark glass; no wallet pill while exploring. */
async function idleChecks(m: Measure, page: Page) {
  const r = (m.rects as Record<string, { x: number; y: number; w: number; h: number } | null>).top;
  const glass = (m.glass as Record<string, { alpha: number; lum: number } | null>).top;
  check('idle-top-size', !!r && r.w <= 300 && r.h <= 90, r, true);
  check('idle-top-corner', !!r && r.x <= 16 && r.y <= 16, r, true);
  check('idle-top-share', W !== 1600 || (typeof m.shareTop === 'number' && m.shareTop <= 2.0), { shareTop: m.shareTop, note: W === 1600 ? undefined : 'the 2.0% ceiling is of the 1600 x 900 frame' }, true);
  check('idle-no-pills', (await page.locator('.adventure-ui__hud .a-hud__pills').count()) === 0, {}, true);
  check('idle-glass', !!glass && glass.alpha >= 0.5 && glass.alpha <= 0.8 && glass.lum < 0.15, glass, true);
}

type Edge = { left: number; top: number; right: number; bottom: number };
type Edges = Record<string, Edge | null>;
/** The widest gap between a box and the frame's sides it touches (the corner margin); a missing box has none. */
const gap = (e: Edge | null | undefined, sides: (keyof Edge)[]) => (e ? Math.max(0, ...sides.map((k) => e[k])) : 0);
const inside = (e: Edge | null | undefined) => !!e && Math.min(e.left, e.top, e.right, e.bottom) >= 0;

/** U2 `s-idle`: the right corner is a compass in its corner, no nav; the HUD's total share (1600 x 900 only: the ceiling is of that frame) and the middle stay clear. */
async function rightChecks(m: Measure, page: Page) {
  const w = (m.rects as Record<string, { x: number; y: number; w: number; h: number } | null>).where;
  const e = m.edges as Edges;
  const glass = (m.glass as Record<string, { alpha: number; lum: number } | null>).where;
  check('idle-where-size', !!w && w.w <= 280 && w.h <= 200, w, true);
  check('idle-where-corner', !!e.where && e.where.right <= 16 && e.where.top <= 16, e.where, true);
  check('idle-no-nav', m.navCount === 0 && (await page.locator('.adventure-ui .a-hud__nav').count()) === 0, { navCount: m.navCount }, true);
  check('idle-where-glass', !!glass && glass.alpha >= 0.5 && glass.alpha <= 0.8 && glass.lum < 0.15, glass, true);
  check('idle-quick-pressed', (m.quick as { pressed: string } | null)?.pressed === 'true', m.quick, true);
  check('idle-margins-16', gap(e.top, ['left', 'top']) <= 16 && gap(e.where, ['right', 'top']) <= 16, { top: e.top, where: e.where }, true);
  check('idle-not-cut', inside(e.top) && inside(e.where) && (e.hint === null || inside(e.hint)), { top: e.top, where: e.where, hint: e.hint }, true);
  if (W === 1600) check('idle-share-5.7', (m.shareTeamRight as number) <= 5.7, { shareTeamRight: m.shareTeamRight, hudShareAll: m.hudShare }, true);
  // The middle-60% rule is the 1600 x 900 frame's: in a 1024 wide frame a 262 px corner cannot stay out of x 205-819 (its left edge is at 750).
  check('idle-center-0', W !== 1600 || m.centerHits === 0, { centerHits: m.centerHits, fixed: m.fixed, note: W === 1600 ? undefined : 'measured only' }, true);
  // U5 (b): a narrow frame (< 1100 px) shrinks the compass a step more: its small map is at most 160 px, and the numbers are written down.
  if (W < 1100) {
    const mini = (m.rects as Record<string, { w: number } | null>).mini;
    check('narrow-mini-160', !!mini && mini.w <= 160.5, { mini, where: m.rects.where, hudShare: m.hudShare, centerHits: m.centerHits, edges: { top: e.top, where: e.where } });
  }
  check('idle-bell-gap-8', typeof m.bellGap === 'number' && m.bellGap >= 8, { bellGap: m.bellGap, bell: m.rects.bell, where: m.rects.where });
}

/** U3: a piece on dark glass (token A): alpha 0.5-0.8, RGB brightness < 0.15. */
function glassCheck(id: string, m: Measure, piece: string) {
  const g = (m.glass as Record<string, { alpha: number; lum: number } | null>)[piece] ?? null;
  check(id, !!g && g.alpha >= 0.5 && g.alpha <= 0.8 && g.lum < 0.15, g);
}

/** U3 `s-idle`: the guide's NPC is a 64 px round face with its name in `title`; the HUD's share is 6.0% at most; no dev bar without `?dev`; the small fixes of the right corner. */
function npcChecks(m: Measure) {
  const n = m.npcInfo as { cls: string; title: string; aria: string; news: string | null; name: boolean } | null;
  const r = (m.rects as Record<string, { w: number; h: number } | null>).npc;
  check('npc-compact-64', !!n && n.cls.includes('is-compact') && !!r && Math.abs(r.w - 64) <= 2 && Math.abs(r.h - 64) <= 2, { rect: r, info: n });
  check('npc-name-in-title', !!n && n.title.length > 0 && !n.name && n.aria.startsWith(n.title), n);
  check('npc-news-only-with-task', !!n && (n.news === null || n.aria.includes('có điều mới')), n);
  if (W === 1600) check('idle-share-6.0', m.hudShare <= 6.0 && m.centerHits === 0, { hudShare: m.hudShare, centerHits: m.centerHits, fixed: m.fixed });
  check('idle-no-devbar', m.devBars === 0, { devBars: m.devBars });
  const f = m.fonts as { name: number | null; pct: number | null; badge: number | null };
  check('fix-fonts', !!f.name && f.name >= 12 && f.name <= 13 && !!f.pct && f.pct >= 12 && f.pct <= 13 && !!f.badge && f.badge >= 9, f);
  const d = m.miniDot as { w: number; h: number; border: string } | null;
  check('fix-mini-dot-7px', !!d && d.w >= 7 && d.h >= 7, d);
}

/** `s-hp-mixed`: three pigs; the one at ~40% rings orange (is-hp-mid), the one at 0% is grey (is-down), the healthy one is green. */
function hpChecks(m: Measure) {
  const dots = m.members as { cls: string; aria: string }[];
  check('hp-three-pigs', dots.length === 3, dots.map((d) => d.aria));
  check('hp-mid-orange', dots.some((d) => d.cls.includes('is-hp-mid') && !d.cls.includes('is-down')), dots.map((d) => d.cls));
  check('hp-down-grey', dots.some((d) => d.cls.includes('is-down') && d.cls.includes('is-hp-low')), dots.map((d) => d.cls));
  check('hp-high-green', dots.some((d) => d.cls.includes('is-hp-high')), dots.map((d) => d.cls));
}

/** U2 `s-menu`: the list opens (aria), sits inside the frame and holds three entries; Esc, a press outside and a pick close it. */
async function menuState(env: Env, page: Page) {
  const btn = page.locator('.adventure-explore__btn[aria-haspopup="menu"]');
  const list = page.locator('.adventure-explore__menu');
  await btn.click();
  await page.waitForTimeout(400);
  await shot(env, page, 's-menu');
  const m = await measure(page);
  states['s-menu'] = { ...(states['s-menu'] as object), ...m };
  const e = m.edges as Edges;
  const ms = m.menuState as { expanded: string; haspopup: string; role: string; items: string[] } | null;
  const glass = (m.glass as Record<string, { alpha: number; lum: number } | null>).menu;
  check('menu-aria', ms?.haspopup === 'menu' && ms.expanded === 'true' && ms.role === 'menu' && ms.items.length === 3, ms);
  check('menu-inside-frame', inside(e.menu), e.menu);
  check('menu-glass', !!glass && glass.alpha >= 0.5 && glass.alpha <= 0.8 && glass.lum < 0.15, glass);
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  const escClosed = !(await here(list)) && (await btn.getAttribute('aria-expanded')) === 'false' && !(await here(page.locator('.c-window__panel')));
  await btn.click();
  await page.mouse.click(Math.round(W / 2), Math.round(H / 2));
  await page.waitForTimeout(300);
  const outsideClosed = !(await here(list));
  await btn.click();
  await page.locator('.adventure-explore__menu-item.is-items').click();
  await page.waitForTimeout(600);
  const picked = !(await here(list)) && (await here(page.locator('.c-window__panel')));
  await closeWindows(page);
  check('menu-closes-esc', escClosed, {});
  check('menu-closes-outside', outsideClosed, {});
  check('menu-pick-opens-bag-and-closes', picked, {});
}

/** U2 `s-map`: the small map is there; a click on it opens the big one, M closes and opens it again. */
async function mapState(env: Env, page: Page) {
  const big = page.locator('.adventure-explore__map');
  const mini = page.locator('.adventure-explore__mini');
  const hadMini = await here(mini);
  await mini.click();
  await page.waitForTimeout(500);
  const afterClick = await here(big);
  await shot(env, page, 's-map');
  const m = await measure(page);
  states['s-map'] = { ...(states['s-map'] as object), ...m };
  await page.keyboard.press('KeyM');
  await page.waitForTimeout(300);
  const afterM = await here(big);
  await page.keyboard.press('KeyM');
  await page.waitForTimeout(300);
  const mAgain = await here(big);
  check('map-mini-always', hadMini, {});
  check('map-click-opens-big', afterClick, {});
  check('map-M-toggles', !afterM && mAgain, { afterM, mAgain });
}

/** U1 `s-coin`: the chip is there at +0.5 s and gone at +3.5 s; its life is measured in the page (rAF), not by the screenshots. */
async function coinState(env: Env, page: Page, chestId: string) {
  await page.evaluate(`void (window.__chipLife = new Promise((done) => { const sel = '.adventure-ui__coin-chip.is-on'; let on = null; const t0 = performance.now(); const tick = () => { const now = performance.now() - t0; const live = !!document.querySelector(sel); if (live && on === null) on = now; if (!live && on !== null) return done({ on, off: now, life: now - on }); if (now > 9000) return done({ on, off: null, life: null }); requestAnimationFrame(tick); }; requestAnimationFrame(tick); }))`);
  const t0 = Date.now();
  await page.keyboard.press('Space');
  await page.waitForTimeout(500 - (Date.now() - t0));
  const early = Date.now() - t0;
  const a = await shot(env, page, 's-coin_0.5s');
  const chipA = await chipState(page);
  await page.waitForTimeout(Math.max(0, 3500 - (Date.now() - t0)));
  const late = Date.now() - t0;
  await shot(env, page, 's-coin_3.5s');
  const chipB = await chipState(page);
  const life = (await page.evaluate('window.__chipLife')) as { on: number | null; off: number | null; life: number | null };
  const opened = (await waitRun(env, (r) => r.chests.includes(chestId), 6000)).chests.includes(chestId);
  const m = await measure(page);
  states['s-coin'] = { chest: chestId, opened, shotAt: { early, late }, chipAt0_5: chipA, chipAt3_5: chipB, life, bytes: a.length, ...m };
  check('coin-chip-0.5s', !!chipA.text && /^\+[\d.,]+ · /.test(chipA.text), chipA, true);
  check('coin-chip-3.5s-gone', !chipB.on, chipB, true);
  check('coin-chip-3000ms', life.life !== null && Math.abs(life.life - 3000) <= 150, life, true);
  check('coin-opened', opened, { chestId });
}

const chipState = (page: Page) =>
  page.evaluate(`(() => { const c = document.querySelector('.adventure-ui__coin-chip'); if (!c) return { on: false, text: '', alpha: null, lum: null }; const cs = getComputedStyle(c); const m = cs.backgroundColor.match(/[\\d.]+/g) ?? []; const [r, g, b] = m.map(Number); const alpha = m.length > 3 ? Number(m[3]) : 1; return { on: c.classList.contains('is-on') && getComputedStyle(c).display !== 'none', text: c.textContent, alpha, lum: (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255, rect: JSON.parse(JSON.stringify(c.getBoundingClientRect())) }; })()`) as Promise<{ on: boolean; text: string; alpha: number | null; lum: number | null }>;

/** U1 `s-battle`: a fight prompt, the fight (its HUD markup), then the win: the chip shows when the map is back. */
async function battleState(env: Env, map: MapJson) {
  const ok = (x: number, y: number) => x > 0 && x < map.cols && !'#~'.includes(map.terrain[y]![x]!);
  const gs = [...map.groups].sort((a, b) => Number(a.kind !== 'normal') - Number(b.kind !== 'normal'));
  const g = gs.find((q) => [1, 2, 3, 4].every((d) => ok(q.x + d, q.y))) ?? gs[0]!;
  teleport(env, MAP, g.x + 4, g.y, 'left');
  const { context, page } = await openTrip(env);
  await page.evaluate(`window.__chipSeen = false; new MutationObserver(() => { if (document.querySelector('.adventure-ui__coin-chip.is-on')) window.__chipSeen = true; }).observe(document.body, { subtree: true, attributes: true, childList: true });`);
  await page.keyboard.down('KeyA');
  const prompt = page.locator('.adventure-explore__prompt', { hasText: 'Giao chiến' });
  let prompted = false;
  for (let i = 0; i < 60 && !prompted; i += 1) {
    await page.waitForTimeout(100);
    prompted = await here(prompt);
  }
  await page.keyboard.up('KeyA');
  if (prompted) {
    await shot(env, page, 's-battle_prompt');
    const mp = await measure(page);
    states['s-battle_prompt'] = { prompt: mp.rects.prompt, glass: (mp.glass as Record<string, unknown>).prompt };
    glassCheck('prompt-glass', mp, 'prompt');
    await page.keyboard.press('Space');
  }
  await page.getByRole('button', { name: 'Bỏ chạy' }).first().waitFor({ timeout: 15_000 });
  await page.waitForTimeout(1500);
  await shot(env, page, 's-battle');
  states['s-battle'] = await measure(page);
  markup('battle', await html(page, '.adventure-ui__hud'));
  check('battle-has-pills', await here(page.locator('.adventure-ui__hud .a-hud__pills')), {});
  check('battle-prompt', prompted, { text: 'Giao chiến' });
  await page.getByRole('button', { name: 'Tự động' }).first().click({ timeout: 4000 }).catch(() => undefined);
  for (let i = 0; i < 40 && !(await here(page.locator('.adventure-explore'))); i += 1) {
    const done = page.getByRole('button', { name: /Nhận thưởng|Tiếp tục|Đóng/ }).first();
    if (await here(done)) await done.click().catch(() => undefined);
    await page.waitForTimeout(1000);
  }
  await page.waitForTimeout(600);
  const seen = (await page.evaluate('window.__chipSeen')) as boolean;
  await shot(env, page, 's-battle_back');
  const back = readRun(env);
  check('win-chip-on-return', seen, { phase: back.phase, chipSeen: seen }, true);
  await context.close();
}

/**
 * Watches the page's own clock: when each piece (a selector) last showed and when that showing went (performance.now, in the page);
 * `shows` counts the showings, `lastOff` is the last time it went (the loading screen's lift). A strip cut short by the loading screen
 * and shown again in full is measured by its full showing.
 */
const WATCH = (pieces: Record<string, string>) => `(() => { window.__life = {}; const pieces = ${JSON.stringify(pieces)}; const look = () => { for (const [k, sel] of Object.entries(pieces)) { const live = !!document.querySelector(sel); const r = (window.__life[k] ??= { on: null, off: null, shows: 0 }); const now = performance.now(); if (live && !r.live) { r.on = now; r.off = null; r.shows += 1; const at = (r.at = {}); for (const ms of [1000, 7000, 9000, 10000]) setTimeout(() => { at[ms] = !!document.querySelector(sel); }, ms); } if (!live && r.live) { r.off = now; r.lastOff = now; } r.live = live; } }; new MutationObserver(look).observe(document, { subtree: true, childList: true, attributes: true }); })()`;
const lifeOf = (page: Page, k: string) => page.evaluate(`window.__life['${k}']`) as Promise<{ on: number | null; off: number | null; at: Record<string, boolean> } | null>;
const inPage = (page: Page, sel: string) => page.evaluate(`!!document.querySelector(${JSON.stringify(sel)})`) as Promise<boolean>;

/** Waits until `ms` have passed since piece `k` showed (the page's clock), then the picture and whether `sel` is there. */
async function atMs(env: Env, page: Page, k: string, ms: number, name: string, sel: string) {
  await page.waitForFunction(`window.__life['${k}'] && window.__life['${k}'].on !== null && performance.now() - window.__life['${k}'].on >= ${ms}`, undefined, { timeout: 30_000 }).catch(() => undefined);
  const present = await inPage(page, sel);
  await shot(env, page, name);
  return present;
}

/** U3 `s-enter`, `s-lore`, `s-tip`, `s-dev`: the words that stay only as long as they take to read, and the dev bar's fold. */
async function wordsState(env: Env, id: string, map: MapJson) {
  const KEYS = '.adventure-explore__keys';
  const EVENT = '.adventure-explore__event:not(.is-tip)';
  const TIP = '.adventure-explore__event.is-tip';
  const watch = WATCH({ keys: KEYS, event: EVENT, tip: TIP, cover: '.world-loading.is-visible', active: '.adventure-ui.is-active' });
  const fresh = { ...env, base: id === 's-dev' ? `${ROOT}/?dev` : env.base };
  if (id === 's-tip') edit(env, (s) => void (s.areas.sobi_adventure.tipsSeen = []));
  if (id === 's-lore') {
    edit(env, (s) => void (s.areas.sobi_adventure.loreFound = []));
    teleport(env, MAP, 29, 28, 'up'); // under the sapling stone (29, 27)
  } else teleport(env, MAP, map.spawn.x, map.spawn.y, 'right');
  const { context, page } = await plazaTo(fresh, 'adventure', 1000, watch, true);
  await page.locator('.adventure-explore').waitFor({ timeout: 60_000 });
  if (id === 's-enter') {
    await page.waitForFunction("window.__life.keys && window.__life.keys.on !== null", undefined, { timeout: 30_000 });
    const shown1 = await atMs(env, page, 'keys', 1000, 's-enter_1s', KEYS);
    const m1 = await measure(page); // the strip's box while it shows (rects.keys)
    await atMs(env, page, 'keys', 9000, 's-enter_9s', KEYS);
    const life = await lifeOf(page, 'keys');
    const cover = (await page.evaluate("window.__life.cover ?? null")) as { lastOff?: number } | null;
    const at1 = life?.at['1000'] === true, at9 = life?.at['9000'] === true; // the page's own clock, not the screenshot's
    // The clock starts when the map is on screen: the later of the loading screen lifting and the Adventure becoming the shown Area (on a fast
    // machine the door is taken after the plaza's cover went and the scene, already in memory, comes up before a travel cover would show).
    // ms from that moment to the strip showing (small, not seconds).
    const active = (await page.evaluate("window.__life.active ?? null")) as { on: number | null } | null;
    const shownAt = cover?.lastOff != null ? Math.max(cover.lastOff, active?.on ?? -Infinity) : null;
    const afterCover = life?.on != null && shownAt !== null ? Math.round(life.on - shownAt) : null;
    states[id] = { at1, at9, shown1, afterCover, life: life && life.on !== null && life.off !== null ? life.off - life.on : null, ...m1, at9s: { keys: (await measure(page)).rects.keys } };
    check('enter-keys-rect-1s', !!m1.rects.keys && m1.rects.keys.w > 0 && m1.rects.keys.h > 0, m1.rects.keys);
    check('enter-keys-after-cover', afterCover !== null && afterCover >= 0 && afterCover < 1000, { afterCover, coverOff: cover?.lastOff ?? null, activeOn: active?.on ?? null });
    check('enter-keys-1s', at1, {});
    check('enter-keys-9s-gone', !at9, {});
    check('enter-keys-8000ms', !!life && life.on !== null && life.off !== null && Math.abs(life.off - life.on - 8000) <= 200, life);
  } else if (id === 's-lore') {
    await page.waitForTimeout(2500);
    if (!(await inPage(page, EVENT))) await page.keyboard.press('Space');
    await page.waitForFunction("window.__life.event && window.__life.event.on !== null", undefined, { timeout: 15_000 }).catch(() => undefined);
    await atMs(env, page, 'event', 1000, 's-lore_1s', EVENT);
    const m1 = await measure(page);
    await atMs(env, page, 'event', 7000, 's-lore_7s', EVENT);
    const life = await lifeOf(page, 'event');
    const at1 = life?.at['1000'] === true, at7 = life?.at['7000'] === true;
    states[id] = { at1, at7, life: life && life.on !== null && life.off !== null ? life.off - life.on : null, card: m1.eventCard, ...m1 };
    check('lore-card-1s', at1, {});
    check('lore-card-7s-gone', !at7, {});
    // The card's life as the PAGE clocks it (a MutationObserver stamping performance.now() when the card enters and leaves the DOM).
    const span = life && life.on !== null && life.off !== null ? +(life.off - life.on).toFixed(1) : null;
    check('lore-card-6000ms', span !== null && Math.abs(span - 6000) <= 150, { span, ...life });
    check('lore-card-le-6300', span !== null && span <= 6300, { span });
  } else if (id === 's-tip') {
    await page.waitForFunction("window.__life.tip && window.__life.tip.on !== null", undefined, { timeout: 30_000 });
    await atMs(env, page, 'tip', 10_000, 's-tip_10s', TIP);
    const at10 = (await lifeOf(page, 'tip'))?.at['10000'] === true;
    const m = await measure(page);
    await page.getByRole('button', { name: 'Đã hiểu' }).click();
    await page.waitForTimeout(500);
    const after = await inPage(page, TIP);
    await shot(env, page, 's-tip_after');
    const seen = ((JSON.parse(readFileSync(env.save, 'utf8')) as SaveShape).areas.sobi_adventure.tipsSeen ?? []).length;
    states[id] = { at10, afterClick: after, tipsSeen: seen, ...m };
    check('tip-still-at-10s', at10, {});
    glassCheck('tip-ok-glass', m, 'tipOk');
    check('tip-gone-on-ok', !after, {});
  } else {
    await page.waitForTimeout(2500);
    const bar = page.locator('.c-devtools');
    const open = (await bar.boundingBox())!;
    await shot(env, page, 's-dev_open');
    await page.locator('.c-devtools__fold').click();
    await page.waitForTimeout(400);
    const folded = (await bar.boundingBox())!;
    await shot(env, page, 's-dev');
    const m = await measure(page);
    states[id] = { open, folded, ...m };
    check('dev-folded-size', folded.height <= 28 && folded.width <= 40 && folded.y <= 1, { open, folded });
    glassCheck('dev-fold-glass', m, 'fold');
    check('dev-aria',(await page.locator('.c-devtools__fold').getAttribute('aria-expanded')) === 'false', {});
  }
  await context.close();
}

/**
 * U4 `s-focus-chest`, `s-focus-foe`: the bubble over the thing in reach. The party stands next to a chest (or walks west into a foe group
 * until its fight prompt shows); the bubble's words are the pill's, it stands on its anchor, the leader's frame is clear of it; then the
 * party walks away: the bubble is gone in the frame the pill goes (no fade on the way out), and the scene's marks are counted over a walk.
 */
async function focusState(env: Env, id: string, map: MapJson, maps: MapJson[]) {
  const foe = id === 's-focus-foe';
  let away: string;
  let chestAt: { chest: number[]; party: number[] } | null = null;
  if (foe) {
    const ok = (x: number, y: number) => x > 0 && x < map.cols && !'#~'.includes(map.terrain[y]![x]!);
    const gs = [...map.groups].sort((a, b) => Number(a.kind !== 'normal') - Number(b.kind !== 'normal'));
    const g = gs.find((q) => [1, 2, 3, 4].every((d) => ok(q.x + d, q.y))) ?? gs[0]!;
    teleport(env, MAP, g.x + 4, g.y, 'left');
    away = 'KeyD';
  } else {
    // The party stands one tile below and beside the chest (south-west first: the followers line up west of the leader): the chest's interact reach (58 px) takes the diagonal, the
    // leader stands in front of the chest's corner, not over it, and only its head is as high as the chest, so the bubble stays just over
    // the chest. From below the leader's picture would hide the chest; from above its body would stand where the bubble goes. Then the
    // plain sides, then any tile next to the chest. The nearest chest with such a tile the spawn can walk to.
    const reach = reachableTiles(MAPS[MAP]!, map.spawn);
    const free = (p: { x: number; y: number }) => p.x >= 0 && p.y >= 0 && p.x < map.cols && reach.has(p.y * map.cols + p.x);
    const list = chestSpots(maps, MAP, { tx: map.spawn.x, ty: map.spawn.y }, []);
    let c = list[0]!;
    let spot: { x: number; y: number } | undefined;
    for (const [dx, dy] of [[-1, 1], [1, 1], [-1, 0], [1, 0]] as const) {
      const hit = list.find((q) => {
        const k = map.chests.find((x) => x.id === q.id)!;
        return free({ x: k.x + dx, y: k.y + dy });
      });
      if (!hit) continue;
      const k = map.chests.find((x) => x.id === hit.id)!;
      [c, spot] = [hit, { x: k.x + dx, y: k.y + dy }];
      break;
    }
    if (!spot) {
      c = list.find((q) => q.spots.some(free))!;
      spot = c.spots.find(free)!;
    }
    const chest = map.chests.find((k) => k.id === c.id)!;
    chestAt = { chest: [chest.x, chest.y], party: [spot.x, spot.y] };
    const facing = spot.x < chest.x ? 'right' : spot.x > chest.x ? 'left' : spot.y < chest.y ? 'down' : 'up';
    teleport(env, MAP, spot.x, spot.y, facing);
    // From below the chest the way out is south (away from the chest and from what stands north of it).
    away = spot.y > chest.y ? 'KeyS' : { right: 'KeyA', left: 'KeyD', down: 'KeyW', up: 'KeyS' }[facing]!;
  }
  const { context, page } = await openTrip(env);
  if (foe) {
    await page.keyboard.down('KeyA');
    for (let i = 0; i < 60 && !(await here(page.locator('.adventure-explore__prompt', { hasText: 'Giao chiến' }))); i += 1) await page.waitForTimeout(100);
    await page.keyboard.up('KeyA');
  }
  await page.waitForTimeout(800);
  const shown = await here(page.locator('.adventure-explore__prompt'));
  await shot(env, page, id);
  const f = (await page.evaluate(FOCUS_MEASURE)) as FocusMeasure;
  const m = await measure(page);
  // The pill stays (and says 'Giao chiến' for a foe); the bubble says what it says.
  const pillOk = !!f.pill && (!foe || f.pill.includes('Giao chiến'));
  // How long the bubble outlives the pill once the party walks out of reach: a MutationObserver sees the pill go and the bubble lose
  // `is-on` in the same task they happen; 100 ms after the pill went the bubble's computed opacity is read (it has no fade on the way out).
  await page.evaluate(`void (window.__gone = new Promise((done) => { const t = { was: true }; const look = () => { const now = performance.now(); const pill = !!document.querySelector('.adventure-explore__prompt'); const b = document.querySelector('.adventure-ui__bubble'); if (!pill && t.was) window.__offAt = now; t.was = pill; if (!pill && t.pill === undefined) { t.pill = now; setTimeout(() => { const c = b && getComputedStyle(b); t.at100 = { ms: Math.round(performance.now() - t.pill), on: !!b && b.classList.contains('is-on'), opacity: c ? Number(c.opacity) : 0, visibility: c ? c.visibility : null }; if (t.bubble !== undefined) done(t); }, 100); } if (!(b && b.classList.contains('is-on')) && t.bubble === undefined) t.bubble = now; if (t.at100 && t.bubble !== undefined) done(t); }; new MutationObserver(look).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] }); setTimeout(() => done(null), 40000); }))`);
  // The pair of pictures for B4#3: the bubble on the last moment in reach (the leave key not yet down), then 100 ms after the pill went.
  const offPlus = `new Promise((r) => { const t0 = performance.now(); const tick = () => { const now = performance.now(); if (window.__offAt !== undefined && now >= window.__offAt + 100) return r(Math.round(now - window.__offAt)); if (now > t0 + 3000) return r(null); setTimeout(tick, 2); }; tick(); })`;
  let pair: { key: string; before: { on: boolean; pill: boolean }; afterMs: number; after: { on: boolean; pill: boolean } } | null = null;
  const bubbleOn = async () => ({ on: ((await page.evaluate(FOCUS_MEASURE)) as FocusMeasure).on, pill: await here(page.locator('.adventure-explore__prompt')) });
  // The way out first, then the others (a chest by a tree may not give way on the first): until the party is out of reach.
  // The marks' rate as the page clocks it: every change of the layer's mark count stamped with performance.now(), then the most stamps in any
  // 1 s window from here to the last leave (B4: at most 30 marks in any second). A count over a wall-clock span would also take in the marks sent while a picture
  // was being taken before the span began.
  await page.evaluate(`void (() => { const fx = document.querySelector('.adventure-ui__fx'); const mk = (window.__mk = []); if (fx) new MutationObserver((rs) => { for (const r of rs) if (r.attributeName === 'data-marks') mk.push(performance.now()); }).observe(fx, { attributes: true, attributeFilter: ['data-marks'] }); })()`);
  let span = 0;
  for (const key of [...new Set([away, 'KeyA', 'KeyD', 'KeyS', 'KeyW'])]) {
    if (!(await here(page.locator('.adventure-explore__prompt')))) break;
    const before: { on: boolean; pill: boolean } | null = pair ? null : await bubbleOn();
    if (!pair) await shot(env, page, `${id}_leave-0ms`);
    await page.keyboard.down(key);
    const w0 = Date.now();
    const afterMs: number | null = pair ? null : ((await page.evaluate(offPlus)) as number | null);
    // Only a clean leave counts (nothing else came into reach on the way): else the next way out is tried, its own 0 ms picture first.
    if (afterMs !== null && before && !(await here(page.locator('.adventure-explore__prompt')))) {
      const after = await bubbleOn(); // read at +100 ms, before the picture (a picture takes a while on a slow machine)
      await shot(env, page, `${id}_leave-100ms`);
      pair = { key, before, afterMs, after };
    }
    await page.evaluate('window.__offAt = undefined');
    const rest = 1000 - (Date.now() - w0);
    if (rest > 0) await page.waitForTimeout(rest);
    span += Date.now() - w0;
    await page.keyboard.up(key);
    await page.waitForTimeout(400);
  }
  const stamps = (await page.evaluate('window.__mk')) as number[];
  const rate = Math.max(0, ...stamps.map((t0) => stamps.filter((x) => x >= t0 && x < t0 + 1000).length));
  const marksInfo = { n: stamps.length, walkMs: span, maxIn1s: rate };
  const gone = (await page.evaluate('window.__gone')) as { pill: number; bubble: number; at100: { ms: number; on: boolean; opacity: number; visibility: string | null } } | null;
  const lateMs = gone ? Math.round(gone.bubble - gone.pill) : null;
  states[id] = { shown, ...f, pillOk, goneMs: lateMs, at100: gone?.at100 ?? null, pair, chestAt, marksPerS: rate, marksInfo, ...m };
  const name = foe ? 'foe' : 'chest';
  check(`${name}-bubble-on`, shown && f.on, { on: f.on, shown });
  check(`${name}-bubble-words`, f.on && f.text === f.pill && pillOk, { bubble: f.text, pill: f.pill });
  check(`${name}-bubble-centre-4px`, f.dx !== null && f.dx <= 4, { dx: f.dx, anchor: f.anchor, rect: f.rect });
  check(`${name}-bubble-over-thing-80`, f.bottomToAnchor !== null && f.bottomToAnchor >= 0 && f.bottomToAnchor <= 80, { bottomToAnchor: f.bottomToAnchor, chestAt });
  if (foe) check('foe-tag-in-bubble', !!f.tag && f.tag.includes('×'), { tag: f.tag });
  check(`${name}-leader-clear`, f.leaderHit === 0, { leaderHit: f.leaderHit, leader: f.leader, rect: f.rect });
  check(`${name}-glass`, !!f.glass && f.glass.alpha >= 0.5 && f.glass.alpha <= 0.8 && f.glass.lum < 0.15, f.glass);
  // The bubble fades in only: it goes with no fade, so its class going in the pill's task and the 100 ms read are the whole story.
  check(`${name}-gone-100ms`, lateMs !== null && lateMs <= 100 && !!gone && gone.at100.opacity <= 0.05 && gone.at100.visibility === 'hidden', { lateMs, at100: gone?.at100 });
  // The pair needs a clean way out (nothing else in reach on it): the foe's walk east has one; the chest's corner may not (then INFO).
  if (foe || pair) check(`${name}-leave-pair`, !!pair && pair.before.on && pair.before.pill && !pair.after.on && !pair.after.pill, pair);
  else console.log(`INFO ${name}-leave-pair no clean way out of reach from this spot`);
  check(`${name}-marks-30s`, rate <= 30 && stamps.length > 0, marksInfo);
  check(`${name}-canvas-is-frame`, !!f.canvas && !!f.host && Math.abs(f.canvas.x - f.host.x) <= 2 && Math.abs(f.canvas.w - f.host.w) <= 2 && Math.abs(f.canvas.h - f.host.h) <= 2, { canvas: f.canvas, host: f.host });
  await context.close();
}

interface FocusMeasure { on: boolean; text: string | null; tag: string | null; pill: string | null; rect: Box; canvas: Box; host: Box; anchor: { x: number | null; y: number | null }; dx: number | null; bottomToAnchor: number | null; leader: Box; leaderHit: number | null; marks: number; glass: { alpha: number; lum: number } | null }

void main();
