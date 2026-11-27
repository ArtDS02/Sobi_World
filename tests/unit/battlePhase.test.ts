// A boss that changes its drawing with its phase: which drawing is on show before, during and after the blow that turns it.
import { describe, expect, it } from 'vitest';
import { RIGS } from '../../src/systems/animation';
import type { StepMark } from '../../src/areas/adventure/ui/battleMotion';
import { phaseLook, TRANSFORM_MS } from '../../src/areas/adventure/ui/battlePhase';
import { baseArt, bodyOf, phaseArt, phaseBefore } from '../../src/areas/adventure/ui/motionProfiles';

const BASE = 'enemy_old_treant';
const SECOND = 'enemy_old_treant_p2';
const mark: StepMark = { unit: 'boss', kind: 'phase', id: '1', at: 500, from: null };

describe('boss phase drawing', () => {
  it('maps a phase to its drawing and back', () => {
    expect(phaseArt(BASE, 0)).toBe(BASE);
    expect(phaseArt(BASE, 1)).toBe(SECOND);
    expect(phaseArt(BASE, 5)).toBe(SECOND);
    expect(phaseArt('enemy_forest_wolf', 1)).toBe('enemy_forest_wolf');
    expect(phaseBefore(SECOND)).toBe(BASE);
    expect(baseArt(SECOND)).toBe(BASE);
    expect(bodyOf(SECOND)).toBe(bodyOf(BASE));
  });

  it('has a rig for the later drawing', () => {
    expect(RIGS.has(SECOND)).toBe(true);
  });

  it('keeps the old drawing until the mark, then holds the transformation', () => {
    expect(phaseLook('boss', SECOND, [mark], 499)).toEqual({ art: BASE, transforming: false });
    expect(phaseLook('boss', SECOND, [mark], 500)).toEqual({ art: SECOND, transforming: true });
    expect(phaseLook('boss', SECOND, [mark], 500 + TRANSFORM_MS)).toEqual({ art: SECOND, transforming: false });
  });

  it('leaves other units and steps without a phase change alone', () => {
    expect(phaseLook('other', SECOND, [mark], 0)).toEqual({ art: SECOND, transforming: false });
    expect(phaseLook('boss', SECOND, [], 0)).toEqual({ art: SECOND, transforming: false });
  });
});
