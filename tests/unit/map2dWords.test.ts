import { describe, expect, it } from 'vitest';
import { keepWords } from '../../src/areas/adventure/logic/map2d/words';

const view = { left: 960, top: 0, right: 2560, bottom: 900 };
const bell = { left: 2492, top: 80, right: 2560, bottom: 148 };
const put = (x: number, y: number) => {
  const at = { x, y };
  keepWords(at, 230, 24, view, bell, 14);
  return at;
};

describe('keepWords', () => {
  it('leaves words alone that already lie clear', () => {
    expect(put(1500, 400)).toEqual({ x: 1500, y: 400 });
  });

  it('keeps them whole inside the picture on every side', () => {
    expect(put(2550, 400).x).toBe(2560 - 14 - 115);
    expect(put(900, 400).x).toBe(960 + 14 + 115);
    expect(put(1500, -20).y).toBe(14 + 24);
    expect(put(1500, 1200).y).toBe(900 - 14);
  });

  it('stands left of the bell when the rows meet, and only then', () => {
    expect(put(2550, 108).x + 115).toBe(bell.left);
    expect(put(2550, 70).x).toBe(2560 - 14 - 115);
    expect(put(2550, 190).x).toBe(2560 - 14 - 115);
  });
});
