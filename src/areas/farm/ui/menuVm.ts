// What the Menu popup shows on its buttons beyond their names: today's weather and festival as pictures, and a badge where something
// waits for the player (an order ready to hand over, a reward to take, the visiting merchant). Pure.
import { claimableMilestones, codexCounts } from '../../../core/collection/codex';
import { FESTIVAL_RULES, MERCHANT_RULES } from '../../../core/config/live';
import type { Goals } from '../../../core/goals/api';
import { liveFestival } from '../../../core/live/festival';
import type { WorldSave } from '../../../core/save/world';
import { DAY_MS } from '../../../core/clock';
import type { PanelId } from '../../../ui/components/popup';
import { boardVm, goalsDot } from '../../../ui/goals/goalsVm';
import { festivalVm, merchantVm, weatherVm } from '../../../ui/live/liveVm';
import { readyOrderCount } from '../logic/actions/fulfillOrder';
import type { FarmGame } from '../logic/types';

export interface MenuVm {
  /** Pictures that follow the day; the others are the panel's own. */
  art: Partial<Record<PanelId, string>>;
  /** What waits: a count, or 0 for a plain "!" (something is there, no number to give). */
  badges: Partial<Record<PanelId, number>>;
}

export function menuVm(farm: FarmGame, world: WorldSave, goals: Goals, now: number, dayOffsetMs: number): MenuVm {
  const day = Math.floor((now + dayOffsetMs) / DAY_MS);
  const festival = liveFestival(day, world.live.dev.festival, FESTIVAL_RULES);
  const merchant = merchantVm(world, now, dayOffsetMs, (i) => goals.deliverMerchant(i));
  const ready = merchant.offers.filter((o) => o.deliver.reason === null).length;
  const orders = boardVm(world, goals, now).cards.filter((c) => c.deliver.reason === null).length + readyOrderCount(farm, now);
  const rewards = goalsDot(world, goals, day);
  const codex = claimableMilestones(goals.rules.codex, codexCounts(world.collection.discovered).total, world.collection.claimed).length;
  const gift = festivalVm(world, now, dayOffsetMs).active?.gift.reason === null;
  return {
    art: { weather: weatherVm(world, now, dayOffsetMs).today.art, merchant: MERCHANT_RULES.artId, ...(festival ? { festival: festival.artId } : {}) },
    badges: {
      ...(orders ? { orders } : {}),
      ...(rewards ? { achievements: rewards } : {}),
      ...(codex ? { collection: codex } : {}),
      ...(gift ? { festival: 0 } : {}),
      ...(merchant.present && (ready || merchant.offers.some((o) => !o.done)) ? { merchant: ready } : {}),
    },
  };
}
