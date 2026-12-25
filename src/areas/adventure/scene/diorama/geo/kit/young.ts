// The young and low leaf masses of the object kit (docs/agent-loop/forest-3d/design5-lookdev.md §A2.2, the lookdev L5 picture):
// the bush's and the tall bush's stacked-puff crowns (kit/bush.ts) and the sapling — 4–6 separate clumps of puffs, each on its
// own branch from a slim flared trunk. Pure geometry; the same seed gives the same vertices.
import * as THREE from 'three';
import type { Lobe, Lod } from './crown';
import { between, finish, lerp, limb, part, type Part, type Rng } from './shape';
import { ROOTS, crownPart, flaredTrunk, lookBark, roots, seedOfCrown } from './tree';

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const E = (x: number, y: number, z: number, rx: number, ry: number, rz: number): Lobe => ({ c: V(x, y, z), r: V(rx, ry, rz) });

/** The bush's crown (kit/bush.ts, the lookdev L5 bushes): 1–2 low mound lobes × 13–15 puffs (at most 14), its shape by build. */
export function bushCrown(r: Rng, size: THREE.Vector3, style = 0, lod: Lod = 0): Part {
  // Builds: a round mound, two humps, a long low mound with a knob, lopsided (the variants differ in silhouette).
  const lobes = [
    [E(0, 0, 0, 1, 0.75, 0.8)],
    [E(-0.45, 0, 0, 0.6, 0.7, 0.7), E(0.45, 0.1, 0, 0.65, 0.85, 0.7)],
    [E(0, -0.1, 0, 1.25, 0.55, 0.75), E(0.25, 0.25, 0, 0.5, 0.4, 0.5)],
    [E(0.3, 0.1, 0, 0.75, 0.85, 0.8), E(-0.55, -0.15, 0, 0.5, 0.5, 0.6)],
  ][style]!;
  return crownPart(seedOfCrown(r), 'bush', { lod, lobes, size, at: V(0, 0, 0), out: 0, coreLow: true }).part;
}

/** The tall bush's crown (kit/bush.ts `bushL`, the lookdev L5 tall bushes): 2–3 stacked tiers × 4–5 puffs. */
export function tallBushCrown(r: Rng, size: THREE.Vector3, style = 0, lod: Lod = 0): Part {
  const tiers = [E(0, -0.45, 0, 1, 0.5, 0.8), E(between(r, -0.12, 0.12), 0.12, 0, 0.75, 0.45, 0.65)];
  tiers.push(E(style === 2 ? 0.45 : between(r, -0.1, 0.1), style === 2 ? 0.35 : 0.6, 0, 0.5, 0.38, 0.45));
  return crownPart(seedOfCrown(r), 'bushL', { lod, lobes: tiers, size, at: V(0, 0, 0), out: 0.4, coreLow: true }).part;
}

/**
 * Sapling (scene only: the "small" step of the size ladder; the lookdev L5 saplings): a young tree 2.2–3.0 tall on a slim flared
 * trunk showing 0.35–0.5 of the height, 4–6 separate clumps of 3–5 puffs up and round it, each clump on its own branch.
 */
export function sapling(r: Rng, t: number, aspect: number): THREE.BufferGeometry {
  const h = lerp(2.2, 3.0, t);
  const cw = aspect * h;
  const ch = h * between(r, 0.58, 0.64);
  const bottom = h - ch;
  const rTop = cw * 0.06;
  const n = 4 + Math.floor(r() * 3);
  const side = r() < 0.5 ? -1 : 1;
  // The top clump on the axis, the others alternating sides going down (unit crown space, −1 … 1).
  const lobes: Lobe[] = [E(between(r, -0.08, 0.08), 0.6, 0, between(r, 0.42, 0.5), between(r, 0.38, 0.44), 0.42)];
  for (let k = 1; k < n; k += 1) {
    const y = 0.3 - ((k - 1) / Math.max(1, n - 2)) * 1.0 + between(r, -0.08, 0.08);
    const x = (k % 2 ? side : -side) * between(r, 0.38, 0.52);
    const rad = between(r, 0.3, 0.38);
    lobes.push(E(x, y, between(r, -0.25, 0.25), rad, rad * 0.9, rad));
  }
  const seed = seedOfCrown(r);
  const { part: crown, crown: c } = crownPart(seed, 'sapling', { lod: 0, lobes, size: V(cw, ch, cw * between(r, 0.8, 0.9)), at: V(0, bottom, 0), out: 0.35, clumps: true });
  const top = c.lobes[0]!.c[1];
  const trunk = flaredTrunk(r, top, rTop, { bare: bottom, ...ROOTS });
  // Every clump on its own branch from the trunk (design5 §A3).
  const limbs = c.lobes.slice(1).map((l) => {
    const from = V(0, Math.max(bottom * 0.85, l.c[1] - Math.abs(l.c[0]) * 0.8), 0);
    return part(limb(from, V(...l.c).lerp(from, 0.25), rTop * 0.6, rTop * 0.3, 5), lookBark);
  });
  return finish([trunk, ...roots(r, rTop), ...limbs, crown], { foot: 0.8 });
}
