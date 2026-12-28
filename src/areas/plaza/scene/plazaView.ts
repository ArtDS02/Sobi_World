// Look of the plaza scene (design px, depths, tints). The layout (positions, sizes) is content; these
// are drawing choices of the scene.
import { GAME_FONT_FAMILY } from '../../../ui/gameFont';
export const PLAZA_VIEW = {
  /** Sky and grass rectangles extend this many frame widths so a wide window never shows the edge. */
  bleed: 3,
  /** The grass starts this far above the walk area's top edge. */
  horizonAbove: 90,
  skyDepth: -10_000,
  groundDepth: -9_000,
  /** Outline of a painted ellipse (the cobbled square, the shore). */
  edgeWidth: 6,
  /** Pixels with alpha above this count as a hit on a door. */
  hitAlpha: 20,
  /** Data key marking a door image (or its name plank) for pointer picking. */
  doorData: 'plazaDoor',
  /** Data key keeping a door's drawn scale (the hover swells from it). */
  baseScaleData: 'plazaBaseScale',
  /** Hover over a door: it swells this much from its foot. */
  hover: { swell: 1.025, ms: 220 },
  /** Ground contact for the base-less painted entrances and scenery. */
  contact: {
    tint: 0x586d39,
    reach: {
      prop_portal_gate: 0.31,
      prop_garden_gate: 0.37,
      prop_sea_dock: 0.25,
      prop_sky_tree: 0.25,
      prop_farm_yard: 0.38,
      prop_plaza_sign: 0.1,
      prop_main_house: 0.24,
      prop_fountain: 0.19,
      prop_order_board: 0.16,
      prop_plaza_lamp: 0.13,
      prop_plaza_bench: 0.39,
      prop_plaza_planter: 0.33,
      prop_plaza_rock: 0.3,
      prop_plaza_tree_round: 0.11,
      prop_plaza_tree_pine: 0.1,
      prop_plaza_bush: 0.14,
      prop_plaza_flowerbed: 0.2,
      prop_animal_sheep: 0.08,
    } as Partial<Record<string, number>>,
  },
  closedTint: 0xaeb2bf,
  /** A fallback art of another shape is drawn this much smaller than the placement's width (the square old signboard vs the wide plank). */
  fallbackScale: { prop_signboard: 0.72 } as Record<string, number>,
  /** The padlock on a closed door: size, and where on the art (share of its height from the top). */
  lock: { size: 72, at: 0.35 },
  /** Door name under its art (same plate as the farm's object labels). */
  label: {
    fontPx: 24,
    fontFamily: GAME_FONT_FAMILY,
    color: '#7a4f2a',
    background: '#fff6e6',
    padX: 10,
    padY: 3,
    offsetY: 6,
  },
} as const;

/** The ground texture: which sheet tiles are painted where, and the colours around them. */
export const PLAZA_GROUND = {
  grassTiles: ['env_tile_grass_a', 'env_tile_grass_b', 'env_tile_grass_c', 'env_tile_grass_d'],
  /** How strongly a grass tile is laid over the average grass colour (0..1). */
  tileStrength: 0.55,
  dirtTile: 'env_tile_dirt',
  waterTile: 'env_tile_water',
  /** Grass blades drawn at the edge of a path, and the colour of that fringe. */
  pathEdge: '#6fae4a',
  pathEdgePx: 7,
  /** Stones of the square: colours, size range (px) and the mortar between them. */
  stones: { colors: ['#d8d3c2', '#cbc5b0', '#bdb7a2', '#d2cdb9', '#c2bca6'], mortar: '#a39c85', minW: 24, maxW: 40, minH: 17, maxH: 26 },
  /** Foam at the water's edge. */
  foam: '#ffffff',
  seed: 20260507,
} as const;
