// Pieces of map2dPilot.ts (design map-2d U3 §B2 "→ v3"): strips of evenly spaced frames of the pilot (walking P1 → P2 →
// P3, and stepping into the hidden area) with the alpha of every fading piece per frame and a contact sheet per strip,
// then a shell panel opened over the pilot (seen whole, the party stands still, closing walks on).
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { PNG } from 'pngjs';
import { canStand } from '../../src/systems/character';
import { AB } from '../../src/areas/adventure/logic/config/content';
import { walkableOf } from '../../src/areas/adventure/logic/map2d/grid';
import { inPolygon } from '../../src/areas/adventure/logic/map2d/layers';
import type { Pack } from '../../src/areas/adventure/logic/map2d/pack';
import { call, frameOf, hold, inside, picture, solidCover, state, type Ctx } from './map2dPilotKit';
import type { Point, Points } from './map2dPilotView';

/** Game ms between two frames of a strip. */
const FRAME_MS = 100;
const MIN_FRAMES = 8;
const MAX_FRAMES = 48;
/** A change of an alpha smaller than this is not a step (rounding, the last bit of an ease). */
const STEP = 0.01;
/** Route px the hidden strip begins before the leader crosses into the area (its first frames show it still shut). */
const LEAD_PX = 60;
/** Route px walked before that, unshot, so that the followers trail the leader's own way, outside the area too. */
const RUNUP_PX = 240;
/** Frames of the area half open the hidden strip has to show. */
const MIN_BETWEEN = 3;

/** The cells from `a` to `b` the party can stand on (breadth first over the pack's walk grid, 8 neighbours). */
function routeOf(pack: Pack, a: Point, b: Point): Point[] {
  const walk = walkableOf(pack, false);
  const cols = pack.width / pack.cell;
  const rows = pack.height / pack.cell;
  const cellOf = (p: Point) => Math.floor(p.y / pack.cell) * cols + Math.floor(p.x / pack.cell);
  const centre = (i: number): Point => ({ x: ((i % cols) + 0.5) * pack.cell, y: (Math.floor(i / cols) + 0.5) * pack.cell });
  const from = new Map<number, number>([[cellOf(a), -1]]);
  const queue = [cellOf(a)];
  const goal = cellOf(b);
  while (queue.length > 0 && !from.has(goal)) {
    const i = queue.shift()!;
    const [cx, cy] = [i % cols, Math.floor(i / cols)];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]] as const) {
      const [nx, ny] = [cx + dx, cy + dy];
      const n = ny * cols + nx;
      if (nx < 0 || ny < 0 || nx >= cols || ny >= rows || from.has(n) || !canStand(centre(n), walk)) continue;
      from.set(n, i);
      queue.push(n);
    }
  }
  const path: Point[] = [b];
  for (let i = from.get(goal) ?? -1; i >= 0; i = from.get(i)!) path.unshift(centre(i));
  return path;
}

interface Frame {
  i: number; ms: number; x: number; y: number; followers: { x: number; y: number }[]; fading: Record<string, number>;
  /** The hidden area: how far it is open (0..1) and the alpha of each piece covering it. */
  revealed: number; cover: number[];
}

/** Shrinks each frame by 4 into a sheet of four columns. */
function contactSheet(shots: Buffer[], file: string) {
  const k = 4;
  const imgs = shots.map((b) => PNG.sync.read(b));
  const w = Math.floor(imgs[0]!.width / k);
  const h = Math.floor(imgs[0]!.height / k);
  const cols = 4;
  const sheet = new PNG({ width: w * cols, height: h * Math.ceil(imgs.length / cols) });
  imgs.forEach((img, n) => {
    const [ox, oy] = [(n % cols) * w, Math.floor(n / cols) * h];
    for (let y = 0; y < h; y += 1)
      for (let x = 0; x < w; x += 1)
        for (let c = 0; c < 4; c += 1) {
          let sum = 0;
          for (let sy = 0; sy < k; sy += 1) for (let sx = 0; sx < k; sx += 1) sum += img.data[((y * k + sy) * img.width + x * k + sx) * 4 + c]!;
          sheet.data[((oy + y) * sheet.width + ox + x) * 4 + c] = Math.round(sum / (k * k));
        }
  });
  writeFileSync(file, PNG.sync.write(sheet));
}

/** Times each piece's alpha turned from falling to rising or back (a fade in and out is one; more is a flicker). */
function turnsOf(frames: Frame[]): Record<string, number> {
  const keys = new Set(frames.flatMap((f) => Object.keys(f.fading)));
  const out: Record<string, number> = {};
  for (const key of keys) {
    let last = 0;
    let turns = 0;
    const alphas = frames.map((f) => f.fading[key] ?? 1);
    for (let n = 1; n < alphas.length; n += 1) {
      const d = alphas[n]! - alphas[n - 1]!;
      if (Math.abs(d) < STEP) continue;
      const dir = Math.sign(d);
      if (last !== 0 && dir !== last) turns += 1;
      last = dir;
    }
    out[key] = turns;
  }
  return out;
}

/** One strip: `move(n)` steps the frozen pilot on by one frame; every frame is shot, the alphas printed. */
async function strip(ctx: Ctx, page: Page, name: string, frames: number, move: () => Promise<unknown>): Promise<Frame[]> {
  const dir = join(ctx.env.out, name);
  mkdirSync(dir, { recursive: true });
  const shots: Buffer[] = [];
  const out: Frame[] = [];
  for (let i = 0; i < frames; i += 1) {
    if (i > 0) await move();
    await page.waitForTimeout(60);
    const s = await state(page);
    shots.push(await page.screenshot({ path: join(dir, `f${String(i).padStart(2, '0')}.png`) }));
    const cover = s.hidden.cover.map((a) => Number(a.toFixed(3)));
    out.push({ i, ms: i * FRAME_MS, x: Math.round(s.x), y: Math.round(s.y), followers: s.followerSpots, fading: s.fading, revealed: s.revealed, cover });
    console.log(`${name} f${String(i).padStart(2, '0')} t=${i * FRAME_MS}ms at (${Math.round(s.x)}, ${Math.round(s.y)}) revealed ${s.revealed} cover ${JSON.stringify(cover)} fading ${JSON.stringify(s.fading)}`);
  }
  contactSheet(shots, join(dir, `${name}_sheet.png`));
  writeFileSync(join(dir, 'frames.json'), JSON.stringify(out, null, 1));
  return out;
}

/** Steers the frozen pilot along the route kept in the page (`window.__route`) for one frame's worth of fixed steps. */
const steer = (page: Page) =>
  page.evaluate(
    `(() => { const r = window.__route; const h = window.map2dPilot; for (let t = 0; t < ${FRAME_MS}; t += 16) { const s = h.state(); while (r.length > 1 && Math.hypot(r[0].x - s.x, r[0].y - s.y) < 8) r.shift(); const d = Math.hypot(r[0].x - s.x, r[0].y - s.y); if (d < 3) h.advance(0, 0, 16); else h.advance((r[0].x - s.x) / d, (r[0].y - s.y) / d, 16); } })()`,
  );

/** B2 "→ v3" (i): the two strips. */
export async function stripChecks(ctx: Ctx, page: Page, pack: Pack, at: Points) {
  const { report } = ctx;
  // Walk: P1, behind the trunk (P2), out in front of it (P3), then stand.
  const route = [...routeOf(pack, at.start, at.behind), ...routeOf(pack, at.behind, at.front)];
  await call(page, `place(${at.start.x}, ${at.start.y})`);
  await page.waitForTimeout(1200);
  await call(page, 'freeze(true)');
  await page.evaluate(`window.__route = ${JSON.stringify(route)}`);
  // Frames for the route at walking speed (diagonal cells counted as one), then a second of standing at P3.
  const walkFrames = Math.min(MAX_FRAMES, Math.max(MIN_FRAMES, Math.ceil((route.length * pack.cell) / AB.explore.speed / (FRAME_MS / 1000)) + 10));
  const walk = await strip(ctx, page, 'strip_walk', walkFrames, () => steer(page));
  const last = await state(page);
  await call(page, 'freeze(false)');
  const end = walk.at(-1)!;
  const turns = turnsOf(walk);
  const trunkSeen = walk.some((f) => (f.fading[at.trunk.key] ?? 1) < 0.9);
  const atFront = Math.hypot(end.x - at.front.x, end.y - at.front.y) <= 24;
  // The followers come the leader's way, behind the trunk: while they stand there the trunk stays see-through for them.
  const cover = solidCover(pack, ctx.packDir, last);
  report('V3_strip_walk', walk.length >= MIN_FRAMES && atFront && trunkSeen && cover.every((c) => c <= 0.5) && Object.values(turns).every((n) => n <= 1), { frames: walk.length, everyMs: FRAME_MS, end: { x: end.x, y: end.y }, front: at.front, trunk: at.trunk.key, trunkFadedOnTheWay: trunkSeen, followersAtEnd: last.followerSpots, fadingAtEnd: last.fading, solidShareOfBodyAtEnd_leaderThenPigs: cover, alphaTurnsPerPiece: turns });

  await hiddenStrip(ctx, page, pack, at);
}

const lengthOf = (route: Point[], from: number, to: number) =>
  route.slice(from + 1, to + 1).reduce((t, p, n) => t + Math.hypot(p.x - route[from + n]!.x, p.y - route[from + n]!.y), 0);

/** The strip into the hidden area: it starts with the whole party outside and the area shut, and ends standing inside. */
async function hiddenStrip(ctx: Ctx, page: Page, pack: Pack, at: Points) {
  const route = routeOf(pack, at.start, at.hidden);
  const entry = route.findIndex((p) => inPolygon(p.x, p.y, pack.hiddenArea));
  if (entry <= 0) throw new Error(`no way into the hidden area from outside (route index ${entry})`);
  /** The last route index at least `px` of walking before `to`. */
  const back = (to: number, px: number) => {
    let i = to;
    while (i > 0 && lengthOf(route, i, to) < px) i -= 1;
    return i;
  };
  const first = back(entry, LEAD_PX);
  const runUp = back(first, RUNUP_PX);
  await call(page, `place(${at.start.x}, ${at.start.y})`);
  await page.waitForTimeout(1000);
  await call(page, `place(${route[runUp]!.x}, ${route[runUp]!.y})`);
  await page.waitForTimeout(800);
  await call(page, 'freeze(true)');
  await page.evaluate(`window.__route = ${JSON.stringify(route.slice(runUp + 1))}`);
  const gate = route[entry]!;
  for (let n = 0; n < MAX_FRAMES; n += 1) {
    const s = await state(page);
    if (Math.hypot(gate.x - s.x, gate.y - s.y) <= LEAD_PX) break;
    await steer(page);
  }
  // Frames for the rest of the route at walking speed, then a second of standing inside.
  const frames = Math.min(MAX_FRAMES, Math.max(MIN_FRAMES, Math.ceil(lengthOf(route, first, route.length - 1) / AB.explore.speed / (FRAME_MS / 1000)) + 10));
  const hidden = await strip(ctx, page, 'strip_hidden', frames, () => steer(page));
  const s = await state(page);
  await call(page, 'freeze(false)');
  const head = hidden[0]!;
  const partyOutsideAtStart = [head, ...head.followers].every((p) => !inPolygon(p.x, p.y, pack.hiddenArea));
  const shutAtStart = head.revealed === 0 && head.cover.length > 0 && head.cover.every((a) => a >= 0.99);
  const between = hidden.filter((f) => f.revealed > 0 && f.revealed < 1 && f.cover.every((a) => a > 0 && a < 1)).length;
  // It only opens: never less revealed, no cover ever more solid than the frame before.
  const oneWay = hidden.every((f, n) => n === 0 || (f.revealed >= hidden[n - 1]!.revealed && f.cover.every((a, j) => a <= hidden[n - 1]!.cover[j]!)));
  const tail = hidden.at(-1)!;
  const openAtEnd = tail.revealed === 1 && tail.cover.every((a) => a <= 0.01) && s.hidden.onlyOpen.every((a) => a >= 0.99);
  const turns = turnsOf(hidden);
  ctx.report('V3_strip_hidden', hidden.length >= MIN_FRAMES && partyOutsideAtStart && shutAtStart && between >= MIN_BETWEEN && oneWay && openAtEnd && Object.values(turns).every((t) => t <= 1), { frames: hidden.length, everyMs: FRAME_MS, partyOutsideAtStart, startAt: { leader: { x: head.x, y: head.y }, followers: head.followers }, shutAtStart, framesBetween: between, opensOneWay: oneWay, openAtEnd, revealedPerFrame: hidden.map((f) => f.revealed), coverPerFrame: hidden.map((f) => f.cover), onlyOpenAtEnd: s.hidden.onlyOpen, alphaTurnsPerPiece: turns });
}

/** B2 "→ v3" (ii): the Items panel over the pilot: seen whole and on top, the party stands still, closing walks on. */
export async function panelCheck(ctx: Ctx, page: Page, at: Points) {
  await call(page, `place(${at.start.x}, ${at.start.y})`);
  await page.waitForTimeout(800);
  await page.locator('.adventure-ui .adventure-explore__btn[aria-haspopup="menu"]').click();
  await page.locator('.adventure-ui .adventure-explore__menu-item.is-items').click();
  const panel = page.locator('.c-window__panel').first();
  await panel.waitFor({ state: 'visible', timeout: 5000 }).catch(() => undefined);
  await page.waitForTimeout(800);
  await picture(ctx, page, 'p9_items_panel');
  const frame = await frameOf(page);
  const b = await panel.boundingBox();
  const box = b ? { left: b.x, top: b.y, right: b.x + b.width, bottom: b.y + b.height } : null;
  // What is on top at the panel's middle and near its corners: the panel itself, not the canvas.
  const onTop = box
    ? ((await page.evaluate(
        `(() => { const p = document.querySelector('.c-window__panel'); const pts = [[${(box.left + box.right) / 2}, ${(box.top + box.bottom) / 2}], [${box.left + 12}, ${box.top + 12}], [${box.right - 12}, ${box.bottom - 12}]]; return pts.every(([x, y]) => p.contains(document.elementFromPoint(x, y))); })()`,
      )) as boolean)
    : false;
  const before = await state(page);
  await hold(page, ['KeyD'], 900);
  const held = await state(page);
  const still = Math.hypot(held.x - before.x, held.y - before.y) < 1;
  await page.keyboard.press('Escape');
  await page.waitForTimeout(600);
  const closed = !(await panel.isVisible().catch(() => false));
  await hold(page, ['KeyD'], 900);
  const after = await state(page);
  const walksOn = Math.hypot(after.x - held.x, after.y - held.y) > 20;
  ctx.report('V3_panel_over_pilot', box !== null && inside(box, frame) && onTop && still && closed && walksOn && after.open, { panel: box, frame, panelOnTop: onTop, partyStillWhileOpen: still, movedWhileOpenPx: Math.round(Math.hypot(held.x - before.x, held.y - before.y)), closedByEscape: closed, movedAfterClosePx: Math.round(Math.hypot(after.x - held.x, after.y - held.y)), pilotStillOpen: after.open });
}
