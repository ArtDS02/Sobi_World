// Orders board (spec §8.14): opened from prop_order_board. Each card lists requirements and reward;
// "Giao đơn" opens a picker of the pigs that fit.
import type { FarmGame } from '../../logic/types';
import { vi } from '../../../../i18n/vi';
import { actionButton } from '../components/actionButton';
import { art, icon } from '../../../../ui/components/icon';
import { payChips } from '../../../../ui/components/rewards';
import { el } from '../../../../ui/dom';
import { ordersVm, type OrderCardVm } from '../ordersVm';

export interface OrdersHandlers {
  deliver: (card: OrderCardVm) => void;
}

export function renderOrdersScreen(save: FarmGame, now: number, on: OrdersHandlers): HTMLElement {
  const cards = ordersVm(save, now);
  return el(
    'section',
    { class: 'orders', data: { screen: 'orders' } },
    cards.length === 0
      ? el(
          'div',
          { class: 'c-empty orders__empty' },
          art('prop_order_board', 'orders__empty-art'),
          el('p', { text: vi.order.empty }),
        )
      : el('ul', { class: 'orders__list' }, ...cards.map((c) => renderCard(c, on))),
  );
}

function renderCard(card: OrderCardVm, on: OrdersHandlers): HTMLElement {
  return el(
    'li',
    { class: `orders__card${card.fulfilled ? ' is-done' : card.button.reason === null ? ' is-ready' : ''}`, data: { order: card.id } },
    el('div', { class: 'orders__pic' }, art(card.artId, 'orders__art', card.want)),
    el('p', { class: 'orders__want', text: card.want }),
    el('p', { class: 'orders__req', text: card.gender }),
    el('p', { class: 'orders__req' }, icon('happiness'), card.minHappiness),
    el('div', { class: 'orders__reward' }, payChips(card.pay, card.reward)),
    el(
      'div',
      { class: 'orders__foot' },
      el('span', { class: 'orders__time', text: card.expiresIn }),
      card.fulfilled
        ? el('span', { class: 'orders__done', text: vi.order.fulfilled })
        : actionButton(card.button, () => on.deliver(card)),
    ),
  );
}
