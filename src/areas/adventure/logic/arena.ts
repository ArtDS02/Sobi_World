// The picture behind a battle: the zone's own arena (a boss lair, an area's own ground), else the picture of its card. Pure.
import type { Zone } from './config/content';

export function arenaOf(zone: Zone, mapId: string, boss: boolean): string {
  const arena = zone.arena;
  if (!arena) return zone.backdrop;
  return boss ? arena.boss : (arena.maps?.[mapId] ?? arena.normal);
}
