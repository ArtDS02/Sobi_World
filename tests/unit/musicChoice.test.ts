import { describe, expect, it } from 'vitest';
import { ambienceFor, musicFor, newsCue } from '../../src/areas/farm/scene/audio/musicChoice';
import { adventureInCombat } from '../../src/app/soundscape';
import type { WorldSave } from '../../src/core/save/world';

describe('which track plays', () => {
  it('plays one background track per place', () => {
    const places = ['plaza', 'farm', 'garden', 'aquarium', 'cloud', 'adventure'] as const;
    expect(places.map((place) => musicFor({ place }))).toEqual(['music_plaza', 'music_farm', 'music_garden', 'music_aquarium', 'music_cloud', 'music_adventure_camp']);
  });

  it('switches to the combat track only in Adventure', () => {
    expect(musicFor({ place: 'adventure', inCombat: true })).toBe('music_battle');
    expect(musicFor({ place: 'plaza', inCombat: true })).toBe('music_plaza');
  });

  it('rain over the world, wind in snow and fog, nothing in the sun or in the Adventure', () => {
    expect(ambienceFor('plaza', 'rainy')).toBe('amb_rain');
    expect(ambienceFor('garden', 'snowy')).toBe('amb_wind');
    expect(ambienceFor('farm', 'foggy')).toBe('amb_wind');
    expect(ambienceFor('cloud', 'sunny')).toBeNull();
    expect(ambienceFor('adventure', 'rainy')).toBeNull();
  });

  it('a festival and the merchant are rung once each, one at a time, never in the Adventure', () => {
    const none = { festival: null, merchantDay: null };
    expect(newsCue(none, 'adventure', 'f', 3).sound).toBeNull();
    const first = newsCue(none, 'plaza', 'f', 3);
    expect(first.sound).toBe('sfx_festival');
    const second = newsCue(first.heard, 'plaza', 'f', 3);
    expect(second.sound).toBe('sfx_merchant');
    expect(newsCue(second.heard, 'farm', 'f', 3).sound).toBeNull();
    expect(newsCue(second.heard, 'farm', null, 9).sound).toBe('sfx_merchant');
  });
});

describe('when Adventure plays combat music', () => {
  const world = (run: unknown) => ({ areas: { sobi_adventure: { run } } }) as unknown as WorldSave;
  const run = (over: object) => ({ phase: 'explore', report: null, ...over });

  it('uses the same track during battles and their reports', () => {
    expect(adventureInCombat(world(null))).toBe(false);
    expect(adventureInCombat(world(run({})))).toBe(false);
    expect(adventureInCombat(world(run({ phase: 'battle' })))).toBe(true);
    expect(adventureInCombat(world(run({ report: { battle: {}, kind: 'normal' } })))).toBe(true);
    expect(adventureInCombat(world(run({ report: { battle: {}, kind: 'boss' } })))).toBe(true);
    expect(adventureInCombat(world(run({ report: { battle: null, kind: 'normal' } })))).toBe(false);
    expect(adventureInCombat(world(run({ phase: 'done', report: { battle: {} } })))).toBe(false);
  });
});
