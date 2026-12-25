import { describe, expect, it } from 'vitest';
import { fxCount, fxRng, fxScale } from '../../src/ui/world/fxLevel';

describe('fxLevel', () => {
  it('counts 0 / half / all by mode', () => {
    expect(fxCount(40, fxScale('off', false))).toBe(0);
    expect(fxCount(40, fxScale('light', false))).toBe(20);
    expect(fxCount(40, fxScale('full', false))).toBe(40);
  });
  it('twinkles only at full and never when still', () => {
    expect(fxScale('full', false).twinkle).toBe(true);
    expect(fxScale('light', false).twinkle).toBe(false);
    expect(fxScale('full', true).twinkle).toBe(false);
    expect(fxScale('full', true).upgrade).toBe('none');
  });
  it('repeats the same sequence for the same seed', () => {
    const a = fxRng(7);
    const b = fxRng(7);
    expect([a.next(), a.next(), a.next()]).toEqual([b.next(), b.next(), b.next()]);
    expect(fxRng(8).next()).not.toBe(fxRng(7).next());
  });
});
