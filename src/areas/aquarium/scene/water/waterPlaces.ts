// What is painted where in the five backdrops (measured in px of the 1800 × 900 pictures, see aquariumView.ts for the design frame):
// the water line, the sand, the plants that sway, the lights that glow after dark, where bubbles leave the bottom. Pure data.

/** How a painted region moves: rooted at its foot, hanging from its top, or drifting as a whole (the whale). */
export type SwayKind = 'rooted' | 'hanging' | 'drifting';

export interface SwayRegion {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  /** Largest shift, px. */
  px: number;
  kind?: SwayKind;
}

export interface PaintedLight {
  x: number;
  y: number;
  r: number;
  color: number;
  strength: number;
}

export interface WaterPlace {
  /** The painted water line (null: no surface in the picture, the deep sea). */
  surface: number | null;
  /** Where the sea meets the sky. */
  horizon: number;
  /** Where the bottom begins (caustics lie on it from here down). */
  floor: number;
  /** The glass the water is in (centre, half sizes), or null = the whole width. */
  glass: { x: number; y: number; hx: number; hy: number } | null;
  /** Where the light comes from (x), and a sun painted in the picture that turns into the moon at night. */
  light: { x: number; painted?: { y: number; r: number } };
  /** Where the moon stands in an open painted sky. */
  moon: { x: number; y: number; r: number } | null;
  /** The boards of a dry foreground: they get wet and take snow (null = none). */
  dryGround: number | null;
  sway: readonly SwayRegion[];
  /** At most 12. */
  lights: readonly PaintedLight[];
  vents: readonly { x: number; y: number }[];
}

const AMBER = 0xffc777;
const ROSE = 0xff9fc4;
const VIOLET = 0xa99bff;
const AQUA = 0x86e6ff;

export const WATER_PLACES: readonly WaterPlace[] = [
  {
    surface: 288,
    horizon: 312,
    floor: 530,
    glass: { x: 898, y: 418, hx: 486, hy: 200 },
    light: { x: 860 },
    moon: { x: 850, y: 96, r: 25 },
    dryGround: 690,
    sway: [
      { x0: 440, y0: 310, x1: 575, y1: 560, px: 9 },
      { x0: 620, y0: 435, x1: 735, y1: 535, px: 5 },
      { x0: 1040, y0: 470, x1: 1190, y1: 545, px: 4 },
      { x0: 1180, y0: 330, x1: 1350, y1: 560, px: 9 },
    ],
    lights: [
      { x: 237, y: 250, r: 230, color: AMBER, strength: 0.85 },
      { x: 1765, y: 450, r: 260, color: AMBER, strength: 0.9 },
      { x: 135, y: 345, r: 90, color: AMBER, strength: 0.6 },
      { x: 898, y: 230, r: 520, color: 0xdff6ff, strength: 0.5 },
    ],
    vents: [{ x: 760, y: 545 }, { x: 1085, y: 552 }],
  },
  {
    surface: 341,
    horizon: 203,
    floor: 590,
    glass: null,
    light: { x: 860 },
    moon: { x: 830, y: 92, r: 27 },
    dryGround: null,
    sway: [
      { x0: 195, y0: 75, x1: 390, y1: 240, px: 5 },
      { x0: 215, y0: 350, x1: 500, y1: 670, px: 11 },
      { x0: 480, y0: 505, x1: 700, y1: 690, px: 7 },
      { x0: 1150, y0: 510, x1: 1380, y1: 690, px: 7 },
      { x0: 1370, y0: 350, x1: 1690, y1: 670, px: 11 },
    ],
    lights: [
      { x: 612, y: 302, r: 130, color: ROSE, strength: 0.55 },
      { x: 1135, y: 296, r: 130, color: ROSE, strength: 0.55 },
    ],
    vents: [{ x: 715, y: 690 }, { x: 1190, y: 700 }, { x: 420, y: 660 }],
  },
  {
    surface: 297,
    horizon: 215,
    floor: 575,
    glass: null,
    light: { x: 910 },
    moon: { x: 890, y: 74, r: 27 },
    dryGround: null,
    sway: [
      { x0: 0, y0: -60, x1: 800, y1: 200, px: 4 },
      { x0: 1350, y0: 5, x1: 1580, y1: 205, px: 6 },
      { x0: 270, y0: 295, x1: 460, y1: 560, px: 12 },
      { x0: 430, y0: 460, x1: 700, y1: 670, px: 8 },
      { x0: 1220, y0: 470, x1: 1380, y1: 670, px: 7 },
      { x0: 1410, y0: 295, x1: 1610, y1: 520, px: 12 },
      { x0: 0, y0: 600, x1: 180, y1: 800, px: 6 },
      { x0: 215, y0: 515, x1: 395, y1: 650, px: 4 },
      { x0: 1490, y0: 520, x1: 1640, y1: 660, px: 4 },
    ],
    lights: [
      { x: 295, y: 585, r: 170, color: ROSE, strength: 0.75 },
      { x: 1555, y: 600, r: 180, color: ROSE, strength: 0.75 },
      { x: 412, y: 628, r: 150, color: VIOLET, strength: 0.85 },
      { x: 60, y: 550, r: 150, color: VIOLET, strength: 0.6 },
      { x: 160, y: 500, r: 150, color: 0xffd68a, strength: 0.5 },
      { x: 1760, y: 600, r: 150, color: 0xffd68a, strength: 0.5 },
    ],
    vents: [{ x: 770, y: 650 }, { x: 1235, y: 690 }, { x: 420, y: 610 }],
  },
  {
    surface: 294,
    horizon: 252,
    floor: 600,
    glass: null,
    light: { x: 1014, painted: { y: 207, r: 32 } },
    moon: null,
    dryGround: null,
    sway: [
      { x0: 280, y0: 0, x1: 420, y1: 175, px: 5, kind: 'hanging' },
      { x0: 1490, y0: 0, x1: 1580, y1: 130, px: 4, kind: 'hanging' },
      { x0: 20, y0: 290, x1: 215, y1: 740, px: 12 },
      { x0: 205, y0: 295, x1: 440, y1: 540, px: 12 },
      { x0: 420, y0: 510, x1: 650, y1: 700, px: 8 },
      { x0: 1290, y0: 480, x1: 1410, y1: 660, px: 7 },
      { x0: 1395, y0: 300, x1: 1640, y1: 650, px: 13 },
      { x0: 1690, y0: 295, x1: 1830, y1: 560, px: 11 },
      { x0: 360, y0: 750, x1: 640, y1: 930, px: 9 },
      { x0: 1320, y0: 750, x1: 1610, y1: 930, px: 9 },
    ],
    lights: [
      { x: 1655, y: 645, r: 240, color: 0xffc4ee, strength: 0.95 },
      { x: 450, y: 710, r: 120, color: AMBER, strength: 0.7 },
      { x: 1370, y: 715, r: 120, color: AQUA, strength: 0.65 },
      { x: 30, y: 600, r: 150, color: VIOLET, strength: 0.75 },
      { x: 205, y: 705, r: 110, color: VIOLET, strength: 0.6 },
      { x: 1770, y: 640, r: 170, color: VIOLET, strength: 0.75 },
      { x: 200, y: 490, r: 150, color: ROSE, strength: 0.6 },
      { x: 383, y: 660, r: 110, color: ROSE, strength: 0.6 },
    ],
    vents: [{ x: 800, y: 660 }, { x: 1610, y: 610 }, { x: 560, y: 700 }],
  },
  {
    surface: null,
    horizon: -700,
    floor: 640,
    glass: null,
    light: { x: 900 },
    moon: null,
    dryGround: null,
    sway: [
      { x0: 740, y0: 70, x1: 1440, y1: 360, px: 13, kind: 'drifting' },
      { x0: 490, y0: 150, x1: 680, y1: 260, px: 10, kind: 'drifting' },
      { x0: 185, y0: 345, x1: 285, y1: 490, px: 7, kind: 'hanging' },
      { x0: 1665, y0: 430, x1: 1790, y1: 570, px: 8, kind: 'hanging' },
      { x0: 1370, y0: 515, x1: 1435, y1: 600, px: 5, kind: 'hanging' },
      { x0: 80, y0: 60, x1: 320, y1: 280, px: 6 },
      { x0: 0, y0: 310, x1: 185, y1: 560, px: 11 },
      { x0: 270, y0: 370, x1: 440, y1: 715, px: 12 },
      { x0: 1500, y0: 230, x1: 1720, y1: 590, px: 13 },
      { x0: 1710, y0: 140, x1: 1840, y1: 430, px: 12 },
      { x0: 580, y0: 750, x1: 760, y1: 930, px: 5 },
    ],
    lights: [
      { x: 1587, y: 238, r: 250, color: AMBER, strength: 1 },
      { x: 232, y: 385, r: 210, color: VIOLET, strength: 1 },
      { x: 1718, y: 475, r: 220, color: VIOLET, strength: 1 },
      { x: 1400, y: 545, r: 130, color: VIOLET, strength: 0.85 },
      { x: 175, y: 612, r: 190, color: ROSE, strength: 0.9 },
      { x: 388, y: 782, r: 220, color: ROSE, strength: 0.95 },
      { x: 1582, y: 655, r: 210, color: ROSE, strength: 0.95 },
      { x: 1745, y: 620, r: 150, color: AQUA, strength: 0.7 },
      { x: 300, y: 640, r: 140, color: AQUA, strength: 0.65 },
      { x: 540, y: 780, r: 130, color: VIOLET, strength: 0.6 },
      { x: 1640, y: 810, r: 150, color: VIOLET, strength: 0.65 },
      { x: 60, y: 210, r: 170, color: VIOLET, strength: 0.6 },
    ],
    vents: [{ x: 560, y: 700 }, { x: 1130, y: 700 }, { x: 1490, y: 640 }],
  },
];

export const waterPlace = (level: number): WaterPlace => WATER_PLACES[Math.min(WATER_PLACES.length, Math.max(1, level)) - 1]!;
