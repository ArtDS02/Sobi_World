import { describe, expect, it } from 'vitest';
import { cloudGrade } from '../../src/areas/cloud/scene/cloudGrade';
import { gradeOf } from '../../src/ui/world/env/envRules';
import { envStateAt } from '../../src/ui/world/env/envState';
import { moonRise, nightArtGrade } from '../../src/ui/world/paintedNight';
import { bendInWind } from '../../src/ui/world/windBend';

const sky = (phase: 'day' | 'sunset' | 'night', weather: 'sunny' | 'rainy' | 'snowy' = 'sunny') => envStateAt(0, weather, { phase, season: 'summer' });
const mean = (c: readonly number[]) => c.reduce((a, b) => a + b, 0) / c.length;

describe('light over the garden and the cloud', () => {
  it('no moon hangs as a dark disc in a bright evening sky', () => {
    const dusk = sky('sunset');
    expect(cloudGrade(gradeOf(dusk), dusk, false).moon).toBeLessThan(0.05);
    const night = sky('night');
    expect(cloudGrade(gradeOf(night), night, false).moon).toBeGreaterThan(0.8);
    expect(moonRise(0)).toBe(0);
    expect(moonRise(1)).toBe(1);
  });

  it('a picture painted as a night hardly darkens and keeps its own moon', () => {
    const night = gradeOf(sky('night'));
    const own = nightArtGrade(night);
    expect(mean(own.ground)).toBeGreaterThan(mean(night.ground));
    expect(own.moon).toBe(0);
  });

  it('a shower above the clouds is lighter than one on the ground', () => {
    const rain = sky('day', 'rainy');
    expect(mean(cloudGrade(gradeOf(rain), rain, false).sky)).toBeGreaterThan(mean(gradeOf(rain).sky));
  });

  it('the cloud stays readable at night', () => {
    const night = sky('night');
    expect(mean(cloudGrade(gradeOf(night), night, false).ground)).toBeGreaterThan(0.45);
  });
});

describe('a plant in the wind', () => {
  it('leans further in a gust, never breaks the sway curve and is still scaled by its reach', () => {
    const lean = (wind: number, t: number, k = 3) => {
      const { amp, phase } = bendInWind(wind, t, k, 10, 0.4);
      return amp * Math.sin(phase - 0.4);
    };
    const over = (wind: number) => mean(Array.from({ length: 200 }, (_, i) => lean(wind, i * 0.13)));
    expect(over(1)).toBeGreaterThan(over(0.2) * 2);
    for (let i = 0; i < 300; i++) expect(Number.isFinite(lean((i % 11) / 10, i * 0.21, i % 24))).toBe(true);
    expect(lean(0.5, 2, 1)).not.toBeCloseTo(lean(0.5, 2, 2), 3);
  });
});
