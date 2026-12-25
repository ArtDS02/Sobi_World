// What a fall shows on top of the stream's own motion (design map-2d U6b): a sheet of bright threads running down with dark gaps
// between them, and white foam with a thin spray where the fall slows into the stream. Pure. Both hang on the pace the flow
// vector carries (waterMotion.paceOf): the stream's pace is 1 and has neither, so the approved stream does not change. The foam
// needs no data of its own: it lies where the pace is between the stream's and the fall's, which is the fall's foot.
// The view runs the same steps in GLSL, built from these numbers (scene/map2d/waterFallGlsl.ts).
import { cycle, loopPhase, noise, SPEED_MAX } from './waterMotion';

/** Pace from..to over which the fall comes in (0 at the stream's own pace, with room for the 8 bits a tint has). */
export const FALL_PACE = { from: 1.12, to: 1.7 } as const;
export const FALL_RGB = [0.72, 0.84, 0.92] as const;

/** A sheet of threads: cycles per loop, px per cycle, noise cell (px), reach along the flow (cells), fade from..to, strength. */
export interface FallSheet { cycles: number; travelPx: number; scale: number; stretch: number; from: number; to: number; glint: number; seed: number }
export const FALL_SHEETS: readonly FallSheet[] = [
  { cycles: 8, travelPx: 108, scale: 6.5, stretch: 4, from: 0.48, to: 0.64, glint: 0.62, seed: 61.7 },
  { cycles: 10, travelPx: 86, scale: 3.8, stretch: 5, from: 0.52, to: 0.66, glint: 0.34, seed: 83.1 },
];
/** Samples along a thread (odd, closer than one noise cell: fewer leave beads), and the turn (rad) of the noise lattice against
 * the picture (a thread running straight down a lattice column would keep that column's width and show the grid). */
export const THREAD_TAPS = 15;
export const THREAD_TURN = 0.52;
/** Every cycle reads another piece of the noise (an offset per cycle number), so the fall does not repeat each second. */
export const CYCLE_SHIFT = [37.3, 19.1] as const;
/** The sheets and the foam ease in over this many px from the water's sides (read across the flow at each distance). */
export const SIDE_PX = [4, 9, 14] as const;
/** The most the sheets cover at one pixel, and how much the gaps between the threads darken. */
export const FALL_MAX = 0.66;
export const FALL_DARK = 0.2;
/** Scale (px) of the noise that shifts a sheet's and the foam's cycle per place. */
export const FALL_PHASE_SCALE = 130;

/** Foam: drifting billows of two noise scales, pushed down the flow; `spray`: the even white haze under them. */
export const FOAM = { cycles: 8, travelPx: 46, scale: 15, fine: 5.5, fineShare: 0.42, from: 0.36, to: 0.72, strength: 0.82, spray: 0.14, max: 0.8, seed: 17.9 } as const;
export const FOAM_RGB = [0.8, 0.88, 0.93] as const;

const smooth = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** How much of a fall a pace is: 0 the stream .. 1 the fall. */
export const fallShare = (pace: number): number => smooth(FALL_PACE.from, FALL_PACE.to, pace);

/** How foamy a pace is: 0 in the stream and in the full fall, 1 half way between (the fall's foot). */
export const foamShare = (pace: number): number => {
  const k = Math.min(1, Math.max(0, (pace - FALL_PACE.from) / (SPEED_MAX - FALL_PACE.from)));
  return 4 * k * (1 - k);
};

/** Which cycle of the loop runs (0..cycles - 1): the same at the loop's end as at its start. */
export const cycleNumber = (timeMs: number, cycles: number, shift: number): number => Math.floor(loopPhase(timeMs) * cycles + shift) % cycles;

/** Noise averaged along the flow over THREAD_TAPS close samples, on a lattice turned by THREAD_TURN: an unbroken thread. */
export function thread(x: number, y: number, dx: number, dy: number, stretch: number): number {
  const [c, s] = [Math.cos(THREAD_TURN), Math.sin(THREAD_TURN)];
  const half = (THREAD_TAPS - 1) / 2;
  let sum = 0;
  for (let k = -half; k <= half; k += 1) {
    const [px, py] = [x + (dx * stretch * k) / half, y + (dy * stretch * k) / half];
    sum += noise(px * c - py * s, px * s + py * c);
  }
  return sum / THREAD_TAPS;
}

/** The sheets at a point (0..FALL_MAX before the fall's share). */
export function sheetAt(x: number, y: number, fx: number, fy: number, timeMs: number): number {
  let lit = 0;
  for (const s of FALL_SHEETS) {
    const { a, b, wa } = cycle(loopPhase(timeMs), s.cycles, noise(x / FALL_PHASE_SCALE + s.seed, y / FALL_PHASE_SCALE - s.seed));
    const shift = noise(x / FALL_PHASE_SCALE + s.seed, y / FALL_PHASE_SCALE - s.seed);
    const at = (p: number, half: number) => {
      const n = cycleNumber(timeMs, s.cycles, shift + half);
      return smooth(s.from, s.to, thread((x - fx * s.travelPx * (p - 0.5)) / s.scale + s.seed + n * CYCLE_SHIFT[0], (y - fy * s.travelPx * (p - 0.5)) / s.scale + n * CYCLE_SHIFT[1], fx, fy, s.stretch));
    };
    lit += s.glint * (at(a, 0) * wa + at(b, 0.5) * (1 - wa));
  }
  return Math.min(FALL_MAX, lit);
}

/** The foam's billows at a point (0..1 before the foam's share). */
export function foamAt(x: number, y: number, fx: number, fy: number, timeMs: number): number {
  const { a, b, wa } = cycle(loopPhase(timeMs), FOAM.cycles, noise(x / FALL_PHASE_SCALE + FOAM.seed, y / FALL_PHASE_SCALE - FOAM.seed));
  const at = (p: number, seed: number) => {
    const [qx, qy] = [x - fx * FOAM.travelPx * (p - 0.5) + seed, y - fy * FOAM.travelPx * (p - 0.5) - seed];
    return smooth(FOAM.from, FOAM.to, noise(qx / FOAM.scale, qy / FOAM.scale) * (1 - FOAM.fineShare) + noise(qx / FOAM.fine, qy / FOAM.fine) * FOAM.fineShare);
  };
  // The two copies read different billows, so the foam boils as it drifts.
  return at(a, 0) * wa + at(b, FOAM.seed * 7) * (1 - wa);
}
