// Popup parts of docs/UI_POPUP_STANDARD.md §7: a price breakdown (icon · label · value) and the total under it.
import type { UiIcon } from '../../core/config/assetIds';
import { el } from '../dom';
import { icon } from './icon';

export function breakdown(...rows: (HTMLElement | null)[]): HTMLElement {
  return el('ul', { class: 'c-breakdown' }, ...rows);
}

/** `tone` 'bad' marks a row that lowers the result. */
export function breakdownRow(iconName: UiIcon, label: string, value: string, tone?: 'bad'): HTMLElement {
  return el(
    'li',
    { class: tone ? `c-breakdown__row c-breakdown__row--${tone}` : 'c-breakdown__row' },
    el('span', { class: 'c-breakdown__icon' }, icon(iconName)),
    el('span', { class: 'c-breakdown__label', text: label }),
    el('span', { class: 'c-breakdown__value', text: value }),
  );
}

export function totalPill(label: string, value: string, unit: string): HTMLElement {
  return el(
    'p',
    { class: 'c-total' },
    `${label} `,
    el('strong', { class: 'c-total__value', text: value }),
    ` ${unit}`,
  );
}

