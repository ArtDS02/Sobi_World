// The landmark crowns' real wind sway, without a browser (U3c v2 Chỉ đạo 3): the vertex shader's offset (geo/wind.ts, the same
// formula in JS) at every crown vertex of the landmark trees, placed as the scene places them, between two moments `--dt` s apart
// (the shots' wind pair: 0.5 s asked, about 0.74 s taken), over many start times; the horizontal shift in world tiles and in px at
// `--ppt` px per tile (the frame at 1600 wide: about 45 px per tile at crown height, pan.json crowns 182 px / 4 tiles). Prints the
// p50 / p90 / max of the crown vertices' shift per start time and over all. Tooling only.
// Usage: npx tsx scripts/maps/windProbe.ts [--map map_forest_edge] [--dt 0.74] [--ppt 45.5] [--starts 24]
import * as THREE from 'three';
import { MAPS } from '../../src/areas/adventure/logic/config/content';
import { blockerPlan } from '../../src/areas/adventure/scene/diorama/blockers';
import { CONTRACTS } from '../../src/areas/adventure/scene/diorama/contracts';
import { gridOf } from '../../src/areas/adventure/scene/diorama/field';
import { geoPlaces, itemsOf } from '../../src/areas/adventure/scene/diorama/geo/dressGeo';
import { placement } from '../../src/areas/adventure/scene/diorama/geo/instances';
import { SPEC, heightOf, kindGeo } from '../../src/areas/adventure/scene/diorama/geo/kit/variants';

const arg = (name: string, fallback: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1]! : fallback;
};
const mapId = arg('map', 'map_forest_edge');
const dt = Number(arg('dt', '0.74'));
const ppt = Number(arg('ppt', '45.5'));
const starts = Number(arg('starts', '24'));
const STILL = 0.3;

/** geo/wind.ts windOffset, x only (z is a fifth of it and mostly along the view). */
function windX(t: number, at: THREE.Vector3, share: number, bend: number): number {
  const k = Math.max(0, share * share - STILL * STILL) / (1 - STILL * STILL);
  const front = t * 0.75 - at.x * 0.16 - at.z * 0.07;
  const s = (a: number, b: number, x: number) => ((u) => u * u * (3 - 2 * u))(Math.min(1, Math.max(0, (x - a) / (b - a))));
  const gust = s(0.25, 1, 0.5 + 0.5 * Math.sin(front)) * (0.65 + 0.35 * Math.sin(front * 0.37 + 1.3));
  const a = bend * k;
  return Math.sin(t * 2.1 + at.x * 0.7 + at.z * 1.3) * a * (0.55 + 0.8 * gust) + gust * a * 1.1 + Math.sin(t * 5.7 + at.x * 2.1 + at.z * 0.6) * a * (0.22 + 0.3 * gust);
}

const map = MAPS[mapId]!;
const closed = map.exits.filter((e) => !!e.lock).map((e) => ({ x: e.x, y: e.y, w: e.w, h: e.h }));
const g = gridOf(map, new Set(), closed);
const plan = blockerPlan(map, new Set(), closed, g);
const big = geoPlaces(plan, map, g, CONTRACTS[mapId]!).placed.filter((p) => p.landmark);
const items = itemsOf(big, g);
const m = new THREE.Matrix4();
const c = new THREE.Color();
const pct = (xs: number[], p: number) => [...xs].sort((a, b) => a - b)[Math.min(xs.length - 1, Math.round((p / 100) * (xs.length - 1)))] ?? 0;
const all: number[] = [];
console.log(`map ${mapId}: ${items.length} landmark trees, bend ${SPEC.grove.bend} tiles at the top (× size), dt ${dt} s, ${ppt} px / tile`);
for (let s = 0; s < starts; s += 1) {
  const t0 = s * 1.37;
  const shifts: number[] = [];
  for (const it of items) {
    placement(it, m, c);
    const geo = kindGeo(it.kind, it.v, it.lod);
    const h = heightOf(geo);
    const size = new THREE.Vector3().setFromMatrixScale(m).x;
    const at = new THREE.Vector3().setFromMatrixPosition(m);
    const pos = geo.getAttribute('position');
    const lump = geo.getAttribute('lump');
    for (let i = 0; i < pos.count; i += 7) {
      if (lump.getX(i) <= 0) continue;
      const share = Math.min(1, Math.max(0, pos.getY(i) / h));
      // The offset is in world tiles (the shader turns it back into the object's space, so the size does not scale it).
      shifts.push(Math.abs(windX(t0 + dt, at, share, SPEC.grove.bend) - windX(t0, at, share, SPEC.grove.bend)) * ppt);
    }
    void size;
  }
  all.push(...shifts);
  console.log(`t0 ${t0.toFixed(2)} s: p50 ${pct(shifts, 50).toFixed(2)} px · p90 ${pct(shifts, 90).toFixed(2)} px · max ${Math.max(...shifts).toFixed(2)} px`);
}
console.log(`all: p50 ${pct(all, 50).toFixed(2)} px · p90 ${pct(all, 90).toFixed(2)} px · max ${Math.max(...all).toFixed(2)} px; top of the crown (share 1) amplitude ${(SPEC.grove.bend * ppt).toFixed(2)} px × (0.55 … 2.6)`);
