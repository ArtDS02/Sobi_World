// Lab measure (forest-3d pilot v2 1): the landmark's trees on screen — each crown's screen box from the real geometry (every
// vertex of its crown lumps, placed as the scene places it, projected by the view's own camera), the gap between every two crowns'
// boxes (px: the larger of the side and the up-down gap; negative = the boxes overlap), and the group's box as a share of the
// stage. Wind and the ink shell's width (≈ 3 px) are not in it. Tooling only.
import * as THREE from 'three';
import type { AreaMap } from '../../../src/areas/adventure/logic/config/content';
import { blockerPlan } from '../../../src/areas/adventure/scene/diorama/blockers';
import { CONTRACTS } from '../../../src/areas/adventure/scene/diorama/contracts';
import type { DioramaView } from '../../../src/areas/adventure/scene/diorama/dioramaView';
import { geoPlaces, itemsOf } from '../../../src/areas/adventure/scene/diorama/geo/dressGeo';
import { placement } from '../../../src/areas/adventure/scene/diorama/geo/instances';
import { kindGeo } from '../../../src/areas/adventure/scene/diorama/geo/kit/variants';
import { gridOf } from '../../../src/areas/adventure/scene/diorama/field';

type Box = [number, number, number, number];

/** The landmark crowns' screen boxes (CSS px), their pairwise gaps and the group's share of a `w` × `h` stage; null without one. */
export function landmarkBox(view: DioramaView, map: AreaMap, closed: readonly { x: number; y: number; w: number; h: number }[], w: number, h: number) {
  const c = CONTRACTS[map.id];
  if (!c?.geoLandmark) return null;
  const g = gridOf(map, new Set(), closed, c.rise);
  const big = geoPlaces(blockerPlan(map, new Set(), closed, g), map, g, c).placed.filter((p) => p.landmark);
  const items = itemsOf(big, g);
  const m = new THREE.Matrix4();
  const col = new THREE.Color();
  const v = new THREE.Vector3();
  const boxes: Box[] = items.map((it) => {
    placement(it, m, col);
    const geo = kindGeo(it.kind, it.v, it.lod);
    const pos = geo.getAttribute('position');
    const lump = geo.getAttribute('lump');
    const b: Box = [Infinity, Infinity, -Infinity, -Infinity];
    for (let i = 0; i < pos.count; i += 1) {
      if (lump.getX(i) <= 0) continue;
      v.fromBufferAttribute(pos, i).applyMatrix4(m);
      const px = { x: v.x * map.tile, y: v.z * map.tile };
      const s = view.screenOf(px, v.y - view.groundAt(px));
      b[0] = Math.min(b[0], s.x);
      b[1] = Math.min(b[1], s.y);
      b[2] = Math.max(b[2], s.x);
      b[3] = Math.max(b[3], s.y);
    }
    return b;
  });
  const gaps: { a: number; b: number; px: number }[] = [];
  for (let i = 0; i < boxes.length; i += 1)
    for (let j = i + 1; j < boxes.length; j += 1) {
      const [p, q] = [boxes[i]!, boxes[j]!];
      const side = Math.max(q[0] - p[2], p[0] - q[2]);
      const up = Math.max(q[1] - p[3], p[1] - q[3]);
      gaps.push({ a: i + 1, b: j + 1, px: Math.round(Math.max(side, up)) });
    }
  const all: Box = [Math.min(...boxes.map((b) => b[0])), Math.min(...boxes.map((b) => b[1])), Math.max(...boxes.map((b) => b[2])), Math.max(...boxes.map((b) => b[3]))];
  const cx0 = Math.max(0, all[0]);
  const cy0 = Math.max(0, all[1]);
  const cx1 = Math.min(w, all[2]);
  const cy1 = Math.min(h, all[3]);
  return {
    count: big.length,
    sizes: big.map((p) => +p.size.toFixed(2)),
    boxes: boxes.map((b) => b.map(Math.round)),
    gaps,
    minGap: Math.min(...gaps.map((x) => x.px)),
    box: all.map(Math.round),
    share: (Math.max(0, cx1 - cx0) * Math.max(0, cy1 - cy0)) / (w * h),
  };
}
