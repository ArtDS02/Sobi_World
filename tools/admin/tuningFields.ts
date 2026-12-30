// Admin "Cân bằng & tiến trình": how one number of content/*.json is addressed, read and written. A key is "<file>#<step>/<step>…":
// a field name, an index, or "@<id>" for the row with that id, so a draft survives rows being added or moved. The draft is a flat table
// key → number, compared, stored and applied as such (layoutWorkshop.ts, scripts/admin/tuningApi.ts). Pure.

export type Files = Readonly<Record<string, unknown>>;
export type Numbers = Record<string, number>;

/** Every file this page may write. */
export const TUNING_FILES = [
  'shared/progression.json', 'shared/items.json', 'shared/shop.json', 'shared/recipes.json', 'shared/quality.json', 'shared/valuation.json',
  'shared/tech.json', 'shared/orders.json', 'shared/goals.json', 'shared/daily.json', 'shared/achievements.json', 'shared/codex.json', 'shared/merchant.json',
  'farm/balance.json', 'farm/decor.json',
  'garden/area.json', 'garden/balance.json', 'garden/crops.json', 'garden/zones.json', 'garden/hybrids.json',
  'aquarium/area.json', 'aquarium/balance.json', 'aquarium/fish.json', 'aquarium/hybrids.json',
  'cloud/area.json', 'cloud/balance.json', 'cloud/flowers.json', 'cloud/tiers.json', 'cloud/hybrids.json',
  'adventure/area.json', 'adventure/balance.json', 'adventure/zones.json', 'adventure/enemies.json', 'adventure/workshop.json',
] as const;

const XP_FILE = 'shared/progression.json';
/** The table of levels holds totals; people think in "how much more for the next level", so that is the field. */
const XP_STEP = `${XP_FILE}#worldLevel/xpStep/`;
export const xpStepKey = (level: number) => `${XP_STEP}${level}`;
export const keyOf = (file: string, ...path: (string | number)[]) => `${file}#${path.join('/')}`;
export const fileOf = (key: string) => key.slice(0, key.indexOf('#'));

type Holder = Record<string, unknown>;
const xpOf = (files: Files) => (files[XP_FILE] as { worldLevel: { xp: number[] } }).worldLevel.xp;

/** The object that holds the number, and its last step. */
function holderOf(files: Files, key: string): [Holder, string] | null {
  const steps = key.slice(key.indexOf('#') + 1).split('/');
  const last = steps.pop()!;
  let at: unknown = files[fileOf(key)];
  for (const s of steps) {
    if (at === null || typeof at !== 'object') return null;
    at = s.startsWith('@') ? (at as { id?: unknown }[]).find((r) => r.id === s.slice(1)) : (at as Holder)[s];
  }
  return at !== null && typeof at === 'object' ? [at as Holder, last] : null;
}

/** The number at `key`; null when it is not there. */
export function read(files: Files, key: string): number | null {
  if (key.startsWith(XP_STEP)) {
    const level = Number(key.slice(XP_STEP.length));
    const xp = xpOf(files);
    return level >= 2 && level <= xp.length ? xp[level - 1]! - xp[level - 2]! : null;
  }
  const h = holderOf(files, key);
  const v = h?.[0][h[1]];
  return typeof v === 'number' ? v : null;
}

type ShopLine = { itemId: string; price: number };
const SHOPS: readonly (readonly [string, string])[] = [['garden/balance.json', 'shop'], ['aquarium/balance.json', 'shop'], ['cloud/balance.json', 'shop'], ['adventure/workshop.json', 'shop']];

/** Where an item is sold for coins one by one, with the price there; its own price first (0 = the shops set it alone). */
export function buyPlaces(files: Files, itemId: string): { key: string; price: number }[] {
  const own = read(files, keyOf('shared/items.json', 'items', `@${itemId}`, 'priceGold'));
  const shops = SHOPS.flatMap(([file, list]) => ((files[file] as Record<string, ShopLine[]>)[list] ?? [])
    .flatMap((l, i) => (l.itemId === itemId ? [{ key: keyOf(file, list, i, 'price'), price: l.price }] : [])));
  const packs = (files['shared/shop.json'] as { products: { id: string; itemId: string; quantity: number; priceGold: number }[] }).products
    .filter((p) => p.itemId === itemId && p.quantity === 1).map((p) => ({ key: keyOf('shared/shop.json', 'products', `@${p.id}`, 'priceGold'), price: p.priceGold }));
  return [...(own ? [{ key: keyOf('shared/items.json', 'items', `@${itemId}`, 'priceGold'), price: own }] : []), ...shops, ...packs];
}

/** The game keeps one price in several files: places that agree today are one field and stay in step. */
export function linked(files: Files, key: string): string[] {
  const item = /^shared\/items\.json#items\/@([^/]+)\/priceGold$/.exec(key)?.[1] ?? itemOfShop(files, key);
  if (!item) return [key];
  const places = buyPlaces(files, item);
  const mine = places.find((p) => p.key === key);
  return mine ? places.filter((p) => p.price === mine.price).map((p) => p.key) : [key];
}
function itemOfShop(files: Files, key: string): string | null {
  const m = /#(shop)\/(\d+)\/price$/.exec(key);
  return m ? ((files[fileOf(key)] as { shop?: ShopLine[] }).shop?.[Number(m[2])]?.itemId ?? null) : null;
}

/** The files with these numbers in them: only files with a real change are copied, the others stay the same objects. */
export function withNumbers(files: Files, before: Numbers, after: Numbers): Files {
  const out: Record<string, unknown> = { ...files };
  const fresh = new Set<string>();
  const own = (file: string) => {
    if (!fresh.has(file)) {
      fresh.add(file);
      out[file] = structuredClone(files[file]);
    }
  };
  const steps = Object.keys(after).filter((k) => after[k] !== before[k]);
  for (const key of steps.filter((k) => !k.startsWith(XP_STEP))) {
    for (const place of linked(files, key)) {
      own(fileOf(place));
      const h = holderOf(out, place)!;
      h[0][h[1]] = after[key];
    }
  }
  const moved = steps.filter((k) => k.startsWith(XP_STEP));
  if (moved.length) {
    own(XP_FILE);
    const xp = xpOf(out);
    const step = xpOf(files).map((n, i, all) => (i ? n - all[i - 1]! : 0));
    for (const k of moved) step[Number(k.slice(XP_STEP.length)) - 1] = after[k]!;
    let total = 0;
    step.forEach((n, i) => { total += n; xp[i] = total; });
  }
  return out;
}

export const changedKeys = (before: Numbers, after: Numbers): string[] => Object.keys(after).filter((k) => after[k] !== before[k]);

export const isNumbers = (value: unknown): value is Numbers =>
  value !== null && typeof value === 'object' && !Array.isArray(value) && Object.values(value).every((n) => typeof n === 'number' && Number.isFinite(n));

/** A table on the fields the game has now: one gone is left out, a new one is as the game has it. */
export const settle = (published: Numbers, value: Numbers): Numbers => Object.fromEntries(Object.entries(published).map(([k, n]) => [k, value[k] ?? n]));

/**
 * A stored draft on today's numbers. What the draft never touched follows the game, so an edit made on another page is no conflict;
 * only a number changed on both sides keeps its old base and shows as one.
 */
export function rebase(stored: { base: Numbers; value: Numbers }, published: Numbers): { base: Numbers; value: Numbers } {
  const base = settle(published, stored.base);
  const value = settle(published, stored.value);
  for (const k of Object.keys(published)) {
    if (value[k] === base[k]) value[k] = published[k]!;
    if (value[k] === published[k] || value[k] === base[k]) base[k] = published[k]!;
  }
  return { base, value };
}
