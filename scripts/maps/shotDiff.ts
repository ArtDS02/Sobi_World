// Block shifts between two shots of the same view (design3-trees.md §A4 command 5): the landmark's sway between the wind pair
// (`landmark.json` p90Sway) and the parallax of crowns against the ground when the camera pans (`pan.json`). Each 16 px block of
// the first shot (with some texture) is matched along x in the second (least absolute difference); crown blocks are the leaf
// greens darker than the open grass. Tooling only (pngjs).
import { readFileSync } from 'node:fs';
import { PNG } from 'pngjs';

export interface BlockShift {
  x: number;
  y: number;
  dx: number;
  crown: boolean;
}

const B = 16;

/** Horizontal shift of each textured block of `a` inside `box` [x0, y0, x1, y1] found in `b`, searched over ±`range` px. */
export function blockShifts(fa: string, fb: string, box: readonly number[], range: number, step = 1): BlockShift[] {
  const a = PNG.sync.read(readFileSync(fa));
  const b = PNG.sync.read(readFileSync(fb));
  const at = (p: PNG, x: number, y: number) => (y * p.width + x) * 4;
  const out: BlockShift[] = [];
  const [x0, y0, x1, y1] = [Math.max(0, box[0]!), Math.max(0, box[1]!), Math.min(a.width, box[2]!), Math.min(a.height, box[3]!)];
  for (let by = y0; by + B <= y1; by += B)
    for (let bx = x0; bx + B <= x1; bx += B) {
      let sum = 0;
      let sq = 0;
      let r = 0;
      let g = 0;
      let bl = 0;
      for (let y = 0; y < B; y += 1)
        for (let x = 0; x < B; x += 1) {
          const i = at(a, bx + x, by + y);
          const l = a.data[i]! * 0.3 + a.data[i + 1]! * 0.59 + a.data[i + 2]! * 0.11;
          sum += l;
          sq += l * l;
          r += a.data[i]!;
          g += a.data[i + 1]!;
          bl += a.data[i + 2]!;
        }
      const n = B * B;
      const sd = Math.sqrt(Math.max(0, sq / n - (sum / n) ** 2));
      if (sd < 4) continue;
      let best = Infinity;
      let bdx = 0;
      for (let dx = -range; dx <= range; dx += step) {
        if (bx + dx < 0 || bx + dx + B > b.width) continue;
        let sad = 0;
        for (let y = 0; y < B && sad < best; y += 1)
          for (let x = 0; x < B; x += 1) {
            const i = at(a, bx + x, by + y);
            const j = at(b, bx + dx + x, by + y);
            sad += Math.abs(a.data[i]! - b.data[j]!) + Math.abs(a.data[i + 1]! - b.data[j + 1]!) + Math.abs(a.data[i + 2]! - b.data[j + 2]!);
          }
        if (sad < best || (sad === best && Math.abs(dx) < Math.abs(bdx))) {
          best = sad;
          bdx = dx;
        }
      }
      // Sub-pixel: a parabola through the match's cost and its two neighbours' (1 px steps only), so a soft-shaded crown swaying
      // 1–3 px is not rounded to 0 / 1 (U3c v2 Chỉ đạo 3).
      let fine = bdx;
      if (step === 1 && bx + bdx - 1 >= 0 && bx + bdx + 1 + B <= b.width) {
        const cost = (dx: number) => {
          let sad = 0;
          for (let y = 0; y < B; y += 1)
            for (let x = 0; x < B; x += 1) {
              const i = at(a, bx + x, by + y);
              const j = at(b, bx + dx + x, by + y);
              sad += Math.abs(a.data[i]! - b.data[j]!) + Math.abs(a.data[i + 1]! - b.data[j + 1]!) + Math.abs(a.data[i + 2]! - b.data[j + 2]!);
            }
          return sad;
        };
        const [l, c0, r0] = [cost(bdx - 1), cost(bdx), cost(bdx + 1)];
        const den = l - 2 * c0 + r0;
        if (den > 0) fine = bdx + Math.max(-0.5, Math.min(0.5, (0.5 * (l - r0)) / den));
      }
      // Crown: green leads (g > r, g > b) and darker than the open grass.
      const crown = g / n > r / n && g / n > bl / n && sum / n < 140;
      out.push({ x: bx, y: by, dx: Math.round(fine * 100) / 100, crown });
    }
  return out;
}

/** The p-th percentile (0–100) of numbers. */
export function percentile(xs: readonly number[], p: number): number {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.min(s.length - 1, Math.max(0, Math.round((p / 100) * (s.length - 1))))]!;
}

/**
 * The crowns' sway read from their silhouettes (U3c v2 Chỉ đạo 3: a soft-shaded crown has little texture to match, and its
 * self-shadow does not move with it): in each box [x0, y0, x1, y1] (grown by `pad` px), per row the crown mask's (green leads,
 * darker than the open grass) leftmost and rightmost pixel in both shots; the shift of each edge that stays clear of the box's
 * border, px.
 */
export function silhouetteShifts(fa: string, fb: string, boxes: readonly (readonly number[])[], pad = 12): number[] {
  const a = PNG.sync.read(readFileSync(fa));
  const b = PNG.sync.read(readFileSync(fb));
  const leaf = (p: PNG, x: number, y: number) => {
    const i = (y * p.width + x) * 4;
    const [r, g, bl] = [p.data[i]!, p.data[i + 1]!, p.data[i + 2]!];
    return g > r && g > bl && r * 0.3 + g * 0.59 + bl * 0.11 < 140;
  };
  const out: number[] = [];
  for (const box of boxes) {
    const x0 = Math.max(0, box[0]! - pad);
    const x1 = Math.min(a.width - 1, box[2]! + pad);
    const y0 = Math.max(0, box[1]!);
    const y1 = Math.min(a.height - 1, box[3]!);
    for (let y = y0; y <= y1; y += 1) {
      const edges = (p: PNG) => {
        let l = -1;
        let r = -1;
        for (let x = x0; x <= x1; x += 1)
          if (leaf(p, x, y)) {
            if (l < 0) l = x;
            r = x;
          }
        return [l, r] as const;
      };
      const [la, ra] = edges(a);
      const [lb, rb] = edges(b);
      if (la > x0 + 1 && lb > x0 + 1) out.push(Math.abs(lb - la));
      if (ra >= 0 && rb >= 0 && ra < x1 - 1 && rb < x1 - 1) out.push(Math.abs(rb - ra));
    }
  }
  return out;
}

/** Share of pixels of two same-size shots whose largest channel difference is over `tol` (C 13: geo=0 unchanged). */
export function pixelDiff(fa: string, fb: string, tol = 24): number {
  const a = PNG.sync.read(readFileSync(fa));
  const b = PNG.sync.read(readFileSync(fb));
  if (a.width !== b.width || a.height !== b.height) return 1;
  let n = 0;
  for (let i = 0; i < a.data.length; i += 4)
    if (Math.max(Math.abs(a.data[i]! - b.data[i]!), Math.abs(a.data[i + 1]! - b.data[i + 1]!), Math.abs(a.data[i + 2]! - b.data[i + 2]!)) > tol) n += 1;
  return n / (a.width * a.height);
}

// CLI: npx tsx scripts/maps/shotDiff.ts <a.png> <b.png> [--tol 24] — the share of pixels that differ (C 13).
if (process.argv[1]?.split('\\').join('/').endsWith('scripts/maps/shotDiff.ts')) {
  const [fa, fb] = process.argv.slice(2).filter((x) => x.endsWith('.png'));
  const t = process.argv.indexOf('--tol');
  const share = pixelDiff(fa!, fb!, t > 0 ? Number(process.argv[t + 1]) : 24);
  console.log(`diff ${fa} vs ${fb}: ${(share * 100).toFixed(3)} % of pixels over the tolerance`);
}
