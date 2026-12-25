import { describe, expect, it } from 'vitest';
import { SKY_CLIP_FEATHER, WEATHER_SNOW_DAMP, seasonSnowDamp, skyClip, skyPlan } from '../../src/ui/live/skyLook';

describe('skyPlan (weather layers by effects level)', () => {
  it('draws the tint only when effects are off', () => {
    expect(skyPlan('off', false).bands).toEqual([]);
    expect(skyPlan('off', false, 'foggy').bands).toEqual([]);
  });
  it('draws one far and one near layer at light, three at full', () => {
    expect(skyPlan('light', false).bands).toEqual(['far', 'near']);
    expect(skyPlan('full', false).bands).toEqual(['far', 'mid', 'near']);
    expect(skyPlan('full', false, 'rainy').bands).toEqual(['far', 'mid', 'near']);
  });
  it('keeps fog to two soft bands at full and one at light', () => {
    expect(skyPlan('full', false, 'foggy').bands).toEqual(['far', 'near']);
    expect(skyPlan('light', false, 'foggy').bands).toEqual(['near']);
  });
  it('keeps the layers but stills them with reduce motion', () => {
    expect(skyPlan('full', true)).toEqual({ bands: ['far', 'mid', 'near'], moving: false });
    expect(skyPlan('light', false).moving).toBe(true);
  });
});

describe('skyClip (where an Area lets the weather show)', () => {
  it('shows the weather everywhere without a scope', () => {
    expect(skyClip(null)).toEqual({ suppressed: false, mask: null });
    expect(skyClip(undefined)).toEqual({ suppressed: false, mask: null });
    expect(skyClip({})).toEqual({ suppressed: false, mask: null });
  });
  it('hides all of it, tint included, when suppressed (the line does not matter)', () => {
    expect(skyClip({ suppressed: true })).toEqual({ suppressed: true, mask: null });
    expect(skyClip({ suppressed: true, clipBottom: 400 })).toEqual({ suppressed: true, mask: null });
  });
  it('cuts below the line with a soft edge ending on it', () => {
    const clip = skyClip({ clipBottom: 420.4 });
    expect(clip.suppressed).toBe(false);
    expect(clip.mask).toBe(`linear-gradient(to bottom, #000 ${420 - SKY_CLIP_FEATHER}px, transparent 420px)`);
    expect(SKY_CLIP_FEATHER).toBeGreaterThanOrEqual(12);
    expect(SKY_CLIP_FEATHER).toBeLessThanOrEqual(24);
  });
  it('keeps the edge inside the screen near the top and hides it all at or above the top', () => {
    expect(skyClip({ clipBottom: 10 }).mask).toBe('linear-gradient(to bottom, #000 0px, transparent 10px)');
    expect(skyClip({ clipBottom: 0 })).toEqual({ suppressed: true, mask: null });
    expect(skyClip({ clipBottom: -30 })).toEqual({ suppressed: true, mask: null });
  });
  it('ignores a line that is not a number', () => {
    expect(skyClip({ clipBottom: Number.NaN })).toEqual({ suppressed: false, mask: null });
  });
});

describe('seasonSnowDamp (no two thick snow layers)', () => {
  it('halves the winter season particles while the weather snows', () => {
    expect(seasonSnowDamp('winter', 'snowy')).toBe(WEATHER_SNOW_DAMP);
    expect(WEATHER_SNOW_DAMP).toBeLessThanOrEqual(0.5);
  });
  it('leaves every other season and weather alone', () => {
    expect(seasonSnowDamp('winter', 'rainy')).toBe(1);
    expect(seasonSnowDamp('winter', null)).toBe(1);
    expect(seasonSnowDamp('spring', 'snowy')).toBe(1);
    expect(seasonSnowDamp(null, 'snowy')).toBe(1);
  });
});
