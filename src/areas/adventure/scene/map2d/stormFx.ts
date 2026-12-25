// The lightning of a storm map (logic/map2d/strikes.ts): a forked bolt out of the sky into the clouds round the islands, the light it
// throws where it lands and a faint light over the whole view. The clouds' own inner flashes are the water shader's (waterShoreGlsl.ts).
import * as Phaser from 'phaser';
import { rand } from '../../logic/map2d/fxMotion';
import { DEPTH } from '../../logic/map2d/layers';
import { textureKey } from '../../logic/map2d/pack';
import { strikeAt } from '../../logic/map2d/strikes';
import type { WaterCell } from '../../logic/map2d/water';
import { FX_KEYS } from './fxTextures';

const SHAPES = 4;
const SIZE = { w: 256, h: 640 } as const;
const boltKey = (i: number) => textureKey(`fx-bolt-${i}`);
/** Never this near the party (px): a bolt is weather, not a threat. */
const CLEAR = 170;

type Point = readonly [number, number];

/** A jagged way from `a` to `b`: broken again and again at its middle. */
function jagged(a: Point, b: Point, wide: number, salt: number): Point[] {
  let way: Point[] = [a, b];
  for (let step = 0, off = wide; step < 6; step += 1, off *= 0.54) {
    way = way.flatMap((p, i) => {
      const n = way[i + 1];
      if (!n) return [p];
      const push = (rand(i + step * 97, salt) - 0.5) * 2 * off;
      return [p, [(p[0] + n[0]) / 2 + push, (p[1] + n[1]) / 2 + push * 0.18] as const];
    });
  }
  return way;
}

function paint(c: CanvasRenderingContext2D, salt: number) {
  const main = jagged([SIZE.w * (0.35 + 0.3 * rand(salt, 1)), 0], [SIZE.w / 2, SIZE.h - 10], 52, salt);
  const forks = [0.24, 0.45, 0.66].map((at, i) => {
    const from = main[Math.floor(main.length * at)]!;
    const side = rand(salt + i, 5) < 0.5 ? -1 : 1;
    const to: Point = [Math.min(SIZE.w - 14, Math.max(14, from[0] + side * (50 + 46 * rand(salt + i, 6)))), Math.min(SIZE.h - 30, from[1] + 90 + 90 * rand(salt + i, 7))];
    return jagged(from, to, 18, salt + 10 + i);
  });
  // It thins toward its foot, so it is drawn piece by piece.
  const line = (c: CanvasRenderingContext2D, way: readonly Point[], width: number, color: string) => {
    c.lineCap = c.lineJoin = 'round';
    c.strokeStyle = color;
    for (let i = 1; i < way.length; i += 1) {
      c.lineWidth = width * (1 - 0.6 * (i / way.length));
      c.beginPath();
      c.moveTo(...way[i - 1]!);
      c.lineTo(...way[i]!);
      c.stroke();
    }
  };
  // Blurred once as a whole: a blur for every little piece stopped the game for up to 3 s when a storm map opened.
  const soft = (blur: number, times: number, draw: (to: CanvasRenderingContext2D) => void) => {
    const sharp = document.createElement('canvas');
    sharp.width = SIZE.w;
    sharp.height = SIZE.h;
    draw(sharp.getContext('2d')!);
    c.filter = `blur(${blur}px)`;
    for (let i = 0; i < times; i += 1) c.drawImage(sharp, 0, 0);
    c.filter = 'none';
  };
  soft(9, 2, (to) => line(to, main, 15, 'rgb(105,115,255)'));
  soft(3, 1, (to) => {
    line(to, main, 7, 'rgb(165,175,255)');
    for (const f of forks) line(to, f, 4, 'rgb(130,140,255)');
  });
  line(c, main, 3.4, 'rgb(250,250,255)');
  for (const f of forks) line(c, f, 1.7, 'rgb(225,228,255)');
}

export class StormFx {
  private readonly bolt: Phaser.GameObjects.Image;
  private readonly glow: Phaser.GameObjects.Image;
  private readonly sky: Phaser.GameObjects.Rectangle;
  private slot = -1;
  private hit: { x: number; y: number } | null = null;

  constructor(scene: Phaser.Scene, private readonly cells: readonly WaterCell[]) {
    for (let i = 0; i < SHAPES; i += 1) {
      if (scene.textures.exists(boltKey(i))) continue;
      const texture = scene.textures.createCanvas(boltKey(i), SIZE.w, SIZE.h);
      if (!texture) continue;
      paint(texture.getContext(), 300 + i * 31);
      texture.refresh();
    }
    const add = Phaser.BlendModes.ADD;
    this.sky = scene.add.rectangle(0, 0, 1, 1, 0xaab4ff).setOrigin(0).setBlendMode(add).setDepth(DEPTH.motes + 30).setVisible(false);
    this.glow = scene.add.image(0, 0, FX_KEYS.soft).setTint(0x98a2ff).setBlendMode(add).setDepth(DEPTH.motes + 31).setVisible(false);
    this.bolt = scene.add.image(0, 0, boltKey(0)).setOrigin(0.5, (SIZE.h - 10) / SIZE.h).setBlendMode(add).setDepth(DEPTH.motes + 32).setVisible(false);
  }

  frame(view: Phaser.Geom.Rectangle, party: { x: number; y: number }, time: number) {
    const s = strikeAt(time);
    if (!s) {
      this.hide();
      return;
    }
    if (s.slot !== this.slot) {
      this.slot = s.slot;
      this.hit = this.place(view, party, s.slot);
      this.bolt.setTexture(boltKey(s.slot % SHAPES)).setFlipX(rand(s.slot, 73) < 0.5);
    }
    this.sky.setPosition(view.x, view.y).setSize(view.width, view.height).setAlpha(0.1 * s.glow).setVisible(true);
    const { hit } = this;
    this.bolt.setVisible(hit !== null);
    this.glow.setVisible(hit !== null);
    if (!hit) return;
    // It comes down from above the picture, never out of thin air in the middle of it.
    const tall = Math.max(300, hit.y - view.y + 50);
    this.bolt.setPosition(hit.x, hit.y).setDisplaySize(Math.min(270, Math.max(150, tall * 0.4)), tall).setAlpha(s.bolt);
    this.glow.setPosition(hit.x, hit.y).setDisplaySize(330, 200).setAlpha(0.75 * s.glow);
  }

  /** A cloud in view and clear of the party; none in view: only the sky lights up. */
  private place(view: Phaser.Geom.Rectangle, party: { x: number; y: number }, slot: number): { x: number; y: number } | null {
    const seen = this.cells.filter((c) => c.x > view.x + 30 && c.x < view.right - 30 && c.y > view.y + 90 && c.y < view.bottom - 20 && Math.hypot(c.x - party.x, c.y - party.y) > CLEAR);
    const c = seen[Math.floor(rand(slot, 75) * seen.length)];
    return c ? { x: c.x + c.w / 2, y: c.y + c.h / 2 } : null;
  }

  hide() {
    for (const o of [this.bolt, this.glow, this.sky]) if (o.visible) o.setVisible(false);
  }

  destroy() {
    for (const o of [this.bolt, this.glow, this.sky]) o.destroy();
  }
}
