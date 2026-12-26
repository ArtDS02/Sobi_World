// Loose things riding the wind: petals in spring, leaves in autumn (a few in summer), sunlit pollen. Pooled Images on analytic paths
// that wrap round the view, so there is no spawning, no garbage and any number of frames can be skipped. What tells of wind is that
// they all speed up, tilt and lift together in a gust.
import * as Phaser from 'phaser';
import type { SeasonId } from '../../../core/config/seasons';
import { fxRng } from '../fxLevel';
import type { WindField } from './windField';

const KEYS = { blade: 'env_leaf_blade', maple: 'env_leaf_maple', petal: 'env_petal', mote: 'env_mote' } as const;
type Shape = keyof typeof KEYS;

interface Kind {
  shape: Shape;
  count: number;
  /** Display size far and near (px), fall speed (px/s) and how much of the wind it takes. */
  size: readonly [number, number];
  fall: number;
  ride: number;
  alpha: number;
  tints: readonly number[];
}

const POLLEN: Kind = { shape: 'mote', count: 26, size: [5, 10], fall: -5, ride: 0.28, alpha: 0.75, tints: [0xfff3b8, 0xffe9a0] };

const LITTER: Record<SeasonId, readonly Kind[]> = {
  spring: [
    { shape: 'petal', count: 30, size: [9, 17], fall: 30, ride: 0.75, alpha: 0.95, tints: [0xffc4da, 0xffdbe8, 0xffb0cc] },
    POLLEN,
  ],
  summer: [
    { shape: 'blade', count: 6, size: [11, 18], fall: 26, ride: 0.8, alpha: 0.9, tints: [0x8fc65a, 0xb2d873] },
    POLLEN,
  ],
  autumn: [
    { shape: 'maple', count: 16, size: [14, 27], fall: 38, ride: 0.85, alpha: 0.96, tints: [0xd9572b, 0xe8892f, 0xc23f2a, 0xf0b440] },
    { shape: 'blade', count: 16, size: [12, 21], fall: 34, ride: 0.95, alpha: 0.95, tints: [0xd88a35, 0xb8642c, 0xe3a83c] },
  ],
  winter: [],
};

/** Beyond the view on each side before a piece comes round again. */
const MARGIN = 60;

interface Piece {
  img: Phaser.GameObjects.Image;
  kind: Kind;
  x: number;
  y: number;
  near: number;
  phase: number;
}

const wrap = (v: number, from: number, length: number) => from + ((((v - from) % length) + length) % length);

export class EnvLitter {
  private pieces: Piece[] = [];
  private season: SeasonId | null = null;

  constructor(private readonly scene: Phaser.Scene, private readonly depth: number, private readonly seed: number) {
    ensureLitterTextures(scene);
  }

  private build(season: SeasonId) {
    if (season === this.season) return;
    this.season = season;
    for (const p of this.pieces) p.img.destroy();
    const rng = fxRng(this.seed);
    this.pieces = LITTER[season].flatMap((kind) =>
      Array.from({ length: kind.count }, (_, i) => {
        const near = rng.next() ** 1.6;
        const img = this.scene.add.image(0, 0, KEYS[kind.shape]).setDepth(this.depth + near).setTint(kind.tints[i % kind.tints.length]!);
        if (kind.shape === 'mote') img.setBlendMode(Phaser.BlendModes.ADD);
        return { img, kind, x: rng.next() * 4000, y: rng.next() * 4000, near, phase: rng.next() };
      }),
    );
  }

  /** `amount` 0..1 of them show; `bright` 1 by day, 0 at night (pollen only shows in sunlight). */
  frame(season: SeasonId, amount: number, bright: number, view: Phaser.Geom.Rectangle, wind: WindField) {
    this.build(season);
    const t = wind.time;
    const n = this.pieces.length;
    this.pieces.forEach(({ img, kind, x, y, near, phase }, i) => {
      const mote = kind.shape === 'mote';
      const alpha = kind.alpha * (0.72 + 0.28 * near) * (mote ? bright * (0.45 + 0.55 * Math.sin(t * 0.7 + phase * 40)) : 1);
      if ((i * 0.618) % 1 >= amount || alpha <= 0.02 || n === 0) return void img.setVisible(false);
      const pace = 0.55 + 0.45 * near;
      const rock = t * (0.8 + phase) + phase * 40;
      const w = wind.at(img.x, img.y);
      const px = wrap(x + wind.drift * kind.ride * pace + Math.sin(rock) * (mote ? 12 : 26), view.x - MARGIN, view.width + MARGIN * 2);
      const py = wrap(y + t * kind.fall * pace + Math.cos(rock * 0.8) * (mote ? 9 : 14), view.y - MARGIN, view.height + MARGIN * 2);
      const size = kind.size[0] + (kind.size[1] - kind.size[0]) * near;
      const k = size / img.width;
      img.setVisible(true).setPosition(px, py).setAlpha(alpha);
      if (mote) return void img.setScale(k);
      // It turns over as it falls: thin, then wide; in a gust it streams along the wind.
      const flip = 0.28 + 0.72 * Math.abs(Math.cos(rock * 1.35 + phase * 9));
      img.setScale(k, k * flip).setRotation(phase * 6.28 + Math.sin(rock) * 0.7 + t * (phase - 0.5) * 0.9 + w * 0.6);
    });
  }

  hide() {
    for (const p of this.pieces) p.img.setVisible(false);
  }

  destroy() {
    for (const p of this.pieces) p.img.destroy();
    this.pieces = [];
  }
}

type Ctx = CanvasRenderingContext2D;

function canvas(scene: Phaser.Scene, key: string, w: number, h: number, draw: (c: Ctx) => void) {
  if (scene.textures.exists(key)) return;
  const texture = scene.textures.createCanvas(key, w, h);
  if (!texture) return;
  draw(texture.getContext());
  texture.refresh();
}

/** A blade with a lit half, a shaded half and a stalk. */
function blade(c: Ctx) {
  const half = (bulge: number, shade: number) => {
    c.fillStyle = `rgb(${shade},${shade},${shade})`;
    c.beginPath();
    c.moveTo(6, 17);
    c.bezierCurveTo(15, 17 + bulge, 32, 17 + bulge * 1.1, 46, 13);
    c.quadraticCurveTo(27, 14, 6, 17);
    c.fill();
  };
  half(-18, 255);
  half(15, 186);
  c.strokeStyle = 'rgb(130,130,130)';
  c.lineWidth = 1.5;
  c.beginPath();
  c.moveTo(1, 19);
  c.quadraticCurveTo(22, 14, 45, 13);
  c.stroke();
}

/** Five pointed lobes on a stalk, one side a tone darker, veins drawn in. */
function maple(c: Ctx) {
  const tips: readonly (readonly [number, number])[] = [[-90, 23], [-38, 22], [-142, 22], [14, 17], [166, 17]];
  const outline = () => {
    c.beginPath();
    const order = [...tips].sort((a, b) => a[0] - b[0]);
    order.forEach(([deg, r], i) => {
      const a = (deg * Math.PI) / 180;
      const next = order[(i + 1) % order.length]!;
      const mid = i === order.length - 1 ? Math.PI / 2 : (((deg + next[0]) / 2) * Math.PI) / 180;
      if (i === 0) c.moveTo(24 + Math.cos(a - 0.35) * r * 0.62, 25 + Math.sin(a - 0.35) * r * 0.62);
      c.lineTo(24 + Math.cos(a - 0.13) * r * 0.72, 25 + Math.sin(a - 0.13) * r * 0.72);
      c.lineTo(24 + Math.cos(a) * r, 25 + Math.sin(a) * r);
      c.lineTo(24 + Math.cos(a + 0.13) * r * 0.72, 25 + Math.sin(a + 0.13) * r * 0.72);
      c.lineTo(24 + Math.cos(mid) * 8, 25 + Math.sin(mid) * 8);
    });
    c.closePath();
  };
  c.lineJoin = 'round';
  outline();
  c.fillStyle = '#ffffff';
  c.strokeStyle = '#ffffff';
  c.lineWidth = 2;
  c.fill();
  c.stroke();
  c.save();
  outline();
  c.clip();
  c.fillStyle = 'rgba(90,90,90,0.35)';
  c.fillRect(24, 0, 24, 48);
  c.restore();
  c.strokeStyle = 'rgba(95,95,95,0.6)';
  c.lineWidth = 1.2;
  for (const [deg, r] of tips) {
    const a = (deg * Math.PI) / 180;
    c.beginPath();
    c.moveTo(24, 27);
    c.lineTo(24 + Math.cos(a) * r * 0.8, 25 + Math.sin(a) * r * 0.8);
    c.stroke();
  }
  c.strokeStyle = 'rgb(150,150,150)';
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(24, 27);
  c.quadraticCurveTo(25, 38, 29, 46);
  c.stroke();
}

/** A cupped petal, notched at the tip, darker toward its base. */
function petal(c: Ctx) {
  const g = c.createLinearGradient(4, 16, 32, 12);
  g.addColorStop(0, 'rgb(196,196,196)');
  g.addColorStop(0.55, 'rgb(250,250,250)');
  g.addColorStop(1, 'rgb(255,255,255)');
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(3, 15);
  c.bezierCurveTo(8, 1, 24, 0, 33, 8);
  c.lineTo(29, 13);
  c.lineTo(33, 17);
  c.bezierCurveTo(24, 27, 9, 26, 3, 15);
  c.fill();
}

function mote(c: Ctx) {
  const g = c.createRadialGradient(16, 16, 0, 16, 16, 16);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.16, 'rgba(255,255,255,0.9)');
  g.addColorStop(0.36, 'rgba(255,255,255,0.25)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g;
  c.fillRect(0, 0, 32, 32);
}

export function ensureLitterTextures(scene: Phaser.Scene) {
  canvas(scene, KEYS.blade, 48, 34, blade);
  canvas(scene, KEYS.maple, 48, 48, maple);
  canvas(scene, KEYS.petal, 36, 28, petal);
  canvas(scene, KEYS.mote, 32, 32, mote);
}
