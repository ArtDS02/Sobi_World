// What the water shaders are told for a place, a sky and a dirtiness (pure, tested in tests/unit/aquariumWater.test.ts).
import { warmth, type Grade, type Rgb } from '../../../../ui/world/env/envRules';
import type { EnvMotion, EnvState } from '../../../../ui/world/env/envState';
import { MAX_SWAY } from './waterCommonGlsl';
import type { WaterPlace } from './waterPlaces';

export type Four = [number, number, number, number];

/** How the hour, the weather and the season show in the water, 0..1 each. */
export interface WaterLook {
  dark: number;
  gold: number;
  rain: number;
  /** Clear light: how strong beams and nets of light are. */
  clear: number;
  moon: number;
  autumn: number;
  winter: number;
  spring: number;
  rainbow: number;
  /** Living light (beams, nets, plankton), sway, flecks: from the player's settings. */
  amount: number;
  sway: number;
  flecks: number;
}

export function waterLook(env: EnvState, motion: EnvMotion): WaterLook {
  const { look, weather, season } = env;
  const amount = motion.mode === 'off' ? 0 : motion.mode === 'light' ? 0.6 : 1;
  const dark = Math.min(1, Math.max(0, (look.stars - 0.2) / 0.8));
  return {
    dark,
    gold: warmth(look) * (1 - dark),
    rain: weather === 'rainy' ? 1 : weather === 'snowy' ? 0.35 : 0,
    clear: weather === 'rainy' ? 0.45 : weather === 'foggy' || weather === 'snowy' ? 0.6 : 1,
    moon: Math.max(0.35, look.moon) * (weather === 'sunny' || weather === 'rainbow' ? 1 : 0.6),
    autumn: season === 'autumn' ? 1 : 0,
    winter: weather === 'snowy' ? 1 : season === 'winter' ? 0.75 : 0,
    spring: season === 'spring' ? 1 : 0,
    rainbow: weather === 'rainbow' ? 1 - dark : 0,
    amount,
    sway: motion.still || motion.mode === 'off' ? 0 : 1,
    flecks: motion.mode === 'off' ? 0.5 : 1,
  };
}

/** 0 = clear, 1 = as dirty as it gets. The first tenth of clarity lost does not show. */
export const dirtOf = (water: number): number => Math.min(1, Math.max(0, (90 - water) / 80));

const mix = (a: number, b: number, k: number) => a + (b - a) * k;

/** At night the backdrop goes dark in its own shader; the pass over the finished picture only cools, so the fish stay bright. */
const NIGHT_PASS: Rgb = [0.84, 0.93, 1.06];

/** The kit's grade for this Area: one light for the whole picture, no dusk sky (the backdrop paints that itself). */
export function passGrade(g: Grade, dark: number): Grade {
  const pass: Rgb = [mix(1, NIGHT_PASS[0], dark), mix(1, NIGHT_PASS[1], dark), mix(1, NIGHT_PASS[2], dark)];
  return { ...g, sky: pass, ground: pass, saturation: mix(1.04, 1.1, dark), contrast: mix(0.05, 0.12, dark), shade: [0, 0, 0] };
}

const over = (a: Rgb, b: Rgb): [number, number, number] => [a[0] / b[0], a[1] / b[1], a[2] / b[2]];

/** What the backdrop's air must still be multiplied with, so that it ends up with the light the other Areas have. */
export const airLight = (g: Grade, dark: number): { sky: [number, number, number]; land: [number, number, number] } => {
  const pass = passGrade(g, dark).ground;
  return { sky: over(g.sky, pass), land: over(g.ground, pass) };
};

/** The sway regions as the shader reads them: rects, then px / kind / phase / in the water. */
export function swayNumbers(place: WaterPlace): { rects: number[]; how: number[] } {
  const rects: number[] = [];
  const how: number[] = [];
  for (let i = 0; i < MAX_SWAY; i += 1) {
    const r = place.sway[i];
    if (!r) {
      rects.push(0, 0, 1, 1);
      how.push(0, 0, 0, 0);
      continue;
    }
    rects.push(r.x0, r.y0, r.x1, r.y1);
    const wet = place.surface === null || (r.y0 + r.y1) / 2 > place.surface;
    how.push(r.px, r.kind === 'drifting' ? 2 : r.kind === 'hanging' ? 1 : 0, (i * 2.4) % 6.28, wet ? 1 : 0);
  }
  return { rects, how };
}
