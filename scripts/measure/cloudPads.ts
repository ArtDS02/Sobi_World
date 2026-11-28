// `npx tsx scripts/measure/cloudPads.ts [--overlay <file.png>]`
// Measures where the two grass pads (the spring's and the cauldron's) sit on each of the ten Cloud backdrops
// (public/assets/environment/bg_cloud*.png), so the buildings can be set to stand on the pad of every skin (ui-update-01, U3).
// Method: blur the picture a little, flood-fill from a seed inside the pad's grass with a colour tolerance, take the filled
// region's centroid. Numbers are in design px (backdrop px minus the backdrop's left edge: the design frame crops 108 px each side).
// Prints a table and a JSON block; `--overlay` writes a sheet of the filled regions to check the fill by eye.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { PNG } from 'pngjs';

const SKINS = ['plain', 'verdant', 'pearl_sea', 'crystal', 'starry', 'blossom', 'dew', 'amber', 'moonlit', 'sunset'] as const;
/** Backdrop is drawn 1816 x 900 at scale 1, centred on the 1600 x 900 design frame. */
const OFFSET_X = -108;
/** A seed inside each pad's grass (backdrop px, read off the plain backdrop) and how far the fill may spread from it. */
const PADS = {
  spring: { seed: { x: 400, y: 372 }, tol: 40, win: { x: 120, y: 50 } },
  cauldron: { seed: { x: 380, y: 590 }, tol: 40, win: { x: 130, y: 55 } },
} as const;
/** The fill is opened (eroded, then only its core is kept) so thin leaks along the rim do not move the centroid. */
const CORE_PX = 9;
const MAX_SHIFT = 24;
export type PadId = keyof typeof PADS;

const arg = (name: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : undefined;
};

function blur(src: PNG, r: number): Float32Array {
  const { width: w, height: h, data } = src;
  const out = new Float32Array(w * h * 3);
  const tmp = new Float32Array(w * h * 3);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      for (let c = 0; c < 3; c++) {
        let s = 0;
        let n = 0;
        for (let k = -r; k <= r; k++) {
          const xx = x + k;
          if (xx < 0 || xx >= w) continue;
          s += data[(y * w + xx) * 4 + c]!;
          n++;
        }
        tmp[(y * w + x) * 3 + c] = s / n;
      }
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      for (let c = 0; c < 3; c++) {
        let s = 0;
        let n = 0;
        for (let k = -r; k <= r; k++) {
          const yy = y + k;
          if (yy < 0 || yy >= h) continue;
          s += tmp[(yy * w + x) * 3 + c]!;
          n++;
        }
        out[(y * w + x) * 3 + c] = s / n;
      }
  return out;
}

/** Keeps the pixels with a full square of fill (side 2 * CORE_PX + 1) around them, and re-takes the centroid on those. */
function core(f: Fill, w: number): Fill {
  const { x0, y0, x1, y1 } = f.box;
  const r = CORE_PX;
  const keep = new Uint8Array(f.mask.length);
  let sx = 0;
  let sy = 0;
  let n = 0;
  for (let y = y0 + r; y <= y1 - r; y++)
    for (let x = x0 + r; x <= x1 - r; x++) {
      let all = true;
      for (let k = -r; k <= r && all; k += 3) all = f.mask[(y + k) * w + x - r] === 1 && f.mask[(y + k) * w + x + r] === 1 && f.mask[(y - r) * w + x + k] === 1 && f.mask[(y + r) * w + x + k] === 1;
      if (!all) continue;
      keep[y * w + x] = 1;
      sx += x;
      sy += y;
      n++;
    }
  return n ? { ...f, cx: sx / n, cy: sy / n, area: n, mask: keep } : f;
}

export interface Fill {
  cx: number;
  cy: number;
  area: number;
  box: { x0: number; y0: number; x1: number; y1: number };
  mask: Uint8Array;
  /** The fill before it was opened (the pad's whole grass, thin leaks included). */
  raw: Uint8Array;
}

function fill(img: Float32Array, w: number, h: number, seed: { x: number; y: number }, tol: number, win: { x: number; y: number }): Fill {
  const at = (x: number, y: number) => (y * w + x) * 3;
  const ref = [0, 0, 0];
  for (let dy = -5; dy <= 5; dy++) for (let dx = -5; dx <= 5; dx++) for (let c = 0; c < 3; c++) ref[c]! += img[at(seed.x + dx, seed.y + dy) + c]! / 121;
  const mask = new Uint8Array(w * h);
  const stack = [seed.y * w + seed.x];
  mask[stack[0]!] = 1;
  let sx = 0;
  let sy = 0;
  let area = 0;
  const box = { x0: w, y0: h, x1: 0, y1: 0 };
  while (stack.length) {
    const p = stack.pop()!;
    const x = p % w;
    const y = (p - x) / w;
    sx += x;
    sy += y;
    area++;
    box.x0 = Math.min(box.x0, x);
    box.x1 = Math.max(box.x1, x);
    box.y0 = Math.min(box.y0, y);
    box.y1 = Math.max(box.y1, y);
    for (const [nx, ny] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]] as const) {
      if (Math.abs(nx - seed.x) > win.x || Math.abs(ny - seed.y) > win.y || mask[ny * w + nx]) continue;
      const i = at(nx, ny);
      const d = Math.hypot(img[i]! - ref[0]!, img[i + 1]! - ref[1]!, img[i + 2]! - ref[2]!);
      if (d > tol) continue;
      mask[ny * w + nx] = 1;
      stack.push(ny * w + nx);
    }
  }
  return core({ cx: sx / area, cy: sy / area, area, box, mask, raw: mask }, w);
}

/** Gradient magnitude of the blurred grey picture (the outline of the pad, whatever colour the skin paints it). */
function edges(img: Float32Array, w: number, h: number): Float32Array {
  const g = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) g[i] = (img[i * 3]! + img[i * 3 + 1]! + img[i * 3 + 2]!) / 3;
  const e = new Float32Array(w * h);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) e[y * w + x] = Math.hypot(g[y * w + x + 1]! - g[y * w + x - 1]!, g[(y + 1) * w + x]! - g[(y - 1) * w + x]!);
  return e;
}

/**
 * How far `e` must be moved to lie on `ref` around `seed` (normalised cross-correlation of the outlines over a window, shifts
 * within +-MAX_SHIFT): the pad's outline is the one stable thing across the skins. Sub-pixel by a parabola on the best row/column.
 */
function shiftOf(ref: Float32Array, e: Float32Array, w: number, seed: { x: number; y: number }, win: { x: number; y: number }): { x: number; y: number; score: number } {
  const score = (dx: number, dy: number) => {
    let ab = 0;
    let aa = 0;
    let bb = 0;
    for (let y = seed.y - win.y; y <= seed.y + win.y; y += 2)
      for (let x = seed.x - win.x; x <= seed.x + win.x; x += 2) {
        const a = ref[y * w + x]!;
        const b = e[(y + dy) * w + x + dx]!;
        ab += a * b;
        aa += a * a;
        bb += b * b;
      }
    return ab / Math.sqrt(aa * bb || 1);
  };
  let best = { x: 0, y: 0, score: -1 };
  for (let dy = -MAX_SHIFT; dy <= MAX_SHIFT; dy++) for (let dx = -MAX_SHIFT; dx <= MAX_SHIFT; dx++) {
    const v = score(dx, dy);
    if (v > best.score) best = { x: dx, y: dy, score: v };
  }
  const sub = (m: number, c: number, p: number) => (m + p - 2 * c === 0 ? 0 : (0.5 * (m - p)) / (m + p - 2 * c));
  return { x: best.x + sub(score(best.x - 1, best.y), best.score, score(best.x + 1, best.y)), y: best.y + sub(score(best.x, best.y - 1), best.score, score(best.x, best.y + 1)), score: best.score };
}

export interface PadRow {
  skin: string;
  spring: { x: number; y: number };
  cauldron: { x: number; y: number };
}

export function measure() {
  const dir = join(process.cwd(), 'public', 'assets', 'environment');
  const r = (n: number) => Math.round(n * 10) / 10;
  const shots: { skin: string; png: PNG; fills: Record<PadId, Fill>; edge: Float32Array }[] = [];
  for (const skin of SKINS) {
    const png = PNG.sync.read(readFileSync(join(dir, skin === 'plain' ? 'bg_cloud.png' : `bg_cloud_${skin}.png`)));
    const img = blur(png, 3);
    const fills = {} as Record<PadId, Fill>;
    for (const id of Object.keys(PADS) as PadId[]) fills[id] = fill(img, png.width, png.height, PADS[id].seed, PADS[id].tol, PADS[id].win);
    shots.push({ skin, png, fills, edge: edges(img, png.width, png.height) });
  }
  const plain = shots[0]!;
  const rows: PadRow[] = [];
  for (const sh of shots) {
    const row = { skin: sh.skin } as PadRow;
    for (const id of Object.keys(PADS) as PadId[]) {
      const sf = shiftOf(plain.edge, sh.edge, sh.png.width, PADS[id].seed, { x: 130, y: 70 });
      row[id] = { x: r(plain.fills[id].cx + OFFSET_X + sf.x), y: r(plain.fills[id].cy + sf.y) };
    }
    rows.push(row);
  }
  return { rows, shots, plain };
}

function main() {
  const { rows, shots, plain } = measure();
  console.log('skin        pad       centre(x,y)       shift vs plain(x,y)  outline score | fill delta(x,y)');
  for (const sh of shots) {
    for (const id of Object.keys(PADS) as PadId[]) {
      const sf = shiftOf(plain.edge, sh.edge, sh.png.width, PADS[id].seed, { x: 130, y: 70 });
      const centre = rows.find((x) => x.skin === sh.skin)![id];
      console.log(`${sh.skin.padEnd(10)}  ${id.padEnd(8)}  ${centre.x},${centre.y}`.padEnd(40) + `${sf.x.toFixed(1).padStart(6)},${sf.y.toFixed(1).padStart(6)}      ${sf.score.toFixed(3)}  | ${(sh.fills[id].cx - plain.fills[id].cx).toFixed(1)},${(sh.fills[id].cy - plain.fills[id].cy).toFixed(1)}`);
    }
  }
  console.log(JSON.stringify(rows));
  const overlay = arg('overlay');
  if (!overlay) return;
  const cw = 320;
  const ch = 400;
  const out = new PNG({ width: cw * 5, height: ch * 2 });
  shots.forEach(({ png, fills }, i) => {
    const ox = (i % 5) * cw;
    const oy = Math.floor(i / 5) * ch;
    for (let y = 0; y < ch; y++)
      for (let x = 0; x < cw; x++) {
        const sx = 250 + x;
        const sy = 250 + y;
        const si = (sy * png.width + sx) * 4;
        const di = ((oy + y) * out.width + ox + x) * 4;
        const inMask = fills.spring.mask[sy * png.width + sx] || fills.cauldron.mask[sy * png.width + sx];
        for (let c = 0; c < 3; c++) out.data[di + c] = inMask ? Math.round(png.data[si + c]! * 0.45 + (c === 0 ? 140 : 0)) : png.data[si + c]!;
        out.data[di + 3] = 255;
      }
    for (const f of [fills.spring, fills.cauldron])
      for (let d = -4; d <= 4; d++) {
        const px = Math.round(f.cx) - 250;
        const py = Math.round(f.cy) - 250;
        for (const [x, y] of [[px + d, py], [px, py + d]] as const) if (x >= 0 && y >= 0 && x < cw && y < ch) out.data.set([0, 0, 255, 255], ((oy + y) * out.width + ox + x) * 4);
      }
  });
  writeFileSync(overlay, PNG.sync.write(out));
}

if (process.argv[1]?.endsWith('cloudPads.ts')) main();
