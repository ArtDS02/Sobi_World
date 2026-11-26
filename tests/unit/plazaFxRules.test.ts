import { describe, expect, it } from 'vitest';
import { mulberry32 } from '../../src/core/rng';
import { fxScale } from '../../src/ui/world/fxLevel';
import { FX_DROP, FX_MOTE, FX_SPARK4 } from '../../src/ui/world/fxTextures';
import { PLAZA_AMBIENT } from '../../src/areas/plaza/scene/ambientConfig';
import {
  cloudLook,
  doorSpark,
  dustSpeck,
  envelope,
  fallMs,
  fountainDrop,
  portalSpark,
  pose,
  scaled,
  spawnEvery,
  splashRing,
} from '../../src/areas/plaza/scene/plazaFxRules';

const gate = { x: 200, y: 300, width: 160, height: 220 };

describe('plaza fx rules', () => {
  it('fades in and out (no pop) and is gone outside its life', () => {
    expect(envelope(0)).toBe(0);
    expect(envelope(0.4)).toBe(1);
    expect(envelope(0.999)).toBeLessThan(0.01);
    const p = portalSpark(mulberry32(1), gate, 0);
    expect(pose(p, -1, true)).toBeNull();
    expect(pose(p, p.lifeMs, true)).toBeNull();
    expect(pose(p, p.lifeMs * 0.4, true)!.alpha).toBeGreaterThan(0.5);
  });

  it('a fountain drop rises, falls back and ends on the basin line, inside the basin', () => {
    const rng = mulberry32(7);
    for (let i = 0; i < 40; i++) {
      const d = fountainDrop(rng, { x: 500, y: 300 }, 360, 40);
      expect(d.tex).toBe(FX_DROP);
      expect(d.ringOnEnd).toBe(true);
      const end = pose(d, d.lifeMs - 0.01, false)!;
      expect(end.y).toBeCloseTo(360, 0);
      expect(Math.abs(end.x - 500)).toBeLessThanOrEqual(40.5);
      expect(pose(d, d.lifeMs * 0.1, false)!.y).toBeLessThan(300);
      // Out to a side, never straight up over the figure.
      expect(Math.abs(d.vx)).toBeGreaterThan(0);
    }
    expect(fallMs(0, -100, 400, 0)).toBeCloseTo(500, 5);
    expect(splashRing({ x: 1, y: 2 }).squash).toBeLessThan(1);
    expect(splashRing({ x: 1, y: 2 }, true).size[1]).toBeLessThan(splashRing({ x: 1, y: 2 }).size[1]);
  });

  it('portal stars swirl up and are four-point stars (a soft speck only every few)', () => {
    const rng = mulberry32(3);
    const pieces = Array.from({ length: 9 }, (_, n) => portalSpark(rng, gate, n));
    expect(pieces.filter((p) => p.tex === FX_SPARK4).length).toBe(6);
    expect(pieces.filter((p) => p.tex === FX_MOTE).length).toBe(3);
    for (const p of pieces) expect(pose(p, p.lifeMs * 0.9, false)!.y).toBeLessThan(p.y);
  });

  it('a hovered door welcome is staggered; specks are mostly motes with sparse glints', () => {
    const rng = mulberry32(5);
    const a = doorSpark(rng, gate, 0);
    const b = doorSpark(rng, gate, 200);
    expect(pose(a, 10, false)).not.toBeNull();
    expect(pose(b, b.ageMs + 10, false)).toBeNull();
    const specks = Array.from({ length: 9 }, (_, n) => dustSpeck(rng, gate, n));
    expect(specks.filter((p) => p.tex === FX_SPARK4).length).toBe(2);
  });

  it('twinkle only moves the alpha when allowed', () => {
    const p = doorSpark(mulberry32(9), gate, 0);
    const still = [100, 300, 500].map((ms) => pose(p, p.lifeMs * 0.3 + ms / 10, false)!.alpha);
    expect(new Set(still.map((x) => x.toFixed(4))).size).toBe(1);
  });

  it('effects level: off none, light half, full all', () => {
    expect(spawnEvery(150, fxScale('off', false))).toBe(Infinity);
    expect(spawnEvery(150, fxScale('light', false))).toBe(300);
    expect(spawnEvery(150, fxScale('full', false))).toBe(150);
    expect(scaled(5, fxScale('light', false))).toBe(3);
    expect(scaled(5, fxScale('off', false))).toBe(0);
  });

  it('clouds: far ones at most half as fast as near ones, and smaller', () => {
    const looks = PLAZA_AMBIENT.clouds.ids.map((_, i) => cloudLook(i));
    const far = looks.filter((l) => l.layer === 0);
    const near = looks.filter((l) => l.layer === 2);
    expect(far.length).toBeGreaterThan(0);
    expect(near.length).toBeGreaterThan(0);
    for (const f of far) for (const n of near) {
      expect(n.speed).toBeGreaterThanOrEqual(f.speed * 2);
      expect(n.width).toBeGreaterThan(f.width);
    }
  });
});
