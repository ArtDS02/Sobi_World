// What something pays, as small chips of picture and number instead of a line of words (orders, goals, milestones, the merchant).
import { formatInt } from '../../i18n/format';
import { vi } from '../../i18n/vi';
import { el } from '../dom';
import { art } from './icon';

export interface Pay {
  coins?: number;
  gems?: number;
  tokens?: number;
  food?: number;
  medicine?: number;
  xp?: number;
}

const PARTS = [
  ['coins', 'ui_icon_coin', vi.plazaBar.coins],
  ['gems', 'ui_icon_gem', vi.plazaBar.gems],
  ['tokens', 'ui_icon_festival_ticket', vi.festival.tokens],
  ['food', 'ui_btn_fill_trough', vi.shop.FOOD_BASIC],
  ['medicine', 'ui_btn_heal', vi.shop.MEDICINE_COMMON],
  ['xp', 'ui_icon_xp', vi.ui.xp],
] as const satisfies readonly (readonly [keyof Pay, string, string])[];

/** `words`: the same reward as a sentence, for the tooltip and screen readers. */
export function payChips(pay: Pay, words?: string): HTMLElement {
  return el(
    'span',
    { class: 'c-pay', attrs: words ? { title: words, role: 'group', 'aria-label': words } : {} },
    ...PARTS.map(([key, picture, name]) => {
      const amount = pay[key] ?? 0;
      return amount > 0 ? el('span', { class: `c-pay__chip c-pay__chip--${key}`, attrs: { title: name } }, art(picture, 'c-pay__art', name), el('b', { text: formatInt(amount) })) : null;
    }),
  );
}
