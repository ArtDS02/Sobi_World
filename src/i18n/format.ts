// Formatting helpers for the string table (vi.ts / en/): "{name}" placeholders, numbers and durations.
import { currentLocale } from './locale';
import { vi } from './vi';

/** Replaces `{key}` placeholders; unknown keys are left as-is. */
export function t(template: string, params: Record<string, string | number> = {}): string {
  return template.replace(/\{(\w+)\}/g, (m, key: string) =>
    key in params ? String(params[key]) : m,
  );
}

const locale = currentLocale();
const intFormat = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
const decFormat = new Intl.NumberFormat(locale, {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const dateTimeFormat = new Intl.DateTimeFormat(locale, {
  hour: '2-digit',
  minute: '2-digit',
  day: '2-digit',
  month: '2-digit',
});

const timeFormat = new Intl.DateTimeFormat(locale, { hour: '2-digit', minute: '2-digit' });

/** Local clock time of an epoch-ms timestamp, e.g. 03:20. */
export const formatTime = (at: number): string => timeFormat.format(at);

/** Local time and date of an epoch-ms timestamp, e.g. 14:05 01/10. */
export const formatDateTime = (at: number): string => dateTimeFormat.format(at);

/** Grouped integer, e.g. 8.420. */
export const formatInt = (n: number): string => intFormat.format(Math.floor(n));

const pctFormat = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });

/** Percent figure: one decimal below 10 (e.g. 0,6), whole above (e.g. 63). */
export const formatPercent = (n: number): string => pctFormat.format(n < 10 ? n : Math.round(n));

/** A wallet or a count, short: whole below a million, then "6,37 Tr" (vi) / "6.37M" (en); cut, not rounded, like formatInt. */
export function formatCompact(n: number): string {
  const [unit, template] = n >= 1e9 ? ([1e9, vi.format.compactBillion] as const) : n >= 1e6 ? ([1e6, vi.format.compactMillion] as const) : ([1, ''] as const);
  if (template === '') return formatInt(n);
  const short = new Intl.NumberFormat(currentLocale(), { maximumFractionDigits: 2 }).format(Math.floor((n / unit) * 100) / 100);
  return t(template, { n: short });
}

/** Two-decimal number, e.g. 1,11. */
export const formatDec = (n: number): string => decFormat.format(n);

/** Human duration from milliseconds using vi.time. */
export function formatDuration(ms: number): string {
  const totalMin = Math.max(0, Math.ceil(ms / 60_000));
  if (ms < 60_000) return t(vi.time.seconds, { n: Math.max(0, Math.ceil(ms / 1000)) });
  const days = Math.floor(totalMin / 1440);
  if (days >= 1) return t(vi.time.days, { n: days });
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h === 0) return t(vi.time.minutes, { n: m });
  return m === 0 ? t(vi.time.hours, { n: h }) : t(vi.time.hoursMinutes, { h, m });
}

/** "100 vàng, 5 thức ăn" — the non-zero parts of a reward. */
export function rewardText(r: { gold: number; food: number; medicine: number }): string {
  return [
    r.gold > 0 ? t(vi.relief.gold, { n: formatInt(r.gold) }) : null,
    r.food > 0 ? t(vi.relief.foodUnits, { n: r.food }) : null,
    r.medicine > 0 ? t(vi.relief.medicine, { n: r.medicine }) : null,
  ]
    .filter((s): s is string => s !== null)
    .join(', ');
}
