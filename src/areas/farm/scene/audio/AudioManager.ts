// Audio player (spec §12): the 12 canonical keys resolved through manifest.audio (volume, loop).
// One music track and one weather loop at a time (scene()), cross-faded when the place changes. Music plays while
// settings.musicOn; effects and the weather loop while settings.sfxOn. A key without a file, a
// failed load or a blocked play() is silence — never a thrown error, never a production log.
import type { AssetRegistry } from '../../../../core/assets/registry';
import { AUDIO_KEYS, type AudioKey } from '../../../../core/config/assetIds';
import type { AudioPort } from './audioPort';

/** The slice of HTMLAudioElement the manager uses (a fake in tests). */
export interface AudioClip {
  loop: boolean;
  volume: number;
  play(): Promise<void> | void;
  pause(): void;
}

export type ClipFactory = (url: string, loop: boolean) => AudioClip;

export interface AudioTrack {
  url: string;
  volume: number;
  loop: boolean;
  kind: 'music' | 'sfx';
}

export interface AudioOptions {
  createClip: ClipFactory;
  /** Current toggles; null while there is no save yet (nothing plays). */
  settings: () => { musicOn: boolean; sfxOn: boolean } | null;
  /** Desktop shell: playback is allowed at launch. Web dev: wait for `unlock()` (first gesture). */
  unlocked: boolean;
  /** Dev builds log a failure once per key; production stays silent. */
  warn?: (message: string) => void;
  /** A repeating timer for the cross-fade; absent = tracks change at once. Returns its stop. */
  every?: (fn: () => void, ms: number) => () => void;
}

export const CROSSFADE_MS = 1000;
const FADE_STEP_MS = 50;

type Bus = 'music' | 'ambience';
interface Voice {
  clip: AudioClip;
  track: AudioTrack;
  bus: Bus;
  /** 0 … 1 of the track's own volume. */
  level: number;
  playing: boolean;
}

/** Key → file, volume and loop from the manifest; keys without a row are absent (silence). */
export function audioTracks(
  assets: Pick<AssetRegistry, 'manifest' | 'url'>,
): Map<AudioKey, AudioTrack> {
  const tracks = new Map<AudioKey, AudioTrack>();
  for (const row of assets.manifest.audio) {
    const key = AUDIO_KEYS.find((k) => k === row.id);
    const url = assets.url(row.id);
    if (!key || !url) continue;
    tracks.set(key, {
      url,
      volume: row.volume ?? 1,
      loop: row.loop ?? row.kind === 'music',
      kind: row.kind,
    });
  }
  return tracks;
}

export class AudioManager implements AudioPort {
  private readonly voices = new Map<AudioKey, Voice>();
  private wanted: Record<Bus, AudioKey | null> = { music: 'music_farm', ambience: null };
  private stopFade: (() => void) | null = null;
  private hushed = false;
  private unlocked: boolean;
  private readonly warned = new Set<string>();

  constructor(
    private readonly tracks: Map<AudioKey, AudioTrack>,
    private readonly opts: AudioOptions,
  ) {
    this.unlocked = opts.unlocked;
  }

  /** A sound effect (spec §12 table); false (silent) when sfxOn is off, playback is not allowed yet or the key has no file. */
  play(key: AudioKey): boolean {
    const track = this.tracks.get(key);
    if (track?.loop || track?.kind === 'music') return false; // loops are driven by scene()
    if (!this.unlocked || !this.opts.settings()?.sfxOn) return false;
    if (!track) {
      this.warnOnce(key, `no file for ${key}`);
      return false;
    }
    this.start(key, this.clip(key, track));
    return true;
  }

  /** The music and weather loop of where the player is. The same key again changes nothing. */
  scene(music: AudioKey, ambience: AudioKey | null): void {
    if (this.wanted.music === music && this.wanted.ambience === ambience) return;
    this.wanted = { music, ambience };
    this.sync();
  }

  /** First user gesture in the browser build: playback is now allowed. */
  unlock(): void {
    if (this.unlocked) return;
    this.unlocked = true;
    this.sync();
  }

  /** A story film has its own music: the loops rest until it ends. */
  hush(on: boolean): void {
    this.hushed = on;
    this.sync();
  }

  /** Starts, stops or cross-fades the loops to match the scene and the settings (call on every settings change). */
  sync(): void {
    const settings = this.unlocked && !this.hushed ? this.opts.settings() : null;
    const on: Record<Bus, boolean> = { music: !!settings?.musicOn, ambience: !!settings?.sfxOn };
    let fading = false;
    for (const bus of ['music', 'ambience'] as const) {
      const key = on[bus] ? this.wanted[bus] : null;
      // Switched off or hushed: at once. Only a change of place fades.
      if (!on[bus]) for (const v of this.voices.values()) if (v.bus === bus) this.halt(v);
      const others = [...this.voices].some(([k, v]) => v.bus === bus && v.playing && k !== key);
      const voice = key ? this.voice(key, bus) : null;
      if (voice && !voice.playing) {
        voice.playing = true;
        voice.level = others && this.opts.every ? 0 : 1;
        voice.clip.volume = voice.track.volume * voice.level;
        this.start(key!, voice.clip);
      }
      for (const [k, v] of this.voices) {
        if (v.bus !== bus || !v.playing) continue;
        if (!this.opts.every) {
          if (k !== key) this.halt(v);
        } else if (v.level !== (k === key ? 1 : 0)) fading = true;
      }
    }
    if (fading && !this.stopFade) this.stopFade = this.opts.every!(() => this.fadeStep(), FADE_STEP_MS);
  }

  private fadeStep(): void {
    const step = FADE_STEP_MS / CROSSFADE_MS;
    let moving = false;
    for (const [key, v] of this.voices) {
      if (!v.playing) continue;
      const goal = key === this.wanted[v.bus] ? 1 : 0;
      v.level = goal ? Math.min(1, v.level + step) : Math.max(0, v.level - step);
      if (v.level < 1e-6) this.halt(v);
      else v.clip.volume = v.track.volume * v.level;
      if (v.playing && v.level !== goal) moving = true;
    }
    if (!moving) {
      this.stopFade?.();
      this.stopFade = null;
    }
  }

  private halt(v: Voice): void {
    if (!v.playing) return;
    v.playing = false;
    v.level = 0;
    v.clip.pause();
  }

  private voice(key: AudioKey, bus: Bus): Voice | null {
    const known = this.voices.get(key);
    if (known) return known;
    const track = this.tracks.get(key);
    if (!track) {
      this.warnOnce(key, `no file for ${key}`);
      return null;
    }
    const clip = this.clip(key, track);
    if (!clip) return null;
    const voice: Voice = { clip, track, bus, level: 0, playing: false };
    this.voices.set(key, voice);
    return voice;
  }

  private clip(key: AudioKey, track: AudioTrack): AudioClip | null {
    try {
      const clip = this.opts.createClip(track.url, track.loop);
      clip.loop = track.loop;
      clip.volume = track.volume;
      return clip;
    } catch {
      this.warnOnce(key, `cannot create ${key}`);
      return null;
    }
  }

  private start(key: AudioKey, clip: AudioClip | null) {
    if (!clip) return;
    try {
      const played = clip.play();
      if (played) played.catch(() => this.warnOnce(key, `cannot play ${key}`));
    } catch {
      this.warnOnce(key, `cannot play ${key}`);
    }
  }

  private warnOnce(key: string, message: string) {
    if (this.warned.has(key)) return;
    this.warned.add(key);
    this.opts.warn?.(`[audio] ${message}`);
  }
}
