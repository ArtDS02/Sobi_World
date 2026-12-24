// A small fixed set of particle images of one look: placed every frame from the pure paths (logic/map2d/fxMotion.ts), shown
// only inside the camera's view.
import * as Phaser from 'phaser';

export class Sprites {
  readonly list: Phaser.GameObjects.Image[] = [];

  constructor(scene: Phaser.Scene, key: string, count: number, depth: number, glow: boolean, tint: number) {
    for (let i = 0; i < count; i += 1) {
      const img = scene.add.image(0, 0, key).setDepth(depth).setTint(tint).setVisible(false);
      if (glow) img.setBlendMode(Phaser.BlendModes.ADD);
      this.list.push(img);
    }
  }

  put(i: number, x: number, y: number, size: number, alpha: number, rotation = 0, tall = size) {
    const img = this.list[i]!;
    img.setPosition(x, y).setDisplaySize(size, tall).setAlpha(alpha).setVisible(alpha > 0.01);
    img.rotation = rotation;
  }

  hide() {
    for (const img of this.list) img.setVisible(false);
  }

  destroy() {
    for (const img of this.list) img.destroy();
    this.list.length = 0;
  }
}

export const tintOf = (c: readonly [number, number, number]): number => (c[0] << 16) | (c[1] << 8) | c[2];

/** Whether a box round (x, y) reaching `r` px touches the view. */
export const inView = (view: Phaser.Geom.Rectangle, x: number, y: number, r: number): boolean =>
  x + r >= view.x && x - r <= view.right && y + r >= view.y && y - r <= view.bottom;
