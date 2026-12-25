// The food pellets of a feeding (aquariumFx.ts), presentation only: they are shaken out of the drone, fall onto the water, splash
// in, sink with a slow wobble, lie a while on the sand and fade. The fish that just ate claim the nearest one and swim to it.
// Moved by the scene's frame delta (update), so a stepped frame loop draws the same frames.
import type * as Phaser from 'phaser';
import type { Rng } from '../../../core/rng';
import { textureKey } from '../../../ui/world/keys';
import { AQ_FX } from './aquariumFxTextures';
import { AQUARIUM_VIEW, type Box } from './aquariumView';

/** Pellets of one feeding that splash with droplets; the rest just ring the water (a crowd of splashes reads as noise). */
const SPLASHES = 5;

interface Pellet {
  img: Phaser.GameObjects.Image;
  vy: number;
  wobble: number;
  /** 'air' above the surface, 'sink' in the water, 'bottom' lying on the sand. */
  at: 'air' | 'sink' | 'bottom';
  until: number;
  /** The swimmer going for it. */
  taker: string | null;
}

export class AquariumPellets {
  private pellets: Pellet[] = [];
  private splashes = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly rng: Rng,
    /** A pellet hits the water at (x, y): `big` = rings and droplets, else a small ring. */
    private readonly onSplash: (x: number, y: number, big: boolean) => void,
  ) {}

  /** Sprinkles food for `fed` fish around `x` (they ate just now), from the drone at `fromY`. */
  feed(fed: number, x: number, box: Box, fromY: number) {
    const f = AQUARIUM_VIEW.feed;
    const n = Math.min(f.max, Math.max(f.perFish, fed * f.perFish));
    const cx = Math.min(box.right - f.spread, Math.max(box.left + f.spread, x));
    const key = this.scene.textures.exists(textureKey(f.art)) ? textureKey(f.art) : AQ_FX.pellet;
    this.splashes = 0;
    for (let i = 0; i < n; i += 1) {
      const px = cx + (this.rng.next() * 2 - 1) * f.spread * 0.5;
      const img = this.scene.add.image(px, fromY - this.rng.next() * 30, key).setDepth(AQUARIUM_VIEW.depth.pellet);
      img.setScale((f.pelletPx * (0.8 + this.rng.next() * 0.4)) / Math.max(img.width, img.height)).setAngle(this.rng.next() * 360);
      // Shaken out of the hopper: they fan out sideways as they fall (a drift that slows down).
      img.setData('vx', (this.rng.next() * 2 - 1) * f.spread * 6);
      this.pellets.push({ img, vy: -40 + this.rng.next() * 90, wobble: this.rng.next() * Math.PI * 2, at: 'air', until: 0, taker: null });
    }
  }

  /** Moves the pellets: a fall onto the water, a slow wobbling sink, a rest on the sand, a fade. */
  update(time: number, delta: number, box: Box) {
    const f = AQUARIUM_VIEW.feed;
    const dt = Math.min(delta, 50) / 1000;
    for (const p of this.pellets) {
      const img = p.img;
      if (p.at === 'air') {
        const vx = Number(img.getData('vx') ?? 0);
        img.x += vx * dt;
        img.setData('vx', vx * Math.exp(-6 * dt));
        p.vy += f.gravity * dt;
        img.y += p.vy * dt;
        if (img.y >= box.top) {
          p.at = 'sink';
          p.vy = f.sink[0] + this.rng.next() * (f.sink[1] - f.sink[0]);
          const big = this.splashes < SPLASHES;
          this.splashes += 1;
          if (big || this.rng.next() < 0.35) this.onSplash(img.x, box.top, big);
        }
      } else if (p.at === 'sink') {
        img.y += p.vy * dt;
        img.x += Math.sin(time / 380 + p.wobble) * 12 * dt;
        img.angle += 40 * dt;
        if (img.y >= box.bottom - 6) {
          p.at = 'bottom';
          p.until = time + f.restMs;
        }
      } else if (time >= p.until) {
        img.setAlpha(Math.max(0, img.alpha - dt * 1.5));
      }
    }
    this.pellets = this.pellets.filter((p) => {
      if (p.img.alpha > 0.02) return true;
      p.img.destroy();
      return false;
    });
  }

  /** Is there food left in the water? */
  hasFood(): boolean {
    return this.pellets.some((p) => p.img.alpha > 0.5);
  }

  /** The pellet `taker` goes for: the one it has, or the nearest free one; null when none is left. */
  claim(taker: string, x: number, y: number): { x: number; y: number } | null {
    const mine = this.pellets.find((p) => p.taker === taker && p.img.alpha > 0.5);
    if (mine) return mine.img;
    let best: Pellet | null = null;
    let bestD = Infinity;
    for (const p of this.pellets) {
      if (p.taker || p.img.alpha <= 0.5) continue;
      const d = Math.hypot(p.img.x - x, p.img.y - y);
      if (d < bestD) {
        best = p;
        bestD = d;
      }
    }
    if (!best) return null;
    best.taker = taker;
    return best.img;
  }

  /** `taker` ate its pellet if it is close enough; true when it did. */
  eat(taker: string, x: number, y: number, reach: number): boolean {
    const p = this.pellets.find((q) => q.taker === taker);
    if (!p || p.at === 'air' || Math.hypot(p.img.x - x, p.img.y - y) > reach) return false;
    p.img.destroy();
    this.pellets = this.pellets.filter((q) => q !== p);
    return true;
  }

  /** Drops what is on screen. */
  clear() {
    for (const p of this.pellets) p.img.destroy();
    this.pellets = [];
  }
}
