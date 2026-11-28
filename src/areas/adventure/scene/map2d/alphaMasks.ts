// The alpha of a pack picture's pixels, copied once per texture. Phaser's getPixelAlpha draws and reads back one pixel
// per call; the cover test asks up to twelve points per member of the party, per piece, every frame. Phaser and DOM
// only (the dev pilot and the trial page).
import type * as Phaser from 'phaser';

interface Mask {
  w: number;
  h: number;
  a: Uint8Array;
}

export class AlphaMasks {
  private masks = new Map<string, Mask | null>();

  constructor(private readonly textures: Phaser.Textures.TextureManager) {}

  /** Alpha (0..255) at the picture's own pixel, or null outside it or for a picture that cannot be read. */
  at(key: string, x: number, y: number): number | null {
    const m = this.mask(key);
    if (!m || x < 0 || y < 0 || x >= m.w || y >= m.h) return null;
    return m.a[Math.floor(y) * m.w + Math.floor(x)] ?? null;
  }

  private mask(key: string): Mask | null {
    const known = this.masks.get(key);
    if (known !== undefined) return known;
    let made: Mask | null = null;
    const image = this.textures.exists(key) ? (this.textures.get(key).getSourceImage() as CanvasImageSource & { width: number; height: number }) : null;
    if (image && image.width > 0 && image.height > 0) {
      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (ctx) {
        ctx.drawImage(image, 0, 0);
        const rgba = ctx.getImageData(0, 0, image.width, image.height).data;
        // Only the alpha is kept (a quarter of the memory).
        const a = new Uint8Array(image.width * image.height);
        for (let i = 0; i < a.length; i += 1) a[i] = rgba[i * 4 + 3]!;
        made = { w: image.width, h: image.height, a };
      }
    }
    this.masks.set(key, made);
    return made;
  }

  clear() {
    this.masks.clear();
  }
}
