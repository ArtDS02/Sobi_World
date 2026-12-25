// A contact shadow that follows a sprite's own foot line (owner review of the Garden style trial): short, leaning
// down-right (the light comes from the top left) and tinted like shaded grass. Baked once per texture from its alpha;
// no art file, works without WebGL.
import type * as Phaser from 'phaser';

const ALPHA_MIN = 150;
/** Room around the sprite for the lean and the soft edge, texture px. */
export const CONTACT_PAD = 12;
const ABOVE = 3;
const BELOW = 7;
const LEAN = [
  [0, 0],
  [2, 1],
  [4, 2],
] as const;
const BLUR = 2;
const STRENGTH = 0.42;
const GRASS_TINT = 0x4e621c;

/**
 * The shadow's coverage (0-1) for a `width` × `height` sprite, on a canvas `CONTACT_PAD` larger on every side. Only
 * columns whose lowest pixel is within `reach` (share of the height) of the sprite's bottom touch the ground. Pure.
 */
export function contactMask(width: number, height: number, alpha: (x: number, y: number) => number, reach: number): Float32Array {
  const w = width + CONTACT_PAD * 2;
  const h = height + CONTACT_PAD * 2;
  const low = Array.from({ length: width }, (_, x) => {
    for (let y = height - 1; y >= 0; y--) if (alpha(x, y) > ALPHA_MIN) return y;
    return -1;
  });
  const bottom = Math.max(...low);
  const hard = new Float32Array(w * h);
  low.forEach((l, x) => {
    if (l < 0 || l < bottom - height * reach) return;
    for (let d = -ABOVE; d <= BELOW; d++) {
      const a = STRENGTH * (d <= 1 ? 1 : 1 - (d - 1) / BELOW);
      for (const [ox, oy] of LEAN) {
        const px = CONTACT_PAD + x + ox;
        const py = CONTACT_PAD + l + d + oy;
        if (px < w && py >= 0 && py < h) hard[py * w + px] = Math.max(hard[py * w + px]!, a);
      }
    }
  });
  const soft = new Float32Array(w * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      let sum = 0;
      let n = 0;
      for (let dy = -BLUR; dy <= BLUR; dy++)
        for (let dx = -BLUR; dx <= BLUR; dx++) {
          const xx = x + dx;
          const yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
          sum += hard[yy * w + xx]!;
          n++;
        }
      soft[y * w + x] = sum / n;
    }
  return soft;
}

/** The texture key of the contact shadow of texture `key`, baking it the first time; null if the art cannot be read. */
export function contactShadowKey(scene: Phaser.Scene, key: string, reach: number, tint = GRASS_TINT): string | null {
  const made = `fx_contact_${key}_${reach}_${tint.toString(16)}`;
  if (scene.textures.exists(made)) return made;
  const frame = scene.textures.getFrame(key);
  const source = frame?.source.image as CanvasImageSource | undefined;
  if (!frame || !source) return null;
  const read = document.createElement('canvas');
  read.width = frame.cutWidth;
  read.height = frame.cutHeight;
  const rc = read.getContext('2d', { willReadFrequently: true });
  if (!rc) return null;
  rc.drawImage(source, frame.cutX, frame.cutY, frame.cutWidth, frame.cutHeight, 0, 0, frame.cutWidth, frame.cutHeight);
  const art = rc.getImageData(0, 0, read.width, read.height).data;
  const mask = contactMask(read.width, read.height, (x, y) => art[(y * read.width + x) * 4 + 3]!, reach);
  const tex = scene.textures.createCanvas(made, read.width + CONTACT_PAD * 2, read.height + CONTACT_PAD * 2);
  if (!tex) return null;
  const c = tex.getContext();
  const out = c.createImageData(tex.width, tex.height);
  const rgb = [(tint >> 16) & 0xff, (tint >> 8) & 0xff, tint & 0xff];
  mask.forEach((a, i) => out.data.set([...rgb, Math.round(a * 255)], i * 4));
  c.putImageData(out, 0, 0);
  tex.refresh();
  return made;
}

/** Puts `shadow` under `img`: same place, scale and origin point, hidden while the art cannot be read. */
export function followContactShadow(shadow: Phaser.GameObjects.Image, img: Phaser.GameObjects.Image, reach: number, tint = GRASS_TINT) {
  const key = img.visible ? contactShadowKey(img.scene, img.texture.key, reach, tint) : null;
  if (!key) return void shadow.setVisible(false);
  if (shadow.texture.key !== key) shadow.setTexture(key);
  const w = img.frame.width + CONTACT_PAD * 2;
  const h = img.frame.height + CONTACT_PAD * 2;
  shadow
    .setVisible(true)
    .setOrigin((img.originX * img.frame.width + CONTACT_PAD) / w, (img.originY * img.frame.height + CONTACT_PAD) / h)
    .setPosition(img.x, img.y)
    .setScale(img.scaleX, img.scaleY);
}
