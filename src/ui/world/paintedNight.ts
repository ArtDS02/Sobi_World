// The night over pictures that carry a sky of their own (pure).
import type { Grade } from './env/envRules';

/** Skins painted as a night already: the hour adds only a little of its own to them. */
export const NIGHT_ART: ReadonlySet<string> = new Set(['starry', 'moonlit']);
/** Skins that paint their own moon or sun keep it alone in the sky. */
export const OWN_MOON: ReadonlySet<string> = new Set([...NIGHT_ART, 'sunset']);

/** How much of the moon shows: none while the sky is still brighter than its disc, all of it once the lamps are fully on. */
export function moonRise(lamps: number): number {
  const k = Math.min(1, Math.max(0, (lamps - 0.75) / 0.2));
  return k * k * (3 - 2 * k);
}

const toward = (a: readonly [number, number, number], k: number, b: readonly [number, number, number]) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k] as const;

/** The light over a picture that is a night itself: hardly darker at night, and without a second moon. */
export function nightArtGrade(grade: Grade): Grade {
  const k = 0.8 * grade.lamps;
  return { ...grade, sky: toward(grade.sky, k, [0.96, 0.97, 1]), ground: toward(grade.ground, k, [0.98, 1, 1.04]), shade: [0, 0, 0], contrast: grade.contrast * 0.4, moon: 0, stars: grade.stars * 0.6 };
}
