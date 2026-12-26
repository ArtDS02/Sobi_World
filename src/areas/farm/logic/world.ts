// The farm's rules on the world save: its catch-up (the Area's `simulate` hook) and any farm action
// lifted from the farm's working state (FarmGame) to the world (save/lens.ts).
import { HEALTH } from '../../../core/config/health';
import type { WorldSave } from '../../../core/save/world';
import type { ActionContext, ActionResultOf } from '../../../core/types';
import type { Rng } from '../../../core/rng';
import type { SimMode } from '../../../core/simulation/simulate';
import { weatherNow } from '../../../systems/weather/live';
import { advanceWorld } from './advanceWorld';
import { farmArea, farmOf, withFarm } from './save/lens';
import type { ActionResult, FarmGame } from './types';

/** A farm action bound to its arguments, e.g. `(s, c) => buyPig(s, args, c)`. */
export type FarmAction = (state: FarmGame, ctx: ActionContext) => ActionResult;
export type WorldAction = (state: WorldSave, ctx: ActionContext) => ActionResultOf<WorldSave>;

export function liftFarmAction(action: FarmAction): WorldAction {
  return (world, ctx) => {
    const result = action(farmOf(world), { ...ctx, weather: weatherNow(world, ctx.now, ctx.dayOffsetMs ?? 0) });
    return result.ok ? { ...result, state: withFarm(world, result.state) } : result;
  };
}

export function advanceFarmWorld(world: WorldSave, now: number, rng: Rng, dayOffsetMs: number, mode: SimMode = 'online') {
  const result = advanceWorld(farmOf(world), now, rng, dayOffsetMs, mode);
  return { state: withFarm(world, result.state), events: result.events };
}

/** The trough is resolved on every farm tick: its stamp is when the farm last ran. */
export const farmSimulatedAt = (world: WorldSave): number => farmArea(world).trough.lastResolvedAt;

/**
 * Moves the farm's clocks to `to` without simulating (the part of an absence past the offline cap). An illness goes by the real
 * clock, so the skipped time counts for it: the grace period starts at `to`, or a sick pig would be dead at the first tick (decision 004).
 */
export function rebaseFarm(world: WorldSave, to: number): WorldSave {
  const farm = farmOf(world);
  return withFarm(world, {
    ...farm,
    graceUntil: Math.max(farm.graceUntil ?? 0, to + HEALTH.deathGraceMs),
    pigs: farm.pigs.map((p) => (p.lastTickedAt >= to ? p : { ...p, lastTickedAt: to })),
    trough: { ...farm.trough, lastResolvedAt: Math.max(farm.trough.lastResolvedAt, to) },
  });
}
