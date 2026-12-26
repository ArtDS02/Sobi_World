import { afterEach, describe, expect, it } from 'vitest';
import { formatDec, formatInt, t } from '../../src/i18n/format';
import { applyLanguage } from '../../src/i18n/language';

afterEach(() => applyLanguage('vi'));

describe('numbers and counts follow the language, even when this module was loaded before it was chosen', () => {
  it('writes the thousands and decimals of the language', () => {
    expect([formatInt(500_250), formatDec(0.9)]).toEqual(['500.250', '0,90']);
    applyLanguage('en');
    expect([formatInt(500_250), formatDec(0.9)]).toEqual(['500,250', '0.90']);
  });
  it('counts one thing without the s in English only', () => {
    applyLanguage('en');
    expect(t('{n} Gems', { n: 1 })).toBe('1 Gem');
    expect(t('Change the tank water {n} times: +{k} tokens', { n: 1, k: 1 })).toBe('Change the tank water 1 time: +1 token');
    expect(t('{n} batches, {m} days', { n: 1, m: 21 })).toBe('1 batch, 21 days');
    expect(t('{a}/{b} plots', { a: 0, b: 1 })).toBe('0/1 plots');
    applyLanguage('vi');
    expect(t('{n} Gems', { n: 1 })).toBe('1 Gems');
  });
});
