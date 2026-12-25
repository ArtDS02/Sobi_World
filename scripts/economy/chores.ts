// The daily chores of the balance bot (moved out of week.ts): claim what is waiting, run the Farm and run the Garden.
// Imports only src/.
import { GOALS } from '../../src/app/goals';
import { sellItem } from '../../src/areas/farm/logic/actions/sellItem';
import { buyPig } from '../../src/areas/farm/logic/actions/buyPig';
import { buyProduct } from '../../src/areas/farm/logic/actions/buyProduct';
import { buySlot } from '../../src/areas/farm/logic/actions/buySlot';
import { cleanAll } from '../../src/areas/farm/logic/actions/cleanPig';
import { cleanManure } from '../../src/areas/farm/logic/actions/cleanManure';
import { fillTrough } from '../../src/areas/farm/logic/actions/fillTrough';
import { petPig } from '../../src/areas/farm/logic/actions/petPig';
import { sellPig } from '../../src/areas/farm/logic/actions/sellPig';
import { treatPig } from '../../src/areas/farm/logic/actions/treatPig';
import { liftFarmAction } from '../../src/areas/farm/logic/world';
import { buildWorkshop, buyPlots, collectCraft, startCraft, upgradeSprinkler } from '../../src/areas/garden/logic/actions/buildings';
import { fertilizePlots, harvestPlots, plantCrops, waterPlots } from '../../src/areas/garden/logic/actions/plants';
import { hasAdventure } from '../../src/areas/adventure/logic/save/lens';
import { hasAquarium } from '../../src/areas/aquarium/logic/save/lens';
import { gardenOf, hasGarden } from '../../src/areas/garden/logic/save/lens';
import { BREEDS } from '../../src/areas/farm/logic/config/breeds';
import { ITEMS } from '../../src/core/config/items';
import { keepForUpgrades } from './tiers';
import type { Bot } from './week';

/** Coins the bot keeps back so a feed or a cure is never unaffordable. */
const RESERVE = 400;
const FEED_STOCK = 200;

export function claimEverything(b: Bot, day: number) {
  b.act('login', GOALS.claimLogin(day));
  b.world.goals.daily.goals.forEach((g, i) => {
    if (g.reached && !g.claimed && b.act('daily goals', GOALS.claimGoal(i))) b.goals += 1;
  });
  b.act('daily goals', GOALS.claimBonus());
  for (const d of GOALS.rules.achievements) {
    if (b.world.progression.claimed[d.id] === undefined && b.act('achievements', GOALS.claimAchievement(d.id))) b.achievements += 1;
  }
  for (const m of GOALS.rules.codex.milestones) b.act('codex', GOALS.claimMilestone(m.id));
  b.world.goals.board.slots.forEach((o, slot) => {
    if (o && b.act('board orders', GOALS.deliver(slot))) b.orders += 1;
  });
}

export function farmRoutine(b: Bot) {
  const f = () => b.farm();
  // Sick pigs first, then food, the pen, the day's petting.
  for (const p of f().pigs.filter((x) => x.isSick)) {
    if (b.bag('MEDICINE_COMMON') < 1 && b.coins() >= 100 + RESERVE) b.act('medicine', liftFarmAction((s, c) => buyProduct(s, { productId: 'MEDICINE_COMMON', count: 1 }, c)));
    b.act('cures', liftFarmAction((s, c) => treatPig(s, { pigId: p.id }, c)));
  }
  const space = f().trough.capacity - f().trough.food;
  const fromBag = Math.min(b.bag('FOOD_BASIC'), space);
  const buyable = Math.max(0, Math.floor((b.coins() - RESERVE) / ITEMS.FOOD_BASIC.priceGold));
  const units = Math.min(space, fromBag + buyable);
  if (f().pigs.length > 0 && units >= 1) b.act('food', liftFarmAction((s, c) => fillTrough(s, { units }, c)));
  b.act('care', liftFarmAction((s, c) => cleanAll(s, c)));
  b.act('manure', liftFarmAction((s, c) => cleanManure(s, c)));
  for (const p of f().pigs) {
    b.act('care', liftFarmAction((s, c) => petPig(s, { pigId: p.id }, c)));
    b.act('care', liftFarmAction((s, c) => petPig(s, { pigId: p.id }, c)));
  }
  // Ship what is fully grown; combat animals are kept for the Adventure once it is open (adventure-big-update-1 §14).
  const adventure = hasAdventure(b.world);
  for (const p of f().pigs.filter((x) => x.growthProgress >= 100 && x.pregnancy === null && x.purpose !== 'PET' && x.purpose !== 'ADVENTURE' && !(adventure && BREEDS[x.breed]?.fighter))) {
    if (b.act('shipping', liftFarmAction((s, c) => sellPig(s, { pigId: p.id }, c)))) b.shipped += 1;
  }
  // Pens first (they raise how many pigs earn), then pigs to fill them.
  while (b.coins() >= RESERVE + 2000 && b.act('pens', liftFarmAction((s, c) => buySlot(s, {}, c)))) {
    /* as many as it can afford */
  }
  const cheapest = 'PIG_EARTH_PINK';
  // While the Adventure still lacks fighters, one pen stays free for a combat animal.
  const keepFree = adventure && f().pigs.filter((x) => BREEDS[x.breed]?.fighter).length < b.partyWanted ? 1 : 0;
  while (f().pigs.length < f().player.unlockedSlots - keepFree && b.coins() >= RESERVE + (BREEDS[cheapest].buyGold ?? 0)) {
    const gender = f().pigs.length % 2 === 0 ? 'FEMALE' : 'MALE';
    if (!b.act('pigs bought', liftFarmAction((s, c) => buyPig(s, { breed: cheapest, gender }, c)))) break;
  }
  // Crops beyond what the bot keeps for the mill and the orders are sold.
  for (const id of ['item_manure', 'item_grass', 'item_wheat', 'item_corn', 'item_potato', 'item_carrot'] as const) {
    const spare = b.bag(id) - Math.max(30, keepForUpgrades(id));
    if (spare > 0) b.act('items sold', liftFarmAction((s, c) => sellItem(s, { itemId: id, quantity: spare }, c)));
  }
}

export function gardenRoutine(b: Bot) {
  if (!hasGarden(b.world)) return;
  b.act('garden', (w, c) => harvestPlots(w, {}, c));
  for (const building of ['mill', 'composter'] as const) b.act('garden', (w, c) => collectCraft(w, { building }, c));
  // Buildings and growth, in the order a player would want them, whenever the money is there.
  for (const building of ['mill', 'composter'] as const) {
    if (!gardenOf(b.world).built[building] && b.coins() >= RESERVE + 450) b.act('garden building', (w, c) => buildWorkshop(w, { building }, c));
  }
  while (b.coins() >= RESERVE + 1500 && b.act('garden building', (w, c) => buyPlots(w, c))) {
    /* plots */
  }
  if (b.coins() >= RESERVE + 1500) b.act('garden building', (w, c) => upgradeSprinkler(w, c));
  const empty = gardenOf(b.world).plots.flatMap((p, i) => (p.cropId === null ? [i] : []));
  // Half corn, a quarter wheat, the rest carrots (and grass for the composter).
  const split = [Math.ceil(empty.length / 2), Math.ceil(empty.length / 4)];
  const corn = empty.slice(0, split[0]);
  const wheat = empty.slice(split[0], split[0]! + split[1]!);
  const rest = empty.slice(split[0]! + split[1]!);
  if (corn.length > 0) b.act('seeds', (w, c) => plantCrops(w, { cropId: 'crop_corn', plots: corn }, c));
  if (wheat.length > 0) b.act('seeds', (w, c) => plantCrops(w, { cropId: 'crop_wheat', plots: wheat }, c));
  // With the Aquarium open the rest also grows the potatoes its fish feed is made of.
  const restCrop = hasAquarium(b.world) && b.bag('item_potato') < 24 ? 'crop_potato' : b.bag('item_grass') < 3 ? 'crop_grass' : 'crop_carrot';
  if (rest.length > 0) b.act('seeds', (w, c) => plantCrops(w, { cropId: restCrop, plots: rest }, c));
  b.act('garden', (w, c) => waterPlots(w, {}, c));
  const growing = gardenOf(b.world).plots.flatMap((p, i) => (p.cropId !== null && p.ripeAt === null && !p.fertilized ? [i] : []));
  if (growing.length > 0 && b.bag('item_fertilizer') >= growing.length) b.act('garden', (w, c) => fertilizePlots(w, { plots: growing }, c));
  // The workshops: feed from corn and wheat, fertilizer from manure and grass.
  // Feed cannot be sold: a player stops milling it once a good stock is in the bag (the corn and wheat are sold instead).
  const feedBatches = b.bag('FOOD_BASIC') < FEED_STOCK ? Math.min(10, Math.floor(b.bag('item_corn') / 2), b.bag('item_wheat')) : 0;
  if (feedBatches >= 1) b.act('garden', (w, c) => startCraft(w, { building: 'mill', recipeId: 'recipe_pig_feed', batches: feedBatches }, c));
  const fishFeedBatches = hasAquarium(b.world) && b.bag('FOOD_FISH') < 16 ? Math.min(10, Math.floor(b.bag('item_potato') / 2)) : 0;
  if (fishFeedBatches >= 1) b.act('garden', (w, c) => startCraft(w, { building: 'mill', recipeId: 'recipe_fish_feed', batches: fishFeedBatches }, c));
  const compostBatches = Math.min(10, Math.floor(b.bag('item_manure') / 3), b.bag('item_grass'));
  if (compostBatches >= 1) b.act('garden', (w, c) => startCraft(w, { building: 'composter', recipeId: 'recipe_fertilizer', batches: compostBatches }, c));
}
