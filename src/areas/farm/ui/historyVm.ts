// The history popup (DECISIONS Q7): every change of the wallet, newest first, grouped by day. Each row says what it was (from its type;
// a type this version does not know gets a plain "other income / spending"), about what, and in which currency. The same kind of change
// several times in a row is one line with its count, so a long fight does not bury everything else. Pure.
import type { Currency } from '../../../core/save/world';
import { itemArtId } from '../../../core/config/assetIds';
import type { ItemId } from '../../../core/config/ids';
import { itemPicture } from '../../../ui/components/popupParts';
import { formatInt, formatTime, t } from '../../../i18n/format';
import { currentLocale } from '../../../i18n/locale';
import { vi } from '../../../i18n/vi';
import type { FarmGame } from '../logic/types';

const DAY_MS = 86_400_000;

export interface HistoryRowVm {
  id: string;
  /** Manifest id of its picture. */
  art: string;
  label: string;
  /** What it was about ("Cà rốt ×3"), null when the kind says it all. */
  detail: string | null;
  /** How many changes this line stands for ("5 lần"), null for one. */
  times: string | null;
  amount: string;
  currency: Currency;
  tone: 'plus' | 'minus' | 'zero';
  at: string;
}

export interface HistoryDayVm {
  day: number;
  title: string;
  /** Coins in and out that day. */
  total: string;
  rows: HistoryRowVm[];
}

/** One change as the save keeps it (the farm's own list names only its own types; the world adds more). */
interface Entry {
  id: string;
  at: number;
  type: string;
  amount: number;
  currency?: Currency | undefined;
  refId?: string | undefined;
  note?: string | undefined;
}

const names = vi.shop as Record<string, string>;
const kinds = vi.history as unknown as Record<string, string>;

/** Pictures by the start of the type; the first that fits wins. */
const ART: readonly [RegExp, string][] = [
  [/^(ORDER_REWARD|BOARD_)/, 'ui_icon_order'],
  [/^PIG_|^SHOW_/, 'ui_area_farm'],
  [/^BREEDING|_LAB$/, 'ui_btn_breed'],
  [/^TROUGH/, 'ui_icon_trough'],
  [/^(SLOT_|DECOR_)/, 'ui_hud_hub'],
  [/^(DAILY_REWARD|GIFT_REWARD|FESTIVAL_GIFT|WORLD_LEVEL)/, 'ui_aqua_treasure'],
  [/^(DAILY|WEEKLY|ACHIEVEMENT)/, 'ui_icon_star'],
  [/^(CODEX|DISCOVERY)/, 'ui_hud_collection'],
  [/^FESTIVAL/, 'ui_icon_festival_ticket'],
  [/^MERCHANT/, 'prop_npc_merchant'],
  [/^TECH/, 'ui_icon_tech_workshop'],
  [/^PLOT_SKIN/, 'ui_icon_tech_batch'],
  [/^MINIGAME/, 'ui_icon_music'],
  [/^ADVENTURE/, 'ui_area_adventure'],
  [/^AQUARIUM/, 'ui_area_aquarium'],
  [/^CLOUD/, 'ui_area_cloud'],
  [/^GARDEN/, 'ui_area_garden'],
  [/SHOP|PURCHASE/, 'ui_btn_shop'],
  [/^RELIEF/, 'ui_icon_happiness'],
];

const count = (note: string | undefined): number | null => {
  const m = /^x(\d+)$/.exec(note ?? '');
  return m ? Number(m[1]) : null;
};

/** The item a change was about, when its reference is one the player knows by name. */
const itemOf = (e: Entry): string | null => (e.refId !== undefined && e.refId in names ? e.refId : null);

function detailOf(e: Entry, quantity: number | null): string | null {
  const d = vi.history.detail;
  const item = itemOf(e);
  if (item) return quantity ? t(d.quantity, { name: names[item]!, count: formatInt(quantity) }) : names[item]!;
  const level = /^level (\d+)$/.exec(e.note ?? '');
  if (level) return t(d.level, { level: level[1]! });
  const slot = /^slot (\d+)$/.exec(e.note ?? '');
  if (slot) return t(d.slot, { slot: slot[1]! });
  const day = /^day (\d+)$/.exec(e.note ?? '');
  if (day) return t(d.day, { day: day[1]! });
  if (e.note?.startsWith('sweep:')) return d.sweep;
  return e.note?.startsWith('rift:') ? d.rift : null;
}

const labelOf = (e: Entry): string => (/^[A-Z][A-Z_]+$/.test(e.type) ? kinds[e.type] : undefined) ?? (e.amount < 0 ? vi.history.unknownOut : vi.history.unknownIn);

function artOf(e: Entry): string {
  const item = itemOf(e);
  if (item) return itemPicture(item as ItemId) || itemArtId(item as ItemId);
  return ART.find(([re]) => re.test(e.type))?.[1] ?? 'ui_icon_gold';
}

export const signed = (n: number): string => `${n > 0 ? '+' : n < 0 ? '−' : ''}${formatInt(Math.abs(n))}`;

const toneOf = (n: number): HistoryRowVm['tone'] => (n > 0 ? 'plus' : n < 0 ? 'minus' : 'zero');

const dayFormat = new Intl.DateTimeFormat(currentLocale(), { weekday: 'long', day: '2-digit', month: '2-digit', timeZone: 'UTC' });
const capital = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

function dayTitle(day: number, today: number): string {
  if (day === today) return vi.history.todayLabel;
  return day === today - 1 ? vi.history.yesterdayLabel : capital(dayFormat.format(day * DAY_MS));
}

/** Changes that read as one: the same kind about the same thing, both in or both out. */
const alike = (a: Entry, b: Entry): boolean =>
  a.type === b.type && a.amount > 0 === b.amount > 0 && (a.currency ?? 'coins') === (b.currency ?? 'coins') && itemOf(a) === itemOf(b) && (itemOf(a) !== null || detailOf(a, null) === detailOf(b, null));

function rowOf(run: readonly Entry[]): HistoryRowVm {
  const first = run[0]!;
  const amount = run.reduce((n, e) => n + e.amount, 0);
  const counts = run.map((e) => count(e.note));
  const quantity = counts.every((n) => n !== null) ? counts.reduce<number>((n, c) => n + (c ?? 0), 0) : null;
  return {
    id: first.id,
    art: artOf(first),
    label: labelOf(first),
    detail: detailOf(first, quantity),
    times: run.length > 1 ? t(vi.history.times, { count: run.length }) : null,
    amount: signed(amount),
    currency: first.currency ?? 'coins',
    tone: toneOf(amount),
    at: formatTime(first.at),
  };
}

/** The days of the list, newest first (the save keeps the changes newest first, at most 200). */
export function historyVm(save: Pick<FarmGame, 'transactions'>, now: number, dayOffsetMs: number): HistoryDayVm[] {
  const dayOf = (at: number) => Math.floor((at + dayOffsetMs) / DAY_MS);
  const today = dayOf(now);
  const days: { day: number; runs: Entry[][] }[] = [];
  for (const e of save.transactions as readonly Entry[]) {
    const day = dayOf(e.at);
    let last = days.at(-1);
    if (last?.day !== day) days.push((last = { day, runs: [] }));
    const run = last.runs.at(-1);
    if (run && alike(run[0]!, e)) run.push(e);
    else last.runs.push([e]);
  }
  return days.map(({ day, runs }) => {
    const coins = runs.flat().filter((e) => (e.currency ?? 'coins') === 'coins');
    const sum = (sign: 1 | -1) => coins.reduce((n, e) => n + Math.max(0, e.amount * sign), 0);
    return { day, title: dayTitle(day, today), total: t(vi.history.dayTotal, { in: formatInt(sum(1)), out: formatInt(sum(-1)) }), rows: runs.map(rowOf) };
  });
}
