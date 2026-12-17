// Lookup tables for the V6 staging layer (v6Stage.ts). Pure data, no logic.
import type { V6Aim, V6Element, V6Id } from './v6';
import type { Move } from './battleScript';

/**
 * Force tiers (docs/animation/library/STANDARDS.md §4): `tell` is the warning bell, T0 support, T2 single, T3 row, T4 ultimate,
 * T4s a support ultimate (the cinema of a T4, the warmth of a support: no knock-back, no dark veil, no white flash).
 */
export type Tier = 'tell' | 'T0' | 'T2' | 'T3' | 'T4' | 'T4s';

/** How the body gathers power, by element (a support skill bows). */
export const CAST_MOVE: Record<V6Element, Move> = {
  FIRE: 'cast_roar',
  WATER: 'cast_raise',
  LIGHT: 'cast_raise',
  LIGHTNING: 'cast_charge',
  SELF: 'cast_charge',
  EARTH: 'cast_stomp',
  NATURE: 'cast_sprout',
  METAL: 'cast_coil',
  DARK: 'cast_coil',
  VOID: 'cast_hover',
  SUPPORT: 'cast_bow',
};

/** Back-drop dye. Dark elements use night blue, fire a warm orange, the rest the beat's own colour. */
export const NIGHT_ELEMENTS: readonly V6Element[] = ['LIGHTNING', 'DARK', 'VOID'];
/** A support ultimate dims the stage only for these (a storm over the own team stays a warm light). */
export const NIGHT_SUPPORT: readonly V6Element[] = ['DARK', 'VOID'];
export const TINT_ALPHA = {
  night: { tell: 0.12, T0: 0.08, T2: 0.12, T3: 0.2, T4: 0.45, T4s: 0.2 },
  fire: { tell: 0.1, T0: 0.08, T2: 0.1, T3: 0.13, T4: 0.15, T4s: 0.15 },
  plain: { tell: 0.06, T0: 0.06, T2: 0.06, T3: 0.08, T4: 0.1, T4s: 0.14 },
} as const;

/** A key forced into another tier than the rule gives. */
export const TIER_OVERRIDE: Partial<Record<V6Id, Tier>> = { v6_120_plus: 'T2' };

/** Gap (ms) between two struck units when the aim alone says it. */
export const GAP_BY_AIM: Record<V6Aim, number> = { self: 0, one: 0, ally: 110, team: 110, pair: 90, row: 90, cycle: 90 };

/**
 * Gap per card number, the offset the R3 drawing really uses between two targets (vfx3d/v6 `Cue.row(draw, gap)`; 100 when the score
 * leaves it out). 5, 37, 43 and 120 are the keys the R4 rebuild draws at exactly this gap (120 changes from R3's 100 to 90).
 */
export const GAP_BY_N: Readonly<Record<number, number>> = {
  5: 90, 8: 110, 20: 110, 27: 100, 35: 110, 37: 110, 38: 100, 39: 110, 41: 100, 42: 108, 43: 120,
  44: 100, 45: 110, 46: 100, 47: 110, 49: 91, 50: 100,
  69: 100, 70: 100, 71: 110, 73: 100,
  75: 90, 80: 103, 92: 100, 94: 110,
  102: 111, 105: 100, 112: 98,
  117: 104, 118: 100, 119: 105, 120: 90, 121: 110,
  124: 120, 125: 90, 130: 100, 132: 100,
};
/** Keys whose R3 drawing is not at the table's gap yet (they are rebuilt in R4); the factory test skips them. */
export const GAP_REBUILT: readonly number[] = [120];
