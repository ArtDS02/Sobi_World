// The skill book's filter column: the collection (how many monster skills are found, with a bar; show what the companions have, or
// what is still hidden), then element tiles, rank and class lists. Every option says how many skills of the open tab it would show;
// picking the chosen one again clears it.
import { t } from '../../../i18n/format';
import { ELEMENTS } from '../../../systems/combat/types';
import { el } from '../../../ui/dom';
import { CLASS_LIST } from '../logic/config/content';
import { B, book, countWith, type CollectView, type SetBook, type SkillBookState } from './skillBookKit';
import { SKILL_RANKS, type SkillBookFilter } from './skillBookVm';
import { isHidden, type SkillProgress } from './skillDiscovery';
import { bar, classIcon, elementIcon } from './viewKit';
import { elementName } from './vmKit';

function option(label: string, on: boolean, pick: () => void, o: { icon?: HTMLElement | null; count: number; cls?: string; iconOnly?: boolean }): HTMLElement {
  return el(
    'button',
    {
      class: `skill-book__opt${on ? ' is-on' : ''}${o.count === 0 && !on ? ' is-empty' : ''}${o.iconOnly ? ' is-icon' : ''} ${o.cls ?? ''}`.trim(),
      attrs: { type: 'button', 'aria-pressed': String(on), title: `${label} · ${o.count}`, ...(o.iconOnly ? { 'aria-label': label } : {}) },
      on: { click: pick },
    },
    o.icon ?? null,
    o.iconOnly ? null : el('span', { class: 'skill-book__opt-label', text: label }),
    o.iconOnly ? null : el('small', { class: 'skill-book__opt-count', text: String(o.count) }),
  );
}

function block(title: string, body: HTMLElement, isSet: boolean, clear: () => void, hint?: string): HTMLElement {
  return el(
    'section',
    { class: 'skill-book__filter', attrs: hint ? { title: hint } : {} },
    el('h4', {}, el('span', { text: title }), isSet ? el('button', { class: 'skill-book__reset', text: B().any, attrs: { type: 'button' }, on: { click: clear } }) : null),
    body,
  );
}

/** The found share of the monster skills, as words and a bar. */
function found(p: SkillProgress): HTMLElement {
  const foes = book().all.filter((e) => e.group === 'enemy');
  const known = foes.filter((e) => !isHidden(e, p)).length;
  const text = t(B().found, { found: known, total: foes.length });
  return el('div', { class: 'skill-book__found' }, el('span', { text }), bar(foes.length ? Math.round((known / foes.length) * 100) : 0, 'skillbook', text));
}

export function filterColumn(s: SkillBookState, set: SetBook, p: SkillProgress): HTMLElement {
  const f = s.filter;
  const withFilter = <K extends 'element' | 'classId' | 'rank'>(key: K, value: SkillBookFilter[K]): SkillBookState => ({ ...s, filter: { ...f, [key]: f[key] === value ? '' : value } });
  const pick = <K extends 'element' | 'classId' | 'rank'>(key: K, value: SkillBookFilter[K]) => () => set(withFilter(key, value), true);
  const count = <K extends 'element' | 'classId' | 'rank'>(key: K, value: SkillBookFilter[K]) => countWith({ ...s, filter: { ...f, [key]: value } }, p);
  const view = (v: Exclude<CollectView, ''>) => option(B()[v], s.collect === v, () => set({ ...s, collect: s.collect === v ? '' : v }, true), { icon: el('i', { class: `skill-book__mark is-${v}`, text: v === 'owned' ? '✓' : '?' }), count: countWith({ ...s, collect: v }, p) });
  const showClass = f.group === 'all' || f.group === 'class';
  return el(
    'aside',
    { class: 'skill-book__side' },
    block(B().collect, el('div', { class: 'skill-book__opts is-list' }, found(p), view('owned'), view('unknown')), !!s.collect, () => set({ ...s, collect: '' }, true)),
    block(
      B().element,
      el(
        'div',
        { class: 'skill-book__opts is-elements' },
        ...ELEMENTS.map((e) => option(elementName(e), f.element === e, pick('element', e), { icon: elementIcon(e), count: count('element', e), cls: `is-${e.toLowerCase()}`, iconOnly: true })),
        option(B().noElement, f.element === 'NONE', pick('element', 'NONE'), { icon: el('span', { class: 'skill-book__none', text: '∅', attrs: { 'aria-hidden': 'true' } }), count: count('element', 'NONE'), cls: 'is-none', iconOnly: true }),
      ),
      !!f.element,
      () => set({ ...s, filter: { ...f, element: '' } }, true),
    ),
    block(
      B().rank,
      el('div', { class: 'skill-book__opts is-list' }, ...SKILL_RANKS.map((r) => option(B().ranks[r], f.rank === r, pick('rank', r), { icon: el('i', { class: `skill-book__dot is-${r}` }), count: count('rank', r) }))),
      !!f.rank,
      () => set({ ...s, filter: { ...f, rank: '' } }, true),
      B().rankHint,
    ),
    showClass
      ? block(
          B().class,
          el('div', { class: 'skill-book__opts is-list' }, ...CLASS_LIST.map((c) => option(c.nameVi, f.classId === c.id, pick('classId', c.id), { icon: classIcon(c.id), count: count('classId', c.id) }))),
          !!f.classId,
          () => set({ ...s, filter: { ...f, classId: '' } }, true),
          B().classHint,
        )
      : null,
  );
}
