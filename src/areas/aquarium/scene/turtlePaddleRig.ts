import * as Phaser from 'phaser';
import { PADDLE_DURATION } from './turtlePaddleMotion';
const WIDTH = 192;
const HEIGHT = 120;
const ATLAS = 'aquarium-turtle-paddle-layers';
type Point = readonly [x: number, y: number];

// The cuts follow the three visible flippers on the existing right-facing art.
// Each flipper includes a small overlap at the root, covered by the body layer.
const FLIPPERS = [
  {
    name: 'rear', pivot: [44, 64], crop: [9, 55, 50, 31], cell: [196, 0],
    cut: [[6, 59], [37, 59], [45, 63], [54, 67], [53, 74], [40, 89], [6, 89]],
    mask: [[8, 59], [35, 59], [40, 61], [47, 65], [55, 67], [57, 73], [41, 86], [8, 86]],
  },
  {
    name: 'far-front', pivot: [141, 55], crop: [123, 48, 34, 51], cell: [196, 37],
    cut: [[127, 64], [130, 57], [136, 53], [149, 51], [159, 56], [162, 100], [131, 100]],
    mask: [[129, 65], [134, 58], [139, 52], [146, 50], [154, 52], [161, 100], [132, 100], [132, 71]],
  },
  {
    name: 'near-front', pivot: [110, 60], crop: [77, 52, 54, 65], cell: [253, 0],
    cut: [[97, 70], [101, 63], [106, 59], [111, 54], [115, 57], [120, 63], [125, 67], [130, 77], [131, 119], [73, 119], [73, 79], [93, 78]],
    mask: [[99, 70], [101, 64], [106, 59], [110, 54], [114, 53], [118, 56], [122, 62], [128, 67], [131, 78], [129, 94], [112, 119], [75, 119], [77, 96], [94, 78]],
  },
] as const;

const STROKE = [
  // Fraction of cycle, rear, far foreflipper, near foreflipper (degrees).
  [0.00, 4, -17, -26],
  [0.10, 9, -22, -36],
  [0.24, -5, -9, -12],
  [0.41, -14, 21, 29],
  [0.57, -8, 25, 39],
  [0.78, -6, 24, 36],
  [0.91, 0, -7, -9],
  [1.00, 4, -17, -26],
] as const;

function trace(context: CanvasRenderingContext2D, points: readonly Point[]) {
  context.beginPath();
  for (const [x, y] of points) context.lineTo(x, y);
  context.closePath();
}

function prepareAtlas(scene: Phaser.Scene, art: string) {
  if (scene.textures.exists(ATLAS)) return;
  const source = scene.textures.get(art).getSourceImage();
  if (!(source instanceof HTMLImageElement || source instanceof HTMLCanvasElement)) throw new Error('Turtle art must be an image.');
  const atlas = scene.textures.createCanvas(ATLAS, 308, HEIGHT);
  if (!atlas) throw new Error('Cannot create turtle layers.');
  const canvas = atlas.getContext();
  canvas.drawImage(source, 0, 0, WIDTH, HEIGHT);
  canvas.globalCompositeOperation = 'destination-out';
  for (const { cut } of FLIPPERS) {
    trace(canvas, cut);
    canvas.fill();
  }
  canvas.globalCompositeOperation = 'source-over';
  atlas.add('body', 0, 0, 0, WIDTH, HEIGHT);

  for (const { name, crop: [x, y, w, h], cell: [left, top], mask } of FLIPPERS) {
    canvas.save();
    canvas.beginPath();
    canvas.rect(left, top, w, h);
    canvas.clip();
    canvas.translate(left - x, top - y);
    trace(canvas, mask);
    canvas.clip();
    canvas.drawImage(source, 0, 0, WIDTH, HEIGHT);
    canvas.restore();
    atlas.add(name, 0, left, top, w, h);
  }
  atlas.refresh();
}

export class TurtlePaddleRig {
  readonly root: Phaser.GameObjects.Container;
  private readonly limbs: Phaser.GameObjects.Image[];
  private readonly body: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene, art: string) {
    prepareAtlas(scene, art);
    this.limbs = FLIPPERS.map(({ name, pivot: [px, py], crop: [x, y, w, h] }) =>
      scene.add.image(px - WIDTH / 2, py - HEIGHT / 2, ATLAS, name).setOrigin((px - x) / w, (py - y) / h));
    this.body = scene.add.image(0, 0, ATLAS, 'body');
    this.root = scene.add.container(0, 0, [...this.limbs, this.body]);
  }

  setTint(colour: number) {
    this.body.setTint(colour);
    for (const limb of this.limbs) limb.setTint(colour);
  }

  animate(elapsed: number) {
    const progress = elapsed / PADDLE_DURATION;
    const next = Math.max(1, STROKE.findIndex(([at]) => at >= progress));
    const from = STROKE[next - 1]!;
    const to = STROKE[next]!;
    const t = (progress - from[0]) / (to[0] - from[0]);
    const ease = t * t * (3 - 2 * t);
    this.limbs.forEach((limb, index) => limb.setAngle(Phaser.Math.Linear(from[index + 1]!, to[index + 1]!, ease)));
  }
}
