import { GAME_FONT_FAMILY } from '../../../ui/gameFont';
import type { CropStage } from '../logic/art';
import { PLOTS_PER_ZONE, ZONE_COUNT, type BuildingId } from '../logic/config/content';
import type { PlotView } from '../logic/derived';
import { GARDEN_LAYOUT, grid, need, scaled, spotsOf } from '../../../core/config/areaLayout';
import type { RankFrame, SceneryLayer } from '../../../systems/animation/rankScenery';

// Look of the Garden scene (design px, depths, colours, motion). What grows where is content and state; these are the
// drawing choices of the scene. Positions are measured on the backdrop (bg_garden, the owner's mock-up with the
// interactive parts removed — sheet E of garden-01-scene, GĐ14): backdrop px − 106 = design x, design y = backdrop y.
/** What a click on the canvas was on. */
export type GardenPick =
  | { kind: 'plot'; index: number }
  | { kind: 'locked' }
  | { kind: 'building'; building: BuildingId | 'sprinkler' }
  | { kind: 'ground' };

export const GARDEN_DESIGN = { width: 1600, height: 900 } as const;

/** Where the fixed things stand: content/garden/layout.json (decision 057, B5), moved by drag and drop in the admin. */
const SPOTS = spotsOf(GARDEN_LAYOUT);
const FIELD = grid(need(SPOTS, 'field'));

export const GARDEN_VIEW = {
  columns: 6,
  /** Centre of the first plot and the step between two plots: four rows of six fill the lawn inside the path. */
  field: FIELD,
  /**
   * Plot art canvas and the scale it is drawn at. Four rows of six stay inside the lawn, the last row clear of the
   * wooden sign at the bottom left (Garden style trial: beds a quarter bigger than before, owner's choice).
   */
  plotSize: { width: 152, height: 108 },
  plotScale: 1,
  /** How much of a bed's height may touch the ground, for the shadow along its foot (ui/world/contactShadow.ts). */
  bedShadowReach: 0.5,
  /** The same for the workshops and the sprinkler. */
  buildingShadowReach: 0.34,
  /** A watered bed of a skin: the same bed as the dry one, a little darker (one skin = one bed shape, owner review 2026-11-16). */
  skinWetTint: 0xc8bcb2,
  /** Dry soil under the rain: darker, though not yet watered. */
  rainSoilTint: 0xd6ccc6,
  /** The shared crop drawing scale. Crop art has no soil: the bed supplies it. */
  cropScale: 0.86,
  /**
   * The middle of a bed's soil, design px from the bed's centre (measured on plot_soil: the soil is a 100 × 50 diamond).
   * Everything on a bed is laid out from this point.
   */
  soilCentre: { x: -1, y: 0 },
  // Soil centres measured on the 152 × 108 sprites, relative to the middle of the canvas.
  skinSoilCentres: {
    verdant: { x: -2, y: -5 },
    pearl_sea: { x: -1, y: -6 },
    crystal: { x: 0, y: -6 },
    starry: { x: -1, y: -3 },
    blossom: { x: -1, y: -6 },
    dew: { x: -2, y: -2 },
    amber: { x: -1, y: -4 },
    moonlit: { x: -1, y: -7 },
    sunset: { x: -1, y: -5 },
  } as Partial<Record<string, { x: number; y: number }>>,
  /**
   * How far below the soil's middle a crop's lowest point stands, by the width of its foot: a single stem stands in the
   * middle, a broad plant reaches a little to the front so that its footprint is centred.
   */
  cropDrop: { perFoot: 0.13, min: 2, max: 9 },
  /** These sprawl or sit round on the ground in every stage but the sprout: centred by their whole width. */
  sprawlingCrops: ['crop_cabbage', 'crop_pumpkin', 'crop_watermelon', 'crop_sweet_potato'],
  /**
   * The soft shadow of a crop (ui/world/plotShadow.ts), so it does not look pasted on the soil. It always lies on the
   * middle of the bed's soil, shaped like the soil (2:1); only its width grows with the plant (a share of the painted
   * width), and `maxWidth` keeps it inside the frame. Design px.
   */
  cropShadow: { color: 0x241206, alpha: 0.5, perCrown: 0.75, minWidth: 26, maxWidth: 60, flat: 0.5 },
  /**
   * The largest a crop's painted part may be, in its art px (width, and height by stage), so the bed's front frame stays
   * visible around it. `narrow` caps the plants that would still cover their bed.
   */
  cropFit: { width: 94, narrow: { crop_cabbage: 76, crop_pumpkin: 84, crop_watermelon: 84, crop_sweet_potato: 84 } as Readonly<Record<string, number>>, height: { sprout: 52, grow: 88, ripe: 112, wilt: 82 } satisfies Record<CropStage, number> },
  /** Feet of the workshops and the sprinkler on the empty grass spots of the backdrop, and their drawing scale. */
  mill: scaled(need(SPOTS, 'mill')),
  composter: scaled(need(SPOTS, 'composter')),
  sprinkler: scaled(need(SPOTS, 'sprinkler')),
  /**
   * Crops sway in a breeze: each plant its own period and phase, all stirred by one slow gust. Degrees by stage are the whole
   * picture's tilt around its base, used only without WebGL (where crops cannot bend).
   */
  sway: { sprout: 1.4, grow: 2.2, ripe: 2.8, wilt: 0.8, periodMs: [2400, 3600], gustMs: 9000, gust: 0.4 },
  /**
   * Crops bend on their stem (systems/animation/plantBend.ts, owner-approved 2026-11-09), on the sway's rhythm: the soil mound
   * (`root`, share of the picture's height) stays put, the top from `stiff` up turns without bending, and trails the stem by
   * `lag` radians. Degrees are the top's lean by stage (the Cloud's, scaled to the Garden's calmer sway). Tuned in the admin's
   * "Cây đung đưa" page.
   */
  bend: { rows: 14, root: 0.04, stiff: 0.62, lag: 0.7, sprout: 2.1, grow: 3.3, ripe: 4.2, wilt: 1.2 },
  /** Changing zone (decision 028): the field slides out sideways and the next one slides in. */
  zoneMove: { px: 420, outMs: 260, inMs: 380 },
  /**
   * The sprinkler at work: a burst of drops from its head every `everyMs`, and now and then a light mist on a few watered
   * plots of the zone on screen.
   */
  spray: { everyMs: 1500, drops: 7, reach: [60, 120], headY: 0.93, mistEveryMs: 3200, mistPlots: 2 },
  /** The sprinkler grows with its level: its art per level when painted, else the base art drawn a little bigger. */
  sprinklerGrow: 0.07,
  // Tier 2–7 sprites stand inside the right-hand fence, clear of the Garden menu button.
  sprinklerTierInset: 40,
  // The weathered skins put the stake on the grass below the fence and the upper bushes.
  sprinklerSkinDrop: 45,
  // Nozzle centres in the tier sprite canvases, measured from the top left.
  sprinklerTierNozzles: {
    2: { x: 97 / 140, y: 58 / 220 },
    3: { x: 70 / 140, y: 39 / 220 },
    4: { x: 70 / 140, y: 36 / 220 },
    5: { x: 70 / 140, y: 104 / 220 },
    6: { x: 70 / 140, y: 104 / 220 },
    7: { x: 70 / 140, y: 74 / 220 },
  } as Partial<Record<number, { x: number; y: number }>>,
  /** A soft colour over the backdrop per zone, so each zone feels its own (index = zone). */
  zoneTints: [0xffffff, 0xfff1d2, 0xffe6d2, 0xe4f5e0, 0xfff6b8, 0xe0d4a8, 0xffd3dc, 0xffddb0, 0xe0e3f8, 0xc4e8f0],
  /** Garden life (decision 029): Farm animals strolling the path around the field. */
  life: {
    /** Flowers painted on the backdrop that butterflies visit besides the crops. */
    flowers: [
      { x: 430, y: 548 },
      { x: 794, y: 580 },
      { x: 1016, y: 588 },
      { x: 1278, y: 582 },
      { x: 590, y: 690 },
      { x: 1190, y: 690 },
      { x: 150, y: 170 },
    ],
    path: [
      { x: 385, y: 222 },
      { x: 1492, y: 222 },
      { x: 1492, y: 662 },
      { x: 385, y: 662 },
    ],
    behindBelowY: 250,
    critters: [
      { art: 'prop_animal_hen_cream', faceRight: true, height: 54, speed: 42, start: 0.1 },
      { art: 'prop_animal_duck', faceRight: true, height: 58, speed: 34, start: 0.55 },
    ],
    stretch: [0.04, 0.12],
    restMs: [1800, 5200],
    peckChance: 0.6,
  },
  /** A harvest: the crop's icon flies to the bag button (top right) and "+n" rises over the plot. */
  harvestFly: { to: { x: 1450, y: 36 }, ms: 760, icon: 64, textPx: 30, color: '#ffffff', stroke: '#6b4423' },
  /** A crop that just ripened hops and sparkles once. */
  ripen: { sparkles: 7, hop: 1.16 },
  /** The fertiliser drone (decision 028): flies from the composter over each newly fertilised plot, then away. */
  drone: { from: { x: 165, y: 470 }, exit: { x: 1700, y: -120 }, hoverY: 70, speed: 900, dropMs: 260, size: 130, art: 'prop_drone_garden' },
  /** The backdrop's own size (scripts/assets/sizes.ts): it is drawn to cover the visible view, centred on the frame. */
  backdrop: { width: 1812, height: 900 },
  /** Sky behind the backdrop (only seen while the image loads or if it is missing). */
  sky: { top: 0xa8d6f0, bottom: 0xe9f6ff },
  /** Depths: sky, backdrop, then the field (plots and crops), buildings, effects, the drone, tips and badges. */
  depth: { sky: -2000, ground: -1000, plot: 10, building: 30, fx: 60, drone: 80, badge: 5000 },
  /** Unbuilt workshops are drawn greyer. */
  unbuiltTint: 0x8c8c8c,
  label: {
    fontPx: 24,
    fontFamily: GAME_FONT_FAMILY,
    color: '#7a4f2a',
  },
  badge: { fontPx: 26, color: '#ffffff', background: 0xe0654f, readyBackground: 0x4aa86b },
  /** Hover: buildings swell a touch (plots do not: owner's ask). */
  hover: { swell: 1.04, ms: 140 },
} as const;

/** Where slot `slot` of a zone stands (its centre) in design px. */
export function plotCentre(slot: number): { x: number; y: number } {
  const { field, columns } = GARDEN_VIEW;
  return { x: field.x + (slot % columns) * field.stepX, y: field.y + Math.floor(slot / columns) * field.stepY };
}

/** The plot index of slot `slot` on zone `zone`. */
export const plotIndex = (zone: number, slot: number): number => zone * PLOTS_PER_ZONE + slot;

/**
 * Slots drawn on a zone: the owned ones plus the next row's worth as locked ground (up to `max`). A zone not opened yet
 * opens whole, so it shows every slot locked.
 */
export const slotsToDraw = (ownedInZone: number, max: number): number =>
  ownedInZone <= 0 ? max : Math.min(max, Math.ceil((ownedInZone + 1) / GARDEN_VIEW.columns) * GARDEN_VIEW.columns);

/** The picture of a crop at a stage of its growth. */
export function cropStageOf(view: Pick<PlotView, 'stage' | 'share'>): CropStage {
  if (view.stage === 'ripe') return 'ripe';
  if (view.stage === 'wilted') return 'wilt';
  return view.share < 0.5 ? 'sprout' : 'grow';
}

/** The landmark picture of zone `z`: one of its own per zone (decision 088). */
export const sceneryForZone = (z: number): string => `scn_garden_landmark_${String(z + 1).padStart(2, '0')}`;

/**
 * Rank scenery of a garden zone (decision 056), over the backdrop and under the plots: a fence and stepping stones (rank 2),
 * the zone's landmark (3), lanterns and a small creature (4), an old tree and a village market (5). Design px.
 */
export const GARDEN_SCENERY: readonly SceneryLayer[] = [
  { kind: 'tree', art: 'scn_garden_oldtree', minRank: 5, x: 330, y: 560, depth: 7, feet: true, scale: 0.8 },
  { kind: 'fence', art: 'scn_garden_fence', minRank: 2, x: 895, y: 610, depth: 8 },
  { kind: 'path', art: 'scn_garden_path', minRank: 2, x: 895, y: 690, depth: 9 },
  { kind: 'landmark', art: Array.from({ length: ZONE_COUNT }, (_, z) => sceneryForZone(z)), minRank: 3, x: 1400, y: 690, depth: 12, feet: true, scale: 0.7 },
  { kind: 'lanterns', art: 'scn_garden_lanterns', minRank: 4, x: 895, y: 232, depth: 9 },
  { kind: 'critter', art: 'scn_garden_critter', minRank: 4, x: 700, y: 650, depth: 40 },
  { kind: 'market', art: 'scn_garden_market', minRank: 5, x: 1180, y: 800, depth: 12, feet: true, scale: 0.7 },
];

/** The rank frame around a garden zone's 6 x 4 plots (decision 056): it follows the field, 100 px beside and 60 px above / below the outer plots' centres. */
export const GARDEN_FRAME: RankFrame = { x: FIELD.x - 100, y: FIELD.y - 60, width: 5 * FIELD.stepX + 200, height: 3 * FIELD.stepY + 120, depth: 7 };
