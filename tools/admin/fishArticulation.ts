import * as Phaser from 'phaser';
import type { SwimStyleId } from '../../src/areas/aquarium/scene/swimStyles';
import type { Clip } from './fishSwimChoreography';

// Joint and influence ellipse measured on the approved 192×120 textures.
type Joint = readonly [pivotX: number, pivotY: number, tipX: number, tipY: number, radiusX: number, radiusY: number, degrees: number, phase?: number];
const JOINTS: Partial<Record<SwimStyleId, readonly Joint[]>> = {
  ray: [
    [121, 48, 149, 20, 35, 36, 25],
    [78, 65, 38, 47, 42, 26, -15, 0.12],
  ],
  octopus: [
    [61, 78, 42, 70, 28, 22, 18, 0.08],
    [68, 83, 49, 99, 26, 20, 20, 0.16],
    [83, 87, 72, 102, 21, 18, 23, 0.23],
    [105, 88, 115, 105, 25, 19, -25, 0.27],
    [123, 84, 146, 101, 28, 22, -19, 0.16],
    [131, 72, 156, 55, 22, 25, -20, 0.05],
  ],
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
  jelly: [
    [88, 67, 55, 90, 27, 20, 15, 0.07],
    [100, 72, 72, 105, 25, 23, 18, 0.15],
    [117, 75, 100, 102, 29, 24, 20, 0.23],
    [135, 74, 130, 88, 20, 18, 20, 0.30],
  ],
  hover: [[39, 62, 16, 59, 26, 33, 21], [108, 57, 95, 67, 18, 16, -23, 0.15]],
  puffer: [[44, 59, 25, 57, 24, 28, 25], [112, 53, 98, 54, 18, 19, -19, 0.1]],
  eel: [[57, 31, 28, 18, 34, 24, 19], [53, 53, 29, 65, 25, 32, -10, 0.15]],
  bottom: [[54, 71, 19, 69, 35, 30, 25], [117, 87, 104, 103, 21, 18, -17, 0.18]],
};

const TAU = Math.PI * 2;
const GRID_X = 16;
const GRID_Y = 12;

const wave = (phase: number) => Math.sin(TAU * phase);
const pulse = (t: number, start: number, end: number) => t > start && t < end ? Math.sin(Math.PI * (t - start) / (end - start)) : 0;

function stroke(profile: SwimStyleId, time: number, progress: number, clip: Clip, lag: number) {
  const effort = clip === 'dart' ? pulse(progress, 0.26, 0.77) : clip === 'turn' ? pulse(progress, 0.34, 0.82) * 0.6 : 0;
  switch (profile) {
    case 'octopus': {
      const launch = clip === 'dart' ? 0.48 : clip === 'turn' ? 0.61 : 0.40;
      const p = progress - lag * 0.19;
      return pulse(p, launch - 0.21, launch) - 0.85 * pulse(p, launch, launch + 0.35) + 0.20 * wave(time / 1.6 - lag);
    }
    case 'turtle': {
      const cycle = ((time / (clip === 'dart' ? 1.45 : 2.35) - lag) % 1 + 1) % 1;
      return (pulse(cycle, 0.02, 0.24) + pulse(cycle, 0.30, 0.54) - 0.42 * pulse(cycle, 0.55, 0.87)) * (0.76 + 0.24 * effort);
    }
    case 'ray': return wave(time / (clip === 'dart' ? 1.10 : 1.85) - lag) * (0.65 + 0.35 * effort);
    case 'seahorse': return (lag ? wave(time / 1.9) : wave(time / 0.24)) * (0.72 + 0.28 * effort);
    case 'dolphin': return wave(time / (clip === 'dart' ? 0.62 : 0.95) - lag) * (0.62 + 0.38 * effort);
    case 'jelly': {
      const lift = clip === 'dart' ? 0.44 : clip === 'turn' ? 0.60 : 0.22;
      const p = progress - lag * 0.23;
      return pulse(p, lift - 0.18, lift + 0.09) - 0.7 * pulse(p, lift + 0.09, lift + 0.41) + 0.17 * wave(time / 2 - lag);
    }
    case 'hover': return wave(time / 0.29 - lag) * (0.53 + 0.47 * effort);
    case 'puffer': return wave(time / 0.74 - lag) * (0.52 + 0.48 * effort);
    case 'eel': return wave(time / 0.94 - lag) * (0.69 + 0.31 * effort);
    default: return wave(time / 1.22 - lag) * (0.64 + 0.36 * effort);
  }
}

type Influence = { joint: number; weight: number; dx: number; dy: number };
type Control = { vertex: Phaser.Geom.Mesh.Vertex; x: number; y: number; influences: Influence[] };

/** Keeps the approved sprite in one texture. Each joint only affects vertices near its own appendage. */
export class FishArticulation {
  readonly mesh: Phaser.GameObjects.Mesh;
  private readonly joints: readonly Joint[];
  private readonly controls: Control[] = [];
  private readonly rotations: { sin: number; cosDelta: number }[];

  constructor(scene: Phaser.Scene, art: string, private readonly profile: SwimStyleId) {
    const mesh = this.mesh = scene.add.mesh(0, 0, art);
    mesh.setOrtho(mesh.width, mesh.height);
    mesh.hideCCW = false;
    mesh.ignoreDirtyCache = true;
    this.joints = JOINTS[profile] ?? [];
    this.rotations = this.joints.map(() => ({ sin: 0, cosDelta: 0 }));
    const grid: Phaser.Geom.Mesh.Vertex[][] = [];
    for (let row = 0; row <= GRID_Y; row += 1) {
      const vertices: Phaser.Geom.Mesh.Vertex[] = [];
      grid.push(vertices);
      for (let column = 0; column <= GRID_X; column += 1) {
        const u = column / GRID_X;
        const v = row / GRID_Y;
        const x = (u - 0.5) * mesh.frame.width;
        const y = (0.5 - v) * mesh.frame.height;
        mesh.addVertex(x, y, 0, u, v);
        const vertex = mesh.vertices[mesh.vertices.length - 1]!;
        vertices.push(vertex);
        const influences = this.joints.flatMap(([px, py, tx, ty, rx, ry], joint) => {
          const distance = ((u * 192 - tx) / rx) ** 2 + ((v * 120 - ty) / ry) ** 2;
          if (distance >= 1) return [];
          const falloff = 1 - distance;
          return [{ joint, weight: falloff ** 2 * (3 - 2 * falloff), dx: (u - px / 192) * mesh.frame.width, dy: (v - py / 120) * mesh.frame.height }];
        });
        if (influences.length) this.controls.push({ vertex, x, y, influences });
        if (row === 0 || column === 0) continue;
        const above = grid[row - 1]!;
        mesh.addFace(above[column - 1]!, above[column]!, vertex);
        mesh.addFace(above[column - 1]!, vertex, vertices[column - 1]!);
      }
    }
  }

  animate(elapsed: number, progress: number, clip: Clip) {
    this.joints.forEach((joint, index) => {
      const rotation = this.rotations[index]!;
      const angle = Phaser.Math.DegToRad(joint[6]) * stroke(this.profile, elapsed / 1000, progress, clip, joint[7] ?? 0);
      rotation.sin = Math.sin(angle);
      rotation.cosDelta = Math.cos(angle) - 1;
    });
    for (const { vertex, x, y, influences } of this.controls) {
      let moveX = 0;
      let moveY = 0;
      let weightSum = 0;
      for (const { joint, weight, dx, dy } of influences) {
        const { sin, cosDelta } = this.rotations[joint]!;
        moveX += weight * (dx * cosDelta - dy * sin);
        moveY += weight * (dx * sin + dy * cosDelta);
        weightSum += weight;
      }
      const weight = Math.max(1, weightSum);
      vertex.x = x + moveX / weight;
      vertex.y = y - moveY / weight;
    }
  }
}
