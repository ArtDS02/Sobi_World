import { describe, expect, it } from 'vitest';
import { devPageUrl } from '../../electron/devUrl';

const DEV = 'http://localhost:5174/';

describe('devPageUrl', () => {
  it('leaves the address alone without a query', () => {
    expect(devPageUrl(DEV)).toBe(DEV);
    expect(devPageUrl(DEV, '')).toBe(DEV);
    expect(devPageUrl(DEV, null)).toBe(DEV);
    expect(devPageUrl(DEV, '?')).toBe(DEV);
  });

  it('adds the query once, with or without its "?"', () => {
    expect(devPageUrl(DEV, 'dev&map2d')).toBe(`${DEV}?dev&map2d`);
    expect(devPageUrl(DEV, '?dev&map2d')).toBe(`${DEV}?dev&map2d`);
  });

  it('keeps the dev server prefix main.ts allows by, and the same origin', () => {
    for (const q of ['dev&map2d', 'dev&map2d&pack=/art_inbox/x', '@evil.example/', '/../x']) {
      const page = devPageUrl(DEV, q);
      expect(page.startsWith(DEV)).toBe(true);
      expect(new URL(page).origin).toBe(new URL(DEV).origin);
      expect(new URL(page).pathname).toBe('/');
    }
  });
});
