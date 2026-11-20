// Lily pads of the code-built geometry (docs/agent-loop/forest-3d/design.md §B U3 PHẢI THẤY 1): the kit's 3D pad (a notched, domed
// disc, geo/kit/small.ts) floating on the water where the card dressing put its painted pads (details.ts `buildLilies`: deep water,
// in patches), turned and sized by the seed, a few with a small flower of the kit on them. The water surface (water.ts) lies at
// −0.12; a pad floats just above it.
import type * as THREE from 'three';
import { weightsAt, type Grid } from '../field';
import { hash2, noise2 } from '../noise';
import { geoBatch, type GeoItem } from './instances';
import type { WindUniforms } from './wind';

/** Height of a pad's underside (just over the water surface at −0.12). */
const PAD_Y = -0.105;

/** The pads (and their flowers) of an area, as items of the kit. */
export function lilyItems(g: Grid): GeoItem[] {
  const out: GeoItem[] = [];
  for (let z = 0.25; z < g.rows; z += 0.55)
    for (let x = 0.25; x < g.cols; x += 0.55) {
      const jx = x + (hash2(Math.round(x * 9), Math.round(z * 9), 1) - 0.5) * 0.4;
      const jz = z + (hash2(Math.round(x * 9), Math.round(z * 9), 2) - 0.5) * 0.4;
      const h = (k: number) => hash2(Math.round(jx * 7), Math.round(jz * 7), k);
      if (weightsAt(g, jx, jz)[2] < 0.93 || noise2(jx * 0.35, jz * 0.35, 41) < 0.58 || h(3) < 0.35) continue;
      const seed = Math.floor(h(5) * 2 ** 31);
      // Pads 0.25–0.35 at size 1: 0.9–1.3 here, so the bigger ones read as the round leaves of the picture.
      const size = 0.9 + h(4) * 0.4;
      out.push({ kind: 'lily', v: Math.floor(h(7) * 4), x: jx, y: PAD_Y, z: jz, seed, size });
      if (h(6) < 0.18) out.push({ kind: 'flower', v: Math.floor(h(8) * 3), x: jx + 0.04, y: PAD_Y + 0.02, z: jz, seed: seed + 1, size: 0.55 });
    }
  return out;
}

/** The lily pads of an area, instanced (no ink shell: a pad is a thin leaf). */
export function buildGeoLilies(g: Grid, u: WindUniforms, light: boolean): THREE.Group {
  const group = geoBatch(lilyItems(g), u, light);
  group.name = 'geo-lilies';
  return group;
}
