// The Menu's badges and pictures, the history's days and the market's tiles (update 1.1).
import { describe, expect, it } from 'vitest';
import { historyVm } from '../../src/areas/farm/ui/historyVm';
import { marketVm } from '../../src/ui/goals/marketScreen';
import { menuVm } from '../../src/areas/farm/ui/menuVm';
import { GOALS } from '../../src/app/goals';
import { SAVE_CODEC } from '../../src/app/saveCodec';
import { mulberry32 } from '../../src/core/rng';
import { FESTIVAL_RULES } from '../../src/core/config/live';
import { liveFestival } from '../../src/core/live/festival';
import { vi } from '../../src/i18n/vi';
import { farm } from './actionKit';

const DAY = 86_400_000;
const H = 3_600_000;
const NOW = 20_000 * DAY + 12 * H;
const tx = (id: string, at: number, type: string, amount: number, more: object = {}) => ({ id, at, type, amount, ...more });
const view = (...transactions: object[]) => historyVm({ transactions: transactions as never }, NOW, 0);

describe('history', () => {
  it('groups by day, newest first, with the coins in and out of each day', () => {
    const days = view(tx('c', NOW, 'PIG_SELL', 1200), tx('b', NOW - H, 'SLOT_PURCHASE', -2000), tx('a', NOW - DAY, 'PIG_PURCHASE', -300), tx('z', NOW - 5 * DAY, 'INITIAL_GOLD', 500));
    expect(days.map((d) => d.title).slice(0, 2)).toEqual([vi.history.todayLabel, vi.history.yesterdayLabel]);
    expect(days[2]!.title).toMatch(/\d\d/);
    expect(days[0]!.total).toContain('1.200');
    expect(days[0]!.rows.map((r) => [r.id, r.label, r.amount, r.tone])).toEqual([
      ['c', 'Xuất chuồng', '+1.200', 'plus'],
      ['b', 'Mở chuồng', '−2.000', 'minus'],
    ]);
  });

  it('names what it was about, keeps the currency, and never shows a raw type', () => {
    const [day] = view(tx('a', NOW, 'BOARD_REROLL', -5, { currency: 'gems' }), tx('b', NOW, 'SOMETHING_NEW', 7), tx('c', NOW, 'toString', -7), tx('d', NOW, 'ITEM_SELL', 60, { refId: 'item_carrot', note: 'x3' }));
    expect(day!.rows.map((r) => [r.currency, r.label, r.detail])).toEqual([
      ['gems', vi.history.BOARD_REROLL, null],
      ['coins', vi.history.unknownIn, null],
      ['coins', vi.history.unknownOut, null],
      ['coins', vi.history.ITEM_SELL, 'Cà rốt ×3'],
    ]);
  });

  it('the same kind several times in a row is one line with its count and its sum', () => {
    const [day] = view(...[1, 2, 3].map((i) => tx(`t${i}`, NOW - i, 'ITEM_SELL', 10, { refId: 'item_carrot', note: 'x2' })), tx('o', NOW - 9, 'PIG_SELL', 5));
    expect(day!.rows).toHaveLength(2);
    expect(day!.rows[0]).toMatchObject({ detail: 'Cà rốt ×6', amount: '+30', times: '3 lần' });
  });
});

describe('market', () => {
  it('has a tile with picture and price for every sellable item, and a line where nothing is sold singly', () => {
    for (const g of marketVm(NOW, 0)) {
      expect(g.goods.length > 0 || g.note !== null, g.id).toBe(true);
      for (const i of g.goods) expect(i.art && i.name && i.price, i.id).toBeTruthy();
      if (g.state === 'normal') expect(g.goods.every((i) => i.usual === null)).toBe(true); // the everyday price is only told when today differs
    }
  });
});

describe('menu', () => {
  const at = (now: number) => menuVm(farm(), SAVE_CODEC.newWorld({ now, rng: mulberry32(5), dayOffsetMs: 0 }), GOALS, now, 0);
  const day = (running: boolean) => Array.from({ length: 200 }, (_, i) => 20_000 + i).find((d) => !!liveFestival(d, null, FESTIVAL_RULES) === running)!;

  it('a new world only has the login gift waiting; the weather button shows the sky of the day', () => {
    const vm = at(day(false) * DAY + H);
    expect(vm.badges).toMatchObject({ achievements: 1 });
    expect(vm.badges.orders).toBeUndefined();
    expect(vm.badges.festival).toBeUndefined();
    expect(vm.art.weather).toMatch(/^ui_icon_weather_/);
  });

  it('a running festival lends its picture and marks its gift with "!" (0 = no number)', () => {
    const vm = at(day(true) * DAY + H);
    expect(vm.art.festival).toBeTruthy();
    expect(vm.badges.festival).toBe(0);
  });
});
