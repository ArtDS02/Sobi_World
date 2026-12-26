// The game's sound player with the player's volume sliders in front of it (core/settings/sound.ts). The sliders and two of the mutes
// live in settings.json; the music's and the effects' mutes are the save's older switches.
import { AudioManager, audioTracks, type AudioClip } from '../areas/farm/scene/audio/AudioManager';
import { createLoopClip } from '../areas/farm/scene/audio/loopClip';
import { setSetting } from '../areas/farm/logic/actions/setSetting';
import type { FarmStore } from '../areas/farm/store';
import type { AssetRegistry } from '../core/assets/registry';
import type { SettingsStore } from '../core/settings/settings';
import { clampVolume, isMuted, SOUND_CHANNELS, soundGains, type SoundChannel, type SoundPrefs, type SoundSwitches } from '../core/settings/sound';
import type { SoundControls } from '../ui/components/soundMixer';

const ALL_ON: SoundSwitches = { musicOn: true, sfxOn: true };

/** The sliders over the two stores. `heard` is called whenever what should be heard may have changed; `test` plays the sample sound. */
export function createSoundControls(d: {
  settings: Pick<SettingsStore, 'getSnapshot' | 'setSound' | 'subscribe'>;
  store: Pick<FarmStore, 'getSnapshot' | 'dispatch' | 'subscribe'>;
  heard: () => void;
  test: () => void;
}): SoundControls & { gains: () => ReturnType<typeof soundGains>; film: () => { on: boolean; volume: number } } {
  let moving: { id: SoundChannel; value: number } | null = null;
  const switches = (): SoundSwitches => d.store.getSnapshot().save?.settings ?? ALL_ON;
  const prefs = (): SoundPrefs => d.settings.getSnapshot().settings.sound;

  /** The prefs with one channel's mute set; the switch the save keeps for it, if it is one of those two. */
  function withMute(p: SoundPrefs, id: SoundChannel, muted: boolean): { prefs: SoundPrefs; on: SoundSwitches } {
    const on = switches();
    if (id === 'master') return { prefs: { ...p, masterMuted: muted }, on };
    if (id === 'ambience') return { prefs: { ...p, ambienceMuted: muted }, on };
    if (id === 'music') return { prefs: p, on: { ...on, musicOn: !muted } };
    // The weather's sound followed the effects switch until now: it stays as it is, only the effects change.
    return { prefs: { ...p, ambienceMuted: isMuted('ambience', p, on) }, on: { ...on, sfxOn: !muted } };
  }
  function keep(next: { prefs: SoundPrefs; on: SoundSwitches }): Promise<unknown> {
    const was = switches();
    const jobs: Promise<unknown>[] = [];
    for (const key of ['musicOn', 'sfxOn'] as const) {
      if (next.on[key] !== was[key]) jobs.push(d.store.dispatch((s, c) => setSetting(s, { key, value: next.on[key] }, c)));
    }
    if (next.prefs !== prefs()) void d.settings.setSound(next.prefs);
    d.heard();
    return Promise.all(jobs);
  }
  const at = (p: SoundPrefs, id: SoundChannel, value: number): SoundPrefs => ({ ...p, volume: { ...p.volume, [id]: clampVolume(value) } });

  return {
    gains: () => {
      if (!moving) return soundGains(prefs(), switches());
      const next = withMute(at(prefs(), moving.id, moving.value), moving.id, false); // moving a muted slider is heard
      return soundGains(next.prefs, next.on);
    },
    /** A story film plays its own music: whether it sounds, and how loud once it does (its own button may switch it on). */
    film: () => {
      const { volume } = prefs();
      return { on: soundGains(prefs(), switches()).music > 0, volume: (volume.master * volume.music) / 10_000 || 0.5 };
    },
    rows: () => SOUND_CHANNELS.map((id) => ({ id, value: prefs().volume[id], muted: isMuted(id, prefs(), switches()) })),
    preview(id, value) {
      moving = { id, value };
      d.heard();
    },
    commit(id, value) {
      moving = null;
      const next = at(prefs(), id, value);
      void keep(isMuted(id, prefs(), switches()) && value > 0 ? withMute(next, id, false) : { prefs: next, on: switches() }).then(() => {
        d.heard();
        if (id === 'effects' || id === 'master') d.test();
      });
    },
    toggleMute(id) {
      moving = null;
      void keep(withMute(prefs(), id, !isMuted(id, prefs(), switches()))).then(d.heard);
    },
    subscribe: (fn) => {
      const offs = [d.settings.subscribe(fn), d.store.subscribe(() => fn())]; // two of the mutes live in the save
      return () => offs.forEach((off) => off());
    },
  };
}

export function createGameAudio(d: { assets: AssetRegistry; store: FarmStore; settings: SettingsStore; unlocked: boolean }) {
  let waves: AudioContext | null = null; // made at the first loop: the music and weather loops repeat without a gap (loopClip.ts)
  const controls = createSoundControls({ settings: d.settings, store: d.store, heard: () => audio.sync(), test: () => void audio.play('coin_collect') });
  const audio = new AudioManager(audioTracks(d.assets), {
    createClip: (url, loop): AudioClip => (loop && typeof AudioContext === 'function' ? createLoopClip(url, { context: () => (waves ??= new AudioContext()) }) : new Audio(url)),
    settings: () => d.store.getSnapshot().save?.settings ?? null,
    gains: controls.gains,
    unlocked: d.unlocked,
    every: (fn, ms) => {
      const id = window.setInterval(fn, ms);
      return () => window.clearInterval(id);
    },
    ...(import.meta.env.DEV ? { warn: (m: string) => console.warn(m) } : {}),
  });
  return { audio, controls };
}
