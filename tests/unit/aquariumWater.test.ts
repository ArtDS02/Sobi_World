// The living water of the Aquarium as numbers: what the shaders are told for an hour, a sky, a dirtiness and the player's settings,
// how a place is fitted to a window, how the fish share the water, and where the bubbles are.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../src/core/rng';
import type { DayPhase } from '../../src/core/config/dayNight';
import type { WeatherId } from '../../src/systems/weather/weather';
import { gradeOf } from '../../src/ui/world/env/envRules';
import { envStateAt } from '../../src/ui/world/env/envState';
import { bubbleAt } from '../../src/areas/aquarium/scene/aquariumBubbles';
import { backdropRect, fitPlace } from '../../src/areas/aquarium/scene/aquariumFit';
import { AQUARIUM_PLACES } from '../../src/areas/aquarium/scene/aquariumView';
import { laneOf, leaders, roomiest, schoolSlot, spread } from '../../src/areas/aquarium/scene/fishSchool';
import { MAX_LIGHTS, MAX_SWAY } from '../../src/areas/aquarium/scene/water/waterCommonGlsl';
import { airLight, dirtOf, passGrade, swayNumbers, waterLook } from '../../src/areas/aquarium/scene/water/waterLook';
import { WATER_PLACES } from '../../src/areas/aquarium/scene/water/waterPlaces';

const env = (phase: DayPhase, weather: WeatherId = 'sunny') => envStateAt(0, weather, { phase, season: 'summer' });
const full = { mode: 'full', still: false } as const;

describe('what the water is told', () => {
  it('is dark at night, light by day, and gold only while the sun is low', () => {
    expect(waterLook(env('day'), full).dark).toBe(0);
    expect(waterLook(env('night'), full).dark).toBeGreaterThan(0.8);
    expect(waterLook(env('sunset'), full).gold).toBeGreaterThan(waterLook(env('day'), full).gold);
  });
  it('rain takes the sun out of the beams', () => {
    expect(waterLook(env('day', 'rainy'), full).clear).toBeLessThan(waterLook(env('day'), full).clear);
  });
  it('effects off: no living light and nothing sways; reduced motion: light stays, nothing sways', () => {
    expect(waterLook(env('day'), { mode: 'off', still: false })).toMatchObject({ amount: 0, sway: 0 });
    expect(waterLook(env('day'), { mode: 'full', still: true })).toMatchObject({ amount: 1, sway: 0 });
  });
  it('dirt shows from 90 % clarity down and grows to the full murk', () => {
    expect([100, 90, 50, 10, 0].map(dirtOf)).toEqual([0, 0, 0.5, 1, 1]);
  });
  it('the pass over the picture keeps the fish bright at night; the air above gets the rest of the dark', () => {
    const g = gradeOf(env('night'));
    const pass = passGrade(g, 1).ground;
    expect(Math.min(...pass)).toBeGreaterThan(0.8);
    airLight(g, 1).land.forEach((v, i) => expect(v * pass[i]!).toBeCloseTo(g.ground[i]!, 5));
  });
  it('every painted place fits the shader arrays', () => {
    for (const p of WATER_PLACES) {
      expect(p.sway.length).toBeLessThanOrEqual(MAX_SWAY);
      // Four places are kept for glowing fish.
      expect(p.lights.length).toBeLessThanOrEqual(MAX_LIGHTS - 4);
      expect(swayNumbers(p).rects).toHaveLength(MAX_SWAY * 4);
    }
  });
});

describe('a place in any window', () => {
  it.each([[1600, 838], [2133, 900], [1600, 900], [1600, 1200]])('%i x %i: the picture covers it and the fish stay on screen', (width, height) => {
    const view = { x: (1600 - width) / 2, y: (900 - height) / 2, width, height };
    const r = backdropRect(view);
    expect(r.x).toBeLessThanOrEqual(view.x + 0.01);
    expect(r.x + r.width).toBeGreaterThanOrEqual(view.x + width - 0.01);
    expect(r.y).toBeLessThanOrEqual(view.y + 0.01);
    expect(r.y + r.height).toBeGreaterThanOrEqual(view.y + height - 0.01);
    for (const place of AQUARIUM_PLACES) {
      const { water } = fitPlace(place, view);
      expect(water.left).toBeGreaterThan(view.x);
      expect(water.right).toBeLessThan(view.x + width);
      expect(water.right - water.left).toBeGreaterThan(300);
      expect(water.bottom - water.top).toBeGreaterThan(150);
    }
  });
});

describe('fish sharing the water', () => {
  const body = (x: number, y: number, lane = 0) => ({ x, y, rx: 50, ry: 30, lane });
  it('two on top of each other part; two far apart do not care', () => {
    const [a, b] = spread([body(100, 100), body(120, 104)]);
    expect(a!.x).toBeLessThan(0);
    expect(b!.x).toBeGreaterThan(0);
    expect(spread([body(0, 0), body(500, 0)])).toEqual([{ x: 0, y: 0 }, { x: 0, y: 0 }]);
  });
  it('neighbours in the list swim in different depths', () => {
    for (let i = 0; i < 12; i += 1) expect(laneOf(i)).not.toBe(laneOf(i + 1));
  });
  it('the first well fish of a kind leads; an ill one swims alone', () => {
    const k = (species: string, calm = true) => ({ species, calm });
    expect(leaders([k('a', false), k('a'), k('b'), k('a'), k('b')])).toEqual([-1, -1, -1, 1, 2]);
    expect(schoolSlot(1, 40, 20).y).toBe(-schoolSlot(2, 40, 20).y);
  });
  it('a goal is picked away from the others', () => {
    const rng = mulberry32(3);
    const spots = [{ x: 0, y: 0 }, { x: 900, y: 0 }];
    let i = 0;
    expect(roomiest(rng, () => spots[i++ % 2]!, [{ x: 10, y: 0 }])).toEqual(spots[1]);
  });
});

describe('bubble strings', () => {
  it('leave the sand small, reach the surface, and never show past it', () => {
    let top = 0;
    for (let t = 0; t < 60; t += 0.1) {
      const b = bubbleAt(3, 13, t, 300, 1);
      expect(b.up).toBeGreaterThanOrEqual(0);
      expect(b.up).toBeLessThanOrEqual(1);
      if (b.up === 1) expect(b.show).toBe(0);
      top = Math.max(top, b.show > 0 ? b.up : 0);
    }
    expect(top).toBeGreaterThan(0.95);
  });
});
