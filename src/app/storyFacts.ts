// What the story rules (core/story) need to know of a save: read here because the core knows no Area (decision 108).
import { MAPS } from '../areas/adventure/logic/config/content';
import { FOG_CHUNK, FOG_RADIUS, tileSeen } from '../areas/adventure/logic/fog';
import { adventureOf, hasAdventure } from '../areas/adventure/logic/save/lens';
import { ADVENTURE_AREA_ID } from '../areas/adventure/logic/config/content';
import { aquariumOf, hasAquarium } from '../areas/aquarium/logic/save/lens';
import { worldXp } from '../core/progression/levels';
import type { WorldSave } from '../core/save/world';
import { CUTSCENES } from '../core/story/content';
import type { StoryFacts } from '../core/story/rules';

/** The areas an entry film waits in. */
const WAIT_MAPS = CUTSCENES.flatMap((c) => (c.when.kind === 'enterZone' && c.when.waitFor ? [c.when.waitFor.map] : []));

/** The column the party has certainly stood at: the ground is seen a few tiles ahead of it, in whole chunks. */
function reached(mapId: string, hex: string): number {
  const map = MAPS[mapId];
  if (!map) return -1;
  for (let x = map.cols - 1; x >= 0; x -= 1) {
    for (let y = 0; y < map.rows; y += FOG_CHUNK) if (tileSeen(map, hex, x, y)) return x - FOG_RADIUS - (FOG_CHUNK - 1);
  }
  return -1;
}

export function storyFacts(save: WorldSave): StoryFacts {
  const adventure = hasAdventure(save) ? adventureOf(save) : null;
  const run = adventure?.run && !adventure.run.rift ? adventure.run : null;
  const map = run ? MAPS[run.mapId] : undefined;
  const explored = adventure?.explored ?? {};
  const walkedMaps = Object.keys(explored);
  const cleared = Object.keys(adventure?.cleared ?? {});
  const stat = (...ids: string[]) => ids.some((id) => (save.progression.stats[id] ?? 0) > 0);
  const cared = [
    ...(stat('feeds', 'pigsSold', 'births') ? ['sobi_farm'] : []),
    ...(stat('cropsHarvested') ? ['sobi_garden'] : []),
    ...(hasAquarium(save) && aquariumOf(save).fish.some((f) => f.lastFedAt !== undefined) ? ['sobi_aquarium'] : []),
    ...(stat('flowersHarvested', 'potionsBrewed') ? ['sobi_cloud'] : []),
  ];
  const adventured = !!adventure && (walkedMaps.length > 0 || cleared.length > 0 || adventure.battlesWon > 0 || adventure.runsCleared > 0);
  return {
    fresh: worldXp(save) === 0 && cared.length === 0 && !adventured,
    trip: run && map ? { zone: run.zoneId, map: run.mapId, col: Math.floor(run.x / map.tile) } : null,
    home: !adventure?.run,
    cleared,
    walkedZones: [...new Set(walkedMaps.flatMap((id) => MAPS[id]?.zoneId ?? []))],
    walkedMaps,
    farthest: Object.fromEntries(WAIT_MAPS.flatMap((id) => (explored[id] ? [[id, reached(id, explored[id])]] : []))),
    loreFound: adventure?.loreFound ?? [],
    cared,
    visited: adventured ? [ADVENTURE_AREA_ID] : [],
  };
}

/**
 * A fight, its reward board or the trip's result is still on the screen. A film never covers one (a quick fight has a board without a
 * battle stage, so the app's own "calm" cannot tell).
 */
export function boardUp(save: WorldSave): boolean {
  const run = hasAdventure(save) ? adventureOf(save).run : null;
  return !!run && (!!run.report || run.phase !== 'explore');
}
