// What the balance bot does in Sobi Adventure (GĐ11): it takes the knight's pig, raises the fighters its kind of player keeps, dresses
// and teaches them (adventureParty.ts), and for as long as it has time and energy goes where a player would (adventurePlan.ts) — a push
// toward the next region, a side area, a quick trip or a training walk — walking it on the game's own rules (adventureTrip.ts), bringing
// the loot home and hatching eggs. Imports only src/.
import { claimStarter } from '../../src/areas/adventure/logic/actions/camp';
import { closeRun, startRun, sweepZone } from '../../src/areas/adventure/logic/actions/run';
import { zoneOpen } from '../../src/areas/adventure/logic/actions/trip';
import { adventureOf, hasAdventure } from '../../src/areas/adventure/logic/save/lens';
import { hatchEgg } from '../../src/areas/farm/logic/actions/hatchEgg';
import { liftFarmAction } from '../../src/areas/farm/logic/world';
import { AREAS } from '../../src/app/areas';
import { WORLD_LEVELS } from '../../src/core/config/progression';
import { techBonus } from '../../src/core/config/tech';
import { levelFromXp, worldXp } from '../../src/core/progression/levels';
import type { ItemId } from '../../src/core/config/ids';
import { buyTechs, declutter, dressParty, kitchen, pickTeam, prepFor, raiseParty, stockPotions, study, takeLoot, teamAverage } from './adventureParty';
import { nextRegion, planTrip, wanted } from './adventurePlan';
import { spendSp, walkTrip } from './adventureTrip';
import { STYLES, TIME_COST, type Style } from './styles';
import type { Bot } from './week';

export interface AdventureStats {
  openAtHour: number | null;
  runs: number;
  wins: number;
  losses: number;
  /** Boss kills by zone id. */
  clears: Record<string, number>;
  /** Hours since the start at which each zone's boss first fell. */
  firstClearAtHour: Record<string, number>;
  eggsHatched: number;
  rationsEaten: number;
  /** Hours since the start at which each technology level was bought ("tech_x:2" → hour). */
  techAtHour: Record<string, number>;
  /** Battles won and lost, boss fights, lost pushes by zone; visits of each side area. */
  battles: Record<string, { won: number; lost: number }>;
  bossTries: Record<string, number>;
  lostIn: Record<string, number>;
  /** Every lost fight: where, against which class of group, the team's average level and size. */
  defeats: { map: string; kind: string; level: number; size: number }[];
  sideTries: Record<string, number>;
  sweeps: number;
  /** Experience (to one fighter): read from books, of which forged or bought; and earned on trips (to each of the team). */
  tomeExp: number;
  forgedExp: number;
  boughtExp: number;
  tripExp: number;
}

export const newAdventureStats = (): AdventureStats => ({ openAtHour: null, runs: 0, wins: 0, losses: 0, clears: {}, firstClearAtHour: {}, eggsHatched: 0, rationsEaten: 0, techAtHour: {}, battles: {}, bossTries: {}, lostIn: {}, defeats: [], sideTries: {}, sweeps: 0, tomeExp: 0, forgedExp: 0, boughtExp: 0, tripExp: 0 });

/** Trips until the energy, the time (`seconds`) or the fighters run out. */
function goOut(b: Bot, style: Style, seconds: number) {
  const until = b.tripSec + seconds;
  for (let round = 0; round < 8 && b.tripSec < until; round += 1) {
    if (adventureOf(b.world).run) return;
    const team = pickTeam(b, techBonus(b.world, 'adventureEnergy'));
    // A young pig is not a fighter yet: it does not keep the others at home.
    const grown = AREAS.roster(b.world).filter((e) => e.purpose === 'ADVENTURE' && e.adult).length;
    if (team.length < Math.min(2, grown) || team.length === 0) return;
    const level = teamAverage(b, team);
    const plan = planTrip(b, style, level);
    if (!plan) return;
    const roster = AREAS.roster(b.world);
    const keys = team.map((e) => e.key);
    const prep = prepFor(b);
    dressParty(b, team);
    b.tripSec += TIME_COST.tripMenus;
    if (plan.kind === 'sweep') {
      if (!b.act('adv sweep', (w, c) => sweepZone(w, { zoneId: plan.zone.id, keys, roster, prep }, c))) return;
      b.adv.sweeps += 1;
      b.tripSec += TIME_COST.sweep;
    } else {
      const mapId = plan.route[0]!;
      if (!b.act('adventure', (w, c) => startRun(w, { zoneId: plan.zone.id, mapId, keys, roster, prep }, c))) return;
      if (plan.kind === 'side') {
        const last = plan.route[plan.route.length - 1]!;
        b.adv.sideTries[last] = (b.adv.sideTries[last] ?? 0) + 1;
      }
      // A training walk leaves the guardians to a team that is up to them.
      walkTrip(b, style, plan.route, plan.subbosses, plan.kind === 'push' || level >= wanted(b, style, plan.zone));
    }
    b.adv.runs += 1;
    b.adv.tripExp += adventureOf(b.world).run?.expGained ?? 0;
    b.adv.rationsEaten += prep.length;
    const run = adventureOf(b.world).run;
    if (run?.result === 'lose') {
      b.adv.losses += 1;
      // Only a lost push teaches to wait for more levels.
      if (plan.kind === 'push') b.adv.lostIn[run.zoneId] = (b.adv.lostIn[run.zoneId] ?? 0) + 1;
    } else if (run && run.result !== 'sweep') b.adv.wins += 1;
    if (run?.bossBeaten) {
      b.adv.clears[run.zoneId] = (b.adv.clears[run.zoneId] ?? 0) + 1;
      b.adv.firstClearAtHour[run.zoneId] ??= (b.now - b.start) / 3_600_000;
    }
    takeLoot(b);
    b.act('adventure', (w, c) => closeRun(w, c));
    spendSp(b);
  }
}

/** One visit to the camp and the trips that follow. `seconds` is the time the player has for them. */
export function adventureRoutine(b: Bot, style: Style = STYLES.average, seconds = Number.POSITIVE_INFINITY) {
  if (!hasAdventure(b.world) && b.forceAdventure && levelFromXp(worldXp(b.world), { xp: WORLD_LEVELS.xp, maxLevel: WORLD_LEVELS.maxLevel }) >= 8) {
    const opened = AREAS.get('sobi_adventure')!.init(b.world, { now: b.now, rng: b.rng, dayOffsetMs: 0 });
    b.world = { ...opened, world: { ...opened.world, unlockedAreas: [...opened.world.unlockedAreas, 'sobi_adventure'] } };
  }
  if (!hasAdventure(b.world)) return;
  b.adv.openAtHour ??= (b.now - b.start) / 3_600_000;
  if (!adventureOf(b.world).starterClaimed) b.act('adventure', (w, c) => claimStarter(w, { give: (x, g, cc) => AREAS.give(x, g, cc) }, c));
  takeLoot(b);
  const forgets = style.forgets > 0 && b.rng.next() < style.forgets;
  raiseParty(b, style.fighters);
  if (!forgets) {
    const target = nextRegion(b);
    buyTechs(b);
    // Books are bought to open a way, so only for a region that is open and waits on the team's level.
    study(b, style, target && zoneOpen(b.world, adventureOf(b.world), target.id) ? wanted(b, style, target) : 0);
    spendSp(b);
    kitchen(b);
    stockPotions(b, style);
  }
  goOut(b, style, seconds);
  // Hatch the eggs while there is room, then keep the bag tidy.
  while (b.bag('item_pig_egg_wild') > 0 && b.act('adventure', liftFarmAction((s, c) => hatchEgg(s, { itemId: 'item_pig_egg_wild' as ItemId }, c)))) b.adv.eggsHatched += 1;
  declutter(b);
  takeLoot(b);
}
