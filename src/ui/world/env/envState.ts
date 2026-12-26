// What the sky of the world is right now, as every scene of the kit reads it: season, weather and the light of the day. Pure.
// The app builds it once (src/app/worldEnv.ts) from the player's clock, the save and the dev previews, so all places agree.
import { DAY_NIGHT, type DayPhase, type PhaseLook } from '../../../core/config/dayNight';
import type { SeasonId } from '../../../core/config/seasons';
import { dayScene, minuteOf } from '../../../core/engine/dayNight';
import { activeSeason } from '../../../core/engine/season';
import type { WeatherId } from '../../../systems/weather/weather';
import type { EffectsMode } from '../../../systems/animation/rankAtmosphere';

export interface EnvState {
  season: SeasonId;
  weather: WeatherId;
  phase: DayPhase;
  /** The blended look of the day: sky colours, light, how much the lamps, the stars and the moon show (0..1). */
  look: PhaseLook;
}

/** The player's settings the kit obeys: the effects level and reduced motion. */
export interface EnvMotion {
  mode: EffectsMode;
  still: boolean;
}

export interface EnvPreview {
  phase: DayPhase | null;
  season: SeasonId | null;
}

/** The sky at `now` (device clock, local time); a preview (dev, admin) wins over the clock. */
export function envStateAt(now: number, weather: WeatherId, preview: EnvPreview): EnvState {
  const d = new Date(now);
  const day = dayScene(minuteOf(d.getHours(), d.getMinutes()), DAY_NIGHT, preview.phase);
  return { season: activeSeason(d.getMonth() + 1, preview.season), weather, phase: day.phase, look: day.look };
}
