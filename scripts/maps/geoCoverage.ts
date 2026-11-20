// How much of a frame's woods the code-built crowns cover, seen from straight above (docs/agent-loop/forest-3d STATE "Brief F U3a
// v2" item 1): the trunks standing in the frame, the share of its wooded tiles (blocked, not water, at least 2 rows from a walkable
// tile to the north) whose centre lies under a crown, and the box of the landmark's crowns as a share of the frame. Each crown is the
// convex hull of its lump vertices, placed as the game places it (geo/instances.ts `placement`). Writes a top-down picture.
// Usage: npx tsx scripts/maps/geoCoverage.ts [--map map_forest_edge] [--frame 34,17,25,15] [--mark 42,24,7,7] [--out <png>]
import { writeFileSync } from 'node:fs';
import * as THREE from 'three';
import { PNG } from 'pngjs';
import { MAPS } from '../../src/areas/adventure/logic/config/content';
import { blockerPlan } from '../../src/areas/adventure/scene/diorama/blockers';
import { CONTRACTS } from '../../src/areas/adventure/scene/diorama/contracts';
import { gridOf } from '../../src/areas/adventure/scene/diorama/field';
import { geoPlaces, itemsOf } from '../../src/areas/adventure/scene/diorama/geo/dressGeo';
import { placement } from '../../src/areas/adventure/scene/diorama/geo/instances';
import { kindGeo } from '../../src/areas/adventure/scene/diorama/geo/kit/variants';
import { ceilingAt, openOf } from '../../src/areas/adventure/scene/diorama/geo/placeRules';

const arg = (name: string, fallback: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1]! : fallback;
};
const mapId = arg('map', 'map_forest_edge');
const [fx, fy, fw, fh] = arg('frame', '34,17,25,15').split(',').map(Number) as [number, number, number, number];
const [mx, my, mw, mh] = arg('mark', '42,24,7,7').split(',').map(Number) as [number, number, number, number];
const out = arg('out', '');

const map = MAPS[mapId]!;
const closed = map.exits.filter((e) => !!e.lock).map((e) => ({ x: e.x, y: e.y, w: e.w, h: e.h }));
const g = gridOf(map, new Set(), closed);
const plan = blockerPlan(map, new Set(), closed, g);
const open = openOf(plan);
const { placed } = geoPlaces(plan, map, g, CONTRACTS[mapId]!);
const TREES = new Set(['oak', 'pine', 'canopy']);
const trees = placed.filter((p) => TREES.has(p.kind));
const items = itemsOf(trees, g);

type Pt = [number, number];
/** Convex hull (monotone chain). */
function hull(ps: Pt[]): Pt[] {
  const s = [...ps].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: Pt, a: Pt, b: Pt) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: Pt[] = [];
  for (const p of s) {
    while (lo.length >= 2 && cross(lo[lo.length - 2]!, lo[lo.length - 1]!, p) <= 0) lo.pop();
    lo.push(p);
  }
  const up: Pt[] = [];
  for (const p of [...s].reverse()) {
    while (up.length >= 2 && cross(up[up.length - 2]!, up[up.length - 1]!, p) <= 0) up.pop();
    up.push(p);
  }
  return [...lo.slice(0, -1), ...up.slice(0, -1)];
}
const inside = (h: Pt[], x: number, z: number) => h.every((a, i) => {
  const b = h[(i + 1) % h.length]!;
  return (b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0]) >= 0;
});

const m = new THREE.Matrix4();
const c = new THREE.Color();
const v = new THREE.Vector3();
const crowns = items.map((it) => {
  placement(it, m, c);
  const geo = kindGeo(it.kind, it.v);
  const pos = geo.getAttribute('position');
  const lump = geo.getAttribute('lump');
  const ps: Pt[] = [];
  for (let i = 0; i < pos.count; i += 3) {
    if (!lump || lump.getX(i) <= 0) continue;
    v.fromBufferAttribute(pos, i).applyMatrix4(m);
    ps.push([v.x, v.z]);
  }
  return hull(ps);
});
const covered = (x: number, z: number) => crowns.some((h) => h.length > 2 && inside(h, x, z));

const inFrame = (x: number, z: number) => x >= fx && x < fx + fw && z >= fy && z < fy + fh;
const trunks = trees.filter((p) => inFrame(p.x, p.z));
let wood = 0;
let under = 0;
const bare: Pt[] = [];
for (let y = fy; y < fy + fh; y += 1)
  for (let x = fx; x < fx + fw; x += 1) {
    const k = plan.kind[y * plan.cols + x];
    if (!k || k === 'water' || k === 'fall' || k === 'cliff') continue;
    if (ceilingAt(open, x, y) < 1) continue; // d = 1
    wood += 1;
    if (covered(x + 0.5, y + 0.5)) under += 1;
    else bare.push([x, y]);
  }
// The landmark: the crowns of the trees standing in the mark, their joint box clipped to the frame.
const markIdx = trees.map((p, i) => (p.x >= mx && p.x < mx + mw && p.z >= my && p.z < my + mh ? i : -1)).filter((i) => i >= 0);
let bx0 = Infinity, bz0 = Infinity, bx1 = -Infinity, bz1 = -Infinity;
for (const i of markIdx) for (const [x, z] of crowns[i]!) {
  bx0 = Math.min(bx0, x); bz0 = Math.min(bz0, z); bx1 = Math.max(bx1, x); bz1 = Math.max(bz1, z);
}
const clip = (a: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, a));
const markShare = markIdx.length ? ((clip(bx1, fx, fx + fw) - clip(bx0, fx, fx + fw)) * (clip(bz1, fy, fy + fh) - clip(bz0, fy, fy + fh))) / (fw * fh) : 0;
const kinds: Record<string, number> = {};
for (const p of placed) if (p.r > 0 && inFrame(p.x, p.z)) kinds[p.kind] = (kinds[p.kind] ?? 0) + 1;
const result = {
  map: mapId,
  frame: [fx, fy, fw, fh],
  trunks: trunks.length,
  inner: trunks.filter((p) => p.inner).length,
  woodTiles: wood,
  coveredTiles: under,
  coverage: +(under / Math.max(1, wood)).toFixed(3),
  bare: bare.map(([x, y]) => `${x},${y}`),
  mark: { rect: [mx, my, mw, mh], trees: markIdx.map((i) => `${trees[i]!.kind}@${trees[i]!.x.toFixed(1)},${trees[i]!.z.toFixed(1)}x${trees[i]!.size.toFixed(2)}`), frameShare: +markShare.toFixed(3) },
  kindsInFrame: kinds,
};
console.log(JSON.stringify(result, null, 1));

if (out) {
  const PX = 32;
  const png = new PNG({ width: fw * PX, height: fh * PX });
  const put = (px: number, py: number, rgb: [number, number, number], a = 1) => {
    if (px < 0 || py < 0 || px >= png.width || py >= png.height) return;
    const o = (py * png.width + px) * 4;
    for (let k = 0; k < 3; k += 1) png.data[o + k] = Math.round(png.data[o + k]! * (1 - a) + rgb[k]! * a);
    png.data[o + 3] = 255;
  };
  for (let py = 0; py < png.height; py += 1)
    for (let px = 0; px < png.width; px += 1) {
      const x = fx + (px + 0.5) / PX;
      const z = fy + (py + 0.5) / PX;
      const k = plan.kind[Math.floor(z) * plan.cols + Math.floor(x)];
      put(px, py, k === 'water' ? [120, 190, 200] : k ? [120, 100, 70] : [200, 214, 120]);
      if (covered(x, z)) put(px, py, [40, 100, 40], 0.75);
      if (px % PX === 0 || py % PX === 0) put(px, py, [255, 255, 255], 0.25);
    }
  for (const [x, y] of bare) for (let dy = -4; dy <= 4; dy += 1) for (let dx = -4; dx <= 4; dx += 1) put((x - fx + 0.5) * PX + dx, (y - fy + 0.5) * PX + dy, [230, 30, 30]);
  for (const p of trunks) for (let dy = -2; dy <= 2; dy += 1) for (let dx = -2; dx <= 2; dx += 1) put(Math.round((p.x - fx) * PX) + dx, Math.round((p.z - fy) * PX) + dy, p.kind === 'canopy' ? [250, 220, 60] : [90, 50, 20]);
  writeFileSync(out, PNG.sync.write(png));
}
