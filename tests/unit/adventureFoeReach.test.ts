// Walking into a group starts nothing: the scene only says which group is right against the party (decision 091).
import { describe, expect, it } from 'vitest';
import { MAPS } from '../../src/areas/adventure/logic/config/content';
import { groupPosition } from '../../src/areas/adventure/logic/maps';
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
});
