// The name plate over a fighter's head and the badges of its statuses. An ally's plate says only who it is and its health (the team
// panel has its level and the rest); an enemy's carries its rank, elements, corruption, what it is about to do and its statuses. A long row of
// statuses never grows: a few badges, then a "+n" chip whose tooltip names the others.
import { t } from '../../../i18n/format';
import { vi } from '../../../i18n/vi';
import { el } from '../../../ui/dom';
import type { StatusVm, UnitVm } from './battleVm';
import { bar, corruptionPips, elementIcon, iconOf, statusChip } from './viewKit';
import { ACTION_ART } from './vmKit';

/** The badges that fit in `max` cells: all of them, or the first ones and how many are left for the "+n" chip. */
export function statusCells(statuses: readonly StatusVm[], max: number): { shown: StatusVm[]; rest: StatusVm[] } {
  if (statuses.length <= max) return { shown: [...statuses], rest: [] };
  return { shown: statuses.slice(0, max - 1), rest: statuses.slice(max - 1) };
}

const line = (s: StatusVm) => `${s.name} (${t(vi.adventure.battle.turnsLeft, { turns: s.turns })}): ${s.desc}`;

/** A row (or grid) of status badges, `max` cells at most. */
export function statusRow(statuses: readonly StatusVm[], max: number, cls: string): HTMLElement {
  const { shown, rest } = statusCells(statuses, max);
  return el(
    'span',
    { class: cls },
    ...shown.map(statusChip),
    rest.length > 0 ? el('span', { class: 'adv-status is-more', text: `+${rest.length}`, attrs: { title: rest.map(line).join('\n') } }) : null,
  );
}

/** `think`: an enemy about to act seems to think first, three dots over its plate for the length of the pause (decision 062). */
export function plate(u: UnitVm, think: { delay: number; ms: number } | null = null): HTMLElement {
  const foe = u.side === 'enemy';
  return el(
    'span',
    { class: `adventure-ui__plate${u.intentArt ? ' has-intent' : ''}` },
    u.intentArt ? el('span', { class: 'adventure-ui__intent', attrs: { title: u.intent ?? '' } }, iconOf(u.intentArt, u.intent ?? '')) : null,
    el(
      'span',
      { class: 'adventure-ui__plate-name' },
      u.badge ? iconOf(u.badge.art, u.badge.name, 'adv-icon--foe') : null,
      ...(foe ? u.elements.map((e) => elementIcon(e)) : []),
      el('b', { class: foe ? 'foe-name' : undefined, text: u.name, attrs: { title: u.name } }),
      u.guarding ? iconOf(ACTION_ART.guard, vi.adventure.battle.guard, 'is-guard') : null,
    ),
    el('span', { class: 'adventure-ui__plate-hp', attrs: { 'data-battle-hp': u.id, 'data-unit-name': u.name } }, bar(u.hpPercent, 'hp', u.hpText), el('small', { text: u.hpText })),
    foe && (u.statuses.length > 0 || u.corruption > 0)
      ? el('span', { class: 'adventure-ui__plate-foot' }, statusRow(u.statuses, 4, 'adventure-ui__statuses'), u.corruption > 0 ? corruptionPips(u.corruption) : null)
      : null,
    think ? el('span', { class: 'adventure-ui__think', attrs: { style: `--think-delay:${think.delay}ms;--think-ms:${think.ms}ms`, 'aria-hidden': 'true' } }, el('i'), el('i'), el('i')) : null,
  );
}
