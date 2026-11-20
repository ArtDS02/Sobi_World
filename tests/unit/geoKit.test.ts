// The object kit (docs/agent-loop/forest-3d/design.md §B U2, §D): every kind's variants keep the triangle budget, are the same for
// the same seed (vertex hash), stand at y = 0, carry no NaN, stay in their height range and silhouette band (width / height at
// yaw 0), the bands of two kinds never overlap, and the crowns keep their proportions (oak crown 1.1–1.3 wide per tall, pine at
// least twice as tall as wide, the canopy at least 1.6 wide per tall).
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { trianglesOf } from '../../src/areas/adventure/scene/diorama/geo/kit/shape';
import { KINDS, SPEC, VARIANTS, buildKind, kindGeo, seedOf } from '../../src/areas/adventure/scene/diorama/geo/kit/variants';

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
  it('crowns are many small lumps, fern fronds are pinnate', () => {
    for (let v = 0; v < VARIANTS; v += 1) {
      expect(lumpsOf(kindGeo('oak', v))).toBeGreaterThanOrEqual(14);
      expect(lumpsOf(kindGeo('oak', v))).toBeLessThanOrEqual(20);
      expect(lumpsOf(kindGeo('canopy', v))).toBeGreaterThanOrEqual(14);
      expect(lumpsOf(kindGeo('canopy', v))).toBeLessThanOrEqual(20);
      // 6 fronds × 7 segments × (2 midrib + 4 leaflet) triangles: 7 broad leaflets a side.
      expect(trianglesOf(kindGeo('fern', v))).toBe(6 * 7 * 6);
    }
  });

  it('no two kinds share a silhouette band', () => {
    const bands = KINDS.map((k) => SPEC[k].aspect).sort((a, b) => a[0] - b[0]);
    for (let i = 1; i < bands.length; i += 1) expect(bands[i]![0]).toBeGreaterThan(bands[i - 1]![1]);
  });

  it('the crowns keep their proportions', () => {
    for (let v = 0; v < VARIANTS; v += 1) {
      const oak = boxOf(kindGeo('oak', v)).getSize(new THREE.Vector3());
      // The oak's crown is the top 60 % of its height (the flared trunk shows below it).
      const crownRatio = oak.x / (oak.y * 0.6);
      expect(crownRatio).toBeGreaterThanOrEqual(1.1);
      expect(crownRatio).toBeLessThanOrEqual(1.3);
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
