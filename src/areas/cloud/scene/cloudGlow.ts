// What shines by itself on the Cloud: every flower breathes a soft halo of its own colour at night, the spring's water glitters, and
// bubbles and wisps rise from the cauldron. Small pools of Images on analytic paths.
import * as Phaser from 'phaser';
import { ensureFxTextures, FX_BUBBLE, FX_PUFF, FX_SPARK4 } from '../../../ui/world/fxTextures';
import type { PlotSprites } from './cloudFlowers';
import { CLOUD_VIEW } from './cloudView';

type Img = Phaser.GameObjects.Image;

const rand = (n: number) => {
  const s = Math.sin(n * 41.17 + 2.3) * 43758.5453;
  return s - Math.floor(s);
};
const PALE = 0xfff0c8;
const colours = new Map<string, number>();

/** The bloom's own colour: the mean of the vivid, not green pixels in the upper part of the picture. */
export function bloomColour(scene: Phaser.Scene, key: string): number {
  const known = colours.get(key);
  if (known !== undefined) return known;
  const src = scene.textures.get(key).getSourceImage() as HTMLImageElement;
  const N = 24;
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  if (!ctx || !src.width) return PALE;
  ctx.drawImage(src, 0, 0, N, N);
  const d = ctx.getImageData(0, 0, N, Math.round(N * 0.65)).data;
  let [r, g, b, w] = [0, 0, 0, 0];
  for (let i = 0; i < d.length; i += 4) {
    const [pr, pg, pb, pa] = [d[i]!, d[i + 1]!, d[i + 2]!, d[i + 3]!];
    if (pa < 120 || (pg > pr && pg > pb * 1.15)) continue;
    const k = 0.15 + (Math.max(pr, pg, pb) - Math.min(pr, pg, pb)) / 255;
    r += pr * k;
    g += pg * k;
    b += pb * k;
    w += k;
  }
  const top = Math.max(r, g, b);
  // Full brightness, a third of the way to white.
  const up = (v: number) => Math.round((v / top) * 170 + 85);
  const colour = w > 0.5 ? (up(r) << 16) | (up(g) << 8) | up(b) : PALE;
  colours.set(key, colour);
  return colour;
}

export interface GlowDeps {
  spring: Img;
  cauldron: Img;
  brewing: () => boolean;
  built: () => boolean;
  flowers: () => readonly PlotSprites[];
}

export class CloudGlow {
  private readonly glints: Img[];
  private readonly bubbles: Img[];
  private readonly wisps: Img[];

  constructor(private readonly scene: Phaser.Scene, private readonly d: GlowDeps) {
    ensureFxTextures(scene);
    const v = CLOUD_VIEW.depth;
    const make = (n: number, key: string, depth: number, add: boolean) =>
      Array.from({ length: n }, () => scene.add.image(0, 0, key).setDepth(depth).setVisible(false).setBlendMode(add ? Phaser.BlendModes.ADD : Phaser.BlendModes.NORMAL));
    this.glints = make(9, FX_SPARK4, v.building + 12, true);
    this.bubbles = make(7, FX_BUBBLE, v.building + 13, false);
    this.wisps = make(4, FX_PUFF, v.building + 12, false);
  }

  frame(night: number, share: number, t: number) {
    this.flowers(night, t);
    this.water(share, t);
    this.potion(share, t);
  }

  private flowers(night: number, t: number) {
    this.d.flowers().forEach((p, k) => {
      const h = p.halo;
      const strength = p.stage === 'ripe' ? 0.32 : p.stage === 'grow' ? 0.2 : 0;
      const alpha = strength * night * (0.8 + 0.2 * Math.sin(t * 0.9 + k * 1.9));
      if (alpha < 0.02) return void h.setVisible(false);
      const size = (p.stage === 'ripe' ? 175 : 120) * (0.96 + 0.04 * Math.sin(t * 0.7 + k));
      h.setVisible(true).setPosition(p.bed.x, p.soilY - (p.stage === 'ripe' ? 46 : 32)).setDisplaySize(size, size).setAlpha(alpha).setTint(bloomColour(this.scene, p.flower.texture.key));
    });
  }

  private water(share: number, t: number) {
    const s = this.d.spring;
    const [cx, cy, rx, ry] = [s.x, s.y - s.displayHeight * 0.4, s.displayWidth * 0.27, s.displayHeight * 0.1];
    this.glints.forEach((g, i) => {
      if (i >= share * this.glints.length) return void g.setVisible(false);
      const turn = t / (1.5 + rand(i)) + rand(i + 9);
      const n = Math.floor(turn);
      const u = turn - n;
      const a = rand(n * 3.3 + i) * 6.283;
      const far = Math.sqrt(rand(n * 1.7 + i * 5));
      const pop = Math.sin(u * Math.PI);
      const size = 6 + 11 * pop * (0.6 + 0.4 * rand(n + i));
      g.setVisible(true).setPosition(cx + Math.cos(a) * rx * far, cy + Math.sin(a) * ry * far).setDisplaySize(size, size).setAlpha(0.85 * pop).setTint(0xe6fbff);
    });
  }

  private potion(share: number, t: number) {
    const c = this.d.cauldron;
    const busy = this.d.brewing();
    const on = this.d.built() ? share * (busy ? 1 : 0.45) : 0;
    const [x0, y0, wide] = [c.x, c.y - c.displayHeight * 0.68, c.displayWidth * 0.24];
    this.bubbles.forEach((b, i) => {
      if (i >= on * this.bubbles.length) return void b.setVisible(false);
      const turn = t / (2.1 + 1.1 * rand(i)) + rand(i + 4);
      const n = Math.floor(turn);
      const u = turn - n;
      const size = (8 + 12 * rand(n + i * 3)) * Math.min(1, u * 5) * (u > 0.93 ? 1 + (u - 0.93) * 5 : 1);
      const x = x0 + (rand(n * 2.1 + i) - 0.5) * 2 * wide + Math.sin(t * 2.2 + i * 2) * 5 * u;
      b.setVisible(true).setPosition(x, y0 - 74 * u * (0.6 + 0.4 * rand(n + i))).setDisplaySize(size, size).setAlpha(u > 0.93 ? (1 - u) / 0.07 : 0.9).setTint(i % 2 ? 0xdcb8ff : 0xb9e0ff);
    });
    this.wisps.forEach((w, i) => {
      if (i >= on * this.wisps.length) return void w.setVisible(false);
      const u = (t / 5.2 + i / this.wisps.length) % 1;
      const size = 34 + 62 * u;
      w.setVisible(true).setPosition(x0 + Math.sin(u * 4 + i * 2) * 15, y0 - 6 - 95 * u).setDisplaySize(size, size * 0.9).setRotation(u * 0.8 + i).setAlpha(0.32 * Math.sin(u * Math.PI)).setTint(0xdcc0ff);
    });
  }
}
