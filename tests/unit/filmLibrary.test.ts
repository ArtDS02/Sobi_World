// The list of story films: what the player has not been told yet never reaches it, and replaying follows only what is told.
import { describe, expect, it } from 'vitest';
import { CUTSCENES } from '../../src/core/story/content';
import { SCENE_ENDS, emptyStory, type StoryState } from '../../src/core/story/state';
import { en } from '../../src/i18n/en';
import { vi } from '../../src/i18n/vi';
import { filmLibrary, groupOf } from '../../src/ui/story/library';

const list = (story: StoryState, texts: Parameters<typeof filmLibrary>[2] = vi.story.scenes) => filmLibrary(story, CUTSCENES, texts);
const told = (...ids: string[]): StoryState['told'] => Object.fromEntries(ids.map((id) => [id, { at: 1, end: 'seen' as const }]));

describe('the list of story films', () => {
  it('holds every film once, in story order inside its group', () => {
    const lib = list({ due: [], told: told(...CUTSCENES.map((s) => s.id)) });
    const ids = lib.groups.flatMap((g) => g.cards.map((c) => c?.id));
    expect([...ids].sort()).toEqual(CUTSCENES.map((s) => s.id).sort());
    for (const g of lib.groups) expect(g.cards.map((c) => c!.id)).toEqual(CUTSCENES.filter((s) => groupOf(s.id) === g.key).map((s) => s.id));
    expect(lib.told).toBe(lib.total);
  });

  it('says nothing about a film that is not told, or that waits for its moment', () => {
    for (const texts of [vi.story.scenes, en.story.scenes]) {
      const lib = list({ due: ['B01', 'D01'], told: told('A01', 'D01') }, texts);
      const out = JSON.stringify(lib);
      expect(lib.told).toBe(1);
      expect(out).toContain(texts.A01.subtitle);
      for (const s of CUTSCENES.filter((c) => c.id !== 'A01')) {
        const words = texts[s.id as keyof typeof texts];
        for (const secret of [`"${s.id}"`, words.subtitle, words.summary]) expect(out).not.toContain(secret);
      }
    }
  });

  it('a new world shows only gaps', () => {
    const lib = list(emptyStory());
    expect(lib.told).toBe(0);
    expect(lib.groups.flatMap((g) => g.cards).every((c) => c === null)).toBe(true);
  });

  it('a film watched, passed over or older than the films is open', () => {
    for (const end of SCENE_ENDS) {
      expect(list({ due: [], told: { A01: { at: 1, end } } }).groups[0]!.cards[0]).toMatchObject({ id: 'A01', end });
    }
  });

  it('takes films it has never heard of, and ignores a told film of another build', () => {
    const art = { sky: 'story_sky' };
    const texts = { G01: { subtitle: 'g', summary: 'gg' }, Z09: { subtitle: 'z', summary: 'zz' } };
    const lib = filmLibrary({ due: [], told: told('G01', 'Z09', 'X77') }, [{ id: 'F01', art }, { id: 'G01', art }, { id: 'Z09', art }], texts);
    expect(lib.groups.map((g) => [g.key, g.cards.map((c) => c?.id ?? null)])).toEqual([['gates', ['G01']], ['memory', [null]], ['other', ['Z09']]]);
  });
});
