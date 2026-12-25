// What a beaten monster's cleansing shows (decision 104 §1): violet streaks dissolving, a soft light, a slow fade. The player's
// effects setting decides how much of it (reduced motion plays none, ANIM-111: battlePlan.ts). Pure.
export type EffectsLevel = 'off' | 'light' | 'full';

/** Length at normal battle speed (ms); the step's speed (x2) scales it. */
export const PURIFY_MS = 1000;

export interface PurifyPlan {
  /** Violet streaks leaving the body, and the specks breaking off them. */
  streaks: number;
  motes: number;
  /** Peak alpha of the soft light. */
  glow: number;
}

/** Null when nothing is drawn (effects off). `boss` adds a few more streaks. */
export function purifyPlan(effects: EffectsLevel, boss = false): PurifyPlan | null {
  if (effects === 'off') return null;
  const more = boss ? 4 : 0;
  return effects === 'full' ? { streaks: 11 + more, motes: 14 + more, glow: 0.5 } : { streaks: 6 + more, motes: 0, glow: 0.4 };
}

/** The light's alpha share over the effect's life (0..1): a quick soft rise, a long fade. */
export function glowCurve(t: number): number {
  const k = Math.min(1, Math.max(0, t));
  return k < 0.3 ? Math.sin((k / 0.3) * (Math.PI / 2)) : Math.cos(((k - 0.3) / 0.7) * (Math.PI / 2)) ** 1.5;
}
