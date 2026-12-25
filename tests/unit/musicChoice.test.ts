import { describe, expect, it } from 'vitest';
import { ambienceFor, musicFor, newsCue, type Whereabouts } from '../../src/areas/farm/scene/audio/musicChoice';
import { adventureWhere } from '../../src/app/soundscape';
import { ENEMIES, ZONE_LIST } from '../../src/areas/adventure/logic/config/content';
import type { WorldSave } from '../../src/core/save/world';

const adv = (mode: 'camp' | 'explore' | 'battle', zoneId = 'zone_forest', boss = false): Whereabouts => ({ place: 'adventure', adventure: { mode, zoneId, boss } });

describe('which track plays', () => {
  it('one per place; the farm keeps the old track until our own is switched on', () => {
    const places = ['plaza', 'farm', 'garden', 'aquarium', 'cloud'] as const;
    expect(places.map((place) => musicFor({ place }))).toEqual(['music_plaza', 'music_farm', 'music_garden', 'music_aquarium', 'music_cloud']);
  });

  it('the Adventure: camp, exploring (dim in the four late regions), battle, guardian battle', () => {
    expect(musicFor({ place: 'adventure' })).toBe('music_adventure_camp');
    expect(musicFor(adv('camp'))).toBe('music_adventure_camp');
    expect(ZONE_LIST.map((z) => musicFor(adv('explore', z.id)))).toEqual([...Array(4).fill('music_explore'), ...Array(4).fill('music_explore_dark')]);
    expect(musicFor(adv('battle'))).toBe('music_battle');
    expect(musicFor(adv('battle', 'zone_storm', true))).toBe('music_boss');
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

describe('where the party is', () => {
  const world = (run: unknown) => ({ areas: { sobi_adventure: { run } } }) as unknown as WorldSave;
  const run = (over: object) => ({ zoneId: 'zone_forest', phase: 'explore', report: null, battle: null, ...over });
  const boss = Object.entries(ENEMIES).find(([, e]) => e.boss)![0];
  const fight = (id: string) => ({ combatants: [{ id: `${id}#0`, side: 'enemy' }] });

  it('camp, walking, fighting, guardian, and the victory board', () => {
    expect(adventureWhere(world(null)).mode).toBe('camp');
    expect(adventureWhere(world(run({ phase: 'done' }))).mode).toBe('camp');
    expect(adventureWhere(world(run({}))).mode).toBe('explore');
    expect(adventureWhere(world(run({ phase: 'battle', battle: fight('nobody') })))).toMatchObject({ mode: 'battle', boss: false });
    expect(adventureWhere(world(run({ phase: 'battle', battle: fight(boss) })))).toMatchObject({ mode: 'battle', boss: true });
    expect(adventureWhere(world(run({ report: { battle: {}, kind: 'boss' } })))).toMatchObject({ mode: 'battle', boss: true });
    expect(adventureWhere(world(run({ report: { battle: null, kind: 'normal' } }))).mode).toBe('explore');
  });
});
