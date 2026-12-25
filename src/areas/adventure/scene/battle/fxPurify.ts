// The cleansing of a beaten monster drawn on the battle stage (decision 104 §1), all by code: tapered violet streaks curl away from
// the body and thin out, specks break off, a soft warm light opens where it stood and fades. Phaser; what to draw is purifyPlan.ts.
import * as Phaser from 'phaser';
import { glowCurve, type PurifyPlan } from './purifyPlan';
import { AIR_DEPTH } from './fxBursts';
import { shapeKey } from './fxTextures';

const VIOLET = [0x9b4dff, 0xb86bff, 0x6f2bc4];
const LIGHT = 0xfff0cf;
const SEGMENTS = 8;

/** Where the fallen one stood (game px). */
export interface PurifySpot {
  chest: { x: number; y: number };
  width: number;
  height: number;
}

export interface PurifyFx {
  /** `t` 0..1 over the effect's life. */
  step(t: number): void;
  destroy(): void;
}

/** Fixed spread per index (golden ratio), so every fall looks alike and needs no random source. */
const spread = (i: number, salt: number) => (i * 0.618034 + salt * 0.381966) % 1;

export function purifyFx(scene: Phaser.Scene, at: PurifySpot, plan: PurifyPlan): PurifyFx {
  const { x, y } = at.chest;
  const size = Math.max(at.width, at.height * 0.8);
  const glow = scene.add.image(x, y, shapeKey('glow')).setDepth(AIR_DEPTH).setBlendMode(Phaser.BlendModes.ADD).setTint(LIGHT).setAlpha(0);
  // Painted over (not added): violet must still read on a bright backdrop.
  const ink = scene.add.graphics().setDepth(AIR_DEPTH + 1);

  const streak = (g: Phaser.GameObjects.Graphics, i: number, t: number) => {
    // Each starts a little after the one before and is gone by about two thirds of the effect.
    const own = (t - spread(i, 3) * 0.12) / 0.62;
    if (own <= 0 || own >= 1) return;
    const angle = (i / plan.streaks) * Math.PI * 2 + spread(i, 1) * 0.5;
    const reach = size * (0.45 + 0.35 * spread(i, 2));
    const head = 1 - (1 - own) ** 2;
    const tail = own * own;
    const colour = VIOLET[i % VIOLET.length]!;
    let px = 0;
    let py = 0;
    for (let s = 0; s <= SEGMENTS; s += 1) {
      const u = tail + (head - tail) * (s / SEGMENTS);
      const d = size * 0.12 + reach * u;
      const curl = Math.sin(u * 4.2 + i) * size * 0.07;
      const qx = x + Math.cos(angle) * d - Math.sin(angle) * curl;
      // Flattened, and drifting up as it thins.
      const qy = y + Math.sin(angle) * d * 0.7 + Math.cos(angle) * curl - size * 0.22 * u * u;
      if (s > 0) {
        const thick = Math.sin((s / SEGMENTS) * Math.PI * 0.85);
        g.lineStyle(Math.max(1, size * 0.045 * thick * (1 - own * 0.6)), colour, 0.9 * (1 - own * own));
        g.lineBetween(px, py, qx, qy);
      }
      px = qx;
      py = qy;
    }
  };

  const mote = (g: Phaser.GameObjects.Graphics, i: number, t: number) => {
    const own = (t - 0.15 - spread(i, 5) * 0.25) / 0.6;
    if (own <= 0 || own >= 1) return;
    const angle = spread(i, 6) * Math.PI * 2;
    const d = size * (0.2 + 0.45 * spread(i, 7) * own);
    // Violet as it leaves, light as it is cleansed.
    g.fillStyle(own < 0.5 ? VIOLET[1]! : LIGHT, 0.85 * (1 - own));
    g.fillCircle(x + Math.cos(angle) * d, y + Math.sin(angle) * d * 0.6 - size * 0.35 * own, Math.max(1, size * 0.02 * (1 - own * 0.5)));
  };

  return {
    step(t) {
      const grow = 0.8 + 0.6 * t;
      glow.setDisplaySize(size * 1.3 * grow, size * 1.3 * grow).setAlpha(plan.glow * glowCurve(t));
      ink.clear();
      for (let i = 0; i < plan.streaks; i += 1) streak(ink, i, t);
      for (let i = 0; i < plan.motes; i += 1) mote(ink, i, t);
    },
    destroy() {
      glow.destroy();
      ink.destroy();
    },
  };
}
