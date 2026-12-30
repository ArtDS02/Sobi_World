// A long run of the bot: one player kind, from a brand new save, a fixed amount of play a day in three sessions, until every Adventure
// region is cleared or the day limit is reached. Records when each area and region opens and is cleared, and every stretch of play in
// which nothing new was reached. Deterministic per seed, kind and hours. Imports only src/.
import { AREAS } from '../../../src/app/areas';
import { guardianOf, zoneOpen, groupKey } from '../../../src/areas/adventure/logic/actions/trip';
import { MAPS, ZONES } from '../../../src/areas/adventure/logic/config/content';
import { adventureOf, hasAdventure } from '../../../src/areas/adventure/logic/save/lens';
import { WORLD_LEVELS } from '../../../src/core/config/progression';
import { DAY_MS, HOUR_MS } from '../../../src/core/clock';
import { levelFromXp, worldXp } from '../../../src/core/progression/levels';
import { hashSeed, mulberry32 } from '../../../src/core/rng';
import { adventureRoutine, type AdventureStats } from '../adventure';
import { fightersOwned, levelOf, teamAverage } from '../adventureParty';
import { nextRegion, orderedZones, wanted } from '../adventurePlan';
import { aquariumRoutine } from '../aquarium';
import { claimEverything, farmRoutine, gardenRoutine } from '../chores';
import { cloudRoutine } from '../cloud';
import { liveRoutine } from '../live';
import { STYLES, TIME_COST, type Style, type StyleId } from '../styles';
import { plotRoutine } from '../tiers';
import { Bot, SESSION_HOURS } from '../week';

/** Length of one round of chores and trips inside a session, seconds. */
const ROUND_SEC = 1200;
/** A stretch of play longer than this with nothing new reached is reported, hours. */
export const STUCK_HOURS = 2;

export interface Mark {
  day: number;
  played: number;
  worldLevel: number;
  team: number;
  coins: number;
}

export interface Stall {
  day: number;
  from: number;
  hours: number;
  /** What held the player back for most of the stretch. */
  why: string;
}

export interface RunResult {
  kind: StyleId;
  seed: number;
  hoursPerDay: number;
  dayLimit: number;
  finished: boolean;
  days: number;
  played: number;
  /** "area:sobi_garden", "open:zone_forest", "guard:map_…", "clear:zone_forest" → when. */
  marks: Record<string, Mark>;
  stalls: Stall[];
  stats: AdventureStats;
  /** Coins in (+) and out (-) by activity; what no action booked (level rewards, offline) is "other". */
  ledger: Record<string, number>;
  worldLevel: number;
  coins: number;
  maxCoins: number;
  gems: number;
  tokens: number;
  bag: Record<string, number>;
  /** Purchases made for good: pen slots, technology levels, plot upgrades. */
  slots: number;
  techs: number;
  tierUpgrades: number;
}

const worldLevelOf = (b: Bot) => levelFromXp(worldXp(b.world), { xp: WORLD_LEVELS.xp, maxLevel: WORLD_LEVELS.maxLevel });

const teamOf = (b: Bot): number => {
  if (!hasAdventure(b.world)) return 0;
  const best = [...fightersOwned(b)].sort((x, y) => levelOf(b, y.key) - levelOf(b, x.key)).slice(0, 3);
  return best.length > 0 ? Math.round(teamAverage(b, best) * 10) / 10 : 0;
};

/** What stands between the player and the next new thing. */
function blocker(b: Bot, style: Style): string {
  const level = worldLevelOf(b);
  if (!hasAdventure(b.world)) {
    const need = AREAS.get('sobi_adventure')!.manifest.unlock;
    const parts = [
      ...(level < (need.worldLevel ?? 0) ? [`world level under ${need.worldLevel}`] : []),
      ...(AREAS.worldDevelopment(b.world) < (need.worldDevelopment ?? 0) ? [`world development under ${need.worldDevelopment}`] : []),
    ];
    return `Adventure closed: ${parts.join(' and ') || 'waiting for the next session'}`;
  }
  const a = adventureOf(b.world);
  const zone = nextRegion(b);
  if (!zone) return 'done';
  if (!zoneOpen(b.world, a, zone.id)) return level < zone.fromWorldLevel ? `${zone.id}: closed, world level under ${zone.fromWorldLevel}` : `${zone.id}: closed, ${zone.requiresCleared} not cleared`;
  if (!fightersOwned(b).some((e) => e.adult)) return `${zone.id}: no grown fighter`;
  if (teamOf(b) < wanted(b, style, zone)) return (b.adv.lostIn[zone.id] ?? 0) > 0 ? `${zone.id}: lost there, training` : `${zone.id}: team under level ${wanted(b, style, zone)}`;
  return (b.adv.lostIn[zone.id] ?? 0) > 0 ? `${zone.id}: losing trips` : `${zone.id}: walking to the boss`;
}

export function playFull(kind: StyleId, seed: number, hoursPerDay: number, dayLimit: number): RunResult {
  const style = STYLES[kind];
  const start = 20_000 * DAY_MS;
  const b = new Bot(seed, start);
  b.partyWanted = style.fighters;
  const habit = mulberry32(hashSeed('habit', seed, kind));
  const marks: Record<string, Mark> = {};
  const stalls: Stall[] = [];
  let played = 0;
  let maxCoins = 0;
  let lastNew = 0;
  let why: Record<string, number> = {};
  let day = 0;

  const stall = (until: number) => {
    const hours = until - lastNew;
    if (hours <= STUCK_HOURS) return;
    const top = Object.entries(why).sort((x, y) => y[1] - x[1])[0]?.[0] ?? 'unknown';
    stalls.push({ day, from: lastNew, hours, why: top });
  };
  const mark = (key: string) => {
    if (marks[key]) return;
    marks[key] = { day, played, worldLevel: worldLevelOf(b), team: teamOf(b), coins: b.coins() };
    // World levels are steady progress of their own; only places and regions end a stall.
    stall(played);
    lastNew = played;
    why = {};
  };
  const observe = () => {
    for (const id of b.world.world.unlockedAreas) if (id !== 'sobi_farm') mark(`area:${id}`);
    if (!hasAdventure(b.world)) return;
    const a = adventureOf(b.world);
    for (const zone of orderedZones()) {
      if (zoneOpen(b.world, a, zone.id)) mark(`open:${zone.id}`);
      for (const id of ZONES[zone.id]!.maps) {
        const g = guardianOf(MAPS[id]!);
        if (g && a.beaten.includes(groupKey(id, g.id))) mark(`guard:${id}`);
      }
      if (a.cleared[zone.id]) mark(`clear:${zone.id}`);
    }
  };

  let finished = false;
  while (!finished && day < dayLimit) {
    day += 1;
    for (const hour of SESSION_HOURS) {
      if (finished || habit.next() < style.skip) continue;
      const session = (hoursPerDay * 3600) / SESSION_HOURS.length;
      const rounds = Math.max(1, Math.round(session / ROUND_SEC));
      const length = session / rounds;
      const opened = Math.max(b.now, start + (day - 1) * DAY_MS + hour * HOUR_MS);
      for (let r = 0; r < rounds && !finished; r += 1) {
        const from = Math.max(b.now, opened + r * length * 1000);
        b.advance(from);
        claimEverything(b, Math.floor(b.now / DAY_MS));
        liveRoutine(b);
        farmRoutine(b);
        const before = b.tripSec;
        const chores = Math.min(TIME_COST.chores, length / 2);
        adventureRoutine(b, style, length - chores);
        const trips = b.tripSec - before;
        gardenRoutine(b);
        aquariumRoutine(b);
        cloudRoutine(b);
        plotRoutine(b);
        liveRoutine(b);
        claimEverything(b, Math.floor(b.now / DAY_MS));
        const spent = Math.max(length, chores + trips);
        if (from + spent * 1000 > b.now) b.advance(from + spent * 1000);
        played += spent / 3600;
        maxCoins = Math.max(maxCoins, b.coins());
        observe();
        const held = blocker(b, style);
        why[held] = (why[held] ?? 0) + 1;
        finished = orderedZones().every((z) => hasAdventure(b.world) && adventureOf(b.world).cleared[z.id]);
      }
    }
  }
  if (!finished) stall(played);
  const booked = Object.values(b.ledger).reduce((n, v) => n + v, 0);
  const startCoins = new Bot(seed, start).coins();
  return {
    kind,
    seed,
    hoursPerDay,
    dayLimit,
    finished,
    days: day,
    played,
    marks,
    stalls,
    stats: b.adv,
    ledger: { ...b.ledger, other: b.coins() - startCoins - booked },
    worldLevel: worldLevelOf(b),
    coins: b.coins(),
    maxCoins,
    gems: b.world.wallet.gems,
    tokens: b.world.wallet.eventTokens,
    bag: b.world.inventory.items,
    slots: b.farm().player.unlockedSlots,
    techs: Object.entries(b.world.progression.stats).filter(([k]) => k.startsWith('tech.')).reduce((n, [, v]) => n + v, 0),
    tierUpgrades: b.plot.upgrades,
  };
}
