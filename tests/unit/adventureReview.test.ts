// Decision 101. The game must opt into the review graph before evaluating content.
import { describe, expect, it, vi } from 'vitest';
import { mulberry32 } from '../../src/core/rng';
import type { BattleEvent, BattleState } from '../../src/systems/combat/types';
import scope from '../../src/areas/adventure/logic/config/reviewScope.json';

const now = 20_000 * 86_400_000;

describe('Adventure review worlds', () => {
  it('keeps the original graph for normal play', async () => {
    const { MAP_LIST, ENEMY_LIST, ZONE_LIST } = await import('../../src/areas/adventure/logic/config/content');
    expect([MAP_LIST.length, ENEMY_LIST.length, ZONE_LIST.length]).toEqual([18, 33, 4]);
    const ids = new Set(MAP_LIST.map(m => m.id));
    for (const m of MAP_LIST) for (const e of m.exits) expect(ids.has(e.to)).toBe(true);
    expect(MAP_LIST.find(m => m.id === 'map_coast_reef')!.terrain[13]![71]).toBe('#');
  });

  it('keeps balance changes in the review graph and preserves group identities and weights', async () => {
    vi.resetModules();
    const scope = await import('../../src/areas/adventure/logic/config/reviewScope');
    const raw = (await import('../../content/adventure/maps.json')).default;
    const original = await import('../../src/areas/adventure/logic/config/content');
    expect(original.ENEMIES.enemy_ancient_guardian!.stats.hp).toBe(3204);
    expect(original.MAPS.map_ruins_sanctum!.groups.find(g => g.kind === 'boss')!.pool[0]!.enemies).toContain('enemy_rune_wisp');
    vi.resetModules();
    const trial = await import('../../src/areas/adventure/logic/config/reviewScope');
    trial.selectTrial('map_darklamp_clock');
    expect(scope.trialMap()).toBeUndefined();
    const { MAPS, ENEMIES, ZONE_LIST, LEVEL_RULES } = await import('../../src/areas/adventure/logic/config/content');
    for (const z of ZONE_LIST) expect(z.levels[1]).toBeLessThanOrEqual(LEVEL_RULES.maxLevel);
    expect(ENEMIES.enemy_ancient_guardian!.stats.hp).toBe(2400);
    expect(ENEMIES.enemy_lamp_eater!.skills).not.toContain('skill_e_holy_ward');
    expect(ENEMIES.enemy_glass_moth!.skills).toContain('skill_e_holy_ward');
    for (const map of raw.maps) {
      const groups = MAPS[map.id]!.groups;
      expect(groups.map(g => g.id)).toEqual(map.groups.map(g => g.id));
      for (const [i, g] of groups.entries()) {
        expect(g.pool.map(p => p.weight)).toEqual(map.groups[i]!.pool.map(p => p.weight));
        for (const [j, row] of g.pool.entries()) {
          expect(row.enemies[0]).toBe(map.groups[i]!.pool[j]!.enemies[0]);
          expect(row.enemies.every(id => !!ENEMIES[id])).toBe(true);
        }
      }
    }
    expect(MAPS.map_ruins_sanctum!.groups.find(g => g.kind === 'boss')!.pool[0]!.enemies).toContain('enemy_ember_idol');
    const night = MAPS.map_darklamp_lighthouse!.groups.find(g => g.kind === 'subboss')!;
    expect(night.corruption).toBe(3);
    expect(MAPS.map_turtle_fossil!.groups.find(g => g.kind === 'subboss')!.corruption).toBe(3);
    expect(night.pool[0]!.enemies).toEqual(['enemy_dark_lamp_knight', 'enemy_soot_cat']);
    vi.resetModules();
  });

  it('uses the skill element for new spells, including phase skills and support', async () => {
    vi.resetModules();
    const { selectTrial } = await import('../../src/areas/adventure/logic/config/reviewScope');
    selectTrial('map_darklamp_clock');
    const { ENEMY_LIST, SKILLS } = await import('../../src/areas/adventure/logic/config/content');
    const { stepMotion } = await import('../../src/areas/adventure/ui/battleMotion');
    const { spellGlyph } = await import('../../src/areas/adventure/ui/spellClock');
    const foes = ENEMY_LIST.filter(e => scope.enemies.includes(e.id));
    expect(foes).toHaveLength(36);
    for (const e of foes) {
      const actor = e.id + '#1';
      const state = { combatants: [{ id: actor, side: 'enemy', element: e.element }] } as unknown as BattleState;
      const extra = e.phases?.flatMap(p => p.addSkills ?? []) ?? [];
      for (const skillId of [...e.skills, ...extra]) {
        const skill = SKILLS[skillId]!;
        const event = { type: 'use', actor, skillId, ultimate: false } as BattleEvent;
        const beat = stepMotion(state, [event]).beats[0]!;
        expect(beat.circle, skillId).toBe(skill.category !== 'physical');
        if (!beat.circle) continue;
        const element = skill.element && skill.element !== 'SELF' ? skill.element : e.element;
        expect(beat.element, skillId).toBe(element);
        expect(spellGlyph(beat.element)).toBe('adv_spell_' + (element === 'LIGHTNING' ? 'thunder' : element.toLowerCase()));
      }
    }
    vi.resetModules();
  });

  it('enters every review map with a disposable party, reloads and starts combat', async () => {
    vi.resetModules();
    const { selectTrial } = await import('../../src/areas/adventure/logic/config/reviewScope');
    selectTrial('map_darklamp_clock');
    const { MAP_LIST, ENEMY_LIST, ZONE_LIST, contentProblems } = await import('../../src/areas/adventure/logic/config/content');
    const { mapGraphProblems } = await import('../../src/areas/adventure/logic/mapGraph');
    const { mapIssues, reachableTiles, groupPosition } = await import('../../src/areas/adventure/logic/maps');
    const { adventureOf } = await import('../../src/areas/adventure/logic/save/lens');
    const { engage } = await import('../../src/areas/adventure/logic/actions/run');
    const { parseWorldSave } = await import('../../src/app/saveCodec');
    const { trialPlatform } = await import('../../src/app/devAdventureTrial');
    const { trialProgress } = await import('../../src/areas/adventure/logic/trialProgress');
    expect(trialProgress('zone_coast').cleared).toEqual({ zone_forest: 1, zone_mountain: 1 });
    expect(trialProgress('zone_turtle').cleared).toEqual({ zone_forest: 1, zone_mountain: 1, zone_coast: 1 });
    const { phaseArt } = await import('../../src/areas/adventure/ui/motionProfiles');
    expect([MAP_LIST.length, ENEMY_LIST.length, ZONE_LIST.length]).toEqual([41, 69, 8]);
    expect(contentProblems()).toEqual([]);
    expect(mapGraphProblems()).toEqual([]);
    for (const e of ENEMY_LIST.filter(e => e.boss)) expect(phaseArt(e.art, 1)).toBe(e.art + '_p2');
    for (const map of MAP_LIST) {
      expect(mapIssues(map, MAP_LIST), map.id).toEqual([]);
      const platform = trialPlatform(map.id, now);
      const restored = await platform.storage.load();
      if (restored.kind !== 'ok') throw new Error(map.id);
      const result = parseWorldSave(JSON.stringify(restored.save));
      if (!result.ok || result.repairedAreas) throw new Error(map.id);
      const world = result.save;
      if (map.zoneId === 'zone_sleepless' || map.zoneId === 'zone_darklamp') {
        expect(Object.values(adventureOf(world).fighters).map(f => f.level)).toEqual([29, 29, 29]);
      }
      expect(adventureOf(world).run?.mapId).toBe(map.id);
      const ruins = map.zoneId === 'zone_ruins';
      expect(adventureOf(world).run?.team.map(m => m.key)).toEqual([
        ruins ? 'sobi_farm:valkyrie' : 'sobi_farm:knight', 'sobi_farm:sunflower', 'sobi_farm:hedgehog',
      ]);
      if (ruins) expect(Object.values(adventureOf(world).fighters).map(f => f.level)).toEqual([17, 17, 17]);
      const open = reachableTiles(map, map.spawn, new Set(map.gates.map(g => g.id)));
      const initial = reachableTiles(map, map.spawn);
      for (const g of map.groups) expect(open.has(g.y * map.cols + g.x), g.id).toBe(true);
      const entered = map.groups.some(g => {
        if (!initial.has(g.y * map.cols + g.x)) return false;
        const r = engage(world, { groupId: g.id, ...groupPosition(map, g), quick: false }, { now: now + 5000, rng: mulberry32(13) });
        return r.ok && adventureOf(r.state).run?.phase === 'battle';
      });
      expect(entered, map.id).toBe(true);
    }
    vi.resetModules();
  });
});
