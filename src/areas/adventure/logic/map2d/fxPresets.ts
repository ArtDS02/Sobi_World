// Which effects a layered 2D map wears, by the zone its id names (map_<zone>_*): the water's kind, the portal's light and the
// particles in the air. Pure data, read by scene/map2d/{waterLayer,objectFx,airFx}.ts.

export type Zone = 'forest' | 'mountain' | 'ruins' | 'coast' | 'darklamp' | 'sleepless' | 'storm' | 'turtle';
export type Rgb = readonly [number, number, number];

const ZONES_KNOWN: readonly Zone[] = ['forest', 'mountain', 'ruins', 'coast', 'darklamp', 'sleepless', 'storm', 'turtle'];

export function zoneOf(mapId: string): Zone {
  const name = mapId.split('_')[1] as Zone;
  return ZONES_KNOWN.includes(name) ? name : 'forest';
}

/** `stream`: the approved moving water, unchanged. `sea` / `lake`: plus foam on the shore and sparkles. `lava` and `cloud` use the same layer. */
export type WaterKind = 'stream' | 'sea' | 'lake' | 'lava' | 'cloud';

/** A body of water with this many cells or more is a lake even inland. */
export const LAKE_CELLS = 300;

export function waterKind(mapId: string, cells: number): WaterKind {
  const zone = zoneOf(mapId);
  // The Mountain Pass alone has a blue mountain stream.
  if (zone === 'mountain') return mapId === 'map_mountain_pass' ? 'stream' : 'lava';
  if (zone === 'storm') return 'cloud';
  if (zone === 'coast' || zone === 'turtle') return 'sea';
  return cells >= LAKE_CELLS ? 'lake' : 'stream';
}

/** The portal's two colours: the body of the whirl and its bright arms. */
export const PORTAL_COLORS: Record<Zone, readonly [Rgb, Rgb]> = {
  forest: [[40, 150, 120], [170, 255, 200]],
  mountain: [[170, 70, 30], [255, 195, 110]],
  ruins: [[120, 95, 190], [255, 225, 150]],
  coast: [[30, 120, 190], [160, 250, 255]],
  darklamp: [[95, 70, 170], [255, 190, 120]],
  sleepless: [[110, 55, 165], [240, 160, 255]],
  storm: [[70, 95, 190], [215, 235, 255]],
  turtle: [[25, 135, 125], [180, 255, 225]],
};

export type ParticleShape = 'dot' | 'leaf' | 'shade' | 'ash' | 'mist' | 'bubble';

/** One kind of thing in the air. Speeds px/s, sizes px, `perMega` = how many per 1 000 000 px of map. */
export interface AirSpec {
  shape: ParticleShape;
  color: Rgb;
  perMega: number;
  alpha: number;
  size: readonly [number, number];
  vx: number;
  vy: number;
  /** Side to side wander, px. */
  sway: number;
  /** 0: steady; 1: fades fully out and in (a firefly). */
  twinkle: number;
  glow: boolean;
  /** Lies on the ground under everything (mist), or floats over the map. */
  ground: boolean;
}

const spec = (shape: ParticleShape, color: Rgb, perMega: number, alpha: number, size: readonly [number, number], vx: number, vy: number, sway: number, twinkle: number, glow = false, ground = false): AirSpec => ({ shape, color, perMega, alpha, size, vx, vy, sway, twinkle, glow, ground });

/** Mist is one field over the view (scene/map2d/mistFx.ts): only its colour and strength count. */
const mist = (color: Rgb, alpha: number) => spec('mist', color, 0, alpha, [300, 520], 20, 2, 30, 0.3, false, true);
const fireflies = (color: Rgb, perMega: number) => spec('dot', color, perMega, 1, [20, 32], 5, -7, 26, 1, true);
const leaves = (color: Rgb, perMega: number) => spec('leaf', color, perMega, 0.95, [15, 22], 26, 30, 26, 0);
/** The shade of a cloud crossing the ground: wide, faint and slow. It is what tells of wind on open land (blown sand and drawn gusts read as fake). */
const cloudShade = (color: Rgb, alpha: number) => spec('shade', color, 1.1, alpha, [620, 980], 17, 5, 12, 0.25);

export const AIR: Record<Zone, readonly AirSpec[]> = {
  forest: [leaves([182, 200, 92], 15), leaves([224, 164, 74], 10), fireflies([225, 255, 140], 16)],
  mountain: [cloudShade([46, 26, 44], 0.2), spec('dot', [255, 150, 60], 13, 0.9, [13, 20], 8, -26, 16, 0.8, true), spec('ash', [66, 52, 60], 9, 0.8, [6, 10], 10, 16, 16, 0)],
  ruins: [cloudShade([52, 34, 46], 0.2), spec('dot', [255, 226, 150], 15, 0.9, [14, 22], 3, -5, 22, 1, true), leaves([172, 146, 88], 4)],
  coast: [cloudShade([30, 44, 74], 0.17), spec('dot', [255, 250, 225], 9, 0.8, [11, 17], 6, -5, 20, 1, true), leaves([150, 170, 92], 4)],
  darklamp: [fireflies([255, 196, 100], 24), mist([186, 172, 226], 0.2)],
  sleepless: [fireflies([222, 150, 255], 20), mist([190, 160, 240], 0.22)],
  storm: [leaves([142, 134, 98], 6), mist([222, 226, 246], 0.2)],
  turtle: [leaves([128, 184, 112], 14), spec('bubble', [205, 250, 240], 9, 0.75, [8, 14], 6, -16, 14, 0.4), mist([184, 236, 222], 0.18)],
};

/** Motes round a corrupted group. */
export const CORRUPT_MOTE: Rgb = [185, 90, 255];
