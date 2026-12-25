import { describe, expect, it } from 'vitest';
import { objectLeft, objectSpent, objectState, SIDE_ROOM, type ObjectStateInput } from '../../src/areas/adventure/logic/map2d/objectState';
import { REQUIRED_STATES } from '../../src/areas/adventure/logic/map2d/bind';
import { OBJECT_KINDS } from '../../src/areas/adventure/logic/map2d/pack';

const base: ObjectStateInput = { openedChests: [], openedGates: [], litPuzzles: [], usedSpots: [], springUsed: false, portalLit: false, exits: [{ id: 'e1', open: false, lock: 'guardian' }] };

describe('objectState: the picture state the game says', () => {
  it('starts shut, dark and locked', () => {
    expect(objectState('chest', 'c1', base)).toBe('closed');
    expect(objectState('gate', 'g1', base)).toBe('closed');
    expect(objectState('exit', 'e1', base)).toBe('locked');
    expect(objectState('portal', 'p', base)).toBe('off');
    expect(objectState('puzzle', 'z', base)).toBe('off');
  });

  it('follows the lists of the game', () => {
    const s: ObjectStateInput = { ...base, openedChests: ['c1'], openedGates: ['g1'], litPuzzles: ['z'], portalLit: true, exits: [{ id: 'e1', open: true, lock: null }] };
    expect(objectState('chest', 'c1', s)).toBe('open');
    expect(objectState('chest', 'c2', s)).toBe('closed');
    expect(objectState('gate', 'g1', s)).toBe('open');
    expect(objectState('exit', 'e1', s)).toBe('open');
    expect(objectState('exit', 'unknown', s)).toBe('locked');
    expect(objectState('portal', 'p', s)).toBe('on');
    expect(objectState('puzzle', 'z', s)).toBe('on');
  });

  it('always names a state the pack must picture', () => {
    const s: ObjectStateInput = { ...base, openedChests: ['x'], openedGates: ['x'], portalLit: true, exits: [{ id: 'x', open: true, lock: null }] };
    for (const kind of OBJECT_KINDS) for (const st of [base, s]) expect((REQUIRED_STATES[kind] as readonly string[]).includes(objectState(kind, 'x', st))).toBe(true);
  });

  it('dims spent spots and the used spring only', () => {
    const s: ObjectStateInput = { ...base, usedSpots: ['n1'], springUsed: true };
    expect(objectSpent('npc', 'n1', s)).toBe(true);
    expect(objectSpent('npc', 'n2', s)).toBe(false);
    expect(objectSpent('spring', 's', s)).toBe(true);
    expect(objectSpent('chest', 'n1', s)).toBe(false);
    expect(objectSpent('spring', 's', base)).toBe(false);
  });
});

describe('objectLeft: a thing stays inside the picture\'s sides', () => {
  it('keeps a thing in the middle where it is', () => {
    expect(objectLeft({ chan: [1280, 240], ax: 90, w: 194 }, 2560)).toBe(1190);
  });
  it('moves an exit on the edge in by the side room', () => {
    expect(objectLeft({ chan: [2487.5, 360], ax: 49, w: 122 }, 2560)).toBe(2560 - SIDE_ROOM - 122);
    expect(objectLeft({ chan: [47.5, 920], ax: 47.5, w: 114 }, 2560)).toBe(SIDE_ROOM);
  });
});
