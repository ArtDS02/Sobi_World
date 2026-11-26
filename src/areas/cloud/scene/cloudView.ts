import { CLOUD_PLOT_ART, type FlowerStage } from '../logic/art';
import type { PlotView } from '../logic/derived';
import { PLOTS_PER_TIER } from '../logic/config/content';
import type { RankFrame, SceneryLayer } from '../../../systems/animation/rankScenery';
import { skinArtId, skinBackdropArt, skinTheme } from '../../../core/config/plotSkins';
import { at, CLOUD_LAYOUT, grid, need, scaled, spotsOf } from '../../../core/config/areaLayout';
import { paintBackdrop } from '../../../ui/world/skinBackdrop';

export { skinTheme, skinBackdropArt, paintBackdrop };

// Look of the Cloud scene (design px, depths, colours, motion). What grows where is content and state; these are the drawing
// choices of the scene. Positions are measured on the backdrop (bg_cloud, the owner's mock-up with the interactive parts
// removed — sheet E of batch cloud-04-scene, decision 023): backdrop px × 1.25 − 108 = design x, × 1.25 = design y.
export const CLOUD_DESIGN = { width: 1600, height: 900 } as const;

/** Where the fixed things stand: content/cloud/layout.json (decision 057, B5), moved by drag and drop in the admin. */
const SPOTS = spotsOf(CLOUD_LAYOUT);
const FIELD = grid(need(SPOTS, 'field'));

export const CLOUD_VIEW = {
  columns: 5,
  /** Centre of the first plot and the step between two plots (the cream field of the island). */
  field: FIELD,
  plotSize: { width: 152, height: 108 },
  /**
   * The scale a bed is drawn at. The skins' beds fill their canvas more than the plain one, so beds are drawn a little smaller and
   * the grid is centred on the cream field: every backdrop keeps them off the fences and the grass (owner review 2026-11-16).
   */
  plotScale: 0.88,
  /** Contact shadows on the cloud field and the two grass shelves. */
  bedShadowTint: 0x6a6a9a,
  /** Neutral shadow preview under the bed in the plot lab. */
  shadow: { color: 0x6a6a9a, alpha: 0.26, width: 150, height: 46, dy: 30 },
  skinBedShadowTint: { verdant: 0x586d42, amber: 0x876342, blossom: 0x855d8f, sunset: 0x824e60 } as Partial<Record<string, number>>,
  skinBuildingShadowTint: { crystal: 0x635988, starry: 0x373e6f, moonlit: 0x3d536e, pearl_sea: 0x518985 } as Partial<Record<string, number>>,
  /** Flowers are drawn a little smaller than their canvas so a bloom does not hide the plot above it. */
  flowerScale: 0.88,
  /** Soil centre in source pixels, measured on the plain bed and each existing skin bed. */
  soil: { x: 76, y: 47 },
  skinSoil: {
    verdant: { x: 76, y: 48 },
    pearl_sea: { x: 76, y: 48 },
    crystal: { x: 75, y: 48 },
    starry: { x: 76, y: 48 },
    blossom: { x: 75, y: 51 },
    dew: { x: 76, y: 47 },
    amber: { x: 76, y: 48 },
    moonlit: { x: 76, y: 47 },
    sunset: { x: 77, y: 48 },
  } as Partial<Record<string, { x: number; y: number }>>,
  flowerFit: { width: 91, height: { sprout: 39, grow: 60, ripe: 68, wilt: 55 } satisfies Record<FlowerStage, number> },
  flowerShadow: { color: 0x534d76, alpha: 0.37, width: 24, height: 12, dy: 0 },
  /**
   * Flowers sway in a breeze: each plant its own period and phase, all stirred by one slow gust. Degrees by stage are the whole
   * picture's tilt around its base, used only without WebGL (where flowers cannot bend).
   */
  sway: { sprout: 1.6, grow: 2.6, ripe: 3.4, wilt: 1, periodMs: [2200, 3400], gustMs: 9000, gust: 0.45 },
  /**
   * Flowers bend on their stem (systems/animation/plantBend.ts, owner-approved 2026-11-09), on the sway's rhythm. Degrees are
   * the top's lean by stage; `root` / `stiff` are shares of the picture's height (soil mound that stays put, rigid bloom),
   * `lag` the radians the top trails the stem. Tuned in the admin's "Cây đung đưa" page.
   */
  bend: { rows: 14, root: 0.1, stiff: 0.62, lag: 0.7, sprout: 2.4, grow: 3.8, ripe: 5, wilt: 1.4 },
  /** Feet of the spring and the cauldron on the two grass banks at the left, and their drawing scale. */
  spring: scaled(need(SPOTS, 'spring')),
  cauldron: scaled(need(SPOTS, 'cauldron')),
  /** Wooden label planks (centre). */
  springLabel: at(need(SPOTS, 'springLabel')),
  cauldronLabel: at(need(SPOTS, 'cauldronLabel')),
  plank: { width: 230, height: 84 },
  /** Where the name goes on the plank and on the tier banner (shares of the art, decision 035): right of the painted
   *  cloud, inside the edges; `dy` moves the face down from the art's centre. */
  plankFace: { from: 0.33, to: 0.93, dy: 0, height: 0.56 },
  titleFace: { from: 0.31, to: 0.82, dy: 0.1, height: 0.42 },
  signPx: { plank: [17, 27], title: [18, 30] } as const,
  /**
   * The tier's title banner (centre) on the green knoll under the field, and the arrows that change tier. Raised 26 px from
   * the knoll's centre (decision 031) so the arrows stay clear of the HUD's bottom tray in the smallest window (1024 × 640).
   */
  title: { ...at(need(SPOTS, 'title')), width: 480, height: 183 },
  tierUp: at(need(SPOTS, 'tierUp')),
  tierDown: at(need(SPOTS, 'tierDown')),
  /** Share of the banner's width the title may use (a long tier name shrinks to fit). */
  titleFit: 0.6,
  arrowSize: 78,
  /**
   * The cloud bird: rests (hovering in place) at its perch, now and then flies to a random spot over the island, and goes
   * after the caterpillars one by one. Flight is a smooth curve at `speed` design px per second. With its drawn wing frames
   * (decision 050 (5)) it beats its wings `wingHz` times a second, slowly hovering, fast in flight.
   */
  bird: { ...at(need(SPOTS, 'bird')), size: 116, speed: 230, restMs: [4500, 9000], area: { x0: 520, x1: 1420, y0: 150, y1: 560 }, catchMs: 520, wingHz: { rest: 2.2, fly: 4.5 } },
  /** Decorative caterpillars (no gameplay): one may appear on a growing flower now and then, at most `max` at a time. */
  pest: { everyMs: [9000, 18000], max: 2, width: 30, height: 16, scale: 1.5, artScale: 0.55, noticeMs: 2500 },
  /** Small clouds drifting across the sky behind the island (existing env art), each its own speed and height. */
  drift: [
    { art: 'env_cloud_a', y: 70, scale: 0.55, alpha: 0.9, seconds: 140, start: 0.15 },
    { art: 'env_cloud_c', y: 150, scale: 0.4, alpha: 0.75, seconds: 190, start: 0.62 },
    { art: 'env_cloud_e', y: 820, scale: 0.7, alpha: 0.85, seconds: 165, start: 0.4 },
  ],
  /** The backdrop's own size (scripts/assets/sizes.ts): it is drawn to cover the visible view, centred on the frame. */
  backdrop: { width: 1816, height: 900 },
  /** Until each tier has its own backdrop, a soft colour over the shared one tells them apart (index = tier). */
  tierTints: [0xffffff, 0xffeef8, 0xffe4d0, 0xfff8dc, 0xe0fff0, 0xffe6f0, 0xe8e6ff, 0xdde8ff, 0xfff0c0, 0xf0f8ff],
  /** Sky behind the backdrop (only seen if the image is missing). */
  sky: { dayTop: 0xc4d6f8, dayBottom: 0xffe8f0, nightTop: 0x2a2f5c, nightBottom: 0x6a5a98 },
  /** A plot that is not open yet: a soft blue-grey, half see-through (still clearly not usable). */
  unbuilt: { tint: 0xc9cfdd, alpha: 0.72 },
  /** Hover: plots lift a little and brighten a touch; planks and arrows press up; buildings answer in their own way. */
  hover: { lift: 3, brighten: 1.07, swell: 1.04, ms: 140 },
  /** Changing tier: the field sinks (going up) or rises (going down) and fades, a cloud veil sweeps, the sky shifts. */
  tierMove: { outMs: 240, inMs: 340, shift: 60, sky: 16, veilAlpha: 0.92, veilScale: 1.25, veilBlur: 2, travel: 240 },
  /** The fertiliser drone (decision 028): from the cauldron's bank over each newly fertilised flower, then away. */
  drone: { from: { x: 222, y: 560 }, exit: { x: 1700, y: -120 }, hoverY: 70, speed: 900, dropMs: 260, size: 130, art: 'prop_drone_cloud' },
  /** Idle motion: slow, never in step (each object gets its own period and phase). */
  idle: { bobPx: 5, bobMs: [2600, 3400], swayDeg: 3, flapMs: 1700, brewSwell: 0.035 },
  /** Building hover answers: spring droplets, cauldron bubbles (counts per hover). */
  buildingFx: { drops: 9, dropScale: 1.6, bubbles: 8, bubbleScale: [1.3, 2] },
  /** Depths: sky below everything, then plots, flowers, buildings, signs, badges. */
  depth: { sky: -2000, ground: -1000, drift: -990, plot: 10, building: 30, pest: 40, bird: 3000, veil: 3500, sign: 4000, badge: 5000, night: 6000 },
  label: {
    fontPx: 30,
    fontFamily: '"Baloo 2", system-ui, "Segoe UI", sans-serif',
    color: '#fff8e6',
    stroke: '#7a4a24',
    strokePx: 6,
  },
  titleText: { fontPx: 32, color: '#7a4a24', stroke: '#fff4d6', strokePx: 6 },
  lockedText: { fontPx: 28, color: '#5a4a8a', background: '#fdf4ffe6' },
  badge: { fontPx: 26, color: '#ffffff', background: 0xe0654f, readyBackground: 0x7a62d8, border: 0xffffff, height: 40, minWidth: 44 },
  /** The night wash over the scene. */
  nightAlpha: 0.35,
} as const;

/** The backdrop's rect at scale 1 (design px): as tall as the design frame, centred on it. */
export const CLOUD_BACKDROP_REST = (() => {
  const width = (CLOUD_VIEW.backdrop.width * CLOUD_DESIGN.height) / CLOUD_VIEW.backdrop.height;
  return { x: (CLOUD_DESIGN.width - width) / 2, y: 0, width, height: CLOUD_DESIGN.height };
})();

/**
 * What stays on screen when the camera zooms in so the backdrop fills a window taller than 16:9 (so the picture is not
 * stretched under the beds): the spring, the cauldron and their signs on the left, the same margin on the right, full height.
 */
export const CLOUD_SAFE = { x: 100, y: 0, width: 1400, height: CLOUD_DESIGN.height } as const;

/** Where the plot at `slot` (0..14 of the tier shown) stands (its centre) in design px. */
export function plotCentre(slot: number): { x: number; y: number } {
  const { field, columns } = CLOUD_VIEW;
  return { x: field.x + (slot % columns) * field.stepX, y: field.y + Math.floor(slot / columns) * field.stepY };
}

/** The tier a fresh look at the Cloud opens on: the highest one with an owned plot. */
export const topOwnedTier = (owned: number): number => Math.floor((owned - 1) / PLOTS_PER_TIER);

/** What a click on the canvas was on. */
export type CloudPick =
  | { kind: 'plot'; index: number }
  | { kind: 'locked' }
  | { kind: 'building'; building: 'spring' | 'cauldron' }
  | { kind: 'ground' };

/** The plot index of `slot` on `tier`. */
export const plotIndex = (tier: number, slot: number): number => tier * PLOTS_PER_TIER + slot;

/**
 * The tiers the player may look at: every tier with an owned plot, plus the next closed one (to see what opening it
 * gives), within the content's tier count.
 */
export const viewableTiers = (owned: number, tierCount: number): number =>
  Math.min(tierCount, Math.floor((owned - 1) / PLOTS_PER_TIER) + 1 + (owned % PLOTS_PER_TIER === 0 ? 1 : 0));

/** The picture of a flower at a stage of its growth. */
export function flowerStageOf(view: Pick<PlotView, 'stage' | 'share'>): FlowerStage {
  if (view.stage === 'ripe') return 'ripe';
  if (view.stage === 'wilted') return 'wilt';
  return view.share < 0.5 ? 'sprout' : 'grow';
}

/**
 * Rank scenery of a cloud tier (decision 056), layered over the backdrop and under the plots' field: flower border and
 * stepping stones (rank 2), the tier's landmark (3), lanterns and a small cloud creature (4), a cloud waterfall and a halo (5).
 * Design px; depths sit between the backdrop and the plots.
 */
export const CLOUD_SCENERY: readonly SceneryLayer[] = [
  { kind: 'halo', art: 'scn_cloud_halo', minRank: 5, x: 866, y: 400, depth: -980, additive: true },
  { kind: 'border', art: 'scn_cloud_border', minRank: 2, x: 866, y: 590, depth: 8 },
  { kind: 'path', art: 'scn_cloud_path', minRank: 2, x: 800, y: 640, depth: 9 },
  { kind: 'landmark', art: Array.from({ length: 10 }, (_, i) => `scn_cloud_landmark_${String(i + 1).padStart(2, '0')}`), minRank: 3, x: 1330, y: 330, depth: 12, feet: true, scale: 0.55 },
  { kind: 'lanterns', art: 'scn_cloud_lanterns', minRank: 4, x: 866, y: 232, depth: 9 },
  { kind: 'critter', art: 'scn_cloud_critter', minRank: 4, x: 1100, y: 618, depth: 40 },
  { kind: 'waterfall', art: 'scn_cloud_waterfall', minRank: 5, x: 1500, y: 610, depth: 11, feet: true, scale: 0.7 },
];

/** The art of a plot bed: the cloud tier's skin when it wears one (decision 056), else the plain bed. */
export const bedArt = (skin: string | null | undefined): string => (skin ? skinArtId(skin, 'cloud') : CLOUD_PLOT_ART);

/** The rank frame around a cloud tier's 5 x 3 plots (decision 056): it follows the field, 90 px beside and 70 px above / below the outer plots' centres. */
export const CLOUD_FRAME: RankFrame = { x: FIELD.x - 90, y: FIELD.y - 70, width: 4 * FIELD.stepX + 180, height: 2 * FIELD.stepY + 140, depth: 7 };
