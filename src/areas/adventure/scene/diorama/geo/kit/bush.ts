// Bushes and ferns of the object kit (docs/agent-loop/forest-3d/design.md §B U2):
// - bush: one crown mass (kit/crown.ts, 2–3 lobes, 4–8 leaf clusters) in a low, wide mound (width 1.8–2.6 × height), in the
//   palette's lighter crown greens (design3-trees.md §B U3c); bushL the taller one (design4 §A2.6);
// - fern: 6 pinnate fronds arching out of one crown and down to their tips, each a flat midrib with 7 broad, overlapping leaflets a
//   side, shorter toward the tip; drawn from both sides, no ink shell (a thin leaf has no back to push out).
import * as THREE from 'three';
import { PALETTE } from '../palette';
import { between, fitTo, finish, lerp, lin, meshOf, mix, part, type Part, type Rng } from './shape';
import { styleOf, type Lod } from './tree';
import { bushCrown, tallBushCrown } from './young';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Bush (design4 §A2.6): `t` 0–1 picks the height (0.55–0.7), `aspect` = width / height at yaw 0 (1.0–1.8 wide); one crown mass of
 *  2–3 lobes and 4–8 leaf clusters (kit/crown.ts) in the bushes' lighter, yellower greens, so a bush never reads as a small tree. */
export function bush(r: Rng, t: number, aspect: number, lod: Lod = 0): THREE.BufferGeometry {
  const h = lerp(0.55, 0.7, t);
  const w = aspect * h;
  return finish([bushCrown(r, V(w, h, w * between(r, 0.5, 0.56)), styleOf(t), lod)], { foot: 0.7 });
}

/** Tall bush (`bushL`, scene only, d ≥ 2 from a path): 0.9–1.3 tall, a rounder mound of 6–10 leaf clusters. */
export function bushL(r: Rng, t: number, aspect: number, lod: Lod = 0): THREE.BufferGeometry {
  const h = lerp(0.9, 1.3, t);
  const w = aspect * h;
  return finish([tallBushCrown(r, V(w, h, w * between(r, 0.7, 0.8)), styleOf(t), lod)], { foot: 0.7 });
}

/** Segments along a frond. */
const SEG = 7;

/**
 * One pinnate frond: from the crown out along `a` (radians), rising then arching down to its tip. A flat midrib ribbon and on each
 * side one broad leaflet per segment — a rounded blade from the midrib's edge out past a shoulder to a tip leaning toward the frond's
 * tip, its base reaching back over the previous leaflet so the leaflets overlap like a real frond (no comb of thin teeth). 7 leaflets
 * a side, 42 triangles. Every face is wound with its front up, so the underside can be told apart.
 */
function frond(r: Rng, a: number, len: number, rise: number): THREE.BufferGeometry {
  const dir = V(Math.cos(a), 0, Math.sin(a));
  const side = V(-dir.z, 0, dir.x);
  const pos: number[] = [];
  const idx: number[] = [];
  const wMax = len * between(r, 0.3, 0.34);
  const seg = len / SEG;
  const node = (s: number) => dir.clone().multiplyScalar(len * s).setY(len * rise * (1.3 * s - 1.25 * s * s) + len * 0.04);
  const put = (p: THREE.Vector3) => pos.push(p.x, p.y, p.z) / 3 - 1;
  // Front up: a face whose normal points down is wound the other way.
  const tri = (i: number, j: number, k: number) => {
    const p = (n: number) => V(pos[n * 3]!, pos[n * 3 + 1]!, pos[n * 3 + 2]!);
    const up = new THREE.Vector3().subVectors(p(j), p(i)).cross(new THREE.Vector3().subVectors(p(k), p(i))).y >= 0;
    idx.push(...(up ? [i, j, k] : [i, k, j]));
  };
  const edges: [number, number][] = [];
  for (let i = 0; i <= SEG; i += 1) {
    const m = node(i / SEG);
    const w = i === SEG ? 0.002 : wMax * 0.12 * (1 - i / SEG);
    edges.push([put(m.clone().addScaledVector(side, w)), put(m.clone().addScaledVector(side, -w))]);
  }
  for (let i = 0; i < SEG; i += 1) {
    const [l0, r0] = edges[i]!;
    const [l1, r1] = edges[i + 1]!;
    tri(l0, r0, r1);
    tri(l0, r1, l1);
    const s = (i + 0.5) / SEG;
    const lobe = wMax * (1 - 0.62 * s);
    const mid = node(s);
    for (const sign of [1, -1]) {
      const base = sign > 0 ? l0 : r0;
      const end = sign > 0 ? l1 : r1;
      // The shoulder: the leaflet's widest point, out 60 % and back over the previous leaflet; the tip forward of the segment.
      const shoulder = mid.clone().addScaledVector(side, sign * lobe * 0.62).addScaledVector(dir, -seg * 0.35);
      shoulder.y -= lobe * 0.12;
      const tip = mid.clone().addScaledVector(side, sign * lobe).addScaledVector(dir, seg * 0.7);
      tip.y -= lobe * 0.32;
      const sh = put(shoulder);
      const tp = put(tip);
      tri(base, sh, tp);
      tri(base, tp, end);
    }
  }
  return meshOf(pos, idx);
}

/** Fern: `t` 0–1 picks the height (0.4–0.9), `aspect` = width / height at yaw 0. */
export function fern(r: Rng, t: number, aspect: number, lod = 0): THREE.BufferGeometry {
  const h = lerp(0.4, 0.9, t);
  // The plain copy (light quality, the margin woods): four fronds instead of six; Lod 2 (only its shadow, instances.ts): one.
  const n = lod >= 2 ? 1 : lod ? 4 : 6;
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
