// Seasonal FX (DECISIONS MU-2): emitters per season + day / night, tuning, spawn and motion.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SEASON_FX_ART_IDS, SEASON_FX_LIMITS, SEASON_FX_TUNING } from '../../src/areas/farm/scene/config/seasonFx';
import { SEASON_FX } from '../../src/areas/farm/scene/config/seasonFxTable';
import { SEASON_IDS } from '../../src/core/config/seasons';
import { activeEmitters, particlePose, seasonFxIssues, spawnParticle } from '../../src/areas/farm/scene/fx/seasonFxRules';
import { seededRng } from '../../src/core/rng';

const ids = (season: (typeof SEASON_IDS)[number], phase: Parameters<typeof activeEmitters>[1]) =>
  activeEmitters(season, phase).map((a) => a.emitter.id);
const view = { x: 0, y: 0, width: 1600, height: 900 };
const manifest = JSON.parse(readFileSync('public/assets/manifest/assets.json', 'utf8')) as {
  fx: { id: string; frames?: { count: number } }[];
};

describe('seasonal FX (MU-2)', () => {
  it('butterflies fly by day in spring and summer; the rest of the air is the environment kit (ui/world/env)', () => {
    expect(ids('spring', 'day')).toEqual(['spring_butterflies']);
    expect(ids('summer', 'day')).toEqual(['summer_butterflies']);
    for (const s of SEASON_IDS) expect(ids(s, 'night')).toEqual([]);
    for (const s of ['autumn', 'winter'] as const) expect(ids(s, 'day')).toEqual([]);
  });

  it('tuning: global off, per-emitter off, density scales the cap, capped; the effects level thins them', () => {
    const one = SEASON_FX.spring[0]!;
    expect(activeEmitters('spring', 'day', { ...SEASON_FX_TUNING, enabled: false })).toEqual([]);
    const off = { enabled: true, density: 1, emitters: { spring_butterflies: { enabled: false, density: 1, spawnRate: 1 } } };
    expect(activeEmitters('spring', 'day', off)).toEqual([]);
    expect(activeEmitters('spring', 'day', { enabled: true, density: 0.5, emitters: {} })[0]!.maxActive).toBe(Math.round(one.maxActive / 2));
    const max = { enabled: true, density: 2, emitters: { spring_butterflies: { enabled: true, density: 2, spawnRate: 4 } } };
    const a = activeEmitters('spring', 'day', max)[0]!;
    expect(a.maxActive).toBeLessThanOrEqual(SEASON_FX_LIMITS.maxActiveCap);
    expect(a.intervalMs[0]).toBeCloseTo(one.spawnIntervalMs[0] / 4);
    expect(activeEmitters('spring', 'day', undefined, undefined, 0)).toEqual([]);
    expect(activeEmitters('spring', 'day', undefined, undefined, 0.5)[0]!.maxActive).toBe(Math.round(one.maxActive / 2));
  });

  it('every emitter is sparse and bounded and uses a known art strip with enough frames', () => {
    for (const list of Object.values(SEASON_FX))
      for (const e of list) {
        expect(SEASON_FX_ART_IDS).toContain(e.art);
        expect(e.maxActive).toBeGreaterThan(0);
        expect(e.maxActive).toBeLessThanOrEqual(SEASON_FX_LIMITS.maxActiveCap);
        expect(e.spawnIntervalMs[0]).toBeGreaterThanOrEqual(300);
        expect(e.density).toBeGreaterThan(0);
        expect(e.density).toBeLessThanOrEqual(1);
        expect(e.opacity[1]).toBeLessThanOrEqual(1);
        const count = manifest.fx.find((r) => r.id === e.art)?.frames?.count ?? 1;
        for (const f of e.frames ?? []) expect(f).toBeLessThan(count);
        if (e.flap) expect(count % e.flap.size).toBe(0);
        if (e.area === 'anchors') expect(e.anchors?.length).toBeGreaterThan(0);
      }
  });

  it('anchored emitters gather around their placements, or skip when none is on the farm', () => {
    const e = SEASON_FX.spring.find((x) => x.id === 'spring_butterflies')!;
    const tree = { id: 'prop_red_tree', x: 400, y: 300, width: 100, height: 120 };
    const rng = seededRng(3);
    expect(spawnParticle(e, 6, view, [], 0, rng)).toBeNull();
    for (let i = 0; i < 30; i++) {
      const p = spawnParticle(e, 6, view, [tree], 0, rng)!;
      expect(Math.abs(p.x0 - tree.x)).toBeLessThanOrEqual(tree.width);
      expect(Math.abs(p.y0 - tree.y)).toBeLessThanOrEqual(tree.height);
      expect(p.frame % 2).toBe(0); // first frame of a wing-flap pair
      const pose = particlePose(e, p, 500);
      expect([p.frame, p.frame + 1]).toContain(pose.frame);
    }
  });

  it('admin tuning validation', () => {
    expect(seasonFxIssues(SEASON_FX_TUNING)).toEqual([]);
    expect(
      seasonFxIssues({ enabled: true, density: 5, emitters: { nope: { enabled: true, density: -1, spawnRate: 99 } } }),
    ).toHaveLength(4);
  });
});
