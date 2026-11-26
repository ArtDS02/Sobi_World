// The skill book's collection (sổ tay khám phá): a battle meets its monsters for good (v9 `metFoes`), a monster skill opens once a
// monster that uses it was met, the companions' skills (opened Unique slots, the Ultimate, opened class nodes) count as owned, and a
// hidden skill says which zones to look in. An old save opens the monsters of the places its player has been (v8 → v9).
import { describe, expect, it } from 'vitest';
import { engage, startRun } from '../../src/areas/adventure/logic/actions/run';
import { ENEMIES, MAPS, identityOf } from '../../src/areas/adventure/logic/config/content';
import { tileCenter } from '../../src/areas/adventure/logic/maps';
import { migrateAdventure8to9 } from '../../src/areas/adventure/logic/migrations';
import { adventureOf, withAdventure } from '../../src/areas/adventure/logic/save/lens';
import { skillBookEntries } from '../../src/areas/adventure/ui/skillBookVm';
import { isHidden, skillHomes, skillProgress } from '../../src/areas/adventure/ui/skillDiscovery';
import { T0, adventureWorld, ctxAt, keys, ok, squad, strong } from './adventureKit';

const F1 = MAPS.map_forest_edge!;
const all = skillBookEntries();

describe('skill book collection', () => {
  it('a new save has met no monster: every monster skill is hidden, line and class skills are not', () => {
    const w = adventureWorld();
    expect(adventureOf(w).metFoes).toEqual([]);
    const p = skillProgress(w, []);
    expect(all.filter((s) => s.group === 'enemy').every((s) => isHidden(s, p))).toBe(true);
    expect(all.filter((s) => s.group !== 'enemy').some((s) => isHidden(s, p))).toBe(false);
  });

  it('a battle meets its monsters, and their skills open in the book', () => {
    const w0 = ok(startRun(strong(adventureWorld()), { zoneId: 'zone_forest', keys, roster: squad }, ctxAt(T0)));
    const g = F1.groups.find((x) => x.kind === 'normal')!;
    const w = ok(engage(w0, { ...tileCenter(F1, g.x, g.y), groupId: g.id, quick: false }, ctxAt(T0)));
    const met = adventureOf(w).metFoes;
    expect(met.length).toBeGreaterThan(0);
    for (const id of met) expect(g.pool.some((p) => p.enemies.includes(id))).toBe(true);
    const p = skillProgress(w, squad);
    for (const id of met) for (const s of ENEMIES[id]!.skills) expect(isHidden(all.find((e) => e.id === s)!, p)).toBe(false);
  });

  it('the companions own their opened Unique slots, their Ultimate and their opened class nodes', () => {
    const w = strong(adventureWorld(), 1);
    const p = skillProgress(w, squad);
    const knight = identityOf(squad[0]!)!;
    expect(p.owned.has(knight.unique[0]!)).toBe(true);
    expect(p.owned.has(knight.ultimate)).toBe(true);
    expect(p.owned.has(knight.unique[3]!)).toBe(false); // slot 4 opens at level 20
    expect(p.owned.has('skill_cl_power_strike')).toBe(true); // the striker tree's starter node
    // A creature not raised for the Adventure owns nothing.
    expect(skillProgress(w, [{ ...squad[0]!, purpose: 'FARM' as never }]).owned.size).toBe(0);
  });

  it('a hidden skill points at the zones of the monsters that use it', () => {
    const forestFoe = F1.groups[0]!.pool[0]!.enemies[0]!;
    const skill = ENEMIES[forestFoe]!.skills[0]!;
    expect(skillHomes(skill)).toContain('Rừng Thì Thầm');
    expect(skillHomes('skill_e_null_gaze')).toEqual([]); // decision 060: no monster uses it yet
  });

  it('v8 → v9: an old save meets every monster of the areas walked, lit or cleared', () => {
    const v8 = { version: 8, explored: { map_forest_edge: 'ff' }, activePortals: [], cleared: {} };
    const v9 = migrateAdventure8to9(v8, { foesOf: (m) => (m === 'map_forest_edge' ? ['enemy_b', 'enemy_a', 'enemy_a'] : []), mapsOf: () => [] });
    expect(v9.version).toBe(9);
    expect(v9.metFoes).toEqual(['enemy_a', 'enemy_b']);
    const none = migrateAdventure8to9({ version: 8 }, { foesOf: () => ['enemy_x'], mapsOf: () => [] });
    expect(none.metFoes).toEqual([]);
    // The real save path: a world whose slice already met a monster keeps it.
    const w = adventureWorld();
    expect(adventureOf(withAdventure(w, { ...adventureOf(w), metFoes: ['enemy_forest_wolf'] })).metFoes).toEqual(['enemy_forest_wolf']);
  });
});
