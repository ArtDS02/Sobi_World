import { describe, expect, it } from 'vitest';
import { pickedSlots } from '../../src/areas/cloud/scene/cloudView';
import { PLOTS_PER_TIER } from '../../src/areas/cloud/logic/config/content';

const plot = (flowerId: string | null, stage: string, amount = 0) => ({ flowerId, stage, yield: amount });

describe('pickedSlots', () => {
  it('names the ripe and wilted flowers that left, with what they gave', () => {
    const before = [plot('a', 'ripe', 4), plot('b', 'wilted', 2), plot('c', 'growing'), plot(null, 'empty')];
    const now = [plot(null, 'empty'), plot(null, 'empty'), plot(null, 'empty'), plot(null, 'empty')];
    expect(pickedSlots(0, before, now)).toEqual([{ slot: 0, flowerId: 'a', amount: 4 }, { slot: 1, flowerId: 'b', amount: 2 }]);
  });
  it('is empty while the flowers stand, and looks at its own tier only', () => {
    const before = [plot('a', 'ripe', 4)];
    expect(pickedSlots(0, before, before)).toEqual([]);
    expect(pickedSlots(1, before, [plot(null, 'empty')])).toEqual([]);
    const high = [...Array.from({ length: PLOTS_PER_TIER }, () => plot(null, 'empty')), plot('z', 'ripe', 3)];
    expect(pickedSlots(1, high, high.map(() => plot(null, 'empty')))).toEqual([{ slot: 0, flowerId: 'z', amount: 3 }]);
  });
});
