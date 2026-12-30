// The admin's balance page (tools/admin/tuning*.ts): which numbers it holds, how a draft goes into the files and what is refused.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import type { z } from 'zod';
import { contentDef } from '../../scripts/admin/contentCatalog';
import { contentJson } from '../../scripts/content/format';
import { balancePreviewWorld } from '../../src/app/devMemoryPlatform';
import { shopFileSchema } from '../../content/schemas/shared/shop';
import { TUNING_FILES, changedKeys, keyOf, linked, read, rebase, settle, withNumbers, xpStepKey, type Files, type Numbers } from '../../tools/admin/tuningFields';
import { TABS, groupsOf, isNumber, labelsOf, numbersOf } from '../../tools/admin/tuningGroups';
import { judge } from '../../tools/admin/tuningRules';

const text = (f: string) => readFileSync(`content/${f}`, 'utf8');
const files: Files = Object.fromEntries(TUNING_FILES.map((f) => [f, JSON.parse(text(f)) as unknown]));
const groups = groupsOf(files, (id) => id);
const now = numbersOf(files, groups);
const schemas: Record<string, z.ZodType> = { 'shared/shop.json': shopFileSchema };
for (const f of TUNING_FILES) {
  const def = contentDef(f);
  if (def?.schemaPath) schemas[f] = ((await import(/* @vite-ignore */ `../..${def.schemaPath}`)) as Record<string, z.ZodType>)[def.exportName!]!;
}
const verdict = (patch: Numbers) => judge(files, groups, now, { ...now, ...patch }, (f) => schemas[f] ?? null, (id) => id);
const item = (id: string, field: string) => keyOf('shared/items.json', 'items', `@${id}`, field);

describe('the numbers of the page', () => {
  it('cover every tab, each with a name, and every worked-out cell gives a number', () => {
    expect(TABS.every(([id]) => groups.some((g) => g.tab === id))).toBe(true);
    expect(new Set(groups.map((g) => g.id)).size).toBe(groups.length);
    expect(labelsOf(groups).size).toBe(Object.keys(now).length);
    for (const g of groups) for (const r of g.rows) {
      expect(r.cells.length, `${g.id} ${r.id}`).toBeLessThanOrEqual(g.cols.length);
      for (const c of r.cells) if (c && !isNumber(c)) {
        const v = c.work((k) => { expect(now, k).toHaveProperty([k]); return now[k]!; });
        expect(v === null || Number.isFinite(v), `${g.id} ${r.id}`).toBe(true);
      }
    }
  });
  it('are accepted as the game has them, whole ones being whole', () => {
    // Every number put through the checks at once: a field the page calls whole or a share must be one today.
    const other = Object.fromEntries(Object.entries(now).map(([k, v]) => [k, v + 1]));
    expect(judge(files, groups, other, now, (f) => schemas[f] ?? null, (id) => id).errors).toEqual([]);
  });
  it('each go into their own place and come back to the same bytes', () => {
    for (const key of Object.keys(now)) {
      const next = withNumbers(files, now, { ...now, [key]: now[key]! + 1 });
      expect(read(next, key), key).toBeCloseTo(now[key]! + 1, 6);
    }
    const all = Object.fromEntries(Object.entries(now).map(([k, v]) => [k, v + 1]));
    const back = withNumbers(withNumbers(files, now, all), all, now);
    for (const f of TUNING_FILES) expect(contentJson(back[f]), f).toBe(text(f));
  });
  it('leave the files alone that nothing changed', () => {
    const next = withNumbers(files, now, { ...now, [item('item_wheat', 'sellGold')]: 99 });
    expect(TUNING_FILES.filter((f) => next[f] !== files[f])).toEqual(['shared/items.json']);
  });
});

describe('one price in several files', () => {
  it('moves together where it is the same', () => {
    const key = item('item_fertilizer', 'priceGold');
    expect(linked(files, key).map((k) => k.split('#')[0]).sort()).toEqual(['cloud/balance.json', 'garden/balance.json', 'shared/items.json']);
    const next = withNumbers(files, now, { ...now, [key]: 77 }) as Record<string, { shop: { itemId: string; price: number }[] }>;
    for (const f of ['garden/balance.json', 'cloud/balance.json']) expect(next[f]!.shop.find((l) => l.itemId === 'item_fertilizer')!.price).toBe(77);
  });
});

describe('levels', () => {
  it('are edited by the step, and every level after moves with it', () => {
    const xp = (f: Files) => (f['shared/progression.json'] as { worldLevel: { xp: number[] } }).worldLevel.xp;
    const next = xp(withNumbers(files, now, { ...now, [xpStepKey(5)]: now[xpStepKey(5)]! + 10 }));
    expect(next.map((n, i) => n - xp(files)[i]!)).toEqual(xp(files).map((_, i) => (i >= 4 ? 10 : 0)));
  });
  it('open for the trial what they open in the game', () => {
    expect(balancePreviewWorld(1_800_000_000_000, { level: 1, coins: 5 }).world.unlockedAreas).toEqual(['sobi_farm']);
    const at6 = balancePreviewWorld(1_800_000_000_000, { level: 6, coins: 5 });
    expect(at6.world.unlockedAreas).toEqual(expect.arrayContaining(['sobi_garden', 'sobi_aquarium']));
    expect(at6.world.unlockedAreas).not.toContain('sobi_cloud');
    expect(at6.wallet.coins).toBe(5);
  });
});

describe('what is refused', () => {
  it('halves, negatives, more than certain, and what the schema of the game says no to', () => {
    expect(verdict({ [item('item_wheat', 'sellGold')]: 2.5 }).errors[0]).toContain('số nguyên');
    expect(verdict({ [item('item_wheat', 'sellGold')]: -1 }).errors[0]).toContain('từ 0');
    const chance = Object.keys(now).find((k) => k.endsWith('/chance'))!;
    expect(verdict({ [chance]: 1.2 }).errors[0]).toContain('100%');
    expect(verdict({ [xpStepKey(9)]: 0 }).errors.length).toBeGreaterThan(0);
  });
  it('buying to sell back at a profit, at once or on a good market day', () => {
    const buy = now[item('item_seed_wheat', 'priceGold')]!;
    expect(verdict({ [item('item_seed_wheat', 'sellGold')]: buy + 1 }).errors[0]).toContain('vô hạn');
    const near = verdict({ [item('item_seed_wheat', 'sellGold')]: buy });
    expect([near.errors, near.warnings.length]).toEqual([[], 1]);
  });
  it('a region asked for before the one it follows is only pointed out', () => {
    const v = verdict({ 'adventure/zones.json#zones/@zone_forest/fromWorldLevel': 20 });
    expect(v.errors).toEqual([]);
    expect(v.warnings.join()).toContain('trước');
  });
});

describe('a stored draft', () => {
  const [a, b] = [item('item_wheat', 'sellGold'), item('item_corn', 'sellGold')];
  it('follows the game where it was not touched, and conflicts only where both changed', () => {
    const stored = { base: now, value: { ...now, [a]: 50 } };
    const other = rebase(stored, { ...now, [b]: 60 });
    expect([other.value[a], other.value[b], changedKeys(other.base, { ...now, [b]: 60 })]).toEqual([50, 60, []]);
    const both = rebase(stored, { ...now, [a]: 70 });
    expect([both.value[a], changedKeys(both.base, { ...now, [a]: 70 })]).toEqual([50, [a]]);
    expect(rebase(stored, { ...now, [a]: 50 })).toEqual({ base: { ...now, [a]: 50 }, value: { ...now, [a]: 50 } });
  });
  it('drops a number that is gone and takes a new one as the game has it', () => {
    expect(settle({ x: 1, y: 2 }, { x: 5, z: 9 })).toEqual({ x: 5, y: 2 });
  });
});
