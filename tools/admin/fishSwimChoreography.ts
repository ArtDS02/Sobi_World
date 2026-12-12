import type { SwimStyleId } from '../../src/areas/aquarium/scene/swimStyles';

export type Clip = 'slow' | 'dart' | 'turn';

// Progress, displacement from the start in px, pitch in degrees, optional uniform scale.
type Key = readonly [at: number, x: number, y: number, pitch: number, scale?: number];
type Take = { path: readonly Key[]; turnAt?: number; turnWindow?: number };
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
    slow: { path: [[0, 0, 9, 2], [.17, 15, 10, 0], [.34, 46, -7, -7], [.51, 82, -22, -4], [.76, 124, -23, 2], [1, 151, -11, 5]] },
    dart: { path: [[0, 0, 9, 1], [.29, 27, 12, -3], [.46, 79, -10, -7], [.65, 150, -31, -5], [.82, 195, -36, 0], [1, 222, -30, 3]] },
    turn: { turnAt: .55, turnWindow: .10, path: [[0, 0, 10, -4], [.29, 60, -4, -8], [.47, 86, -19, -5], [.55, 89, -25, 0], [.66, 72, -30, 4], [.83, -1, -24, -2], [1, -76, -10, -4]] },
  },
  octopus: {
    slow: { path: [[0, 0, 23, 0], [.18, 5, 26, 2], [.32, 12, 28, -3], [.46, 49, 5, -8], [.64, 73, -4, -3], [.82, 83, 1, 0], [1, 88, 10, 0]] },
    dart: { path: [[0, 0, 28, 0], [.23, 8, 31, 2], [.39, 14, 33, -4], [.52, 80, -13, -10], [.67, 133, -27, -5], [.84, 155, -18, 0], [1, 161, -4, 0]] },
    turn: { path: [[0, 0, 24, 1], [.29, 45, 9, 5], [.43, 54, 11, 1], [.58, 54, 19, 6], [.71, 3, -14, 10], [.86, -60, -25, 4], [1, -83, -12, 0]] },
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
    slow: { path: [[0, 0, 25, 0], [.17, 3, 24, -1], [.32, 10, -6, -2], [.44, 16, -11, 0], [.63, 23, 1, 1], [.79, 32, -21, -1], [1, 42, -5, 0]] },
    dart: { path: [[0, 0, 29, 0], [.32, 8, 29, -1], [.46, 15, 0, -3], [.53, 19, -3, -2], [.68, 32, -51, -3], [.79, 38, -58, -1], [1, 50, -30, 0]] },
    turn: { path: [[0, 0, 22, -1], [.17, 8, 21, 1], [.33, 24, -13, 3], [.45, 28, -16, 1], [.64, 15, -4, -3], [.79, -10, -36, -5], [1, -46, -19, -2]] },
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
  const { path, turnAt, turnWindow } = take;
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
  const flip = turnAt !== undefined && at >= turnAt;
  // Keep a readable edge-on silhouette at the midpoint of a banked turn.
  const width = turnAt !== undefined && turnWindow !== undefined
    ? 0.28 + 0.72 * Math.sin(Math.min(1, Math.abs(at - turnAt) / turnWindow) * Math.PI / 2)
    : 1;
  return { x: interpolate(1), y: interpolate(2), angle: interpolate(3), scale: interpolate(4, 1), width, flip };
}

function tangent(a: number, b: number) {
  return a * b > 0 ? 2 * a * b / (a + b) : 0;
}
