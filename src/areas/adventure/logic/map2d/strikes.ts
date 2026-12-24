// When and how the sky of a storm map strikes: at most one bolt in each stretch of time, at its own moment. Pure: a function of the time.
import { rand } from './fxMotion';

/** One stretch of time (ms) and the share of them that hold a bolt: about one every three seconds. */
export const STRIKE_SLOT_MS = 2600;
const STRIKE_SHARE = 0.86;
/** A bolt lives this long (ms). */
export const STRIKE_MS = 520;

export interface Strike {
  /** Counts the stretches: picks the bolt's place and shape. */
  slot: number;
  /** The bolt's light now, 0..1. */
  bolt: number;
  /** The light it throws round it, 0..1: slower to go than the bolt. */
  glow: number;
}

/** The bolt that is in the sky at `time`, or none. */
export function strikeAt(time: number): Strike | null {
  const slot = Math.floor(time / STRIKE_SLOT_MS);
  if (time <= 0 || rand(slot, 71) > STRIKE_SHARE) return null;
  const t = time - slot * STRIKE_SLOT_MS - rand(slot, 72) * (STRIKE_SLOT_MS - STRIKE_MS);
  if (t < 0 || t >= STRIKE_MS) return null;
  // Lit at once, a dip, then the return stroke that dies away: two beats, never a strobe.
  const bolt = t < 40 ? t / 40 : t < 100 ? 1 - ((t - 40) / 60) * 0.7 : t < 140 ? 0.3 + ((t - 100) / 40) * 0.6 : 0.9 * Math.exp(-(t - 140) / 90);
  return { slot, bolt, glow: t < 60 ? t / 60 : Math.exp(-(t - 60) / 150) };
}
