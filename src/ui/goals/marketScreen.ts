// The market of the day (spec V2 §9): which groups of goods pay more today and which pay less, with the goods of
// each group and what the shop pays for one. The same for every run of the game: it is seeded by the day.
import { MARKET_RULES } from '../../systems/valuation/marketRules';
import { ITEM_IDS, ITEMS } from '../../core/config/items';
import { gameDay } from '../../systems/health/disease';
import { dailyMarket, marketGroupOf, MARKET_GROUP_VALUES, type MarketGroup } from '../../systems/valuation/market';
import { itemSalePrice } from '../../systems/valuation/itemPrice';
import { formatDec, formatInt, t } from '../../i18n/format';
import { vi } from '../../i18n/vi';
import { group } from '../components/group';
import { art } from '../components/icon';
import { itemPicture } from '../components/popupParts';
import { el } from '../dom';

export interface MarketGoodVm {
  id: string;
  /** Manifest id of its picture. */
  art: string;
  name: string;
  /** What the shop pays for one today. */
  price: string;
  /** What it pays on a quiet day, when today differs. */
  usual: string | null;
}

export interface MarketGroupVm {
  id: MarketGroup;
  name: string;
  factor: string;
  state: 'up' | 'down' | 'normal';
  label: string;
  /** The visiting merchant pays extra for this group today. */
  merchant: boolean;
  goods: MarketGoodVm[];
  /** Said instead of goods with a price of their own. */
  note: string | null;
}

export function marketVm(now: number, dayOffsetMs: number): MarketGroupVm[] {
  const market = dailyMarket(gameDay(now, dayOffsetMs), MARKET_RULES);
  return MARKET_GROUP_VALUES.map((id): MarketGroupVm => {
    const state = market.up.includes(id) ? 'up' : market.down.includes(id) ? 'down' : 'normal';
    const goods = ITEM_IDS.filter((i) => ITEMS[i].sellGold !== undefined && marketGroupOf(ITEMS[i].category) === id)
      .map((i): MarketGoodVm => {
        const [price, usual] = [itemSalePrice(ITEMS[i], 1, now, dayOffsetMs), ITEMS[i].sellGold ?? 0];
        return { id: i, art: itemPicture(i), name: vi.shop[i], price: formatInt(price), usual: price === usual ? null : t(vi.market.usual, { gold: formatInt(usual) }) };
      });
    return {
      id,
      name: vi.market.groups[id],
      factor: `×${formatDec(market.factors[id])}`,
      state,
      label: vi.market[state],
      merchant: market.merchant === id,
      goods,
      note: id === 'PIGS' ? vi.market.pigsNote : goods.length === 0 ? vi.market.noGoods : null,
    };
  });
}

const ARROW = { up: '▲', down: '▼', normal: '＝' } as const;
const GROUP_ART: Record<MarketGroup, string> = { PIGS: 'ui_area_farm', CROPS: 'ui_item_carrot', FOOD: 'ui_item_food_premium', MATERIALS: 'ui_item_mountain_ore' };

const good = (g: MarketGoodVm): HTMLElement =>
  el(
    'li',
    { class: 'market__good', data: { good: g.id }, ...(g.usual ? { attrs: { title: `${g.name}: ${g.usual}` } } : {}) },
    art(g.art, 'market__art'),
    el('span', { class: 'market__name', text: g.name }),
    el('span', { class: 'market__price' }, art('ui_icon_coin', 'c-icon'), el('b', { text: g.price })),
  );

const trend = (g: MarketGroupVm): HTMLElement =>
  el(
    'span',
    { class: `c-group__aside market__trend is-${g.state}` },
    g.merchant ? el('span', { class: 'market__buyer', attrs: { title: vi.market.merchant } }, art('prop_npc_merchant', 'market__buyer-art'), vi.market.merchant) : null,
    el('span', { class: 'market__arrow', text: ARROW[g.state], attrs: { 'aria-hidden': 'true' } }),
    el('span', { text: g.label }),
    el('b', { text: g.factor }),
  );

export function renderMarketScreen(now: number, dayOffsetMs: number): HTMLElement {
  return el(
    'section',
    { class: 'market', data: { screen: 'market' } },
    el('p', { class: 'c-lead', text: vi.market.hint }),
    ...marketVm(now, dayOffsetMs).map((g) =>
      group(
        g.name,
        { cls: `market__group is-${g.state}`, data: { group: g.id }, picture: GROUP_ART[g.id], aside: trend(g) },
        g.note ? el('p', { class: 'market__note', text: g.note }) : null,
        g.goods.length > 0 ? el('ul', { class: 'market__goods' }, ...g.goods.map(good)) : null,
      ),
    ),
  );
}
