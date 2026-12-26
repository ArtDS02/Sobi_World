// Where the bot goes next: the first region still to clear that its team is fit for, a side area with something left in it, or a region
// to train in — chosen by the world level, the regions cleared and the team's level, the way the game's own gates allow. Imports only src/.
import { MAPS, ZONES, ZONE_LIST, type Zone } from '../../src/areas/adventure/logic/config/content';
import { canStartAt, zoneOpen } from '../../src/areas/adventure/logic/actions/trip';
import { optionalFoe, staysBeaten } from '../../src/areas/adventure/logic/foes';
import { adventureOf } from '../../src/areas/adventure/logic/save/lens';
import type { Style } from './styles';
import type { Bot } from './week';

/** The regions in the order the story unlocks them. */
export const REGION_ORDER = ['zone_forest', 'zone_mountain', 'zone_ruins', 'zone_coast', 'zone_storm', 'zone_turtle', 'zone_darklamp', 'zone_sleepless'] as const;

export const orderedZones = (): Zone[] => [...REGION_ORDER.map((id) => ZONES[id]!), ...ZONE_LIST.filter((z) => !(REGION_ORDER as readonly string[]).includes(z.id))].filter(Boolean);

export interface Plan {
  kind: 'push' | 'side' | 'train' | 'sweep';
  zone: Zone;
  /** Map ids to walk, the first one a lit portal (empty for a sweep). */
  route: string[];
  subbosses: boolean;
}

/** Lost pushes past this many no longer raise the wish: a careful player still comes back. */
const CAUTION_MAX = 3;

/** The team level this player wants before pushing into the zone. */
export const wanted = (b: Bot, style: Style, zone: Zone): number => Math.min(30, Math.max(1, zone.levels[0] + style.margin + style.caution * Math.min(CAUTION_MAX, b.adv.lostIn[zone.id] ?? 0)));

/** The first region still to clear (open or not). */
export const nextRegion = (b: Bot): Zone | undefined => orderedZones().find((z) => !adventureOf(b.world).cleared[z.id]);

/** The main road from the deepest lit portal to the boss. */
function road(b: Bot, zone: Zone): string[] {
  const a = adventureOf(b.world);
  let from = 0;
  zone.maps.forEach((id, i) => {
    if (canStartAt(b.world, a, id)) from = i;
  });
  return zone.maps.slice(from);
}

/** The shortest way by exits from the zone's entrance to `to`, inside the zone. */
function wayTo(zone: Zone, to: string): string[] | null {
  const inside = new Set([...zone.maps, ...(zone.branches ?? [])]);
  const paths: string[][] = [[zone.maps[0]!]];
  const seen = new Set<string>([zone.maps[0]!]);
  for (const path of paths) {
    const at = path[path.length - 1]!;
    if (at === to) return path;
    for (const exit of MAPS[at]!.exits) {
      if (!inside.has(exit.to) || seen.has(exit.to)) continue;
      seen.add(exit.to);
      paths.push([...path, exit.to]);
    }
  }
  return null;
}

/** A side area of the zone with a closed chest or an unbeaten hard group, not yet given up on. */
function sideLeft(b: Bot, zone: Zone, level: number): string[] | null {
  const a = adventureOf(b.world);
  for (const id of zone.branches ?? []) {
    const map = MAPS[id];
    if (!map || (b.adv.sideTries[id] ?? 0) >= 3) continue;
    const chest = map.chests.some((c) => !a.openedChests.includes(c.id));
    const hard = level >= zone.levels[1] && map.groups.some((g) => optionalFoe(g) && staysBeaten(g) && !a.beaten.includes(`${id}/${g.id}`));
    if (!chest && !hard) continue;
    const route = wayTo(zone, id);
    if (route) return route;
  }
  return null;
}

/** The plan of the next trip for a team of average level `level`, or null when no region is open. */
export function planTrip(b: Bot, style: Style, level: number): Plan | null {
  const a = adventureOf(b.world);
  const open = orderedZones().filter((z) => zoneOpen(b.world, a, z.id));
  if (open.length === 0) return null;
  const push = open.find((z) => !a.cleared[z.id] && level >= wanted(b, style, z));
  if (push) return { kind: 'push', zone: push, route: road(b, push), subbosses: style.reckless };
  const fit = open.filter((z) => level >= z.levels[0] + style.margin);
  const home = fit.length > 0 ? fit[fit.length - 1]! : open[0]!;
  if (style.sides) {
    for (const zone of [...fit].reverse()) {
      const route = sideLeft(b, zone, level);
      if (route) return { kind: 'side', zone, route, subbosses: level >= zone.levels[1] };
    }
  }
  const cleared = [...open].reverse().find((z) => a.cleared[z.id] && level >= z.levels[0] + style.margin);
  if (style.sweeps && cleared) return { kind: 'sweep', zone: cleared, route: [], subbosses: false };
  // A team that is not up to the zone trains from its entrance, not from the deepest portal another team lit.
  const route = style.reckless || level >= wanted(b, style, home) ? road(b, home) : [...home.maps];
  return { kind: 'train', zone: home, route, subbosses: style.reckless };
}
