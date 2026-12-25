// The story films (decision 108): when one is due, how it is written down, old saves, the words, and the files each film names.
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { cutscenesFileSchema } from '../../content/schemas/story/cutscenes';
import { filmsWanted } from '../../src/app/storyFlow';
import { SAVE_CODEC } from '../../src/app/saveCodec';
import { mulberry32 } from '../../src/core/rng';
import { migrate } from '../../src/core/save/migrate';
import { WORLD_SAVE_VERSION, type WorldSave } from '../../src/core/save/world';
import { CUTSCENES } from '../../src/core/story/content';
import { makeDue, newlyDue, nextFilm, tellScene, variantNow } from '../../src/core/story/rules';
import { storyOfOldSave } from '../../src/core/story/state';
import { vi } from '../../src/i18n/vi';
import { bandAt, captionAt, nextShot, titleAt } from '../../src/ui/story/captions';
import { FILMS } from '../../src/ui/story/films';
import v12 from '../fixtures/save-v12-derived.json';
import v8 from '../fixtures/save-v8-real.json';

const ctx = { now: 5_000, rng: mulberry32(1), dayOffsetMs: 0 };
const fresh = (): WorldSave => SAVE_CODEC.newWorld(ctx, { reduceMotion: false });
const scene = (id: string) => CUTSCENES.find((c) => c.id === id)!;
const due = (w: WorldSave, trigger: Parameters<typeof newlyDue>[2]) => {
  const r = makeDue(w, { scenes: CUTSCENES, trigger }, ctx);
  if (!r.ok) throw new Error(r.error);
  return r;
};

describe('which film is due', () => {
  it('a new world waits for the opening, in the plaza only', () => {
    const w = fresh();
    expect(w.story).toEqual({ due: ['A01'], told: {} });
    expect(nextFilm(w.story, CUTSCENES, 'plaza')?.id).toBe('A01');
    expect(nextFilm(w.story, CUTSCENES, 'sobi_farm')).toBeNull();
  });

  it('coming to the Farm starts nothing; the first care does, once', () => {
    const w = fresh();
    expect(due(w, { kind: 'arrive', place: 'sobi_farm' }).state).toBe(w);
    const fed = due(w, { kind: 'event', type: 'PIG_FED' });
    expect(fed.events).toEqual([{ type: 'STORY_DUE', scenes: ['B01'] }]);
    expect(due(fed.state, { kind: 'event', type: 'TROUGH_FILLED' }).state).toBe(fed.state);
    expect(nextFilm(fed.state.story, CUTSCENES, 'sobi_farm')?.id).toBe('B01');
  });

  it('a film stays due until it ended, then never comes back', () => {
    const w = due(fresh(), { kind: 'arrive', place: 'sobi_adventure' }).state;
    expect(w.story.due).toContain('C01');
    const r = tellScene(w, { sceneId: 'C01', end: 'skipped' }, ctx);
    expect(r.ok && r.state.story).toEqual({ due: ['A01'], told: { C01: { at: 5_000, end: 'skipped' } } });
    if (!r.ok) return;
    expect(due(r.state, { kind: 'arrive', place: 'sobi_adventure' }).state).toBe(r.state);
    expect(tellScene(r.state, { sceneId: 'C01', end: 'seen' }, ctx).ok).toBe(false);
  });

  it('B03 and B04 speak of the other half of the spiral once the torn stair (G04) is known', () => {
    const known = { due: [], told: { G04: { at: 1, end: 'seen' as const } } };
    expect([variantNow(known, scene('B03')), variantNow(known, scene('B04'))]).toEqual(['late', 'late']);
    expect(captionAt(scene('B03'), vi.story.scenes.B03, 'late', 9)).toMatchObject({ text: vi.story.scenes.B03.lines[2], who: 'ga' });
    expect(captionAt(scene('B04'), vi.story.scenes.B04, 'late', 3)).toMatchObject({ text: vi.story.scenes.B04.lines[2], who: 'cu' });
  });

  it('gives nothing: money, items and progress stay as they were', () => {
    const w = fresh();
    const r = tellScene(w, { sceneId: 'A01', end: 'seen' }, ctx);
    expect(r.ok && { ...r.state, story: w.story }).toEqual(w);
  });

  it('the first meal becomes a memory once Đậu is missing', () => {
    const w = fresh();
    expect(variantNow(w.story, scene('B01'))).toBeNull();
    expect(variantNow({ due: [], told: { C01: { at: 1, end: 'past' } } }, scene('B01'))).toBe('late');
  });
});

describe('saves from before the films', () => {
  it.each([['v8', v8], ['v12', v12]])('a real %s save plays nothing by itself and loses nothing', (_name, raw) => {
    const r = migrate(raw, SAVE_CODEC);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.save.schemaVersion).toBe(WORLD_SAVE_VERSION);
    expect(r.save.story.due).toEqual([]);
    expect(r.save.story.told.A01?.end).toBe('past');
    expect(r.save.wallet.coins).toBe((raw as { wallet: { coins: number } }).wallet.coins);
  });

  it('v13 → v14 keeps every other field', () => {
    const w = fresh();
    const old: Record<string, unknown> = { ...w, schemaVersion: 13 };
    delete old.story;
    const r = migrate(old, SAVE_CODEC);
    expect(r.ok && { ...r.save, story: w.story }).toEqual(w);
  });

  it('a player who never made a fighter still gets the opening of the Adventure', () => {
    expect(storyOfOldSave({ sobi_adventure: { fighters: {} } }, 7).told).not.toHaveProperty('C01');
    expect(storyOfOldSave({ sobi_adventure: { fighters: { a: {} } } }, 7).told.C01).toEqual({ at: 7, end: 'past' });
    expect(storyOfOldSave({}, 7).due).toEqual([]);
  });

  it('refuses a broken story', () => {
    expect(migrate({ ...fresh(), story: { due: 'A01', told: {} } }, SAVE_CODEC).ok).toBe(false);
  });
});

describe('what each film is made of', () => {
  it('has drawing code, words for every line it names, and none left over', () => {
    expect(Object.keys(FILMS).sort()).toEqual(CUTSCENES.map((c) => c.id).sort());
    for (const c of CUTSCENES) {
      const texts = vi.story.scenes[c.id as keyof typeof vi.story.scenes];
      const used = new Set([...c.cues.map((q) => q.line), ...(c.variants ?? []).flatMap((v) => Object.values(v.lines))]);
      expect([...used].sort((a, b) => a - b), c.id).toEqual(texts.lines.map((_, i) => i));
    }
  });

  it('names only pictures its drawing code asks for', () => {
    // Drawn by the shared actions (actKit): leaves, the corner branch, the black stone, the shards, the walkers' poses.
    const SHARED = /^(leaf|branch|pebble|elem|gem[1-8]|(so|bi)_(idle|walk1|walk2))$/;
    for (const c of CUTSCENES) {
      const code = readFileSync(`src/ui/story/scene${c.id}.ts`, 'utf8');
      for (const name of Object.keys(c.art)) expect(code.includes(`'${name}'`) || SHARED.test(name), `${c.id}.${name}`).toBe(true);
    }
  });

  it('has its files on disk', () => {
    const rows = (JSON.parse(readFileSync('public/assets/manifest/assets.json', 'utf8')) as { story: { asset: string }[] }).story;
    for (const r of rows) expect(existsSync(`public/assets/${r.asset}`), r.asset).toBe(true);
  });

  it('refuses overlapping subtitles', () => {
    const c = scene('B01');
    expect(cutscenesFileSchema.safeParse({ scenes: [{ ...c, variants: [], cues: [{ from: 1, to: 4, line: 0 }, { from: 3, to: 6, line: 1 }] }] }).success).toBe(false);
  });
});

describe('the words over a film', () => {
  const texts = vi.story.scenes.B01;
  it('fade in and out with their line, and nothing shows between two lines', () => {
    const c = scene('B01');
    expect(captionAt(c, texts, null, 3)).toEqual({ text: texts.lines[0], who: 'mo', opacity: 1 });
    expect(captionAt(c, texts, null, 6)).toBeNull();
    expect(captionAt(c, texts, null, 0.5)!.opacity).toBeLessThan(0.2);
  });
  it('a memory is told by the storyteller', () => {
    expect(captionAt(scene('B01'), texts, 'late', 3)).toMatchObject({ text: texts.lines[2], who: null });
  });
  it('the title comes last, the band leaves with it, and "next" walks the pictures', () => {
    const c = scene('A01');
    expect([titleAt(c, 40), titleAt(c, 46.5), titleAt(c, 48)]).toEqual([0, 1, 0]);
    expect(bandAt(c, 47)).toBe(0);
    expect(nextShot(c, 0)).toBe(8.83);
    expect(nextShot(c, 41)).toBeNull();
  });
});

it('a driven browser gets films only when it asks', () => {
  expect([filmsWanted('', false), filmsWanted('', true), filmsWanted('?story=1', true)]).toEqual([true, false, true]);
});
