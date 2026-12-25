import { LEVEL_RULES, ZONES } from './config/content';

/** Trial and simulation only. Parallel branches are not required first clears. */
export function trialProgress(zoneId: string) {
  const zone = ZONES[zoneId]!;
  const cleared: Record<string, number> = {};
  let prior = zone.requiresCleared;
  while (prior && !cleared[prior]) {
    cleared[prior] = 1;
    prior = ZONES[prior]!.requiresCleared;
  }
  const [low, high] = zone.levels;
  const cap = LEVEL_RULES.maxLevel;
  return { cleared, level: Math.round((Math.min(low, cap) + Math.min(high, cap)) / 2) };
}
