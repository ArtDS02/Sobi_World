// The history popup (DECISIONS Q7): one group per day, a line per change with its picture, what it was and the signed amount.
import type { FarmGame } from '../../logic/types';
import { vi } from '../../../../i18n/vi';
import { art } from '../../../../ui/components/icon';
import { group } from '../../../../ui/components/group';
import { el } from '../../../../ui/dom';
import { historyVm, type HistoryRowVm } from '../historyVm';

const CURRENCY = {
  coins: { art: 'ui_icon_coin', name: vi.plazaBar.coins },
  gems: { art: 'ui_icon_gem', name: vi.plazaBar.gems },
  eventTokens: { art: 'ui_icon_festival_ticket', name: vi.festival.tokens },
} as const;

const row = (r: HistoryRowVm): HTMLElement =>
  el(
    'li',
    { class: 'history__row' },
    el('span', { class: 'history__pic' }, art(r.art, 'history__art')),
    el(
      'span',
      { class: 'history__what' },
      el('b', { class: 'history__label', text: r.label }),
      r.detail || r.times ? el('span', { class: 'history__detail', text: [r.detail, r.times].filter(Boolean).join(' · ') }) : null,
    ),
    el('span', { class: 'history__at', text: r.at }),
    el('span', { class: `history__amount is-${r.tone}`, attrs: { title: CURRENCY[r.currency].name } }, r.amount, art(CURRENCY[r.currency].art, 'history__coin', CURRENCY[r.currency].name)),
  );

export function renderHistoryScreen(save: FarmGame, now: number, dayOffsetMs: number): HTMLElement {
  const days = historyVm(save, now, dayOffsetMs);
  return el(
    'section',
    { class: 'history', data: { screen: 'history' } },
    days.length === 0 ? el('p', { class: 'c-empty', text: vi.history.empty }) : el('p', { class: 'c-lead', text: vi.history.intro }),
    ...days.map((d) => group(d.title, { aside: d.total }, el('ul', { class: 'history__list' }, ...d.rows.map(row)))),
  );
}
