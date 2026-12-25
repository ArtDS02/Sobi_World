// The woods and the open ground in code-built geometry (docs/agent-loop/forest-3d/design.md §A, §B U3): what dressTrees, the
// mushrooms and the grass / flowers / reeds of dressThings draw as cards, here as the object kit (toon + ink, real shadows, wind).
// The blocker plan's feet are the only places a blocking object stands (blockers.ts, with the geometry's ferns, logs and mushroom
// stumps); placeRules.ts picks each one's kind and size under the height limits of an ordinary path. Every object's foot sits on
// the lowest ground of its foot ring, sunk 0.05, so no root or stone floats over a slope and no light seam shows under it. Nothing
// here is see-through: no see-through circle, the party's ghost (cards.ts `xrayMaterial`) is what shows it behind an object.
import type * as THREE from 'three';
import type { AreaMap } from '../../../logic/config/content';
import { marginTrees, placeFeet, type BlockerPlan, type Foot } from '../blockers';
import type { SceneContract } from '../contracts';
import { heightAt, type Grid } from '../field';
import { geoBatch, type GeoItem } from './instances';
import type { Lod } from './kit/tree';
import { VARIANTS } from './kit/variants';
import { aoOf, contactDiscs, underOf } from './overlap';
import { placeFeetGeo, scatterOpen, type GeoPlace } from './placeRules';
import type { WindUniforms } from './wind';

/** How far a foot is sunk under the lowest ground of its ring. */
export const SINK = 0.05;

export interface GeoDressing {
  group: THREE.Group;
  /** The feet the woods stand on (the debug grid's dots). */
  feet: Foot[];
  /** What was placed, with the rules' verdicts (the lab's measurements). */
  placed: GeoPlace[];
}

/** The ground under a foot: the lowest of its centre and four points of its ring, sunk SINK. */
export function footY(g: Grid, x: number, z: number, r: number): number {
  const ring = Math.max(0.12, r);
  return Math.min(heightAt(g, x, z), heightAt(g, x + ring, z), heightAt(g, x - ring, z), heightAt(g, x, z + ring), heightAt(g, x, z - ring)) - SINK;
}

/** The feet of an area's woods for the geometry (the margin woods included). */
export function geoFeet(plan: BlockerPlan, area: AreaMap, c: SceneContract): Foot[] {
  const opts = { mix: c.geoTrees ?? c.trees, corrupt: c.corrupt, geo: true };
  return [...placeFeet(plan, opts), ...marginTrees(area, opts)];
}

/** Everything placed on an area: the woods under their limits and the open ground's decoration. */
export function geoPlaces(plan: BlockerPlan, area: AreaMap, g: Grid, c: SceneContract, density = 1): { feet: Foot[]; placed: GeoPlace[] } {
  const feet = geoFeet(plan, area, c);
  const woods = placeFeetGeo(feet, plan, { keepLow: c.keepLow, landmark: c.geoLandmark, grove: c.geoGrove });
  return { feet, placed: [...woods, ...scatterOpen(g, woods, density)] };
}

/** How far outside the area a margin tree still gets its ink (the woods' wall seen from the area). */
export const MARGIN_INK = 1;

/**
 * How a tree is drawn: the full crown with ink (the area's woods along paths and clearings), the plain crown (kit/variants.ts
 * `LOD_KINDS`) with ink (the margin woods' first row), or the plain crown alone (inside the packed wood, the margin farther out).
 * `light` quality: every deep-wood tree takes the plainest crown with ink, every fern its four-frond copy (the cheap path's
 * budget, design §C.7, pilot v2: ≤ 270k triangles). The far margin takes the plainest crown (Lod 2).
 */
export function drawOf(p: GeoPlace, g: Grid, light = false): { lod: Lod; bare: boolean } {
  // Inside the packed wood (no ink, the sides hidden): the plainest crown (U3c v2 Chỉ đạo 1: inner ≤ Lod 1's 320).
  if (p.inner) return { lod: 2, bare: true };
  if (p.tile !== -1) {
    if (light && (p.deep || p.kind === 'fern')) return { lod: p.kind === 'fern' ? 1 : 2, bare: false };
    // The full (toothed) crown only by the walkable ground, where the camera is nearest; the deep wood's edge farther in takes the
    // plain crown with its ink (U3c v2 Chỉ đạo 1: the frame's triangle budget).
    const plain = (p.kind === 'oak' || p.kind === 'canopy') && !p.landmark && !nearWalk(g, p.x, p.z);
    return { lod: plain ? 1 : 0, bare: false };
  }
  const far = p.x < -MARGIN_INK || p.z < -MARGIN_INK || p.x > g.cols + MARGIN_INK || p.z > g.rows + MARGIN_INK;
  return far ? { lod: 2, bare: true } : { lod: 1, bare: !!light };
}

/** How near (tiles, Chebyshev) a tree's foot must be to walkable ground to take the full crown. */
export const NEAR_TILES = 2;

/** Whether any walkable tile of the area lies within NEAR_TILES of (x, z). */
export function nearWalk(g: Grid, x: number, z: number): boolean {
  const tx = Math.floor(x);
  const tz = Math.floor(z);
  for (let dz = -NEAR_TILES; dz <= NEAR_TILES; dz += 1)
    for (let dx = -NEAR_TILES; dx <= NEAR_TILES; dx += 1) {
      const cx = tx + dx;
      const cz = tz + dz;
      if (cx >= 0 && cz >= 0 && cx < g.cols && cz < g.rows && !g.blocked[cz * g.cols + cx]) return true;
    }
  return false;
}

/** The kit items of the placed objects (a variant by the seed, the foot on the ground). */
export function itemsOf(placed: readonly GeoPlace[], g: Grid, light = false): GeoItem[] {
  // Decoration (grass, flowers, mushrooms) in two variants: hundreds of tiny copies, half the draw calls.
  return placed.map((p) => ({ kind: p.kind, v: p.seed % (p.r === 0 ? 2 : VARIANTS), x: p.x, y: footY(g, p.x, p.z, p.r), z: p.z, seed: p.seed, size: p.size, yaw: p.yaw, still: p.still, ...drawOf(p, g, light) }));
}

/** The woods and open-ground decoration of an area in the object kit (`light`: the light quality's density and shadows), with the
 *  overlap shading of design4 §A3: each copy's contact shade by its neighbours (O2) and a contact disc under each (O1). */
export function dressGeo(plan: BlockerPlan, area: AreaMap, g: Grid, u: WindUniforms, c: SceneContract, light: boolean): GeoDressing {
  const { feet, placed } = geoPlaces(plan, area, g, c, light ? 0.4 : 0.7);
  const items = itemsOf(placed, g, light);
  const ao = aoOf(items);
  const under = underOf(items);
  items.forEach((it, i) => {
    it.ao = ao[i];
    it.under = under[i];
  });
  const group = geoBatch(items, u, light);
  group.add(contactDiscs(items, (x, z) => heightAt(g, x, z)));
  group.name = 'geo-woods';
  return { group, feet, placed };
}
