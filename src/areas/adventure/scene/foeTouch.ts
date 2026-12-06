// The enemy group the party stands right against on an Adventure map (shared by every map renderer, so it lives with the scene's rules,
// not the drawing): the interact key starts its battle (decision 091), walking into it alone does nothing. None during the trip's grace.
import type { AreaMap } from '../logic/config/content';
import { groupPosition } from '../logic/maps';
import { inTouch } from '../logic/touch';
import type { AdventureSceneState, ScenePos } from './sceneState';

/** The nearest standing group whose reach the party is inside, or null. */
export function foeInReach(s: AdventureSceneState, map: AreaMap, pos: Pick<ScenePos, 'x' | 'y'>): string | null {
  if (s.now < s.graceUntil) return null;
  let best: { id: string; d: number } | null = null;
  for (const g of s.groups) {
    const row = map.groups.find((x) => x.id === g.id);
    if (!row || g.defeated || !inTouch(map, row, g.art, pos, g.asleep)) continue;
    const at = groupPosition(map, row);
    const d = Math.hypot(pos.x - at.x, pos.y - at.y);
    if (!best || d < best.d) best = { id: g.id, d };
  }
  return best?.id ?? null;
}
