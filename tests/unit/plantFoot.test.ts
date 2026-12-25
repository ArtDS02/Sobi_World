import { describe, expect, it } from 'vitest';
import { CONTACT_PAD, contactMask } from '../../src/ui/world/contactShadow';
import { footOfAlpha } from '../../src/ui/world/plantFoot';

/** Alpha of a picture made of filled boxes [x0, y0, x1, y1] (inclusive). */
const boxes = (...list: [number, number, number, number][]) => (x: number, y: number) => (list.some(([x0, y0, x1, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1) ? 255 : 0);

describe('footOfAlpha', () => {
  it('plants a plant by its stem, not by the middle of a lopsided crown', () => {
    // a stem at x 20-23 under a crown that leans to the right
    const foot = footOfAlpha(100, 80, boxes([20, 30, 23, 69], [20, 10, 90, 29]));
    expect(foot).toEqual({ x: 22, bottom: 70, foot: 4 });
  });

  it('centres a plant that sprawls along the ground by its whole width', () => {
    expect(footOfAlpha(100, 80, boxes([10, 40, 89, 69]))).toEqual({ x: 50, bottom: 70, foot: 80 });
    expect(footOfAlpha(100, 80, boxes([20, 30, 23, 69], [20, 10, 79, 29]), true)).toEqual({ x: 50, bottom: 70, foot: 60 });
  });

  it('has no foot for an empty picture', () => {
    expect(footOfAlpha(10, 10, () => 0)).toBeNull();
  });
});

describe('contactMask', () => {
  const at = (mask: Float32Array, width: number, x: number, y: number) => mask[(y + CONTACT_PAD) * (width + CONTACT_PAD * 2) + x + CONTACT_PAD]!;

  it('shades under the foot and not under an overhang high above the ground', () => {
    // a post reaching the ground (x 5-14, down to y 59) and an overhang that ends at y 19 (x 30-49)
    const mask = contactMask(60, 60, boxes([5, 10, 14, 59], [30, 10, 49, 19]), 0.34);
    expect(at(mask, 60, 10, 61)).toBeGreaterThan(0.2);
    expect(at(mask, 60, 40, 21)).toBe(0);
  });
});
