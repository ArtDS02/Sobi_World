import type { Joint } from './fishMesh';

export type SwimRigKind = 'jelly' | 'octopus' | 'ray';
export type SwimRigClip = 'slow' | 'dart' | 'turn';
export const isSwimRigKind = (kind: string | undefined): kind is SwimRigKind => kind === 'jelly' || kind === 'octopus' || kind === 'ray';

export const SWIM_RIG_PERIOD = { slow: 5, dart: 4.1, turn: 5 } satisfies Record<SwimRigClip, number>;

// Pivots and influence ellipses measured on the approved 192×120 sprites.
export const SWIM_RIG_JOINTS: Record<SwimRigKind, readonly Joint[]> = {
  jelly: [
    // Bell rim leads the pulse; the four trailing arms follow with increasing delay.
    [101, 26, 77, 57, 25, 28, -23],
    [124, 27, 149, 55, 21, 27, 23],
    [84, 67, 43, 74, 34, 18, -23, 0.035],
    [96, 74, 57, 94, 33, 20, -27, 0.055],
    [110, 76, 74, 108, 34, 21, -32, 0.075],
    [124, 76, 105, 104, 28, 20, -27, 0.09],
  ],
  octopus: [
    [62, 74, 38, 71, 28, 18, -28, 0.015],
    [68, 83, 45, 97, 28, 23, -37, 0.03],
    [85, 86, 73, 94, 25, 17, -30, 0.055],
    [105, 84, 122, 106, 27, 21, 36, 0.045],
    [120, 80, 146, 91, 27, 23, 30, 0.025],
    [130, 71, 151, 50, 22, 24, -25, 0.01],
  ],
  ray: [
    [122, 55, 148, 18, 32, 40, 28, 0.045],
    [88, 71, 27, 45, 54, 34, -25],
  ],
};

const wave = (phase: number) => Math.sin(Math.PI * 2 * phase);
const pulse = (t: number, start: number, end: number) => t > start && t < end ? Math.sin(Math.PI * (t - start) / (end - start)) : 0;

export function swimRigStroke(profile: SwimRigKind, time: number, progress: number, clip: SwimRigClip, lag: number) {
  switch (profile) {
    case 'jelly': {
      const p = progress - lag;
      const first = clip === 'dart' ? 0.26 : 0.10;
      const second = clip === 'dart' ? 0.47 : 0.58;
      const close = pulse(p, first, first + 0.18) + pulse(p, second, second + 0.18) * (clip === 'slow' ? 0.72 : 1);
      const open = pulse(p, first + 0.14, first + 0.31) + pulse(p, second + 0.14, second + 0.33);
      return close * (clip === 'dart' ? 1.12 : 1) - 0.45 * open;
    }
    case 'octopus': {
      const launch = clip === 'dart' ? 0.39 : clip === 'turn' ? 0.58 : 0.32;
      const p = progress - lag;
      const curl = pulse(p, launch - 0.24, launch + 0.04);
      const reach = pulse(p, launch + 0.025, launch + 0.33);
      return curl - reach * (clip === 'dart' ? 0.8 : 0.58) + 0.10 * wave(time / 2.1 - lag * 4);
    }
    case 'ray': {
      const p = progress - lag;
      const downstroke = clip === 'dart'
        ? pulse(p, 0.29, 0.51) + 0.72 * pulse(p, 0.48, 0.70)
        : clip === 'turn' ? pulse(p, 0.35, 0.63) : pulse(p, 0.16, 0.44);
      const lift = clip === 'dart' ? pulse(p, 0.12, 0.33) : pulse(p, 0.02, 0.24);
      return downstroke - 0.53 * lift + 0.09 * wave(time / 2.5 - lag * 4);
    }
  }
}

/** Feed the stroke into steering so the fish can still seek food and respect the tank bounds. */
export function swimRigDrive(kind: SwimRigKind, stroke: number) {
  switch (kind) {
    case 'jelly': return { speed: 0.4 + Math.max(0, stroke) * 1.5, drift: 7 - Math.max(0, stroke) * 39 };
    case 'octopus': return { speed: Math.max(0.28, 0.6 - stroke * 0.6) + Math.max(0, -stroke) * 2, drift: 0 };
    case 'ray': return { speed: 0.85 + Math.max(0, stroke) * 0.65, drift: -8 * stroke };
  }
}
