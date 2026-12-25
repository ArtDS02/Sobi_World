// A soft light behind a creature whose colours sink into the painted ground (a purple one on the pink dusk soil): the creature's own
// outline, blurred, in a pale shade of that ground, so its shape reads at once. A creature that stands out has none.
// The pictures are made once per picture (`m2d:` keys, so the pack's clean-up removes them).
import * as Phaser from 'phaser';
import { haloOf, type Rgb } from '../../logic/map2d/foeContrast';
import { textureKey } from '../../logic/map2d/pack';
import { groundAt } from './foeGrowth';
import { packImage } from './packImage';
import { tintOf } from './sprites';

/** Longest side of the creature in the halo picture, px, and the room round it for the blur. */
const SIDE = 200;
const ROOM = 40;
const SAMPLE = 24;

type Picture = CanvasImageSource & { width: number; height: number };

/** The mean colour of what is solid in the picture, 0..1 each. */
function meanOf(picture: Picture): Rgb {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = SAMPLE;
  const c = canvas.getContext('2d', { willReadFrequently: true });
  if (!c) return [0, 0, 0];
  c.drawImage(picture, 0, 0, SAMPLE, SAMPLE);
  const { data } = c.getImageData(0, 0, SAMPLE, SAMPLE);
  const sum = [0, 0, 0];
  let solid = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3]! < 128) continue;
    solid += 1;
    for (let n = 0; n < 3; n += 1) sum[n]! += data[i + n]! / 255;
  }
  return sum.map((v) => v / Math.max(1, solid)) as [number, number, number];
}

/** The outline in white, blurred twice: it is strongest at the creature's edge and fades out with no line of its own. */
function outline(scene: Phaser.Scene, key: string, picture: Picture, k: number): boolean {
  if (scene.textures.exists(key)) return true;
  const [w, h] = [Math.round(picture.width * k), Math.round(picture.height * k)];
  const texture = scene.textures.createCanvas(key, w + 2 * ROOM, h + 2 * ROOM);
  if (!texture) return false;
  const c = texture.getContext();
  for (const [blur, alpha] of [[16, 0.8], [6, 0.55]] as const) {
    c.filter = `blur(${blur}px)`;
    c.globalAlpha = alpha;
    c.drawImage(picture, ROOM, ROOM, w, h);
  }
  c.filter = 'none';
  c.globalAlpha = 1;
  c.globalCompositeOperation = 'source-in';
  c.fillStyle = '#fff';
  c.fillRect(0, 0, w + 2 * ROOM, h + 2 * ROOM);
  texture.refresh();
  return true;
}

export interface FoeHalo {
  img: Phaser.GameObjects.Image;
  /** Its scale for a creature drawn at scale 1. */
  k: number;
}

/** The light behind `foe`, standing at `at` on a map `width` px wide; null: it stands out by itself. */
export function foeHalo(scene: Phaser.Scene, foe: Phaser.GameObjects.Image, at: { x: number; y: number }, width: number): FoeHalo | null {
  const picture = foe.texture.getSourceImage() as Picture;
  if (!picture.width || !picture.height) return null;
  const halo = haloOf(meanOf(picture), groundAt(scene, at.x, at.y, width));
  if (!halo) return null;
  const k = SIDE / Math.max(picture.width, picture.height);
  const key = textureKey(`fx-halo-${foe.texture.key}`);
  if (!outline(scene, key, picture, k)) return null;
  const img = packImage(scene, 0, 0, key).setTint(tintOf(halo.color.map((v) => Math.round(v * 255)) as [number, number, number])).setAlpha(halo.alpha);
  img.setOrigin((ROOM + foe.originX * picture.width * k) / img.width, (ROOM + foe.originY * picture.height * k) / img.height).setFlipX(foe.flipX);
  return { img, k: 1 / k };
}
