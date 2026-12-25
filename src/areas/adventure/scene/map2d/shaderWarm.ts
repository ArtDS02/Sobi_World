// The see-through covers and the objects' effects have shaders of their own that a player first meets while walking; the graphics
// driver compiles a shader at its first draw, which costs a frame or two right then. This draws each of them once, all but
// clear, on the first frames of the map instead (it is still fading in).
import * as Phaser from 'phaser';
import type { Body } from '../../logic/map2d/layers';
import { setCover } from './coverPipeline';
import { FX_MODE, fxImage } from './fxPipeline';
import { FX_KEYS } from './fxTextures';

const FRAMES = 4;
const NOBODY: readonly Body[] = [];

export class ShaderWarm {
  private images: Phaser.GameObjects.Image[] = [];
  private left = FRAMES;

  constructor(scene: Phaser.Scene) {
    const cover = scene.add.image(0, 0, FX_KEYS.dot);
    setCover(cover, { x: 0, y: 0, w: 1, h: 1, foot: 0, bodies: NOBODY });
    const spot = { cx: 0.5, cy: 0.5, rx: 0.5, ry: 0.5 };
    const fx = fxImage(scene, FX_KEYS.dot, { mode: FX_MODE.pool, spot, colorA: [0, 0, 0], colorB: [0, 0, 0], element: 0, time: 0 });
    this.images = fx ? [cover, fx] : [cover];
    for (const img of this.images) img.setDisplaySize(4, 4).setAlpha(0.02);
  }

  frame(x: number, y: number) {
    if (this.images.length === 0) return;
    if (this.left === 0) this.dispose();
    this.left -= 1;
    for (const img of this.images) img.setPosition(x, y).setDepth(-20);
  }

  dispose() {
    for (const img of this.images) img.destroy();
    this.images = [];
  }
}
