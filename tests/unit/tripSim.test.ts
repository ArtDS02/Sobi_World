// The trip simulation of scripts/economy (decision 103): the same fights as the game's own simulation when it beats every group, and a
// sensible walk whose difficulty does not hang on how many creatures an area shows.
import { describe, expect, it } from 'vitest';
import { simulateRuns, type SimMember } from '../../src/areas/adventure/logic/battleSim';
import { MAPS, ZONES } from '../../src/areas/adventure/logic/config/content';
import { simulateTrips } from '../../scripts/economy/tripSim';

const team: SimMember[] = [{ lineage: 'thiet_giap', classId: 'striker' }, { lineage: 'moc_mau', classId: 'tanker' }, { lineage: 'quang_tru', classId: 'support' }];
const input = { zoneId: 'zone_forest', level: 5, team, gear: 'common', samples: 6, seed: 11 } as const;

describe('trip simulation', () => {
  it('fights the same battles as simulateRuns when it beats every group', () => {
    const a = simulateRuns(input);
    const b = simulateTrips({ ...input, policy: { kind: 'all' } });
    expect([b.winPercent, b.averageBattles, b.averageRounds]).toEqual([a.winPercent, a.averageBattles, a.averageRounds]);
  });

  it('the Admin simulation with `fit` walks past the others too', () => {
    const r = simulateRuns({ ...input, level: 12, fit: 2 });
    expect(r).toMatchObject({ winPercent: 100, averageBattles: ZONES.zone_forest!.maps.length });
  });

  it('a party that is never fit enough walks past everything but the guardians', () => {
    const r = simulateTrips({ ...input, level: 12, policy: { kind: 'sensible', fit: 2 } });
    expect(r).toMatchObject({ winPercent: 100, averageBattles: ZONES.zone_forest!.maps.length });
  });

  it('an equal walk is as long on a fuller map', () => {
    const others = Object.fromEntries(ZONES.zone_forest!.maps.map((id) => [id, 2]));
    const full = Object.fromEntries(ZONES.zone_forest!.maps.map((id) => [id, { ...MAPS[id]!, groups: [...MAPS[id]!.groups, ...MAPS[id]!.groups.filter((g) => g.kind === 'normal')] }]));
    const run = (maps?: typeof full) => simulateTrips({ ...input, level: 12, policy: { kind: 'equal', others }, ...(maps ? { maps } : {}) });
    expect(run().averageBattles).toBe(9);
    expect(run(full).averageBattles).toBe(9);
  });
});
