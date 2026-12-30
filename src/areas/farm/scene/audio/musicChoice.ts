// Which track, which weather loop and which news jingle belong to where the player is. Pure: the app says where (app/soundscape.ts),
// this answers with audio keys, the AudioManager plays them.
import type { AudioKey } from '../../../../core/config/assetIds';

export type SoundPlace = 'plaza' | 'farm' | 'garden' | 'aquarium' | 'cloud' | 'adventure';

export interface Whereabouts {
  place: SoundPlace;
  inCombat?: boolean;
}

const PLACE_MUSIC: Record<SoundPlace, AudioKey> = {
  plaza: 'music_plaza',
  farm: 'music_farm',
  garden: 'music_garden',
  aquarium: 'music_aquarium',
  cloud: 'music_cloud',
  adventure: 'music_adventure_camp',
};

export function musicFor(at: Whereabouts): AudioKey {
  return at.place === 'adventure' && at.inCombat ? 'music_battle' : PLACE_MUSIC[at.place];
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
