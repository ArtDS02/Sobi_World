// Season FX counts, sizes, flip and gusts as the reviewer measures them (fx-polish U1 v3): a pure re-run of the layer's spawn loop
// with a fixed rng, so light is 45-60 % of full whatever the frame timing and every season meets its density at full.
import { describe, expect, it } from 'vitest';
import { SEASON_FX } from '../../src/areas/farm/scene/config/seasonFxTable';
import { activeEmitters, particlePose, spawnParticle, type FxParticle } from '../../src/areas/farm/scene/fx/seasonFxRules';
import { DEPTH_VIEW, GUST_VIEW, GustTrack } from '../../src/areas/farm/scene/fx/seasonFxDepth';
import { seededRng } from '../../src/core/rng';
import type { DayPhase } from '../../src/core/config/dayNight';
import type { SeasonId } from '../../src/core/config/seasons';

const view = { x: 0, y: 0, width: 1600, height: 900 };
const ids = ['prop_red_tree', 'prop_bush', 'prop_sunflower', 'prop_water_well', 'prop_fence_section', 'prop_pig_house', 'prop_hay_shed'];
const anchors = ids.map((id, i) => ({ id, x: 200 + i * 180, y: 400, width: 160, height: 140 }));
const mean = (r: readonly [number, number]) => (r[0] + r[1]) / 2;

/** The layer's loop (prewarm fill, interval spawns within the cap), stepped at 60 fps; returns the visible particles per emitter. */
function simulate(season: SeasonId, phase: DayPhase, level: number, seed: number, ms = 12000) {
  const rng = seededRng(seed);
  const act = activeEmitters(season, phase, undefined, undefined, level);
  const live: { id: string; p: FxParticle }[] = [];
  const next = new Map<string, number>();
  for (const a of act) {
    const n = Math.min(a.maxActive, Math.round((a.chance * mean(a.emitter.burst) * mean(a.emitter.lifetimeMs)) / mean(a.intervalMs)));
    for (let k = 0; k < n; k++) {
      const p = spawnParticle(a.emitter, 8, view, anchors, 0, rng, level >= 1)!;
      p.bornAt = -rng.next() * p.lifeMs;
      live.push({ id: a.emitter.id, p });
    }
  }
  for (let t = 0; t <= ms; t += 1000 / 60) {
    for (const a of act) {
      const wait = () => a.intervalMs[0] + (a.intervalMs[1] - a.intervalMs[0]) * rng.next();
      const due = next.get(a.emitter.id);
      if (due === undefined) next.set(a.emitter.id, t + wait() * rng.next());
      if (due === undefined || t < due) continue;
      const alive = live.filter((l) => l.id === a.emitter.id).length;
      const behind = alive < a.maxActive;
      next.set(a.emitter.id, t + wait() * (behind ? 0.5 : 1));
      if (!behind && rng.next() >= a.chance) continue;
      const drawn = Math.round(a.emitter.burst[0] + (a.emitter.burst[1] - a.emitter.burst[0]) * rng.next());
      const burst = a.maxActive - alive > drawn ? a.emitter.burst[1] : drawn;
      for (let k = 0; k < Math.min(burst, a.maxActive - alive); k++) live.push({ id: a.emitter.id, p: spawnParticle(a.emitter, 8, view, anchors, t, rng, level >= 1)! });
    }
    for (let i = live.length - 1; i >= 0; i--) if (t - live[i]!.p.bornAt >= live[i]!.p.lifeMs) live.splice(i, 1);
  }
  const shown = live.filter((l) => {
    const e = act.find((a) => a.emitter.id === l.id)!.emitter;
    return particlePose(e, l.p, ms).alpha > 0.02;
  });
  const by: Record<string, number> = {};
  for (const l of shown) by[l.id] = (by[l.id] ?? 0) + 1;
  return { total: shown.length, by };
}

const SCENES: [string, SeasonId, DayPhase, (by: Record<string, number>) => number, number][] = [
  ['F1 spring day', 'spring', 'day', (b) => (b.spring_petals ?? 0) + (b.spring_pollen ?? 0), 14],
  ['F2 summer day', 'summer', 'day', (b) => b.summer_dust ?? 0, 10],
  ['F3 summer night', 'summer', 'night', (b) => b.summer_fireflies ?? 0, 12],
  ['F4 autumn', 'autumn', 'afternoon', (b) => (b.autumn_leaves ?? 0) + (b.autumn_leaf_tumble ?? 0), 12],
  ['F5 winter', 'winter', 'day', (b) => (b.winter_snow ?? 0) + (b.winter_flakes ?? 0), 30],
];

describe('season FX level and density (U1 v3)', () => {
  it.each(SCENES)('%s: full meets its density, light is 45-60 % of full, off is empty (fixed rng, 3 seeds)', (_n, season, phase, main, min) => {
    expect(activeEmitters(season, phase, undefined, undefined, 0)).toEqual([]);
    for (const seed of [1, 7, 42]) {
      const full = simulate(season, phase, 1, seed);
      const light = simulate(season, phase, 0.5, seed);
      expect(main(full.by)).toBeGreaterThanOrEqual(min);
      const ratio = light.total / full.total;
      expect(ratio).toBeGreaterThanOrEqual(0.45);
      expect(ratio).toBeLessThanOrEqual(0.6);
    }
  });

  it('every interval emitter is spawned faster than it dies, so the cap alone sets the count', () => {
    for (const list of Object.values(SEASON_FX))
      for (const e of list) {
        if (e.gustBurst) continue; // wind streaks come with the gusts
        const rate = (e.density * mean(e.burst)) / mean(e.spawnIntervalMs);
        expect(rate * mean(e.lifetimeMs)).toBeGreaterThanOrEqual(1.3 * e.maxActive);
      }
  });

  it('far : near size is at most 1 : 1.8; near leaves 24-28 px, mid at least 16 px; firefly glow 24-36 px at most 0.35', () => {
    expect(DEPTH_VIEW.size[2] / DEPTH_VIEW.size[0]).toBeLessThanOrEqual(1.8);
    for (const id of ['autumn_leaves', 'spring_petals']) {
      const e = SEASON_FX[id.startsWith('autumn') ? 'autumn' : 'spring'].find((x) => x.id === id)!;
      expect(e.size[0]).toBeGreaterThanOrEqual(24);
      expect(e.size[1]).toBeLessThanOrEqual(28);
      expect(e.size[0] * DEPTH_VIEW.size[1]).toBeGreaterThanOrEqual(16);
    }
    const ff = SEASON_FX.summer.find((x) => x.id === 'summer_fireflies')!;
    expect(ff.halo!.alpha).toBeLessThanOrEqual(0.35);
    expect(ff.halo!.px![0]).toBeGreaterThanOrEqual(24);
    expect(ff.halo!.px![1]).toBeLessThanOrEqual(36);
    // The firefly art fills about 36 / 64 of its frame: its body is still at least 6 px (no depth band shrinks it).
    expect(ff.depth).toBeFalsy();
    expect(ff.size[0] * (36 / 64)).toBeGreaterThanOrEqual(6);
  });

  it('near petals and leaves visibly turn over: most change width by 40 % or more from one 250 ms frame to the next', () => {
    for (const e of [SEASON_FX.spring[0]!, SEASON_FX.autumn[0]!, SEASON_FX.autumn[1]!]) {
      const rng = seededRng(9);
      let big = 0;
      const n = 300;
      for (let i = 0; i < n; i++) {
        const p = spawnParticle(e, 8, view, [], 0, rng)!;
        const t = 2000 + rng.next() * 4000;
        const a = particlePose(e, p, t).scaleX;
        const b = particlePose(e, p, t + 250).scaleX;
        if (Math.abs(a - b) / Math.max(a, b) >= 0.4) big++;
      }
      expect(big / n).toBeGreaterThan(0.5);
    }
  });

  it('a gust moves every band at least 80 px inside its own 1.2 s, near first, and tilts the fall while it blows', () => {
    for (const d of [0, 1, 2] as const) {
      const g = new GustTrack(seededRng(4));
      g.offset(d, 0);
      g.force();
      const start = GUST_VIEW.delayMs[d];
      expect(g.offset(d, 1)).toBe(0);
      expect(g.offset(d, start + GUST_VIEW.durMs) - g.offset(d, start)).toBeGreaterThanOrEqual(80);
    }
    const g = new GustTrack(seededRng(4));
    g.offset(2, 0);
    g.force();
    g.offset(2, 10);
    expect(g.started).toBe(1);
    g.offset(2, 610);
    expect(g.wind(2, 610)).toBeGreaterThan(0.9);
    expect(g.wind(0, 610)).toBeLessThan(g.wind(2, 610));
    const leaf = SEASON_FX.autumn[0]!;
    const p = spawnParticle(leaf, 8, view, [], 0, seededRng(3))!;
    expect(particlePose(leaf, p, 1000, 0, 1).angle - particlePose(leaf, p, 1000, 0, 0).angle).toBe(leaf.gustTilt);
  });
});
