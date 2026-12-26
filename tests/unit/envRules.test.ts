import { describe, expect, it } from 'vitest';
import { DAY_PHASES } from '../../src/core/config/dayNight';
import { SEASON_IDS } from '../../src/core/config/seasons';
import { easeInto, flashAt } from '../../src/ui/world/env/envEase';
import { gradeOf, piecesOf } from '../../src/ui/world/env/envRules';
import { envStateAt } from '../../src/ui/world/env/envState';
import { swayLean, windAt, WindField } from '../../src/ui/world/env/windField';
import type { WeatherId } from '../../src/systems/weather/weather';

const WEATHERS: readonly WeatherId[] = ['sunny', 'rainy', 'foggy', 'snowy', 'rainbow'];
const full = { mode: 'full', still: false } as const;
const sky = (phase: (typeof DAY_PHASES)[number], weather: WeatherId = 'sunny', season: (typeof SEASON_IDS)[number] = 'summer') => envStateAt(0, weather, { phase, season });

describe('environment kit: the grade', () => {
  it('stays readable under every sky: never black, never washed out', () => {
    for (const phase of DAY_PHASES)
      for (const w of WEATHERS)
        for (const s of SEASON_IDS) {
          const g = gradeOf(sky(phase, w, s));
          const light = (g.ground[0] + g.ground[1] + g.ground[2]) / 3;
          expect(light, `${phase} ${w} ${s}`).toBeGreaterThan(0.55);
          expect(light).toBeLessThan(1.15);
          expect(g.saturation).toBeGreaterThan(0.8);
        }
  });

  it('a night is blue with lamps, stars and a moon; a day has none', () => {
    const night = gradeOf(sky('night'));
    expect(night.ground[2]).toBeGreaterThan(night.ground[0] * 1.5);
    expect(Math.min(night.lamps, night.stars, night.moon)).toBeGreaterThan(0.8);
    for (const w of ['rainy', 'snowy'] as const) expect(gradeOf(sky('night', w)).moon + gradeOf(sky('night', w)).stars, w).toBe(0);
    const day = gradeOf(sky('day'));
    expect(Math.max(day.lamps, day.stars, day.moon)).toBe(0);
  });
});

describe('environment kit: the pieces', () => {
  it('every weather brings its own', () => {
    expect(piecesOf(sky('day', 'rainy'), full)).toMatchObject({ rain: 1, snow: 0, wet: 1, frost: 0 });
    expect(piecesOf(sky('day', 'snowy', 'winter'), full)).toMatchObject({ rain: 0, snow: 1, frost: 1, wet: 0 });
    expect(piecesOf(sky('day', 'foggy'), full).fog).toBe(1);
    expect(piecesOf(sky('day', 'rainbow'), full).rainbow).toBe(1);
    expect(piecesOf(sky('night'), full).fireflies).toBeGreaterThan(0.5);
    expect(piecesOf(sky('day'), full).fireflies).toBe(0);
  });

  it('effects off or reduced motion: nothing falls, nothing drifts; light is less than full', () => {
    for (const w of WEATHERS)
      for (const m of [{ mode: 'off', still: false }, { mode: 'full', still: true }] as const) {
        const p = piecesOf(sky('night', w, 'winter'), m);
        expect(p.rain + p.snow + p.litter + p.fireflies).toBe(0);
      }
    expect(piecesOf(sky('day', 'rainy'), { mode: 'light', still: false }).rain).toBeLessThan(1);
  });
});

describe('environment kit: the wind', () => {
  it('is 0..1, calm most of the time, with gusts that cross the picture', () => {
    const at = (x: number) => Array.from({ length: 1200 }, (_, i) => windAt(x, 0, i / 10));
    const left = at(0);
    expect(Math.min(...left)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...left)).toBeLessThanOrEqual(1);
    expect(Math.max(...left)).toBeGreaterThan(0.6);
    expect(left.filter((v) => v < 0.4).length).toBeGreaterThan(600);
    // The gust that is at x = 0 now is at x = 260 a second later.
    const move = (dx: number) => left.slice(100, 1100).reduce((s, v, i) => s + Math.abs(v - windAt(dx, 0, (i + 110) / 10)), 0);
    expect(move(260)).toBeLessThan(move(-260));
  });

  it('carries on without a jump and leans plants a little, with the wind', () => {
    const w = new WindField(800, 450);
    let last = w.now;
    for (let i = 0; i < 3000; i += 1) {
      w.step(16, 0.5);
      expect(Math.abs(w.now - last)).toBeLessThan(0.03);
      last = w.now;
    }
    expect(w.drift).toBeGreaterThan(0);
    const mean = (wind: number) => Array.from({ length: 400 }, (_, i) => swayLean(wind, i / 10, 0.3, 1)).reduce((a, b) => a + b, 0) / 400;
    expect(mean(1)).toBeGreaterThan(mean(0.1));
    expect(Math.abs(swayLean(1, 3, 0.4, 1))).toBeLessThan(0.15);
  });
});

describe('environment kit: easing', () => {
  it('glides numbers and lists, and arrives', () => {
    expect(easeInto({ a: 0, b: [0, 1] }, { a: 1, b: [1, 1] }, 0.5)).toEqual({ a: 0.5, b: [0.5, 1] });
    expect(easeInto({ a: 0.999 }, { a: 1 }, 0.1)).toEqual({ a: 1 });
  });

  it('far lightning is a rare, soft swell', () => {
    const v = Array.from({ length: 6000 }, (_, i) => flashAt(i / 50));
    expect(Math.max(...v)).toBeLessThanOrEqual(0.16);
    v.slice(1).forEach((x, i) => expect(Math.abs(x - v[i]!)).toBeLessThan(0.02));
    expect(v.filter((x) => x > 0.03).length / v.length).toBeLessThan(0.12);
  });
});
