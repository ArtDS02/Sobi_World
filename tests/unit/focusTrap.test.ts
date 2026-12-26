import { describe, expect, it } from 'vitest';
import { trapStep } from '../../src/ui/focusTrap';

describe('Tab stays in the window on top', () => {
  it('comes in from outside at the first place, or the last one backwards', () => {
    expect([trapStep(5, -1, false), trapStep(5, -1, true)]).toEqual([0, 4]);
  });
  it('goes round at both ends and leaves the steps between to the browser', () => {
    expect([trapStep(5, 4, false), trapStep(5, 0, true)]).toEqual([0, 4]);
    expect([trapStep(5, 2, false), trapStep(5, 2, true)]).toEqual([null, null]);
  });
  it('does nothing in a window without buttons', () => expect(trapStep(0, -1, false)).toBeNull());
});
