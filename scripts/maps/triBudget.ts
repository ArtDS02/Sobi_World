// Triangles of a frame's woods by kind × Lod, without a browser (U3c v2 Chỉ đạo 1): every placed object whose foot lies in the
// frame (grown by a margin, the crowns reaching in), drawn as the game draws it (geo/dressGeo.ts `drawOf`): body triangles, plus the
// ink shell's (the same welded geometry) when it has one, plus the shadow pass's when it casts one. A ledger of the main costs; the
// browser's own count (dioramaProfile.ts) is the measure that gates.
// Usage: npx tsx scripts/maps/triBudget.ts [--map map_forest_edge] [--frame 34,17,25,15] [--margin 4] [--light]
import { MAPS } from '../../src/areas/adventure/logic/config/content';
import { blockerPlan } from '../../src/areas/adventure/scene/diorama/blockers';
import { CONTRACTS } from '../../src/areas/adventure/scene/diorama/contracts';
import { gridOf } from '../../src/areas/adventure/scene/diorama/field';
import { geoPlaces, itemsOf } from '../../src/areas/adventure/scene/diorama/geo/dressGeo';
import { trianglesOf } from '../../src/areas/adventure/scene/diorama/geo/kit/shape';
import { SPEC, kindGeo } from '../../src/areas/adventure/scene/diorama/geo/kit/variants';

const arg = (name: string, fallback: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1]! : fallback;
};
const mapId = arg('map', 'map_forest_edge');
const [fx, fy, fw, fh] = arg('frame', '34,17,25,15').split(',').map(Number) as [number, number, number, number];
const margin = Number(arg('margin', '4'));
const light = process.argv.includes('--light');

const map = MAPS[mapId]!;
const closed = map.exits.filter((e) => !!e.lock).map((e) => ({ x: e.x, y: e.y, w: e.w, h: e.h }));
const g = gridOf(map, new Set(), closed);
const plan = blockerPlan(map, new Set(), closed, g);
const { placed } = geoPlaces(plan, map, g, CONTRACTS[mapId]!, light ? 0.4 : 0.7);
const items = itemsOf(placed, g, light).filter((it) => it.x >= fx - margin && it.x < fx + fw + margin && it.z >= fy - margin && it.z < fy + fh + margin);

const rows = new Map<string, { n: number; body: number; total: number }>();
let sum = 0;
for (const it of items) {
  const geo = kindGeo(it.kind, it.v, it.lod);
  const body = trianglesOf(geo);
  const shell = SPEC[it.kind].shell && !it.bare ? body : 0;
  const cast = SPEC[it.kind].bigShadow && !it.bare && !(light && it.lod);
  // An oak, canopy or bush casts its shadow by its next plainer copy (instances.ts shadowProxy).
  const lod = it.lod ?? 0;
  const shadow = !cast ? 0 : lod < 2 && ['oak', 'canopy', 'bush'].includes(it.kind) ? trianglesOf(kindGeo(it.kind, it.v, (lod + 1) as 1 | 2)) : body;
  const key = `${it.kind}|lod${it.lod ?? 0}${it.bare ? '|bare' : ''}`;
  const row = rows.get(key) ?? { n: 0, body, total: 0 };
  row.n += 1;
  row.total += body + shell + shadow;
  rows.set(key, row);
  sum += body + shell + shadow;
}
console.log(`map ${mapId} frame ${fx},${fy},${fw},${fh} margin ${margin} ${light ? 'light' : 'full'}: kind|lod  count  tris/body  total (body + shell + shadow)`);
for (const [k, r] of [...rows.entries()].sort((a, b) => b[1].total - a[1].total)) console.log(`${k.padEnd(20)} ${String(r.n).padStart(5)} ${String(r.body).padStart(6)} ${String(r.total).padStart(8)}`);
console.log(`sum ${sum}`);
