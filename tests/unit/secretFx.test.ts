import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../src/core/rng';
import { GATHER_MS, HIT_MS, secretMs, secretPieces, secretPose } from '../../src/areas/adventure/scene/secretFx';
import { RECIPES } from '../../src/areas/adventure/scene/battleAmbientRecipes';
import { fxCount, fxScale } from '../../src/ui/world/fxLevel';

describe('fx_secret_found plan (fx-polish U7)', () => {
  const pieces = secretPieces(mulberry32(7), false);
  const sparks = pieces.filter((p) => p.kind === 'spark');

  it('has four beats within 1300 ms: 6 gathering sparks, the picture swell, 1 ring + 8 thrown sparks fading 400-900 ms', () => {
    expect(secretMs(pieces)).toBeLessThanOrEqual(1300);
    expect(sparks.filter((p) => p.inward)).toHaveLength(6);
    for (const p of sparks.filter((s) => s.inward)) expect(p.startMs + p.lifeMs).toBe(GATHER_MS);
    expect(pieces.filter((p) => p.kind === 'ring')).toHaveLength(1);
    const thrown = sparks.filter((p) => !p.inward);
    expect(thrown).toHaveLength(8);
    for (const p of thrown) {
      expect(p.startMs).toBe(HIT_MS);
      expect(p.lifeMs).toBeGreaterThanOrEqual(400);
      expect(p.lifeMs).toBeLessThanOrEqual(900);
    }
    // Varied: not all the same reach or life.
    expect(new Set(thrown.map((p) => p.lifeMs)).size).toBeGreaterThan(4);
  });

  it('swells the picture from 0.4 to 1.05 in 110 ms, then fades it out', () => {
    const art = pieces.find((p) => p.kind === 'art')!;
    expect(secretPose(art, 0)!.size).toBeCloseTo(0.4, 2);
    expect(secretPose(art, 110)!.size).toBeCloseTo(1.05, 2);
    expect(secretPose(art, art.lifeMs)!.alpha).toBeCloseTo(0, 2);
    expect(secretPose(art, -1)).toBeNull();
  });

  it('is the same picture for the same seed; still shows only the picture fading in and out', () => {
    expect(secretPieces(mulberry32(7), false)).toEqual(pieces);
    const still = secretPieces(mulberry32(7), true);
    expect(still).toHaveLength(1);
    expect(secretPose(still[0]!, 300)!.alpha).toBeCloseTo(1, 2);
    expect(secretPose(still[0]!, 300)!.size).toBe(1);
  });
});

describe('battle air recipes (fx-polish U7)', () => {
  it('draws at least two shapes per style and stays light (<= 30 at full, about half at light, none off)', () => {
    for (const recipes of Object.values(RECIPES)) {
      expect(new Set(recipes.map((r) => r.tex)).size).toBeGreaterThanOrEqual(2);
      const full = recipes.reduce((n, r) => n + fxCount(r.count, fxScale('full', false)), 0);
      const light = recipes.reduce((n, r) => n + fxCount(r.count, fxScale('light', false)), 0);
      expect(full).toBeLessThanOrEqual(30);
      expect(Math.abs(light - full / 2)).toBeLessThanOrEqual(recipes.length);
      expect(recipes.reduce((n, r) => n + fxCount(r.count, fxScale('off', false)), 0)).toBe(0);
    }
  });
});
