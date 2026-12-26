// Which cloud tiers can be looked at (pure): the owned ones, and the next one (closed) once the last owned tier is full.
import { PLOTS_PER_TIER } from './config/content';

export const viewableTiers = (owned: number, tierCount: number): number =>
  Math.min(tierCount, Math.floor((owned - 1) / PLOTS_PER_TIER) + 1 + (owned % PLOTS_PER_TIER === 0 ? 1 : 0));
