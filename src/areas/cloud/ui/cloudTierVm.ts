// The tier side of the Cloud's bulk buttons (decision 028): they act on the tier on screen. Pure; unit-tested.
import type { WorldSave } from '../../../core/save/world';
import { t } from '../../../i18n/format';
import { vi } from '../../../i18n/vi';
import { PLOTS_PER_TIER, TIER_COUNT, tierOf } from '../logic/config/content';
import { cloudOf } from '../logic/save/lens';
import { viewableTiers } from '../logic/tiers';

/** The tier the bulk buttons act on: the one on screen, or the highest owned before the scene has drawn. */
export const actingTier = (world: WorldSave, viewed: number): number => (viewed >= 0 ? viewed : tierOf(cloudOf(world).plots.length - 1));

/** Owned plots of `tier`. */
const tierPlots = (world: WorldSave, tier: number): number[] => {
  const first = tier * PLOTS_PER_TIER;
  return cloudOf(world).plots.slice(first, first + PLOTS_PER_TIER).map((_, k) => first + k);
};

/** Plots of `tier` with nothing growing on them. */
export const emptyIn = (world: WorldSave, tier: number): number[] => tierPlots(world, tier).filter((i) => cloudOf(world).plots[i]!.cropId === null);

/** Plots of `tier` whose flower is still growing and has no fertiliser yet. */
export const unfertilizedIn = (world: WorldSave, tier: number): number[] =>
  tierPlots(world, tier).filter((i) => {
    const p = cloudOf(world).plots[i]!;
    return p.cropId !== null && p.ripeAt === null && !p.fertilized;
  });

/** The name pill at the top centre: the tier's own name, and whether there is one below or above it to look at. */
export function tierPillVm(world: WorldSave, tier: number): { title: string; down: boolean; up: boolean; locked: boolean } {
  const owned = cloudOf(world).plots.length;
  const name = vi.cloud.tierNames[tier] ?? '';
  return { title: tier === 0 ? name : t(vi.cloud.tierTitle, { n: tier + 1, name }), down: tier > 0, up: tier < viewableTiers(owned, TIER_COUNT) - 1, locked: tier * PLOTS_PER_TIER >= owned };
}
