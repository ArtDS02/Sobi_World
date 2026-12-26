// Butterflies and bees over a garden by day: code-drawn (no files), on analytic paths, so nothing is spawned and any number of frames may
// be skipped. A butterfly opens and closes its wings, drifts from flower to flower, sits a while; a bee hovers and darts. They lean with
// the wind and go home at night, in rain, snow and winter: the caller gives `amount`.
import type * as Phaser from 'phaser';
import type { WindField } from './env/windField';

type Ctx = CanvasRenderingContext2D;

function canvas(scene: Phaser.Scene, key: string, w: number, h: number, draw: (c: Ctx) => void) {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, w, h);
  if (!tex) return;
  draw(tex.getContext());
  tex.refresh();
}

/** One side of the wings (the other is its mirror), root at the left edge: a big fore wing, a round hind wing, a dark rim, two spots. */
function wing(c: Ctx, pale: string, deep: string, rim: string) {
  const shape = (draw: () => void) => {
    c.beginPath();
    draw();
    c.closePath();
    const g = c.createRadialGradient(3, 26, 2, 3, 26, 34);
    g.addColorStop(0, pale);
    g.addColorStop(1, deep);
    c.fillStyle = g;
    c.fill();
    c.lineWidth = 2.4;
    c.strokeStyle = rim;
    c.stroke();
  };
  c.lineJoin = 'round';
  shape(() => { c.moveTo(1, 28); c.bezierCurveTo(6, 32, 24, 32, 23, 42); c.bezierCurveTo(22, 51, 8, 48, 1, 31); });
  shape(() => { c.moveTo(1, 27); c.bezierCurveTo(3, 12, 16, 1, 29, 5); c.bezierCurveTo(33, 14, 27, 28, 1, 29); });
  c.fillStyle = 'rgba(255,255,255,0.85)';
  for (const [x, y, r] of [[23, 10, 2.2], [26, 15, 1.5], [17, 41, 1.8]] as const) {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  }
}

function body(c: Ctx) {
  c.strokeStyle = '#4a3328';
  c.lineWidth = 1.2;
  c.beginPath();
  c.moveTo(6, 12); c.quadraticCurveTo(4, 5, 1.5, 3);
  c.moveTo(6, 12); c.quadraticCurveTo(8, 5, 10.5, 3);
  c.stroke();
  c.fillStyle = '#5b3f30';
  c.beginPath();
  c.ellipse(6, 24, 2.4, 12, 0, 0, Math.PI * 2);
  c.fill();
}

function bee(c: Ctx) {
  c.save();
  c.beginPath();
  c.ellipse(17, 18, 11, 7.5, 0, 0, Math.PI * 2);
  c.fillStyle = '#f7c13d';
  c.fill();
  c.clip();
  c.fillStyle = '#5a3d22';
  c.fillRect(11, 8, 4, 20);
  c.fillRect(19, 8, 4, 20);
  c.fillStyle = 'rgba(255,255,255,0.35)';
  c.fillRect(4, 10, 28, 4);
  c.restore();
  c.fillStyle = '#5a3d22';
  c.beginPath();
  c.arc(28, 17, 4.6, 0, Math.PI * 2);
  c.fill();
}

const COLOURS = [['#fff1c4', '#ffb74a', '#a8622a'], ['#eaf4ff', '#7db8f5', '#3f6aa8'], ['#fff0f6', '#f48fb8', '#9c4a72'], ['#fffdf0', '#f3e27a', '#96803a']] as const;
const WING = 'flutter_wing';
const BODY = 'flutter_body';
const BEE = 'flutter_bee';
const BEE_WING = 'flutter_bee_wing';

function ensure(scene: Phaser.Scene) {
  COLOURS.forEach(([a, b, r], i) => canvas(scene, `${WING}${i}`, 34, 54, (c) => wing(c, a, b, r)));
  canvas(scene, BODY, 12, 38, body);
  canvas(scene, BEE, 34, 28, bee);
  canvas(scene, BEE_WING, 16, 20, (c) => {
    c.fillStyle = 'rgba(235,246,255,0.8)';
    c.strokeStyle = 'rgba(120,140,170,0.6)';
    c.beginPath();
    c.ellipse(8, 9, 5, 8.5, 0.25, 0, Math.PI * 2);
    c.fill();
    c.stroke();
  });
}

type Point = { x: number; y: number };
const ease = (u: number) => u * u * (3 - 2 * u);
const rand = (n: number) => {
  const s = Math.sin(n * 91.3 + 17.7) * 43758.5453;
  return s - Math.floor(s);
};

export class Flutter {
  private readonly butterflies: { left: Phaser.GameObjects.Image; right: Phaser.GameObjects.Image; body: Phaser.GameObjects.Image; size: number; pace: number }[];
  private readonly bees: { body: Phaser.GameObjects.Image; wings: Phaser.GameObjects.Image }[];

  /** `spots`: the places they visit now (flowers, crops). */
  constructor(scene: Phaser.Scene, depth: number, private readonly spots: () => readonly Point[], count = { butterflies: 5, bees: 3 }) {
    ensure(scene);
    this.butterflies = Array.from({ length: count.butterflies }, (_, i) => {
      const part = (key: string, ox: number) => scene.add.image(0, 0, key).setOrigin(ox, 0.52).setDepth(depth + i * 0.1).setVisible(false);
      const key = `${WING}${i % COLOURS.length}`;
      return { left: part(key, 0), right: part(key, 0), body: part(BODY, 0.5).setDepth(depth + i * 0.1 + 0.05), size: 0.44 + 0.14 * rand(i + 5), pace: 5.2 + 2.4 * rand(i) };
    });
    this.bees = Array.from({ length: count.bees }, (_, i) => ({
      wings: scene.add.image(0, 0, BEE_WING).setOrigin(0.4, 0.95).setDepth(depth + 1 + i * 0.1).setVisible(false),
      body: scene.add.image(0, 0, BEE).setDepth(depth + 1.05 + i * 0.1).setScale(0.62).setVisible(false),
    }));
  }

  /** The leg of its journey: it flies during `fly` of a leg and sits for the rest. */
  private on(i: number, t: number, legS: number, fly: number): Point & { flying: number; heading: number } {
    const spots = this.spots();
    const turn = t / legS + rand(i * 3.7) * 10;
    const leg = Math.floor(turn);
    const at = (k: number) => spots[Math.floor(rand(i * 57 + k * 7.31) * spots.length) % spots.length] ?? { x: 800, y: 450 };
    const [a, b] = [at(leg), at(leg + 1)];
    const u = Math.min(1, (turn - leg) / fly);
    const s = ease(u);
    const arc = Math.sin(u * Math.PI);
    return { x: a.x + (b.x - a.x) * s + arc * 46 * Math.sin(u * 7 + i), y: a.y + (b.y - a.y) * s - arc * (54 + 40 * rand(leg + i)), flying: Math.min(1, arc * 5), heading: Math.sign(b.x - a.x) || 1 };
  }

  frame(amount: number, wind: WindField, still: boolean) {
    const t = wind.time;
    this.butterflies.forEach((f, i) => {
      const on = !still && i < Math.round(amount * this.butterflies.length);
      for (const p of [f.left, f.right, f.body]) p.setVisible(on);
      if (!on) return;
      const o = this.on(i, t, 9 + 5 * rand(i + 2), 0.55);
      const w = wind.at(o.x, o.y);
      const x = o.x + w * 26 * o.flying + Math.sin(t * 2.3 + i) * 9 * o.flying;
      const y = o.y + Math.sin(t * f.pace * 1.15 + i) * 6 * o.flying;
      // Fast beats in the air; at rest the wings open and close slowly.
      const open = o.flying > 0.05 ? 0.22 + 0.78 * Math.abs(Math.sin(t * f.pace * 1.15 + i)) : 0.35 + 0.55 * (0.5 + 0.5 * Math.sin(t * 1.4 + i));
      const tilt = (0.3 * o.heading + 0.12 * Math.sin(t * 1.7 + i * 2)) * (0.35 + 0.65 * o.flying) + w * 0.2;
      const s = f.size;
      f.right.setPosition(x, y).setScale(s * open, s).setRotation(tilt);
      f.left.setPosition(x, y).setScale(-s * open, s).setRotation(tilt);
      f.body.setPosition(x, y).setScale(s).setRotation(tilt);
    });
    this.bees.forEach((b, i) => {
      const on = !still && i < Math.round(amount * this.bees.length);
      b.body.setVisible(on);
      b.wings.setVisible(on);
      if (!on) return;
      const o = this.on(i + 40, t, 5.5 + 2 * rand(i + 9), 0.4);
      const x = o.x + Math.sin(t * 5.1 + i) * 5 + Math.sin(t * 1.9 + i * 3) * 10 + wind.at(o.x, o.y) * 10;
      const y = o.y - 14 + Math.sin(t * 6.3 + i * 2) * 4;
      b.body.setPosition(x, y).setFlipX(o.heading < 0).setRotation(0.14 * o.heading * o.flying);
      b.wings.setPosition(x - 1 * o.heading, y - 1.5).setRotation(-0.5 * o.heading + Math.sin(t * 24 + i) * 0.35).setScale(0.62);
    });
  }
}
