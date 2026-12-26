import { describe, expect, it } from 'vitest';
import { FARM_LAYOUT } from '../../src/areas/farm/scene/config/layout';
import { separation, steady, wanderTarget } from '../../src/areas/farm/scene/state/wander';
import { bareYard, crowdGap, crowdScale, groundGap, homeAt, makeYard, scatter, sleepPlaces, type Point } from '../../src/areas/farm/scene/state/yard';

const yard = bareYard(FARM_LAYOUT);
const { width } = FARM_LAYOUT.designSize;
const nearest = (ps: readonly Point[], i: number) => Math.min(...ps.map((q, k) => (k === i ? Infinity : groundGap(ps[i]!, q))));

describe('the pigs yard (T6: many pigs are no longer one heap)', () => {
  it('buildings and the trough are not free ground; an owned decoration takes its place too', () => {
    for (const id of ['prop_pig_house', 'prop_water_well', 'prop_feed_trough', 'prop_shop_stall']) {
      const p = FARM_LAYOUT.placements.find((o) => o.id === id)!;
      expect(yard.free({ x: p.x * width, y: p.y * 900 - 5 }), id).toBe(false);
    }
    const mill = FARM_LAYOUT.placements.find((o) => o.decor === 'DECOR_WINDMILL' && o.spot === 2)!;
    const at = { x: mill.x * width, y: mill.y * 900 - 10 };
    expect(yard.free(at)).toBe(true);
    expect(makeYard(FARM_LAYOUT, (d, s) => d === 'DECOR_WINDMILL' && s === 2).free(at)).toBe(false);
  });

  it('clamp always answers free ground', () => {
    for (let x = -50; x < 1700; x += 37) for (let y = 300; y < 1000; y += 29) expect(yard.free(yard.clamp({ x, y })), `${x},${y}`).toBe(true);
  });

  it('94 homes use the whole yard and never share a spot', () => {
    const at = Array.from({ length: 94 }, (_, i) => homeAt(yard, i));
    const xs = at.map((p) => p.x);
    expect(Math.max(...xs) - Math.min(...xs)).toBeGreaterThan(1200);
    at.forEach((_, i) => expect(nearest(at, i)).toBeGreaterThan(55));
  });

  it('the first 20 homes leave a pig\'s width between them (they stood in heaps where a prop pushed them together)', () => {
    const at = Array.from({ length: 20 }, (_, i) => homeAt(yard, i));
    at.forEach((p, i) => {
      expect(yard.free(p)).toBe(true);
      expect(nearest(at, i)).toBeGreaterThan(140);
    });
  });

  it('sleeping places are free and apart, near the house for few pigs', () => {
    for (const n of [5, 20, 94]) {
      const at = sleepPlaces(yard, { x: 340, y: 520 }, crowdGap(n) * 0.9, n);
      expect(at.length).toBe(n);
      at.forEach((p, i) => {
        expect(yard.free(p)).toBe(true);
        expect(nearest(at, i)).toBeGreaterThan(30);
      });
    }
    expect(Math.max(...sleepPlaces(yard, { x: 340, y: 520 }, 135, 5).map((p) => p.x))).toBeLessThan(700);
  });

  it('few pigs keep their size, a crowd is smaller but not tiny', () => {
    expect(crowdScale(5)).toBe(1);
    expect(crowdScale(20)).toBe(1);
    expect(crowdScale(94)).toBeGreaterThanOrEqual(0.62);
    expect(crowdScale(94)).toBeLessThan(0.8);
    expect(crowdGap(94)).toBeLessThan(crowdGap(20));
  });
});

describe('walking', () => {
  it('strolls go to free ground by a clear way, not too far', () => {
    let from = scatter(yard, 3);
    for (let step = 0; step < 300; step += 1) {
      const to = wanderTarget('pig-1', step, yard, from);
      expect(yard.free(to)).toBe(true);
      expect(Math.hypot(to.x - from.x, to.y - from.y)).toBeLessThan(1000);
      from = to;
    }
    expect(wanderTarget('pig-1', 3, yard)).toEqual(wanderTarget('pig-1', 3, yard));
  });

  it('a crowd settles: pushes leave no pile', () => {
    const pigs = Array.from({ length: 94 }, (_, i) => ({ id: `p${i}`, ...scatter(yard, i) }));
    for (let k = 0; k < 600; k += 1)
      for (const [id, d] of separation(pigs, crowdGap(94), 0.6)) {
        const p = pigs.find((o) => o.id === id)!;
        Object.assign(p, yard.clamp({ x: p.x + d.dx, y: p.y + d.dy }));
      }
    const gaps = pigs.map((_, i) => nearest(pigs, i)).sort((a, b) => a - b);
    expect(gaps[5]!).toBeGreaterThan(45);
    pigs.forEach((p) => expect(yard.free(p)).toBe(true));
  });

  it('a steady walk starts and stops softly and never goes back', () => {
    expect(steady(0, 0.1)).toBeCloseTo(0);
    expect(steady(1, 0.1)).toBeCloseTo(1);
    expect(steady(0.5, 0.1)).toBeCloseTo(0.5);
    for (let t = 0; t < 1; t += 0.01) expect(steady(t + 0.01, 0.1)).toBeGreaterThanOrEqual(steady(t, 0.1));
  });
});
