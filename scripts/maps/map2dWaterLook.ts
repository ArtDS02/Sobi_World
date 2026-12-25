// Pictures that let the eye read the stream's motion from a strip of frames (design map-2d U5 §B8b 2), no arrows needed:
// - a long exposure: what each pixel shows brighter than its own mean over the strip, the later frames weighing more, so a
//   moving streak leaves a thread along the flow that brightens toward where it went (a comet's head downstream);
// - a kymograph: one line laid along the flow, read in every frame and stacked top (first) to bottom (last), so a streak that
//   runs down the stream draws a slanted stripe (downstream is to the right).
// Also the window of the strip where the water fills most of the picture (for the contact sheet). Screen px throughout.
import { PNG } from 'pngjs';

export interface Frames { lum: Float32Array[]; residual: Float32Array[]; width: number; height: number }

/** The top-left of the `size` square that holds the most of `pts` (the water in view), searched on a coarse grid. */
export function bestWindow(pts: [number, number][], width: number, height: number, size: number) {
  let best = { x0: 0, y0: 0, n: -1 };
  for (let y0 = 0; y0 <= height - size; y0 += 20)
    for (let x0 = 0; x0 <= width - size; x0 += 20) {
      let n = 0;
      for (const [x, y] of pts) if (x >= x0 + 8 && x < x0 + size - 8 && y >= y0 + 8 && y < y0 + size - 8) n += 1;
      if (n > best.n) best = { x0, y0, n };
    }
  return best;
}

/** The long exposure of the window (x0, y0, size), drawn `scale` times larger. */
export function exposure(f: Frames, x0: number, y0: number, size: number, scale: number): PNG {
  const img = new PNG({ width: size * scale, height: size * scale });
  const last = f.residual.length - 1;
  for (let y = 0; y < size * scale; y += 1)
    for (let x = 0; x < size * scale; x += 1) {
      const i = (y0 + Math.floor(y / scale)) * f.width + x0 + Math.floor(x / scale);
      let top = 0;
      f.residual.forEach((r, k) => (top = Math.max(top, r[i]! * (0.3 + (0.7 * k) / Math.max(1, last)))));
      const glow = Math.min(1, Math.max(0, (top - 5) / 14));
      const grey = f.lum[0]![i]! * 0.5;
      const o = (y * img.width + x) * 4;
      const rgb = [235, 250, 255];
      for (let c = 0; c < 3; c += 1) img.data[o + c] = Math.round(grey * (1 - glow) + rgb[c]! * glow);
      img.data[o + 3] = 255;
    }
  return img;
}

/** The line of `length` px along the flow (ex, ey), nearly all in the water, where the streaks pass most (the brightening summed
 * over the frames), among lines through `pts`. */
export function flowLine(f: Frames, inside: (x: number, y: number) => boolean, pts: [number, number][], ex: number, ey: number, length: number) {
  const l = Math.hypot(ex, ey) || 1;
  const [ux, uy] = [ex / l, ey / l];
  const steps = Math.floor(length / 4) + 1;
  let best = { cx: 0, cy: 0, n: 0, lit: -1 };
  for (const [cx, cy] of pts.filter((_, k) => k % 5 === 0)) {
    let [n, lit] = [0, 0];
    for (let s = -length / 2; s <= length / 2; s += 4) {
      const [x, y] = [Math.round(cx + ux * s), Math.round(cy + uy * s)];
      if (!inside(x, y)) continue;
      n += 1;
      for (const r of f.residual) lit += Math.max(0, r[y * f.width + x]!);
    }
    // A line all in the water beats one that crosses a bank (the bank's own flicker is not the stream's motion).
    const rank = lit * (n >= 0.97 * steps ? 4 : n >= 0.85 * steps ? 1 : 0);
    if (rank > best.lit) best = { cx, cy, n, lit: rank };
  }
  return { cx: best.cx, cy: best.cy, ux, uy, share: best.n / steps };
}

/** The kymograph of a flow line: each frame `rowPx` tall, the line drawn `scale` times longer; ±`bandPx` across it averaged. */
export function kymograph(f: Frames, line: ReturnType<typeof flowLine>, length: number, rowPx = 12, scale = 2, bandPx = 3): PNG {
  const img = new PNG({ width: length * scale, height: f.residual.length * rowPx });
  const at = (r: Float32Array, x: number, y: number) => r[Math.min(f.height - 1, Math.max(0, Math.round(y))) * f.width + Math.min(f.width - 1, Math.max(0, Math.round(x)))]!;
  f.residual.forEach((r, k) => {
    for (let s = 0; s < length * scale; s += 1) {
      const t = s / scale - length / 2;
      let v = 0;
      for (let b = -bandPx; b <= bandPx; b += 1) v += at(r, line.cx + line.ux * t - line.uy * b, line.cy + line.uy * t + line.ux * b);
      v /= 2 * bandPx + 1;
      // Only what brightens (the streaks) shows: the rest stays dark, so a streak's slant stands out.
      const shade = Math.round(Math.min(255, Math.max(0, 35 + Math.max(0, v - 1) * 26)));
      for (let y = k * rowPx; y < (k + 1) * rowPx; y += 1) {
        const o = (y * img.width + s) * 4;
        const gap = y === (k + 1) * rowPx - 1;
        [img.data[o], img.data[o + 1], img.data[o + 2], img.data[o + 3]] = gap ? [30, 30, 36, 255] : [shade, shade, Math.min(255, shade + 12), 255];
      }
    }
  });
  return img;
}
