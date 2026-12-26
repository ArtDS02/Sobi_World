// One group of a popup (update 1.1, approved sample `mau-menu`): a dashed line around things that belong together, with the group's
// name standing on that line and, if there is one, a short fact at its other end.
import { el } from '../dom';
import { art } from './icon';

export interface GroupOptions {
  /** Class names of the caller's own (layout of what is inside). */
  cls?: string;
  data?: Record<string, string>;
  /** Manifest id of a small picture before the name. */
  picture?: string;
  /** A short fact at the right end of the line ("51/71"). */
  aside?: string | HTMLElement | null;
}

export function group(title: string, opts: GroupOptions, ...children: (HTMLElement | null)[]): HTMLElement {
  const { aside } = opts;
  return el(
    'section',
    { class: opts.cls ? `c-group ${opts.cls}` : 'c-group', ...(opts.data ? { data: opts.data } : {}) },
    el('h3', { class: 'c-group__title' }, opts.picture ? art(opts.picture, 'c-group__picture') : null, title),
    aside ? (typeof aside === 'string' ? el('span', { class: 'c-group__aside', text: aside }) : aside) : null,
    ...children,
  );
}
