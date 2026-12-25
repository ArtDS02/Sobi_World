import type * as Phaser from 'phaser';
import { FishMesh, type Joint } from '../../src/areas/aquarium/scene/fishMesh';
import { SWIM_RIG_JOINTS, isSwimRigKind, swimRigStroke } from '../../src/areas/aquarium/scene/fishSwimRigMotion';
import type { SwimStyleId } from '../../src/areas/aquarium/scene/swimStyles';
import type { Clip } from './fishSwimChoreography';

// Joint and influence ellipse measured on the approved 192×120 textures.
const JOINTS: Partial<Record<SwimStyleId, readonly Joint[]>> = {
  turtle: [
    [107, 66, 98, 101, 24, 26, 28],
    [149, 60, 144, 84, 20, 22, -19, 0.10],
    [49, 62, 24, 76, 23, 20, -24, 0.17],
  ],
  seahorse: [
    [78, 60, 68, 60, 16, 19, 29],
    [87, 86, 96, 104, 21, 18, 20, 0.1],
  ],
  dolphin: [
    [51, 83, 40, 103, 27, 26, 34],
    [97, 56, 90, 72, 18, 17, -17, 0.2],
  ],
  hover: [[39, 62, 16, 59, 26, 33, 21], [108, 57, 95, 67, 18, 16, -23, 0.15]],
  puffer: [[44, 59, 25, 57, 24, 28, 25], [112, 53, 98, 54, 18, 19, -19, 0.1]],
  eel: [[57, 31, 28, 18, 34, 24, 19], [53, 53, 29, 65, 25, 32, -10, 0.15]],
  bottom: [[54, 71, 19, 69, 35, 30, 25], [117, 87, 104, 103, 21, 18, -17, 0.18]],
};

const TAU = Math.PI * 2;

const wave = (phase: number) => Math.sin(TAU * phase);
const pulse = (t: number, start: number, end: number) => t > start && t < end ? Math.sin(Math.PI * (t - start) / (end - start)) : 0;

function stroke(profile: SwimStyleId, time: number, progress: number, clip: Clip, lag: number) {
  const effort = clip === 'dart' ? pulse(progress, 0.26, 0.77) : clip === 'turn' ? pulse(progress, 0.34, 0.82) * 0.6 : 0;
  switch (profile) {
    case 'turtle': {
      const cycle = ((time / (clip === 'dart' ? 1.45 : 2.35) - lag) % 1 + 1) % 1;
      return (pulse(cycle, 0.02, 0.24) + pulse(cycle, 0.30, 0.54) - 0.42 * pulse(cycle, 0.55, 0.87)) * (0.76 + 0.24 * effort);
    }
    case 'seahorse': return (lag ? wave(time / 1.9) : wave(time / 0.24)) * (0.72 + 0.28 * effort);
    case 'dolphin': return wave(time / (clip === 'dart' ? 0.62 : 0.95) - lag) * (0.62 + 0.38 * effort);
    case 'hover': return wave(time / 0.29 - lag) * (0.53 + 0.47 * effort);
    case 'puffer': return wave(time / 0.74 - lag) * (0.52 + 0.48 * effort);
    case 'eel': return wave(time / 0.94 - lag) * (0.69 + 0.31 * effort);
    default: return wave(time / 1.22 - lag) * (0.64 + 0.36 * effort);
  }
}

export class FishArticulation {
  private readonly body: FishMesh;

  constructor(scene: Phaser.Scene, art: string, private readonly profile: SwimStyleId) {
    this.body = new FishMesh(scene, art, isSwimRigKind(profile) ? SWIM_RIG_JOINTS[profile] : JOINTS[profile] ?? []);
  }

  get mesh() { return this.body.mesh; }

  animate(elapsed: number, progress: number, clip: Clip) {
    const profile = this.profile;
    const time = elapsed / 1000;
    this.body.animate((lag) => isSwimRigKind(profile)
      ? swimRigStroke(profile, time, progress, clip, lag)
      : stroke(profile, time, progress, clip, lag));
  }
}
