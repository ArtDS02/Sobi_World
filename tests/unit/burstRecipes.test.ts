import { describe, expect, it } from 'vitest';
import { FEEDBACK_TABLE } from '../../src/areas/farm/scene/feedback/feedbackTable';
import { BURST_RECIPES, burstMs, piecePose, planBurst } from '../../src/areas/farm/scene/fx/burstRecipes';
import { fxRng, fxScale } from '../../src/ui/world/fxLevel';

const used = [...new Set(Object.values(FEEDBACK_TABLE).flatMap((r) => r.vfx))];
const full = fxScale('full', false);
const light = fxScale('light', false);
const off = fxScale('off', false);
const count = (fx: (typeof used)[number], scale = full) => {
  let n = 0;
  for (let s = 1; s <= 40; s++) n += planBurst(fx, fxRng(s), scale).length;
  return n;
};

describe('burstRecipes (fx-polish U3)', () => {
  it('has a recipe for every fx id the feedback table plays', () => {
    for (const fx of used) expect(BURST_RECIPES[fx]?.length ?? 0).toBeGreaterThan(0);
  });

  it('scales the pieces by the effects level: off none, light about half', () => {
    for (const fx of used) {
      expect(count(fx, off)).toBe(0);
      const ratio = count(fx, light) / count(fx, full);
      expect(ratio).toBeGreaterThan(0.4);
      expect(ratio).toBeLessThan(0.7);
    }
  });

  it('draws the same burst from the same seed', () => {
    expect(planBurst('fx_coin', fxRng(7), full)).toEqual(planBurst('fx_coin', fxRng(7), full));
  });

  it('keeps the designed counts of the main shapes at full', () => {
    const art = (fx: (typeof used)[number], seed: number) => planBurst(fx, fxRng(seed), full).filter((p) => p.texture === 'art').length;
    for (let s = 1; s <= 20; s++) {
      const crumbs = planBurst('fx_crumb', fxRng(s), full).filter((p) => p.texture === 'art' || p.texture.startsWith('fxt_crumb')).length;
      expect(crumbs).toBeGreaterThanOrEqual(8);
      expect(crumbs).toBeLessThanOrEqual(11);
      expect(planBurst('fx_smoke', fxRng(s), full).filter((p) => p.texture === 'fxt_puff').length).toBeGreaterThanOrEqual(4);
      expect(art('fx_bubble', s)).toBeGreaterThanOrEqual(5);
      expect(art('fx_coin', s)).toBeLessThanOrEqual(7);
      expect(art('fx_heart', s)).toBeLessThanOrEqual(5);
    }
  });

  it('gives each kind its own motion: crumbs fall, bubbles and hearts rise, sparkles spread', () => {
    const endY = (fx: (typeof used)[number]) => {
      const ps = planBurst(fx, fxRng(3), full).filter((p) => p.texture === 'art');
      return ps.reduce((n, p) => n + (piecePose(p, p.lifeMs)?.y ?? 0), 0) / ps.length;
    };
    expect(endY('fx_crumb')).toBeGreaterThan(30);
    expect(endY('fx_bubble')).toBeLessThan(-60);
    expect(endY('fx_heart')).toBeLessThan(-60);
    const coins = planBurst('fx_coin', fxRng(3), full).filter((p) => p.texture === 'art');
    expect(coins.every((p) => p.vy < 0 && p.gravity > 0)).toBe(true);
  });

  it('leaves an afterglow: some pieces still show 800-1200 ms after the start', () => {
    for (const fx of ['fx_crumb', 'fx_bubble', 'fx_coin', 'fx_heart', 'fx_sparkle', 'fx_smoke'] as const) {
      const ps = planBurst(fx, fxRng(7), full);
      const alive = ps.filter((p) => (piecePose(p, 900 - p.delayMs)?.alpha ?? 0) > 0.05).length;
      expect(alive, fx).toBeGreaterThanOrEqual(2);
      expect(burstMs(ps)).toBeLessThan(2000);
    }
  });

  it('flashes at most once per burst', () => {
    for (const fx of used) expect(planBurst(fx, fxRng(5), full).filter((p) => p.curve === 'flash' && p.sizePx > 60).length).toBeLessThanOrEqual(1);
  });
});
