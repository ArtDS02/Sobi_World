// The clean edge of a sprite picture (docs/agent-loop/forest-3d/design.md §A, G): on an 8 × 8 picture, the opaque colour grows four
// rings into the transparent pixels without touching their alpha, the visible pixels next to a fully transparent one keep half their
// alpha rounded down (under the 0.5 cut), and together the grey edge ring takes the colour of the opaque inside.
import { describe, expect, it } from 'vitest';
import { BLEED_RINGS, bleed, cleanSpriteEdge, erode } from '../../src/areas/adventure/scene/diorama/spriteEdge';

const W = 8;
/** An 8 × 8 picture: white transparent everywhere, a 2 × 2 red opaque block at (3..4, 3..4). */
function picture(): Uint8ClampedArray {
  const px = new Uint8ClampedArray(W * W * 4);
  for (let i = 0; i < W * W; i += 1) px.set([255, 255, 255, 0], i * 4);
  for (const [x, y] of [
    [3, 3],
    [4, 3],
    [3, 4],
    [4, 4],
  ] as const)
    px.set([200, 10, 20, 255], (y * W + x) * 4);
  return px;
}
const at = (px: Uint8ClampedArray, x: number, y: number) => Array.from(px.slice((y * W + x) * 4, (y * W + x) * 4 + 4));

describe('sprite edge', () => {
  it('bleeds the opaque colour four rings out, alpha untouched', () => {
    const px = picture();
    bleed(px, W, W);
    expect(BLEED_RINGS).toBe(4);
    // One ring out (left of the block) and four rings out (4 steps from the block): red now, still clear.
    expect(at(px, 2, 3)).toEqual([200, 10, 20, 0]);
    expect(at(px, 1, 1)).toEqual([200, 10, 20, 0]);
    expect(at(px, 6, 6)).toEqual([200, 10, 20, 0]);
    // Five or more steps away (Manhattan) stays as painted.
    expect(at(px, 7, 6)).toEqual([255, 255, 255, 0]);
    expect(at(px, 0, 0)).toEqual([255, 255, 255, 0]);
  });

  it('halves the alpha of the visible pixels next to a clear one, and only those', () => {
    const px = new Uint8ClampedArray(W * W * 4);
    // Opaque 4 × 4 at (2..5, 2..5).
    for (let y = 2; y < 6; y += 1) for (let x = 2; x < 6; x += 1) px.set([10, 200, 30, 255], (y * W + x) * 4);
    erode(px, W, W);
    expect(at(px, 2, 2)[3]).toBe(127);
    expect(at(px, 5, 3)[3]).toBe(127);
    expect(at(px, 3, 3)[3]).toBe(255);
    expect(at(px, 4, 4)[3]).toBe(255);
    expect(at(px, 1, 1)[3]).toBe(0);
  });

  it('erodes then bleeds: a grey edge ring takes the inside colour, the same every time', () => {
    const make = () => {
      const px = new Uint8ClampedArray(W * W * 4);
      for (let i = 0; i < W * W; i += 1) px.set([195, 195, 195, 0], i * 4);
      // Opaque 4 × 4 at (2..5, 2..5): a grey ring (the backdrop mixed in) around a dark 2 × 2 ink core.
      for (let y = 2; y < 6; y += 1) for (let x = 2; x < 6; x += 1) px.set(x > 2 && x < 5 && y > 2 && y < 5 ? [20, 30, 10, 255] : [190, 190, 188, 255], (y * W + x) * 4);
      return px;
    };
    const a = make();
    const b = make();
    cleanSpriteEdge(a, W, W);
    cleanSpriteEdge(b, W, W);
    expect(a).toEqual(b);
    expect(at(a, 3, 3)).toEqual([20, 30, 10, 255]);
    expect(at(a, 2, 3)).toEqual([20, 30, 10, 127]);
    expect(at(a, 1, 3)).toEqual([20, 30, 10, 0]);
  });
});
