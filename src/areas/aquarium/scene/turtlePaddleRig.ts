import type * as Phaser from 'phaser';
import { TURTLE_PADDLE_ART } from '../logic/art';
import { PADDLE_DURATION } from './turtlePaddleMotion';

const WIDTH = 192;
const HEIGHT = 120;
const COLUMNS = 8;
const FRAMES = 48;

export class TurtlePaddleRig {
  readonly root: Phaser.GameObjects.Container;
  private readonly body: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene) {
    const atlas = scene.textures.get(TURTLE_PADDLE_ART);
    if (!atlas.has(`paddle-${FRAMES - 1}`)) {
      for (let i = 0; i < FRAMES; i += 1) {
        atlas.add(`paddle-${i}`, 0, (i % COLUMNS) * WIDTH, Math.floor(i / COLUMNS) * HEIGHT, WIDTH, HEIGHT);
      }
    }
    this.body = scene.add.image(0, 0, TURTLE_PADDLE_ART, 'paddle-0');
    this.root = scene.add.container(0, 0, [this.body]);
  }

  setTint(colour: number) {
    this.body.setTint(colour);
  }

  animate(elapsed: number) {
    const frame = `paddle-${Math.min(FRAMES - 1, Math.floor(elapsed / PADDLE_DURATION * FRAMES))}`;
    if (this.body.frame.name !== frame) this.body.setFrame(frame);
  }
}
