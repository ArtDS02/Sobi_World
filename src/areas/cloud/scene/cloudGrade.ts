// The light over Sobi Cloud (pure): the kit's grade, retuned for white cloud instead of grass.
import { gradeOf, type Grade } from '../../../ui/world/env/envRules';
import type { EnvState } from '../../../ui/world/env/envState';
import { moonRise, nightArtGrade } from '../../../ui/world/paintedNight';

type Rgb = readonly [number, number, number];
const toward = (a: Rgb, b: Rgb, k: number): Rgb => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

/** Above the clouds a shower or a snowfall comes with light: half the grey of the kit's. A skin painted as a night hardly darkens. */
export function cloudGrade(grade: Grade, env: EnvState, nightArt: boolean): Grade {
  let g = { ...grade, moon: grade.moon * moonRise(grade.lamps) };
  if (env.weather === 'rainy' || env.weather === 'snowy') {
    const fair = gradeOf({ ...env, weather: 'sunny' });
    g = { ...g, sky: toward(g.sky, fair.sky, 0.6), ground: toward(g.ground, fair.ground, 0.6), saturation: (g.saturation + fair.saturation) / 2, stars: fair.stars * 0.8, moon: env.weather === 'rainy' ? 0 : fair.moon * 0.8 * moonRise(fair.lamps) };
  }
  // White on cream burns out under a full sun: a touch less light, a touch more depth.
  const day = 1 - g.lamps;
  g = { ...g, ground: [g.ground[0] * (1 - 0.05 * day), g.ground[1] * (1 - 0.045 * day), g.ground[2] * (1 - 0.02 * day)], contrast: g.contrast + 0.12 * day };
  if (!nightArt) {
    // The kit's night is made for grass; on white cloud its blue floods the picture. Here: a paler, violet moonlight and a deeper sky.
    const dark = Math.max(0, (g.lamps - 0.6) / 0.4);
    return { ...g, ground: toward(g.ground, [0.52, 0.53, 0.76], dark * 0.85), sky: toward(g.sky, [0.24, 0.25, 0.5], dark * 0.85), shade: toward(g.shade, [0.03, 0.03, 0.09], dark) };
  }
  return nightArtGrade(g);
}
