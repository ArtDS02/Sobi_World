import { describe, expect, it } from 'vitest';
import { edgeBand, edgeStrips, maxJump, seamStats } from '../../src/areas/adventure/logic/map2d/edge';
import { DEFAULT_PACK_BASE, packBaseOf } from '../../src/areas/adventure/logic/map2d/flag';

describe('packBaseOf', () => {
  it('needs both flags', () => {
    expect(packBaseOf('')).toBeNull();
    expect(packBaseOf('?dev')).toBeNull();
    expect(packBaseOf('?m2d')).toBeNull();
    expect(packBaseOf('?dev&map2d')).toBeNull();
  });
  it('defaults to the Deep Forest pack and takes a plain folder', () => {
    expect(packBaseOf('?dev&m2d')).toBe(DEFAULT_PACK_BASE);
    expect(packBaseOf('?dev&m2d=/art_inbox/x/pack/')).toBe('/art_inbox/x/pack');
  });
  it('refuses anything that is not a path on this server', () => {
    for (const bad of ['http://evil.example/p', '//evil.example/p', '/a/../b', 'rel/path', '/a\b']) expect(packBaseOf(`?dev&m2d=${encodeURIComponent(bad)}`)).toBeNull();
    expect(packBaseOf('?dev&m2d=%E0%A4%A')).toBeNull();
    expect(packBaseOf('?m2d=%2Fa&dev&x=1')).toBe('/a');
  });
});

describe('edgeStrips', () => {
  const strips = edgeStrips(2560, 1440, { top: 320, bottom: 120, side: 700 });
  const by = (n: string) => strips.find((s) => s.name === n)!;
  it('lies around the picture without overlap or gap', () => {
    expect(strips).toHaveLength(8);
    const area = strips.reduce((t, s) => t + s.w * s.h, 0);
    expect(area).toBe((2560 + 1400) * (1440 + 440) - 2560 * 1440);
  });
  it('mirrors the picture next to it', () => {
    expect(by('bottom')).toMatchObject({ x: 0, y: 1440, w: 2560, h: 120, src: { x: 0, y: 1320, w: 2560, h: 120 }, flipY: true, flipX: false });
    expect(by('left')).toMatchObject({ x: -700, y: 0, src: { x: 0, y: 0, w: 700, h: 1440 }, flipX: true });
    expect(by('top-right')).toMatchObject({ x: 2560, y: -320, src: { x: 1860, y: 0, w: 700, h: 320 }, fadeX: 1, fadeY: -1 });
  });
});

describe('maxJump', () => {
  it('is the biggest step between neighbours', () => {
    expect(maxJump([10, 10, 10])).toBe(0);
    expect(maxJump([0, 51, 51, 0])).toBeCloseTo(0.2);
    expect(maxJump([])).toBe(0);
  });
});

describe('seamStats', () => {
  it('sees nothing where a strip mirrors the picture', () => {
    // The picture darkens toward its edge; the strip mirrors it (line k out = line -k-1 in).
    const picture = (k: number) => Array.from({ length: 8 }, (_, i) => 120 + k * 2 + (i % 3));
    const s = seamStats((k) => (k < 0 ? picture(k) : picture(-k - 1)), 16);
    expect(s.step).toBeLessThan(0.02);
    expect(s.pixel).toBeLessThanOrEqual(s.basePixel);
    expect(Math.abs(s.tone)).toBeLessThan(0.01);
  });
  it('sees a dark line and a darker strip', () => {
    const s = seamStats((k) => Array.from({ length: 8 }, () => (k === 0 ? 20 : k > 0 ? 70 : 140)), 16);
    expect(s.step).toBeGreaterThan(0.4);
    expect(s.tone).toBeLessThan(-0.2);
  });
});

describe('edgeBand', () => {
  const strips = edgeStrips(2560, 1440, { top: 320, bottom: 120, side: 700 });
  const of = (name: string) => edgeBand(strips.find((s) => s.name === name)!, 2560, 1440, 40);
  it('takes only the band next to the edge it fades from', () => {
    expect(of('top')).toEqual({ x: 0, y: 0, w: 2560, h: 40 });
    expect(of('bottom')).toEqual({ x: 0, y: 1400, w: 2560, h: 40 });
    expect(of('right')).toEqual({ x: 2520, y: 0, w: 40, h: 1440 });
    expect(of('top-left')).toEqual({ x: 0, y: 0, w: 40, h: 40 });
  });
});
