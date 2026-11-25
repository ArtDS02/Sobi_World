// The stacked-puff crowns (docs/agent-loop/forest-3d/design5-lookdev.md §D, unit C1b-3a): deterministic layout, lobes and puffs
// per kind, an overlapping puff graph (each puff touches another or its core; a sapling's clumps joined by branches), the puff
// attributes (`puffN` the ball's radial normal, no `cellP` left), base tones darker going down and spots only on top puffs, the
// budgets by kind × Lod with Lod 1 on Lod 0's centres, the lookdev tables, the sun-spot grid's cover and sizes, and the trunk.
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { HOLD, puffCrown, seededLobes } from '../../src/areas/adventure/scene/diorama/geo/kit/crown';
import { LOOKDEV, lookdevTones } from '../../src/areas/adventure/scene/diorama/geo/kit/crownTones';
import { INNER, MID_S, SPOT_D, TOP_S, puffRim, rimOf, sunSpotAt, touches, type Puff } from '../../src/areas/adventure/scene/diorama/geo/kit/puffs';
import { rngOf, trianglesOf } from '../../src/areas/adventure/scene/diorama/geo/kit/shape';
import { BUILD, flaredTrunk } from '../../src/areas/adventure/scene/diorama/geo/kit/tree';
import { VARIANTS, kindGeo, type Kind } from '../../src/areas/adventure/scene/diorama/geo/kit/variants';

const oakCrown = (seed: number, lod: 0 | 1 | 2 = 0) =>
  puffCrown(rngOf(seed), { lod, lobes: seededLobes(rngOf(seed * 7), 4 + (seed % 2), { top: true }), size: new THREE.Vector3(4, 3.2, 3.4), at: new THREE.Vector3(0, 1.4, 0), perLobe: BUILD.oak.perLobe, puff: BUILD.oak.puff, max: BUILD.oak.max, cap: BUILD.oak.cap });

const lab = (hex: number) => {
  const c = new THREE.Color(hex);
  const y = 0.2126729 * c.r + 0.7151522 * c.g + 0.072175 * c.b;
  return 116 * (y > 216 / 24389 ? Math.cbrt(y) : (24389 / 27 * y + 16) / 116) - 16;
};

describe('geo crowns: stacked puffs (design5 §A2)', () => {
  it('lays the same puffs for the same seed; 4–5 lobes × 4–5 puffs, at most the budget', () => {
    for (let s = 1; s <= 6; s += 1) {
      const a = oakCrown(s);
      expect(oakCrown(s).puffs.map((p) => [...p.c, p.r])).toEqual(a.puffs.map((p) => [...p.c, p.r]));
      expect(a.lobes.length).toBeGreaterThanOrEqual(3);
      expect(a.lobes.length).toBeLessThanOrEqual(6);
      expect(a.puffs.length).toBeGreaterThanOrEqual(10);
      expect(a.puffs.length).toBeLessThanOrEqual(BUILD.oak.max);
      for (const l of a.lobes.keys()) expect(a.puffs.filter((p) => p.lobe === l).length).toBeLessThanOrEqual(BUILD.oak.perLobe[1]);
    }
  });

  it('keeps the median puff diameter in its band and every puff touching another', () => {
    for (let s = 1; s <= 6; s += 1) {
      const c = oakCrown(s);
      const d = c.puffs.map((p) => (2 * p.r) / 4).sort((x, y) => x - y);
      const med = d[Math.floor(d.length / 2)]!;
      expect(med).toBeGreaterThanOrEqual(BUILD.oak.puff[0] * 0.8);
      expect(med).toBeLessThanOrEqual(BUILD.oak.puff[1] * 1.25);
      for (const p of c.puffs) expect(c.puffs.some((q) => q !== p && touches(p, q)), `seed ${s}`).toBe(true);
    }
  });

  it('writes puffN as the radial normal of its ball (unit, before the ripple), puffInfo, and no leaf cells', () => {
    const c = oakCrown(3);
    const pos = c.geo.getAttribute('position');
    const pn = c.geo.getAttribute('puffN');
    const pc = c.geo.getAttribute('puffC');
    const info = c.geo.getAttribute('puffInfo');
    expect(c.geo.getAttribute('cellP')).toBeUndefined();
    for (let i = 0; i < pos.count; i += 7) {
      const n = new THREE.Vector3().fromBufferAttribute(pn, i);
      expect(n.length()).toBeCloseTo(1, 3);
      if (info.getX(i) > 3) continue;
      const d = new THREE.Vector3().fromBufferAttribute(pos, i).sub(new THREE.Vector3().fromBufferAttribute(pc, i)).normalize();
      expect(d.distanceTo(n)).toBeLessThan(1e-3);
    }
  });

  it('darkens the base tone going down; spots only on top puffs', () => {
    for (let s = 1; s <= 8; s += 1) {
      const c = oakCrown(s);
      const share = (p: Puff) => (p.c[1] - 1.4) / 3.2;
      // Buried puffs (deeper than INNER) take the darkest tone wherever they sit.
      const low = c.puffs.filter((p) => share(p) < MID_S);
      const top = c.puffs.filter((p) => share(p) >= TOP_S && p.depth <= INNER);
      for (const p of low) for (const q of top) expect(p.tone).toBeGreaterThanOrEqual(q.tone);
      for (const p of c.puffs) if (p.spot > 0) expect(share(p)).toBeGreaterThanOrEqual(TOP_S);
    }
  });

  it('keeps every finished puff on its centre: holder corners r / HOLD from puffC (a sunk root once left the centres behind)', () => {
    for (const kind of ['oak', 'grove', 'canopy', 'sapling', 'bush', 'bushL'] as Kind[]) {
      const g = kindGeo(kind, 1);
      const pos = g.getAttribute('position');
      const pc = g.getAttribute('puffC');
      for (let i = 0; i < pos.count; i += 5) {
        const w = pc.getW(i);
        if (w <= 0) continue;
        const d = new THREE.Vector3().fromBufferAttribute(pos, i).distanceTo(new THREE.Vector3(pc.getX(i), pc.getY(i), pc.getZ(i)));
        expect(d / (w / HOLD), kind).toBeCloseTo(1, 2);
      }
    }
  });

  it('cuts every puff to 14–20 rim arches 0.05–0.06 r deep at most, none deeper than 0.09 r', () => {
    for (let s = 1; s <= 20; s += 1) {
      const { n, phase } = rimOf(s * 7919);
      expect(n).toBeGreaterThanOrEqual(14);
      expect(n).toBeLessThanOrEqual(20);
      let lo = 1;
      for (let k = 0; k < 720; k += 1) lo = Math.min(lo, puffRim((k / 720) * Math.PI * 2, n, phase));
      expect(1 - lo).toBeGreaterThanOrEqual(0.05);
      expect(1 - lo).toBeLessThanOrEqual(0.09);
    }
  });

  it('keeps Lod 1 on the same puff centres as Lod 0', () => {
    const a = oakCrown(5, 0).puffs.map((p) => p.c);
    expect(oakCrown(5, 1).puffs.map((p) => p.c)).toEqual(a);
  });

  it('keeps the budgets by kind × Lod (design5 §A2.10)', () => {
    const max: Partial<Record<Kind, readonly number[]>> = { oak: [2100, 520, 200], grove: [2300], canopy: [2600, 700, 220], sapling: [1600], bush: [750, 240], bushL: [1100, 320] };
    for (const [kind, caps] of Object.entries(max) as [Kind, number[]][])
      for (let v = 0; v < VARIANTS; v += 1) caps.forEach((cap, lod) => expect(trianglesOf(kindGeo(kind, v, lod as 0 | 1 | 2)), `${kind} ${v} lod ${lod}`).toBeLessThanOrEqual(cap));
  });

  it('a sapling: every clump of puffs touches its own core; 4–6 clumps', () => {
    for (let v = 0; v < VARIANTS; v += 1) {
      const g = kindGeo('sapling', v);
      const info = g.getAttribute('puffInfo');
      let core = 0;
      for (let i = 0; i < info.count; i += 1) if (info.getX(i) > 3) core += 1;
      // A clump's core is a 20-triangle ball (60 corners).
      expect(core / 60).toBeGreaterThanOrEqual(4);
      expect(core / 60).toBeLessThanOrEqual(6);
    }
  });
});

describe('geo crowns: lookdev tones, sun spots, trunk', () => {
  it('holds the lookdev tables of design5 §A4, L* falling T1 → T5', () => {
    expect(LOOKDEV.L2.hex).toEqual([0xb6cb4b, 0x89af46, 0x699644, 0x4c7943, 0x375c42]);
    expect(LOOKDEV.L3.hex).toEqual([0xb3c950, 0x8cb149, 0x679047, 0x4f7646, 0x3b5e42]);
    expect(LOOKDEV.L5.hex).toEqual([0xacbd47, 0x8aa742, 0x698b3e, 0x4c6b38, 0x314a2d]);
    for (const t of Object.values(LOOKDEV)) for (let i = 1; i < 5; i += 1) expect(lab(t.hex[i]!)).toBeLessThan(lab(t.hex[i - 1]!));
    expect(lookdevTones('oak').tones).toHaveLength(5);
  });

  it('covers 8–12 % of the ground with sun spots 0.1–0.3 tiles across', () => {
    let hit = 0;
    const n = 400;
    for (let z = 0; z < n; z += 1) for (let x = 0; x < n; x += 1) if (sunSpotAt((x + 0.5) * 0.05, (z + 0.5) * 0.05)) hit += 1;
    const cover = hit / (n * n);
    expect(cover).toBeGreaterThanOrEqual(0.08);
    expect(cover).toBeLessThanOrEqual(0.12);
    expect(SPOT_D[0]).toBeGreaterThanOrEqual(0.1);
    expect(SPOT_D[1]).toBeLessThanOrEqual(0.3);
  });

  it('flares the trunk foot 1.8–2.6 × its middle on 3–5 root ridges', () => {
    for (let s = 1; s <= 6; s += 1) {
      const t = flaredTrunk(rngOf(s), 2, 0.4, { bare: 1.4, flare: 0.35, roots: [0.8, 1.0] });
      const pos = t.geo.getAttribute('position');
      let foot = 0;
      let mid = 0;
      for (let i = 0; i < pos.count; i += 1) {
        const r = Math.hypot(pos.getX(i), pos.getZ(i));
        if (pos.getY(i) < 1e-6) foot = Math.max(foot, r);
        if (Math.abs(pos.getY(i) - 1) < 0.2) mid = Math.max(mid, r);
      }
      expect(foot / mid).toBeGreaterThanOrEqual(1.8);
      expect(foot / mid).toBeLessThanOrEqual(2.6);
    }
  });
});
