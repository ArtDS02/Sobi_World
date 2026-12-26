import { describe, expect, it, vi as mock } from 'vitest';
import { createSoundControls } from '../../src/app/gameAudio';
import { setSetting } from '../../src/areas/farm/logic/actions/setSetting';
import { AudioManager, type AudioClip } from '../../src/areas/farm/scene/audio/AudioManager';
import { DEFAULT_SOUND, soundGains, soundSchema, type SoundPrefs } from '../../src/core/settings/sound';
import { ctx, farm } from './actionKit';

const ON = { musicOn: true, sfxOn: true };

function kit(on = ON, sound: SoundPrefs = DEFAULT_SOUND) {
  let save = { ...farm(), settings: { ...farm().settings, ...on } };
  let prefs = sound;
  const subs = new Set<() => void>();
  const heard = mock.fn();
  const test = mock.fn();
  const controls = createSoundControls({
    settings: {
      getSnapshot: () => ({ settings: { sound: prefs } }) as never,
      setSound: async (next: SoundPrefs) => void ((prefs = next), subs.forEach((f) => f())),
      subscribe: (fn: () => void) => (subs.add(fn), () => subs.delete(fn)),
    } as never,
    store: {
      getSnapshot: () => ({ save }) as never,
      dispatch: async (run: (s: typeof save, c: ReturnType<typeof ctx>) => ReturnType<typeof setSetting>) => {
        const r = run(save, ctx());
        if (r.ok) save = r.state as typeof save;
        subs.forEach((f) => f());
        return r;
      },
      subscribe: (fn: () => void) => (subs.add(fn), () => subs.delete(fn)),
    } as never,
    heard,
    test,
  });
  return { controls, heard, test, save: () => save, prefs: () => prefs };
}
const settle = () => new Promise((r) => setTimeout(r, 0));

describe('volume settings', () => {
  it('a settings file without them, or with damaged ones, gets the defaults one value at a time', () => {
    expect(soundSchema.parse(undefined)).toEqual(DEFAULT_SOUND);
    expect(soundSchema.parse({ volume: { master: 'x', music: 30, effects: 400, ambience: -5 }, masterMuted: 'no' })).toEqual({
      volume: { master: 100, music: 30, effects: 100, ambience: 0 },
      masterMuted: false,
      ambienceMuted: null,
    });
  });

  it('the older switches still silence: off = muted, and the weather follows the effects until it is chosen', () => {
    const p = { ...DEFAULT_SOUND, volume: { master: 50, music: 80, effects: 60, ambience: 40 } };
    expect(soundGains(p, ON)).toEqual({ music: 0.4, effects: 0.3, ambience: 0.2 });
    expect(soundGains(p, { musicOn: false, sfxOn: false })).toEqual({ music: 0, effects: 0, ambience: 0 });
    expect(soundGains({ ...p, ambienceMuted: false }, { musicOn: true, sfxOn: false }).ambience).toBe(0.2);
    expect(soundGains({ ...p, masterMuted: true }, ON).music).toBe(0);
  });
});

describe('volume sliders', () => {
  it('a moving slider is heard at once and kept only when let go; the effects then play a sample', async () => {
    const k = kit();
    k.controls.preview('effects', 20);
    expect(k.controls.gains().effects).toBeCloseTo(0.2);
    expect(k.prefs().volume.effects).toBe(80);
    expect(k.test).not.toHaveBeenCalled();
    k.controls.commit('effects', 20);
    await settle();
    expect(k.prefs().volume.effects).toBe(20);
    expect(k.test).toHaveBeenCalledOnce();
    k.controls.commit('music', 10);
    await settle();
    expect(k.test).toHaveBeenCalledOnce(); // the music is its own sample
  });

  it('muting the music flips the save\'s switch, tells the listeners, and moving the slider brings the music back', async () => {
    const k = kit();
    const seen = mock.fn();
    k.controls.subscribe(seen);
    k.controls.toggleMute('music');
    await settle();
    expect(k.save().settings.musicOn).toBe(false);
    expect(seen).toHaveBeenCalled();
    expect(k.controls.rows().find((r) => r.id === 'music')).toEqual({ id: 'music', value: 80, muted: true });
    k.controls.commit('music', 45);
    await settle();
    expect(k.save().settings.musicOn).toBe(true);
    expect(k.controls.gains().music).toBeCloseTo(0.45);
  });

  it('muting the effects leaves the weather as it was', async () => {
    const k = kit();
    k.controls.toggleMute('effects');
    await settle();
    expect(k.controls.gains()).toMatchObject({ effects: 0, ambience: 0.8 });
  });
});

describe('AudioManager with gains', () => {
  it('scales an effect by its gain and stays quiet at 0', () => {
    const clips: AudioClip[] = [];
    let gain = 0.5;
    const m = new AudioManager(new Map([['coin_collect', { url: 'a', volume: 0.8 }]]) as never, {
      createClip: (_u: string, loop: boolean) => (clips.push({ loop, volume: 1, play: () => {}, pause: () => {} }), clips.at(-1)!),
      settings: () => ON as never,
      gains: () => ({ music: 1, effects: gain, ambience: 1 }),
      unlocked: true,
      every: () => () => {},
    } as never);
    m.play('coin_collect');
    expect(clips.at(-1)!.volume).toBeCloseTo(0.4);
    const n = clips.length;
    gain = 0;
    m.play('coin_collect');
    expect(clips.length).toBe(n);
  });
});
