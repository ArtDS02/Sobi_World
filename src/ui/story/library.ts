// The list "Story Films" (decision 108): every film in story order, by group. A film not told yet is only a gap in the list (`null`),
// so nothing about it can reach the screen. Pure.
import type { Cutscene } from '../../core/story/content';
import type { SceneEnd, StoryState } from '../../core/story/state';
import type { FilmTexts } from './captions';

export type FilmGroupKey = 'start' | 'enter' | 'freed' | 'gates' | 'memory' | 'other';

/** The first letter of a scene id names its line of the story; a letter not listed here goes to `other`. */
const GROUPS: readonly { key: FilmGroupKey; letters: string }[] = [
  { key: 'start', letters: 'ABC' },
  { key: 'enter', letters: 'D' },
  { key: 'freed', letters: 'E' },
  { key: 'gates', letters: 'G' },
  { key: 'memory', letters: 'F' },
  { key: 'other', letters: '' },
];

export interface FilmCard {
  id: string;
  name: string;
  summary: string;
  end: SceneEnd;
  /** Manifest reference of the film's opening picture. */
  picture: string | null;
}

export interface FilmGroup {
  key: FilmGroupKey;
  /** null: a film the player has not been told yet. */
  cards: (FilmCard | null)[];
}

export const groupOf = (id: string): FilmGroupKey => GROUPS.find((g) => g.letters !== '' && g.letters.includes(id.charAt(0)))?.key ?? 'other';

/** The player already knows this film. One that waits for its moment is not known yet. */
export const isTold = (story: StoryState, id: string): boolean => Object.hasOwn(story.told, id) && !story.due.includes(id);

export function filmLibrary(
  story: StoryState,
  scenes: readonly Pick<Cutscene, 'id' | 'art'>[],
  texts: Readonly<Record<string, Pick<FilmTexts, 'subtitle' | 'summary'>>>,
): { groups: FilmGroup[]; told: number; total: number } {
  const card = (s: Pick<Cutscene, 'id' | 'art'>): FilmCard | null => {
    const entry = isTold(story, s.id) ? story.told[s.id] : undefined;
    const words = texts[s.id];
    if (!entry || !words) return null;
    return { id: s.id, name: words.subtitle, summary: words.summary, end: entry.end, picture: Object.values(s.art)[0] ?? null };
  };
  const groups = GROUPS.map(({ key }) => ({ key, cards: scenes.filter((s) => groupOf(s.id) === key).map(card) })).filter((g) => g.cards.length > 0);
  return { groups, told: groups.reduce((n, g) => n + g.cards.filter(Boolean).length, 0), total: scenes.length };
}
