import { describe, expect, it } from 'vitest';
import { anchoredCover, coverCamera, farmCamera } from '../../src/systems/layout/camera';

const DESIGN = { width: 1600, height: 900 };

// The Cloud backdrop at scale 1: 1816 x 900 centred on the 1600 x 900 design frame; the anchor is the plots' field centre.
const REST = { x: -108, y: 0, width: 1816, height: 900 };
const ANCHOR = { x: 866, y: 418 };

describe('anchoredCover (backdrop grows around the field)', () => {
  it('keeps the backdrop at rest on a 16:9 screen', () => {
    const { view } = farmCamera(1600, 900, 1600, 900);
    expect(anchoredCover(view, REST, ANCHOR)).toEqual({ scale: 1, x: 800, y: 450 });
  });

  it('covers the view on any screen shape, and the anchor stays put', () => {
    for (const [w, h] of [
      [1464, 1000],
      [1024, 768],
      [2560, 1080],
      [1920, 955],
      [390, 844],
    ] as const) {
      const { view } = farmCamera(w, h, 1600, 900);
      const fit = anchoredCover(view, REST, ANCHOR);
      const left = fit.x - (REST.width * fit.scale) / 2;
      const top = fit.y - (REST.height * fit.scale) / 2;
      expect(left).toBeLessThanOrEqual(view.x + 1e-6);
      expect(top).toBeLessThanOrEqual(view.y + 1e-6);
      expect(left + REST.width * fit.scale).toBeGreaterThanOrEqual(view.x + view.width - 1e-6);
      expect(top + REST.height * fit.scale).toBeGreaterThanOrEqual(view.y + view.height - 1e-6);
      // The design point under the anchor at rest maps back onto the anchor.
      expect(left + (ANCHOR.x - REST.x) * fit.scale).toBeCloseTo(ANCHOR.x);
      expect(top + (ANCHOR.y - REST.y) * fit.scale).toBeCloseTo(ANCHOR.y);
    }
  });
});

describe('coverCamera (the scene grows with its backdrop)', () => {
  const SAFE = { x: 100, y: 0, width: 1400, height: 900 };

  it('matches the fit on 16:9 and on screens the backdrop already fills', () => {
    for (const [w, h] of [
      [1600, 900],
      [1920, 955],
    ] as const) {
      expect(coverCamera(w, h, DESIGN, SAFE, REST)).toEqual(farmCamera(w, h, 1600, 900));
    }
  });

  it('on a taller screen zooms in so the backdrop needs (almost) no stretch, keeping the safe rect visible', () => {
    for (const [w, h] of [
      [1464, 1000],
      [1024, 768],
      [390, 844],
    ] as const) {
      const { zoom, view } = coverCamera(w, h, DESIGN, SAFE, REST);
      expect(zoom).toBeGreaterThanOrEqual(farmCamera(w, h, 1600, 900).zoom - 1e-9);
      expect(view.x).toBeLessThanOrEqual(SAFE.x + 1e-6);
      expect(view.x + view.width).toBeGreaterThanOrEqual(SAFE.x + SAFE.width - 1e-6);
      expect(view.y).toBeLessThanOrEqual(1e-6);
      const stretch = anchoredCover(view, REST, ANCHOR).scale;
      expect(stretch).toBeLessThan(anchoredCover(farmCamera(w, h, 1600, 900).view, REST, ANCHOR).scale);
    }
    // A 1464 x 1000 window: the picture is stretched by under 8 % (with the plain fit it was about 23 %).
    expect(anchoredCover(coverCamera(1464, 1000, DESIGN, SAFE, REST).view, REST, ANCHOR).scale).toBeLessThan(1.08);
  });
});
