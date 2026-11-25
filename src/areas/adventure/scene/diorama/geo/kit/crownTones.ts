// The crown tones of the object kit. The stacked-puff crowns (kit/crown.ts, design5-lookdev.md §A4) take the LOOKDEV tables: five
// tones T1 … T5 per kind and their area shares, measured by k-means on the lookdev pictures' leaf points (lookdev/measure/
// colors.txt), which the `puff` toon material picks by band (toon.ts). The older height ramp (`crownTones`) stays for the hidden
// nook's roof (geo/canopyGeo.ts, unchanged) and the pine (C1b-3b).
import * as THREE from 'three';
import { PALETTE } from '../palette';
import { lin } from './shape';

const smoothstep = (a: number, b: number, x: number) => ((t) => t * t * (3 - 2 * t))(Math.min(1, Math.max(0, (x - a) / (b - a))));

/** The crown tones (linear colours): dark underside, mid, two lights and the sunlit fleck. U4a turns this into a per-map table. */
export interface CrownTones {
  dark: THREE.Color;
  mid: THREE.Color;
  light: THREE.Color;
  top: THREE.Color;
  fleck: THREE.Color;
  /** Height share of the dark underside band (default BAND) and where the light tones begin (default 0.75). */
  band?: number;
  lit?: number;
}

/** Crown palettes: the woods' round crowns (oak, grove; the hidden roof), the canopy's roof, the bushes and the pines. */
export type ToneSet = 'tree' | 'canopy' | 'bush' | 'pine';

/**
 * The leaf tint (linear): the day sun's warm light leaves a leaf's blue near zero, the picture's crowns keep some (measured greens
 * #1f3421–#5e8240, tree_ref.json): a little less red and green, the blue raised by an offset.
 */
export function leafTint(c: THREE.Color): THREE.Color {
  return c.setRGB(c.r * 0.95, c.g * 0.88, c.b * 1.5 + 0.022);
}

/**
 * The tones of the kinds paired with their own picture tree (U3c v3 Chỉ đạo 1; tree_ref.json k-means tones light / mid / dark):
 * canopy ↔ A_cluster #7e9d45 / #4c6c36 / #2a4127, bush ↔ edge_small #769348 / #476b39 / #2c442a, pine ↔ deep_pine #749e51 /
 * #3a7249 / #184538. Each is the picture's tone through the render's measured gain (the soft ramp's steps, its cool dark step, the
 * warm sun: the U3c v2 shots' tones against the vertex tones that drew them, per channel), so the drawn crown lands on the picture;
 * the dark and mid tones' red / blue then turned so the shaded crown's hue meets the picture's dark tone (check 4).
 */
const OWN: Readonly<Record<Exclude<ToneSet, 'tree'>, Readonly<Record<'dark' | 'mid' | 'light' | 'top' | 'fleck', number>>>> = {
  canopy: { dark: 0x323627, mid: 0x597854, light: 0x78a466, top: 0x94b971, fleck: 0xd0e7a5 },
  bush: { dark: 0x495028, mid: 0x5c8067, light: 0x6f986e, top: 0x90b07a, fleck: 0xd0e3b9 },
  // A pine's tiers: dark low, mid, light at the top (the fleck unused, its tiers draw no flecks).
  pine: { dark: 0x47705f, mid: 0x7fbf8b, light: 0xa4d478, top: 0xa4d478, fleck: 0xa4d478 },
};

/** The crown tones of a set, from the measured palette (geo/palette.ts) or the paired picture's tones (OWN). */
export function crownTones(set: ToneSet = 'tree'): CrownTones {
  if (set !== 'tree') {
    const o = OWN[set];
    // The canopy's roof is seen from above, its top most of it: the light tones start higher so the lit share stays the
    // picture's (flecks 0.15 ± 0.06 of the crown, U3c v3 Chỉ đạo 5); the bush's dark band lower (the picture's 0.06 of the crown).
    return { dark: lin(o.dark), mid: lin(o.mid), light: lin(o.light), top: lin(o.top), fleck: lin(o.fleck), lit: set === 'canopy' ? 0.9 : undefined, band: set === 'bush' ? 0.38 : undefined };
  }
  const cool = (hex: number, k: number) => leafTint(lin(hex).lerp(lin(COOL), k));
  // The day sun is warm and the ramp's lit step 1.0: one palette step down per tone and a lean toward the picture's blue-green
  // (measured, tree_ref.json: the crowns' shaded tone #1e3220–#253b28) keep the lit crown from turning olive.
  return { dark: lin(PALETTE.crownDark[2]).multiplyScalar(0.8), mid: cool(PALETTE.crownDark[0], 0.25).lerp(lin(PALETTE.crownMid[0]), 0.5), light: cool(PALETTE.crownLight[0], 0.1), top: cool(PALETTE.crownLight[1], 0.1), fleck: cool(PALETTE.crownLight[2], 0.15) };
}

/** The blue-green the crown tones lean toward. */
const COOL = 0x2a5a48;

/** Height share of the crown's dark underside band (the picture's dark band: 15–30 % of the crown, U3c v2 Chỉ đạo 4). */
const BAND = 0.5;

/** The colour by height share in the crown: < band dark → mid (eased), band–lit mid → light, above lit → top. */
export function toneAt(t: CrownTones, s: number): THREE.Color {
  const band = t.band ?? BAND;
  const lit = t.lit ?? 0.75;
  if (s < band) return t.dark.clone().lerp(t.mid, smoothstep(0, band, s));
  if (s < lit) return t.mid.clone().lerp(t.light, (s - band) / (lit - band));
  return t.light.clone().lerp(t.top, (s - lit) / (1 - lit));
}

/** Kinds with a lookdev table (design5 §A4). */
export type LookKind = 'oak' | 'grove' | 'canopy' | 'pine' | 'sapling' | 'bush' | 'bushL';

/** T1 … T5 (sRGB hex) and their area shares (%) per lookdev picture: L2 (oak), L3 (grove, canopy), L4 (pine), L5 (sapling, bushes). */
export const LOOKDEV: Readonly<Record<'L2' | 'L3' | 'L4' | 'L5', { hex: readonly number[]; share: readonly number[] }>> = {
  L2: { hex: [0xb6cb4b, 0x89af46, 0x699644, 0x4c7943, 0x375c42], share: [19, 21, 16, 20, 25] },
  L3: { hex: [0xb3c950, 0x8cb149, 0x679047, 0x4f7646, 0x3b5e42], share: [10, 17, 22, 28, 23] },
  L4: { hex: [0xa2be5f, 0x79a459, 0x608e58, 0x447951, 0x35634c], share: [8, 13, 19, 26, 34] },
  L5: { hex: [0xacbd47, 0x8aa742, 0x698b3e, 0x4c6b38, 0x314a2d], share: [18, 21, 23, 24, 14] },
};
/** Which picture's table a kind takes. */
export const LOOK_OF: Readonly<Record<LookKind, keyof typeof LOOKDEV>> = { oak: 'L2', grove: 'L3', canopy: 'L3', pine: 'L4', sapling: 'L5', bush: 'L5', bushL: 'L5' };
/** The inner ink (design5 §A2.6, ≈ L* 24) and the bark's two tones (k-means 2 on the L1 / L2 trunks, C1b/v3a/puffs.json). */
export const PUFF_INK = 0x263429;
export const BARK_LOOK: readonly [number, number] = [0xa2794c, 0x664f40];

/**
 * A table colour (sRGB hex) as the linear colour the `puff` material writes: the neutral tone mapping's toe taken back in (it
 * takes up to 0.04 off every channel by the lowest one; the kit sheet draws without the game's toe undo, look.ts uToe), so the
 * sheet shot lands on the table. The game's frame undoes the toe itself, a little lighter there (≤ 0.04 a channel).
 */
export function preGraded(hex: number): THREE.Color {
  const c = lin(hex);
  const m = Math.min(c.r, c.g, c.b);
  const x = m >= 0.04 ? m + 0.04 : Math.sqrt(Math.max(0, m) / 6.25);
  const off = x - m;
  return c.setRGB(c.r + off, c.g + off, c.b + off);
}

/** The five tones (linear, pre-graded) and the ink of a kind's lookdev table. */
export function lookdevTones(kind: LookKind): { tones: THREE.Color[]; ink: THREE.Color } {
  return { tones: LOOKDEV[LOOK_OF[kind]].hex.map(preGraded), ink: preGraded(PUFF_INK) };
}
