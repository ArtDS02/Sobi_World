// The object kit (docs/agent-loop/forest-3d/design.md §B U2, §D): every kind's variants keep the triangle budget, are the same for
// the same seed (vertex hash), stand at y = 0, carry no NaN, stay in their height range and silhouette band (width / height at
// yaw 0), the bands of two trees never overlap (design3-trees.md §A3: the low kinds are told apart by size), and the crowns keep
// their proportions (one-mass crowns: oak crown about as tall as wide, pine at least twice as tall as wide, the canopy at least
// 1.6 wide per tall).
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { trianglesOf } from '../../src/areas/adventure/scene/diorama/geo/kit/shape';
import { KINDS, SPEC, TREE_KINDS, VARIANTS, buildKind, kindGeo, seedOf } from '../../src/areas/adventure/scene/diorama/geo/kit/variants';

/** FNV-1a over the rounded vertex positions, normals and colours. */
function hashOf(g: THREE.BufferGeometry): number {
  let h = 0x811c9dc5;
  for (const k of ['position', 'normal', 'color']) {
    const a = g.getAttribute(k).array;
    for (let i = 0; i < a.length; i += 1) h = Math.imul(h ^ (Math.round(a[i]! * 1e5) | 0), 0x01000193);
  }
  return h >>> 0;
}

const boxOf = (g: THREE.BufferGeometry) => new THREE.Box3().setFromBufferAttribute(g.getAttribute('position') as THREE.BufferAttribute);

describe.each(KINDS)('geo kit: %s', (kind) => {
  const spec = SPEC[kind];
  const vs = Array.from({ length: VARIANTS }, (_, v) => v);

  it.each(vs)('variant %i keeps the budget, stands at y = 0, has no NaN', (v) => {
    const g = kindGeo(kind, v);
    expect(trianglesOf(g)).toBeLessThanOrEqual(spec.budget);
    const b = boxOf(g);
    expect(Math.abs(b.min.y)).toBeLessThan(1e-5);
    for (const k of ['position', 'normal', 'color']) for (const x of g.getAttribute(k).array) expect(Number.isFinite(x)).toBe(true);
  });

  it.each(vs)('variant %i is the same for the same seed and differs for another', (v) => {
    const a = hashOf(buildKind(kind, v));
    expect(hashOf(buildKind(kind, v))).toBe(a);
    expect(hashOf(buildKind(kind, v, seedOf(kind, v) + 1))).not.toBe(a);
  });

  it.each(vs)('variant %i keeps its height range and silhouette band', (v) => {
    const s = boxOf(kindGeo(kind, v)).getSize(new THREE.Vector3());
    if (kind !== 'chest') {
      expect(s.y).toBeGreaterThanOrEqual(spec.height[0] - 1e-3);
      expect(s.y).toBeLessThanOrEqual(spec.height[1] + 1e-3);
    }
    expect(s.x / s.y).toBeGreaterThanOrEqual(spec.aspect[0]);
    expect(s.x / s.y).toBeLessThanOrEqual(spec.aspect[1]);
  });
});

const lumpsOf = (g: THREE.BufferGeometry) => new Set(Array.from(g.getAttribute('lump').array).filter((x) => x > 0)).size;

describe('geo kit: proportions', () => {
  it('crowns are one mass (one crown mark), fern fronds are pinnate', () => {
    for (let v = 0; v < VARIANTS; v += 1) {
      for (const k of ['oak', 'canopy', 'grove', 'bush'] as const) expect(lumpsOf(kindGeo(k, v))).toBe(1);
      // 6 fronds × 7 segments × (2 midrib + 4 leaflet) triangles: 7 broad leaflets a side.
      expect(trianglesOf(kindGeo('fern', v))).toBe(6 * 7 * 6);
    }
  });

  it('no two trees share a silhouette band', () => {
    const bands = TREE_KINDS.map((k) => SPEC[k].aspect).sort((a, b) => a[0] - b[0]);
    for (let i = 1; i < bands.length; i += 1) expect(bands[i]![0]).toBeGreaterThan(bands[i - 1]![1]);
  });

  it('the crowns keep their proportions', () => {
    for (let v = 0; v < VARIANTS; v += 1) {
      const oak = boxOf(kindGeo('oak', v)).getSize(new THREE.Vector3());
      // The oak's dome reaches low: its width is 0.8–0.88 of its whole height (the short trunk shows below it).
      expect(oak.x / oak.y).toBeGreaterThanOrEqual(0.8);
      expect(oak.x / oak.y).toBeLessThanOrEqual(0.88);
      const pine = boxOf(kindGeo('pine', v)).getSize(new THREE.Vector3());
      expect(pine.y / pine.x).toBeGreaterThanOrEqual(2);
      const canopy = boxOf(kindGeo('canopy', v)).getSize(new THREE.Vector3());
      expect(canopy.x / canopy.y).toBeGreaterThanOrEqual(1.6);
      const bush = boxOf(kindGeo('bush', v)).getSize(new THREE.Vector3());
      expect(bush.x / bush.y).toBeGreaterThanOrEqual(1.8);
      const log = boxOf(kindGeo('log', v)).getSize(new THREE.Vector3());
      expect(log.x).toBeGreaterThanOrEqual(1.2 - 1e-3);
      expect(log.x).toBeLessThanOrEqual(1.8 + 1e-3);
    }
  });
});
