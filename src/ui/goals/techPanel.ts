// The technology popup (GĐ11): one card per technology with its level, what it gives, what the next level costs and the button.
import { buyTech } from '../../core/tech/tech';
import { TECH_LIST } from '../../core/config/tech';
import { t } from '../../i18n/format';
import { vi } from '../../i18n/vi';
import { coinCost, costList, itemPicture, progressBar } from '../components/popupParts';
import { art } from '../components/icon';
import { el } from '../dom';
import type { WorldPanelDeps } from './panels';
import { techCards, type TechCardVm } from './techVm';

function card(c: TechCardVm, d: WorldPanelDeps): HTMLElement {
  const off = c.buy.reason !== null;
  const costs = c.coins ? [coinCost(c.coins.have, c.coins.need), ...c.items.map((i) => ({ art: itemPicture(i.id), name: i.name, have: i.have, need: i.need }))] : [];
  return el(
    'li',
    { class: `tech__card${c.next ? '' : ' is-max'}`, data: { tech: c.id } },
    art(`ui_icon_${c.id}`, 'tech__art'),
    el('b', { class: 'tech__name', text: c.name }),
    progressBar(c.levelPercent, c.level, c.next ? undefined : 'ready'),
    el('p', { class: 'c-dialog__hint tech__desc', text: c.desc }),
    el(
      'div',
      { class: 'tech__effects' },
      el('p', { text: t(vi.tech.now, { effect: c.now }) }),
      c.next ? el('p', { class: 'tech__next', text: t(vi.tech.next, { effect: c.next }) }) : null,
    ),
    costs.length > 0 ? costList(costs) : null,
    // At the top there is nothing to buy: one mark says so, no dead button.
    c.next
      ? el(
          'span',
          { class: 'c-action' },
          el('button', {
            class: 'c-button',
            text: c.buy.label,
            attrs: { type: 'button', ...(off ? { disabled: '', 'aria-disabled': 'true' } : {}) },
            on: { click: () => !off && d.act((w, ctx) => buyTech(w, { techId: c.id }, ctx, TECH_LIST)) },
          }),
          off ? el('span', { class: 'c-action__reason', text: c.buy.reason! }) : null,
        )
      : el('p', { class: 'tech__done', text: `✓ ${vi.tech.max}` }),
  );
}

export const renderTechPanel = (d: WorldPanelDeps): HTMLElement =>
  el('section', { class: 'tech', data: { screen: 'tech' } }, el('p', { class: 'orders__hint', text: vi.tech.intro }), el('ul', { class: 'tech__list' }, ...techCards(d.world, d.now).map((c) => card(c, d))));
