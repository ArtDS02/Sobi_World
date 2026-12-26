// Formatting helpers for the string table (vi.ts / en/): "{name}" placeholders, numbers and durations.
import { currentLanguage, currentLocale } from './locale';
import { vi } from './vi';

// English counts one thing without the s ("1 Gem", "2 Gems"); Vietnamese has no plural, so its table needs no second form.
const ONE = /(^|[^\d.,/])1 (gem|time|token|day|plot|pig|potion|flower|crop|order|goal|friend|egg|pair|portion|thing)s\b/gi;
const ONE_ES = /(^|[^\d.,/])1 (batch)es\b/gi;

/** Replaces `{key}` placeholders; unknown keys are left as-is. */
export function t(template: string, params: Record<string, string | number> = {}): string {
  const text = template.replace(/\{(\w+)\}/g, (m, key: string) => (key in params ? String(params[key]) : m));
  return currentLanguage() === 'en' ? text.replace(ONE, '$11 $2').replace(ONE_ES, '$11 $2') : text;
}

/**
 * An Intl format of the language in use: built at its first use and again when the language changes, never when this file loads (the app
 * imports it before the player's language is applied).
 */
export function inLocale<F>(make: (locale: string) => F): () => F {
  let made: { locale: string; format: F } | null = null;
  return () => {
    const locale = currentLocale();
    if (made?.locale !== locale) made = { locale, format: make(locale) };
    return made.format;
  };
}

const intFormat = inLocale((l) => new Intl.NumberFormat(l, { maximumFractionDigits: 0 }));
const decFormat = inLocale((l) => new Intl.NumberFormat(l, { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
const shortFormat = inLocale((l) => new Intl.NumberFormat(l, { maximumFractionDigits: 2 }));
const pctFormat = inLocale((l) => new Intl.NumberFormat(l, { maximumFractionDigits: 1 }));
const dateTimeFormat = inLocale((l) => new Intl.DateTimeFormat(l, { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit' }));
const timeFormat = inLocale((l) => new Intl.DateTimeFormat(l, { hour: '2-digit', minute: '2-digit' }));

/** Local clock time of an epoch-ms timestamp, e.g. 03:20. */
export const formatTime = (at: number): string => timeFormat().format(at);

/** Local time and date of an epoch-ms timestamp, e.g. 14:05 01/10. */
export const formatDateTime = (at: number): string => dateTimeFormat().format(at);

/** Grouped integer, e.g. 8.420. */
export const formatInt = (n: number): string => intFormat().format(Math.floor(n));

/** Percent figure: one decimal below 10 (e.g. 0,6), whole above (e.g. 63). */
export const formatPercent = (n: number): string => pctFormat().format(n < 10 ? n : Math.round(n));

/** A wallet or a count, short: whole below a million, then "6,37 Tr" (vi) / "6.37M" (en); cut, not rounded, like formatInt. */
export function formatCompact(n: number): string {
  const [unit, template] = n >= 1e9 ? ([1e9, vi.format.compactBillion] as const) : n >= 1e6 ? ([1e6, vi.format.compactMillion] as const) : ([1, ''] as const);
  if (template === '') return formatInt(n);
  const short = shortFormat().format(Math.floor((n / unit) * 100) / 100);
  return t(template, { n: short });
}

/** Two-decimal number, e.g. 1,11. */
export const formatDec = (n: number): string => decFormat().format(n);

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
