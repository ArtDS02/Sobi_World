import { describe, expect, it } from 'vitest';
import manifestJson from '../../public/assets/manifest/assets.json';
import { setSetting } from '../../src/areas/farm/logic/actions/setSetting';
import { parseManifest } from '../../src/core/assets/manifestSchema';
import { createAssetRegistry } from '../../src/core/assets/registry';
import { AUDIO_KEYS, type AudioKey } from '../../src/core/config/assetIds';
import type { GameEvent } from '../../src/areas/farm/logic/events';
import {
  AudioManager,
  audioTracks,
  type AudioClip,
  type AudioTrack,
} from '../../src/areas/farm/scene/audio/AudioManager';
import { tapSound } from '../../src/areas/farm/scene/audio/tapSound';
import { feedbackPlan } from '../../src/areas/farm/scene/feedback/feedbackPlan';
import { REJECT_ROW } from '../../src/areas/farm/scene/feedback/feedbackTable';
import { ctx, expectError, expectOk, farm } from './actionKit';

const parsed = parseManifest(structuredClone(manifestJson));
if (!parsed.ok) throw new Error(parsed.message);
const reg = createAssetRegistry(parsed.manifest);

describe('audio keys (spec §12)', () => {
  it('exactly the 12 canonical keys, then the Adventure sounds, then release 1.0, word for word', () => {
    expect([...AUDIO_KEYS]).toEqual([
      'music_farm',
      'ui_click',
      'ui_error',
      'pig_oink_happy',
      'pig_oink_hungry',
      'feed_munch',
      'water_splash',
      'coin_collect',
      'breed_chime',
      'birth_fanfare',
      'level_up',
      'notify',
      'adv_battle_start',
      'adv_cast',
      'adv_hit',
      'adv_crit',
      'adv_miss',
      'adv_heal',
      'adv_ko',
      'adv_teleport',
      'adv_victory',
      'adv_exp_fill',
      'adv_bell',
      'adv_bonk',
      'adv_buff',
      'adv_cheer',
      'adv_dark_cast',
      'adv_dark_hit',
      'adv_debuff',
      'adv_doom',
      'adv_earth_cast',
      'adv_earth_hit',
      'adv_fire_cast',
      'adv_fire_hit',
      'adv_forge',
      'adv_guard',
      'adv_light_cast',
      'adv_light_hit',
      'adv_metal_cast',
      'adv_metal_hit',
      'adv_meteor',
      'adv_nature_cast',
      'adv_nature_hit',
      'adv_phoenix',
      'adv_pow',
      'adv_quake',
      'adv_roar',
      'adv_shield_break',
      'adv_stun',
      'adv_thunder_cast',
      'adv_thunder_hit',
      'adv_ult_cutin',
      'adv_void_cast',
      'adv_void_hit',
      'adv_water_cast',
      'adv_water_hit',
      'adv_wave',
      'adv_whale_song',
      'adv_whoosh',
      'music_plaza',
      'music_garden',
      'music_aquarium',
      'music_cloud',
      'music_adventure_camp',
      'music_explore',
      'music_explore_dark',
      'music_battle',
      'music_boss',
      'sfx_sow',
      'sfx_mill',
      'sfx_cast',
      'sfx_reel',
      'sfx_inject',
      'sfx_festival',
      'sfx_merchant',
      'amb_rain',
      'amb_wind',
    ]);
  });

  it('every key resolves through manifest.audio with its volume and loop', () => {
    const tracks = audioTracks(reg);
    expect([...tracks.keys()].sort()).toEqual([...AUDIO_KEYS].sort());
    expect(tracks.get('music_farm')).toMatchObject({ url: 'assets/audio/area/farm.mp3', loop: true, volume: 0.3, kind: 'music' });
    expect(tracks.get('ui_click')?.url).toMatch(/^assets\/audio\//);
  });

  it('event → key follows the §11.3 table; rejection → ui_error', () => {
    const cases: [GameEvent, AudioKey][] = [
      [{ type: 'PIG_FED', pigId: 'p' }, 'feed_munch'],
      [{ type: 'TROUGH_FILLED', units: 1, fromInventory: 0, gold: -25 }, 'feed_munch'],
      [{ type: 'PIG_CLEANED', pigIds: ['p'] }, 'water_splash'],
      [{ type: 'PIG_TREATED', pigId: 'p' }, 'sfx_inject'],
      [{ type: 'PIG_SOLD', pigId: 'p', gold: 900 }, 'coin_collect'],
      [{ type: 'BREEDING_STARTED', motherId: 'm', fatherId: 'f', endsAt: 1 }, 'breed_chime'],
      [
        { type: 'BIRTH', motherId: 'm', childId: 'c', childBreed: 'PIG_EARTH_PINK' },
        'birth_fanfare',
      ],
      [{ type: 'PIG_BECAME_ADULT', pigId: 'p' }, 'level_up'],
      [{ type: 'LEVEL_UP', level: 2 }, 'level_up'],
      [{ type: 'PIG_BECAME_SICK', pigId: 'p' }, 'notify'],
      [{ type: 'TROUGH_EMPTY', at: 0 }, 'notify'],
      [{ type: 'ORDER_NEW', orderId: 'o' }, 'notify'],
      [{ type: 'ORDER_FULFILLED', orderId: 'o', gold: 800 }, 'coin_collect'],
      [{ type: 'DISCOVERY', kind: 'BREED', id: 'PIG_EARTH_PINK', gold: 500 }, 'coin_collect'],
      [{ type: 'SLOT_BOUGHT', slots: 5, gold: -2000 }, 'ui_click'],
      [{ type: 'ITEM_BOUGHT', itemId: 'FOOD_BASIC', quantity: 1, gold: -25 }, 'ui_click'],
      [{ type: 'PIG_RENAMED', pigId: 'p' }, 'ui_click'],
    ];
    for (const [event, key] of cases) {
      expect(feedbackPlan(event, 'action', false).sound, event.type).toBe(key);
      expect(feedbackPlan(event, 'action', true).sound, `${event.type} reduceMotion`).toBe(key);
    }
    expect(REJECT_ROW.sound).toBe('ui_error');
    expect(feedbackPlan(cases[0]![0], 'catchup', false).sound).toBeNull();
  });

  it('pig tap: hunger < 30 → hungry oink, happiness >= 50 → happy oink, else quiet', () => {
    expect(tapSound({ hunger: 10, cleanliness: 100, isSick: false })).toBe('pig_oink_hungry');
    expect(tapSound({ hunger: 80, cleanliness: 80, isSick: false })).toBe('pig_oink_happy');
    expect(tapSound({ hunger: 40, cleanliness: 10, isSick: false })).toBeNull();
  });
});

/** Fake clips that record what played. */
function rig(opts: { musicOn?: boolean; sfxOn?: boolean; unlocked?: boolean } = {}) {
  const log: string[] = [];
  const settings = { musicOn: opts.musicOn ?? true, sfxOn: opts.sfxOn ?? true };
  const warnings: string[] = [];
  const createClip = (url: string): AudioClip => ({
    loop: false,
    volume: 1,
    play: () => void log.push(`play:${url}`),
    pause: () => void log.push(`pause:${url}`),
  });
  const tracks = new Map<AudioKey, AudioTrack>([
    ['music_farm', { url: 'm', volume: 0.6, loop: true, kind: 'music' }],
    ['ui_click', { url: 'c', volume: 0.8, loop: false, kind: 'sfx' }],
  ]);
  const audio = new AudioManager(tracks, {
    createClip,
    settings: () => settings,
    unlocked: opts.unlocked ?? true,
    warn: (m) => warnings.push(m),
  });
  return { audio, log, settings, warnings };
}

describe('AudioManager', () => {
  it('a key without a file is silence, not an error (warned once)', () => {
    const { audio, log, warnings } = rig();
    expect(() => audio.play('birth_fanfare')).not.toThrow();
    audio.play('birth_fanfare');
    expect(log).toEqual([]);
    expect(warnings).toHaveLength(1);
  });

  it('failing clips (constructor or play) never throw', async () => {
    const tracks = new Map<AudioKey, AudioTrack>([
      ['ui_click', { url: 'c', volume: 1, loop: false, kind: 'sfx' }],
      ['notify', { url: 'n', volume: 1, loop: false, kind: 'sfx' }],
    ]);
    const audio = new AudioManager(tracks, {
      createClip: (url) => {
        if (url === 'n') throw new Error('no audio');
        return {
          loop: false,
          volume: 1,
          play: () => Promise.reject(new Error('blocked')),
          pause() {},
        };
      },
      settings: () => ({ musicOn: true, sfxOn: true }),
      unlocked: true,
    });
    expect(() => audio.play('ui_click')).not.toThrow();
    expect(() => audio.play('notify')).not.toThrow();
    await Promise.resolve();
  });

  it('sfxOn off → effects are silent', () => {
    const { audio, log } = rig({ sfxOn: false });
    audio.play('ui_click');
    expect(log).toEqual([]);
  });

  it('music follows musicOn at once; the browser build waits for the first gesture', () => {
    const { audio, log, settings } = rig({ unlocked: false });
    audio.sync();
    audio.play('ui_click');
    expect(log).toEqual([]);
    audio.unlock();
    expect(log).toEqual(['play:m']);
    settings.musicOn = false;
    audio.sync();
    expect(log.at(-1)).toBe('pause:m');
    settings.musicOn = true;
    audio.sync();
    audio.sync();
    expect(log.filter((l) => l === 'play:m')).toHaveLength(2);
  });

  it('the desktop build plays at launch', () => {
    const { audio, log } = rig({ unlocked: true });
    audio.sync();
    expect(log).toEqual(['play:m']);
  });
});

/** Clips that keep their volume, and a timer stepped by hand. */
function fadeRig() {
  const clips = new Map<string, AudioClip & { playing: boolean; plays: number }>();
  const settings = { musicOn: true, sfxOn: true };
  let tick: (() => void) | null = null;
  const track = (url: AudioKey, kind: 'music' | 'sfx'): [AudioKey, AudioTrack] => [url, { url, volume: 0.5, loop: true, kind }];
  const audio = new AudioManager(new Map([track('music_farm', 'music'), track('music_plaza', 'music'), track('amb_rain', 'sfx')]), {
    createClip: (url) => {
      const clip = { loop: false, volume: 1, playing: false, plays: 0, play: () => void ((clip.playing = true), clip.plays++), pause: () => void (clip.playing = false) };
      clips.set(url, clip);
      return clip;
    },
    settings: () => settings,
    unlocked: true,
    every: (fn) => ((tick = fn), () => (tick = null)),
  });
  const run = (ms: number) => {
    for (let t = 0; t < ms; t += 50) (tick as (() => void) | null)?.();
  };
  return { audio, clips, settings, run, ticking: () => tick !== null };
}

describe('AudioManager: the loops of a place', () => {
  it('a change of place cross-fades over a second; the same track is not started again', () => {
    const r = fadeRig();
    r.audio.scene('music_plaza', null);
    r.run(2000);
    r.audio.scene('music_farm', null);
    r.run(500);
    expect(r.clips.get('music_farm')!.volume).toBeCloseTo(0.25);
    expect(r.clips.get('music_plaza')!.volume).toBeCloseTo(0.25);
    r.run(600);
    expect(r.clips.get('music_plaza')!.playing).toBe(false);
    expect(r.clips.get('music_farm')!.volume).toBeCloseTo(0.5);
    expect(r.ticking()).toBe(false);
    r.audio.scene('music_farm', null);
    r.audio.sync();
    expect(r.clips.get('music_farm')!.plays).toBe(1);
  });

  it('going back in the middle of a fade turns the fading track round without restarting it', () => {
    const r = fadeRig();
    r.audio.scene('music_plaza', null);
    r.run(2000);
    r.audio.scene('music_farm', null);
    r.run(300);
    r.audio.scene('music_plaza', null);
    r.run(1100);
    expect(r.clips.get('music_plaza')!.plays).toBe(1);
    expect(r.clips.get('music_plaza')!.volume).toBeCloseTo(0.5);
    expect(r.clips.get('music_farm')!.playing).toBe(false);
  });

  it('the weather loop follows sfxOn, the music follows musicOn, a film hushes both', () => {
    const r = fadeRig();
    r.audio.scene('music_plaza', 'amb_rain');
    r.run(1100);
    r.settings.musicOn = false;
    r.audio.sync();
    expect(r.clips.get('music_plaza')!.playing).toBe(false);
    expect(r.clips.get('amb_rain')!.playing).toBe(true);
    r.settings.sfxOn = false;
    r.audio.sync();
    expect(r.clips.get('amb_rain')!.playing).toBe(false);
    r.settings.musicOn = r.settings.sfxOn = true;
    // A film: the loops fade away and come back, they are not cut.
    const loud = r.clips.get('music_plaza')!.volume;
    r.audio.hush(true);
    r.run(500);
    expect(r.clips.get('music_plaza')!.volume).toBeGreaterThan(0);
    expect(r.clips.get('music_plaza')!.volume).toBeLessThan(loud);
    r.run(600);
    expect([...r.clips.values()].some((c) => c.playing)).toBe(false);
    r.audio.hush(false);
    expect([...r.clips.values()].every((c) => c.playing)).toBe(true);
    expect(r.clips.get('music_plaza')!.volume).toBeLessThan(loud);
    r.run(1100);
    expect(r.clips.get('music_plaza')!.volume).toBeCloseTo(loud);
  });

  it('a loop is never played as an effect, and a missing track is silence', () => {
    const r = fadeRig();
    expect(r.audio.play('amb_rain')).toBe(false);
    expect(() => r.audio.scene('music_boss', null)).not.toThrow();
    expect([...r.clips.values()].some((c) => c.playing)).toBe(false);
  });
});

describe('setSetting (musicOn / sfxOn in the save)', () => {
  it('flips the toggle and emits SETTING_CHANGED', () => {
    const r = expectOk(setSetting(farm(), { key: 'musicOn', value: false }, ctx()));
    expect(r.state.settings.musicOn).toBe(false);
    expect(r.events).toContainEqual({ type: 'SETTING_CHANGED', key: 'musicOn', value: false });
  });

  it('rejects unknown keys and non-boolean values', () => {
    const bad = { key: 'lastExportAt', value: true } as unknown as Parameters<typeof setSetting>[1];
    expectError((s) => setSetting(s, bad, ctx()), farm(), 'INVALID_REQUEST');
    const nonBool = { key: 'sfxOn', value: 1 } as unknown as Parameters<typeof setSetting>[1];
    expectError((s) => setSetting(s, nonBool, ctx()), farm(), 'INVALID_REQUEST');
  });
});
