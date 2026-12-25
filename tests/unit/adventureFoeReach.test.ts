// Walking into a group starts nothing: the scene only says which group is right against the party (decision 091).
import { describe, expect, it } from 'vitest';
import { ENEMIES, MAPS } from '../../src/areas/adventure/logic/config/content';
import { groupPosition } from '../../src/areas/adventure/logic/maps';
import { groupReach, inTouch } from '../../src/areas/adventure/logic/touch';
import { foeInReach } from '../../src/areas/adventure/scene/foeTouch';
import type { AdventureSceneState, SceneGroup } from '../../src/areas/adventure/scene/sceneState';

const map = Object.values(MAPS).find((m) => m.groups.some((g) => g.kind === 'normal' && !g.sleep))!;
const row = map.groups.find((g) => g.kind === 'normal' && !g.sleep)!;
const at = { ...groupPosition(map, row), facing: 'down' as const };

const state = (over: Partial<SceneGroup> = {}, graceUntil = 0) =>
  ({ now: 1000, graceUntil, groups: [{ id: row.id, art: 'enemy_forest_wolf', asleep: false, defeated: false, ...over }] }) as unknown as AdventureSceneState;

describe('foeInReach', () => {
  it('names the group the party stands against, and none from far away', () => {
    expect(foeInReach(state(), map, at)).toBe(row.id);
    expect(foeInReach(state(), map, { ...at, x: at.x + map.tile * 3 })).toBeNull();
  });

  it('names none that is defeated, or during the grace of the trip', () => {
    expect(foeInReach(state({ defeated: true }), map, at)).toBeNull();
    expect(foeInReach(state({}, 2000), map, at)).toBeNull();
  });

  it('matches the action boundary across sleep, map and creature changes at a cached slot', () => {
    for (const area of Object.values(MAPS)) {
      const group = area.groups.find(g => g.kind === 'boss' || g.kind === 'subboss');
      if (!group) continue;
      const center = groupPosition(area, group);
      const arts = [ENEMIES[group.pool[0]!.enemies[0]!]!.art, 'enemy_forest_wolf'];
      for (const art of [...arts, arts[0]!]) {
        const r = groupReach(area, group, art);
        for (const asleep of [true, false]) {
          const scene = state({ id: group.id, art, asleep });
          for (const dx of [0, r.x * 0.9, r.x - 0.01, r.x, r.x + 0.01]) {
            const pos = { x: center.x + dx, y: center.y };
            expect(foeInReach(scene, area, pos)).toBe(inTouch(area, group, art, pos, asleep) ? group.id : null);
          }
        }
      }
    }
  });
});
