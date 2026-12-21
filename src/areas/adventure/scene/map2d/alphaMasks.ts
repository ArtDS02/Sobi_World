// The alpha of a pack picture's pixels, copied once per texture. Phaser's getPixelAlpha draws and reads back one pixel
// per call; the cover test asks up to twelve points per member of the party, per piece, every frame. Copying a large
// picture costs tens of ms, so the renderer warms the masks a few ms per frame right after the map is built (`warm`),
// before the party first walks into a piece. Phaser and DOM only (the dev pilot and the trial page).
import type * as Phaser from 'phaser';

// Readback gives us private RGBA data. Compact alpha in place, then shrink
// its backing store instead of leaving the four-channel copy for the next GC.
// Keep the original copy path for older runtimes or views of a larger buffer.
function takeAlpha(rgba: Uint8ClampedArray): Uint8Array {
  const length = rgba.length / 4;
  const buffer = rgba.buffer as ArrayBuffer & { transferToFixedLength?: (size: number) => ArrayBuffer };
  if (buffer?.transferToFixedLength && rgba.byteOffset === 0 && buffer.byteLength === rgba.byteLength) {
    for (let i = 0; i < length; i++) rgba[i] = rgba[i * 4 + 3]!;
    return new Uint8Array(buffer.transferToFixedLength(length));
  }
  const a = new Uint8Array(length);
  for (let i = 0; i < length; i++) a[i] = rgba[i * 4 + 3]!;
  return a;
}

interface Mask {
  w: number;
  h: number;
  a: Uint8Array;
}

export class AlphaMasks {
  private masks = new Map<string, Mask | null>();
  private scratch: HTMLCanvasElement | null = null;
  private queue?: readonly string[];
  private cursor = 0;
  /** Dev numbers: masks copied and the ms spent copying them (a script reads what a frame cost). */
  reads = 0;
  readMs = 0;

  constructor(private readonly textures: Phaser.Textures.TextureManager) {}

  /** Alpha (0..255) at the picture's own pixel, or null outside it or for a picture that cannot be read. */
  at(key: string, x: number, y: number): number | null {
    const m = this.mask(key);
    if (!m || x < 0 || y < 0 || x >= m.w || y >= m.h) return null;
    return m.a[Math.floor(y) * m.w + Math.floor(x)] ?? null;
  }

  /** Copies the masks of `keys` not copied yet while `budgetMs` lasts (at least one); returns how many are still left. */
  warm(keys: readonly string[], budgetMs: number): number {
    const t0 = performance.now();
    if (this.queue !== keys) {
      this.queue = keys;
      this.cursor = 0;
    }
    let copied = false;
    while (this.cursor < keys.length) {
      if (copied && performance.now() - t0 >= budgetMs) break;
      const key = keys[this.cursor++]!;
      if (this.masks.has(key)) continue;
      this.mask(key);
      copied = true;
    }
    return keys.length - this.cursor;
  }

  private mask(key: string): Mask | null {
    const known = this.masks.get(key);
    if (known !== undefined) return known;
    const t0 = performance.now();
    let made: Mask | null = null;
    const image = this.textures.exists(key) ? (this.textures.get(key).getSourceImage() as CanvasImageSource & { width: number; height: number }) : null;
    if (image && image.width > 0 && image.height > 0) {
      const canvas = this.scratch ??= document.createElement('canvas');
      if (canvas.width < image.width) canvas.width = image.width;
      if (canvas.height < image.height) canvas.height = image.height;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (ctx) {
        ctx.clearRect(0, 0, image.width, image.height);
        ctx.drawImage(image, 0, 0);
        const rgba = ctx.getImageData(0, 0, image.width, image.height).data;
        made = { w: image.width, h: image.height, a: takeAlpha(rgba) };
      }
    }
    this.masks.set(key, made);
    this.reads += 1;
    this.readMs += performance.now() - t0;
    return made;
  }

  clear() {
    // These buffers are private to this map. Release their pixel storage at
    // leave, before the next pack is decoded, instead of waiting for V8.
    for (const mask of this.masks.values()) {
      const buffer = mask?.a.buffer as (ArrayBuffer & { transferToFixedLength?: (size: number) => ArrayBuffer }) | undefined;
      buffer?.transferToFixedLength?.(0);
    }
    this.masks.clear();
    this.queue = undefined;
    this.cursor = 0;
    if (this.scratch) this.scratch.width = this.scratch.height = 0;
    this.scratch = null;
  }
}
