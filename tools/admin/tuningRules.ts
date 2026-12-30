// What a table of numbers must respect before it may go into the game: each file's own schema, whole numbers where the game counts things,
// and the balance traps a schema cannot see (buying low and selling high at once, a door nobody can open). The page runs it on every edit
// and the dev API runs the same before writing. Pure.
import { changedKeys, fileOf, keyOf, read, withNumbers, buyPlaces, type Files, type Numbers } from './tuningFields';
import type { Group } from './tuningGroups';
import { labelsOf } from './tuningGroups';

type Schema = { safeParse(v: unknown): { success: true } | { success: false; error: { issues: readonly { path: PropertyKey[]; message: string }[] } } };
export interface Verdict { errors: string[]; warnings: string[] }

/** Items a player could buy and sell back at once for more than they cost, at `factor` × the sell price. */
function loops(files: Files, factor: number): Map<string, [buy: number, sell: number]> {
  const out = new Map<string, [number, number]>();
  for (const i of (files['shared/items.json'] as { items: { id: string; sellGold?: number }[] }).items) {
    const price = Math.min(...buyPlaces(files, i.id).map((p) => p.price));
    if (i.sellGold && Number.isFinite(price) && i.sellGold * factor > price) out.set(i.id, [price, i.sellGold]);
  }
  return out;
}

export function judge(files: Files, groups: readonly Group[], before: Numbers, after: Numbers, schemaOf: (file: string) => Schema | null, nameOf: (id: string) => string): Verdict {
  const labels = labelsOf(groups);
  const errors: string[] = [];
  const warnings: string[] = [];
  const keys = changedKeys(before, after);
  if (!keys.length) return { errors, warnings };
  for (const k of keys) {
    const { text, cell } = labels.get(k)!;
    const v = after[k]!;
    if (!Number.isFinite(v) || v < 0) errors.push(`${text}: phải là số từ 0 trở lên.`);
    else if (!cell.real && !Number.isInteger(v)) errors.push(`${text}: phải là số nguyên.`);
    else if (cell.share && v > 1) errors.push(`${text}: không quá 100%.`);
  }
  if (errors.length) return { errors, warnings };
  const next = withNumbers(files, before, after);
  for (const file of new Set(keys.map(fileOf))) {
    const r = schemaOf(file)?.safeParse(next[file]);
    if (!r) errors.push(`Không có schema cho ${file}.`);
    else if (!r.success) errors.push(...r.error.issues.map((i) => {
      // The row's id instead of its place, so the message names the field the page shows.
      const steps: (string | number)[] = [];
      let at: unknown = next[file];
      for (const s of i.path) {
        const row = (at as Record<PropertyKey, unknown> | undefined)?.[s];
        const id = Array.isArray(at) ? (row as { id?: unknown } | undefined)?.id : undefined;
        steps.push(typeof id === 'string' ? `@${id}` : typeof s === 'symbol' ? '' : s);
        at = row;
      }
      return `${labels.get(keyOf(file, ...steps))?.text ?? file}: game không nhận (${i.message}).`;
    }));
  }
  if (errors.length) return { errors: [...new Set(errors)], warnings };

  const old = loops(files, 1);
  for (const [id, [buy, sell]] of loops(next, 1)) if (!old.has(id)) errors.push(`${nameOf(id)}: mua ${buy}, bán lại ${sell}, người chơi kiếm xu vô hạn.`);
  const market = read(next, 'shared/valuation.json#market/up/factor') ?? 1;
  const oldMarket = loops(files, read(files, 'shared/valuation.json#market/up/factor') ?? 1);
  for (const [id] of loops(next, market)) if (!oldMarket.has(id) && !loops(next, 1).has(id)) warnings.push(`${nameOf(id)}: ngày chợ chuộng (×${market}) bán lại sẽ có lời hơn giá mua.`);
  const top = (next['shared/progression.json'] as { worldLevel: { maxLevel: number } }).worldLevel.maxLevel;
  for (const k of keys) if (/(\/|#)(worldLevel|fromWorldLevel|level|unlockLevel)$/.test(k) && after[k]! > top) errors.push(`${labels.get(k)!.text}: cấp cao nhất là ${top}.`);
  // A place asked for later than the one that follows it.
  type Zone = { id: string; nameVi: string; fromWorldLevel: number; requiresCleared?: string };
  const zones = (next['adventure/zones.json'] as { zones: Zone[] }).zones;
  if (keys.some((k) => k.endsWith('/fromWorldLevel'))) {
    for (const z of zones) {
      const first = zones.find((o) => o.id === z.requiresCleared);
      if (first && first.fromWorldLevel > z.fromWorldLevel) warnings.push(`${z.nameVi} mở ở cấp ${z.fromWorldLevel} nhưng phải xong ${first.nameVi} (cấp ${first.fromWorldLevel}) trước.`);
    }
  }
  if (keys.some((k) => k.includes('/xpStep/') && after[k]! > before[k]!)) warnings.push('Save đang chơi có thể tụt cấp hiển thị vì cần nhiều KN hơn.');
  return { errors, warnings: [...new Set(warnings)] };
}
