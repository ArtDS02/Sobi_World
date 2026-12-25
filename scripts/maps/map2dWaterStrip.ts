// The strips of the U5g2 step (map2dWaterStep.ts, design map-2d U5 §B8b 2): at one place, the water held at FRAMES moments
// GAP_MS apart (everything else held too), plus the last gap of the loop and its wrap. It reports the frame-to-frame difference
// (no jump), the wrap (the same picture one loop later), the shift that best matches each pair of frames against the pack's flow
// there, and writes a contact sheet (the window where the water fills most of the view), a long exposure and a kymograph
// (map2dWaterLook.ts): pictures that show which way the streaks run without any arrow.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { PNG } from 'pngjs';
import { flowAt } from '../../src/areas/adventure/logic/map2d/water';
import { LOOP_MS } from '../../src/areas/adventure/logic/map2d/waterMotion';
import type { Map2dState } from '../../src/areas/adventure/scene/map2d/map2dRenderer';
import type { Deep } from './map2dDeepKit';
import { bestWindow, exposure, flowLine, kymograph } from './map2dWaterLook';

export const FRAMES = 16;
export const GAP_MS = 250;
export const AREA = { x0: 250, x1: 1340, y0: 120, y1: 800 };
export type Area = typeof AREA;
const SIZE = 300;
const KYMO_PX = 260;

export interface StripMask { inside: (x: number, y: number) => boolean }
export type Skip = (x: number, y: number) => boolean;
export type Diff = (a: PNG, b: PNG) => number;

export const world = (s: Map2dState, sx: number, sy: number) => ({ x: s.view.x + (sx - s.view.left) / s.screenPerPx, y: s.view.y + (sy - s.view.top) / s.screenPerPx });
const round = (n: number, d = 3) => Number(n.toFixed(d));
const luma = (img: PNG, x: number, y: number) => {
  const i = (y * img.width + x) * 4;
  return 0.2126 * img.data[i]! + 0.7152 * img.data[i + 1]! + 0.0722 * img.data[i + 2]!;
};

/** The shift (screen px) of the moving part of frame `b` against frame `a` that matches best, over the pixels of `pts`. */
function movement(a: Float32Array, b: Float32Array, w: number, pts: [number, number][], reach: number, normalised: boolean) {
  const grid = (normalised ? nccGrid : sadGrid)(a, b, w, pts, reach);
  return { ...bestOf(grid, reach), grid };
}

/** The sum of absolute differences for every shift in [-reach, reach]^2 (row by row, dy then dx). */
function sadGrid(a: Float32Array, b: Float32Array, w: number, pts: [number, number][], reach: number): Float64Array {
  const side = 2 * reach + 1;
  const grid = new Float64Array(side * side);
  for (let dy = -reach; dy <= reach; dy += 1)
    for (let dx = -reach; dx <= reach; dx += 1) {
      let sad = 0;
      for (const [x, y] of pts) sad += Math.abs(b[y * w + x]! - a[(y - dy) * w + (x - dx)]!);
      grid[(dy + reach) * side + dx + reach] = sad;
    }
  return grid;
}

/** 1 - the normalised cross-correlation for every shift (a plain difference favours shifts onto calm water; this does not). */
function nccGrid(a: Float32Array, b: Float32Array, w: number, pts: [number, number][], reach: number): Float64Array {
  const side = 2 * reach + 1;
  const grid = new Float64Array(side * side);
  for (let dy = -reach; dy <= reach; dy += 1)
    for (let dx = -reach; dx <= reach; dx += 1) {
      let [ab, aa, bb] = [0, 1e-9, 1e-9];
      for (const [x, y] of pts) {
        const [p, q] = [a[(y - dy) * w + (x - dx)]!, b[y * w + x]!];
        ab += p * q;
        aa += p * p;
        bb += q * q;
      }
      grid[(dy + reach) * side + dx + reach] = 1 - ab / Math.sqrt(aa * bb);
    }
  return grid;
}

function bestOf(grid: Float64Array, reach: number) {
  const side = 2 * reach + 1;
  let at = 0;
  grid.forEach((v, i) => {
    if (v < grid[at]!) at = i;
  });
  return { dx: (at % side) - reach, dy: Math.floor(at / side) - reach };
}

/** `area`: the screen rectangle the strip reads (default AREA); `reach`: the largest shift (screen px per frame) looked for (default 20, a fall runs further);
 * `pooled`: the matching is by normalised correlation and the mean shift is the one best matching ALL pairs at once
 * (long streaks make a single pair's best shift along them a toss-up). */
export interface StripPlace { tag: string; state: Map2dState; mask: StripMask; skip: Skip; area?: Area; reach?: number; pooled?: boolean }

/** The strip at the place the game shows now (water and the rest held by the caller's hooks). */
export async function strip(deep: Deep, out: string, place: StripPlace, shoot: (ms: number, name: string) => Promise<Buffer>, diff: Diff) {
  const { tag, state, mask, skip } = place;
  const area = place.area ?? AREA;
  const name = (k: string) => `water_${tag}_${k}`;
  const frames: PNG[] = [];
  for (let k = 0; k < FRAMES; k += 1) frames.push(PNG.sync.read(await shoot(k * GAP_MS, name(String(k).padStart(2, '0')))));
  const lastGap = PNG.sync.read(await shoot(LOOP_MS - GAP_MS, name('loop_end')));
  const wrapped = PNG.sync.read(await shoot(LOOP_MS, name('loop_wrap')));
  const jumps = [...frames.slice(1).map((f, k) => diff(frames[k]!, f)), diff(lastGap, wrapped)];
  const wrap = diff(frames[0]!, wrapped);
  const inside: [number, number][] = [];
  for (let y = area.y0 + 24; y < area.y1 - 24; y += 3)
    for (let x = area.x0 + 24; x < area.x1 - 24; x += 3) {
      const w = world(state, x, y);
      if (mask.inside(w.x, w.y) && !skip(w.x, w.y)) inside.push([x, y]);
    }
  const { width, height } = frames[0]!;
  const lum = frames.map((f) => {
    const out = new Float32Array(width * height);
    for (let y = 0; y < height; y += 1) for (let x = 0; x < width; x += 1) out[y * width + x] = luma(f, x, y);
    return out;
  });
  const mean = new Float32Array(width * height);
  for (const l of lum) for (let i = 0; i < mean.length; i += 1) mean[i]! += l[i]! / FRAMES;
  const residual = lum.map((l) => l.map((v, i) => v - mean[i]!));
  // The expected direction: the pack's flow where the water in view lies (its mean).
  const water = deep.pack.water!;
  let [ex, ey] = [0, 0];
  for (const [x, y] of inside) {
    const w = world(state, x, y);
    const v = flowAt(water, w.x - water.x, w.y - water.y);
    ex += v.x / Math.max(1, inside.length);
    ey += v.y / Math.max(1, inside.length);
  }
  // A small stretch of water (a fall) is read whole; a wide one is sampled.
  const pts = (inside.length > 4500 ? inside.filter((_, i) => i % 3 === 0) : inside).slice(0, 3000);
  const along = residual.slice(0, FRAMES - 1).map((r, k) => movement(r, residual[k + 1]!, width, pts, place.reach ?? 20, place.pooled === true));
  const agree = along.filter((m) => m.dx * ex + m.dy * ey > 0).length;
  let [mx, my] = [along.reduce((n, m) => n + m.dx, 0) / along.length, along.reduce((n, m) => n + m.dy, 0) / along.length];
  if (place.pooled) {
    const reach = place.reach ?? 20;
    const total = new Float64Array(along[0]!.grid.length);
    for (const m of along) m.grid.forEach((v, i) => (total[i]! += v));
    ({ dx: mx, dy: my } = bestOf(total, reach));
  }

  // The window where the water fills most of the picture: the contact sheet, the long exposure, the kymograph.
  const { x0, y0 } = bestWindow(inside, width, height, SIZE);
  const sheet = new PNG({ width: 4 * SIZE, height: Math.ceil(FRAMES / 4) * SIZE });
  frames.forEach((f, k) => PNG.bitblt(f, sheet, x0, y0, SIZE, SIZE, (k % 4) * SIZE, Math.floor(k / 4) * SIZE));
  const sheetPath = join(out, `m2d_water_${tag}_contact_sheet.png`);
  writeFileSync(sheetPath, PNG.sync.write(sheet));
  const look = { lum, residual, width, height };
  const motionPath = join(out, `m2d_water_${tag}_direction.png`);
  writeFileSync(motionPath, PNG.sync.write(exposure(look, x0, y0, SIZE, 2)));
  const wet = (x: number, y: number) => {
    const w = world(state, x, y);
    return mask.inside(w.x, w.y) && !skip(w.x, w.y);
  };
  const fl = flowLine(look, wet, inside.filter(([x, y]) => x >= x0 && x < x0 + SIZE && y >= y0 && y < y0 + SIZE), ex, ey, KYMO_PX);
  const kymoPath = join(out, `m2d_water_${tag}_kymograph.png`);
  writeFileSync(kymoPath, PNG.sync.write(kymograph(look, fl, KYMO_PX)));
  const typical = [...jumps].sort((p, q) => p - q)[Math.floor(jumps.length / 2)]!;
  const cos = (mx * ex + my * ey) / Math.max(1e-6, Math.hypot(mx, my) * Math.hypot(ex, ey));
  return {
    frames,
    pass: FRAMES >= 12 && wrap <= 0.003 && Math.max(...jumps) <= 2.5 * typical && agree >= Math.ceil(0.7 * along.length),
    detail: {
      frames: FRAMES, gapMs: GAP_MS, loopMs: LOOP_MS, expectedFlow: [round(ex, 2), round(ey, 2)], meanShiftPx: [round(mx, 2), round(my, 2)], cosToFlow: round(cos, 2),
      pairsRunningAlongFlow: `${agree}/${along.length}`, shifts: along.map((m) => [m.dx, m.dy]), pairDiffs: jumps.map((j) => round(j)), wrapDiff: round(wrap, 4),
      sheet: sheetPath, window: [x0, y0, SIZE], direction: motionPath, kymograph: kymoPath, kymoLine: { at: [fl.cx, fl.cy], dir: [round(fl.ux, 2), round(fl.uy, 2)], inWater: round(fl.share, 2) },
    },
  };
}
