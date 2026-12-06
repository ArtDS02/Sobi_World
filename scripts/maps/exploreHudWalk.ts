// U5 states of exploreHudShots.ts (explore-hud-minimal design §B5): the HUD gives way when the party walks. Split from the main script, which
// hands over its tools. `s-walk` fade (0.3 s / 1.0 s, back within 200 ms), `s-dodge` a cluster the leader's frame comes near, `s-hidden` the
// control `dock` (H) hides every cluster and the NPC, `s-scale80` / `s-scale120` the size setting, `s-reduce` no tweening with reduce motion.
import type { Page } from '@playwright/test';
import { WALK_TILES } from '../../src/areas/adventure/logic/maps';
import { FOCUS_MEASURE } from './exploreHudMeasure';
import { shot, sleep, teleport, type Env, type MapJson } from './gameForestSteps';

type Box = { x: number; y: number; w: number; h: number } | null;
interface Piece { opacity: number; pe: string; cls: string; td: string; ow: number; oh: number; vis: string }
interface U5 { top: Piece | null; where: Piece | null; chip: Piece | null; event: Piece | null; bubble: Piece | null; host: string | null; hudScale: string | null }
type Measured = { hudShare: number; centerHits: number; rects: Record<string, Box>; edges: Record<string, { left: number; top: number; right: number; bottom: number } | null>; u5: U5 };

export interface Tools {
  env: Env;
  map: MapJson;
  mapId: string;
  W: number;
  check(id: string, pass: boolean, detail: unknown, info?: boolean): void;
  states: Record<string, unknown>;
  /** A page on the trip's map (the trip started), with `init` run before the game loads. */
  open(init?: string, size?: { w: number; h: number }): Promise<{ context: { close(): Promise<void> }; page: Page }>;
  /** A page that keeps what the screen shows by itself (no card dismissed). */
  openQuiet(init: string): Promise<{ context: { close(): Promise<void> }; page: Page }>;
  measure(page: Page): Promise<Measured>;
  /** The save every state starts from: `team` pigs, the strong lead. */
  prepare(team: number): void;
  edit(fn: (s: { areas: { sobi_adventure: { loreFound?: string[]; run: null | { team: { hp: number; stats: { hp: number } }[] } } }; settings: { reduceMotion?: boolean } }) => void): void;
}

const settingsInit = (view: string, extra: object) => `localStorage.setItem('sobiworld.settings', JSON.stringify({ mapView: '${view}', ...${JSON.stringify(extra)} }));`;
const opacity = (page: Page, sel: string) => page.evaluate(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); return e ? +getComputedStyle(e).opacity : null; })()`) as Promise<number | null>;

/** Records the top cluster's opacity every frame, and when D went down and up (the page's clock). */
const RECORD = `(() => { const w = (window.__w = { down: null, up: null, log: [], marks: [], flips: [] });
  const fx = document.querySelector('.adventure-ui__fx'); const host = document.querySelector('.adventure-ui');
  if (fx) new MutationObserver(() => w.marks.push(performance.now())).observe(fx, { attributes: true, attributeFilter: ['data-leader'] });
  new MutationObserver(() => w.flips.push([performance.now(), host.classList.contains('is-walking')])).observe(host, { attributes: true, attributeFilter: ['class'] });
  document.addEventListener('keydown', (e) => { if (e.code === 'KeyD' && w.down === null) w.down = performance.now(); }, true);
  document.addEventListener('keyup', (e) => { if (e.code === 'KeyD') w.up = performance.now(); }, true);
  const loop = () => { const e = document.querySelector('.adventure-explore__top'); if (e && w.log.length < 4000) w.log.push([performance.now(), +getComputedStyle(e).opacity, document.querySelector('.adventure-ui').classList.contains('is-walking')]); requestAnimationFrame(loop); };
  requestAnimationFrame(loop); })()`;
interface Rec { down: number | null; up: number | null; log: [number, number, boolean][]; marks: number[]; flips: [number, boolean][] }
const readNow = (page: Page) => page.evaluate(`(() => { const e = document.querySelector('.adventure-explore__top'); return { ms: performance.now() - window.__w.down, opacity: +getComputedStyle(e).opacity, walking: document.querySelector('.adventure-ui').classList.contains('is-walking') }; })()`) as Promise<{ ms: number; opacity: number; walking: boolean }>;

export async function walkState(t: Tools, id: string) {
  if (id === 's-walk') return walk(t);
  if (id === 's-dodge') return dodge(t);
  if (id === 's-hidden') return hidden(t);
  if (id === 's-reduce') return reduce(t);
  if (id === 's-hurt') return hurt(t);
  if (id === 's-menu-key') return menuKey(t);
  return scaled(t, id === 's-scale80' ? 80 : 120);
}

async function walk(t: Tools) {
  t.prepare(3);
  teleport(t.env, t.mapId, t.map.spawn.x, t.map.spawn.y, 'right');
  const { context, page } = await t.open();
  await page.waitForTimeout(2000);
  await page.evaluate(RECORD);
  await page.keyboard.down('KeyD');
  await page.waitForFunction('window.__w.down !== null && performance.now() - window.__w.down >= 300');
  const at03 = await readNow(page);
  await page.waitForFunction('performance.now() - window.__w.down >= 1000');
  const at10 = await readNow(page);
  await shot(t.env, page, 's-walk');
  const m = await t.measure(page);
  // The mouse over a faded cluster lights it (while the key is still down).
  const r = m.rects.top!;
  await page.mouse.move(r.x + r.w / 2, r.y + r.h / 2);
  await page.waitForTimeout(250);
  const hover = await opacity(page, '.adventure-explore__top');
  await page.mouse.move(800, 450);
  await page.waitForTimeout(700);
  await page.keyboard.up('KeyD');
  await page.waitForTimeout(500);
  const rec = (await page.evaluate('window.__w')) as Rec;
  const after = rec.log.find((s) => s[0] >= rec.up! && s[1] >= 0.98);
  const back = after ? +(after[0] - rec.up!).toFixed(0) : null;
  const gaps = rec.marks.slice(1).map((v, i) => v - rec.marks[i]!);
  const markStats = { n: rec.marks.length, maxGap: +Math.max(0, ...gaps).toFixed(0), over90: gaps.filter((g) => g > 90).length };
  t.states['s-walk'] = { at03, at10, hover, backMs: back, markStats, flips: rec.flips.map(([ms, on]) => [+(ms - rec.down!).toFixed(0), on]), ...m };
  t.check('walk-0.3s-full', at03.opacity === 1 && !at03.walking, at03);
  t.check('walk-1.0s-0.45', Math.abs(at10.opacity - 0.45) <= 0.02 && at10.walking, { ...at10, markStats });
  t.check('walk-hover-lights', hover !== null && hover >= 0.98, { hover });
  t.check('walk-stop-200ms', back !== null && back <= 200, { backMs: back });
  await context.close();
}

/** The party stands where the leader's frame comes within 16 px of a cluster: that cluster steps aside (opacity 0.2, no pointer), the other stays. */
async function dodge(t: Tools) {
  const ok = (x: number, y: number) => WALK_TILES.has(t.map.terrain[y]![x]!);
  const tiles: { x: number; y: number }[] = [];
  for (let y = 0; y < t.map.rows; y += 1) for (let x = 0; x < t.map.cols; x += 1) if (ok(x, y)) tiles.push({ x, y });
  // A camera that clamps at the map's edges puts the leader nearest a corner of the screen on the topmost walkable tiles at the map's left / right end.
  const top = (side: (x: number) => boolean) => tiles.filter((q) => side(q.x)).reduce((a, b) => (b.y < a.y || (b.y === a.y && Math.abs(b.x - t.map.cols / 2) > Math.abs(a.x - t.map.cols / 2)) ? b : a));
  const right = tiles.reduce((a, b) => (b.x > a.x || (b.x === a.x && b.y < a.y) ? b : a));
  // A short window (the game may be resized): the camera keeps the leader at the middle of the height, so only in a window this short is its frame near a corner cluster.
  // In a 1600 px wide one the classic map (fitted to the height) ends far left of the compass; a window as wide as that map puts its east end under the compass.
  const cases = [
    { c: top((x) => x <= 12), size: { w: 1600, h: 240 }, name: 's-dodge' },
    { c: right, size: { w: 1600, h: 240 }, name: 's-dodge_right' },
    { c: right, size: { w: 700, h: 240 }, name: 's-dodge_right-hit' },
  ];
  const out: unknown[] = [];
  let engaged = false;
  let whereEngaged = false;
  for (const { c, size, name } of cases) {
    t.prepare(3);
    teleport(t.env, t.mapId, c.x, c.y, 'down');
    const { context, page } = await t.open('', size);
    await page.waitForTimeout(2500);
    const f = (await page.evaluate(FOCUS_MEASURE)) as { leader: Box };
    const m = await t.measure(page);
    const L = f.leader;
    const hit = (b: Box) => !!L && !!b && L.x - 16 < b.x + b.w && L.x + L.w + 16 > b.x && L.y - 16 < b.y + b.h && L.y + L.h + 16 > b.y;
    const u = m.u5;
    const expect = { top: hit(m.rects.top ?? null), where: hit(m.rects.where ?? null) };
    const got = { top: !!u.top?.cls.includes('is-dodged'), where: !!u.where?.cls.includes('is-dodged') };
    await shot(t.env, page, name);
    out.push({ name, size, tile: c, leader: L, expect, got, top: u.top, where: u.where, rects: { top: m.rects.top, where: m.rects.where }, hudShare: m.hudShare });
    t.check(`dodge-matches-geometry@${c.x},${c.y}@${size.w}x${size.h}`, expect.top === got.top && expect.where === got.where, { expect, got, leader: L });
    for (const k of ['top', 'where'] as const) {
      const p = u[k];
      if (got[k] && p) {
        engaged = true;
        if (k === 'where') whereEngaged = true;
        t.check(`dodge-${k}-opacity-0.2`, Math.abs(p.opacity - 0.2) <= 0.02 && p.pe === 'none', { opacity: p.opacity, pe: p.pe, cls: p.cls });
        const other = u[k === 'top' ? 'where' : 'top'];
        t.check(`dodge-${k}-other-untouched`, !!other && !other.cls.includes('is-dodged') && other.pe !== 'none' && other.opacity >= 0.98, { other });
      }
    }
    await context.close();
    await sleep(2500); // the page saves the trip as it closes: the next teleport must come after
  }
  t.states['s-dodge'] = out;
  // The diorama's camera keeps the leader at the middle of the screen's height, so there no cluster is ever near it (INFO); the classic camera clamps at the map's edges.
  // The diorama's camera stands the leader too far in from the corners for any window the game takes (INFO there: the geometry check above still holds); the classic one does not.
  t.check('dodge-engaged', engaged || t.env.view === 'diorama', { engaged, tried: out.length, view: t.env.view });
  t.check('dodge-where-engaged', whereEngaged || t.env.view === 'diorama', { whereEngaged, view: t.env.view });
}

async function hidden(t: Tools) {
  t.prepare(1);
  teleport(t.env, t.mapId, t.map.spawn.x, t.map.spawn.y, 'right');
  const { context, page } = await t.open();
  await page.waitForTimeout(2000);
  const store = () => page.evaluate("localStorage.getItem('sobiworld.settings')") as Promise<string | null>;
  const s0 = await store();
  const before = await t.measure(page);
  const npc0 = before.rects.npc;
  await page.keyboard.press('KeyH');
  await page.waitForTimeout(500);
  const off = await t.measure(page);
  await shot(t.env, page, 's-hidden');
  const npc1 = off.rects.npc;
  await page.keyboard.press('KeyH');
  await page.waitForTimeout(500);
  const on = await t.measure(page);
  const npc2 = on.rects.npc;
  const s1 = await store();
  t.states['s-hidden'] = { npc: [npc0, npc1, npc2], before: before.rects, off: off.rects, on: on.rects, hudShares: [before.hudShare, off.hudShare, on.hudShare], settingsSame: s0 === s1, ...off };
  t.check('hidden-clusters-gone', !off.rects.top && !off.rects.where && !off.rects.chip, { top: off.rects.top, where: off.rects.where });
  t.check('hidden-npc-gone', !!npc0 && !npc1, { npc: [npc0, npc1] });
  // The guide's bell goes with the HUD on the exploration screen (and comes back with it).
  t.check('hidden-bell-gone', !!before.rects.bell && !off.rects.bell && !!on.rects.bell, { bell: [before.rects.bell, off.rects.bell, on.rects.bell] });
  t.check('hidden-hudShare-0', off.hudShare <= 0.05, { hudShare: off.hudShare });
  t.check('hidden-again-shows', !!on.rects.top && !!on.rects.where && !!npc2, { top: on.rects.top, where: on.rects.where, npc2 });
  t.check('hidden-settings-same', s0 === s1, { s0, s1 });
  await context.close();
}

/** The size setting (a device preference, written to the page's settings before the game loads). */
async function scaled(t: Tools, pct: 80 | 120) {
  t.prepare(3);
  teleport(t.env, t.mapId, t.map.spawn.x, t.map.spawn.y, 'right');
  const { context, page } = await t.open(settingsInit(t.env.view, { hudScale: pct }));
  await page.waitForTimeout(2000);
  const name = `s-scale${pct}`;
  await shot(t.env, page, name);
  const m = await t.measure(page);
  const u = m.u5;
  const top = m.rects.top!;
  const k = pct / 100;
  // The layout width (unscaled) of the cluster is its width at 100%: the scaled box is that times the size.
  const ratio = u.top ? +(top.w / u.top.ow).toFixed(3) : null;
  const whereRatio = u.where && m.rects.where ? +(m.rects.where.w / u.where.ow).toFixed(3) : null;
  const inside = Object.values(m.edges).every((e) => !e || Math.min(e.left, e.top, e.right, e.bottom) >= 0);
  t.states[name] = { pct, ratio, whereRatio, inside, topW: top.w, layoutW: u.top?.ow, ...m };
  t.check(`${name}-data-attr`, u.hudScale === String(pct), { hudScale: u.hudScale });
  t.check(`${name}-top-width`, !!u.top && Math.abs(top.w - u.top.ow * k) <= 2, { rect: top.w, layout: u.top?.ow, expect: u.top ? +(u.top.ow * k).toFixed(1) : null });
  t.check(`${name}-inside-frame`, inside, m.edges);
  // The right cluster keeps out of the middle 60 % of the frame (its left edge right of 80 % of the width) at every size.
  const rightLeft = Math.min(...[m.rects.where, m.rects.map].filter((b): b is NonNullable<Box> => !!b).map((b) => b.x));
  if (t.W === 1600) t.check(`${name}-right-clear-of-middle`, rightLeft >= t.W * 0.8 && m.centerHits === 0, { rightLeft, edge: t.W * 0.8, centerHits: m.centerHits });
  if (t.W === 1600) t.check(`${name}-hudShare`, m.hudShare <= (pct === 80 ? 4.0 : 8.7), { hudShare: m.hudShare, ceiling: pct === 80 ? 4.0 : 8.7 });
  else t.check(`${name}-hudShare-info`, true, { hudShare: m.hudShare, width: t.W }, true);
  await context.close();
}

async function reduce(t: Tools) {
  t.prepare(1);
  t.edit((s) => {
    s.settings.reduceMotion = true;
    s.areas.sobi_adventure.loreFound = [];
  });
  teleport(t.env, t.mapId, 29, 28, 'up'); // under the sapling stone, so the event card has something to show
  const { context, page } = await t.openQuiet('');
  await page.locator('.adventure-explore').waitFor({ timeout: 60_000 });
  await page.waitForTimeout(2500);
  if (!(await page.locator('.adventure-explore__event:not(.is-tip)').count())) await page.keyboard.press('Space');
  await page.waitForTimeout(600);
  await shot(t.env, page, 's-reduce');
  const m = await t.measure(page);
  const u = m.u5;
  t.edit((s) => void (s.settings.reduceMotion = false));
  t.states['s-reduce'] = { host: u.host, top: u.top?.td, where: u.where?.td, chip: u.chip?.td, event: u.event?.td, bubble: u.bubble?.td, ...m };
  t.check('reduce-host-class', !!u.host && u.host.includes('is-reduce'), { host: u.host });
  for (const k of ['top', 'where', 'chip', 'event', 'bubble'] as const) t.check(`reduce-${k}-0s`, !!u[k] && u[k]!.td.split(',').every((d) => d.trim() === '0s'), { td: u[k]?.td ?? null });
  await context.close();
}

/**
 * Health falling while the party walks lights the corners again (B5#1). Exploring never hurts the party, so the save is edited while the
 * page walks: the dev save server tells the page, the store loads it and the second pig's ring drops. Measured in the page: the frame
 * the pig's label changed, and the first frame after it with the cluster at opacity 1.
 */
async function hurt(t: Tools) {
  t.prepare(3);
  teleport(t.env, t.mapId, t.map.spawn.x, t.map.spawn.y, 'right');
  const { context, page } = await t.open();
  await page.waitForTimeout(2000);
  await page.evaluate(`(() => { const h = (window.__h = { label0: null, hpAt: null, backAt: null, walkingAtHp: null, host0: document.querySelector('.adventure-ui'), log: [] });
    const label = () => document.querySelectorAll('.adventure-explore__dot')[1]?.getAttribute('aria-label') ?? null; h.label0 = label();
    const loop = () => { const now = performance.now(); const e = document.querySelector('.adventure-explore__top'); const op = e ? +getComputedStyle(e).opacity : null; const walking = document.querySelector('.adventure-ui').classList.contains('is-walking');
      if (h.hpAt === null && label() !== h.label0) { h.hpAt = now; h.walkingAtHp = walking; h.opAtHp = op; }
      if (h.hpAt !== null && h.backAt === null && op !== null && op >= 0.98) h.backAt = now;
      if (h.log.length < 3000) h.log.push([Math.round(now), op, walking]);
      requestAnimationFrame(loop); }; requestAnimationFrame(loop); })()`);
  await page.keyboard.down('KeyD');
  await page.waitForFunction("document.querySelector('.adventure-ui').classList.contains('is-walking')", undefined, { timeout: 5000 });
  await page.waitForTimeout(400); // fully faded (0.45)
  const faded = await opacity(page, '.adventure-explore__top');
  t.edit((s) => {
    const pig = s.areas.sobi_adventure.run!.team[1]!;
    pig.hp = Math.max(1, Math.floor(pig.stats.hp * 0.3));
  });
  await page.waitForFunction('window.__h.backAt !== null', undefined, { timeout: 8000 }).catch(() => undefined);
  await shot(t.env, page, 's-hurt');
  // Still walking: the corners fade again once the walk has run its 600 ms anew.
  await page.waitForTimeout(1000);
  const refaded = await opacity(page, '.adventure-explore__top');
  await page.keyboard.up('KeyD');
  const h = (await page.evaluate('(() => { const h = window.__h; return { label0: h.label0, label1: document.querySelectorAll(".adventure-explore__dot")[1]?.getAttribute("aria-label") ?? null, hpAt: h.hpAt, backAt: h.backAt, walkingAtHp: h.walkingAtHp, opAtHp: h.opAtHp, sameHost: h.host0 === document.querySelector(".adventure-ui") }; })()')) as { label0: string | null; label1: string | null; hpAt: number | null; backAt: number | null; walkingAtHp: boolean | null; opAtHp: number | null; sameHost: boolean };
  const backMs = h.hpAt !== null && h.backAt !== null ? Math.round(h.backAt - h.hpAt) : null;
  t.states['s-hurt'] = { faded, refaded, backMs, ...h };
  t.check('hurt-faded-before', faded !== null && Math.abs(faded - 0.45) <= 0.03, { faded });
  t.check('hurt-hp-fell', h.hpAt !== null && h.label0 !== h.label1, { label0: h.label0, label1: h.label1 });
  t.check('hurt-back-200ms', backMs !== null && backMs <= 200, { backMs, opAtHp: h.opAtHp, walkingAtHp: h.walkingAtHp, sameHost: h.sameHost });
  t.check('hurt-fades-again', refaded !== null && Math.abs(refaded - 0.45) <= 0.03, { refaded });
  await context.close();
}

/** The Menu's list shows the key the player bound (B5 open item a): the bag on B instead of I, written to the settings before the game loads. */
async function menuKey(t: Tools) {
  t.prepare(1);
  teleport(t.env, t.mapId, t.map.spawn.x, t.map.spawn.y, 'right');
  const { context, page } = await t.open(settingsInit(t.env.view, { keys: { inventory: ['KeyB', null] } }));
  await page.waitForTimeout(2000);
  await page.locator('.adventure-explore__btn[aria-haspopup="menu"]').click();
  await page.waitForTimeout(400);
  await shot(t.env, page, 's-menu-key');
  const kbd = (await page.evaluate("[...document.querySelectorAll('.adventure-explore__menu-item')].map((b) => [b.className, b.querySelector('kbd')?.textContent ?? null])")) as [string, string | null][];
  const items = kbd.find(([c]) => c.includes('is-items'))?.[1] ?? null;
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  // The new key opens the bag too.
  await page.keyboard.press('KeyB');
  await page.waitForTimeout(600);
  const bag = (await page.locator('.c-window__panel').count()) > 0;
  t.states['s-menu-key'] = { kbd, items, bagOnB: bag };
  t.check('menu-key-rebound', items === 'B', { items, kbd });
  t.check('menu-key-opens-bag', bag, { bag });
  await context.close();
}
