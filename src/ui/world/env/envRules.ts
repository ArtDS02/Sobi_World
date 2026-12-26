// What the kit shows for a sky (pure, tested in tests/unit/envRules.test.ts): the colour grade of the light, and how much of every
// weather piece there is at the player's effects level.
import type { PhaseLook } from '../../../core/config/dayNight';
import type { EnvMotion, EnvState } from './envState';

export type Rgb = readonly [number, number, number];

/** The colour grade: the light multiplies the picture (sky and ground apart), then saturation and contrast are put back. */
export interface Grade {
  sky: Rgb;
  ground: Rgb;
  /** 1 = as painted; above keeps a dim picture colourful. */
  saturation: number;
  /** 0 = as painted, 1 = a full S curve. */
  contrast: number;
  /** Added to the darkest parts, so night shadows are blue and never black. */
  shade: Rgb;
  /** 0..1 how far the lamps are on, the stars and the moon out. */
  lamps: number;
  stars: number;
  moon: number;
}

/** How much of every piece shows, 0..1 each. */
export interface Pieces {
  rain: number;
  snow: number;
  fog: number;
  rainbow: number;
  shafts: number;
  /** Slow shade of clouds over the land. */
  shade: number;
  fireflies: number;
  /** Rain on the ground: dark, wet, with rings. */
  wet: number;
  /** Snow lying on the ground, thin. */
  frost: number;
  /** Loose leaves / petals / pollen in the air. */
  litter: number;
  /** How windy the day is, 0..1. */
  force: number;
}

const rgb = (n: number): Rgb => [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const mixRgb = (a: Rgb, b: Rgb, k: number): Rgb => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)];
const scale = (a: Rgb, b: Rgb): Rgb => [a[0] * b[0], a[1] * b[1], a[2] * b[2]];

/** Night light: a clear moonlit blue over the land, the sky deeper than the land under it. */
const NIGHT = { ground: [0.5, 0.55, 0.97], sky: [0.27, 0.34, 0.68], shade: [0.03, 0.05, 0.13] } as const satisfies Record<string, Rgb>;

/** Light through this weather, and how far it drains the colours. */
const WEATHER_LIGHT: Record<EnvState['weather'], { sky: Rgb; ground: Rgb; drain: number }> = {
  sunny: { sky: [1, 1, 1], ground: [1, 1, 1], drain: -0.14 },
  rainbow: { sky: [1, 1, 1], ground: [1, 1, 1], drain: -0.14 },
  foggy: { sky: [0.94, 0.96, 0.98], ground: [0.96, 0.98, 1], drain: 0.05 },
  // Wet colours are deeper, not greyer.
  rainy: { sky: [0.8, 0.87, 0.95], ground: [0.93, 0.95, 0.99], drain: -0.2 },
  snowy: { sky: [0.84, 0.89, 0.95], ground: [0.92, 0.96, 1.01], drain: 0.1 },
};

/** How much of the stars and the moon comes through. */
const CLEAR: Record<EnvState['weather'], number> = { sunny: 1, rainbow: 1, foggy: 0.25, rainy: 0, snowy: 0 };

/** The season's own cast on the light. */
const SEASON_LIGHT: Record<EnvState['season'], Rgb> = { spring: [1, 1, 1], summer: [1, 1, 0.99], autumn: [1.03, 1, 0.96], winter: [0.96, 0.99, 1.04] };

export function gradeOf(env: EnvState): Grade {
  const { look } = env;
  const w = WEATHER_LIGHT[env.weather];
  const dark = look.stars > 0.35 ? (look.stars - 0.35) / 0.65 : 0;
  const cast = mixRgb(SEASON_LIGHT[env.season], [1, 1, 1], env.weather === 'rainy' ? 1 : dark);
  const day = rgb(look.ambient);
  // Dawn and dusk colour the sky more than the land; at night the kit's own two blues take over.
  const dayGround = scale(scale(mixRgb(day, [1, 1, 1], 0.28 * warmth(look)), cast), w.ground);
  const daySky = scale(scale(mixRgb(day, tint(look), 0.35), cast), w.sky);
  const overcast = env.weather === 'rainy' || env.weather === 'snowy' ? 0.92 : 1;
  const nightGround: Rgb = [NIGHT.ground[0] * overcast, NIGHT.ground[1] * overcast, NIGHT.ground[2] * overcast];
  return {
    ground: mixRgb(dayGround, nightGround, dark),
    sky: mixRgb(daySky, NIGHT.sky, dark),
    saturation: mix(1 - w.drain + warmth(look) * 0.1, 1.12, dark),
    contrast: mix(0.1 + warmth(look) * 0.1, 0.24, dark),
    shade: mixRgb([0, 0, 0], NIGHT.shade, dark),
    lamps: Math.max(look.lights, env.weather === 'rainy' ? 0.5 : 0),
    // Behind an overcast there is neither; in mist a pale rest.
    stars: look.stars * CLEAR[env.weather],
    moon: look.moon * CLEAR[env.weather],
  };
}

/** The horizon's colour at dawn and dusk, brought up to full brightness: a cast, not a shadow. */
function tint(look: PhaseLook): Rgb {
  const c = rgb(look.skyBottom);
  const top = Math.max(c[0], c[1], c[2], 0.01);
  return [c[0] / top, c[1] / top, c[2] / top];
}

/** 0 at noon and at night, up to 1 when the light is golden. */
export function warmth(look: PhaseLook): number {
  const [r, , b] = rgb(look.ambient);
  return Math.min(1, Math.max(0, (r - b) * 3));
}

/** Nothing falls and nothing drifts with reduced motion; "off" keeps the light and what lies on the ground, no more. */
export function piecesOf(env: EnvState, motion: EnvMotion): Pieces {
  const amount = motion.mode === 'off' ? 0 : motion.mode === 'light' ? 0.55 : 1;
  const falling = motion.still ? 0 : amount;
  const { weather, season, look } = env;
  const dark = look.stars;
  const bright = Math.max(0, 1 - dark * 2);
  const clear = weather === 'sunny' || weather === 'rainbow';
  return {
    rain: weather === 'rainy' ? falling : 0,
    // Winter air always holds a few flakes; a snowy day fills it.
    snow: weather === 'snowy' ? falling : season === 'winter' && clear ? falling * 0.22 : 0,
    fog: (weather === 'foggy' ? 1 : weather === 'rainy' ? 0.16 : weather === 'snowy' ? 0.18 : dark * 0.18) * (amount > 0 ? Math.max(0.7, amount) : 0),
    rainbow: weather === 'rainbow' ? bright * (amount > 0 ? 1 : 0.6) : 0,
    shafts: clear && season !== 'winter' ? bright * amount * (season === 'summer' ? 1 : 0.7) : 0,
    shade: weather === 'foggy' || motion.still ? 0 : amount * (clear ? 1 : 0.5) * (1 - dark * 0.6),
    fireflies: clear && (season === 'summer' || season === 'spring') ? falling * Math.max(0, dark * 1.4 - 0.4) : 0,
    wet: weather === 'rainy' ? 1 : 0,
    frost: weather === 'snowy' ? 1 : season === 'winter' ? 0.45 : 0,
    litter: weather === 'rainy' ? falling * 0.4 : falling,
    force: weather === 'rainy' ? 0.7 : weather === 'snowy' ? 0.35 : season === 'autumn' ? 0.5 : 0.15,
  };
}
