// The enemy group the party stands right against on an Adventure map (shared by every map renderer, so it lives with the scene's rules,
// not the drawing): the interact key starts its battle (decision 091), walking into it alone does nothing. None during the trip's grace.
import type { AreaMap } from '../logic/config/content';
import { atBody } from '../logic/foeBody';
import { guardDistance } from '../logic/guards';
import { groupPosition } from '../logic/maps';
import { GUARD_TOUCH, groupReach, inReach } from '../logic/touch';
import type { AdventureSceneState, ScenePos } from './sceneState';

// Area definitions are immutable. Only the creature chosen for a slot can
// change its radius on a new trip. Sleep and grace remain live each frame.
interface Slot {
  row: AreaMap['groups'][number];
  at: ReturnType<typeof groupPosition>;
  art?: string;
  reach?: ReturnType<typeof groupReach>;
}
const slots = new WeakMap<AreaMap, Map<string, Slot>>();

/** The nearest standing group whose reach the party is inside, or null. */
export function foeInReach(s: AdventureSceneState, map: AreaMap, pos: Pick<ScenePos, 'x' | 'y'>): string | null {
  if (s.now < s.graceUntil) return null;
  let index = slots.get(map);
  if (!index) {
    index = new Map();
    for (const row of map.groups) index.set(row.id, { row, at: groupPosition(map, row) });
    slots.set(map, index);
  }
  let best: string | null = null;
  let distance = Infinity;
  for (const g of s.groups) {
    if (g.defeated) continue;
    const slot = index.get(g.id);
    if (!slot) continue;
    if (!slot.reach || slot.art !== g.art) {
      slot.art = g.art;
      slot.reach = groupReach(map, slot.row, g.art);
    }
    // Sleeping only shrinks the ellipse. Discard distant groups before
    // computing the normalized distance, keeping the exact test at its edge.
    const near = Math.abs(pos.x - slot.at.x) <= slot.reach.x && Math.abs(pos.y - slot.at.y) <= slot.reach.y;
    if (!(near && inReach(slot.at, slot.reach, pos, g.asleep)) && !atBody(map, slot.row, g.art, pos, g.asleep) && !(slot.row.guard && guardDistance(map, slot.row, pos) < GUARD_TOUCH)) continue;
    const d = Math.hypot(pos.x - slot.at.x, pos.y - slot.at.y);
    if (d < distance) {
      best = g.id;
      distance = d;
    }
  }
  return best;
}
