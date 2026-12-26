// Touching an enemy group on an Adventure map: how far its touch reaches and whether the party is inside it. The scene and the game
// rules share these. Pure.
import type { Vec } from '../../../systems/character';
import { AB, type AreaMap, type MapGroup } from './config/content';
import { mapDrawing } from './foeSizes';
import { atBody } from './foeBody';
import { guardDistance } from './guards';
import { groupPosition } from './maps';

/** The deepest a big creature's touch goes up and down the map, in tiles: its picture stands upright, so it is wide but not deep. */
const WIDE_DEPTH_TILES = 1.5;
/** How far to each side a big creature is touched, as a share of its drawn width. */
const WIDE_SHARE = 0.45;
/** A guard is met from the edge of the tiles it holds, px. */
export const GUARD_TOUCH = 26;
/** The ranks big enough that the party would walk into the picture. */
const BIG: readonly MapGroup['kind'][] = ['subboss', 'boss', 'special'];

/**
 * How far from a group's tile a touch counts, px across (`x`) and up / down (`y`). `art` = the picture the group shows on the map; a
 * big one (decision 090) is met at the edge of what is drawn, so the party never walks into it. A mimic still wearing its chest is not.
 */
export function groupReach(map: AreaMap, g: Pick<MapGroup, 'kind' | 'disguise' | 'reach'>, art: string): { x: number; y: number } {
  const touch = AB.explore.touch;
  if (!BIG.includes(g.kind) || g.disguise) return { x: touch, y: touch };
  const wide = Math.min(mapDrawing(art, g.kind).w * WIDE_SHARE, g.reach ?? Infinity);
  const x = Math.max(touch, wide * map.tile);
  return { x, y: Math.max(touch, Math.min(x, WIDE_DEPTH_TILES * map.tile)) };
}

/** Is `p` close enough to touch the group: inside the oval of its reach (smaller while it sleeps) or right against its body, widened by `slack` px. */
export function inTouch(map: AreaMap, g: MapGroup, art: string, p: Vec, asleep: boolean, slack = 0): boolean {
  return inReach(groupPosition(map, g), groupReach(map, g, art), p, asleep, slack) || atBody(map, g, art, p, asleep, slack) || guardDistance(map, g, p) < GUARD_TOUCH + slack;
}

/** Shared with the scene, which can keep the static centres and radii. */
export function inReach(at: Vec, r: Vec, p: Vec, asleep: boolean, slack = 0): boolean {
  const k = asleep ? AB.foes.sleepTouch : 1;
  return Math.hypot((p.x - at.x) / (r.x * k + slack), (p.y - at.y) / (r.y * k + slack)) < 1;
}
