// What the camp says about its companions and the chosen team, as plain data (no DOM): the companions sorted, filtered and grouped by
// class, how the team's level stands against the zone, which roles it covers and which a free slot should take, the team the game
// would pick itself, and whose skill tree the camp's button opens. Pure.
import type { Element } from '../../../systems/combat/types';
import { AB, ELEMENT_CHART, ZONES, type ClassId } from '../logic/config/content';
import type { ZoneCardVm } from './campVm';
import type { FighterCardVm } from './fighterVm';

/** The order the classes stand in everywhere in the camp: who takes the blows, who deals them, who heals. */
export const CLASS_ORDER: readonly ClassId[] = ['tanker', 'striker', 'mage', 'support'];

export type CrewSort = 'level' | 'sp' | 'name';
export const CREW_SORTS: readonly CrewSort[] = ['level', 'sp', 'name'];

export interface CrewQuery {
  element: Element | null;
  classId: ClassId | null;
  search: string;
  sort: CrewSort;
}

export interface CrewGroup {
  classId: ClassId;
  members: FighterCardVm[];
}

/** Lower case without the Vietnamese marks, so "nang" finds "Nàng". */
const plain = (s: string): string => s.normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/gi, 'd').toLowerCase().trim();

const ORDER: Record<CrewSort, (a: FighterCardVm, b: FighterCardVm) => number> = {
  level: (a, b) => b.levelNumber - a.levelNumber || b.expPercent - a.expPercent,
  sp: (a, b) => b.sp - a.sp || b.levelNumber - a.levelNumber,
  name: (a, b) => a.name.localeCompare(b.name, 'vi'),
};

/** The companions that match, by class; those who can go come first. A class with nobody is left out. */
export function crewGroups(fighters: readonly FighterCardVm[], q: CrewQuery): CrewGroup[] {
  const words = plain(q.search);
  const shown = fighters
    .filter((f) => (!q.element || f.elementList.includes(q.element)) && (!q.classId || f.classId === q.classId) && (!words || plain(f.name).includes(words)))
    .sort((a, b) => Number(a.notReady !== null) - Number(b.notReady !== null) || ORDER[q.sort](a, b));
  return CLASS_ORDER.map((classId) => ({ classId, members: shown.filter((f) => f.classId === classId) })).filter((g) => g.members.length > 0);
}

export const classCount = (fighters: readonly FighterCardVm[], classId: ClassId): number => fighters.filter((f) => f.classId === classId).length;

export interface LevelMatch {
  /** The team's average level. */
  level: number;
  from: number;
  to: number;
  verdict: 'over' | 'hard' | 'fit' | 'easy';
  /** Where the zone's levels and the team stand on the level scale, in percent. */
  bandLeft: number;
  bandWidth: number;
  mark: number;
}

/** The team's level against the levels the zone is made for; null without a team or for a place with no levels (the Rift). */
export function levelMatch(team: readonly FighterCardVm[], zoneId: string): LevelMatch | null {
  const zone = ZONES[zoneId];
  if (!zone || team.length === 0) return null;
  const [from, to] = zone.levels;
  const level = Math.round(team.reduce((n, f) => n + f.levelNumber, 0) / team.length);
  const at = (l: number) => Math.round(((Math.min(l, AB.levels.maxLevel) - 1) / (AB.levels.maxLevel - 1)) * 100);
  return {
    level,
    from,
    to,
    verdict: level < from ? 'over' : level > to ? 'easy' : level < (from + to) / 2 ? 'hard' : 'fit',
    bandLeft: at(from),
    bandWidth: Math.max(4, at(to) - at(from)),
    mark: at(level),
  };
}

export type RoleId = 'tank' | 'damage' | 'heal';
export const ROLES: readonly RoleId[] = ['tank', 'damage', 'heal'];
/** The class that fills a role best (an empty slot shows it). */
export const ROLE_CLASS: Readonly<Record<RoleId, ClassId>> = { tank: 'tanker', damage: 'striker', heal: 'support' };

const HAS_ROLE: Record<RoleId, (f: FighterCardVm) => boolean> = {
  tank: (f) => f.tank,
  damage: (f) => f.classId === 'striker' || f.classId === 'mage',
  heal: (f) => f.heals,
};

export const teamRoles = (team: readonly FighterCardVm[]): { id: RoleId; on: boolean }[] => ROLES.map((id) => ({ id, on: team.some(HAS_ROLE[id]) }));

/** The role each free slot of the team should take, the missing ones first. */
export function freeSlots(team: readonly FighterCardVm[]): RoleId[] {
  const missing = teamRoles(team).filter((r) => !r.on).map((r) => r.id);
  return Array.from({ length: Math.max(0, AB.team.max - team.length) }, (_, i) => missing[i] ?? 'damage');
}

/** How well its elements hit the enemies of the zone: the average multiplier of its best element, 1 = plain. */
function edge(f: FighterCardVm, foes: readonly Element[]): number {
  if (foes.length === 0) return 1;
  const best = (foe: Element) => Math.max(...f.elementList.map((e) => ELEMENT_CHART.multipliers[ELEMENT_CHART.chart[e]?.[foe] ?? 'NEUTRAL']));
  return foes.reduce((n, foe) => n + best(foe), 0) / foes.length;
}

/** The team the camp suggests: one who guards, one who strikes, one who heals (or the next best), by level and by element; ready ones only. */
export function suggestTeam(fighters: readonly FighterCardVm[], zone: Pick<ZoneCardVm, 'foeElements' | 'hasDoom'> | undefined): string[] {
  const score = (f: FighterCardVm) => f.levelNumber * edge(f, zone?.foeElements ?? []) + (zone?.hasDoom && f.cleansesDoom ? 3 : 0);
  const ready = fighters.filter((f) => f.notReady === null).sort((a, b) => score(b) - score(a));
  const picked: FighterCardVm[] = [];
  const take = (fits: (f: FighterCardVm) => boolean) => {
    const f = ready.find((x) => !picked.includes(x) && fits(x));
    if (f && picked.length < AB.team.max) picked.push(f);
  };
  take(HAS_ROLE.tank);
  take(HAS_ROLE.damage);
  take((f) => f.classId === 'support' && f.heals);
  if (!picked.some(HAS_ROLE.heal)) take(HAS_ROLE.heal);
  while (picked.length < Math.min(AB.team.max, ready.length)) take(() => true);
  return picked.map((f) => f.key);
}

/** Whose tree the camp's skill-tree button opens: of the chosen team (or of everyone), the one with the most points to spend. */
export function treeOwner(fighters: readonly FighterCardVm[], selected: readonly string[]): FighterCardVm | null {
  const team = fighters.filter((f) => selected.includes(f.key));
  return [...(team.length > 0 ? team : fighters)].sort(ORDER.sp)[0] ?? null;
}
