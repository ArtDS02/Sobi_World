import * as Phaser from 'phaser';

export type Joint = readonly [pivotX: number, pivotY: number, tipX: number, tipY: number, radiusX: number, radiusY: number, degrees: number, phase?: number];

const GRID_X = 16;
const GRID_Y = 12;

type Influence = { joint: number; weight: number; dx: number; dy: number };
type Control = { vertex: Phaser.Geom.Mesh.Vertex; x: number; y: number; influences: Influence[] };

/** Keeps the approved sprite in one texture. Each joint only affects vertices near its own appendage. */
export class FishMesh {
  readonly mesh: Phaser.GameObjects.Mesh;
  private readonly joints: readonly Joint[];
  private readonly controls: Control[] = [];
  private readonly rotations: { sin: number; cosDelta: number }[];

  constructor(scene: Phaser.Scene, art: string, joints: readonly Joint[]) {
    const mesh = this.mesh = scene.add.mesh(0, 0, art);
    mesh.setOrtho(mesh.width, mesh.height);
    mesh.hideCCW = false;
    mesh.ignoreDirtyCache = true;
    this.joints = joints;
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

  animate(stroke: (lag: number) => number) {
    this.joints.forEach((joint, index) => {
      const rotation = this.rotations[index]!;
      const angle = Phaser.Math.DegToRad(joint[6]) * stroke(joint[7] ?? 0);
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
