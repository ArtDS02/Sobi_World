// Lab measure (U3c v2 check 8): every tree crown's screen box in the current view — each crown's vertices (lump > 0), placed as the
// scene places them, projected by the view's own camera — so a shot's crowns can be told apart (the spread of their mean L*, the
// picture's trees each a little lighter or darker). Wind is not in it. Tooling only.
import * as THREE from 'three';
import type { AreaMap } from '../../../src/areas/adventure/logic/config/content';
import { blockerPlan } from '../../../src/areas/adventure/scene/diorama/blockers';
import { CONTRACTS } from '../../../src/areas/adventure/scene/diorama/contracts';
import type { DioramaView } from '../../../src/areas/adventure/scene/diorama/dioramaView';
import { gridOf } from '../../../src/areas/adventure/scene/diorama/field';
import { geoPlaces, itemsOf } from '../../../src/areas/adventure/scene/diorama/geo/dressGeo';
import { placement } from '../../../src/areas/adventure/scene/diorama/geo/instances';
import { kindGeo } from '../../../src/areas/adventure/scene/diorama/geo/kit/variants';

const TREES = new Set(['oak', 'canopy', 'grove', 'pine']);

/** The screen boxes (CSS px, [x0, y0, x1, y1]) of the trees' crowns whose box lies inside the `w` × `h` stage, with kind and depth. */
export function crownBoxes(view: DioramaView, map: AreaMap, closed: readonly { x: number; y: number; w: number; h: number }[], w: number, h: number) {
  const c = CONTRACTS[map.id];
  if (!c) return [];
  const g = gridOf(map, new Set(), closed, c.rise);
  const trees = geoPlaces(blockerPlan(map, new Set(), closed, g), map, g, c).placed.filter((p) => TREES.has(p.kind));
  const items = itemsOf(trees, g);
  const m = new THREE.Matrix4();
  const col = new THREE.Color();
  const v = new THREE.Vector3();
  const out: { kind: string; lod: number; z: number; box: number[] }[] = [];
  for (const it of items) {
    if (it.bare) continue;
    placement(it, m, col);
    const geo = kindGeo(it.kind, it.v, it.lod);
    const pos = geo.getAttribute('position');
    const lump = geo.getAttribute('lump');
    const b = [Infinity, Infinity, -Infinity, -Infinity];
    for (let i = 0; i < pos.count; i += 5) {
      if (lump.getX(i) <= 0) continue;
      v.fromBufferAttribute(pos, i).applyMatrix4(m);
      const px = { x: v.x * map.tile, y: v.z * map.tile };
      const s = view.screenOf(px, v.y - view.groundAt(px));
      b[0] = Math.min(b[0]!, s.x);
      b[1] = Math.min(b[1]!, s.y);
      b[2] = Math.max(b[2]!, s.x);
      b[3] = Math.max(b[3]!, s.y);
    }
    if (b[0]! >= 0 && b[1]! >= 0 && b[2]! <= w && b[3]! <= h) out.push({ kind: it.kind, lod: it.lod ?? 0, z: it.z, box: b.map(Math.round) });
  }
  return out;
}
