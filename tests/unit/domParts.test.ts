import { describe, expect, it } from 'vitest';
import { sameEnds } from '../../src/ui/dom';

const ends = (a: string, b: string) => sameEnds([...a], [...b], (x, y) => x === y);

describe('sameEnds', () => {
  it('finds the one child that changed', () => {
    expect(ends('abcd', 'abxd')).toEqual({ head: 2, tail: 1 });
  });
  it('finds a child put in or taken out', () => {
    expect(ends('abd', 'abcd')).toEqual({ head: 2, tail: 1 });
    expect(ends('abcd', 'abd')).toEqual({ head: 2, tail: 1 });
  });
  it('never counts a child twice', () => {
    expect(ends('aa', 'aaa')).toEqual({ head: 2, tail: 0 });
    expect(ends('', 'ab')).toEqual({ head: 0, tail: 0 });
    expect(ends('ab', 'ab')).toEqual({ head: 2, tail: 0 });
  });
});
