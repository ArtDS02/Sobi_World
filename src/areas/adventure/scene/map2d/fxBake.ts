// Pictures the effects read that the pack does not have, made once when the map is built from the pack's own pictures (all
// `m2d:` keys, so the pack's clean-up removes them): what a puzzle stone lights up (its lit picture minus its unlit one), a
// pillar of light whose painted sheet lets the ground behind through, and the places on a gate where a leaf can grow.
import * as Phaser from 'phaser';
import { rand } from '../../logic/map2d/fxMotion';
import type { Rgb } from '../../logic/map2d/fxPresets';
import type { Spot4 } from '../../logic/map2d/fxSpots';
import { textureKey, type PackObject } from '../../logic/map2d/pack';

/** Pairs of sides a crack is looked at from (px), and the share of a stone picture that is crack once somebody painted them in. */
const CRACK_SIDES = [[4, 0], [0, 4], [3, 3], [3, -3]] as const;
const CRACKED = 0.025;

const smooth = (from: number, to: number, v: number) => {
  const k = Math.min(1, Math.max(0, (v - from) / (to - from)));
  return k * k * (3 - 2 * k);
};

/** A copy of the pixels of a picture, stretched to `size` when given. */
function pixels(scene: Phaser.Scene, key: string, size?: { width: number; height: number }): ImageData | null {
  const source = scene.textures.get(key).getSourceImage() as CanvasImageSource & { width: number; height: number };
  const { width, height } = size ?? source;
  if (!width || !height) return null;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const c = canvas.getContext('2d', { willReadFrequently: true });
  if (!c) return null;
  c.drawImage(source, 0, 0, width, height);
  return c.getImageData(0, 0, width, height);
}

function publish(scene: Phaser.Scene, key: string, data: ImageData): string {
  const texture = scene.textures.createCanvas(key, data.width, data.height);
  texture?.getContext().putImageData(data, 0, 0);
  texture?.refresh();
  return key;
}

/**
 * What shines on a puzzle stone once lit, in its painted colours: where the lit picture is brighter than the unlit one, near
 * `spot`. A stone painted the same both ways (the water wheel) shines along its own raised strokes in `color` instead.
 */
export function litMarks(scene: Phaser.Scene, id: string, offKey: string, onKey: string, spot: Spot4, color: Rgb): string {
  const key = textureKey(`fx-lit-${id}`);
  if (scene.textures.exists(key)) return key;
  const off = pixels(scene, offKey);
  const on = off && pixels(scene, onKey, off);
  if (!off || !on) return onKey;
  const { width: w, height: h } = off;
  const near = (x: number, y: number) => 1 - smooth(0.95, 1.3, Math.hypot((x / w - spot.cx) / spot.rx, (y / h - spot.cy) / spot.ry));
  const out = new ImageData(w, h);
  let sum = 0;
  for (let y = 0; y < h; y += 1)
    for (let x = 0; x < w; x += 1) {
      const i = (y * w + x) * 4;
      const more = Math.max(on.data[i]! - off.data[i]!, on.data[i + 1]! - off.data[i + 1]!, on.data[i + 2]! - off.data[i + 2]!);
      const a = smooth(20, 80, more) * smooth(200, 250, off.data[i + 3]!) * near(x, y);
      sum += a;
      // The paint of the light, as bright as it can be in its own hue.
      const top = Math.max(1, on.data[i]!, on.data[i + 1]!, on.data[i + 2]!);
      for (let c = 0; c < 3; c += 1) out.data[i + c] = (on.data[i + c]! / top) * 255;
      out.data[i + 3] = a * 255;
    }
  if (sum < w * h * 0.004)
    for (let y = 3; y < h - 3; y += 1)
      for (let x = 3; x < w - 3; x += 1) {
        const i = (y * w + x) * 4;
        const at = (k: number) => on.data[k]! + on.data[k + 1]! + on.data[k + 2]!;
        const raised = at(i) - (at(i - 12) + at(i + 12) + at(i - 12 * w) + at(i + 12 * w)) / 4;
        for (let c = 0; c < 3; c += 1) out.data[i + c] = color[c]!;
        out.data[i + 3] = smooth(14, 90, raised) * smooth(200, 250, on.data[i + 3]!) * near(x, y) * 255;
      }
  return publish(scene, key, out);
}

/**
 * The picture of a pillar of light with its painted sheet thinned: the two slabs as they are painted open, and between them the
 * sheet, clear at both sides and half clear in the middle, so no hard edge is left.
 */
export function softPillar(scene: Phaser.Scene, shut: PackObject, open: PackObject, spot: Spot4): string {
  const key = textureKey(`fx-soft-${shut.file}`);
  if (scene.textures.exists(key)) return key;
  const data = pixels(scene, textureKey(shut.file));
  const slabs = pixels(scene, textureKey(open.file));
  if (!data || !slabs) return textureKey(shut.file);
  const { width: w, height: h } = data;
  const [dx, dy] = [Math.round(open.ax - shut.ax), Math.round(open.ay - shut.ay)];
  for (let y = 0; y < h; y += 1)
    for (let x = 0; x < w; x += 1) {
      if (Math.abs((y / h - spot.cy) / spot.ry) > 1.25) continue;
      const i = (y * w + x) * 4;
      const [u, v] = [Math.min(slabs.width - 1, Math.max(0, x + dx)), Math.min(slabs.height - 1, Math.max(0, y + dy))];
      const j = (v * slabs.width + u) * 4;
      const stone = slabs.data[j + 3]! / 255;
      const sheet = (data.data[i + 3]! / 255) * 0.55 * (1 - smooth(0.25, 0.92, Math.abs((x / w - spot.cx) / spot.rx))) * (1 - stone);
      const a = stone + sheet;
      for (let c = 0; c < 3; c += 1) data.data[i + c] = a > 0 ? (slabs.data[j + c]! * stone + data.data[i + c]! * sheet) / a : 0;
      data.data[i + 3] = a * 255;
    }
  return publish(scene, key, data);
}

/** Whether the stones of a picture already show painted cracks (thin near-black lines with lighter stone on both sides). */
export function hasCracks(scene: Phaser.Scene, key: string): boolean {
  const data = pixels(scene, key);
  if (!data) return false;
  const { width: w, height: h, data: d } = data;
  const luma = (x: number, y: number) => {
    const i = (y * w + x) * 4;
    return (0.3 * d[i]! + 0.59 * d[i + 1]! + 0.11 * d[i + 2]!) / 255;
  };
  let [stone, cracks] = [0, 0];
  for (let y = 8; y < h - 8; y += 1)
    for (let x = 8; x < w - 8; x += 1) {
      const i = (y * w + x) * 4;
      if ([i, i + 32, i - 32, i + 32 * w, i - 32 * w].some((k) => d[k + 3]! < 240)) continue;
      stone += 1;
      const own = luma(x, y);
      if (own < 0.12 && CRACK_SIDES.some(([a, b]) => Math.min(luma(x + a, y + b), luma(x - a, y - b)) - own > 0.08)) cracks += 1;
    }
  return cracks > stone * CRACKED;
}

/** Up to `count` places on the solid part of a picture (shares of it), spread out, the first ones along its upper and side edges. */
export function growthSpots(scene: Phaser.Scene, key: string, count: number, seed: number, foot: number): { x: number; y: number; rim: boolean }[] {
  const data = pixels(scene, key);
  if (!data) return [];
  const { width: w, height: h } = data;
  const solid = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h && data.data[(Math.floor(y) * w + Math.floor(x)) * 4 + 3]! > 215;
  const out: { x: number; y: number; rim: boolean }[] = [];
  const want = Math.ceil(count * 0.55);
  const apart = Math.sqrt((w * h) / count) * 0.45;
  for (let i = 0; i < count * 60 && out.length < count; i += 1) {
    const [x, y] = [rand(i, seed) * w, rand(i, seed + 1) * h * foot * 0.94];
    if (!solid(x, y)) continue;
    const rim = !solid(x, y - 7) || !solid(x - 7, y) || !solid(x + 7, y);
    if (rim !== out.length < want && i < count * 45) continue;
    if (out.some((o) => Math.hypot(o.x * w - x, o.y * h - y) < apart)) continue;
    out.push({ x: x / w, y: y / h, rim });
  }
  return out;
}
