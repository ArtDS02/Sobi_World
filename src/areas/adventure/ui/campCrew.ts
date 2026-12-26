// The camp's companions frame (update 1.1): the class tabs with how many there are, the elements, the search and the order; then the
// companions, each class in its own stitched box, best first. With nobody yet, the Pig Knight's gift stands there instead.
import { t } from '../../../i18n/format';
import { vi } from '../../../i18n/vi';
import { ELEMENTS, type Element } from '../../../systems/combat/types';
import { art } from '../../../ui/components/icon';
import { el } from '../../../ui/dom';
import { claimStarter } from '../logic/actions/camp';
import { AB, CLASSES, type ClassId } from '../logic/config/content';
import { CAMP_ICON, fighterCard } from './campCards';
import { CLASS_ORDER, CREW_SORTS, classCount, crewGroups, type CrewSort } from './campTeamVm';
import type { CampVm } from './campVm';
import { actionButton, classIcon, elementIcon, live, type ViewCtx } from './viewKit';
import { classArt, className, elementName } from './vmKit';

/** Up to this many companions the class boxes stand two by two. */
const FEW = 8;

function tools(camp: CampVm, ctx: ViewCtx): HTMLElement {
  const { state } = ctx;
  const C = vi.adventure.camp;
  const set = (change: () => void) => () => (change(), live(ctx).rerender());
  const tab = (id: ClassId | null) => {
    const on = (state.crewClass ?? null) === id;
    const n = id ? classCount(camp.fighters, id) : camp.fighters.length;
    return el(
      'button',
      { class: `adv-camp__tab${on ? ' is-on' : ''}`, attrs: { type: 'button', 'aria-pressed': String(on), 'data-focus': `class:${id ?? 'all'}` }, on: { click: set(() => (state.crewClass = id)) } },
      id ? classIcon(id) : null,
      el('span', { text: id ? className(id) : C.allClasses }),
      el('small', { text: String(n) }),
    );
  };
  const element = (e: Element) => {
    const on = state.filter === e;
    return el('button', { class: `adv-camp__elem${on ? ' is-on' : ''}`, attrs: { type: 'button', 'aria-pressed': String(on), title: elementName(e), 'aria-label': elementName(e), 'data-focus': `elem:${e}` }, on: { click: set(() => (state.filter = on ? null : e)) } }, elementIcon(e));
  };
  // The input is kept on screen between two draws (its markup never changes), so typing with an input method is never cut.
  const search = el('input', { attrs: { type: 'search', placeholder: C.search, 'aria-label': C.search }, on: { input: (e) => ((state.search = (e.target as HTMLInputElement).value), live(ctx).rerender()) } });
  search.value = state.search;
  const sort = state.crewSort ?? 'level';
  return el(
    'div',
    { class: 'adv-camp__sieve', data: { parts: '' } },
    el('div', { class: 'adv-camp__tabs', data: { parts: '', keepScroll: 'classes' } }, tab(null), ...CLASS_ORDER.map(tab)),
    el('div', { class: 'adv-camp__elems', data: { parts: '' }, attrs: { role: 'group', 'aria-label': C.byElement } }, ...ELEMENTS.map(element)),
    el('label', { class: 'adv-camp__search' }, search),
    el(
      'select',
      { class: 'adv-camp__sort', attrs: { 'aria-label': C.sort, title: C.sort, 'data-focus': 'sort' }, on: { change: (e) => ((state.crewSort = (e.target as HTMLSelectElement).value as CrewSort), live(ctx).rerender()) } },
      ...CREW_SORTS.map((s) => el('option', { text: C.sorts[s], attrs: { value: s, ...(s === sort ? { selected: '' } : {}) } })),
    ),
  );
}

/** The Pig Knight's gift: large while there is nobody, one line over the list otherwise. */
function gift(camp: CampVm, ctx: ViewCtx, large: boolean): HTMLElement {
  const C = vi.adventure.camp;
  return el(
    'div',
    { class: `adv-camp__gift${large ? ' is-large' : ''}` },
    art(CAMP_ICON.knight, 'adv-camp__gift-art'),
    el('div', {}, el('b', { text: large ? C.welcome : C.knight }), el('p', { text: camp.starter ? C.starterHint : C.noFighters })),
    camp.starter ? actionButton(camp.starter, () => live(ctx).dispatch((ww, c) => claimStarter(ww, { give: ctx.give }, c)), 'adv-camp__take') : null,
  );
}

export function crewFrame(camp: CampVm, ctx: ViewCtx): HTMLElement {
  const { state } = ctx;
  const C = vi.adventure.camp;
  const groups = crewGroups(camp.fighters, { element: state.filter, classId: state.crewClass ?? null, search: state.search, sort: state.crewSort ?? 'level' });
  const nobody = camp.fighters.length === 0;
  // A small company shows all four classes, so the player sees which friends are still missing.
  const few = camp.fighters.length <= FEW && !state.filter && !state.crewClass && !state.search.trim();
  const missing = few ? CLASS_ORDER.filter((id) => !groups.some((g) => g.classId === id)) : [];
  const clear = () => {
    [state.filter, state.crewClass, state.search] = [null, null, ''];
    const box = document.querySelector<HTMLInputElement>('.adv-camp__search input');
    if (box) box.value = '';
    live(ctx).rerender();
  };
  return el(
    'section',
    { class: 'adv-camp__frame is-crew', data: { parts: '' }, attrs: { 'aria-label': C.fighters } },
    el('header', { class: 'adv-camp__bar', attrs: { title: t(C.fightersHint, { cost: AB.run.energyCost }) } }, el('i', { text: '2' }), el('h2', { text: C.fighters }), el('small', { text: t(C.crewCount, { count: camp.fighters.length }) })),
    nobody ? null : tools(camp, ctx),
    camp.starter && !nobody ? gift(camp, ctx, false) : null,
    nobody
      ? gift(camp, ctx, true)
      : el(
          'div',
          { class: `adv-camp__crew${few ? ' is-few' : ''}`, data: { parts: '', keepScroll: 'crew' } },
          ...groups.map((g) =>
            el(
              'section',
              { class: `adv-camp__group is-class is-${g.classId}`, data: { parts: '' } },
              el('h3', {}, classIcon(g.classId), el('span', { text: className(g.classId) }), el('small', { text: String(g.members.length) })),
              el('div', { class: 'adv-camp__cards', data: { parts: '' } }, ...g.members.map((c) => fighterCard(c, ctx))),
            ),
          ),
          ...missing.map((id) =>
            el('section', { class: 'adv-camp__group is-class is-none' }, el('h3', {}, classIcon(id), el('span', { text: className(id) })), art(classArt(id), 'adv-camp__none-art'), el('p', { text: CLASSES[id].descVi })),
          ),
          groups.length === 0 ? el('div', { class: 'adv-camp__none' }, el('p', { text: C.noMatch }), el('button', { class: 'adv-camp__soft', text: C.clearFilter, attrs: { type: 'button' }, on: { click: clear } })) : null,
        ),
    camp.waiting > 0 ? el('p', { class: 'adv-camp__waiting', text: t(C.waiting, { count: camp.waiting }) }) : null,
  );
}
