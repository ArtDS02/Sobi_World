// The Aquarium's care effects as numbers (aquariumFxPlan.ts, fx-polish U5): a ripple shows several rings at once that
// thin out outward, a splash throws three droplets that fall back, the water change has two clear bubble sizes, counts follow the effects level, and the clock runs on the frame delta.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../src/core/rng';
import { fxScale } from '../../src/ui/world/fxLevel';
import { dropPose, FxClock, pourBubbles, ringPose, rippleRings, splashDrops } from '../../src/areas/aquarium/scene/aquariumFxPlan';

const full = fxScale('full', false);
const light = fxScale('light', false);
const off = fxScale('off', false);

describe('aquarium ripple', () => {
  it('a wide ripple has 3 rings 120 ms apart; at 250 ms at least 2 are alive, the older one wider and fainter', () => {
    const rings = rippleRings(120, full);
    expect(rings.map((r) => r.delayMs)).toEqual([0, 120, 240]);
    const at = (ms: number) => rings.map((r) => ringPose(r, ms - r.delayMs)).filter((p) => p !== null);
    const now = at(250);
    expect(now.length).toBeGreaterThanOrEqual(2);
    expect(now[0]!.widthPx).toBeGreaterThan(now[1]!.widthPx);
    expect(at(400)[0]!.alpha).toBeLessThan(at(400)[1]!.alpha);
  });
  it('small ripples have 2 rings; light fewer, off none', () => {
    expect(rippleRings(40, full)).toHaveLength(2);
    expect(rippleRings(120, light).length).toBe(2);
    expect(rippleRings(120, off)).toHaveLength(0);
  });
});

describe('aquarium splash and bubbles', () => {
  it('three droplets go up to both sides and fall back down', () => {
    const drops = splashDrops(mulberry32(3), full);
    expect(drops).toHaveLength(3);
    expect(drops.some((d) => d.vx > 20) && drops.some((d) => d.vx < -20)).toBe(true);
    for (const d of drops) {
      const top = dropPose(d, 120)!;
      expect(top.y).toBeLessThan(0);
      expect(dropPose(d, d.lifeMs)!.alpha).toBeLessThan(0.05);
    }
    expect(splashDrops(mulberry32(3), off)).toHaveLength(0);
  });
  it('the water change has big bubbles and small fizz at least twice as small', () => {
    const b = pourBubbles(mulberry32(5), full, 30, 400, 360, 600, 1300);
    const big = b.filter((x) => x.kind === 'big');
    const fizz = b.filter((x) => x.kind === 'fizz');
    expect(big.length).toBeGreaterThan(0);
    expect(fizz.length).toBeGreaterThan(big.length);
    expect(Math.min(...big.map((x) => x.sizePx))).toBeGreaterThanOrEqual(2 * Math.max(...fizz.map((x) => x.sizePx)));
    const half = pourBubbles(mulberry32(5), light, 30, 400, 360, 600, 1300).length / b.length;
    expect(half).toBeGreaterThanOrEqual(0.45);
    expect(half).toBeLessThanOrEqual(0.6);
  });
});

describe('FxClock', () => {
  it('runs a piece on the frame delta after its delay, then ends it once', () => {
    const clock = new FxClock();
    const seen: number[] = [];
    let ended = 0;
    clock.add(50, 100, (ms) => seen.push(ms), () => (ended += 1));
    for (let i = 0; i < 12; i++) clock.update(20);
    expect(seen[0]).toBe(10);
    expect(Math.max(...seen)).toBeLessThanOrEqual(100);
    expect(ended).toBe(1);
    expect(clock.size).toBe(0);
  });
  it('pieces added while a frame runs start on the next frame; clear ends everything', () => {
    const clock = new FxClock();
    let ended = 0;
    clock.add(0, 10, () => {}, () => clock.add(0, 1000, () => {}, () => (ended += 1)));
    clock.update(20);
    expect(clock.size).toBe(1);
    clock.clear();
    expect(ended).toBe(1);
    expect(clock.size).toBe(0);
  });
});
