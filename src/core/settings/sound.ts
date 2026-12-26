// How loud the game is on this machine: four sliders of 0..100 (everything, music, effects, ambience) and two mute flags. The music's
// and the effects' own mutes are the older on / off settings of the save (musicOn, sfxOn), so a save made before the sliders keeps
// sounding (or staying silent) as it did.
import { z } from 'zod';

export const SOUND_CHANNELS = ['master', 'music', 'effects', 'ambience'] as const;
export type SoundChannel = (typeof SOUND_CHANNELS)[number];

export interface SoundPrefs {
  volume: Record<SoundChannel, number>;
  masterMuted: boolean;
  /** null = never chosen: the weather's sound follows the effects switch, as it always did. */
  ambienceMuted: boolean | null;
}

/** The tracks are mixed for full volume (manifest); a little under it leaves room to turn one of them up. */
export const DEFAULT_SOUND: SoundPrefs = { volume: { master: 100, music: 80, effects: 80, ambience: 80 }, masterMuted: false, ambienceMuted: null };

/** The two older switches in the save. */
export interface SoundSwitches {
  musicOn: boolean;
  sfxOn: boolean;
}

export const clampVolume = (n: number): number => (Number.isFinite(n) ? Math.round(Math.max(0, Math.min(100, n))) : 0);

const level = (channel: SoundChannel) => z.number().transform(clampVolume).catch(DEFAULT_SOUND.volume[channel]);

/** From settings.json: whatever is missing or damaged takes its default, one value at a time. */
export const soundSchema = z
  .object({
    volume: z
      .object({ master: level('master'), music: level('music'), effects: level('effects'), ambience: level('ambience') })
      .catch(DEFAULT_SOUND.volume),
    masterMuted: z.boolean().catch(false),
    ambienceMuted: z.boolean().nullable().catch(null),
  })
  .catch(DEFAULT_SOUND);

export function isMuted(channel: SoundChannel, prefs: SoundPrefs, on: SoundSwitches): boolean {
  if (channel === 'master') return prefs.masterMuted;
  if (channel === 'music') return !on.musicOn;
  return channel === 'effects' ? !on.sfxOn : (prefs.ambienceMuted ?? !on.sfxOn);
}

/** What each kind of sound is multiplied by, 0..1: its own slider times the one for everything. */
export function soundGains(prefs: SoundPrefs, on: SoundSwitches): Record<Exclude<SoundChannel, 'master'>, number> {
  const of = (channel: SoundChannel) => (isMuted(channel, prefs, on) ? 0 : prefs.volume[channel] / 100);
  const all = of('master');
  return { music: all * of('music'), effects: all * of('effects'), ambience: all * of('ambience') };
}
