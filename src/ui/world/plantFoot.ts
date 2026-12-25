// Where a plant picture stands: its painted box and the point it is planted by, measured once per texture. Soil-free crop
// art ends at the stem, so the scene plants each picture by that point instead of by the middle of its canvas. A plant
// that sprawls along the ground (a broad foot) is centred by its whole width.
import type * as Phaser from 'phaser';

const ALPHA_MIN = 60;
/** The lowest share of the painted height read as the foot. */
const BAND = 0.06;
/** A foot wider than this share of the painted width sprawls. */
const SPRAWL = 0.62;

export interface PlantFoot {
  /** The planting point, texture px: x of the stem (or the middle), y just under the lowest painted pixel. */
  x: number;
  bottom: number;
  /** Width of what touches the ground, texture px. */
  foot: number;
}

/** The foot of a `width` × `height` picture given its alpha at (x, y); null when nothing is painted. Pure. */
export function footOfAlpha(width: number, height: number, alpha: (x: number, y: number) => number, sprawls = false): PlantFoot | null {
  let x0 = width;
  let x1 = -1;
  let y0 = height;
  let y1 = -1;
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++)
      if (alpha(x, y) > ALPHA_MIN) {
        x0 = Math.min(x0, x);
        x1 = Math.max(x1, x);
        y0 = Math.min(y0, y);
        y1 = Math.max(y1, y);
      }
  if (x1 < 0) return null;
  const band = Math.max(3, Math.round((y1 - y0) * BAND));
  let left = width;
  let right = -1;
  let sum = 0;
  let count = 0;
  for (let y = Math.max(0, y1 - band); y <= y1; y++)
    for (let x = 0; x < width; x++)
      if (alpha(x, y) > ALPHA_MIN) {
        left = Math.min(left, x);
        right = Math.max(right, x);
        sum += x;
        count++;
      }
  const painted = x1 - x0 + 1;
  const broad = sprawls || (right - left + 1) / painted > SPRAWL;
  return { x: broad ? (x0 + x1 + 1) / 2 : sum / count + 0.5, bottom: y1 + 1, foot: broad ? painted : right - left + 1 };
}

const cache = new Map<string, PlantFoot>();

/** The foot of texture `key`; the middle of the canvas bottom if the picture cannot be read. */
export function plantFoot(scene: Phaser.Scene, key: string, sprawls = false): PlantFoot {
  const id = `${key}:${sprawls}`;
  const hit = cache.get(id);
  if (hit) return hit;
  const frame = scene.textures.getFrame(key);
  const plain: PlantFoot = { x: (frame?.width ?? 1) / 2, bottom: frame?.height ?? 1, foot: 0 };
  const source = frame?.source.image as CanvasImageSource | undefined;
  if (!frame || !source) return plain;
  const canvas = document.createElement('canvas');
  canvas.width = frame.cutWidth;
  canvas.height = frame.cutHeight;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return plain;
  ctx.drawImage(source, frame.cutX, frame.cutY, frame.cutWidth, frame.cutHeight, 0, 0, frame.cutWidth, frame.cutHeight);
  const { data, width, height } = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const foot = footOfAlpha(width, height, (x, y) => data[(y * width + x) * 4 + 3]!, sprawls) ?? plain;
  cache.set(id, foot);
  return foot;
}
