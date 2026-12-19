import type * as Phaser from 'phaser';
import { ringAt } from '../../ui/spellClock';

export function spellRing(scene: Phaser.Scene, glyphKey: string, depth: number) {
  const lines = scene.add.graphics().setDepth(depth).setScale(1, .38);
  let glyph: Phaser.GameObjects.Image | undefined;
  return {
    draw(x: number, y: number, width: number, progress: number, big: boolean, color: number, glow: number) {
      const { arc, angle, power, radius, alpha } = ringAt(progress, big);
      const r = radius * width;
      const stroke = Math.max(1.8, width / 60);
      lines.clear().setPosition(x, y).setAlpha(alpha);
      glyph?.setVisible(false);
      if (alpha < .01) return;
      const band = (size: number, start: number, length: number, weight: number, tint: number, opacity: number) => {
        lines.lineStyle(weight * stroke, tint, opacity).beginPath()
          .arc(0, 0, r * size, start, start + length * arc).strokePath();
      };
      const turn = Math.PI * 2;
      band(.96, angle, turn, 5, color, .23);
      band(1, angle, turn, 1.5, color, .95);
      band(.94, angle, turn, .7, glow, 1);
      band(.68, -angle, turn, 1, color, .94);
      if (big) band(1.07, -angle, turn, 1, glow, .84);
      const n = big ? 12 : 8;
      for (let i = 0; i < n * arc; i++) {
        const a = turn * i / n - angle;
        band(.81, a, turn / n * .62, 1.4, glow, .94);
        lines.fillStyle(color, 1).fillCircle(r * .82 * Math.cos(a), r * .82 * Math.sin(a), stroke * (1.1 + power));
      }
      if (!glyph && scene.textures.exists(glyphKey)) glyph = scene.add.image(x, y, glyphKey).setDepth(depth + 1);
      const size = r * (.55 + power * .12);
      glyph?.setPosition(x, y + r * .18).setDisplaySize(size, size * .63).setAlpha(alpha).setVisible(true);
    },
    destroy() {
      glyph?.destroy();
      lines.destroy();
    },
  };
}
