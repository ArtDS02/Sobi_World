// Strokes shared by the refined scores (refined.ts, refinedFoes.ts). Lengths are in portrait heights; everything is a function of the
// time handed in, so a seek backwards draws the same picture.
import { F, Paint, arc, each, ease, gold, h, move, orbit, path, pearl, sat, sin, tau, type Curve, type P } from './paint';
import type { Frame } from '../atlas';

/** A cut that sweeps along part of a circle, thick in the middle, gone once `t` has passed 1.6. */
export function slash(d: Paint, at: P, r: number, from: number, sweep: number, w: number, c: number, t: number) {
  if (t <= 0 || t >= 1.6) return;
  const fade = 1 - ease((t - 0.7) / 0.9);
  const curve: Curve = (f) => orbit(at, r, from + sweep * f);
  d.parts.ribbon(curve, sat(t * 1.3 - 0.75), sat(t * 1.3), w, c, fade, true);
  d.parts.ribbon(curve, sat(t * 1.3 - 0.5), sat(t * 1.3), w * 0.34, pearl, fade, true);
  d.gleam(curve(sat(t * 1.3)), w * 1.5, c, fade * 0.8);
}

/** Lights climbing around a body, each on its own turn. */
export function climb(d: Paint, foot: P, r: number, height: number, tones: readonly number[], a: number, frame: Frame = F.ember, count = 24, size = 0.12) {
  if (a < 0.01) return;
  each(Math.ceil(count * d.env.quality), (i, x) => {
    const f = (h(i, 3) + d.ms * 0.0013) % 1;
    const q = orbit(foot, r * (1 - 0.35 * f), x + d.ms * 0.003 + f * 2, true);
    d.dot(move(q, 0, height * f), size * (0.6 + 0.6 * h(i, 5)), tones[i % tones.length]!, a * arc(f), frame, x + f * 3, 1.3);
  });
}

/** Rays thrown out of a point: how a plain blow lands in its own colour instead of a white blob. */
export function rays(d: Paint, at: P, t: number, reach: number, c: number, count = 9) {
  if (t < 0 || t >= 1) return;
  each(count, (i, x) => {
    const angle = x + h(i, 2) * 0.6,
      far = reach * (0.55 + 0.6 * h(i, 7));
    const curve: Curve = (f) => orbit(at, 0.1 + far * f, angle);
    d.parts.ribbon(curve, sat(t * 1.5 - 0.35), sat(0.3 + t * 2.6), 0.075 * (1 - 0.5 * t), i % 3 ? c : pearl, 1 - ease(t), true);
  });
}

/** Pieces drawn in from all round to one point while a spell is prepared. */
export function gather(d: Paint, at: P, p: number, r: number, tones: readonly number[], frame: Frame = F.ember, count = 18) {
  if (p <= 0 || p >= 1) return;
  each(Math.ceil(count * d.env.quality), (i, x) => {
    const f = sat(p * 1.5 - 0.5 * h(i, 4));
    d.dot(orbit(at, r * (1 - f) * (0.6 + 0.5 * h(i, 6)), x + p * 2.4), 0.12 * (1 - 0.4 * f), tones[i % tones.length]!, arc(f), frame, x, 1.3);
  });
  d.gleam(at, 0.34 * p, tones[0]!, p);
}

/** A chain of round links between two points, drawn link by link and pulled tight. */
export function chain(d: Paint, from: P, to: P, reveal: number, slack: number, c: number, a: number, links = 13) {
  each(links, (i) => {
    const t = (i + 0.5) / links;
    if (t > reveal || a < 0.01) return;
    const q = path(from, to, t, -slack);
    d.ring(q, i % 2 ? 0.085 : 0.06, i % 2 ? c : 0xe9eef7, a, false, 1, 0, i % 2 ? 0.034 : 0.042);
  });
  if (reveal > 0 && reveal < 1) d.gleam(path(from, to, reveal, -slack), 0.22, gold, a);
}

/** Broken pieces of ground pushed up in a ring: `up` 0 → 1 lifts them, a little later the further round they stand. */
export function crown(d: Paint, foot: P, r: number, tall: number, tone: number, up: number, a: number, count = 9, turn = 0) {
  each(count, (i, x) => {
    const rise = ease(up * 1.5 - 0.5 * ((i * 0.618) % 1));
    if (rise < 0.02) return;
    const q = orbit(foot, r * (0.9 + 0.2 * h(i, 2)), x + turn, true);
    const size = 0.1 + 0.05 * h(i, 5);
    d.rock(move(q, 0, tall * rise * (0.4 + 0.2 * h(i, 8))), size, i % 2 ? tone : 0x6f5540, x * 0.4 + i, (tall / size) * 0.62 * rise, a);
  });
}

/** A soft sine for things that hang in the air. */
export const hover = (d: Paint, i = 0) => 0.035 * sin(d.ms * 0.005 + i * 1.7);
export { tau };
