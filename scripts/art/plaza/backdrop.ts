// The lobby's painting for every window shape and season (update 1.1):
//   npx tsx scripts/art/plaza/backdrop.ts  ->  public/assets/environment/bg_plaza{,_autumn,_winter}.png
// The owner's painting (source/bg_plaza.png, 1932x900) keeps its place inside a larger sheet; what is added round it is made of its own sky
// colours and cloud cut-outs, so no edge shows in a 4:3 or a 21:9 window. Autumn and winter are regradings of the same painting.
import { mulberry32 } from '../../../src/core/rng';
import { autumn, winter } from './seasons';
import { blur, clamp01, load, map1, paste, pic, ramp, save, type Pic } from './px';

const ENV = 'public/assets/environment/';
const W = 2460;
const H = 1460;
/** Where the painting's corner stands in the sheet: content/plaza/layout.json `backdrop` says the same. */
const OX = 264;
const OY = 330;

/** A cloud bank of the painting on its own: bright, hardly coloured pixels, its cut sides faded (`whole`: its right side is its own outline). */
function bank(p: Pic, x0: number, y0: number, x1: number, y1: number, fadeTop = 0, whole = false): Pic {
  const out = pic(x1 - x0, y1 - y0);
  const m = map1(out.w, out.h);
  for (let y = 0; y < out.h; y++) for (let x = 0; x < out.w; x++) {
    const o = ((y + y0) * p.w + x + x0) * 4;
    const [r, g, b] = [p.d[o]!, p.d[o + 1]!, p.d[o + 2]!];
    const [hi, lo] = [Math.max(r, g, b), Math.min(r, g, b)];
    m.d[y * out.w + x] = (1 - ramp((hi - lo) / Math.max(hi, 0.01), 0.17, 0.3)) * ramp(hi, 0.74, 0.88) * (1 - ramp(g - b, -0.01, 0.04));
    out.d.set([r, g, b, 0], (y * out.w + x) * 4);
  }
  const soft = blur(m, 1);
  for (let y = 0; y < out.h; y++) for (let x = 0; x < out.w; x++) {
    const side = ramp((whole ? x : Math.min(x, out.w - 1 - x)) / out.w, 0, 0.24);
    const foot = ramp((out.h - 1 - y) / out.h, 0, 0.42);
    const head = fadeTop > 0 ? ramp(y / out.h, 0, fadeTop) : 1;
    out.d[(y * out.w + x) * 4 + 3] = ramp(soft.d[y * out.w + x]!, 0.25, 0.8) * side * foot * head;
  }
  return out;
}

function widen(p: Pic): Pic {
  const out = pic(W, H);
  const row = (x0: number, x1: number, y: number, c: number) => { let s = 0; for (let x = x0; x < x1; x++) s += p.d[(y * p.w + x) * 4 + c]!; return s / (x1 - x0); };
  for (let c = 0; c < 3; c++) {
    const top = row(300, 700, 1, c);
    const high = top * [0.8, 0.88, 0.965][c]!;
    const low = [0.85, 0.88, 0.985][c]!;
    const m = map1(W, H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const v = y - OY;
      // The painting's sky pales into cloud light beside the island.
      m.d[y * W + x] = v < 0 ? top + (high - top) * (-v / OY) : top + (low - top) * ramp(v, 60, 330);
    }
    const soft = blur(m, 16);
    for (let i = 0; i < W * H; i++) out.d[i * 4 + c] = soft.d[i]!;
  }
  for (let i = 0; i < W * H; i++) out.d[i * 4 + 3] = 1;
  // The sea and its shore clouds run on past the left edge as their own mirror image, so the water ends under clouds, not in a fade.
  const beyond = 150;
  for (let y = 470; y < p.h; y++) for (let x = 1; x <= OX; x++) {
    const from = x % (2 * beyond) < beyond ? x % beyond : beyond - 1 - (x % beyond);
    const k = ramp(y, 470, 560) * (1 - ramp(y, p.h - 34, p.h));
    const [a, b] = [(y * p.w + from) * 4, ((y + OY) * W + OX - x) * 4];
    for (let c = 0; c < 3; c++) out.d[b + c] = out.d[b + c]! * (1 - k) + p.d[a + c]! * k;
  }
  for (let y = 0; y < p.h; y++) for (let x = 0; x < p.w; x++) {
    const k = ramp(Math.min(x / 46 + 2 * ramp(y, 470, 560), (p.w - 1 - x) / 46, y / 34, (p.h - 1 - y) / 34), 0, 1);
    const [a, b] = [(y * p.w + x) * 4, ((y + OY) * W + x + OX) * 4];
    for (let c = 0; c < 3; c++) out.d[b + c] = out.d[b + c]! * (1 - k) + p.d[a + c]! * k;
  }
  const B = {
    left: bank(p, 0, 372, 190, 640, 0.3), corner: bank(p, 0, 786, 560, 900), shore: bank(p, 0, 372, 212, 632, 0.2, true), right: bank(p, 1600, 640, 1932, 900, 0.3), south: bank(p, 850, 796, 1620, 900), mid: bank(p, 500, 40, 880, 190),
  };
  const put = (n: keyof typeof B, x: number, y: number, s: number, flip: boolean, a = 1) => paste(out, B[n], OX + x, OY + y, s, flip, a);
  // Above: a cloud over the one the frame cut through, then loose ones, smaller and rarer with height.
  for (const [x, y, s, f, a] of [[560, -245, 0.55, true, 0.5], [1230, -290, 0.6, false, 0.5], [-60, -300, 0.5, false, 0.4], [1800, -300, 0.5, true, 0.4], [150, -150, 0.8, false, 0.75], [-190, -110, 0.95, true, 0.8],
    [1500, -170, 0.9, true, 0.75], [1830, -90, 0.9, false, 0.8], [1110, -78, 0.85, true, 0.95], [905, -112, 1.15, false, 1]] as const) put('mid', x, y, s, f, a);
  // The sides: banks from far (small, high) to near.
  for (const [x, y, s, f] of [[-150, 150, 0.8, false], [-300, 230, 1, true], [-215, 330, 1.15, false], [-330, 470, 1.3, true], [-330, 700, 1.4, false]] as const) put('left', x, y, s, f);
  // Billows of the shore's own cloud over the sea's end: whole outlines, each nearer one reaching less far out.
  for (const [x, y, s] of [[-196, 150, 1.05], [-255, 395, 1.05], [-190, 455, 0.8], [-300, 500, 1.25], [-215, 575, 0.95], [-290, 640, 1.3]] as const) put('shore', x, y, s, false);
  for (const [x, y, s] of [[1822, 235, 0.9], [1880, 330, 0.8]] as const) put('shore', x, y, s, true);
  put('mid', 1838, 70, 0.75, true);
  for (const [x, y, s, f] of [[1850, 120, 0.7, true], [2010, 170, 0.8, false], [1840, 290, 0.95, true], [2050, 330, 1, false], [1890, 480, 1.05, false], [2060, 560, 1.1, true], [1760, 660, 1.15, false], [2000, 760, 1.2, true]] as const) put('right', x, y, s, f);
  // Below: rows of the painting's own cloud floor, nearer and larger each time; the first hides where the path and the sea were cut.
  const rng = mulberry32(77);
  const kinds = ['corner', 'south', 'corner', 'right'] as const;
  for (let r = 0; r < 7; r++) {
    const s = 1 + r * 0.14;
    for (let x = -330 - rng.next() * 160; x < W;) {
      const n = kinds[Math.floor(rng.next() * (r < 2 ? 3 : kinds.length))]!;
      put(n, x, 846 + r * 68 + (rng.next() - 0.5) * 30 - (n === 'right' ? 60 : 0), s, rng.next() < 0.5);
      x += B[n].w * s * 0.46;
    }
  }
  for (let i = 0; i < out.d.length; i++) out.d[i] = clamp01(out.d[i]!);
  return out;
}

const wide = widen(load('scripts/art/plaza/source/bg_plaza.png'));
save(wide, `${ENV}bg_plaza.png`);
save(autumn(wide), `${ENV}bg_plaza_autumn.png`);
save(winter(wide), `${ENV}bg_plaza_winter.png`);
