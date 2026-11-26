import { describe, expect, it } from 'vitest';
import { skyPlan } from '../../src/ui/live/skyLook';

describe('skyPlan (weather layers by effects level)', () => {
  it('draws the tint only when effects are off', () => {
    expect(skyPlan('off', false).bands).toEqual([]);
  });
  it('draws one far and one near layer at light, three at full', () => {
    expect(skyPlan('light', false).bands).toEqual(['far', 'near']);
    expect(skyPlan('full', false).bands).toEqual(['far', 'mid', 'near']);
  });
  it('keeps the layers but stills them with reduce motion', () => {
    expect(skyPlan('full', true)).toEqual({ bands: ['far', 'mid', 'near'], moving: false });
    expect(skyPlan('light', false).moving).toBe(true);
  });
});
