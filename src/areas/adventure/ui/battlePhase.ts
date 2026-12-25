// A boss that changes its drawing with its phase (`creatures.<art>.phases` in battle_fx.json). The battle state already holds the
// new phase while the step that caused it is still playing, so the stage keeps the old drawing until the phase mark of that step,
// then holds the new drawing's transformation pose (its `victory` slot) for a moment. Pure: no DOM, no clock of its own.
import type { StepMark } from './battleMotion';
import { phaseBefore } from './motionProfiles';

/** Where the others of a giant boss's group stand (% of the field): past its far side, so it does not hide them. */
export const ESCORT_SPOTS = [
  { x: 91, y: 77 },
  { x: 90, y: 94 },
  { x: 92, y: 59 },
] as const;

/** How long the transformation pose is held after the mark (ms, normal speed). */
export const TRANSFORM_MS = 900;

export interface PhaseLook {
  art: string;
  /** The transformation pose is on show. */
  transforming: boolean;
}

/** What `unit`, drawn as `art` by the field, looks like `t` ms into a step with these marks. */
export function phaseLook(unit: string, art: string, marks: readonly StepMark[], t: number, speed = 1): PhaseLook {
  let shown = art;
  let transforming = false;
  // Latest first: two phases passed in one step walk the drawing back one at a time.
  const mine = marks.filter((m) => m.kind === 'phase' && m.unit === unit).sort((a, b) => b.at - a.at);
  for (const m of mine) {
    if (t < m.at) {
      shown = phaseBefore(shown);
      continue;
    }
    transforming = shown !== phaseBefore(shown) && t < m.at + TRANSFORM_MS * speed;
    break;
  }
  return { art: shown, transforming };
}
