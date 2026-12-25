// npx tsx scripts/measure/adventureXp.ts: what battles give against what the books of chests give (the reward draft, step E).
// Expected values on the game's own content and reward rules, no battle is played. Battle experience lands on every member of the
// team (a knocked-out one gets half, not counted here); a book lands on one fighter, so its team share is a third.
import { AB, ENEMIES, ENGAGEMENT, EVENTS, LEVEL_RULES, LOOT_TABLES, MAPS, TOMES, ZONES, zoneAreas, type MapGroup } from '../../src/areas/adventure/logic/config/content';
import { foeReward, optionalFoe, staysBeaten } from '../../src/areas/adventure/logic/foes';
import { addExp, expToNext } from '../../src/systems/combat/stats';

const TEAM = 3;
const sum = (list: readonly number[]) => list.reduce((n, v) => n + v, 0);

// Average multiplier a variant puts on a normal group (a golden one is counted as caught).
const weight = sum(ENGAGEMENT.affixes.map((a) => a.weight));
const affixMean = (key: 'exp' | 'coins') =>
  1 - ENGAGEMENT.affixChance + (ENGAGEMENT.affixChance * sum(ENGAGEMENT.affixes.map((a) => a.weight * (a[key] ?? a.reward ?? 1)))) / weight;

function groupValue(g: MapGroup, key: 'exp' | 'coins'): number {
  const pool = sum(g.pool.map((p) => p.weight));
  const base = sum(g.pool.map((p) => (p.weight / pool) * sum(p.enemies.map((id) => ENEMIES[id]![key]))));
  return base * foeReward(g).reward;
}
const battle = (g: MapGroup, key: 'exp' | 'coins') => groupValue(g, key) * (g.kind === 'normal' ? affixMean(key) : 1);

const groupsOf = (mapIds: readonly string[]) => mapIds.flatMap((id) => MAPS[id]!.groups);
const bookXp = (items: Record<string, number>) => sum(Object.entries(items).map(([id, n]) => (TOMES[id] ?? 0) * n));
const tableBookXp = (tableId: string) => {
  const t = LOOT_TABLES[tableId]!;
  const total = sum(t.entries.map((e) => e.weight));
  return sum(t.entries.map((e) => t.rolls * (e.weight / total) * ((e.min + e.max) / 2) * (TOMES[e.itemId] ?? 0)));
};

// The "compact" draft: chests per guard [ancient, gold, silver]. Wood chests stay as they are.
const slotOf = (g: MapGroup): readonly [number, number, number] => {
  if (g.kind === 'boss') return [1, 1, 2];
  if (g.kind === 'subboss') return [0, 1, 1];
  if (g.kind === 'special') return g.id.includes('mimic') ? [0, 1, 0] : [1, 0, 0];
  return g.kind === 'elite' ? [0, 0, 1] : [0, 0, 0];
};
const BOOK = { ancient: TOMES.item_adv_exp_medium!, gold: TOMES.item_adv_exp_small!, silver: 0.35 * TOMES.item_adv_exp_small! };

const levelAfter = (xp: number) => addExp(1, 0, xp, LEVEL_RULES);
const lv = (xp: number) => {
  const r = levelAfter(xp);
  return Math.round((r.level + r.exp / expToNext(r.level, LEVEL_RULES)) * 10) / 10;
};

const rows: Record<string, number | string>[] = [];
for (const zone of Object.values(ZONES)) {
  const areas = zoneAreas(zone);
  const all = groupsOf(areas);
  const road = groupsOf(zone.maps).filter((g) => !optionalFoe(g));
  const repeat = all.filter((g) => !staysBeaten(g));
  const events = sum(areas.flatMap((id) => MAPS[id]!.npcs.map((n) => EVENTS[n.event]!.exp)));
  const chests = areas.flatMap((id) => MAPS[id]!.chests);
  const need = [0, 1, 2].map((i) => sum(all.map((g) => slotOf(g)[i]!)));
  rows.push({
    zone: zone.id,
    levels: zone.levels.join('-'),
    fullXp: Math.round(sum(all.map((g) => battle(g, 'exp'))) + events),
    roadXp: Math.round(sum(road.map((g) => battle(g, 'exp')))),
    repeatXp: Math.round(sum(repeat.map((g) => battle(g, 'exp'))) + events),
    sweepXp: Math.round(AB.sweep.share * sum(groupsOf(zone.maps).filter((g) => !staysBeaten(g)).map((g) => groupValue(g, 'exp')))),
    fights: all.length,
    giftBook: sum(all.map((g) => bookXp(g.gift ?? {}))),
    woodBook: Math.round(sum(chests.map((c) => tableBookXp(c.table)))),
    fullCoins: Math.round(sum(all.map((g) => battle(g, 'coins')))),
    repeatCoins: Math.round(sum(repeat.map((g) => battle(g, 'coins')))),
    ancient: need[0]!,
    gold: need[1]!,
    silverNeed: need[2]!,
    oldNonWood: chests.filter((c) => !c.table.startsWith('chest_wood') && c.type !== 'wood').length,
  });
}
console.table(rows);

const total = (key: string) => sum(rows.map((r) => r[key] as number));
// The draft's total (22,185) = 11 ancient, 17 gold and 37 silver: the 8 old chests no guard takes are silver too.
const need = { ancient: total('ancient'), gold: total('gold'), silver: total('silverNeed') };
const chestBook = need.ancient * BOOK.ancient + need.gold * BOOK.gold + 37 * BOOK.silver;
console.log('guard slots', need, `books with 37 silver: ${Math.round(chestBook)}`);

const battleAll = total('fullXp');
const gifts = total('giftBook');
console.log(`\nOne full clear of every zone, per fighter (3 in the team): battles ${battleAll} xp -> level ${lv(battleAll)}`);
console.log(`+ gift books ${gifts} (${Math.round(gifts / TEAM)} each) -> level ${lv(battleAll + gifts / TEAM)}`);
console.log(`+ wood chest books ${total('woodBook')} (${Math.round(total('woodBook') / TEAM)} each) -> level ${lv(battleAll + (gifts + total('woodBook')) / TEAM)}`);
const now = battleAll + (gifts + total('woodBook')) / TEAM;
console.log(`+ draft chest books ${Math.round(chestBook)} (${Math.round(chestBook / TEAM)} each) -> level ${lv(now + chestBook / TEAM)}`);

// The lighter choice: ancient = one small book, gold = 35 % of one, silver none.
const LIGHT = { ancient: TOMES.item_adv_exp_small!, gold: 0.35 * TOMES.item_adv_exp_small!, silver: 0 };
console.log(`light books on the guard slots and 8 old silver: ${Math.round(need.ancient * LIGHT.ancient + need.gold * LIGHT.gold)}`);

console.log('\nRunning level through the zones (one full clear each): today, draft books, light books');
let today = 0;
let draft = 0;
let light = 0;
for (const r of rows) {
  const old = (r.fullXp as number) + ((r.giftBook as number) + (r.woodBook as number)) / TEAM;
  const share = (book: typeof BOOK) => ((r.ancient as number) * book.ancient + (r.gold as number) * book.gold + (r.silverNeed as number) * book.silver) / TEAM;
  today += old;
  draft += old + share(BOOK);
  light += old + share(LIGHT);
  console.log(String(r.zone).padEnd(15), String(r.levels).padEnd(6), ...[today, draft, light].map((x) => String(lv(x)).padStart(7)));
}
