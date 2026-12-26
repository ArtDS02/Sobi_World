// The round counter over a building of a scene (potions ready, water waiting): a white-rimmed pill and its text. Shared by the Cloud
// and the Garden.
import type * as Phaser from 'phaser';
import type { Plate } from './env/envKit';

const RIM = 3;
const HEIGHT = 40;
const MIN_WIDTH = 44;
const FONT = '"Baloo 2", system-ui, "Segoe UI", sans-serif';

export class CountPill {
  private readonly box: Phaser.GameObjects.Graphics;
  private readonly text: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene, depth: number, look: { fontPx: number; color: string }) {
    this.box = scene.add.graphics().setDepth(depth).setVisible(false);
    this.text = scene.add.text(0, 0, '', { fontFamily: FONT, fontSize: `${look.fontPx}px`, fontStyle: 'bold', color: look.color }).setOrigin(0.5).setDepth(depth + 1).setVisible(false);
  }

  /** Shows `text` on `fill` (hidden when empty). */
  draw(text: string, fill: number) {
    this.text.setText(text).setVisible(text !== '');
    this.box.clear().setVisible(text !== '');
    if (!text) return;
    const w = this.width();
    this.box.fillStyle(0xffffff, 1).fillRoundedRect(-w / 2 - RIM, -HEIGHT / 2 - RIM, w + RIM * 2, HEIGHT + RIM * 2, HEIGHT / 2 + RIM);
    this.box.fillStyle(fill, 1).fillRoundedRect(-w / 2, -HEIGHT / 2, w, HEIGHT, HEIGHT / 2);
  }

  moveTo(x: number, y: number) {
    this.box.setPosition(x, y);
    this.text.setPosition(x, y);
  }

  private width() {
    return Math.max(MIN_WIDTH, this.text.width + 22);
  }

  /** Where it is (for `EnvKit.bright`); null while hidden. */
  readonly plate = (): Plate | null => (this.text.visible ? { x: this.box.x, y: this.box.y, w: this.width() + RIM * 2, h: HEIGHT + RIM * 2 } : null);
}
