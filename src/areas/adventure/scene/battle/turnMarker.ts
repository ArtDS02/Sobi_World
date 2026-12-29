// A translucent arrow above the fighter (ANIM-011).
import type * as Phaser from 'phaser';
import { AIR_DEPTH } from './fxBursts';
import type { FxAnchor } from './fxPlayer';

// The approved preview silhouette is 28 × 30 px, scaled to 200%.
const WIDTH = 56;
const HEIGHT = 60;
const KEY = 'adv_turn_arrow';
const SHAPE = 'M24 2 H32 Q38 2 38 8 V26 H50 Q57 26 52 32 L32 55 Q28 60 24 55 L4 32 Q-1 26 6 26 H18 V8 Q18 2 24 2 Z';

export class TurnMarker {
  private arrow: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene) {
    if (!scene.textures.exists(KEY)) {
      const texture = scene.textures.createCanvas(KEY, WIDTH * 2, HEIGHT * 2)!;
      const ctx = texture.getContext();
      ctx.scale(2, 2);
      const path = new Path2D(SHAPE);
      const gold = ctx.createLinearGradient(0, 2, 0, HEIGHT);
      gold.addColorStop(0, '#ffe2aa34');
      gold.addColorStop(0.48, '#ffe2a37d');
      gold.addColorStop(1, '#ffd18ea8');
      ctx.shadowColor = '#49302d4a';
      ctx.shadowBlur = 4;
      ctx.fillStyle = gold;
      ctx.fill(path);
      ctx.shadowBlur = 0;
      ctx.lineWidth = 1;
      ctx.strokeStyle = '#fff1c63d';
      ctx.stroke(path);
      texture.refresh();
    }
    this.arrow = scene.add.image(0, 0, KEY).setDisplaySize(WIDTH, HEIGHT)
      .setOrigin(0.5, 1).setDepth(AIR_DEPTH - 6).setVisible(false);
  }

  /** `unit` is the one whose turn it is (null: nobody, or a step is playing). */
  update(unit: { id: string; down: boolean; turnCeiling?: number | undefined } | null, anchors: ReadonlyMap<string, FxAnchor>, now: number, reduce: boolean) {
    const a = unit && !unit.down ? anchors.get(unit.id) : undefined;
    if (!a || (a.picture && a.picture.alpha <= 0)) return this.hide();
    const x = (a.head.x + a.feet.x) * 0.5;
    const bob = reduce ? 0 : Math.sin(now * Math.PI * 2 / 1800) * 2.5;
    const headTop = Math.min(a.head.y - a.height * 0.22, a.feet.y - a.height * 0.82);
    const tip = Math.max(HEIGHT + 6, Math.min(headTop, unit?.turnCeiling ?? Infinity) - 6) + bob;
    this.arrow.setPosition(x, tip).setVisible(true);
  }

  hide() {
    this.arrow.setVisible(false);
  }
}
