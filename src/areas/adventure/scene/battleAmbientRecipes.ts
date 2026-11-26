// The recipes of the battle air (battleAmbient.ts, decision 063, fx-polish U7): each zone style drifts at least two shared fx shapes
// (fxTextures.ts) so a frame names the zone at a glance: green and amber leaves with warm pollen in the forest, snowflakes cut by wind
// streaks in the mountains, violet / cyan sparks over dry leaves in the ruins, rising bubbles and spray streaks on the coast. Counts are
// for the "full" effects level and stay light (design §G.1: about 30 moving things a frame at most). Presentation only.
import { FX_BUBBLE, FX_FLAKE, FX_LEAF, FX_MOTE, FX_SPARK4, FX_STREAK } from '../../../ui/world/fxTextures';

export type AmbientStyle = 'forest' | 'mountain' | 'ruins' | 'coast' | 'motes';

export interface AmbientRecipe {
  /** A shared fx texture key, tinted with one of `tints`. */
  tex: string;
  tints: readonly number[];
  /** How many at "full" (light: about half, off: none). */
  count: number;
  /** Longest side in design px of a near fleck (a far one is ×0.55 of it), speed in px / s (x: wind, y: + falls, - rises), sway in px, alpha. */
  size: readonly [number, number];
  vx: readonly [number, number];
  vy: readonly [number, number];
  sway: readonly [number, number];
  alpha: readonly [number, number];
  /** Degrees / s of turning, either way; `lean` instead keeps the shape along its flight (streaks). */
  spin: number;
  lean?: boolean;
  /** Drawn with a thin rim one tone darker (battleAmbientTextures.ts), so it reads on a pale painting. */
  rim?: boolean;
  /** A glint: it shows in short soft pulses (at most about one a second, staggered), only at "full"; steady and faint below it. */
  pulse?: boolean;
  /** Where it starts, as shares of the view height (glints sit on the sea); absent: anywhere. */
  rows?: readonly [number, number];
  /** Additive blend: only for things that give light (pollen, sparks, glints). */
  add: boolean;
}

/** The two depth bands of the air: a far one smaller, slower and fainter, a near one at full size. */
export const BANDS = {
  far: { size: 0.55, alpha: 0.6, speed: 0.6, share: 0.55, depth: -901 },
  near: { size: 1, alpha: 1, speed: 1, share: 0.45, depth: -900 },
} as const;

// The zone paintings are pale and pastel: the flecks are painted in mid tones with a darker rim (normal blend) so a few slow ones
// read at a glance (light means few and slow, not invisible); additive light is kept for the coast's few sun glints on the sea.
export const RECIPES: Record<AmbientStyle, readonly AmbientRecipe[]> = {
  forest: [
    { tex: FX_LEAF, tints: [0x4f9a2c, 0x76b436, 0xd0952a, 0xbf6024], count: 12, size: [30, 38], vx: [8, 22], vy: [18, 34], sway: [14, 30], alpha: [0.8, 0.9], spin: 80, rim: true, add: false },
    { tex: FX_SPARK4, tints: [0xf0bc2a, 0xf5cc40], count: 8, size: [24, 30], vx: [-5, 6], vy: [-12, -4], sway: [8, 20], alpha: [0.8, 0.9], spin: 20, rim: true, add: false },
  ],
  mountain: [
    { tex: FX_FLAKE, tints: [0xffffff, 0xeef5fc, 0xe2ecf7], count: 16, size: [24, 30], vx: [18, 38], vy: [22, 42], sway: [10, 24], alpha: [0.8, 0.9], spin: 35, rim: true, add: false },
    { tex: FX_STREAK, tints: [0xf6f9fc, 0xe4ecf3], count: 5, size: [90, 130], vx: [120, 170], vy: [4, 12], sway: [2, 6], alpha: [0.3, 0.42], spin: 0, lean: true, add: false },
  ],
  ruins: [
    { tex: FX_SPARK4, tints: [0x9468e0, 0x4fb0e0, 0xb48cff, 0x6cc8f0], count: 15, size: [32, 42], vx: [-6, 6], vy: [-24, -10], sway: [8, 22], alpha: [0.8, 0.9], spin: 25, rim: true, add: false },
    { tex: FX_MOTE, tints: [0xa784f0, 0x7cc4ec], count: 6, size: [26, 34], vx: [-4, 4], vy: [-16, -6], sway: [6, 16], alpha: [0.3, 0.4], spin: 0, add: false },
  ],
  coast: [
    { tex: FX_BUBBLE, tints: [0x5fb2e0, 0x4aa2d6, 0x7cc4ea], count: 13, size: [30, 38], vx: [-5, 8], vy: [-24, -10], sway: [8, 18], alpha: [0.85, 0.95], spin: 0, add: false },
    { tex: FX_STREAK, tints: [0xffffff, 0xe6f6ff], count: 5, size: [70, 100], vx: [70, 120], vy: [-6, 3], sway: [3, 8], alpha: [0.45, 0.6], spin: 0, lean: true, add: false },
    { tex: FX_SPARK4, tints: [0xfff3c4], count: 5, size: [18, 24], vx: [-3, 3], vy: [-1, 1], sway: [3, 8], alpha: [0.75, 0.9], spin: 10, pulse: true, rows: [0.46, 0.62], add: true },
  ],
  motes: [
    { tex: FX_SPARK4, tints: [0xf2c64a, 0xf5d870], count: 10, size: [14, 20], vx: [-6, 8], vy: [-10, 6], sway: [8, 20], alpha: [0.8, 0.9], spin: 20, rim: true, add: false },
    { tex: FX_MOTE, tints: [0xfff3b0], count: 6, size: [10, 16], vx: [-4, 6], vy: [-8, 4], sway: [6, 14], alpha: [0.25, 0.45], spin: 0, add: true },
  ],
};

/** The style that goes with a zone's painting (`bg_adventure_forest`...); the Rift paints the ruins. */
export function styleOfBackdrop(backdrop: string): AmbientStyle {
  for (const s of ['forest', 'mountain', 'ruins', 'coast'] as const) if (backdrop.includes(s)) return s;
  return 'motes';
}
