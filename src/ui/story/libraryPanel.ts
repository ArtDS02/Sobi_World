// The panel "Story Films": the films already told can be played again, the others are only "???". Playing one again writes nothing.
import { CUTSCENES } from '../../core/story/content';
import type { StoryState } from '../../core/story/state';
import { t } from '../../i18n/format';
import { vi } from '../../i18n/vi';
import { el } from '../dom';
import { filmLibrary, type FilmCard, type FilmGroup } from './library';
import { attachThumbs } from './libraryThumbs';

export interface FilmListDeps {
  story: StoryState;
  /** URL of a manifest reference (`id` or `id:state`). */
  url: (ref: string) => string | null;
  /** Plays a told film over the game; `onEnd` runs when the game is back. */
  replay: (id: string, onEnd: () => void) => void;
}

const buttonOf = (id: string) => document.querySelector<HTMLElement>(`.films [data-replay="${CSS.escape(id)}"]`);

function told(card: FilmCard, d: FilmListDeps) {
  const T = vi.story.library;
  const url = card.picture ? d.url(card.picture) : null;
  // The panel stays open under the film, so its scroll is kept; only the keyboard's place has to be given back.
  const play = () => d.replay(card.id, () => buttonOf(card.id)?.focus({ preventScroll: true }));
  return el(
    'li',
    { class: 'films__card' },
    el('span', { class: 'films__picture', attrs: { 'aria-hidden': 'true' }, ...(url ? { data: { thumb: url } } : {}) }),
    el('span', { class: 'films__end', text: T.ends[card.end] }),
    el('h4', { class: 'films__name', text: card.name }),
    el('p', { class: 'films__summary', text: card.summary }),
    el('button', {
      class: 'c-button films__play',
      text: T.replay,
      data: { replay: card.id },
      attrs: { type: 'button', 'aria-label': `${T.replay}: ${card.name}` },
      on: { click: play },
    }),
  );
}

const hidden = () => el('li', { class: 'films__card films__card--hidden', attrs: { 'aria-label': vi.story.library.hiddenLabel } }, el('span', { text: '???', attrs: { 'aria-hidden': 'true' } }));

function group(g: FilmGroup, d: FilmListDeps) {
  const T = vi.story.library;
  return el(
    'section',
    { class: 'films__group' },
    el('h3', { class: 'films__heading', text: T.groups[g.key] }),
    g.cards.includes(null) ? el('p', { class: 'films__hint', text: T.hints[g.key] }) : null,
    el('ul', { class: 'films__list' }, ...g.cards.map((c) => (c ? told(c, d) : hidden()))),
  );
}

export function renderFilmList(d: FilmListDeps): HTMLElement {
  const lib = filmLibrary(d.story, CUTSCENES, vi.story.scenes);
  const root = el(
    'section',
    { class: 'films', data: { screen: 'films' } },
    el('p', { class: 'films__intro', text: t(vi.story.library.intro, { told: lib.told, total: lib.total }) }),
    ...lib.groups.map((g) => group(g, d)),
  );
  // The shell draws the panel again on every change of the save and keeps the old one when nothing differs: only the one that is
  // really shown gets pictures and the keyboard.
  queueMicrotask(() => {
    if (!root.isConnected) return;
    attachThumbs(root);
    if (document.activeElement === document.body) root.querySelector<HTMLElement>('.films__play')?.focus({ preventScroll: true });
  });
  return root;
}
