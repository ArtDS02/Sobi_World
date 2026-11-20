// Bushes and ferns of the object kit (docs/agent-loop/forest-3d/design.md §B U2):
// - bush: 4–5 dented lumps with flat bottoms in a low, wide mound (width ≥ 1.8 × height), in the palette's lighter crown greens;
// - fern: 6 pinnate fronds arching out of one crown and down to their tips, each a folded midrib with 7 lobes a side, shorter toward
//   the tip; drawn from both sides, no ink shell (a thin leaf has no back to push out).
import * as THREE from 'three';
import { PALETTE } from '../palette';
import { between, blob, fitTo, finish, lerp, lin, meshOf, mix, part, type Part, type Rng } from './shape';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Bush: `t` 0–1 picks the height (0.5–0.7), `aspect` = width / height at yaw 0 (a low, wide mound, ≥ 1.8). */
export function bush(r: Rng, t: number, aspect: number): THREE.BufferGeometry {
  const h = lerp(0.5, 0.7, t);
  const n = 4 + Math.floor(r() * 2);
  const parts: Part[] = [];
  // Lighter, yellower greens than the trees' crowns, so a bush never reads as a small tree.
  const base = lin(PALETTE.crownLight[0]);
  const mid = lin(PALETTE.crownLight[1]);
  const fleck = lin(PALETTE.crownLight[2]);
  for (let k = 0; k < n; k += 1) {
    const x = (k / (n - 1) - 0.5) * 0.95 + between(r, -0.04, 0.04);
    const rad = between(r, 0.34, 0.4) * (1 - Math.abs(x) * 0.35);
    const y = 0.22 * (1 - Math.abs(x) * 1.8) + (k % 2 ? 0.05 : 0);
    const tone = k % 2 ? mid : base;
    // Each lump's lower half darker, so the lumps part from each other.
    parts.push(part(blob(r, rad, -0.2).translate(x, y, (k % 2 ? 1 : -1) * between(r, 0.04, 0.12)), (_p, nn) => (nn.y < -0.3 ? base.clone().multiplyScalar(0.62) : nn.y < 0.1 ? tone.clone().multiplyScalar(0.82) : nn.y > 0.6 ? mix(tone, fleck, 0.45) : tone)));
  }
  fitTo(parts, V(aspect * h, h, aspect * h * between(r, 0.62, 0.68)), V(0, 0, 0));
  return finish(parts, { foot: 0.7 });
}

/** Segments along a frond. */
const SEG = 7;

/**
 * One pinnate frond: from the crown out along `a` (radians), rising then arching down to its tip. A narrow folded midrib (a ridge
 * with two hanging halves) and on each side one lobe per segment, pointing toward the tip, shorter toward it and drooping: 7 lobes
 * a side, 42 triangles. Every face is wound with its front up, so the underside can be told apart.
 */
function frond(r: Rng, a: number, len: number, rise: number): THREE.BufferGeometry {
  const dir = V(Math.cos(a), 0, Math.sin(a));
  const side = V(-dir.z, 0, dir.x);
  const pos: number[] = [];
  const idx: number[] = [];
  const wMax = len * between(r, 0.23, 0.26);
  const node = (i: number) => {
    const s = i / SEG;
    return dir.clone().multiplyScalar(len * s).setY(len * rise * (1.3 * s - 1.25 * s * s) + len * 0.04);
  };
  for (let i = 0; i <= SEG; i += 1) {
    const m = node(i);
    const w = i === SEG ? 0 : wMax * 0.22 * (1 - i / SEG);
    const l = m.clone().addScaledVector(side, w).setY(m.y - w * 0.5);
    const rr = m.clone().addScaledVector(side, -w).setY(m.y - w * 0.5);
    pos.push(m.x, m.y, m.z, l.x, l.y, l.z, rr.x, rr.y, rr.z);
  }
  for (let i = 0; i < SEG; i += 1) {
    const m0 = i * 3;
    const m1 = m0 + 3;
    idx.push(m0, m0 + 1, m1 + 1, m0, m1 + 1, m1);
    idx.push(m0, m1, m1 + 2, m0, m1 + 2, m0 + 2);
    // The two lobes of this segment: from the midrib's edges out to a tip ahead of the segment's middle.
    const s = (i + 0.5) / SEG;
    const lobe = wMax * (1 - 0.7 * s);
    const mid = node(i).add(node(i + 1)).multiplyScalar(0.5).addScaledVector(dir, len / SEG / 2);
    for (const sign of [1, -1]) {
      const tip = mid.clone().addScaledVector(side, sign * lobe);
      tip.y -= lobe * 0.3;
      const at = pos.length / 3;
      pos.push(tip.x, tip.y, tip.z);
      // Wound so every face's front is the frond's upper side (the material shades the underside).
      if (sign > 0) idx.push(m0 + 1, at, m1 + 1);
      else idx.push(m1 + 2, at, m0 + 2);
    }
  }
  return meshOf(pos, idx);
}

/** Fern: `t` 0–1 picks the height (0.4–0.9), `aspect` = width / height at yaw 0. */
export function fern(r: Rng, t: number, aspect: number): THREE.BufferGeometry {
  const h = lerp(0.4, 0.9, t);
  const n = 6;
  const turn = r() * Math.PI * 2;
  const parts: Part[] = [];
  const dark = lin(PALETTE.fern[1]);
  const mid = lin(PALETTE.fern[0]);
  const light = lin(PALETTE.fern[2]);
  for (let k = 0; k < n; k += 1) {
    const a = turn + (k / n) * Math.PI * 2 + between(r, -0.25, 0.25);
    const g = frond(r, a, between(r, 0.85, 1.15), between(r, 0.75, 1.05));
    // Darker only at the very base, lighter where the frond lies flat (its underside is shaded by the material, SPEC.underside).
    parts.push(part(g, (p, nn) => mix(mix(dark, mid, Math.hypot(p.x, p.z) * 5), light, Math.abs(nn.y) * 0.6), false));
  }
  fitTo(parts, V(aspect * h, h, aspect * h * between(r, 0.68, 0.74)), V(0, 0, 0));
  return finish(parts, { foot: 0.75 });
}
