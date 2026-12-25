// Creatures that stand guard (decision 103): a group with `guard` holds the tiles of a way until it is beaten, like a shut gate. Only the
// scene's ground asks, as for a locked exit: a save never holds a guard's state, and an action never refuses a spot for it. Pure.
import type { Vec } from '../../../systems/character';
import { AB, type AreaMap, type MapGroup } from './config/content';

export interface GuardCell {
  x: number;
  y: number;
  w: 1;
  h: 1;
}

/** The tiles held by the groups of a scene that still stand. A guard whose tiles the party's feet are already on (an older save) holds nothing until it is out. */
export function guardCells(map: AreaMap, groups: readonly { id: string; defeated: boolean }[], party: Vec): GuardCell[] {
  const t = map.tile;
  const { feetHalfWidth: w, feetHalfHeight: h } = AB.explore;
  const under = ([x, y]: readonly [number, number]) => party.x + w > x * t && party.x - w < (x + 1) * t && party.y + h > y * t && party.y - h < (y + 1) * t;
  const standing = new Set(groups.filter((g) => !g.defeated).map((g) => g.id));
  return map.groups.flatMap((g) => {
    if (!g.guard || !standing.has(g.id) || g.guard.cells.some(under)) return [];
    return g.guard.cells.map(([x, y]): GuardCell => ({ x, y, w: 1, h: 1 }));
  });
}

/** How far `p` is from the nearest tile a group holds, px (Infinity when it guards nothing). */
export function guardDistance(map: Pick<AreaMap, 'tile'>, g: Pick<MapGroup, 'guard'>, p: Vec): number {
  let best = Infinity;
  for (const [x, y] of g.guard?.cells ?? []) {
    const dx = Math.max(x * map.tile - p.x, 0, p.x - (x + 1) * map.tile);
    const dy = Math.max(y * map.tile - p.y, 0, p.y - (y + 1) * map.tile);
    best = Math.min(best, Math.hypot(dx, dy));
  }
  return best;
}
