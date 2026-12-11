import type { CutoutFrame, CutoutRig } from '../../systems/cutout/motion';
import { matrices } from '../../systems/cutout/rigMath';
import { cutoutFramesFor, CUTOUT_CANVAS } from './assets';

export const CUTOUT_BASELINE = 444;

/** Shares the atlas, transforms and z-order with Phaser, for the Three.js billboard and the capture probe. */
export class CutoutCanvas {
  readonly canvas = document.createElement('canvas');
  private readonly ctx = this.canvas.getContext('2d')!;
  private readonly parts;
  private readonly frames;
  private readonly margin: number;

  constructor(private readonly rig: CutoutRig, private readonly atlas: HTMLImageElement, private readonly scale = 1, padding = 0) {
    this.margin = Math.ceil(padding * scale);
    this.canvas.width = Math.ceil(CUTOUT_CANVAS * scale) + 2 * this.margin;
    this.canvas.height = this.canvas.width;
    this.parts = Object.entries(rig.parts).sort((a, b) => a[1].z - b[1].z);
    this.frames = cutoutFramesFor(rig.id);
  }

  draw(frame: Pick<CutoutFrame, 'pose' | 'files'>, includeRoot = true) {
    const pose = includeRoot ? frame.pose : new Map(frame.pose);
    if (!includeRoot) pose.delete('root');
    const world = matrices(this.rig, pose);
    const g = this.ctx;
    const k = this.scale;
    g.resetTransform();
    g.clearRect(0, 0, this.canvas.width, this.canvas.height);
    for (const [id, p] of this.parts) {
      const m = world.get(id)!;
      const f = this.frames[frame.files.get(id) ?? p.file]!.frame;
      g.setTransform(k*m.a, k*m.b, k*m.c, k*m.d, k*(m.x + CUTOUT_CANVAS/2) + this.margin, k*(m.y+CUTOUT_BASELINE) + this.margin);
      g.drawImage(this.atlas, f.x, f.y, f.w, f.h, -p.pivot[0], -p.pivot[1], f.w/this.rig.resolution, f.h/this.rig.resolution);
    }
  }
}
