// The Adventure's numbers over time (ARCHITECTURE §5–6): nothing moves by itself except two closed forms that are read from
// their stamps — a fighter's energy refilling and its exhaustion ending — so the catch-up only moves the slice's clock. It also moves a
// walking party off ground an area redrawn since the save took away from it: tiles now blocked, or cut off from the spawn (decision 043).
import type { WorldSave } from '../../../core/save/world';
import { canStand, type Vec, type Walkable } from '../../../systems/character';
import { MAPS, type AreaMap } from './config/content';
import { reachableTiles, tileAt, tileCenter, walkableOf } from './maps';
import { adventureOf, withAdventure } from './save/lens';
import type { AdventureState } from './state';

/** How far (tiles) from where it stands a stranded walker may be moved before it goes back to the spawn instead. */
const NEAR_TILES = 3;

type Ground = { walk: Walkable; reach: ReadonlySet<number> };

/**
 * The ground of an area for the gates opened on it. A catch-up asks once a slice (thousands after a long time away), so each is built
 * once and remembered. The key is all it depends on: the area object (content, never edited in place) and which of its own gates are
 * open; nothing of a save, so one save cannot change what another gets.
 */
const grounds = new WeakMap<AreaMap, Map<string, Ground>>();

function groundOf(map: AreaMap, openedGates: readonly string[]): Ground {
  const open = map.gates.filter((g) => openedGates.includes(g.id)).map((g) => g.id);
  const key = open.join();
  let byGates = grounds.get(map);
  if (!byGates) grounds.set(map, (byGates = new Map()));
  let ground = byGates.get(key);
  if (!ground) {
    const opened = new Set(open);
    byGates.set(key, (ground = { walk: walkableOf(map, opened), reach: reachableTiles(map, map.spawn, opened) }));
  }
  return ground;
}

/**
 * The middle of the tile nearest to `from` (within NEAR_TILES) that one can stand on and walk to from the spawn, never on an exit
 * (it may be shut, or walk the party out at once); ties go to the upper row, then the left column. null = none that near.
 */
function nearestSpot(map: AreaMap, from: Vec, reach: ReadonlySet<number>, ground: Walkable): Vec | null {
  let best: Vec | null = null;
  let bestDist = NEAR_TILES * map.tile;
  // Row by row, so the first of two equally near tiles is the one kept.
  for (const i of [...reach].sort((p, q) => p - q)) {
    const x = i % map.cols;
    const y = Math.floor(i / map.cols);
    const at = tileCenter(map, x, y);
    const d = Math.hypot(at.x - from.x, at.y - from.y);
    if (best ? d >= bestDist : d > bestDist) continue;
    if (map.exits.some((e) => x >= e.x && x < e.x + e.w && y >= e.y && y < e.y + e.h) || !canStand(at, ground)) continue;
    best = at;
    bestDist = d;
  }
  return best;
}

/**
 * The trip with its walker moved when it stands where nobody can stand, or on ground one cannot walk to from the spawn with the gates
 * opened so far: to the nearest good tile, else to the spawn. The same object when it is fine.
 */
export function settleWalker(a: AdventureState): AdventureState {
  const run = a.run;
  // The Rift has no map to walk (its party stands at 0,0) and finished trips do not walk either. A battle does not walk, but the
  // party walks on from the same spot when it ends, so that spot is settled too (the map is not on screen while it is moved).
  if (!run || run.phase === 'done' || run.rift) return a;
  const map = MAPS[run.mapId];
  if (!map) return a;
  const { walk, reach } = groundOf(map, a.openedGates);
  const from = { x: run.x, y: run.y };
  const tile = tileAt(map, from);
  if (canStand(from, walk) && reach.has(tile.y * map.cols + tile.x)) return a;
  const near = nearestSpot(map, from, reach, walk);
  if (near) return { ...a, run: { ...run, ...near } };
  return { ...a, run: { ...run, ...tileCenter(map, map.spawn.x, map.spawn.y), facing: 'down' } };
}

export function advanceAdventureWorld(world: WorldSave, now: number): { state: WorldSave; events: never[] } {
  const before = adventureOf(world);
  const a = settleWalker(before);
  if (a === before && now <= a.lastTickedAt) return { state: world, events: [] };
  return { state: withAdventure(world, { ...a, lastTickedAt: Math.max(now, a.lastTickedAt) }), events: [] };
}
