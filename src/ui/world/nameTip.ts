// The name bubble over a hovered building (shared by the Garden and the Cloud scenes, ui-update-01 U3): a cream pill with a wooden
// rim, centred over the top of the thing. It appears and goes at once, so it has no motion to reduce.
import { GAME_FONT_FAMILY } from '../gameFont';
import type * as Phaser from 'phaser';
import type { Plate } from './env/envKit';

export const NAME_TIP = { fontPx: 22, padX: 12, padY: 5, gap: 10, background: 0xfff6e6, border: 0x8a5a2b, color: '#6b4423', fontFamily: GAME_FONT_FAMILY } as const;

export class NameTip {
  private readonly box: Phaser.GameObjects.Graphics;
  private readonly text: Phaser.GameObjects.Text;

  /** `depth` is the depth of the text; the pill sits one below it. */
  constructor(scene: Phaser.Scene, depth: number) {
    const t = NAME_TIP;
    this.box = scene.add.graphics().setDepth(depth - 1).setVisible(false);
    this.text = scene.add.text(0, 0, '', { fontFamily: t.fontFamily, fontSize: `${t.fontPx}px`, fontStyle: 'bold', color: t.color }).setOrigin(0.5).setDepth(depth).setVisible(false);
  }

  /** Shows `name` centred over (x, top). */
  show(name: string, x: number, top: number) {
    const t = NAME_TIP;
    this.text.setText(name).setPosition(x, top - t.gap - t.fontPx / 2 - t.padY).setVisible(true);
    const w = this.text.width + t.padX * 2;
    const h = this.text.height + t.padY * 2;
    this.box
      .clear()
      .fillStyle(t.border, 1)
      .fillRoundedRect(x - w / 2 - 2, this.text.y - h / 2 - 2, w + 4, h + 4, (h + 4) / 2)
      .fillStyle(t.background, 1)
      .fillRoundedRect(x - w / 2, this.text.y - h / 2, w, h, h / 2)
      .setVisible(true);
  }

  hide() {
    this.text.setVisible(false);
    this.box.setVisible(false);
  }

  /** Where the bubble is (for `EnvKit.bright`); null while hidden. */
  readonly plate = (): Plate | null => {
    const t = NAME_TIP;
    return this.shown ? { x: this.text.x, y: this.text.y, w: this.text.width + t.padX * 2 + 4, h: this.text.height + t.padY * 2 + 4 } : null;
  };

  /** Whether the bubble is on screen. */
  get shown(): boolean {
    return this.text.visible;
  }
}
