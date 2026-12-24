// The fights nobody can leave out on the main road (decision 103): from where the party comes into an area to the exit that leads on (or
// to the zone's boss), the smallest set of groups that must fall. A group bars the way only by the tiles it guards (decision 091), and
// a guardian lock asks for its guardian. Pure; read by placeFoes.ts and tests/unit/adventureRoad.test.ts.
import type { AreaMap, MapGroup } from '../../src/areas/adventure/logic/config/content';
import { isGuardian } from '../../src/areas/adventure/logic/foes';
import { blockedTiles } from '../../src/areas/adventure/logic/maps';
import { flood, xy } from './placeFoesGrid';
import { cheb } from './placeFoesView';

/** The groups of the smallest such set (their ids, sorted), or null when no set opens the way. `from` = the area before on the road. */
export function mustFight(map: AreaMap, to: string | null, from: AreaMap | null): string[] | null {
  const at = (x: number, y: number) => y * map.cols + x;
  const blocked = blockedTiles(map);
  const arrive = from?.exits.find((e) => e.to === map.id);
  const start = arrive ? at(arrive.arriveX, arrive.arriveY) : at(map.spawn.x, map.spawn.y);
  const guards = map.groups.filter((g) => g.guard);
  const exit = to ? map.exits.find((e) => e.to === to) : undefined;
  const guardian = map.groups.find(isGuardian);
  // The way on asks for its keeper; the last area of a zone, for the boss.
  const asked = !to || exit?.lock === 'guardian' ? guardian : undefined;
  const cells = new Map(guards.map((g) => [g.id, new Set(g.guard!.cells.map(([x, y]) => at(x, y)))]));

  /** Can the party beat these in some order, reaching each past the ones that still stand, and then walk out? */
  const works = (set: readonly MapGroup[]): boolean => {
    const left = new Set(set);
    for (;;) {
      const held = new Set(guards.filter((g) => left.has(g) || !set.includes(g)).flatMap((g) => [...cells.get(g.id)!]));
      const seen = flood(map, [start], (i) => !blocked[i] && !held.has(i));
      const beside = (p: { x: number; y: number }) => [...seen].some((i) => cheb(xy(map, i), p) <= 1);
      const next = [...left].find((g) => beside(g) || (g.guard?.cells ?? []).some(([x, y]) => beside({ x, y })));
      if (next) left.delete(next);
      else return left.size === 0 && (!exit || [...seen].some((i) => cheb(xy(map, i), exit) === 0));
    }
  };
  const rest = guards.filter((g) => g !== asked);
  const base = asked ? [asked] : [];
  const pick = (from: number, more: number, set: MapGroup[]): string[] | null => {
    if (more === 0) return works(set) ? set.map((g) => g.id).sort() : null;
    for (let i = from; i < rest.length; i += 1) {
      const found = pick(i + 1, more - 1, [...set, rest[i]!]);
      if (found) return found;
    }
    return null;
  };
  for (let n = 0; n <= rest.length; n += 1) {
    const found = pick(0, n, base);
    if (found) return found;
  }
  return null;
}
