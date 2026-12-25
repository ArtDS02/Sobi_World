// A whole trip on the game's own battle rules under a choice of which groups to fight (decision 103). Since decision 091 a party walks
// past any creature that holds no way, so "every group on the map" is not the main road: it grows with how full an area looks.
// `sensible` beats the guardian always and the rest only while the party is fit; `all` beats every group: the same
// walk as `simulateRuns` (logic/battleSim.ts), kept equal to it by tests/unit/tripSim.test.ts. Pure, seeded; imports only src/.
import { AB, COMBAT_CONTEXT, ENEMIES, MAPS, ZONES, type AreaMap, type MapGroup } from '../../src/areas/adventure/logic/config/content';
import { FIT, GEAR, simMember, type SimInput } from '../../src/areas/adventure/logic/battleSim';
import { enemyInits, pickGroup } from '../../src/areas/adventure/logic/encounter';
import { allyInit } from '../../src/areas/adventure/logic/fighters';
import { foeOrder, foeReward, isGuardian, optionalFoe, withClass } from '../../src/areas/adventure/logic/foes';
import type { RunMember } from '../../src/areas/adventure/logic/state';
import { trialProgress } from '../../src/areas/adventure/logic/trialProgress';
import { hashSeed, mulberry32, type Rng } from '../../src/core/rng';
import { act, actionFor, startBattle } from '../../src/systems/combat';

/** Under this share it drinks the spring at once (the same as `simulateRuns`). */
const HURT = 0.55;

export type Policy =
  | { kind: 'all' }
  /** The guardians and the same number of other groups (map id → how many), whichever the area shows. */
  | { kind: 'equal'; others: Readonly<Record<string, number>> }
  | { kind: 'sensible'; fit?: number };

export interface TripInput extends SimInput {
  policy: Policy;
  /** Another set of areas (a copy from before an edit); the game's by default. */
  maps?: Readonly<Record<string, AreaMap>>;
}

export interface TripResult {
  winPercent: number;
  averageRounds: number;
  averageBattles: number;
  /** Experience and coins of the battles won on an average trip (chests left out). */
  averageExp: number;
  averageCoins: number;
}

/** The groups of the main road's walk: no optional hard fight. */
export const roadGroups = (map: AreaMap): MapGroup[] => map.groups.filter((g) => !optionalFoe(g));

const health = (team: readonly RunMember[]) => team.reduce((n, m) => n + m.hp, 0) / team.reduce((n, m) => n + m.stats.hp, 0);

function shuffled<T>(list: readonly T[], rng: Rng): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng.next() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

/** The groups of an area in the order the party meets them, the guardian last. */
function orderOf(map: AreaMap, policy: Policy, rng: Rng): MapGroup[] {
  const groups = roadGroups(map);
  if (policy.kind === 'all') return groups.sort((a, b) => foeOrder(a.kind) - foeOrder(b.kind));
  const others = shuffled(groups.filter((g) => !isGuardian(g)), rng);
  return [...(policy.kind === 'equal' ? others.slice(0, policy.others[map.id] ?? 0) : others), ...groups.filter(isGuardian)];
}

export function simulateTrips(input: TripInput): TripResult {
  const maps = input.maps ?? MAPS;
  const zone = ZONES[input.zoneId]!;
  const { policy } = input;
  const priorBosses = Object.keys(trialProgress(zone.id).cleared).length;
  const sum = { wins: 0, rounds: 0, battles: 0, exp: 0, coins: 0 };
  for (let s = 0; s < input.samples; s += 1) {
    const rng = mulberry32(hashSeed('sim', input.seed, s));
    const walk = mulberry32(hashSeed('walk', input.seed, s));
    const team = input.team.map((m, i) => simMember(m, i, input.level, GEAR[input.gear], input.prep ?? [], AB.sp.bossFirstClear * priorBosses));
    trip: for (const id of zone.maps) {
      let springUsed = false;
      for (const g of orderOf(maps[id]!, policy, walk)) {
        if (!springUsed && (health(team) < HURT || g.kind !== 'normal')) {
          springUsed = true;
          for (const m of team) {
            m.hp = Math.min(m.stats.hp, m.hp + Math.round(m.stats.hp * AB.explore.springPct));
            m.mp = Math.min(m.stats.mp, m.mp + Math.round(m.stats.mp * AB.explore.springPct));
          }
        }
        if (policy.kind === 'sensible' && !isGuardian(g) && health(team) < (policy.fit ?? FIT)) continue;
        const ids = pickGroup(rng, g.pool);
        let end = startBattle(Math.floor(rng.next() * 2 ** 31), [...team.map((m) => allyInit(m)), ...withClass(enemyInits(ids), g)], COMBAT_CONTEXT).state;
        for (let i = 0; i < 600 && !end.outcome; i += 1) {
          const action = actionFor(end, COMBAT_CONTEXT);
          const r = action ? act(end, action, COMBAT_CONTEXT) : null;
          const step = r?.ok ? r : act(end, { kind: 'guard' }, COMBAT_CONTEXT);
          if (!step.ok) break;
          end = step.state;
        }
        sum.battles += 1;
        sum.rounds += end.round;
        for (const m of team) {
          const c = end.combatants.find((x) => x.id === m.key)!;
          m.hp = c.hp;
          m.mp = c.mp;
          m.rage = c.rage;
        }
        if (end.outcome !== 'win') break trip;
        const { reward } = foeReward(g);
        for (const e of ids) {
          sum.exp += ENEMIES[e]!.exp * reward;
          sum.coins += ENEMIES[e]!.coins * reward;
        }
        if (g.kind === 'boss') sum.wins += 1;
      }
    }
  }
  const n = Math.max(1, input.samples);
  const round1 = (v: number) => Math.round(v * 10) / 10;
  return {
    winPercent: round1((sum.wins / n) * 100),
    averageRounds: sum.battles > 0 ? round1(sum.rounds / sum.battles) : 0,
    averageBattles: round1(sum.battles / n),
    averageExp: Math.round(sum.exp / n),
    averageCoins: Math.round(sum.coins / n),
  };
}
