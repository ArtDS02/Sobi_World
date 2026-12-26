// The corruption that grows round a strong group on the layered 2D map (decision 045 §8), made to lie in the painted ground: the
// game's own crystal cluster cut free of its pale base, darkened into the soil with a soft contact shadow, and its veins blurred
// and faded at their ends. Both take the colour of the ground they stand on. All of it is behind and under the creature.
// The pictures are made once per map (`m2d:` keys, so the pack's clean-up removes them).
import * as Phaser from 'phaser';
import { textureKey as assetKey } from '../../../../ui/world/keys';
import type { Facing } from '../../logic/map2d/foeFacing';
import { textureKey } from '../../logic/map2d/pack';
import { NO_MARKS, type CorruptionMarks } from '../foeMarks';
import { tintOf } from './sprites';

const CRYSTAL = textureKey('fx-crystal');
const VEINS = textureKey('fx-veins');
const SIZE = 256;
/** The crystals' own outline below their middle: what lies outside it is the flat base of the source picture. */
const FOOT_LINE = [[0, 0], [256, 0], [256, 148], [214, 148], [205, 171], [192, 185], [165, 199], [150, 207], [133, 212], [110, 206], [95, 200], [72, 190], [58, 180], [49, 157], [49, 148], [0, 148]] as const;
/** Where the cluster meets the ground, a share of the picture's height. */
const FOOT = 0.79;
const VEIN_COLOR = [146, 92, 196] as const;
const VEIN_ALPHA = 0.72;

function bake(scene: Phaser.Scene, key: string, source: string, draw: (c: CanvasRenderingContext2D, picture: CanvasImageSource) => void): string | null {
  if (scene.textures.exists(key)) return key;
  if (!scene.textures.exists(assetKey(source))) return null;
  const texture = scene.textures.createCanvas(key, SIZE, SIZE);
  if (!texture) return null;
  draw(texture.getContext(), scene.textures.get(assetKey(source)).getSourceImage() as CanvasImageSource);
  texture.refresh();
  return key;
}

/** A soft oval of `color` (r,g,b): full in its middle, gone at its rim. */
function oval(c: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, color: string, alpha: number) {
  c.save();
  c.translate(x, y);
  c.scale(1, ry / rx);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, rx);
  for (const [at, k] of [[0, 1], [0.45, 0.72], [0.75, 0.24], [1, 0]] as const) g.addColorStop(at, `rgba(${color},${alpha * k})`);
  c.fillStyle = g;
  c.fillRect(-rx, -rx, 2 * rx, 2 * rx);
  c.restore();
}

function drawCrystal(c: CanvasRenderingContext2D, picture: CanvasImageSource) {
  c.save();
  c.beginPath();
  FOOT_LINE.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.clip();
  c.filter = 'blur(0.8px) saturate(0.82) brightness(1.08)';
  c.drawImage(picture, 0, 0, SIZE, SIZE);
  c.restore();
  // The outline of the source has a pale jagged fringe: the picture is worn in by its own copies, shifted.
  const own = document.createElement('canvas');
  own.width = own.height = SIZE;
  own.getContext('2d')?.drawImage(c.canvas, 0, 0);
  c.globalCompositeOperation = 'destination-in';
  for (const [x, y] of [[2, 0], [-2, 0], [0, 2], [0, -2]] as const) c.drawImage(own, x, y);
  // The foot sinks into shade, then thins out into the soil.
  c.globalCompositeOperation = 'source-atop';
  const shade = c.createLinearGradient(0, 110, 0, 212);
  shade.addColorStop(0, 'rgba(34,18,40,0)');
  shade.addColorStop(1, 'rgba(34,18,40,0.8)');
  c.fillStyle = shade;
  c.fillRect(0, 0, SIZE, SIZE);
  c.globalCompositeOperation = 'destination-out';
  oval(c, 132, 218, 112, 22, '0,0,0', 0.95);
  c.globalCompositeOperation = 'destination-over';
  oval(c, 130, 202, 74, 20, '26,14,32', 0.8);
  oval(c, 136, 204, 118, 40, '40,22,48', 0.5);
  c.globalCompositeOperation = 'source-over';
}

function drawVeins(c: CanvasRenderingContext2D, picture: CanvasImageSource) {
  for (const [blur, alpha] of [[6, 0.7], [1.6, 0.95]] as const) {
    c.filter = `blur(${blur}px)`;
    c.globalAlpha = alpha;
    c.drawImage(picture, 0, 0, SIZE, SIZE);
  }
  c.filter = 'none';
  c.globalAlpha = 1;
  // White, so the tint alone says the colour; gone towards the ends.
  c.globalCompositeOperation = 'source-in';
  c.fillStyle = '#ffffff';
  c.fillRect(0, 0, SIZE, SIZE);
  c.globalCompositeOperation = 'destination-in';
  oval(c, 128, 128, 128, 128, '0,0,0', 1);
  c.globalCompositeOperation = 'source-over';
}

/** The colour of the painted ground round (x, y), 0..1 each. */
export function groundAt(scene: Phaser.Scene, x: number, y: number, width: number): [number, number, number] {
  const image = scene.textures.get(textureKey('nen')).getSourceImage() as CanvasImageSource & { width: number };
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 8;
  const c = canvas.getContext('2d', { willReadFrequently: true });
  if (!c || !image.width) return [0.5, 0.5, 0.5];
  const k = image.width / width;
  c.drawImage(image, Math.max(0, x - 90) * k, Math.max(0, y - 50) * k, 180 * k, 80 * k, 0, 0, 8, 8);
  const { data } = c.getImageData(0, 0, 8, 8);
  const sum = [0, 0, 0];
  for (let i = 0; i < data.length; i += 4) for (let n = 0; n < 3; n += 1) sum[n]! += data[i + n]! / (64 * 255);
  return sum as [number, number, number];
}

/** `color` in the light of the ground: partly its hue, and darker where it is dark. */
function toned(color: readonly [number, number, number], ground: readonly [number, number, number], hue: number): number {
  const mean = Math.max(0.05, (ground[0] + ground[1] + ground[2]) / 3);
  const light = Math.min(1, 0.6 + mean * 0.85);
  return tintOf(color.map((v, i) => Math.min(255, Math.round(v * light * (1 - hue + hue * (ground[i]! / mean))))) as [number, number, number]);
}

/** One more cluster of the corruption, `size` px tall, in the light of the ground at `at` (null while its picture is missing). */
export function crystal(scene: Phaser.Scene, at: { x: number; y: number }, size: number, width: number): Phaser.GameObjects.Image | null {
  const key = bake(scene, CRYSTAL, 'fx_corrupt_spikes', drawCrystal);
  return key ? scene.add.image(0, 0, key).setOrigin(0.5, FOOT).setDisplaySize(size, size).setTint(toned([255, 255, 255], groundAt(scene, at.x, at.y, width), 0.4)) : null;
}

/** What grows at a group standing at `at`, `height` px tall: veins from corruption 3, a cluster from 4, a second at 5. `width`: the map's. */
export function growthMarks(scene: Phaser.Scene, corruption: number, at: { x: number; y: number }, height: number, ratio: number, width: number): CorruptionMarks {
  if (corruption < 3) return NO_MARKS;
  const ground = groundAt(scene, at.x, at.y, width);
  const veinsKey = bake(scene, VEINS, 'fx_corrupt_veins', drawVeins);
  const veins = veinsKey ? scene.add.image(0, 0, veinsKey).setDisplaySize(height * ratio * 1.35, height * 0.44).setTint(toned(VEIN_COLOR, ground, 0.35)) : null;
  const spikes: Phaser.GameObjects.Image[] = [];
  const crystal = corruption >= 4 ? bake(scene, CRYSTAL, 'fx_corrupt_spikes', drawCrystal) : null;
  if (crystal)
    for (const size of corruption >= 5 ? [0.46, 0.34] : [0.46])
      spikes.push(scene.add.image(0, 0, crystal).setOrigin(0.5, FOOT).setDisplaySize(height * size, height * size).setFlipX(spikes.length > 0).setTint(toned([255, 255, 255], ground, 0.4)));
  return { veins, spikes };
}

/** Lays the marks once (a group never moves): the veins flat under its feet, both clusters on the ground behind its body. */
export function placeGrowth(marks: CorruptionMarks, at: { x: number; y: number }, width: number, height: number, face: Facing) {
  const back = face === 'left' ? 1 : -1;
  marks.veins?.setPosition(at.x, at.y + 2).setDepth(at.y - 1.7);
  marks.spikes[0]?.setPosition(at.x + back * width * 0.35, at.y - height * 0.11).setDepth(at.y - 1.4);
  marks.spikes[1]?.setPosition(at.x - back * width * 0.3, at.y - height * 0.15).setDepth(at.y - 1.5);
}

/** The veins' slow pulse, `pulse` -1..1. */
export const pulseGrowth = (marks: CorruptionMarks, pulse: number) => void marks.veins?.setAlpha(VEIN_ALPHA + 0.08 * pulse);
