// A week of play by a bot, on the real game logic (GĐ6 step 9): three sessions a day (morning, noon, evening), each doing what
// a casual player does — claim what is waiting, feed and clean, ship grown pigs, buy pigs and pens, and from Sobi World level 3
// run the Garden. The numbers it prints (coins earned, time to each level, when the Garden opens) tell whether the pace is
// too fast or too slow. Deterministic: the same seed gives the same week. Imports only src/.
import { AREAS } from '../../src/app/areas';
import { GOALS } from '../../src/app/goals';
import { SAVE_CODEC } from '../../src/app/saveCodec';
import { farmOf } from '../../src/areas/farm/logic/save/lens';
import type { WorldAction } from '../../src/areas/farm/logic/world';
import { adventureOf, hasAdventure } from '../../src/areas/adventure/logic/save/lens';
import { aquariumOf, hasAquarium } from '../../src/areas/aquarium/logic/save/lens';
import { gardenOf, hasGarden } from '../../src/areas/garden/logic/save/lens';
import { WORLD_LEVELS } from '../../src/core/config/progression';
import { DAY_MS, HOUR_MS } from '../../src/core/clock';
import { FESTIVAL_RULES } from '../../src/core/config/live';
import { liveFestival } from '../../src/core/live/festival';
import { levelFromXp, worldXp } from '../../src/core/progression/levels';
import { mulberry32, type Rng } from '../../src/core/rng';
import type { WorldSave } from '../../src/core/save/world';
import { defaultSettings } from '../../src/core/save/world';
import type { EventBase } from '../../src/core/events';
import { adventureRoutine, newAdventureStats, type AdventureStats } from './adventure';
import { aquariumRoutine } from './aquarium';
import { claimEverything, farmRoutine, gardenRoutine } from './chores';
import { cloudRoutine } from './cloud';
import { liveRoutine, newLiveStats, type LiveStats } from './live';
import { newPlotStats, plotRoutine, type PlotStats } from './tiers';

/** When a day's sessions happen (hour of the local day) — a person who plays morning, noon and evening. */
export const SESSION_HOURS = [8, 13, 20] as const;

export interface DayRow {
  day: number;
  coins: number;
  gems: number;
  level: number;
  xp: number;
  pigs: number;
  slots: number;
  shipped: number;
  orders: number;
  goals: number;
  plots: number;
  /** Fish in the tank, rod casts so far, fish sold out of the tank so far. */
  fish: number;
  casts: number;
  fishSold: number;
  /** Adventure (GĐ11): the best fighter level, runs so far, technology levels bought, ancient cogs and runes in the bag. */
  advLevel: number;
  advRuns: number;
  techs: number;
  cogs: number;
  runes: number;
  /** World Development (level + Codex entries / 10 + buildings Lv3) and the Codex entries found: what opens the Cloud and the Adventure. */
  development: number;
  codex: number;
}

export interface WeekReport {
  days: DayRow[];
  /** Hours since the start at which each world level was reached (index = level). */
  levelAtHour: Record<number, number>;
  gardenOpenAtHour: number | null;
  aquariumOpenAtHour: number | null;
  cloudOpenAtHour: number | null;
  /** Flowers picked and potions brewed by the end (world counters). */
  flowersHarvested: number;
  potionsBrewed: number;
  fishSick: number;
  fishDied: number;
  /** Coins in (+) and out (-) by what the bot was doing. */
  ledger: Record<string, number>;
  /** Hours of play time each Area had (sessions only). */
  achievementsClaimed: number;
  gemsEarned: number;
  adventure: AdventureStats;
  /** The living world (GĐ12): festival tokens and the merchant. */
  live: LiveStats;
  /** Plot upgrade ranks and skins (decision 056). */
  plot: PlotStats;
  /** The bag at the end, and the Adventure loot still waiting for room in it. */
  bag: Record<string, number>;
  pendingLoot: Record<string, number>;
  /** The world as the bot left it, and the clock at that moment (scripts/perf measures catch-up on it). */
  world: WorldSave;
  end: number;
}

export class Bot {
  world: WorldSave;
  now: number;
  readonly rng: Rng;
  readonly start: number;
  ledger: Record<string, number> = {};
  levelAt: Record<number, number> = { 1: 0 };
  gardenAt: number | null = null;
  aquariumAt: number | null = null;
  cloudAt: number | null = null;
  casts = 0;
  fishSold = 0;
  /** Illnesses and deaths of fish, counted from the events. */
  fishSick = 0;
  fishDied = 0;
  shipped = 0;
  orders = 0;
  goals = 0;
  achievements = 0;
  gems = 0;
  adv: AdventureStats = newAdventureStats();
  live: LiveStats = newLiveStats();
  plot: PlotStats = newPlotStats();
  /**
   * Opens the Adventure as soon as Sobi World level 8 is reached, ignoring World Development 20: the bot does not breed or collect
   * the Codex the way a collector does, so it reaches 20 much later than a player who plays that way.
   */
  forceAdventure = false;
  /** Fighters this player wants to keep: the farm leaves a pen free while it has fewer. */
  partyWanted = 3;
  /** Seconds of play the Adventure has taken (the long run adds them to the clock). */
  tripSec = 0;

  constructor(seed: number, start: number) {
    this.rng = mulberry32(seed);
    this.start = start;
    this.now = start;
    this.world = SAVE_CODEC.newWorld({ now: start, rng: this.rng, dayOffsetMs: 0 }, defaultSettings());
  }

  private ctx = (now = this.now) => ({ now, rng: this.rng, dayOffsetMs: 0 });

  /** The world caught up to `to` (a long gap is an offline catch-up), then the world systems' turn. */
  advance(to: number) {
    const before = this.world;
    const gap = to - this.now;
    const r = AREAS.advance(before, to, this.rng, 0, gap > HOUR_MS ? 'offline' : 'online');
    this.world = r.state;
    this.now = to;
    this.settle(before, r.events);
  }

  private settle(before: WorldSave, events: readonly EventBase[]) {
    this.fishSick += events.filter((e) => e.type === 'AQUARIUM_FISH_SICK').length;
    this.fishDied += events.filter((e) => e.type === 'AQUARIUM_FISH_DIED').length;
    const s = GOALS.settle(before, this.world, AREAS.toWorldEvents(events), this.ctx());
    this.world = s.state;
    const tokens = this.world.wallet.eventTokens - before.wallet.eventTokens;
    if (tokens > 0) this.live.tokensEarned += tokens;
    else this.live.tokensSpent -= tokens;
    this.mark();
  }

  private mark() {
    const level = levelFromXp(worldXp(this.world), { xp: WORLD_LEVELS.xp, maxLevel: WORLD_LEVELS.maxLevel });
    for (let l = 2; l <= level; l += 1) this.levelAt[l] ??= (this.now - this.start) / HOUR_MS;
    if (this.gardenAt === null && this.world.world.unlockedAreas.includes('sobi_garden')) this.gardenAt = (this.now - this.start) / HOUR_MS;
    if (this.aquariumAt === null && this.world.world.unlockedAreas.includes('sobi_aquarium')) this.aquariumAt = (this.now - this.start) / HOUR_MS;
    if (this.cloudAt === null && this.world.world.unlockedAreas.includes('sobi_cloud')) this.cloudAt = (this.now - this.start) / HOUR_MS;
  }

  /** Runs an action; its coin change is booked under `label`. False when it was refused. */
  act(label: string, action: WorldAction): boolean {
    const before = this.world;
    const r = action(before, this.ctx());
    if (!r.ok) return false;
    this.world = r.state;
    this.ledger[label] = (this.ledger[label] ?? 0) + (r.state.wallet.coins - before.wallet.coins);
    this.gems += Math.max(0, r.state.wallet.gems - before.wallet.gems);
    for (const e of r.events) if ('bonus' in e && typeof e.bonus === 'number') this.plot.bonusItems += e.bonus;
    this.settle(before, r.events);
    return true;
  }

  farm = () => farmOf(this.world);
  coins = () => this.world.wallet.coins;
  bag = (id: string) => this.world.inventory.items[id] ?? 0;
}

/** One bot, seven days. `start` is a local midnight. */
export function simulateWeek(seed = 7, start = 20_000 * DAY_MS, days = 7, options: { forceAdventure?: boolean; living?: boolean } = {}): WeekReport {
  const b = new Bot(seed, start);
  b.forceAdventure = options.forceAdventure ?? false;
  // `living: false` = the world before GĐ12 (a clear sky, no festival, no merchant): the baseline the report compares with.
  if (options.living === false) b.world = { ...b.world, live: { ...b.world.live, dev: { weather: 'sunny', festival: 'none', merchant: false } } };
  const rows: DayRow[] = [];
  for (let d = 0; d < days; d += 1) {
    for (const hour of SESSION_HOURS) {
      b.advance(start + d * DAY_MS + hour * HOUR_MS);
      claimEverything(b, Math.floor(b.now / DAY_MS));
      liveRoutine(b);
      farmRoutine(b);
      adventureRoutine(b);
      gardenRoutine(b);
      aquariumRoutine(b);
      cloudRoutine(b);
      plotRoutine(b);
      liveRoutine(b);
      claimEverything(b, Math.floor(b.now / DAY_MS));
    }
    const farm = b.farm();
    if (liveFestival(Math.floor((start + d * DAY_MS) / DAY_MS), b.world.live.dev.festival, FESTIVAL_RULES)) b.live.festivalDays += 1;
    rows.push({
      day: d + 1,
      coins: b.coins(),
      gems: b.world.wallet.gems,
      level: levelFromXp(worldXp(b.world), { xp: WORLD_LEVELS.xp, maxLevel: WORLD_LEVELS.maxLevel }),
      xp: worldXp(b.world),
      pigs: farm.pigs.length,
      slots: farm.player.unlockedSlots,
      shipped: b.shipped,
      orders: b.orders,
      goals: b.goals,
      plots: hasGarden(b.world) ? gardenOf(b.world).plots.length : 0,
      fish: hasAquarium(b.world) ? aquariumOf(b.world).fish.length : 0,
      casts: b.casts,
      fishSold: b.fishSold,
      advLevel: hasAdventure(b.world) ? Math.max(1, ...Object.values(adventureOf(b.world).fighters).map((f) => f.level)) : 0,
      advRuns: b.adv.runs,
      techs: Object.entries(b.world.progression.stats).filter(([k]) => k.startsWith('tech.')).reduce((n, [, v]) => n + v, 0),
      cogs: b.bag('item_ancient_cog'),
      runes: b.bag('item_ancient_rune'),
      development: AREAS.worldDevelopment(b.world),
      codex: Object.values(b.world.collection.discovered).reduce((n, ids) => n + ids.length, 0),
    });
  }
  return { days: rows, levelAtHour: b.levelAt, gardenOpenAtHour: b.gardenAt, aquariumOpenAtHour: b.aquariumAt, cloudOpenAtHour: b.cloudAt, flowersHarvested: b.world.progression.stats.flowersHarvested ?? 0, potionsBrewed: b.world.progression.stats.potionsBrewed ?? 0, fishSick: b.fishSick, fishDied: b.fishDied, ledger: b.ledger, achievementsClaimed: b.achievements, gemsEarned: b.gems, adventure: b.adv, live: b.live, plot: b.plot, bag: b.world.inventory.items, pendingLoot: hasAdventure(b.world) ? adventureOf(b.world).pending : {}, world: b.world, end: b.now };
}
