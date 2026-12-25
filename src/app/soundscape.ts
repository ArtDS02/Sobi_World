// Tells the audio player where the player is (music and weather loop) and rings the festival / merchant news once. The choice
// itself is pure (areas/farm/scene/audio/musicChoice.ts); this only reads the world for it.
import { enemyIdOf } from '../areas/adventure/logic/encounter';
import { ADVENTURE_AREA_ID, ENEMIES } from '../areas/adventure/logic/config/content';
import { adventureOf, hasAdventure } from '../areas/adventure/logic/save/lens';
import { AQUARIUM_AREA_ID } from '../areas/aquarium/logic/config/content';
import { CLOUD_AREA_ID } from '../areas/cloud/logic/config/content';
import type { AudioManager } from '../areas/farm/scene/audio/AudioManager';
import { ambienceFor, musicFor, newsCue, type Heard, type SoundPlace, type Whereabouts } from '../areas/farm/scene/audio/musicChoice';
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

/** Where the party is: camp, walking, or fighting (the victory board of a fight keeps its track until closed). */
export function adventureWhere(world: WorldSave): NonNullable<Whereabouts['adventure']> {
  const run = hasAdventure(world) ? adventureOf(world).run : null;
  if (!run || run.phase === 'done') return { mode: 'camp', zoneId: '', boss: false };
  const zoneId = run.zoneId;
  if (run.report?.battle) return { mode: 'battle', zoneId, boss: run.report.kind === 'boss' };
  if (run.phase !== 'battle') return { mode: 'explore', zoneId, boss: false };
  const boss = !!run.battle?.combatants.some((c) => c.side === 'enemy' && ENEMIES[enemyIdOf(c.id)]?.boss);
  return { mode: 'battle', zoneId, boss };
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
    d.audio.scene(musicFor({ place, adventure: place === 'adventure' ? adventureWhere(save) : null }), ambienceFor(place, weatherNow(save, now, offset)));
    const festival = liveFestival(day, save.live.dev.festival, FESTIVAL_RULES)?.id ?? null;
    const merchant = merchantVisits(day, MERCHANT_RULES, save.live.dev.merchant) ? day : null;
    const news = newsCue(heard, place, festival, merchant);
    // Remembered only when it could be heard (no sound before the browser's first gesture or with effects off).
    if (news.sound && d.audio.play(news.sound)) heard = news.heard;
  };
}
