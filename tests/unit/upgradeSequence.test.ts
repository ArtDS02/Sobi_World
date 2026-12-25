// fx-polish U4: the pure pieces of the Garden / Cloud one-shot effects and the four beats of the upgrade sequence.
import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../src/core/rng';
import { landingMs, piece, piecePose, piecesMs } from '../../src/systems/animation/fxPiece';
import { effectsScale } from '../../src/systems/animation/rankAtmosphere';
import { upgradePlan } from '../../src/systems/animation/upgradeFx';
import { FX_BUBBLE, FX_DROP, FX_RING, FX_SPARK4, FX_STREAK } from '../../src/ui/world/fxTextures';
import { planUpgrade, plotPitch } from '../../src/ui/world/upgradeSequence';
import { planBubbles, planDropFan, planRipen } from '../../src/ui/world/worldBursts';

const field = { x: 300, y: 200, width: 900, height: 450 };
const plots = Array.from({ length: 12 }, (_, i) => ({ x: 380 + (i % 6) * 140, y: 300 + Math.floor(i / 6) * 150 }));
const input = (mode: 'full' | 'light') => ({ field, plots, plan: upgradePlan(1, effectsScale(mode))!, colours: { light: 0xfff0c0, petal: 0xf7a8c8, spark: 0xffd36b }, keys: { glow: 'glow', petal: 'petal' } });
const live = (pieces: ReturnType<typeof planUpgrade>['layers'][number]['pieces'], ms: number) => pieces.filter((p) => (piecePose(p, ms - p.delayMs)?.alpha ?? 0) > 0.05);

describe('fxPiece', () => {
  it('a falling drop leans along its velocity and stretches with its speed', () => {
    const p = piece({ key: FX_DROP, lifeMs: 600, sizePx: 24, vx: 0, vy: 0, gravity: 1500, align: true, stretch: 0.6 });
    const q = piecePose(p, 500)!;
    expect(Math.abs(q.angle)).toBeLessThan(1); // straight down = upright texture
    expect(q.scaleY / q.scaleX).toBeGreaterThan(1.4);
  });

  it('landingMs finds when an arc comes back down through the ground', () => {
    const t = landingMs({ vy: -300, gravity: 1500 }, 60)!;
    const p = piece({ key: FX_DROP, lifeMs: 2000, sizePx: 10, vy: -300, gravity: 1500 });
    expect(piecePose(p, t)!.y).toBeCloseTo(60, 3);
  });
});

describe('Garden / Cloud bursts', () => {
  it('every drop lands in a flat ring (0.35) with two or three droplets', () => {
    const pieces = planDropFan({ count: 8, reach: [40, 80], rise: [30, 50], ground: [50, 80], spreadMs: 300, sizePx: [22, 28] }, mulberry32(7));
    const rings = pieces.filter((p) => p.key === FX_RING);
    expect(rings).toHaveLength(8);
    for (const r of rings) expect(r.flatten).toBe(0.35);
    const drops = pieces.filter((p) => p.key === FX_DROP);
    expect(drops.length).toBeGreaterThanOrEqual(8 + 16);
    expect(drops.length).toBeLessThanOrEqual(8 + 24);
    expect(drops.every((d) => d.align)).toBe(true);
  });

  it('ripening stars pop 150 ms apart; bubbles are 0.5–1.2 × their base and pop into rings', () => {
    const stars = planRipen(mulberry32(3)).filter((p) => p.key === FX_SPARK4 && !p.add);
    expect(stars.map((s) => s.delayMs)).toEqual([0, 150, 300]);
    const b = planBubbles(mulberry32(3), 8, 40, 0xffffff, 0xeeeeee);
    const bubbles = b.filter((p) => p.key === FX_BUBBLE);
    expect(bubbles).toHaveLength(8);
    for (const p of bubbles) expect(p.sizePx >= 20 && p.sizePx <= 48).toBe(true);
    expect(b.filter((p) => p.key === FX_RING)).toHaveLength(8);
  });

  it('the same seed draws the same burst', () => {
    expect(planRipen(mulberry32(9))).toEqual(planRipen(mulberry32(9)));
  });
});

describe('planUpgrade', () => {
  it('shows the four beats at 100 / 250 / 450 / 1200 ms at full', () => {
    const seq = planUpgrade(input('full'), mulberry32(7));
    const [rings, glows, sparks] = seq.layers.map((l) => l.pieces) as [never, never, never];
    expect(live(sparks, 100).filter((p) => p.to !== null).length).toBeGreaterThanOrEqual(6); // gather
    expect(live(rings, 100)).toHaveLength(0);
    expect(live(rings, 250).length).toBeGreaterThanOrEqual(1); // release
    expect(live(sparks, 250).some((p) => p.key === FX_STREAK)).toBe(true);
    const plotGlows = (ms: number) => live(glows, ms).filter((p) => Math.abs(p.sizePx - plotPitch(plots) * 0.72) < 0.01);
    expect(plotGlows(450).length).toBeGreaterThanOrEqual(2); // hit, in turn
    expect(plotGlows(450).length).toBeLessThan(plots.length);
    expect(live(sparks, 1200).filter((p) => p.key === 'petal').length).toBeGreaterThanOrEqual(3); // afterglow
  });

  it('never lights a plot wider than 1.2 × a plot', () => {
    const seq = planUpgrade(input('full'), mulberry32(1));
    const pitch = plotPitch(plots);
    for (const p of seq.layers[1]!.pieces.filter((g) => Math.abs(g.sizePx - pitch * 0.72) < 0.01)) {
      let max = 0;
      for (let ms = 0; ms <= p.lifeMs; ms += 10) max = Math.max(max, piecePose(p, ms)!.scaleX * p.sizePx);
      expect(max).toBeLessThanOrEqual(1.2 * pitch + 0.01);
    }
  });

  it('second ring 160 ms behind and thinner; tilt ±0.12 by seed; light is the short version', () => {
    const full = planUpgrade({ ...input('full'), plan: upgradePlan(3, effectsScale('full'))! }, mulberry32(2));
    const [r1, r2] = full.layers[0]!.pieces;
    expect(r2!.delayMs - r1!.delayMs).toBe(160);
    expect(r2!.alpha).toBeLessThan(r1!.alpha);
    // The wide field rings use the thin ring texture when the scene gives one (not the small soft ring blown up).
    const thin = planUpgrade({ ...input('full'), keys: { glow: 'glow', petal: 'petal', ring: 'wide' } }, mulberry32(2));
    expect(thin.layers[0]!.pieces[0]!.key).toBe('wide');
    expect(Math.abs(full.tilt)).toBeCloseTo(0.12);
    const tilts = new Set(Array.from({ length: 40 }, (_, s) => planUpgrade(input('full'), mulberry32(s * 7919 + 13)).tilt));
    expect(tilts.size).toBe(2);
    const light = planUpgrade(input('light'), mulberry32(2));
    const end = (s: typeof light) => Math.max(...s.layers.map((l) => piecesMs(l.pieces)));
    expect(end(light)).toBeLessThan(end(planUpgrade(input('full'), mulberry32(2))));
    const count = (s: typeof light) => s.layers.reduce((n, l) => n + l.pieces.length, 0);
    expect(count(light)).toBeLessThan(count(planUpgrade(input('full'), mulberry32(2))));
  });
});
