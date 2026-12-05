// The exploration HUD's pure parts (explore-hud-minimal): the short number of the wallet in both languages.
import { afterAll, describe, expect, it } from 'vitest';
import { formatCompact } from '../../src/i18n/format';
import { applyLanguage } from '../../src/i18n/language';
import { EVENT_MS, KEYS_MS, firstVisit, offerTimed } from '../../src/areas/adventure/ui/exploreHudVm';

afterAll(() => applyLanguage('vi'));

describe('formatCompact', () => {
  it('keeps small wallets whole and shortens millions and billions (vi)', () => {
    applyLanguage('vi');
    expect(formatCompact(999_999)).toBe('999.999');
    expect(formatCompact(6_370_000)).toBe('6,37 Tr');
    expect(formatCompact(12_000_000)).toBe('12 Tr');
    expect(formatCompact(2_500_000_000)).toBe('2,5 Tỷ');
  });

  it('follows the language (en)', () => {
    applyLanguage('en');
    expect(formatCompact(6_370_000)).toBe('6.37M');
    expect(formatCompact(2_500_000_000)).toBe('2.5B');
    expect(formatCompact(999)).toBe('999');
  });
});

describe('the timed words (B3)', () => {
  it('offerTimed lights a new key once, keeps a spent one dark and forgets on null', () => {
    const first = offerTimed({ key: null, on: false }, 'lore:a');
    expect(first).toEqual({ next: { key: 'lore:a', on: true }, start: true });
    expect(offerTimed({ key: 'lore:a', on: false }, 'lore:a')).toEqual({ next: { key: 'lore:a', on: false }, start: false });
    expect(offerTimed(first.next, 'npc:b').start).toBe(true);
    expect(offerTimed(first.next, null)).toEqual({ next: { key: null, on: false }, start: false });
  });
  it('firstVisit is true once per map', () => {
    const seen = new Set<string>();
    expect([firstVisit(seen, 'a'), firstVisit(seen, 'a'), firstVisit(seen, 'b')]).toEqual([true, false, true]);
    expect([KEYS_MS, EVENT_MS]).toEqual([8000, 6000]);
  });
});
