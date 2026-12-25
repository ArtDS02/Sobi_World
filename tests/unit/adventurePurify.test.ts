import { describe, expect, it } from 'vitest';
import { glowCurve, PURIFY_MS, purifyPlan } from '../../src/areas/adventure/scene/battle/purifyPlan';
import { firstLook, isPurified, PURIFY_REVEAL_MS, purifyAlphas, revealStepTo, VEIL } from '../../src/areas/adventure/scene/map2d/purifyLook';
import { stepPlan } from '../../src/areas/adventure/ui/battlePlan';
import type { PlayingStep } from '../../src/areas/adventure/ui/battleFxView';

const step = (speed: number): PlayingStep => ({
  key: `k${speed}`,
  at: 0,
  fresh: false,
  enter: false,
  motion: { beats: [], reactions: [{ unit: 'foe', kind: 'ko', at: 100 }, { unit: 'me', kind: 'ko', at: 100 }], marks: [], eventAt: [], total: 100, speed },
}) as unknown as PlayingStep;
const sides = new Map<string, 'ally' | 'enemy'>([['me', 'ally'], ['foe', 'enemy']]);

describe('cleansing of a beaten monster', () => {
  it('plays on monsters only, instead of the knock-out puff', () => {
    const cues = stepPlan(step(1), sides, false);
    expect(cues.filter((c) => c.kind === 'purify').map((c) => c.unit)).toEqual(['foe']);
    expect(cues.filter((c) => c.kind === 'fx').map((c) => c.unit)).toEqual(['me']);
    expect(cues.filter((c) => c.kind === 'act').every((c) => c.cue.unit !== 'foe')).toBe(true);
  });

  it('follows the battle speed; reduced motion has none', () => {
    expect(stepPlan(step(0.5), sides, false).find((c) => c.kind === 'purify')).toMatchObject({ dur: PURIFY_MS / 2 });
    expect(stepPlan(step(1), sides, true).some((c) => c.kind === 'purify')).toBe(false);
  });

  it('draws less with less effects', () => {
    expect(purifyPlan('off')).toBeNull();
    expect(purifyPlan('light')!.streaks).toBeLessThan(purifyPlan('full')!.streaks);
    expect(purifyPlan('full', true)!.streaks).toBeGreaterThan(purifyPlan('full')!.streaks);
    expect(glowCurve(0)).toBe(0);
    expect(glowCurve(0.3)).toBeCloseTo(1);
    expect(glowCurve(1)).toBeCloseTo(0);
  });
});

describe('cleansed area', () => {
  it('is read from the corruption dropping below the area own', () => {
    expect(isPurified(30, 30)).toBe(false);
    expect(isPurified(30, 10)).toBe(true);
    expect(isPurified(10, 0)).toBe(true);
  });

  it('plays the change once, on the first look after the area was seen corrupted', () => {
    expect(firstLook('a', false, false)).toBe(0);
    expect(firstLook('a', true, false)).toBe(0);
    expect(firstLook('a', true, false)).toBe(1);
    // Never seen corrupted this session, or reduced motion: it is simply cleansed.
    expect(firstLook('b', true, false)).toBe(1);
    firstLook('c', false, false);
    expect(firstLook('c', true, true)).toBe(1);
  });

  it('brightens over the reveal time and stays', () => {
    let k = 0;
    for (let t = 0; t < PURIFY_REVEAL_MS; t += 100) k = revealStepTo(k, true, 100, false);
    expect(k).toBe(1);
    expect(revealStepTo(0, true, 16, true)).toBe(1);
    expect(purifyAlphas(0)).toEqual({ veil: VEIL.alpha, stain: 1, fresh: 0 });
    expect(purifyAlphas(1)).toEqual({ veil: 0, stain: 0, fresh: 1 });
  });
});
