// The skill book's collection side (sổ tay khám phá): which monster skills the player has found — a skill opens once a monster that
// uses it (its list or a boss phase) has been met in a battle (`metFoes`, v9) — which skills the companions have now (a Unique slot
// their level opened, their Ultimate, a class node opened), and where to look for a monster skill still hidden. Pure.
import type { RosterEntry } from '../../../core/area-registry/registry';
import type { WorldSave } from '../../../core/save/world';
import { ENEMIES, ENEMY_LIST, MAP_LIST, TREES, ZONES, identityOf } from '../logic/config/content';
import { classOf, uniqueSkills } from '../logic/fighters';
import { adventureOf } from '../logic/save/lens';
import { nodeLevel } from '../logic/tree';
import type { SkillBookEntry } from './skillBookVm';

export interface SkillProgress {
  /** Monster skills found (met a monster that uses it). */
  known: ReadonlySet<string>;
  /** Skills a companion can use now. */
  owned: ReadonlySet<string>;
}

/** Every skill a monster can use: its own list and what a boss phase adds. */
const skillsOfFoe = (id: string): string[] => {
  const e = ENEMIES[id];
  return e ? [...e.skills, ...(e.phases ?? []).flatMap((p) => p.addSkills)] : [];
};

export function skillProgress(world: WorldSave, roster: readonly RosterEntry[]): SkillProgress {
  const a = adventureOf(world);
  const known = new Set(a.metFoes.flatMap(skillsOfFoe));
  const owned = new Set<string>();
  for (const entry of roster) {
    const identity = identityOf(entry);
    if (!identity || entry.purpose !== 'ADVENTURE' || !entry.adult) continue;
    const f = a.fighters[entry.key] ?? { level: 1, classId: null, tree: {} };
    for (const s of uniqueSkills(f, identity)) owned.add(s.id);
    owned.add(identity.ultimate);
    for (const n of TREES[classOf(f, identity)] ?? []) if (nodeLevel(f, n) > 0) owned.add(n.skill);
  }
  return { known, owned };
}

/** A monster skill not found yet shows as "???". Skills of the lines and classes are always shown. */
export const isHidden = (s: SkillBookEntry, p: SkillProgress): boolean => s.group === 'enemy' && !p.known.has(s.id);

// Zones where each monster stands on a map (any group's pool), built once.
let homes: Map<string, Set<string>> | null = null;
function foeHomes(): Map<string, Set<string>> {
  if (homes) return homes;
  homes = new Map();
  for (const map of MAP_LIST) {
    for (const g of map.groups) for (const p of g.pool) for (const id of p.enemies) homes.set(id, (homes.get(id) ?? new Set()).add(map.zoneId));
  }
  return homes;
}

/** Names of the zones whose monsters use the skill (empty: no monster of a zone uses it yet). */
export function skillHomes(skillId: string): string[] {
  const zones = new Set<string>();
  for (const e of ENEMY_LIST) if (skillsOfFoe(e.id).includes(skillId)) for (const z of foeHomes().get(e.id) ?? []) zones.add(z);
  return Object.keys(ZONES).filter((z) => zones.has(z)).map((z) => ZONES[z]!.nameVi);
}
