// The U5g2 step of map2dDeep.ts (design map-2d U5 §B8b): the moving stream. Reads the game's `window.map2dGame` (hooks `water`
// and `hold`) and the pack's own stream picture (its alpha is the water mask). 1: in the water two frames 500 ms apart differ,
// outside the mask (grown 2 px) nothing differs because of the water (the same moment with the water off); 2: strips at the
// main bridge (P12) and at the other bridge (the second branch), see map2dWaterStrip.ts; then a strip of the party walking over
// the main bridge with the water live (map2dWaterWalk.ts); 4: FPS at the bridge and on a walk along the main road from the
// spawn (past P3's trunk), water on.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { PNG } from 'pngjs';
import { tileCenter } from '../../src/areas/adventure/logic/maps';
import type { ObjectsReport } from '../../src/areas/adventure/scene/map2d/objectLayer';
import type { Map2dState } from '../../src/areas/adventure/scene/map2d/map2dRenderer';
import type { Env } from './gameForestSteps';
import { gameState, mainRoad, placeAt, pointsOf, type Deep, type Point } from './map2dDeepKit';
import { AREA, strip, world, type Area, type Skip } from './map2dWaterStrip';
import { rate } from './map2dPilotKit';
import { walkStrip } from './map2dWaterWalk';

export interface WaterApi {
  env: Env;
  deep: Deep;
  report: (step: string, pass: boolean, detail: Record<string, unknown>) => void;
  page: () => Promise<Page>;
  picture: (page: Page, name: string) => Promise<Buffer>;
  hud: (page: Page, show: boolean) => Promise<unknown>;
}

const round = (n: number, d = 3) => Number(n.toFixed(d));
const GAP_MS = 500;

/** The pack's stream picture as a mask: its alpha at a world point, and the same grown by 2 px. */
export function maskOf(deep: Deep) {
  const water = deep.pack.water!;
  const img = PNG.sync.read(readFileSync(join(deep.dir, deep.pack.files[water.file]!)));
  const at = (x: number, y: number) => (x < 0 || y < 0 || x >= img.width || y >= img.height ? 0 : img.data[(y * img.width + x) * 4 + 3]!);
  const grown = new Uint8Array(img.width * img.height);
  for (let y = 0; y < img.height; y += 1)
    for (let x = 0; x < img.width; x += 1) {
      let on = 0;
      for (let dy = -2; dy <= 2 && !on; dy += 1) for (let dx = -2; dx <= 2 && !on; dx += 1) on = at(x + dx, y + dy) > 8 ? 1 : 0;
      grown[y * img.width + x] = on;
    }
  const cell = (x: number, y: number) => [Math.round(x - water.x), Math.round(y - water.y)] as const;
  return {
    inside: (x: number, y: number) => at(...cell(x, y)) >= 200,
    /** The picture covers the point at all (its soft edge too). */
    touched: (x: number, y: number) => at(...cell(x, y)) > 8,
    near: (x: number, y: number) => {
      const [cx, cy] = cell(x, y);
      return cx >= 0 && cy >= 0 && cx < img.width && cy < img.height && grown[cy * img.width + cx] === 1;
    },
  };
}
export type Mask = ReturnType<typeof maskOf>;

/** Where the party and the foes stand (they are not the water's business): world boxes. */
export function crowd(s: Map2dState, foes: ObjectsReport['foes']): Skip {
  const boxes = [{ x0: s.x - 200, y0: s.y - 150, x1: s.x + 200, y1: s.y + 40 }];
  for (const f of foes) if (f.visible) boxes.push({ x0: f.x - 100, y0: f.y - 130, x1: f.x + 100, y1: f.y + 50 });
  return (x, y) => boxes.some((b) => x >= b.x0 && x <= b.x1 && y >= b.y0 && y <= b.y1);
}

/** The biggest mean difference (0..1) of a 48 px cell, counting only the pixels inside the water (and not in the crowd). */
export function insideDiff(a: PNG, b: PNG, s: Map2dState, mask: Mask, skip: Skip, area: Area = AREA) {
  let best = 0;
  let counted = 0;
  for (let cy = area.y0; cy < area.y1; cy += 48)
    for (let cx = area.x0; cx < area.x1; cx += 48) {
      let sum = 0;
      let n = 0;
      for (let y = cy; y < cy + 48; y += 2)
        for (let x = cx; x < cx + 48; x += 2) {
          const w = world(s, x, y);
          if (!mask.inside(w.x, w.y) || skip(w.x, w.y)) continue;
          const i = (y * a.width + x) * 4;
          sum += (Math.abs(a.data[i]! - b.data[i]!) + Math.abs(a.data[i + 1]! - b.data[i + 1]!) + Math.abs(a.data[i + 2]! - b.data[i + 2]!)) / 765;
          n += 1;
        }
      if (n >= 100) {
        best = Math.max(best, sum / n);
        counted += 1;
      }
    }
  return { best, cells: counted };
}

/** Pixels outside the grown mask (and the crowd) that differ between two pictures of the same moment: those the water must not touch. */
export function outsideDiff(a: PNG, b: PNG, s: Map2dState, mask: Mask, skip: Skip, area: Area = AREA) {
  let pixels = 0;
  const first: [number, number][] = [];
  for (let y = area.y0; y < area.y1; y += 1)
    for (let x = area.x0; x < area.x1; x += 1) {
      const w = world(s, x, y);
      if (mask.near(w.x, w.y) || skip(w.x, w.y)) continue;
      const i = (y * a.width + x) * 4;
      if (Math.max(Math.abs(a.data[i]! - b.data[i]!), Math.abs(a.data[i + 1]! - b.data[i + 1]!), Math.abs(a.data[i + 2]! - b.data[i + 2]!)) > 2) {
        pixels += 1;
        if (first.length < 3) first.push([x, y]);
      }
    }
  return { pixels, first };
}

/** The first bridge the main road crosses, from the spawn: the middle of its first run of '=' tiles. */
export function mainBridge(deep: Deep): Point {
  const { map } = deep;
  const road = mainRoad(map).reverse();
  const wet = road.map((t) => map.terrain[t.y]![t.x] === '=');
  const from = wet.indexOf(true);
  if (from < 0) throw new Error('the main road crosses no bridge (no "=" tile on it)');
  let to = from;
  while (wet[to + 1]) to += 1;
  const mid = road[Math.floor((from + to) / 2)]!;
  return tileCenter(map, mid.x, mid.y);
}

/** The middle of the run of '=' tiles farthest from `from` (the other bridge, over the stream's second branch), or null. */
function otherBridge(deep: Deep, from: Point): Point | null {
  const { map } = deep;
  const seen = new Set<string>();
  let best: { p: Point; d: number } | null = null;
  map.terrain.forEach((row, y) => [...row].forEach((c, x) => {
    if (c !== '=' || seen.has(`${x},${y}`)) return;
    const run: Point[] = [];
    const todo = [{ x, y }];
    while (todo.length) {
      const t = todo.pop()!;
      if (seen.has(`${t.x},${t.y}`) || map.terrain[t.y]?.[t.x] !== '=') continue;
      seen.add(`${t.x},${t.y}`);
      run.push(t);
      todo.push({ x: t.x + 1, y: t.y }, { x: t.x - 1, y: t.y }, { x: t.x, y: t.y + 1 }, { x: t.x, y: t.y - 1 });
    }
    const [ax, ay] = [run.reduce((n, t) => n + t.x, 0) / run.length, run.reduce((n, t) => n + t.y, 0) / run.length];
    const mid = run.reduce((m, t) => (Math.hypot(t.x - ax, t.y - ay) < Math.hypot(m.x - ax, m.y - ay) ? t : m));
    const p = tileCenter(map, mid.x, mid.y);
    const d = Math.hypot(p.x - from.x, p.y - from.y);
    if (d > 200 && (!best || d > best.d)) best = { p, d };
  }));
  return best ? (best as { p: Point }).p : null;
}

/** B8b 1 and 2: the pictures at the main bridge, the numbers on them, the strip and its contact sheet. */
async function frames(api: WaterApi, page: Page) {
  const { deep, report } = api;
  const mask = maskOf(deep);
  const at = mainBridge(deep);
  await api.hud(page, false);
  await placeAt(page, at);
  await page.waitForTimeout(1800);
  await placeAt(page, at);
  await page.waitForTimeout(1200);
  const state = await gameState(page);
  const hook = (expr: string) => page.evaluate(`window.map2dGame.${expr}`);
  const read = (png: Buffer) => PNG.sync.read(png);

  // 1a: live water, nothing held: two pictures one GAP_MS apart.
  const live = [await api.picture(page, 'water_live_a')];
  await page.waitForTimeout(GAP_MS - 150);
  live.push(await api.picture(page, 'water_live_b'));
  const foes = ((await page.evaluate('window.map2dGame.objects()')) as ObjectsReport).foes;
  const skip = crowd(state, foes);
  const moving = insideDiff(read(live[0]!), read(live[1]!), state, mask, skip);

  // 1b: everything else held; the same moment with the water at 0 ms, at 500 ms and off.
  await hook('hold(true)');
  const shotAt = async (mode: string, name: string) => {
    await hook(`water(${mode})`);
    await page.waitForTimeout(250);
    return api.picture(page, name);
  };
  const w0 = await shotAt('0', 'water_t0');
  const w500 = await shotAt(String(GAP_MS), 'water_t500');
  const off = await shotAt("'off'", 'water_off');
  const held = insideDiff(read(w0), read(w500), state, mask, skip);
  const leak = outsideDiff(read(w500), read(off), state, mask, skip);
  const leak0 = outsideDiff(read(w0), read(w500), state, mask, skip);
  report('U5g2_1_water_moves_only_in_the_mask', moving.best >= 0.02 && held.best >= 0.02 && leak.pixels === 0 && leak0.pixels === 0, {
    atTile: at, screenPerPx: round(state.screenPerPx), waterCells: state.waterCells, insideLiveDiffCell: round(moving.best), insideHeldDiffCell: round(held.best), cellsMeasured: held.cells,
    outsideWaterVsOffPixels: leak.pixels, outsideT0VsT500Pixels: leak0.pixels, firstOutside: [...leak.first, ...leak0.first],
  });

  // 2: the strips, at the main bridge and at the other bridge (everything but the water still held).
  const diff = (p: PNG, q: PNG) => insideDiff(p, q, state, mask, skip).best;
  const shoot = (ms: number, name: string) => shotAt(String(ms), name);
  const main = await strip(deep, api.env.out, { tag: 'p12', state, mask, skip }, shoot, diff);
  report('U5g2_2_strip_direction_and_loop', main.pass, { atTile: at, ...main.detail });
  const second = otherBridge(deep, at);
  if (second) {
    await hook('hold(false)');
    await placeAt(page, second);
    await page.waitForTimeout(1500);
    await placeAt(page, second);
    await page.waitForTimeout(800);
    await hook('hold(true)');
    const s2 = await gameState(page);
    const foes2 = ((await page.evaluate('window.map2dGame.objects()')) as ObjectsReport).foes;
    const skip2 = crowd(s2, foes2);
    const branch = await strip(deep, api.env.out, { tag: 'branch2', state: s2, mask, skip: skip2 }, shoot, (p, q) => insideDiff(p, q, s2, mask, skip2).best);
    report('U5g2_2b_strip_second_branch', branch.pass, { at: second, ...branch.detail });
  } else report('U5g2_2b_strip_second_branch', false, { error: 'no second bridge on the map' });
  await hook("water('live')");
  await hook('hold(false)');
}

/** B8b 4: the frame rate with the water on: standing at the bridge, and on the walk along the main road from the spawn. */
async function speed(api: WaterApi, page: Page, gpu: string) {
  const { deep, report } = api;
  await api.hud(page, true);
  await placeAt(page, mainBridge(deep));
  await page.waitForTimeout(2500);
  const state = await gameState(page);
  const idle = await rate(page, 4000);
  const points = pointsOf(deep);
  await placeAt(page, points.spawn);
  await page.waitForTimeout(1500);
  const road = mainRoad(deep.map).reverse().map((t) => tileCenter(deep.map, t.x, t.y));
  const drive = async () => {
    for (const p of road.slice(1)) {
      for (let i = 0; i < 60; i += 1) {
        const s = await gameState(page);
        const [dx, dy] = [p.x - s.x, p.y - s.y];
        if (Math.hypot(dx, dy) < 16) break;
        const keys = [dx > 10 ? 'KeyD' : dx < -10 ? 'KeyA' : '', dy > 10 ? 'KeyS' : dy < -10 ? 'KeyW' : ''].filter(Boolean);
        for (const k of keys) await page.keyboard.down(k);
        await page.waitForTimeout(60);
        for (const k of keys) await page.keyboard.up(k);
      }
    }
  };
  const [walking] = await Promise.all([rate(page, 6000), drive()]);
  const end = await gameState(page);
  report('U5g2_4_fps_with_water', state.waterCells > 0 && idle.fps >= 60 && walking.fps >= 60 && idle.worstMs <= 25 && walking.worstMs <= 25, {
    gpuAdapter: gpu, waterCells: state.waterCells, idle, walking, walkedTo: [Math.round(end.x), Math.round(end.y)], p3Front: [Math.round(points.front.x), Math.round(points.front.y)],
  });
}

export async function waterStep(api: WaterApi, gpu: string) {
  if (!api.deep.pack.water) {
    api.report('U5g2_water', false, { error: 'the pack has no water entry: export it again (scripts/art/map2d/export.py)' });
    return;
  }
  const page = await api.page();
  await frames(api, page);
  const walk = await walkStrip({ deep: api.deep, out: api.env.out, bridge: mainBridge(api.deep) }, page);
  api.report('U5g2_3_walk_strip_over_the_bridge', walk.pass, walk.detail);
  await speed(api, page, gpu);
}
