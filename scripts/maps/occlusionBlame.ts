// Which geo instance hides the leader on a tile (forest-3d C1b v2 item 1): rays from a 1.95-tall card at the tile's centre toward the
// camera (pitch PITCH, from the south) are tested against every nearby instance's real geometry (kit + `placement`, no wind); prints
// per tile the share of rays each instance blocks with its kind, variant, foot tile, top and crown reach. Geometry only (no lab).
// Usage: npx tsx scripts/maps/occlusionBlame.ts [--map map_forest_edge] (--tiles "41,25;42,22" | --frame x,y,w,h [--below 90])
import * as THREE from 'three';
import { MAPS } from '../../src/areas/adventure/logic/config/content';
import { blockerPlan } from '../../src/areas/adventure/scene/diorama/blockers';
import { CONTRACTS } from '../../src/areas/adventure/scene/diorama/contracts';
import { gridOf, heightAt } from '../../src/areas/adventure/scene/diorama/field';
import { PITCH } from '../../src/areas/adventure/scene/diorama/followCam';
import { geoPlaces, itemsOf } from '../../src/areas/adventure/scene/diorama/geo/dressGeo';
import { placement } from '../../src/areas/adventure/scene/diorama/geo/instances';
import { kindGeo } from '../../src/areas/adventure/scene/diorama/geo/kit/variants';
import { reachOf } from '../../src/areas/adventure/scene/diorama/geo/overlap';
import { openOf } from '../../src/areas/adventure/scene/diorama/geo/placeRules';

const arg = (name: string, fallback: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1]! : fallback;
};
const mapId = arg('map', 'map_forest_edge');
const map = MAPS[mapId]!;
const closed = map.exits.filter((e) => !!e.lock).map((e) => ({ x: e.x, y: e.y, w: e.w, h: e.h }));
const g = gridOf(map, new Set(), closed);
const plan = blockerPlan(map, new Set(), closed, g);
const frame = arg('frame', '');
const below = Number(arg('below', '101'));
const open = openOf(plan);
const tiles: [number, number][] = [];
if (frame) {
  const [fx, fy, fw, fh] = frame.split(',').map(Number) as [number, number, number, number];
  for (let ty = fy; ty < fy + fh; ty += 1) for (let tx = fx; tx < fx + fw; tx += 1) if (open(tx, ty)) tiles.push([tx, ty]);
} else tiles.push(...arg('tiles', '41,25;42,22').split(';').map((t) => t.split(',').map(Number) as [number, number]));
const items = itemsOf(geoPlaces(plan, map, g, CONTRACTS[mapId]!).placed, g);
const toCam = new THREE.Vector3(0, Math.sin(PITCH), Math.cos(PITCH));
const ray = new THREE.Raycaster();
const m = new THREE.Matrix4();
const c = new THREE.Color();
const mat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
for (const [tx, ty] of tiles) {
  const x = tx + 0.5;
  const z = ty + 0.5;
  const y = heightAt(g, x, z);
  const near = items.filter((it) => Math.abs(it.x - x) < 4 && it.z > z - 1 && it.z < z + 9);
  const meshes = near.map((it) => {
    placement(it, m, c);
    const mesh = new THREE.Mesh(kindGeo(it.kind, it.v, it.lod), mat);
    mesh.applyMatrix4(m);
    mesh.updateMatrixWorld(true);
    return mesh;
  });
  const hits = new Map<number, number>();
  let total = 0;
  let hidden = 0;
  // The card: 1.0 wide, 1.95 tall, facing the camera (its plane holds x and the camera's up).
  for (let i = 0; i < 9; i += 1)
    for (let j = 0; j < 20; j += 1) {
      const p = new THREE.Vector3(x - 0.45 + (i * 0.9) / 8, y, z).addScaledVector(new THREE.Vector3(0, 1, 0), (j + 0.5) * (1.95 / 20));
      total += 1;
      ray.set(p, toCam);
      const hit = ray.intersectObjects(meshes, false)[0];
      if (!hit) continue;
      hidden += 1;
      const k = (meshes as THREE.Object3D[]).indexOf(hit.object);
      hits.set(k, (hits.get(k) ?? 0) + 1);
    }
  if (100 * (1 - hidden / total) >= below) continue;
  console.log(`tile ${tx},${ty}: seen ${(100 * (1 - hidden / total)).toFixed(1)} %`);
  for (const [k, n] of [...hits].sort((a, b) => b[1] - a[1])) {
    const it = near[k]!;
    const r = reachOf(it.kind, it.v);
    const s = it.size ?? 1;
    console.log(`  ${it.kind} v${it.v} lod${it.lod ?? 0} foot ${it.x.toFixed(2)},${it.z.toFixed(2)} (tile ${Math.floor(it.x)},${Math.floor(it.z)}) size ${s.toFixed(2)} top ${(r.height * s).toFixed(2)} reach ${(r.crown * s).toFixed(2)} blocks ${((100 * n) / total).toFixed(1)} %`);
  }
}
