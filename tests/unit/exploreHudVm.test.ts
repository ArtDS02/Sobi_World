// The exploration HUD's pure parts (explore-hud-minimal): the short number of the wallet in both languages.
import { afterAll, describe, expect, it } from 'vitest';
import { formatCompact } from '../../src/i18n/format';
import { applyLanguage } from '../../src/i18n/language';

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
