// The placement rules of the code-built geometry (docs/agent-loop/forest-3d/design.md §A "Đường thường (F)", §D): on all six Forest
// maps every object keeps under the height limit of its tile (by the rows to the nearest walkable tile to the north: 0.7 / 1.9 /
// 3.2), no crown reaches more than 1.2 tiles from its foot where walkable ground is nearer (2.0 in the deep wood, design3-trees.md), the decoration on open ground stays
// ≤ 0.3 tall, the trees near a path stand apart while the deep wood is one packed mass of crowns (frame A of the Forest's Edge: its
// trunks, no fir, the landmark's big canopies; its crown cover is measured by scripts/maps/geoCoverage.ts), and the rules' table of heights and reaches covers
// the kit's real geometry, its plain (lod) copies too.
import { describe, expect, it } from 'vitest';
import { MAPS } from '../../src/areas/adventure/logic/config/content';
import { blockerPlan } from '../../src/areas/adventure/scene/diorama/blockers';
import { CONTRACTS, CONTRACT_IDS } from '../../src/areas/adventure/scene/diorama/contracts';
import { gridOf } from '../../src/areas/adventure/scene/diorama/field';
import { geoPlaces } from '../../src/areas/adventure/scene/diorama/geo/dressGeo';
import { KINDS, LOD_KINDS, VARIANTS, kindGeo } from '../../src/areas/adventure/scene/diorama/geo/kit/variants';
import { CEILING, DECOR_TOP, DEEP_REACH, LANDMARK_OVERHANG, LEAN, REACH, SHAPE, SPACING, ceilingAt, clearanceAt, openOf, type GeoKind } from '../../src/areas/adventure/scene/diorama/geo/placeRules';

const TREES: readonly GeoKind[] = ['oak', 'pine', 'canopy', 'grove'];
const EPS = 1e-9;

describe('geo placement: the rules', () => {
  // A 5 × 6 plan: walkable on row 0 only (x 1..3), wood below.
  const cols = 5;
  const rows = 6;
  const kind = Array.from({ length: cols * rows }, (_, i) => (i < cols && i % cols >= 1 && i % cols <= 3 ? null : ('tree' as const)));
  const open = openOf({ cols, rows, kind });

  it('limits the height by the rows to the nearest walkable tile to the north', () => {
    expect(ceilingAt(open, 2, 1)).toBe(CEILING[1]);
    expect(ceilingAt(open, 2, 2)).toBe(CEILING[2]);
    expect(ceilingAt(open, 4, 3)).toBe(CEILING[3]);
    expect(ceilingAt(open, 2, 4)).toBe(Infinity);
    // Columns x−1 … x+1 only.
    expect(ceilingAt((x, y) => x === 0 && y === 0, 3, 1)).toBe(Infinity);
    expect([CEILING[1], CEILING[2], CEILING[3]]).toEqual([0.7, 1.9, 3.2]);
  });

  it('measures the clearance to the nearest walkable tile', () => {
    expect(clearanceAt(open, 2.5, 1.5)).toBeCloseTo(0.5);
    expect(clearanceAt(open, 2.5, 4.5)).toBeCloseTo(3.5);
  });

  it('covers the real geometry of every kind with its table of top and reach', () => {
    for (const k of KINDS) {
      if (k === 'lily' || k === 'chest') continue;
      const s = SHAPE[k as GeoKind];
      expect(s, k).toBeDefined();
      for (let v = 0; v < VARIANTS; v += 1)
        for (const lod of LOD_KINDS.includes(k) ? ([0, 1, 2] as const) : ([0] as const)) {
          const p = kindGeo(k, v, lod).getAttribute('position');
          for (let i = 0; i < p.count; i += 1) {
            expect(p.getY(i), `${k} ${v} lod ${lod} top`).toBeLessThanOrEqual(s.top + EPS);
            expect(Math.hypot(p.getX(i), p.getZ(i)), `${k} ${v} lod ${lod} reach`).toBeLessThanOrEqual(s.reach + EPS);
          }
        }
    }
    expect(LEAN).toBeGreaterThanOrEqual(Math.sin((4 * Math.PI) / 180));
  });
});

describe.each(CONTRACT_IDS)('geo placement on %s', (id) => {
  const map = MAPS[id]!;
  const c = CONTRACTS[id]!;
  const closed = map.exits.filter((e) => !!e.lock).map((e) => ({ x: e.x, y: e.y, w: e.w, h: e.h }));
  const g = gridOf(map, new Set(), closed);
  const plan = blockerPlan(map, new Set(), closed, g);
  const open = openOf(plan);
  const { placed } = geoPlaces(plan, map, g, c);
  const woods = placed.filter((p) => p.r > 0);

  it('keeps every object under the height limit of its tile', () => {
    for (const p of woods) {
      const limit = ceilingAt(open, Math.floor(p.x), Math.floor(p.z));
      expect(p.top, `${p.kind} at ${p.x.toFixed(2)},${p.z.toFixed(2)} (limit ${limit})`).toBeLessThanOrEqual(limit + EPS);
    }
  });

  it('reaches no more than 1.2 tiles from the foot where walkable ground is nearer, 2.0 in the deep wood (a landmark canopy: LANDMARK_OVERHANG past it)', () => {
    for (const p of woods) {
      const near = ceilingAt(open, Math.floor(p.x), Math.floor(p.z)) === Infinity ? DEEP_REACH : REACH;
      const max = Math.max(near, clearanceAt(open, p.x, p.z)) + (p.landmark ? LANDMARK_OVERHANG : 0);
      expect(p.reach, `${p.kind} at ${p.x.toFixed(2)},${p.z.toFixed(2)}`).toBeLessThanOrEqual(max + EPS);
    }
  });

  it('keeps the decoration of open ground low', () => {
    for (const p of placed.filter((q) => q.r === 0)) expect(p.top, `${p.kind} at ${p.x.toFixed(2)},${p.z.toFixed(2)}`).toBeLessThanOrEqual(DECOR_TOP + EPS);
  });

  it('stands the trees near a path apart from every other tree', () => {
    const trees = woods.filter((p) => TREES.includes(p.kind));
    for (let i = 0; i < trees.length; i += 1)
      for (let j = i + 1; j < trees.length; j += 1) {
        const [a, b] = [trees[i]!, trees[j]!];
        if (a.deep && b.deep) continue;
        expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThanOrEqual(SPACING * (a.reach + b.reach) - EPS);
      }
  });

  it('makes every foot of the deep wood (no height limit, not a stone, not kept low) a tree', () => {
    for (const p of woods.filter((q) => q.deep && !q.thinned)) expect(TREES, `${p.kind} at ${p.x.toFixed(2)},${p.z.toFixed(2)}`).toContain(p.kind);
    for (const p of woods.filter((q) => q.deep)) expect(ceilingAt(open, Math.floor(p.x), Math.floor(p.z))).toBe(Infinity);
  });

  it('places the same objects from the same plan', () => {
    const again = geoPlaces(plan, map, g, c).placed;
    expect(again).toEqual(placed);
  });
});

describe('geo placement on map_forest_edge', () => {
  it('swaps some tall kinds for lower ones under the limits, and keeps trees in the deep wood', () => {
    const map = MAPS.map_forest_edge!;
    const g = gridOf(map, new Set(), []);
    const plan = blockerPlan(map, new Set(), [], g);
    const { placed } = geoPlaces(plan, map, g, CONTRACTS.map_forest_edge!);
    expect(placed.filter((p) => p.demoted).length).toBeGreaterThan(0);
    expect(placed.filter((p) => TREES.includes(p.kind) && p.tile >= 0).length).toBeGreaterThan(20);
  });

  // Frame A (x34..58, y17..31), the pilot's picture: a packed wood of round crowns.
  const map = MAPS.map_forest_edge!;
  const g = gridOf(map, new Set(), []);
  const plan = blockerPlan(map, new Set(), [], g);
  const { placed } = geoPlaces(plan, map, g, CONTRACTS.map_forest_edge!);
  const open = openOf(plan);
  const inA = (x: number, z: number) => x >= 34 && x < 59 && z >= 17 && z < 32;
  const treesA = placed.filter((p) => TREES.includes(p.kind) && inA(p.x, p.z));

  it('stands at least 35 trunks in frame A, none a fir (the picture has none)', () => {
    // Pilot v2: the landmark's grove (x41..49, y22..36) is undergrowth round its four trees, as the picture's open grass is.
    expect(treesA.length).toBeGreaterThanOrEqual(35);
    expect(placed.filter((p) => p.kind === 'pine' && inA(p.x, p.z))).toEqual([]);
  });

  it('stands the landmark: four grove trees round x42..48, y24..32, alone in their grove, on blocked tiles', () => {
    const big = placed.filter((p) => p.landmark);
    expect(big.length).toBe(4);
    const grove = CONTRACTS.map_forest_edge!.geoGrove!;
    const inGrove = (p: { x: number; z: number }) => p.x >= grove.x && p.x < grove.x + grove.w && p.z >= grove.y && p.z < grove.y + grove.h;
    for (const p of big) {
      expect(p.kind).toBe('grove');
      expect(p.still).toBe(true);
      expect(p.x >= 42 && p.x < 48.5 && p.z >= 24 && p.z < 33, `${p.x},${p.z}`).toBe(true);
      expect(inGrove(p)).toBe(true);
      expect(open(Math.floor(p.x), Math.floor(p.z))).toBe(false);
    }
    // Pilot v2 1: four trees of their own, no other tree among them (their crowns keep a light gap, measured in the lab).
    expect(placed.filter((p) => TREES.includes(p.kind) && !p.landmark && inGrove(p))).toEqual([]);
    for (let i = 0; i < big.length; i += 1) for (let j = i + 1; j < big.length; j += 1) expect(Math.hypot(big[i]!.x - big[j]!.x, big[i]!.z - big[j]!.z)).toBeGreaterThan(2.8);
  });
});
