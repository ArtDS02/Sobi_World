// Marks of v6_038 "Chòm Sao Lạc Nhịp" (R4) drawn with soft light particles: the star hollows in the night band (layered soft glow
// with fine stars, no outline, so they never read as icons) and the ring of broken space that snaps out round a struck foe (a thin,
// clear ring with glass slivers and glints; the foe reads through it). Each writes its particles from index `l` and returns the next.
import type * as THREE from 'three';
import { F } from '../../atlas';
import { smooth } from '../../effectParts';
import { h, type Rgb } from '../../fxKit';
import type { Quads } from '../../quads';
import { VOID_HOT } from '../../riftParts';

export const PALE: Rgb = [0.75, 0.8, 1.6];
export const ROSE: Rgb = [1.3, 0.6, 1.25];
const FRAG = 10;
const GLINT = 8;
/** Particles one hollow uses. */
export const HOLLOW_N = 6;
/** Particles one ring uses. */
export const RING_N = 2 + FRAG + GLINT;

/** A hollow at `s`: `glow` 0..1 as it is lit, `ring` its overall fade, `heart` the brightness of the star at its heart. */
export function hollow(light: Quads, l: number, s: THREE.Vector3, T: number, glow: number, ring: number, heart: number, ms: number, j: number): number {
  const tw = 0.8 + 0.2 * Math.sin(ms / 70 + j);
  // Unlit it is barely there (a dark pit); lit it is a bright pool, so lit and unlit read apart even small.
  light.put(l, s.x, s.y, s.z + 0.04, 0.8 * T * (1 + 0.15 * glow), VOID_HOT[0] * 0.35, VOID_HOT[1] * 0.3, VOID_HOT[2] * 0.6, (0.1 + 0.55 * glow) * ring);
  light.look(l++, F.soft);
  light.put(l, s.x, s.y, s.z + 0.05, 0.42 * T * (1 + 0.25 * glow), PALE[0] * 0.6, PALE[1] * 0.65, PALE[2] * 0.75, (0.05 + 0.7 * glow) * ring);
  light.look(l++, F.soft);
  light.put(l, s.x, s.y, s.z + 0.07, 0.32 * T * (0.6 + 0.4 * glow), 1.35, 1.4, 2, heart * tw);
  light.look(l++, F.star, ms / 900 + j);
  for (let k = 0; k < 3; k++) {
    const ang = k * 2.1 + j;
    const r = (0.1 + 0.04 * k) * T;
    light.put(l, s.x + Math.cos(ang) * r, s.y + Math.sin(ang) * r * 0.8, s.z + 0.06, (0.07 + 0.02 * k) * T, 1.1, 1.15, 1.8, (0.15 + 0.8 * glow) * ring * (0.6 + 0.4 * Math.sin(ms / 90 + k * 2 + j)));
    light.look(l++, F.star, k);
  }
  return l;
}

/** The ring of broken space round centre `c` at `t` s after the blow, radius `R`; `i` seeds its slivers. */
export function spaceRing(light: Quads, l: number, c: THREE.Vector3, R: number, t: number, T: number, i: number): number {
  // Snaps out within ~50 ms, hangs, and is gone by 0.42 s (it never covers the foe for long).
  const fade = t > 0 && t <= 0.42 ? smooth(0, 0.03, t) * (1 - smooth(0.2, 0.42, t)) : 0;
  const rr = R * (0.25 + 0.75 * (1 - Math.exp(-Math.max(0, t) / 0.045))) + 0.06 * R * t;
  light.put(l, c.x, c.y, c.z, 2 * rr, PALE[0] * 0.7, PALE[1] * 0.75, PALE[2] * 0.85, 0.45 * fade);
  light.look(l++, F.ring);
  light.put(l, c.x, c.y, c.z - 0.02, 2 * rr * 1.08, ROSE[0] * 0.55, ROSE[1] * 0.5, ROSE[2] * 0.6, 0.2 * fade);
  light.look(l++, F.ring);
  for (let k = 0; k < FRAG; k++) {
    const ang = (k / FRAG) * 6.2832 + 0.4 * h(k, 0, i);
    const r = rr * (0.94 + 0.12 * h(k, 1, i));
    light.put(l, c.x + Math.cos(ang) * r, c.y + Math.sin(ang) * r, c.z + 0.02, (0.07 + 0.05 * h(k, 2, i)) * T, PALE[0] * 0.8, PALE[1] * 0.85, PALE[2], 0.5 * fade);
    light.look(l++, F.shard, h(k, 3, i) * 6.28 + t * (h(k, 4, i) - 0.5) * 3);
  }
  for (let k = 0; k < GLINT; k++) {
    const ang = ((k + 0.5) / GLINT) * 6.2832 + 0.3;
    const r = R * (1 - Math.exp(-Math.max(0, t) / 0.05));
    const g = t > 0 && t <= 0.42 ? Math.exp(-t / 0.18) : 0;
    light.put(l, c.x + Math.cos(ang) * r, c.y + Math.sin(ang) * r, c.z + 0.05, 0.16 * T, VOID_HOT[0], VOID_HOT[1], VOID_HOT[2], 0.6 * g);
    light.look(l++, F.star, ang);
  }
  return l;
}
