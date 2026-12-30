// The trial of an Adventure layout draft (admin "Bản đồ › Adventure"): a temporary party set down beside the thing that was being moved.
import { ENEMIES, MAPS, type AreaMap } from '../areas/adventure/logic/config/content';
import { reachFrom, walkableOf } from '../areas/adventure/logic/ground';
import { groupPosition, tileCenter } from '../areas/adventure/logic/maps';
import { inTouch } from '../areas/adventure/logic/touch';
import { adventureOf, withAdventure } from '../areas/adventure/logic/save/lens';
import type { Platform } from '../platform';
import type { AreaFlow } from './areaFlow';
import { enter, trialWorld } from './devAdventureTrial';
import type { LayoutPreview } from './devLayoutPreview';
import { memoryPlatform } from './devMemoryPlatform';

type Spot = { x: number; y: number };
/** The party is set down this far from the thing at most, px, and this clear of a creature. */
const NEAR = 400;
const CLEAR = 60;

/** Free ground near `at` where no creature meets the party at once; the spawn when there is none. */
export function besideThing(map: AreaMap, at: Spot): Spot {
  const spawn = tileCenter(map, map.spawn.x, map.spawn.y);
  const reach = reachFrom(spawn, walkableOf(map, new Set(map.gates.map((g) => g.id))));
  const calm = (p: Spot) => map.groups.every((g) => !inTouch(map, g, ENEMIES[g.pool[0]!.enemies[0]!]!.art, p, false, CLEAR) && Math.hypot(groupPosition(map, g).x - p.x, groupPosition(map, g).y - p.y) > CLEAR);
  return reach.nearest(at, NEAR, calm) ?? spawn;
}

export function layoutPreviewPlatform(now: number, preview: LayoutPreview): Platform {
  const { id, near } = preview.map!;
  const world = trialWorld(id, now);
  if (!near) return memoryPlatform(world);
  const a = adventureOf(world);
  return memoryPlatform(withAdventure(world, { ...a, run: { ...a.run!, ...besideThing(MAPS[id]!, { x: near[0], y: near[1] }) } }));
}

export function enterPreview(game: import('phaser').Game, flow: AreaFlow) {
  (window as unknown as { __layoutPreview: import('phaser').Game }).__layoutPreview = game;
  void enter(game, flow);
}
