// Lab measure (forest-3d STATE "Brief U3b" 3): how much of the frame the landmark's big canopies take — the screen bounding box of
// their crowns (each crown's box: its reach across, the kit's canopy depth share along the view, from the crown's underside to its
// top) projected by the view's own camera, as a share of the stage. Tooling only.
import type { AreaMap } from '../../../src/areas/adventure/logic/config/content';
import { blockerPlan } from '../../../src/areas/adventure/scene/diorama/blockers';
import { CONTRACTS } from '../../../src/areas/adventure/scene/diorama/contracts';
import type { DioramaView } from '../../../src/areas/adventure/scene/diorama/dioramaView';
import { geoPlaces } from '../../../src/areas/adventure/scene/diorama/geo/dressGeo';
import { gridOf } from '../../../src/areas/adventure/scene/diorama/field';

/** The canopy's crown: depth / width (kit/tree.ts 0.7–0.76) and its underside as a share of its top (the crown is the top half). */
const DEPTH = 0.76;
const UNDER = 0.5;

/** The landmark crowns' screen box (CSS px) and its share of a `w` × `h` stage; null without a landmark. */
export function landmarkBox(view: DioramaView, map: AreaMap, closed: readonly { x: number; y: number; w: number; h: number }[], w: number, h: number) {
  const c = CONTRACTS[map.id];
  if (!c?.geoLandmark) return null;
  const g = gridOf(map, new Set(), closed, c.rise);
  const big = geoPlaces(blockerPlan(map, new Set(), closed, g), map, g, c).placed.filter((p) => p.landmark);
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const p of big)
    for (const dx of [-1, 1])
      for (const dz of [-1, 1])
        for (const lift of [p.top * UNDER, p.top]) {
          const s = view.screenOf({ x: (p.x + dx * p.reach) * map.tile, y: (p.z + dz * p.reach * DEPTH) * map.tile }, lift);
          [x0, y0, x1, y1] = [Math.min(x0, s.x), Math.min(y0, s.y), Math.max(x1, s.x), Math.max(y1, s.y)];
        }
  const cx0 = Math.max(0, x0);
  const cy0 = Math.max(0, y0);
  const cx1 = Math.min(w, x1);
  const cy1 = Math.min(h, y1);
  return { count: big.length, sizes: big.map((p) => +p.size.toFixed(2)), box: [x0, y0, x1, y1].map(Math.round), share: Math.max(0, cx1 - cx0) * Math.max(0, cy1 - cy0) / (w * h) };
}
