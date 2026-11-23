// The overlap shading contract of the object kit (docs/agent-loop/forest-3d/design4.md §A3, unit C1a): the contact disc's radius
// and darkness follow the foot's reach (O1), the extra contact shade comes only with a foot within 0.8 tiles of a bigger object or
// under a tree's crown (O2), every kind casts the sun's shadow in full quality and only trees, bushes and rocks in light (O3), and
// the game's batch carries what the contract sets (casting meshes, the per-copy shade, the discs).
import type * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { geoBatch, type GeoItem } from '../../src/areas/adventure/scene/diorama/geo/instances';
import { KINDS, SPEC, seedOf, type Kind } from '../../src/areas/adventure/scene/diorama/geo/kit/variants';
import { AO_EXTRA, AO_NEAR, DISC_DARK, aoOf, castsShadow, contactDiscs, discAt, discDark, discRadius, reachOf } from '../../src/areas/adventure/scene/diorama/geo/overlap';

const u = { uTime: { value: 0 }, uWind: { value: 0 } };
const item = (kind: Kind, x: number, z: number, v = 0): GeoItem => ({ kind, v, x, y: 0, z, seed: seedOf(kind, v), size: 1 });

describe('O1 contact disc', () => {
  it('radius is 1.1 × the foot reach + 0.1 tiles, centre darkness 25–35 % growing with the foot', () => {
    expect(discRadius(0.5)).toBeCloseTo(0.65, 6);
    expect(discRadius(0)).toBeCloseTo(0.1, 6);
    expect(discDark(0.02)).toBeGreaterThanOrEqual(DISC_DARK[0]);
    expect(discDark(5)).toBeCloseTo(DISC_DARK[1], 6);
    expect(discDark(0.1)).toBeLessThan(discDark(0.4));
    expect(DISC_DARK[0]).toBeGreaterThanOrEqual(0.25);
    expect(DISC_DARK[1]).toBeLessThanOrEqual(0.35);
  });
  it('falls off smoothly to nothing at the rim (≤ 5 % in the outer 5 %)', () => {
    expect(discAt(0.3, 0)).toBeCloseTo(0.3, 6);
    expect(discAt(0.3, 0.95)).toBeLessThan(0.05 * 0.3 * 2);
    expect(discAt(0.3, 1)).toBe(0);
    for (let r = 0; r < 1; r += 0.01) expect(discAt(0.3, r) - discAt(0.3, r + 0.01)).toBeLessThan(0.006);
  });
  it('a tree reaches farther at the foot than a grass tuft, so its disc is larger', () => {
    expect(reachOf('oak', 0).foot).toBeGreaterThan(reachOf('grass', 0).foot);
  });
  it('every placed item but a bare inner crown or a lily gets one disc, darkness by its foot', () => {
    const items = [item('oak', 0, 0), item('bush', 3, 0), { ...item('oak', 6, 0), bare: true }, item('lily', 9, 0)];
    const discs = contactDiscs(items);
    expect(discs.count).toBe(2);
    const dark = discs.geometry.getAttribute('aDark') as THREE.InstancedBufferAttribute;
    expect(dark.getX(0)).toBeCloseTo(discDark(reachOf('oak', 0).foot), 5);
  });
});

describe('O2 contact shade', () => {
  it('only within 0.8 tiles of a bigger object foot rim, or under its crown', () => {
    const oakFoot = reachOf('oak', 0).foot;
    const crown = reachOf('oak', 0).crown;
    const near = aoOf([item('oak', 0, 0), item('rock', oakFoot + AO_NEAR - 0.05, 0)]);
    expect(near).toEqual([0, AO_EXTRA]);
    // Far from the foot and outside the crown: no extra shade.
    const far = Math.max(crown, oakFoot + AO_NEAR) + 0.3;
    expect(aoOf([item('oak', 0, 0), item('rock', far, 0)])).toEqual([0, 0]);
    // A smaller neighbour never shades a bigger one.
    expect(aoOf([item('bush', 0, 0), item('oak', 0.5, 0)])[1]).toBe(0);
    // Two of the same height: neither.
    expect(aoOf([item('rock', 0, 0), item('rock', 0.3, 0)])).toEqual([0, 0]);
  });
  it('under a tall tree crown even beyond 0.8 tiles of its foot', () => {
    const m = reachOf('grove', 0);
    const d = m.foot + AO_NEAR + 0.1;
    expect(d).toBeLessThan(m.crown);
    expect(aoOf([item('grove', 0, 0), item('bush', d, 0)])[1]).toBe(AO_EXTRA);
  });
  it('the batch carries the per-copy shade on a material that reads it', () => {
    const items = [item('oak', 0, 0), { ...item('bush', 1, 0), ao: AO_EXTRA }];
    const g = geoBatch(items, u);
    const bush = g.children.find((c) => c.name.startsWith('bush|') && !c.name.endsWith('shell') && !c.name.endsWith('shadow')) as THREE.InstancedMesh;
    expect((bush.geometry.getAttribute('aoLow') as THREE.InstancedBufferAttribute).getX(0)).toBeCloseTo(AO_EXTRA, 6);
    const oak = g.children.find((c) => c.name.startsWith('oak|') && !c.name.endsWith('shell') && !c.name.endsWith('shadow')) as THREE.InstancedMesh;
    expect(oak.geometry.getAttribute('aoLow')).toBeUndefined();
  });
});

describe('O3 shadows', () => {
  it('every kind casts in full quality; light: trees, bushes and rocks only', () => {
    for (const k of KINDS) {
      expect(castsShadow(k, false)).toBe(true);
      expect(castsShadow(k, true)).toBe(!!SPEC[k].tree || k === 'rock');
    }
  });
  it('every kind of a full-quality batch casts (itself or its shadow copy) and receives', () => {
    for (const k of KINDS) {
      const g = geoBatch([item(k, 0, 0)], u);
      const meshes = g.children.filter((c) => !c.name.endsWith('shell')) as THREE.InstancedMesh[];
      expect(meshes.some((m) => m.castShadow), k).toBe(true);
      expect(meshes.find((m) => !m.name.endsWith('shadow'))!.receiveShadow, k).toBe(true);
    }
  });
});
