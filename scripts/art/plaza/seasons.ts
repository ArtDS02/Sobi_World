// Autumn and winter for a painted picture of the lobby (the island and its props): the leaves and the grass turn golden, or lie under
// thin snow with the green showing through. Everything comes from the picture itself: hue, light and the shape of its outline.
import { blur, clamp01, curve, lum, map1, noise, pic, ramp, type Map1, type Pic } from './px';

/** How much of a pixel is grass or leaf. */
const leaf = (r: number, g: number, b: number) => ramp(g - b, 0.1, 0.24) * ramp(g - r, -0.035, 0.03);
/** Sand, paths, stone: warm and light. */
const earth = (r: number, g: number, b: number) => ramp(r - b, 0.06, 0.16) * (1 - leaf(r, g, b)) * ramp(Math.max(r, g, b), 0.6, 0.75);

function maskOf(p: Pic, f: (r: number, g: number, b: number) => number, r: number): Map1 {
  const m = map1(p.w, p.h);
  for (let i = 0; i < m.d.length; i++) m.d[i] = p.d[i * 4 + 3]! > 0.02 ? f(p.d[i * 4]!, p.d[i * 4 + 1]!, p.d[i * 4 + 2]!) : 0;
  return blur(m, r);
}
const lights = (p: Pic) => maskOf(p, lum, 1);

export interface AutumnLook {
  /** Share of the green that turns (a pine keeps more of its own). */
  turn: number;
  /** 0 gold, 1 rust. */
  rust: number;
}

export function autumn(p: Pic, look: AutumnLook = { turn: 0.8, rust: 0.3 }): Pic {
  const out = pic(p.w, p.h);
  const m = maskOf(p, leaf, 1);
  const n = noise(p.w, p.h, 70, 5);
  const [big, small] = [blur(noise(p.w, p.h, 150, 6), 14), noise(p.w, p.h, 47, 8)];
  const L = [0.2, 0.5, 0.75, 0.95];
  for (let i = 0; i < m.d.length; i++) {
    const [r, g, b] = [p.d[i * 4]!, p.d[i * 4 + 1]!, p.d[i * 4 + 2]!];
    const l = lum(r, g, b);
    // Patches keep a dry olive green: one field is never one colour.
    const k = m.d[i]! * clamp01(look.turn * (0.45 + 0.75 * ramp(big.d[i]! * 0.62 + small.d[i]! * 0.38, 0.3, 0.68)));
    const red = clamp01(look.rust * 1.4 * n.d[i]! + look.rust * 0.3);
    const gold = [curve(l, L, [0.42, 0.74, 0.91, 0.99]), curve(l, L, [0.28, 0.56, 0.76, 0.93]), curve(l, L, [0.13, 0.24, 0.42, 0.7])];
    const rust = [curve(l, L, [0.42, 0.78, 0.93, 0.99]), curve(l, L, [0.19, 0.4, 0.62, 0.88]), curve(l, L, [0.12, 0.2, 0.36, 0.68])];
    [r, g, b].forEach((v, c) => {
      const t = gold[c]! + (rust[c]! - gold[c]!) * red;
      out.d[i * 4 + c] = clamp01((v + (t - v) * k) * [1.02, 0.995, 0.965][c]!);
    });
    out.d[i * 4 + 3] = p.d[i * 4 + 3]!;
  }
  return out;
}

export interface WinterLook {
  /** Snow over the grass (a whole meadow) or only on what faces up (a prop). */
  ground: number;
  /** Snow over paths and sand, as a share of `ground` (warm wood and roofs count as earth too). Default 1. */
  earth?: number;
  /** Depth of the caps along the upper outline, px; 0 = none. */
  cap: number;
}

const SNOW = (l: number): [number, number, number] => [l * curve(l, [0.6, 1], [0.72, 0.985]), l * curve(l, [0.6, 1], [0.84, 0.995]), clamp01(l * 1.045 + 0.02)];

export function winter(p: Pic, look: WinterLook = { ground: 1, cap: 0 }): Pic {
  const { w, h } = p;
  const out = pic(w, h);
  const [g, e, l] = [maskOf(p, leaf, 1), maskOf(p, earth, 1), lights(p)];
  const wide = blur(l, 9);
  const [n1, n2, drift] = [noise(w, h, 52, 9), noise(w, h, 11, 10), blur(noise(w, h, 64, 11), 8)];
  const caps = look.cap > 0 ? capsOf(p, look.cap) : null;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    const c = [p.d[i * 4]!, p.d[i * 4 + 1]!, p.d[i * 4 + 2]!] as const;
    const here = lum(...c);
    const n = n1.d[i]! * 0.6 + n2.d[i]! * 0.4;
    const slope = Math.max(-0.05, Math.min(0.03, (drift.d[i]! - drift.d[Math.max(0, y - 6) * w + Math.max(0, x - 6)]!) * 0.7));
    const snow = SNOW(Math.max(0.55, Math.min(1, 0.955 + (here - wide.d[i]!) * 0.8 + slope)));
    let k = g.d[i]! * (0.78 + 0.2 * ramp(n, 0.3, 0.5)) * look.ground + e.d[i]! * 0.62 * ramp(n, 0.28, 0.55) * look.ground * (look.earth ?? 1);
    k = clamp01(k * curve(here, [0.25, 0.5], [0.45, 1]));
    // Leaves without snow on them are duller and cooler than in summer.
    const dull = g.d[i]! * (1 - k) * 0.4;
    for (let q = 0; q < 3; q++) {
      let v = c[q]! * (1 - dull) + here * [0.86, 0.98, 1.02][q]! * dull;
      v = v * (1 - k) + snow[q]! * k;
      if (caps) v = v * (1 - caps.at.d[i]!) + SNOW(caps.light.d[i]!)[q]! * caps.at.d[i]!;
      out.d[i * 4 + q] = clamp01(v * [0.985, 1, 1.015][q]!);
    }
    out.d[i * 4 + 3] = p.d[i * 4 + 3]!;
  }
  return out;
}

/** Snow lying on everything that faces up: a band under each upper outline, uneven and round at its lower edge, blue in its shade. */
function capsOf(p: Pic, cap: number): { at: Map1; light: Map1 } {
  const { w, h } = p;
  const at = map1(w, h);
  const light = map1(w, h);
  const n = noise(w, h, cap * 1.5, 23);
  const fine = noise(w, h, cap * 0.6, 24);
  const soft = blur(lights(p), 2);
  for (let x = 0; x < w; x++) {
    let run = -1;
    for (let y = 0; y < h; y++) {
      const i = y * w + x;
      if (p.d[i * 4 + 3]! < 0.5) { run = -1; continue; }
      // An edge inside the picture counts too: a light part starting under a much darker one (a ledge, a tier of leaves).
      const above = y >= 5 ? soft.d[i - 5 * w]! : 0;
      if (run < 0) run = 0;
      else if (soft.d[i]! - above > 0.17 && run > cap * 0.8) run = 0;
      const depth = cap * (0.35 + 1.0 * n.d[Math.min(h - 1, y - run) * w + x]! + 0.25 * fine.d[i]!);
      if (run < depth) {
        at.d[i] = 0.96;
        light.d[i] = 1 - 0.26 * ramp(run / depth, 0.45, 1);
      } else light.d[i] = 0.74;
      run++;
    }
  }
  const [a, b] = [blur(at, 1), blur(light, 1)];
  for (let i = 0; i < a.d.length; i++) a.d[i] = ramp(a.d[i]!, 0.3, 0.75);
  return { at: a, light: b };
}
