// Where on an object's picture its effect lives, as shares of the picture (centre and half sizes), measured on the pack's own
// pictures (portal: where the lit and unlit pictures differ; spring: the blue pool; gates: the painted curtain). Pure.
import type { Rgb } from './fxPresets';

export interface Spot4 {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

const at = (cx: number, cy: number, rx: number, ry: number): Spot4 => ({ cx, cy, rx, ry });

/** The opening of the ring of stones. `widthOf` = the picture's width (the Deep Forest has its own small ring). */
export const portalSpot = (widthOf: number): Spot4 => (widthOf < 110 ? at(0.4, 0.412, 0.205, 0.23) : at(0.383, 0.462, 0.285, 0.322));

/** The pool and its fall; the shader moves only the blue of the water inside it. */
export const SPRING_SPOT = at(0.43, 0.5, 0.36, 0.33);
/** Where the fall lands: the rings start here. */
export const SPRING_FALL = at(0.47, 0.46, 0.09, 0.17);

/** A puzzle's lit part, by the family its id names. */
export function puzzleSpot(id: string): Spot4 {
  const family: readonly [string, Spot4][] = [
    ['clam', at(0.36, 0.42, 0.2, 0.18)],
    ['brazier', at(0.4, 0.52, 0.17, 0.17)],
    ['wheel', at(0.43, 0.43, 0.34, 0.34)],
    ['rod', at(0.36, 0.43, 0.14, 0.19)],
    ['gear', at(0.42, 0.37, 0.25, 0.28)],
    ['plate', at(0.41, 0.33, 0.33, 0.23)],
    ['_t4_', at(0.41, 0.27, 0.29, 0.17)],
    ['_v4_', at(0.373, 0.62, 0.17, 0.09)],
    ['_s4_', at(0.36, 0.43, 0.14, 0.19)],
    ['_l4_', at(0.4, 0.31, 0.31, 0.22)],
  ];
  const found = family.find(([key]) => id.includes(key));
  return found ? found[1] : at(0.42, 0.4, 0.25, 0.25);
}

export const SHRINE_CRYSTAL = at(0.4, 0.14, 0.13, 0.12);
/** The foot of the shrine and how far the ring on the ground reaches round it (of the picture's width, both ways). */
export const SHRINE_BASE = at(0.4, 0.77, 0.92, 0.36);

export const ELEMENTS = ['FIRE', 'WATER', 'NATURE', 'EARTH', 'DARK', 'METAL', 'LIGHTNING', 'LIGHT'] as const;
export type FxElement = (typeof ELEMENTS)[number];

export const ELEMENT_COLORS: Record<FxElement, Rgb> = {
  FIRE: [255, 130, 50],
  WATER: [110, 205, 255],
  NATURE: [140, 235, 110],
  EARTH: [240, 165, 70],
  DARK: [185, 105, 255],
  METAL: [165, 205, 245],
  LIGHTNING: [190, 165, 255],
  LIGHT: [255, 225, 130],
};

/** A gate's energy: the painted curtain it moves (`curtain`), or else a veil over the whole barrier. */
export interface GateStyle extends Spot4 {
  curtain: boolean;
  /** A false wall: see `wakeAt`. */
  crack: boolean;
  /** A standing beam of light between two slabs. */
  pillar: boolean;
  element: number;
  color: Rgb;
}

const PILLARS = /_(n6_light|r1_light|l4_read)/;

const CURTAINS: readonly [RegExp, Spot4][] = [
  [/_(n3|m2)_water/, at(0.43, 0.53, 0.2, 0.24)],
  [/_t1_water/, at(0.45, 0.44, 0.34, 0.24)],
  [/_(f3_shadow|r2_dark)/, at(0.42, 0.44, 0.22, 0.27)],
  [/_v\d_dark/, at(0.47, 0.5, 0.36, 0.31)],
  [/_r1_light/, at(0.435, 0.39, 0.205, 0.25)],
  [/_n6_light/, at(0.385, 0.44, 0.255, 0.265)],
  [/_l4_read/, at(0.365, 0.46, 0.25, 0.28)],
  [/_(m2|r2)_lightning|_s1_cable/, at(0.46, 0.36, 0.3, 0.26)],
  [/_n4_lightning/, at(0.47, 0.4, 0.18, 0.235)],
  [/_s2_chain/, at(0.375, 0.427, 0.14, 0.19)],
  [/_s4_storm/, at(0.375, 0.455, 0.17, 0.3)],
];

/** A false wall (`look: 'crack'`, decision 045) shows dark cracks from afar; they light up only once the party is about as close as
 * the game's own words for the thing come (px to its tiles), so the light never tells of a secret before the words do. */
const WAKE = { from: 58, full: 40 } as const;
export const wakeAt = (distance: number): number => Math.min(1, Math.max(0, (WAKE.from - distance) / (WAKE.from - WAKE.full)));

/** Null: a gate that names no element. */
export function gateStyle(id: string, element: string | undefined, look: string | undefined): GateStyle | null {
  const index = ELEMENTS.indexOf(element as FxElement);
  if (index < 0) return null;
  const curtain = CURTAINS.find(([key]) => key.test(id));
  return { ...(curtain ? curtain[1] : at(0.45, 0.45, 0.47, 0.42)), curtain: curtain !== undefined, crack: look === 'crack', pillar: PILLARS.test(id), element: index, color: ELEMENT_COLORS[ELEMENTS[index]!] };
}
