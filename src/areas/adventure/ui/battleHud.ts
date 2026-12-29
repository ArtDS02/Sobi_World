// The battle phase drives the turn bar and nameplates. The dock stays in place while a skill plays.

export type HudPhase = 'idle' | 'turnStart' | 'choosing' | 'aiming' | 'resolving' | 'result';

export interface HudLayout {
  turnbar: 'full' | 'mini';
  plates: 'full' | 'hp-only' | 'hidden';
}

/** What decides the phase. */
export interface HudInput {
  /** A step is playing (its animation is on screen). */
  resolving: boolean;
  /** The battle is over (the result shows). */
  ended: boolean;
  /** A skill is chosen and a target is being aimed. */
  aiming: boolean;
  /** It is our turn to choose / the enemy's turn is coming. */
  turn: 'ally' | 'enemy' | null;
}

/** The phase of the fight: the result, a step playing, aiming, choosing (ours), an enemy turn about to play, or nothing. */
export function hudPhase(i: HudInput): HudPhase {
  if (i.ended) return 'result';
  if (i.resolving) return 'resolving';
  if (i.aiming) return 'aiming';
  if (i.turn === 'ally') return 'choosing';
  if (i.turn === 'enemy') return 'turnStart';
  return 'idle';
}

/** How the HUD looks in each phase (tune here; the CSS reads these names). */
export const HUD_LAYOUT: Readonly<Record<HudPhase, HudLayout>> = {
  idle: { turnbar: 'full', plates: 'full' },
  turnStart: { turnbar: 'full', plates: 'full' },
  choosing: { turnbar: 'full', plates: 'full' },
  aiming: { turnbar: 'full', plates: 'full' },
  resolving: { turnbar: 'mini', plates: 'hp-only' },
  result: { turnbar: 'mini', plates: 'full' },
};

/** How long the HUD takes to move between two layouts (ms). */
export const HUD_MOVE_MS = 220;

/**
 * Whether the HUD is moving: the phase changed less than HUD_MOVE_MS ago (the screen carries the `is-hud-moving` class for that long
 * so the CSS animates), never with reduced motion.
 */
export const hudMoving = (changedAt: number, now: number, reduce: boolean) => !reduce && now - changedAt < HUD_MOVE_MS;

/** Remembers the phase between redraws, so a change is dated once however often the screen is rebuilt. */
export function hudTracker() {
  let phase: HudPhase | null = null;
  let changedAt = -Infinity;
  return (next: HudPhase, now: number): { phase: HudPhase; changedAt: number } => {
    if (phase !== next) {
      phase = next;
      changedAt = now;
    }
    return { phase, changedAt };
  };
}
