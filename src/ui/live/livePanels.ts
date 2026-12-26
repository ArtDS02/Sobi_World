// The popups of the living world (GĐ12): the weather, the festival with its shop, the visiting merchant.
import { formatInt, t } from '../../i18n/format';
import { vi } from '../../i18n/vi';
import { localOffsetMs } from '../localDay';
import { group } from '../components/group';
import { costList, itemPicture, progressBar } from '../components/popupParts';
import { payChips } from '../components/rewards';
import { art } from '../components/icon';
import { el } from '../dom';
import type { WorldPanelDeps } from '../goals/panels';
import { festivalVm, merchantVm, weatherVm, type WeatherCardVm } from './liveVm';

const card = (c: WeatherCardVm) =>
  el(
    'li',
    { class: `live__weather is-${c.id}`, data: { weather: c.id } },
    el('span', { class: 'live__label', text: c.label }),
    art(c.art, 'live__picture'),
    el('b', { class: 'live__name', text: c.name }),
    el('p', { text: c.effect }),
  );

/** Today and tomorrow as two pictures of the sky, then every kind there is and what it does. */
export function renderWeatherPanel(d: WorldPanelDeps): HTMLElement {
  const vm = weatherVm(d.world, d.now, localOffsetMs(d.now));
  return el(
    'section',
    { class: 'live', data: { screen: 'weather' } },
    el('ul', { class: 'live__sky' }, card(vm.today), card(vm.tomorrow)),
    group(
      vi.weather.all,
      {},
      el(
        'ul',
        { class: 'live__kinds' },
        ...vm.all.map((c) => el('li', { class: `live__kind${c.id === vm.today.id ? ' is-now' : ''}` }, art(c.art, 'live__kind-art'), el('b', { text: c.name }), el('span', { text: c.effect }))),
      ),
      el('p', { class: 'c-lead', text: vi.weather.intro }),
    ),
  );
}

const button = (label: string, reason: string | null, click: () => void, variant = '') =>
  el(
    'span',
    { class: 'c-action' },
    el('button', {
      class: `c-button ${variant}`.trim(),
      text: label,
      attrs: { type: 'button', ...(reason ? { disabled: '', 'aria-disabled': 'true' } : {}) },
      on: { click: () => !reason && click() },
    }),
    reason ? el('span', { class: 'c-action__reason', text: reason }) : null,
  );

const tokensChip = (tokens: number) =>
  el('p', { class: 'live__tokens', attrs: { title: vi.festival.tokensHint } }, art('ui_icon_festival_ticket', 'live__ticket'), el('b', { text: `${vi.festival.tokens}: ${formatInt(tokens)}` }));

export function renderFestivalPanel(d: WorldPanelDeps): HTMLElement {
  const vm = festivalVm(d.world, d.now, localOffsetMs(d.now));
  const f = vm.active;
  if (!f) {
    return el(
      'section',
      { class: 'live', data: { screen: 'festival' } },
      el(
        'div',
        { class: 'live__hero' },
        art('ui_fest_flower', 'live__banner'),
        el('div', { class: 'live__hero-body' }, el('h3', { class: 'live__title', text: vi.festival.closedTitle }), el('p', { text: vi.festival.closed }), vm.next ? el('p', { class: 'live__next', text: vm.next }) : null, tokensChip(vm.tokens)),
      ),
      el('p', { class: 'c-lead', text: vi.festival.tokensHint }),
    );
  }
  return el(
    'section',
    { class: 'live', data: { screen: 'festival', festival: f.id } },
    el(
      'div',
      { class: 'live__hero' },
      art(f.art, 'live__banner'),
      el(
        'div',
        { class: 'live__hero-body' },
        el('h3', { class: 'live__title', text: f.name }),
        el('p', { text: f.desc }),
        progressBar(f.percent, `${f.dayText} · ${f.area}`),
        tokensChip(vm.tokens),
      ),
    ),
    button(f.gift.label, f.gift.reason, () => d.act(d.goals.claimFestivalGift()), 'c-button--go'),
    group(
      vi.festival.earnTitle,
      { picture: 'ui_icon_festival_ticket' },
      el('ul', { class: 'live__earn' }, ...f.earn.map((r) => el('li', {}, art(r.art, 'live__earn-art'), el('span', { text: r.text })))),
      el('p', { class: 'c-lead', text: f.earned }),
    ),
    group(
      vi.festival.shop,
      { picture: 'ui_btn_shop' },
      el(
        'ul',
        { class: 'live__shop' },
        ...f.shop.map((row) =>
          el(
            'li',
            { class: 'live__row', data: { entry: row.id } },
            art(row.art, 'live__goods'),
            el('div', { class: 'live__row-body' }, el('b', { text: row.name }), el('span', { class: 'live__limit', text: row.limit ? `${row.cost} · ${row.limit}` : row.cost })),
            button(row.buy.label, row.buy.reason, () => d.act(d.goals.buyFestivalItem(row.id))),
          ),
        ),
      ),
      el('p', { class: 'c-lead', text: vi.festival.tokensHint }),
    ),
  );
}

export function renderMerchantPanel(d: WorldPanelDeps): HTMLElement {
  const vm = merchantVm(d.world, d.now, localOffsetMs(d.now), (i) => d.goals.deliverMerchant(i));
  const hero = el(
    'div',
    { class: 'live__hero' },
    art(vm.art, 'live__banner'),
    el(
      'div',
      { class: 'live__hero-body live__bubble' },
      el('h3', { class: 'live__title', text: vm.name }),
      vm.present ? el('p', { text: vm.greeting }) : null,
      el('p', { text: vm.line }),
      vm.demand ? el('p', { class: 'live__demand', text: vm.demand }) : null,
    ),
  );
  if (!vm.present) return el('section', { class: 'live', data: { screen: 'merchant' } }, hero);
  return el(
    'section',
    { class: 'live', data: { screen: 'merchant' } },
    hero,
    group(
      vi.merchant.offers,
      { picture: 'ui_icon_order' },
      el(
        'ul',
        { class: 'live__offers' },
        ...vm.offers.map((o, i) =>
          el(
            'li',
            { class: `live__offer${o.done ? ' is-done' : ''}`, data: { offer: o.id } },
            costList(o.lines.map((l) => ({ art: itemPicture(l.itemId), name: l.name, have: l.have, need: l.need }))),
            payChips(o.pay, o.reward),
            o.bonus ? el('p', { class: 'live__limit', text: o.bonus }) : null,
            button(o.deliver.label, o.deliver.reason, () => d.act(d.goals.deliverMerchant(i))),
          ),
        ),
      ),
      el('p', { class: 'c-lead', text: vi.merchant.lastDay }),
    ),
  );
}

export const weatherChipText = (name: string): string => t(vi.weather.chip, { name });
