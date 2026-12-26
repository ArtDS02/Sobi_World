// What floats in the air of the Cloud: slow motes of light by day, stardust at night, a sparkling shower instead of rain and falling
// stardust instead of snow (above the clouds nothing falls from a grey sky). One small pool of Images on analytic paths that wrap round
// the view; the four moods cross-fade, nothing is spawned.
import * as Phaser from 'phaser';
import type { WindField } from '../../../ui/world/env/windField';
import { ensureFxTextures, FX_MOTE, FX_SPARK4 } from '../../../ui/world/fxTextures';
import type { WorldRect } from '../../../systems/layout/camera';

const SHOWER = 'cloud_shower_drop';
const rand = (n: number) => {
  const s = Math.sin(n * 73.13 + 5.7) * 43758.5453;
  return s - Math.floor(s);
};
const wrap = (v: number, from: number, length: number) => from + ((((v - from) % length) + length) % length);

/** How much of each mood shows, 0..1. */
export interface AirMoods {
  /** Motes drifting up, by day and by night. */
  motes: number;
  /** The sparkling shower. */
  shower: number;
  /** Stardust falling. */
  dust: number;
}

interface Bit {
  img: Phaser.GameObjects.Image;
  mood: keyof AirMoods;
  x: number;
  y: number;
  near: number;
  own: number;
}

const COUNTS = { motes: 34, shower: 70, dust: 64 } as const;
const TINTS = { motes: [0xfff3c4, 0xffe3f1, 0xe3f1ff], shower: [0xd4f1ff, 0xffffff, 0xffeec2, 0xe8dcff], dust: [0xffffff, 0xfff0c0, 0xdfe6ff] } as const;
const MARGIN = 50;

export class CloudAir {
  private readonly bits: Bit[] = [];
  private readonly level: AirMoods = { motes: 0, shower: 0, dust: 0 };

  constructor(scene: Phaser.Scene, depth: number) {
    ensureFxTextures(scene);
    if (!scene.textures.exists(SHOWER)) {
      const tex = scene.textures.createCanvas(SHOWER, 10, 64);
      const c = tex?.getContext();
      if (tex && c) {
        // A bead with a long thin tail of light.
        const g = c.createLinearGradient(0, 0, 0, 58);
        g.addColorStop(0, 'rgba(255,255,255,0)');
        g.addColorStop(1, 'rgba(255,255,255,0.85)');
        c.fillStyle = g;
        c.beginPath();
        c.moveTo(5, 0);
        c.lineTo(7.4, 57);
        c.arc(5, 58, 2.5, 0, Math.PI);
        c.closePath();
        c.fill();
        tex.refresh();
      }
    }
    let n = 0;
    for (const mood of ['motes', 'shower', 'dust'] as const) {
      for (let i = 0; i < COUNTS[mood]; i++, n++) {
        const near = rand(n + 0.3) ** 1.5;
        const star = mood === 'dust' ? i % 3 !== 0 : mood === 'motes' && i % 5 === 0;
        const img = scene.add.image(0, 0, mood === 'shower' ? SHOWER : star ? FX_SPARK4 : FX_MOTE).setDepth(depth + near).setBlendMode(Phaser.BlendModes.ADD).setVisible(false);
        img.setTint(TINTS[mood][i % TINTS[mood].length]!);
        this.bits.push({ img, mood, x: rand(n * 1.9) * 4000, y: rand(n * 2.7 + 9) * 4000, near, own: rand(n * 3.3 + 1) });
      }
    }
  }

  frame(want: AirMoods, wind: WindField, view: WorldRect, dtMs: number, still: boolean) {
    const k = still ? 1 : Math.min(1, dtMs / 900);
    for (const mood of ['motes', 'shower', 'dust'] as const) this.level[mood] += (want[mood] - this.level[mood]) * k;
    const t = wind.time;
    this.bits.forEach(({ img, mood, x, y, near, own }, i) => {
      const level = still ? 0 : this.level[mood];
      if ((i * 0.618) % 1 >= level || level < 0.02) return void img.setVisible(false);
      const pace = 0.5 + 0.5 * near;
      if (mood === 'shower') {
        const px = wrap(x + wind.drift * 0.5 * pace + t * 34 * pace, view.x - MARGIN, view.width + MARGIN * 2);
        const py = wrap(y + t * 430 * pace, view.y - MARGIN, view.height + MARGIN * 2);
        const size = 0.42 + 0.5 * near;
        return void img.setVisible(true).setPosition(px, py).setScale(size * 0.9, size).setRotation(-0.08 - 0.12 * wind.now).setAlpha((0.28 + 0.4 * near) * (0.65 + 0.35 * Math.sin(t * 3 + own * 40)));
      }
      const twinkle = 0.5 + 0.5 * Math.sin(t * (0.9 + own * 1.2) + own * 50);
      const falling = mood === 'dust';
      const swing = Math.sin(t * (0.4 + 0.4 * own) + own * 30);
      const px = wrap(x + wind.drift * (falling ? 0.45 : 0.22) * pace + swing * 22, view.x - MARGIN, view.width + MARGIN * 2);
      const py = wrap(y + t * (falling ? 40 : -9) * pace + Math.cos(t * 0.5 + own * 20) * 12, view.y - MARGIN, view.height + MARGIN * 2);
      const px0 = falling ? 9 + 13 * near : 7 + 9 * near;
      img.setVisible(true).setPosition(px, py).setDisplaySize(px0, px0).setAlpha((falling ? 0.4 : 0.22) + (falling ? 0.6 : 0.6) * twinkle * twinkle);
      if (falling) img.setRotation(own * 6 + t * (own - 0.5) * 0.8);
    });
  }
}
