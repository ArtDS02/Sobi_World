// Screen numbers of the kit's trees without a browser (design3-trees.md §B U3c PHẢI THẤY 7): each kind's variants projected by an
// orthographic camera at the game's pitch, sizes in tiles (= px / 64 at 64 px per tile): crown width and height, crown height /
// width, trunk shown under the crown, trunk / crown width, flared foot / trunk width, overall width / height; plus triangles by Lod
// and the side silhouette's width / height at yaw 0 (the kit's band). Tooling only.
// Usage: npx tsx scripts/maps/treeProbe.ts [--kinds oak,grove,canopy,pine,bush]
import * as THREE from 'three';
import { PITCH } from '../../src/areas/adventure/scene/diorama/followCam';
import { trianglesOf } from '../../src/areas/adventure/scene/diorama/geo/kit/shape';
import { LOD_KINDS, SPEC, VARIANTS, kindGeo, type Kind } from '../../src/areas/adventure/scene/diorama/geo/kit/variants';

const arg = (name: string, fallback: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1]! : fallback;
};
const kinds = arg('kinds', 'oak,grove,canopy,pine,bush').split(',') as Kind[];
const cp = Math.cos(PITCH);
const sp = Math.sin(PITCH);

export function screenNumbers(g: THREE.BufferGeometry) {
  const pos = g.getAttribute('position');
  const lump = g.getAttribute('lump');
  let cx0 = Infinity, cx1 = -Infinity, cy0 = Infinity, cy1 = -Infinity;
  let ax0 = Infinity, ax1 = -Infinity, ay0 = Infinity, ay1 = -Infinity;
  let tLow = Infinity;
  let foot0 = Infinity, foot1 = -Infinity, mid0 = Infinity, mid1 = -Infinity;
  let sx0 = Infinity, sx1 = -Infinity, sy1 = -Infinity;
  let trunkTop = 0;
  for (let i = 0; i < pos.count; i += 1) if (lump.getX(i) === 0) trunkTop = Math.max(trunkTop, pos.getY(i));
  for (let i = 0; i < pos.count; i += 1) {
    const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
    const sy = y * cp - z * sp;
    ax0 = Math.min(ax0, x); ax1 = Math.max(ax1, x); ay0 = Math.min(ay0, sy); ay1 = Math.max(ay1, sy);
    sx0 = Math.min(sx0, x); sx1 = Math.max(sx1, x); sy1 = Math.max(sy1, y);
    if (lump.getX(i) > 0) {
      cx0 = Math.min(cx0, x); cx1 = Math.max(cx1, x); cy0 = Math.min(cy0, sy); cy1 = Math.max(cy1, sy);
    } else {
      tLow = Math.min(tLow, sy);
      if (y < 1e-4) { foot0 = Math.min(foot0, x); foot1 = Math.max(foot1, x); }
      if (Math.abs(y - trunkTop * 0.6) < trunkTop * 0.2) { mid0 = Math.min(mid0, x); mid1 = Math.max(mid1, x); }
    }
  }
  // Crown's lowest screen point over the trunk's column.
  const half = (mid1 - mid0) / 2;
  let colLow = Infinity;
  for (let i = 0; i < pos.count; i += 1) if (lump.getX(i) > 0 && Math.abs(pos.getX(i)) < Math.max(half, 0.1)) colLow = Math.min(colLow, pos.getY(i) * cp - pos.getZ(i) * sp);
  const cw = cx1 - cx0, chh = cy1 - cy0;
  return {
    crownW: +cw.toFixed(2), crownH: +chh.toFixed(2), crownHW: +(chh / cw).toFixed(3),
    trunkShown: +Math.max(0, colLow - tLow).toFixed(2), trunkCrown: +((mid1 - mid0) / cw).toFixed(3), footTrunk: +((foot1 - foot0) / Math.max(1e-6, mid1 - mid0)).toFixed(2),
    W: +(ax1 - ax0).toFixed(2), H: +(ay1 - ay0).toFixed(2), WH: +((ax1 - ax0) / (ay1 - ay0)).toFixed(3), sideWH: +((sx1 - sx0) / sy1).toFixed(3), worldH: +sy1.toFixed(2),
  };
}

for (const k of kinds) {
  for (let v = 0; v < VARIANTS; v += 1) {
    const g = kindGeo(k, v);
    const lods = LOD_KINDS.includes(k) ? [0, 1, 2].map((l) => trianglesOf(kindGeo(k, v, l as 0 | 1 | 2))) : [trianglesOf(g)];
    console.log(k, v, `band ${SPEC[k].aspect.join('-')} h ${SPEC[k].height.join('-')}`, `tris ${lods.join('/')}`, JSON.stringify(screenNumbers(g)));
  }
}
