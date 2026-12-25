// Which track, which weather loop and which news jingle belong to where the player is. Pure: the app says where (app/soundscape.ts),
// this answers with audio keys, the AudioManager plays them.
import type { AudioKey } from '../../../../core/config/assetIds';

export type SoundPlace = 'plaza' | 'farm' | 'garden' | 'aquarium' | 'cloud' | 'adventure';

export interface Whereabouts {
  place: SoundPlace;
  /** Set in the Adventure: in camp, walking a region, or in a fight. */
  adventure?: { mode: 'camp' | 'explore' | 'battle'; zoneId: string; boss: boolean } | null;
}

/** Our own farm loop (`music_farm_own`) is ready; the old track plays until the owner switches (its rights are unconfirmed). */
export const FARM_MUSIC: AudioKey = 'music_farm';

/** The four late regions, where the dimmer exploring track plays. */
const DARK_ZONES: ReadonlySet<string> = new Set(['zone_darklamp', 'zone_sleepless', 'zone_storm', 'zone_turtle']);

const PLACE_MUSIC: Record<Exclude<SoundPlace, 'adventure'>, AudioKey> = {
  plaza: 'music_plaza',
  farm: FARM_MUSIC,
  garden: 'music_garden',
  aquarium: 'music_aquarium',
  cloud: 'music_cloud',
};

export function musicFor(at: Whereabouts): AudioKey {
  if (at.place !== 'adventure') return PLACE_MUSIC[at.place];
  const a = at.adventure;
  if (!a || a.mode === 'camp') return 'music_adventure_camp';
  if (a.mode === 'battle') return a.boss ? 'music_boss' : 'music_battle';
  return DARK_ZONES.has(a.zoneId) ? 'music_explore_dark' : 'music_explore';
}

/** The weather loop over the world; the Adventure has no weather of its own. */
export function ambienceFor(place: SoundPlace, weather: string): AudioKey | null {
  if (place === 'adventure') return null;
  if (weather === 'rainy') return 'amb_rain';
  return weather === 'snowy' || weather === 'foggy' ? 'amb_wind' : null;
}

/** What has already been announced this session. */
export interface Heard {
  festival: string | null;
  merchantDay: number | null;
}

/**
 * The jingle due now, if any: a festival or the merchant the player has not heard about yet. Silent in the Adventure (the news
 * waits for the way home); one jingle at a time.
 */
export function newsCue(heard: Heard, place: SoundPlace, festival: string | null, merchantDay: number | null): { sound: AudioKey | null; heard: Heard } {
  if (place === 'adventure') return { sound: null, heard };
  if (festival !== null && festival !== heard.festival) return { sound: 'sfx_festival', heard: { ...heard, festival } };
  if (merchantDay !== null && merchantDay !== heard.merchantDay) return { sound: 'sfx_merchant', heard: { ...heard, merchantDay } };
  return { sound: null, heard };
}
