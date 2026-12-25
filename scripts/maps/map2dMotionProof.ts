// Pictures that prove the water moves for a reviewer who only looks at still pictures (design map-2d U5 §B10, U6 round 2), and
// the numbers behind them. From a strip of frames GAP_MS apart (map2dWaterStrip.ts) and a screen box:
// - `frames4`: four frames in a row, cropped to the box and drawn twice as large;
// - `diff`: |frame t - frame t+1| for three pairs, amplified into a heat map (dark = still, red > yellow > white = changed);
// - `kymo`: one column of the box down the flow read in every frame, the frames side by side (a streak running down draws a
//   stripe slanting down to the right);
// - `exposure`: what each pixel shows brighter than its own mean over the strip, later frames weighing more (a long exposure).
// Numbers: the mean cell difference (48 px cells, water pixels only) between frames one gap apart, per pair and over the strip.
// `bandProof` measures the water mask's grown rim (pack mask minus the traced polygons) the same way and crops the banks there.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { PNG } from 'pngjs';

export interface Box { x0: number; y0: number; x1: number; y1: number }
/** True for a screen pixel that counts (water, not the crowd). */
export type Wet = (x: number, y: number) => boolean;

const SCALE = 2;
const GAP = 6;
const CELL = 48;
/** A pixel whose blue is at most this much over its red is bank, not water (0..255). */
const BANK_BLUE = 4;
const round = (n: number, d = 4) => Number(n.toFixed(d));
const luma = (img: PNG, i: number) => (0.2126 * img.data[i]! + 0.7152 * img.data[i + 1]! + 0.0722 * img.data[i + 2]!) / 255;
const diffAt = (a: PNG, b: PNG, i: number) => (Math.abs(a.data[i]! - b.data[i]!) + Math.abs(a.data[i + 1]! - b.data[i + 1]!) + Math.abs(a.data[i + 2]! - b.data[i + 2]!)) / 765;

/** The mean over 48 px cells (at least `min` counted pixels each, every second pixel read) of each cell's mean difference. */
export function meanCellDiff(a: PNG, b: PNG, box: Box, wet: Wet, min = 100): { mean: number; best: number; cells: number } {
  let [sum, best, cells] = [0, 0, 0];
  for (let cy = box.y0; cy < box.y1; cy += CELL)
    for (let cx = box.x0; cx < box.x1; cx += CELL) {
      let [s, n] = [0, 0];
      for (let y = cy; y < Math.min(box.y1, cy + CELL); y += 2)
        for (let x = cx; x < Math.min(box.x1, cx + CELL); x += 2) {
          if (!wet(x, y)) continue;
          s += diffAt(a, b, (y * a.width + x) * 4);
          n += 1;
        }
      if (n < min) continue;
      sum += s / n;
      best = Math.max(best, s / n);
      cells += 1;
    }
  return { mean: cells ? sum / cells : 0, best, cells };
}

/** The mean cell difference of every pair of neighbouring frames and over the strip. */
export function stripDiff(frames: PNG[], box: Box, wet: Wet) {
  const pairs = frames.slice(1).map((f, k) => meanCellDiff(frames[k]!, f, box, wet));
  return { meanCellDiff: round(pairs.reduce((n, p) => n + p.mean, 0) / Math.max(1, pairs.length)), bestCellDiff: round(pairs.reduce((n, p) => n + p.best, 0) / Math.max(1, pairs.length)), cells: pairs[0]?.cells ?? 0, perPair: pairs.map((p) => round(p.mean, 3)) };
}

function canvas(w: number, h: number): PNG {
  const img = new PNG({ width: w, height: h });
  for (let i = 0; i < img.data.length; i += 4) [img.data[i], img.data[i + 1], img.data[i + 2], img.data[i + 3]] = [24, 22, 30, 255];
  return img;
}

/** Copies the box of `src` into `dst` at (ox, oy), SCALE times larger, through `pixel` (screen x, y, index in src) -> rgb. */
function blit(dst: PNG, box: Box, ox: number, oy: number, pixel: (x: number, y: number, i: number) => [number, number, number], width: number) {
  for (let y = 0; y < (box.y1 - box.y0) * SCALE; y += 1)
    for (let x = 0; x < (box.x1 - box.x0) * SCALE; x += 1) {
      const [sx, sy] = [box.x0 + Math.floor(x / SCALE), box.y0 + Math.floor(y / SCALE)];
      const rgb = pixel(sx, sy, (sy * width + sx) * 4);
      const o = ((oy + y) * dst.width + ox + x) * 4;
      [dst.data[o], dst.data[o + 1], dst.data[o + 2]] = rgb;
    }
}

/** Black > red > yellow > white for 0..1. */
const heat = (v: number): [number, number, number] => {
  const t = Math.min(1, Math.max(0, v));
  return [Math.round(255 * Math.min(1, t * 3)), Math.round(255 * Math.min(1, Math.max(0, t * 3 - 1))), Math.round(255 * Math.max(0, t * 3 - 2))];
};

/** The column of the box with the most water (x) and its wet run (y0..y1). */
function wetColumn(box: Box, wet: Wet) {
  let best = { x: Math.round((box.x0 + box.x1) / 2), n: -1 };
  for (let x = box.x0 + 4; x < box.x1 - 4; x += 2) {
    let n = 0;
    for (let y = box.y0; y < box.y1; y += 1) if (wet(x, y)) n += 1;
    if (n > best.n) best = { x, n };
  }
  return best.x;
}

/** Writes the four proof pictures of a strip; returns their paths and the strip's numbers (over `wet`). `gain`: how
 * much the heat map and the exposure amplify; `water`: what the pictures show as water (the crowd's box too: everyone is held); `fine`: the frames of
 * the kymograph, closer in time than the strip so a streak draws one unbroken slanted stripe. */
export function motionProof(frames: PNG[], box: Box, wet: Wet, out: string, tag: string, gain = 6, water: Wet = wet, fine: PNG[] = frames) {
  const { width } = frames[0]!;
  const [bw, bh] = [(box.x1 - box.x0) * SCALE, (box.y1 - box.y0) * SCALE];
  const name = (k: string) => join(out, `m2d_proof_${tag}_${k}.png`);
  const own = (f: PNG) => (_x: number, _y: number, i: number): [number, number, number] => [f.data[i]!, f.data[i + 1]!, f.data[i + 2]!];

  const four = canvas(4 * bw + 3 * GAP, bh);
  frames.slice(0, 4).forEach((f, k) => blit(four, box, k * (bw + GAP), 0, own(f), width));
  writeFileSync(name('frames4'), PNG.sync.write(four));

  const diff = canvas(3 * bw + 2 * GAP, bh);
  for (let k = 0; k < 3; k += 1) {
    const [a, b] = [frames[k]!, frames[k + 1]!];
    blit(diff, box, k * (bw + GAP), 0, (x, y, i) => {
      const d = diffAt(a, b, i) * gain;
      if (water(x, y)) return heat(d);
      const g = Math.round(luma(a, i) * 70);
      return [g, g, g];
    }, width);
  }
  writeFileSync(name('diff'), PNG.sync.write(diff));

  // Kymograph: the column with the most water, each frame a 10 px wide strip, side by side; the column's luma contrast-stretched.
  const col = wetColumn(box, water);
  const strip = 10;
  const kymo = canvas(fine.length * strip, bh);
  let [lo, hi] = [1, 0];
  for (const f of fine) for (let y = box.y0; y < box.y1; y += 1) if (water(col, y)) {
    const v = luma(f, (y * width + col) * 4);
    [lo, hi] = [Math.min(lo, v), Math.max(hi, v)];
  }
  fine.forEach((f, k) => {
    for (let y = 0; y < bh; y += 1) {
      const sy = box.y0 + Math.floor(y / SCALE);
      const v = water(col, sy) ? (luma(f, (sy * width + col) * 4) - lo) / Math.max(1e-6, hi - lo) : 0;
      const g = Math.round(255 * v);
      for (let x = 0; x < strip; x += 1) {
        const o = (y * kymo.width + k * strip + x) * 4;
        [kymo.data[o], kymo.data[o + 1], kymo.data[o + 2]] = water(col, sy) ? [g, g, Math.min(255, g + 10)] : [40, 20, 20];
      }
    }
  });
  writeFileSync(name('kymo'), PNG.sync.write(kymo));

  // Long exposure: the brightening over each pixel's mean, later frames weighing more, over the dimmed first frame.
  const expo = canvas(bw, bh);
  const last = frames.length - 1;
  blit(expo, box, 0, 0, (x, y, i) => {
    const vals = frames.map((f) => luma(f, i));
    const mean = vals.reduce((n, v) => n + v, 0) / vals.length;
    let top = 0;
    vals.forEach((v, k) => (top = Math.max(top, (v - mean) * (0.3 + (0.7 * k) / Math.max(1, last)))));
    const glow = water(x, y) ? Math.min(1, Math.max(0, (top * 255 - 4) / (240 / gain))) : 0;
    const g = luma(frames[0]!, i) * 120;
    return [Math.round(g * (1 - glow) + 235 * glow), Math.round(g * (1 - glow) + 250 * glow), Math.round(g * (1 - glow) + 255 * glow)];
  }, width);
  writeFileSync(name('exposure'), PNG.sync.write(expo));

  return { ...stripDiff(frames, box, wet), kymoColumnX: col, pictures: ['frames4', 'diff', 'kymo', 'exposure'].map(name) };
}

/** The same crop of several pictures side by side, `scale` times larger (nearest pixel), one row per box. */
export function cropsProof(pictures: PNG[], boxes: Box[], scale: number, path: string) {
  const [w, h] = [Math.max(...boxes.map((b) => b.x1 - b.x0)) * scale, Math.max(...boxes.map((b) => b.y1 - b.y0)) * scale];
  const img = canvas(pictures.length * (w + GAP), boxes.length * (h + GAP));
  boxes.forEach((b, r) => pictures.forEach((p, c) => {
    for (let y = 0; y < (b.y1 - b.y0) * scale; y += 1)
      for (let x = 0; x < (b.x1 - b.x0) * scale; x += 1) {
        const i = ((b.y0 + Math.floor(y / scale)) * p.width + b.x0 + Math.floor(x / scale)) * 4;
        p.data.copy(img.data, ((r * (h + GAP) + y) * img.width + c * (w + GAP) + x) * 4, i, i + 4);
      }
  }));
  writeFileSync(path, PNG.sync.write(img));
  return path;
}

/** The windows (screen) of `size` px where the band lies thickest, at least `apart` px from each other. */
function bandWindows(box: Box, band: Wet, size: number, count: number, apart = 200) {
  const scored: { x0: number; y0: number; n: number }[] = [];
  for (let y0 = box.y0; y0 + size <= box.y1; y0 += 24)
    for (let x0 = box.x0; x0 + size <= box.x1; x0 += 24) {
      let n = 0;
      for (let y = y0; y < y0 + size; y += 3) for (let x = x0; x < x0 + size; x += 3) if (band(x, y)) n += 1;
      scored.push({ x0, y0, n });
    }
  scored.sort((p, q) => q.n - p.n);
  const picked: typeof scored = [];
  for (const s of scored) if (picked.length < count && s.n > 0 && picked.every((p) => Math.hypot(p.x0 - s.x0, p.y0 - s.y0) >= apart)) picked.push(s);
  return picked;
}

/**
 * The grown rim of the mask: its pixels' change between two frames against the core water's, and crops of the banks where the
 * rim is thickest at both moments (2x; the rim outlined in magenta on a third copy). `band`: rim pixels; `core`: the traced water.
 * `bank`: what the mask (soft edge too) touches that is not blue with the water off: earth, grass, rock, leaves; it must not slide.
 */
export function bandProof(a: PNG, b: PNG, off: PNG, box: Box, band: Wet, core: Wet, touched: Wet, out: string, tag: string) {
  const { width } = a;
  const measure = (pick: Wet) => {
    let [n, sum, moved] = [0, 0, 0];
    for (let y = box.y0; y < box.y1; y += 1)
      for (let x = box.x0; x < box.x1; x += 1) {
        if (!pick(x, y)) continue;
        const d = diffAt(a, b, (y * width + x) * 4);
        n += 1;
        sum += d;
        if (d > 6 / 255) moved += 1;
      }
    return { pixels: n, meanDiff: round(n ? sum / n : 0), movedShare: round(n ? moved / n : 0, 3) };
  };
  const size = 150;
  const wins = bandWindows(box, band, size, 3);
  const w = 3 * size * SCALE + 2 * GAP;
  const img = canvas(w, wins.length * (size * SCALE + GAP));
  wins.forEach((win, r) => {
    const crop = { x0: win.x0, y0: win.y0, x1: win.x0 + size, y1: win.y0 + size };
    const oy = r * (size * SCALE + GAP);
    blit(img, crop, 0, oy, (_x, _y, i) => [a.data[i]!, a.data[i + 1]!, a.data[i + 2]!], width);
    blit(img, crop, size * SCALE + GAP, oy, (_x, _y, i) => [b.data[i]!, b.data[i + 1]!, b.data[i + 2]!], width);
    blit(img, crop, 2 * (size * SCALE + GAP), oy, (x, y, i) => {
      const rim = band(x, y) && (!band(x - 1, y) || !band(x + 1, y) || !band(x, y - 1) || !band(x, y + 1));
      return rim ? [255, 40, 220] : [a.data[i]!, a.data[i + 1]!, a.data[i + 2]!];
    }, width);
  });
  const path = join(out, `m2d_proof_${tag}_band.png`);
  writeFileSync(path, PNG.sync.write(img));
  const bank: Wet = (x, y) => touched(x, y) && off.data[(y * width + x) * 4]! >= off.data[(y * width + x) * 4 + 2]! - BANK_BLUE;
  return { band: measure(band), core: measure(core), bank: measure(bank), windows: wins.map((v) => [v.x0, v.y0, size]), picture: path };
}
