// Pixel tests of map2dFxStrip.ts on its own frames.
import { PNG } from 'pngjs';

/** The first row (px from the top) over the creature's middle (`at`: its x, the row to start at, half the width looked at) where the picture differs from the empty place. */
export function topOf(png: Buffer, empty: Buffer, width: number, at: { x: number; y: number; half: number }): number {
  const [a, b] = [PNG.sync.read(png).data, PNG.sync.read(empty).data];
  for (let y = Math.max(0, Math.floor(at.y)); y * width * 4 < a.length; y += 1) {
    let n = 0;
    for (let x = Math.max(0, Math.floor(at.x - at.half)); x < Math.min(width, at.x + at.half); x += 1) {
      const i = (y * width + x) * 4;
      if (Math.abs(a[i]! - b[i]!) + Math.abs(a[i + 1]! - b[i + 1]!) + Math.abs(a[i + 2]! - b[i + 2]!) > 70) n += 1;
    }
    if (n >= 3) return y;
  }
  return -1;
}

/** Levels (of 255) a pixel may differ by and still be the same picture: the GPU rounds the same frame differently now and then. */
const SAME = 2;

/** How many pixels of two frames differ by more than that. */
export function moved(png: Buffer, other: Buffer): number {
  if (png.equals(other)) return 0;
  const [a, b] = [PNG.sync.read(png).data, PNG.sync.read(other).data];
  let n = 0;
  for (let i = 0; i < a.length; i += 4) if (Math.max(Math.abs(a[i]! - b[i]!), Math.abs(a[i + 1]! - b[i + 1]!), Math.abs(a[i + 2]! - b[i + 2]!)) > SAME) n += 1;
  return n;
}
