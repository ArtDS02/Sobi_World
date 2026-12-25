// Parts of the working popups (docs/UI_POPUP_STANDARD.md §7): progress bar, cost chips, the upgrade card.
import { UI_ICON, itemArtId } from '../../core/config/assetIds';
import type { ItemId } from '../../core/config/ids';
import { formatInt } from '../../i18n/format';
import { vi } from '../../i18n/vi';
import { el } from '../dom';
import { art } from './icon';

/** One thing an action takes: its picture (manifest id), name, how many there are and how many it takes. */
export interface CostVm {
  art: string;
  name: string;
  have: number;
  need: number;
  /** Where to get it, shown only while there is not enough. */
  source?: string;
}

/** What an upgrade is, what it gives and what it takes; the button under it only says the action. */
export interface UpgradeInfo {
  title: string;
  gain: string;
  costs: CostVm[];
}

// The old farm items have no picture of their own: they use the HUD one, as the bag does.
const SHARED_PICTURES: Partial<Record<string, string>> = { FOOD_BASIC: UI_ICON.fillTrough, MEDICINE_COMMON: UI_ICON.treat, item_manure: UI_ICON.cleanAll };

/** The manifest id of an item's picture. */
export const itemPicture = (itemId: string): string => SHARED_PICTURES[itemId] ?? itemArtId(itemId as ItemId);

export const coinCost = (have: number, need: number): CostVm => ({ art: UI_ICON.coin, name: vi.popup.coin, have, need });

/** "have / need"; the mark and the colour both say whether it is enough. */
export function costChip(cost: CostVm): HTMLElement {
  const enough = cost.have >= cost.need;
  return el(
    'li',
    { class: enough ? 'c-cost' : 'c-cost c-cost--short' },
    art(cost.art, 'c-cost__art'),
    el('span', { class: 'c-cost__name', text: cost.name }),
    el('span', { class: 'c-cost__numbers', text: `${formatInt(cost.have)} / ${formatInt(cost.need)}` }),
    el('span', { class: 'c-cost__mark', text: enough ? '✓' : '!', attrs: { 'aria-hidden': 'true' } }),
    !enough && cost.source ? el('small', { class: 'c-cost__source', text: cost.source }) : null,
  );
}

export const costList = (costs: readonly CostVm[]): HTMLElement => el('ul', { class: 'c-costs' }, ...costs.map(costChip));

/** A bar with its words under it. `tone` 'low' warns, 'ready' says it can be taken. */
export function progressBar(percent: number, caption: string, tone?: 'low' | 'ready'): HTMLElement {
  const value = Math.round(Math.max(0, Math.min(100, percent)));
  return el(
    'div',
    { class: tone ? `c-progress c-progress--${tone}` : 'c-progress' },
    el(
      'span',
      { class: 'c-progress__track', attrs: { role: 'progressbar', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': String(value), 'aria-label': caption } },
      el('span', { class: 'c-progress__fill', attrs: { style: `width: ${value}%` } }),
    ),
    el('span', { class: 'c-progress__caption', text: caption }),
  );
}

export function upgradeCard(info: UpgradeInfo, button: HTMLElement): HTMLElement {
  return el(
    'section',
    { class: 'c-upgrade' },
    el('h3', { class: 'c-upgrade__title', text: info.title }),
    el('p', { class: 'c-upgrade__gain', text: info.gain }),
    costList(info.costs),
    button,
  );
}

/** A creature card's care buttons stand in two even rows: its column count, so no button is left alone on a third. */
export const careColumns = (count: number): number => Math.ceil(count / 2);
