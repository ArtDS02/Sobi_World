// What the bot does at the Adventure's camp: it keeps as many combat animals as its kind of player wants, picks the three that go
// out, dresses them, spends SP, scrolls and experience books, buys technologies and potions, cooks rations, uses the Forge and sells
// what it will not use. Every change goes through the game's own actions. Imports only src/.
import { AREAS } from '../../src/app/areas';
import { collectLoot, equipItem } from '../../src/areas/adventure/logic/actions/camp';
import { useScroll } from '../../src/areas/adventure/logic/actions/growth';
import { buyWorkshopItem, forge, useTome } from '../../src/areas/adventure/logic/actions/run';
import { EQUIPMENT_DEFS, PREP_ITEMS, SKILL_SCROLL, TOMES, WORKSHOP, identityOf } from '../../src/areas/adventure/logic/config/content';
import { classOf, energyOf, newFighter, whyNotReady } from '../../src/areas/adventure/logic/fighters';
import { adventureOf } from '../../src/areas/adventure/logic/save/lens';
import { buyPig } from '../../src/areas/farm/logic/actions/buyPig';
import { sellItem } from '../../src/areas/farm/logic/actions/sellItem';
import { setPurpose } from '../../src/areas/farm/logic/actions/setPurpose';
import { BREEDS, BREED_IDS } from '../../src/areas/farm/logic/config/breeds';
import { liftFarmAction } from '../../src/areas/farm/logic/world';
import { collectCraft, startCraft } from '../../src/areas/garden/logic/actions/buildings';
import { gardenOf, hasGarden } from '../../src/areas/garden/logic/save/lens';
import type { RosterEntry } from '../../src/core/area-registry/registry';
import type { ItemId } from '../../src/core/config/ids';
import { ITEMS } from '../../src/core/config/items';
import { TECH_LIST } from '../../src/core/config/tech';
import { buyTech, techLevel } from '../../src/core/tech/tech';
import { EQUIPMENT_SLOTS } from '../../src/systems/equipment';
import type { Style } from './styles';
import type { Bot } from './week';

const RESERVE = 400;
/** The order the bot buys technologies in (a player first wants the kitchen, then rest, then the workshop). */
const TECH_ORDER: readonly [string, number][] = [
  ['tech_kitchen', 1], ['tech_camp', 1], ['tech_workshop', 1], ['tech_batch', 1],
  ['tech_kitchen', 2], ['tech_camp', 2], ['tech_workshop', 2], ['tech_kitchen', 3], ['tech_batch', 2], ['tech_camp', 3], ['tech_workshop', 3], ['tech_batch', 3],
];
const POTION = 'item_potion_healing';

export const fightersOwned = (b: Bot) => AREAS.roster(b.world).filter((e) => e.purpose === 'ADVENTURE' && identityOf(e));
export const levelOf = (b: Bot, key: string) => adventureOf(b.world).fighters[key]?.level ?? 1;

export function raiseParty(b: Bot, want: number) {
  let need = want - b.farm().pigs.filter((p) => p.purpose === 'ADVENTURE').length;
  // Only combat animals fight (adventure-big-update-1 §14): the bot raises the ones it has, and buys the cheapest one it can.
  for (const p of b.farm().pigs) {
    if (need <= 0) break;
    if (p.purpose === 'ADVENTURE' || p.pregnancy !== null || p.growthProgress < 50 || !BREEDS[p.breed]?.fighter) continue;
    if (b.act('adventure', liftFarmAction((s, c) => setPurpose(s, { pigId: p.id, purpose: 'ADVENTURE' }, c)))) need -= 1;
  }
  const waiting = b.farm().pigs.filter((p) => p.purpose !== 'ADVENTURE' && BREEDS[p.breed]?.fighter).length;
  if (need > 0 && waiting === 0) {
    // A mixed team fares better: the cheapest breed it does not have yet first.
    const owned = new Set(b.farm().pigs.map((p) => p.breed));
    const buyable = BREED_IDS.filter((id) => BREEDS[id].fighter && BREEDS[id].buyGold !== null && BREEDS[id].enabled).sort((x, y) => Number(owned.has(x)) - Number(owned.has(y)) || BREEDS[x].buyGold! - BREEDS[y].buyGold!);
    for (const breed of buyable) {
      if (b.coins() < RESERVE + BREEDS[breed].buyGold!) continue;
      if (b.act('pigs bought', liftFarmAction((s, c) => buyPig(s, { breed, gender: 'MALE' }, c)))) break;
    }
  }
}

/** The three fit fighters a player would send: the highest levels, with a tank and a healer when it has them. */
export function pickTeam(b: Bot, boost: number): RosterEntry[] {
  const a = adventureOf(b.world);
  const fit = fightersOwned(b).filter((e) => whyNotReady(e, a.fighters[e.key], b.now, boost) === null);
  const role = (e: RosterEntry) => classOf(a.fighters[e.key] ?? newFighter(b.now), identityOf(e)!);
  const chosen: RosterEntry[] = [];
  while (chosen.length < 3) {
    const has = new Set(chosen.map(role));
    const score = (e: RosterEntry) => levelOf(b, e.key) + (!has.has(role(e)) && (role(e) === 'tanker' || role(e) === 'support') ? 4 : 0) + energyOf(a.fighters[e.key] ?? newFighter(b.now), b.now, boost) / 100;
    const next = fit.filter((e) => !chosen.includes(e)).sort((x, y) => score(y) - score(x))[0];
    if (!next) break;
    chosen.push(next);
  }
  return chosen;
}

export const teamAverage = (b: Bot, team: readonly { key: string }[]) => team.reduce((n, e) => n + levelOf(b, e.key), 0) / Math.max(1, team.length);

/** How much a piece is worth to a class: the stats it uses count, a point of HP or MP much less than a point of attack. */
function worth(item: string, classId: string): number {
  const d = EQUIPMENT_DEFS[item];
  if (!d) return -1;
  const caster = classId === 'mage' || classId === 'support';
  return Object.entries(d.stats).reduce((n, [k, v]) => n + (v ?? 0) * (k === 'hp' || k === 'mp' ? 0.2 : k === (caster ? 'atk' : 'matk') ? 0.2 : 1), 0);
}

export function dressParty(b: Bot, team: readonly RosterEntry[]) {
  for (const e of [...team].sort((x, y) => levelOf(b, y.key) - levelOf(b, x.key))) {
    const identity = identityOf(e)!;
    for (const slot of EQUIPMENT_SLOTS) {
      const f = adventureOf(b.world).fighters[e.key] ?? newFighter(b.now);
      const classId = classOf(f, identity);
      const worn = f.loadout[slot];
      const best = Object.keys(b.world.inventory.items)
        .filter((id) => b.bag(id) > 0 && EQUIPMENT_DEFS[id]?.slot === slot && (EQUIPMENT_DEFS[id]!.levelReq ?? 1) <= f.level && worth(id, classId) > (worn ? worth(worn, classId) : 0))
        .sort((x, y) => worth(y, classId) - worth(x, classId))[0];
      if (best) b.act('adventure', (w, c) => equipItem(w, { key: e.key, itemId: best }, c));
    }
  }
}

export function buyTechs(b: Bot) {
  for (const [id, level] of TECH_ORDER) {
    if (techLevel(b.world, id) >= level) continue;
    if (b.coins() < RESERVE) return;
    const def = TECH_LIST.find((t) => t.id === id)!;
    const next = def.levels[level - 1];
    if (!next || techLevel(b.world, id) !== level - 1) continue;
    if (b.coins() < RESERVE + next.coins) return; // save up for the next one in order
    if (b.act('technology', (w, c) => buyTech(w, { techId: id }, c, TECH_LIST))) b.adv.techAtHour[`${id}:${level}`] = (b.now - b.start) / 3_600_000;
    else return; // missing materials: wait for the next loot
  }
}

/** Rations: made at the mill whenever the field kitchen is bought and the stock runs low. */
export function kitchen(b: Bot) {
  if (!hasGarden(b.world) || !gardenOf(b.world).built.mill || techLevel(b.world, 'tech_kitchen') < 1) return;
  b.act('garden', (w, c) => collectCraft(w, { building: 'mill' }, c));
  const recipes: [string, string][] = [['item_ration_hearty', 'recipe_ration_hearty'], ['item_ration_spicy', 'recipe_ration_spicy'], ['item_ration_swift', 'recipe_ration_swift']];
  for (const [item, recipeId] of recipes) {
    if (b.bag(item) >= 4 || gardenOf(b.world).jobs.mill) continue;
    for (const n of [4, 3, 2, 1]) if (b.act('garden', (w, c) => startCraft(w, { building: 'mill', recipeId, batches: n }, c))) break;
  }
}

export function prepFor(b: Bot): string[] {
  const slots = TECH_LIST.find((t) => t.effect === 'prepSlots')!.levels[techLevel(b.world, 'tech_kitchen') - 1]?.value ?? 0;
  return Object.keys(PREP_ITEMS).filter((id) => b.bag(id) > 0).slice(0, slots);
}

/** Books from the Forge and the bag, Skill Scrolls, and (when the team is short of `need` and coins pile up) books from the shop. */
export function study(b: Bot, style: Style, need: number) {
  const roster = AREAS.roster(b.world);
  const team = () => [...fightersOwned(b)].sort((x, y) => levelOf(b, y.key) - levelOf(b, x.key)).slice(0, 3);
  if (team().length === 0) return;
  for (const r of style.forges ? WORKSHOP.recipes : []) {
    const exp = Object.entries(r.outputs).reduce((n, [id, q]) => n + (TOMES[id] ?? 0) * (q ?? 0), 0);
    while (b.act('adv forge', (w, c) => forge(w, { recipeId: r.id, times: 1 }, c))) b.adv.forgedExp += exp;
  }
  const lowest = () => [...team()].sort((x, y) => levelOf(b, x.key) - levelOf(b, y.key))[0]!;
  const read = (itemId: string, count: number) => {
    if (!b.act('adventure', (w, c) => useTome(w, { key: lowest().key, itemId, count, roster }, c))) return false;
    b.adv.tomeExp += TOMES[itemId]! * count;
    return true;
  };
  for (const itemId of Object.keys(TOMES)) while (b.bag(itemId) > 0 && read(itemId, 1)) {
    /* one at a time, to the lowest of the three */
  }
  while (b.bag(SKILL_SCROLL) > 0 && b.act('adventure', (w, c) => useScroll(w, { key: team()[0]!.key, roster }, c))) {
    /* every scroll */
  }
  const book = WORKSHOP.shop.find((l) => l.itemId === 'item_adv_exp_medium');
  if (style.tomeCushion === null || !book) return;
  for (let i = 0; i < 40 && teamAverage(b, team()) < need && b.coins() >= style.tomeCushion + book.price; i += 1) {
    if (!b.act('adv books', (w, c) => buyWorkshopItem(w, { itemId: book.itemId, count: 1 }, c)) || !read(book.itemId, 1)) break;
    b.adv.boughtExp += TOMES[book.itemId]!;
  }
}

/** A player who drinks potions keeps a few healing ones when the coins are there. */
export function stockPotions(b: Bot, style: Style) {
  const line = WORKSHOP.shop.find((l) => l.itemId === POTION);
  if (!style.potions || !line) return;
  const short = 4 - b.bag(POTION);
  if (short > 0 && b.coins() >= 3000 + line.price * short) b.act('adv shop', (w, c) => buyWorkshopItem(w, { itemId: POTION, count: short }, c));
}

/** What a tidy player keeps of each item; the rest of what can be sold is sold. */
const KEEP: Record<string, number> = { item_ancient_cog: 40, item_ancient_rune: 12, item_mountain_ore: 40, item_forest_herb: 40, item_beast_fang: 40, item_pure_water: 12, item_flower_rainbow_rose: 12, item_potion_battle: 3, item_potion_healing: 4, item_potion_mood: 3 };

export function declutter(b: Bot) {
  const lowest = Math.min(30, ...fightersOwned(b).map((e) => levelOf(b, e.key)));
  for (const [id, item] of Object.entries(ITEMS)) {
    if (item.sellGold === undefined || b.bag(id) <= 0 || id === 'item_pig_egg_wild' || PREP_ITEMS[id] || TOMES[id]) continue;
    // A piece a fighter cannot wear yet waits for it (one of each).
    const later = (EQUIPMENT_DEFS[id]?.levelReq ?? 0) > lowest;
    const keep = item.category === 'EQUIPMENT' ? (later ? 1 : 0) : item.category === 'FISH' || item.category === 'SEED' ? 2 : (KEEP[id] ?? (item.category === 'MATERIAL' ? 30 : 60));
    const quantity = b.bag(id) - keep;
    if (quantity > 0) b.act(`sold ${id.replace('item_', '')}`, liftFarmAction((s, c) => sellItem(s, { itemId: id as ItemId, quantity }, c)));
  }
}

export function takeLoot(b: Bot) {
  b.act('adventure', (w, c) => collectLoot(w, c));
}
