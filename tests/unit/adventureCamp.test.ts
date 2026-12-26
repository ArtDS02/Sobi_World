import { describe, expect, it } from 'vitest';
import type { FighterCardVm } from '../../src/areas/adventure/ui/fighterVm';
import { crewGroups, freeSlots, levelMatch, suggestTeam, teamRoles, treeOwner } from '../../src/areas/adventure/ui/campTeamVm';
import { ZONES } from '../../src/areas/adventure/logic/config/content';

const pig = (key: string, over: Partial<FighterCardVm> = {}): FighterCardVm => ({
  key, name: key, art: '', classId: 'striker', classLabel: '', lineLabel: '', lineage: 'x' as FighterCardVm['lineage'], honor: null, elements: '', elementList: ['FIRE'],
  level: '', levelNumber: 10, expPercent: 0, expText: '', energyPercent: 100, energyText: '', rageText: '', sp: 0, hearts: '', notReady: null, statusChip: null,
  heals: false, tank: false, cleansesDoom: false, ...over,
});
const tank = pig('tank', { classId: 'tanker', tank: true, levelNumber: 5 });
const healer = pig('heal', { classId: 'support', heals: true, levelNumber: 4, name: 'Heo Nàng Đào' });
const mage = pig('mage', { classId: 'mage', elementList: ['WATER'], levelNumber: 12, sp: 3 });
const hitter = pig('hit', { levelNumber: 20 });
const tired = pig('tired', { levelNumber: 30, notReady: 'resting' });
const all = [tired, hitter, mage, healer, tank];
const query = { element: null, classId: null, search: '', sort: 'level' as const };

describe('the camp groups its companions', () => {
  it('by class in a fixed order, the ready ones first, empty classes left out', () => {
    expect(crewGroups(all, query).map((g) => [g.classId, g.members.map((f) => f.key)])).toEqual([['tanker', ['tank']], ['striker', ['hit', 'tired']], ['mage', ['mage']], ['support', ['heal']]]);
  });
  it('and finds them by element, class and a name typed without marks', () => {
    const keys = (q: object) => crewGroups(all, { ...query, ...q }).flatMap((g) => g.members.map((f) => f.key));
    expect(keys({ element: 'WATER' })).toEqual(['mage']);
    expect(keys({ classId: 'support' })).toEqual(['heal']);
    expect(keys({ search: 'nang dao' })).toEqual(['heal']);
    expect(keys({ search: 'nobody' })).toEqual([]);
  });
});

describe('the camp judges and suggests a team', () => {
  it('suggests one of each role, never one that rests', () => {
    expect(suggestTeam(all, undefined)).toEqual(['tank', 'hit', 'heal']);
    expect(suggestTeam([tired], undefined)).toEqual([]);
    expect(suggestTeam([hitter, tired], undefined)).toEqual(['hit']);
  });
  it('knows which roles are missing', () => {
    expect(teamRoles([hitter]).filter((r) => r.on).map((r) => r.id)).toEqual(['damage']);
    expect(freeSlots([hitter])).toEqual(['tank', 'heal']);
    expect(freeSlots([tank, healer, hitter])).toEqual([]);
  });
  it('sets the level against the region', () => {
    const [id, zone] = Object.entries(ZONES)[0]!;
    const at = (levelNumber: number) => levelMatch([pig('a', { levelNumber })], id)?.verdict;
    expect(at(zone.levels[1])).toBe('fit');
    expect(at(zone.levels[1] + 1)).toBe('easy');
    expect(levelMatch([], id)).toBeNull();
    expect(levelMatch([hitter], 'no-such-zone')).toBeNull();
  });
  it('opens the tree of the one with the most points, in the team first', () => {
    expect(treeOwner(all, [])?.key).toBe('mage');
    expect(treeOwner(all, ['hit', 'tank'])?.key).toBe('hit');
    expect(treeOwner([], [])).toBeNull();
  });
});
