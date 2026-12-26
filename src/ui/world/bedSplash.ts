// Rain landing on the beds of a field: a flat ring opening and two droplets jumping, one place after another. A small pool of Images on
// an analytic cycle, so a downpour costs the same as a drizzle. (Rings on open ground are the kit's own, ui/world/env/groundGlsl.ts.)
import type * as Phaser from 'phaser';
import type { WindField } from './env/windField';
import { ensureFxTextures, FX_MOTE, FX_RING } from './fxTextures';

const CYCLE_S = 0.62;
const rand = (n: number) => {
  const s = Math.sin(n * 57.31 + 3.9) * 43758.5453;
  return s - Math.floor(s);
};

export class BedSplash {
  private readonly drops: { ring: Phaser.GameObjects.Image; beads: Phaser.GameObjects.Image[] }[];

  constructor(scene: Phaser.Scene, depth: number, private readonly look: { count: number; spreadX: number; spreadY: number; tint: number }) {
    ensureFxTextures(scene);
    const make = (key: string) => scene.add.image(0, 0, key).setDepth(depth).setTint(look.tint).setVisible(false);
    this.drops = Array.from({ length: look.count }, () => ({ ring: make(FX_RING), beads: [make(FX_MOTE), make(FX_MOTE)] }));
  }

  frame(amount: number, wind: WindField, centre: (k: number) => { x: number; y: number }, places: number) {
    this.drops.forEach((d, i) => {
      const on = places > 0 && i < amount * this.drops.length;
      d.ring.setVisible(on);
      for (const b of d.beads) b.setVisible(on);
      if (!on) return;
      const turn = wind.time / (CYCLE_S * (0.85 + 0.4 * rand(i))) + rand(i + 31);
      const n = Math.floor(turn);
      const u = turn - n;
      const c = centre(Math.floor(rand(n * 3.1 + i * 11) * places));
      const x = c.x + (rand(n + i * 7) - 0.5) * this.look.spreadX;
      const y = c.y + (rand(n * 1.7 + i * 5) - 0.5) * this.look.spreadY;
      const r = 5 + 21 * Math.sqrt(u);
      d.ring.setPosition(x, y).setDisplaySize(r, r * 0.45).setAlpha(0.75 * (1 - u));
      const up = Math.sin(Math.min(1, u * 1.7) * Math.PI);
      d.beads.forEach((b, k) => b.setPosition(x + (k ? 1 : -1) * u * 11, y - up * (9 + 5 * rand(n + k))).setDisplaySize(5, 5).setAlpha(up > 0 ? 0.9 * (1 - u) : 0));
    });
  }
}
