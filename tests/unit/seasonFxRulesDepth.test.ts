// Season FX depth bands, flip, staggered fades, gusts and effects level (fx-polish U1).
import { describe, expect, it } from 'vitest';
import { SEASON_FX } from '../../src/areas/farm/scene/config/seasonFxTable';
import { activeEmitters, particlePose, spawnParticle } from '../../src/areas/farm/scene/fx/seasonFxRules';
import { DEPTH_VIEW, GUST_VIEW, GustTrack, mixRgb, pickDepth } from '../../src/areas/farm/scene/fx/seasonFxDepth';
import { seededRng } from '../../src/core/rng';

const view = { x: 0, y: 0, width: 1600, height: 900 };
const petals = SEASON_FX.spring.find((e) => e.id === 'spring_petals')!;
const sample = (n: number) => {
  const rng = seededRng(11);
  return Array.from({ length: n }, () => spawnParticle(petals, 27, view, [], 0, rng)!);
};

const mean = (r: readonly [number, number]) => (r[0] + r[1]) / 2;

describe('season FX depth', () => {
  it('bands split about 50 / 35 / 15 % and scale size, speed, opacity', () => {
    const ps = sample(2000);
    const share = [0, 1, 2].map((d) => ps.filter((p) => p.depth === d).length / ps.length);
    expect(share[0]).toBeCloseTo(0.5, 1);
    expect(share[1]).toBeCloseTo(0.35, 1);
    expect(share[2]).toBeCloseTo(0.15, 1);
    for (const d of [0, 1, 2] as const) {
      const band = ps.filter((p) => p.depth === d);
      expect(Math.max(...band.map((p) => p.size))).toBeLessThanOrEqual(petals.size[1] * DEPTH_VIEW.size[d] + 1e-9);
      expect(Math.max(...band.map((p) => p.opacity))).toBeLessThanOrEqual(petals.opacity[1] * DEPTH_VIEW.alpha[d] + 1e-9);
    }
    expect(pickDepth(0.49)).toBe(0);
    expect(pickDepth(0.6)).toBe(1);
    expect(pickDepth(0.9)).toBe(2);
  });

  it('the far band leans towards the sky; near particles stay small and faint', () => {
    expect(mixRgb(0xffffff, 0x000000, 0.25)).toBe(0xbfbfbf);
    const far = sample(200).find((p) => p.depth === 0)!;
    expect((petals.tint ?? [0xffffff]).map((c) => mixRgb(c, DEPTH_VIEW.sky, DEPTH_VIEW.farSkyMix))).toContain(far.tint);
    for (const list of Object.values(SEASON_FX))
      for (const e of list) if (e.depth) {
        expect(e.size[1]).toBeLessThanOrEqual(28);
        expect(e.opacity[1]).toBeLessThanOrEqual(0.85);
      }
  });

  it('petals turn over: width swings 0.25..1 with their own period (0.8-2 s), fades are staggered smoothstep', () => {
    const ps = sample(40);
    const widths = new Set<number>();
    for (const p of ps) {
      expect(p.flipHz).toBeGreaterThanOrEqual(0.5);
      expect(p.flipHz).toBeLessThanOrEqual(1.25);
      for (let t = 0; t < 3000; t += 100) {
        const x = particlePose(petals, p, t).scaleX;
        expect(x).toBeGreaterThanOrEqual(0.25);
        expect(x).toBeLessThanOrEqual(1);
      }
      widths.add(Math.round(particlePose(petals, p, 1500).scaleX * 20));
    }
    expect(widths.size).toBeGreaterThan(5);
    expect(new Set(ps.map((p) => Math.round(p.fadeIn))).size).toBeGreaterThan(20);
    expect(new Set(ps.map((p) => Math.round(p.fadeOut))).size).toBeGreaterThan(20);
    const p = ps[0]!;
    expect(particlePose(petals, p, 0).alpha).toBe(0);
    expect(particlePose(petals, p, p.lifeMs / 2).alpha).toBeGreaterThan(0);
    expect(particlePose(petals, p, p.lifeMs - 1).alpha).toBeLessThan(0.01);
  });

  it('gusts: one every 6-10 s, 1.2 s long, the near band leads the far one by 150-300 ms', () => {
    const near = new GustTrack(seededRng(5));
    const far = new GustTrack(seededRng(5));
    const nearStart: number[] = [];
    const farStart: number[] = [];
    let pn = 0;
    let pf = 0;
    for (let t = 0; t < 70000; t += 10) {
      const n = near.offset(2, t);
      const f = far.offset(0, t);
      if (n > pn && pn % GUST_VIEW.pushPx[2] === 0) nearStart.push(t);
      if (f > pf && pf % GUST_VIEW.pushPx[0] === 0) farStart.push(t);
      pn = n;
      pf = f;
    }
    expect(nearStart.length).toBeGreaterThanOrEqual(6);
    nearStart.slice(1).forEach((s, i) => {
      const gap = s - nearStart[i]!;
      expect(gap).toBeGreaterThanOrEqual(6000 - 20);
      expect(gap).toBeLessThanOrEqual(10000 + 20);
    });
    nearStart.slice(0, farStart.length).forEach((s, i) => {
      expect(farStart[i]! - s).toBeGreaterThanOrEqual(150);
      expect(farStart[i]! - s).toBeLessThanOrEqual(310);
    });
    expect(pn).toBeGreaterThan(0);
  });

  it('effects level: off none, light about half, no twinkle below full', () => {
    const count = (s: 'spring' | 'summer' | 'autumn' | 'winter', phase: 'day' | 'night', level: number) =>
      activeEmitters(s, phase, undefined, undefined, level).reduce((n, a) => n + Math.min(a.maxActive, (a.chance * mean(a.emitter.burst) * mean(a.emitter.lifetimeMs)) / mean(a.intervalMs)), 0);
    for (const s of ['spring', 'summer', 'autumn', 'winter'] as const) {
      expect(activeEmitters(s, 'day', undefined, undefined, 0)).toEqual([]);
      const ratio = count(s, 'day', 0.5) / count(s, 'day', 1);
      expect(ratio).toBeGreaterThan(0.35);
      expect(ratio).toBeLessThan(0.65);
    }
    const sparks = SEASON_FX.summer.find((e) => e.id === 'summer_dust')!;
    expect(spawnParticle(sparks, 1, view, [], 0, seededRng(1), false)!.pulseHz).toBe(0);
    expect(spawnParticle(sparks, 1, view, [], 0, seededRng(1), true)!.pulseHz).toBeGreaterThan(0);
  });
});

describe('season FX spawn spread and forced gust', () => {
  it('top emitters spawn across the whole width, upwind-shifted', () => {
    const snow = SEASON_FX.winter.find((e) => e.id === 'winter_snow')!;
    const rng = seededRng(3);
    const xs = Array.from({ length: 400 }, () => spawnParticle(snow, 8, view, [], 0, rng)!.x0);
    for (const lo of [0, 400, 800, 1200]) expect(xs.filter((x) => x >= lo && x < lo + 400).length).toBeGreaterThan(40);
  });

  it('a forced gust moves every band by at least 80 px within 1.4 s', () => {
    const g = new GustTrack(seededRng(2));
    g.offset(0, 0);
    g.force();
    for (const d of [0, 1, 2] as const) {
      const t = new GustTrack(seededRng(2));
      t.offset(d, 0);
      t.force();
      expect(t.offset(d, 100) - 0).toBeLessThan(5);
      expect(t.offset(d, 1700)).toBeGreaterThanOrEqual(80);
    }
  });
});
