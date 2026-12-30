// Tells the audio player where the player is (music and weather loop) and rings the festival / merchant news once. The choice
// itself is pure (areas/farm/scene/audio/musicChoice.ts); this only reads the world for it.
import { ADVENTURE_AREA_ID } from '../areas/adventure/logic/config/content';
import { adventureOf, hasAdventure } from '../areas/adventure/logic/save/lens';
import { AQUARIUM_AREA_ID } from '../areas/aquarium/logic/config/content';
import { CLOUD_AREA_ID } from '../areas/cloud/logic/config/content';
import type { AudioManager } from '../areas/farm/scene/audio/AudioManager';
import { ambienceFor, musicFor, newsCue, type Heard, type SoundPlace } from '../areas/farm/scene/audio/musicChoice';
import { FARM_AREA_ID } from '../areas/farm/logic/save/lens';
import { GARDEN_AREA_ID } from '../areas/garden/logic/config/content';
import { DAY_MS } from '../core/clock';
import { FESTIVAL_RULES, MERCHANT_RULES } from '../core/config/live';
import { liveFestival } from '../core/live/festival';
import { merchantVisits } from '../core/live/visit';
import type { WorldSave } from '../core/save/world';
import { weatherNow } from '../systems/weather/live';
import { localOffsetMs } from '../ui/localDay';

const PLACES: Readonly<Record<string, SoundPlace>> = {
  [FARM_AREA_ID]: 'farm',
  [GARDEN_AREA_ID]: 'garden',
  [AQUARIUM_AREA_ID]: 'aquarium',
  [CLOUD_AREA_ID]: 'cloud',
  [ADVENTURE_AREA_ID]: 'adventure',
};

/** Keep combat music through the battle report. */
export function adventureInCombat(world: WorldSave): boolean {
  const run = hasAdventure(world) ? adventureOf(world).run : null;
  return !!run && run.phase !== 'done' && (run.phase === 'battle' || !!run.report?.battle);
}

export function createSoundscape(d: {
  audio: Pick<AudioManager, 'scene' | 'play'>;
  world: () => WorldSave | null;
  /** The id of the place on screen (`plaza` or an Area id). */
  place: () => string;
  now: () => number;
}): () => void {
  let heard: Heard = { festival: null, merchantDay: null };
  return () => {
    const place = PLACES[d.place()] ?? 'plaza';
    const save = d.world();
    if (!save) return d.audio.scene(musicFor({ place }), null);
    const now = d.now();
    const offset = localOffsetMs(now);
    const day = Math.floor((now + offset) / DAY_MS);
    const inCombat = place === 'adventure' && adventureInCombat(save);
    d.audio.scene(musicFor({ place, inCombat }), ambienceFor(place, weatherNow(save, now, offset)));
    const festival = liveFestival(day, save.live.dev.festival, FESTIVAL_RULES)?.id ?? null;
    const merchant = merchantVisits(day, MERCHANT_RULES, save.live.dev.merchant) ? day : null;
    const news = newsCue(heard, place, festival, merchant);
    // Remembered only when it could be heard (no sound before the browser's first gesture or with effects off).
    if (news.sound && d.audio.play(news.sound)) heard = news.heard;
  };
}
