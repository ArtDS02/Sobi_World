import { describe, expect, it } from 'vitest';
import { clampCentre, keepScroll, maxJump, rampAlpha, RAMP_PX, scrollRange } from '../../src/areas/adventure/logic/map2d/edge';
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

describe('clampCentre', () => {
  it('keeps a frame that fits inside the picture, stopping at the edge', () => {
    expect(clampCentre(10, 1600, 2560)).toBe(800);
    expect(clampCentre(2500, 1600, 2560)).toBe(1760);
    expect(clampCentre(1300, 1600, 2560)).toBe(1300);
  });
  it('centres a frame as big as or bigger than the picture', () => {
    expect(clampCentre(10, 3200, 2560)).toBe(1280);
    expect(clampCentre(2500, 2560, 2560)).toBe(1280);
  });
  it('never lets the frame show past either edge for any centre', () => {
    for (let c = -500; c <= 3000; c += 37) {
      const at = clampCentre(c, 1600, 2560);
      expect(at - 800).toBeGreaterThanOrEqual(0);
      expect(at + 800).toBeLessThanOrEqual(2560);
    }
  });
});

describe('keepScroll', () => {
  it('keeps a scroll inside scrollRange and leaves one without a range alone', () => {
    for (const zoom of [1, 1.3]) {
      const [lo, hi] = scrollRange(1600 / zoom, 1600, 2560, zoom)!;
      for (const s of [-50, lo, 300, hi, 2000]) expect(keepScroll(s, 1600 / zoom, 1600, 2560, zoom)).toBe(Math.min(hi, Math.max(lo, s)));
    }
    expect(keepScroll(-320, 3200, 3200, 2560, 1)).toBe(-320);
  });
});

describe('scrollRange', () => {
  it('is the scroll that puts the frame on each edge, in whole screen pixels', () => {
    // A 1600 px stage at zoom 1: the scroll is the frame's left edge minus nothing (the camera's own zoom origin is its centre).
    expect(scrollRange(1600, 1600, 2560, 1)).toEqual([0, 960]);
    const [lo, hi] = scrollRange(1600 / 1.3, 1600, 2560, 1.3)!;
    expect(lo * 1.3).toBeCloseTo(Math.round(lo * 1.3), 6);
    expect(hi * 1.3).toBeCloseTo(Math.round(hi * 1.3), 6);
    expect(lo).toBeGreaterThanOrEqual((1600 / 1.3 - 1600) / 2);
    expect(hi).toBeLessThanOrEqual(2560 - 1600 / 1.3 / 2 - 800);
  });
  it('has none when the frame does not fit', () => {
    expect(scrollRange(3200, 3200, 2560, 1)).toBeNull();
  });
});

describe('rampAlpha', () => {
  it('is the whole surround colour at the edge and nothing from RAMP_PX in, easing down', () => {
    expect(rampAlpha(0)).toBe(1);
    expect(rampAlpha(RAMP_PX)).toBe(0);
    expect(rampAlpha(RAMP_PX + 100)).toBe(0);
    expect(rampAlpha(-5)).toBe(1);
    expect(rampAlpha(16)).toBeGreaterThan(rampAlpha(32));
  });
  it('leaves the party tile next to the edge (40 px in) almost untouched, and the ramp is at least 48 px', () => {
    expect(rampAlpha(40)).toBeLessThan(0.1);
    expect(RAMP_PX).toBeGreaterThanOrEqual(48);
  });
  it('steps by at most a few percent of the colour between two neighbouring px', () => {
    for (let d = 0; d < RAMP_PX; d += 1) expect(Math.abs(rampAlpha(d) - rampAlpha(d + 1))).toBeLessThan(0.04);
  });
});

describe('maxJump', () => {
  it('is the biggest step between neighbours', () => {
    expect(maxJump([10, 10, 10])).toBe(0);
    expect(maxJump([0, 51, 51, 0])).toBeCloseTo(0.2);
    expect(maxJump([])).toBe(0);
  });
});
