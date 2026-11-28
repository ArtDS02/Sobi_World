import type { SwimStyleId } from '../../src/areas/aquarium/scene/swimStyles';

export type Clip = 'slow' | 'dart' | 'turn';

// Progress, displacement from the start in px, pitch in degrees, optional uniform scale.
type Key = readonly [at: number, x: number, y: number, pitch: number, scale?: number];
type Take = { path: readonly Key[]; turnAt?: number };
type Choreography = Record<Clip, Take>;

const CHOREOGRAPHY: Partial<Record<SwimStyleId, Choreography>> = {
  eel: {
    slow: { path: [[0, 0, 40, 2], [.22, 22, 50, -1], [.4, 56, 44, -7], [.6, 83, 30, 0], [.79, 111, 38, 6], [1, 133, 48, 0]] },
    dart: { path: [[0, 0, 46, 0], [.29, 16, 52, 0], [.44, 32, 42, -12], [.63, 102, 14, -4], [.82, 155, 30, 8], [1, 184, 46, 0]] },
    turn: { turnAt: .56, path: [[0, 0, 40, 3], [.27, 43, 50, 0], [.44, 56, 38, -7], [.56, 58, 32, 0], [.77, 12, 47, -5], [1, -69, 49, 1]] },
  },
  bottom: {
    slow: { path: [[0, 0, 41, 0], [.25, 27, 44, 4], [.48, 34, 48, 6], [.63, 39, 44, -3], [.84, 79, 39, 0], [1, 91, 43, 4]] },
    dart: { path: [[0, 0, 40, 0], [.32, 14, 47, 6], [.48, 27, 42, -9], [.66, 86, 18, -6], [.82, 124, 27, 8], [1, 150, 43, 4]] },
    turn: { turnAt: .59, path: [[0, 0, 38, 0], [.31, 40, 47, 5], [.49, 46, 49, 0], [.59, 45, 46, 0], [.76, 14, 40, 2], [1, -65, 42, -3]] },
  },
  ray: {
    slow: { path: [[0, 0, 10, -9], [.24, 27, -13, -11], [.48, 72, -27, 0], [.76, 115, -18, 9], [1, 150, 8, 14]] },
    dart: { path: [[0, 0, 9, 4], [.27, 30, 15, 0], [.41, 46, 10, -16], [.65, 120, -29, -12], [1, 222, -36, 2]] },
    turn: { turnAt: .55, path: [[0, 0, 12, -8], [.28, 65, -10, -12], [.48, 88, -28, -4], [.55, 90, -31, 0], [.68, 62, -35, 2], [1, -87, -10, -10]] },
  },
  octopus: {
    slow: { path: [[0, 0, 23, 0], [.23, 8, 33, 7, .98], [.35, 18, 29, 13, .96], [.56, 51, -6, 8], [.79, 65, -14, 0], [1, 71, 14, -3]] },
    dart: { path: [[0, 0, 30, 0], [.29, 12, 31, 0], [.43, 16, 39, 12, .96], [.55, 87, -22, 14], [.72, 123, -35, 4], [1, 138, -3, 0]] },
    turn: { path: [[0, 0, 26, 1], [.26, 45, 7, 8], [.44, 59, 17, 0], [.57, 52, 30, -9, .96], [.7, -12, -24, -15], [.83, -78, -33, -4], [1, -91, -5, 0]] },
  },
  turtle: {
    slow: { path: [[0, 0, 5, -2], [.18, 25, -2, -6], [.31, 33, -4, 0], [.47, 63, -12, -5], [.69, 84, -14, 0], [1, 99, -9, 3]] },
    dart: { path: [[0, 0, 10, 0], [.31, 22, 9, -2], [.41, 48, 3, -8], [.5, 59, 4, 0], [.61, 96, -8, -9], [.73, 147, -17, -3], [1, 174, -16, 0]] },
    turn: { turnAt: .6, path: [[0, 0, 0, 0], [.23, 46, -4, -3], [.43, 65, -16, -8], [.6, 65, -24, 0], [.72, 42, -17, -6], [.87, -10, -9, -4], [1, -72, -8, 0]] },
  },
  seahorse: {
    slow: { path: [[0, 0, 13, -2], [.22, 8, -12, -4], [.42, 12, -24, 0], [.65, 18, -19, 2], [.9, 27, 0, 1], [1, 33, 5, 0]] },
    dart: { path: [[0, 0, 20, 0], [.25, 6, 16, 0], [.38, 17, 12, 3], [.56, 36, -25, 5], [.73, 51, -43, 2], [1, 62, -26, 0]] },
    turn: { turnAt: .47, path: [[0, 0, 5, 0], [.31, 21, -21, 3], [.47, 22, -25, 0], [.64, 12, -18, -4], [.85, -28, 4, -2], [1, -56, 6, 0]] },
  },
  dolphin: {
    slow: { path: [[0, 0, 23, -8], [.18, 23, 10, -24], [.38, 59, -30, -18], [.54, 98, -43, 1], [.73, 139, -19, 25], [1, 197, 30, 10]] },
    dart: { path: [[0, 0, -1, 12], [.18, 24, 29, 22], [.34, 55, 43, 0], [.51, 98, 12, -28], [.7, 163, -49, -15], [.85, 212, -46, 15], [1, 252, -9, 25]] },
    turn: { turnAt: .48, path: [[0, 0, 20, -7], [.2, 44, -6, -26], [.38, 78, -49, -15], [.48, 79, -53, 0], [.65, 47, -17, -26], [.82, -32, 37, -9], [1, -107, 20, 14]] },
  },
  jelly: {
    slow: { path: [[0, 0, 23, 0], [.18, 7, 16, -2, .97], [.36, 13, -23, -2, 1.02], [.53, 20, -27, 0], [.78, 30, -10, 2], [1, 42, 15, 1]] },
    dart: { path: [[0, 0, 24, 1], [.28, 10, 27, 0], [.43, 15, 11, -3, .96], [.61, 23, -49, -3, 1.025], [.75, 32, -57, 0], [1, 50, -25, 1]] },
    turn: { path: [[0, 0, 19, -1], [.3, 24, -21, 2], [.48, 27, -22, 0], [.6, 18, -10, -2, .97], [.76, -8, -35, -3, 1.02], [1, -51, -8, -1]] },
  },
  hover: {
    slow: { path: [[0, 0, 0, 0], [.21, 2, -4, -3], [.35, 17, -9, 0], [.66, 20, -7, 0], [.78, 41, -4, 3], [1, 47, -2, 0]] },
    dart: { path: [[0, 0, 0, 0], [.34, 9, 0, 0], [.46, 29, -5, -5], [.63, 86, -13, 0], [.79, 97, -13, 0], [1, 99, -10, 0]] },
    turn: { turnAt: .51, path: [[0, 0, 0, 0], [.25, 22, -3, 0], [.51, 26, 4, 0], [.65, 7, 1, 6], [.81, -26, -4, 0], [1, -49, -4, 0]] },
  },
  puffer: {
    slow: { path: [[0, 0, 7, 2], [.28, 18, 4, 0], [.52, 24, -6, -3, 1.16], [.68, 25, -9, 0, 1.19], [1, 40, -7, 0]] },
    dart: { path: [[0, 0, 0, 0], [.23, 10, -6, 0, 1.14], [.41, 13, -11, 0, 1.16], [.54, 25, -7, -4], [.72, 88, -15, -3], [1, 123, -15, 0]] },
    turn: { turnAt: .58, path: [[0, 0, 3, 0], [.27, 27, 9, 2], [.48, 39, 4, 0, 1.12], [.58, 39, 1, 0, 1.12], [.74, 11, -3, 3], [1, -65, -3, 0]] },
  },
};

export function choreographyFor(profile: SwimStyleId): Choreography | undefined {
  return CHOREOGRAPHY[profile];
}

/** Interpolate through moving keys, braking to zero only where a coordinate reverses or holds. */
export function sampleTake(take: Take, progress: number) {
  const { path, turnAt } = take;
  const at = Math.max(0, Math.min(1, progress));
  const next = Math.max(1, path.findIndex((key) => key[0] >= at));
  const a = path[next - 1]!;
  const b = path[next]!;
  const duration = b[0] - a[0];
  const t = (at - a[0]) / duration;
  const interpolate = (column: 1 | 2 | 3 | 4, fallback = 0) => {
    const av = a[column] ?? fallback;
    const bv = b[column] ?? fallback;
    const slope = (bv - av) / duration;
    const before = path[next - 2];
    const after = path[next + 1];
    const startSlope = before ? tangent(slope, (av - (before[column] ?? fallback)) / (a[0] - before[0])) : 0;
    const endSlope = after ? tangent(slope, ((after[column] ?? fallback) - bv) / (after[0] - b[0])) : 0;
    return av + (bv - av) * t * t * (3 - 2 * t) + duration * t * (1 - t) * (startSlope * (1 - t) - endSlope * t);
  };
  return { x: interpolate(1), y: interpolate(2), angle: interpolate(3), scale: interpolate(4, 1), flip: turnAt !== undefined && at >= turnAt };
}

function tangent(a: number, b: number) {
  return a * b > 0 ? 2 * a * b / (a + b) : 0;
}
