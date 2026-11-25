// The leaf-cell crowns (docs/agent-loop/forest-3d/design4.md §A2, unit C1b): kit/cells.ts is deterministic (F1 ≤ F2, a stable cell
// id), the shader's copy (CELLS_GLSL) carries the same hash constants, the rim's bumps sit on the cells' feature points, a full
// crown's mesh spans a cluster with ≥ 4 vertices, the clusters a crown shows from the game's camera fall in the design's range, and
// every crown vertex carries its cell point while a trunk carries none.
import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { describe, expect, it } from 'vitest';
import { PITCH } from '../../src/areas/adventure/scene/diorama/followCam';
import { CELLS_GLSL, CELL_OFFSET, HASH, JITTER, cellHash, cellsAt, featureOf } from '../../src/areas/adventure/scene/diorama/geo/kit/cells';
import { crownMesh, crownTones, seededLobes } from '../../src/areas/adventure/scene/diorama/geo/kit/crown';
import { rngOf } from '../../src/areas/adventure/scene/diorama/geo/kit/shape';
import { VARIANTS, kindGeo, type Kind } from '../../src/areas/adventure/scene/diorama/geo/kit/variants';

const LEAFY: readonly Kind[] = ['oak', 'grove', 'canopy', 'bush', 'bushL', 'sapling'];

describe('geo leaf cells: the Worley field', () => {
  it('is deterministic, F1 ≤ F2, the id is the nearest feature point’s cell', () => {
    for (let k = 0; k < 400; k += 1) {
      const p = [Math.sin(k * 1.7) * 9.3, Math.cos(k * 0.9) * 7.1, k * 0.137 - 20] as const;
      const a = cellsAt(p[0], p[1], p[2], 0);
      const b = cellsAt(p[0], p[1], p[2], 0);
      expect(b).toEqual(a);
      expect(a.f1).toBeLessThanOrEqual(a.f2);
      const c = a.centre.map((x) => Math.floor(x)) as [number, number, number];
      expect(cellHash(c[0], c[1], c[2], 0)).toBe(a.id);
      expect(featureOf(c[0], c[1], c[2], 0)).toEqual(a.centre);
      // A feature point stays inside its cell (jitter 0.8 round the middle).
      for (let i = 0; i < 3; i += 1) expect(Math.abs(a.centre[i]! - c[i]! - 0.5)).toBeLessThanOrEqual(JITTER / 2 + 1e-9);
    }
  });

  it('the shader copy carries the same hash constants', () => {
    for (const v of Object.values(HASH)) expect(CELLS_GLSL, v.toString(16)).toContain(`0x${(v >>> 0).toString(16)}u`);
    expect(CELLS_GLSL).toContain(`ivec3( ${CELL_OFFSET} )`);
    expect(CELLS_GLSL).toContain(JITTER.toFixed(4));
    expect(CELLS_GLSL).toContain('for ( int k = 0; k < 8; k ++ )');
  });
});

/** The crown's vertices (lump 1) welded, with each one's neighbours. */
function crownOf(kind: Kind, v: number) {
  const g = kindGeo(kind, v);
  const lump = g.getAttribute('lump');
  const keep: number[] = [];
  const cells: number[] = [];
  const pos = g.getAttribute('position');
  const cp = g.getAttribute('cellP');
  for (let i = 0; i < pos.count; i += 1)
    if (lump.getX(i) > 0) {
      keep.push(pos.getX(i), pos.getY(i), pos.getZ(i));
      cells.push(cp.getX(i), cp.getY(i), cp.getZ(i), cp.getW(i));
    }
  const bare = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(keep, 3)).setAttribute('cellP', new THREE.Float32BufferAttribute(cells, 4));
  const w = mergeVertices(bare, 1e-4);
  const idx = w.index!;
  const n = w.getAttribute('position').count;
  const nb = Array.from({ length: n }, () => new Set<number>());
  for (let i = 0; i < idx.count; i += 3)
    for (let k = 0; k < 3; k += 1) {
      const a = idx.getX(i + k);
      nb[a]!.add(idx.getX(i + ((k + 1) % 3)));
      nb[a]!.add(idx.getX(i + ((k + 2) % 3)));
    }
  return { w, nb, pos: w.getAttribute('position'), cp: w.getAttribute('cellP') };
}

describe('geo leaf cells: the crowns', () => {
  it.each(LEAFY)('%s: every crown vertex carries its cell point, the rest none', (kind) => {
    const g = kindGeo(kind, 0);
    const lump = g.getAttribute('lump');
    const cp = g.getAttribute('cellP');
    for (let i = 0; i < cp.count; i += 1) expect(cp.getW(i)).toBe(lump.getX(i) > 0 ? 1 : 0);
  });

  it.each(LEAFY)('%s: a cluster spans ≥ 4 vertices of the full crown (mean edge ≤ 0.3 cell)', (kind) => {
    for (let v = 0; v < VARIANTS; v += 1) {
      const { nb, cp } = crownOf(kind, v);
      let sum = 0;
      let k = 0;
      nb.forEach((set, a) =>
        set.forEach((b) => {
          sum += Math.hypot(cp.getX(a) - cp.getX(b), cp.getY(a) - cp.getY(b), cp.getZ(a) - cp.getZ(b));
          k += 1;
        }),
      );
      expect(sum / k, `${kind} ${v}`).toBeLessThanOrEqual(0.3);
    }
  });

  it('the rim’s bumps sit on the cells: every swell top within 0.3 cell (along the surface) of a feature point', () => {
    for (let k = 1; k <= 6; k += 1) {
      const c = crownMesh(rngOf(k), { lod: 0, detail: 8, cell: 0.26, lobes: seededLobes(rngOf(k * 7), 3 + (k % 3), { top: k % 2 === 0 }), floor: -0.7, size: new THREE.Vector3(4, 4, 3.6), at: new THREE.Vector3(0, 1, 0), tones: crownTones() });
      const idx = c.geo.index!;
      const cp = c.geo.getAttribute('cellP');
      const nor = c.geo.getAttribute('normal');
      const nb = Array.from({ length: cp.count }, () => new Set<number>());
      for (let i = 0; i < idx.count; i += 3)
        for (let j = 0; j < 3; j += 1) {
          nb[idx.getX(i + j)]!.add(idx.getX(i + ((j + 1) % 3)));
          nb[idx.getX(i + j)]!.add(idx.getX(i + ((j + 2) % 3)));
        }
      let tops = 0;
      nb.forEach((set, i) => {
        if (c.swell[i]! <= 1.01 || ![...set].every((j) => c.swell[i]! >= c.swell[j]!)) return;
        tops += 1;
        // Along the surface: the offset to the feature point less its part along the normal (a point sits off the surface).
        const h = cellsAt(cp.getX(i), cp.getY(i), cp.getZ(i), 0);
        const d = new THREE.Vector3(h.centre[0] - cp.getX(i), h.centre[1] - cp.getY(i), h.centre[2] - cp.getZ(i));
        const n = new THREE.Vector3().fromBufferAttribute(nor, i);
        expect(d.addScaledVector(n, -d.dot(n)).length(), `seed ${k} vertex ${i}`).toBeLessThanOrEqual(0.3);
      });
      // The crown shows a rim of bumps, not a handful.
      expect(tops, `seed ${k}`).toBeGreaterThanOrEqual(15);
    }
  });

  it.each(['oak', 'grove', 'canopy', 'sapling'] as const)('%s: the trunk’s foot is 1.8–2.6 × its middle, on 12 sides (design4 §A2.6)', (kind) => {
    for (let v = 0; v < VARIANTS; v += 1) {
      const g = kindGeo(kind, v);
      const pos = g.getAttribute('position');
      const lump = g.getAttribute('lump');
      // The trunk's rings: x extent by height (its vertices share their ring's height).
      const rings = new Map<string, [number, number]>();
      for (let i = 0; i < pos.count; i += 1) {
        if (lump.getX(i) > 0) continue;
        const key = pos.getY(i).toFixed(4);
        const r = rings.get(key) ?? [Infinity, -Infinity];
        rings.set(key, [Math.min(r[0], pos.getX(i)), Math.max(r[1], pos.getX(i))]);
      }
      const ys = [...rings.keys()].map(Number).sort((a, b) => a - b);
      const width = (y: number) => ((r) => r[1] - r[0])(rings.get(y.toFixed(4))!);
      const foot = width(ys[0]!);
      // The middle: the bare trunk's rings above the flare (0.5 tiles), below the crown (the first long row).
      const mid = ys.filter((y) => y > 0.55 && y < 1.2).map(width);
      expect(mid.length, `${kind} ${v}`).toBeGreaterThan(0);
      const ratio = foot / mid[Math.floor(mid.length / 2)]!;
      expect(ratio, `${kind} ${v}`).toBeGreaterThanOrEqual(1.8);
      expect(ratio, `${kind} ${v}`).toBeLessThanOrEqual(2.6);
    }
  });

  it('shows the design’s cluster counts toward the game camera', () => {
    // design4 C1b check 1: oak, grove 12–22 · canopy 15–30 · sapling 6–12 · bush 4–8 · bushL 6–10 (cells facing the camera: the
    // sheet's measured count is kit_compare.py's; this keeps the build in the range's neighbourhood: 0.6 × … 2 ×, the geometric count also sees the cells at the crown's sides).
    const want: Partial<Record<Kind, [number, number]>> = { oak: [12, 22], grove: [12, 22], canopy: [15, 30], sapling: [6, 12], bush: [4, 8], bushL: [6, 10] };
    const view = new THREE.Vector3(0, Math.sin(PITCH), Math.cos(PITCH));
    for (const [kind, [lo, hi]] of Object.entries(want) as [Kind, [number, number]][]) {
      for (let v = 0; v < VARIANTS; v += 1) {
        const g = kindGeo(kind, v);
        const nor = g.getAttribute('normal');
        const cp = g.getAttribute('cellP');
        const seen = new Map<number, number>();
        for (let i = 0; i < cp.count; i += 1) {
          if (cp.getW(i) < 0.5) continue;
          if (nor.getX(i) * view.x + nor.getY(i) * view.y + nor.getZ(i) * view.z < 0.35) continue;
          const id = cellsAt(cp.getX(i), cp.getY(i), cp.getZ(i), 0).id;
          seen.set(id, (seen.get(id) ?? 0) + 1);
        }
        // A cell counts when it covers a few vertices (not a sliver at the edge).
        const n = [...seen.values()].filter((c) => c >= 6).length;
        expect(n, `${kind} ${v}`).toBeGreaterThanOrEqual(Math.floor(lo * 0.6));
        expect(n, `${kind} ${v}`).toBeLessThanOrEqual(Math.ceil(hi * 2));
      }
    }
  });
});
