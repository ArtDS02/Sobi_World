// Helpers of the U5i acceptance steps (design map-2d U5 §B9 / §C): the machine's state before a frame-rate run (C8), the eight
// dense spots computed from the pack (§A), the grey picture and how well it tells the road from the blocked ground (C11), and
// how much of the party a still solid piece covers (C10). Nothing here touches a save.
import { execFileSync } from 'node:child_process';
import { PNG } from 'pngjs';
import { canStand } from '../../src/systems/character';
import { tileCenter, walkableOf, WALK_TILES } from '../../src/areas/adventure/logic/maps';
import type { Map2dState } from '../../src/areas/adventure/scene/map2d/map2dRenderer';
import { alphaReader, screenBox, type Deep, type Point } from './map2dDeepKit';

export const round = (n: number, d = 3) => Number(n.toFixed(d));

export interface Gate { loopSeconds: number; powerLine: string; label: string; skip: string | null }

/** C8: the CPU loop's time (right before the run) and the power line. Over 3 s the run is not measured; on battery it is, labelled. */
export function cpuGate(): Gate {
  const t0 = Date.now();
  execFileSync(process.execPath, ['-e', 'let s=0;for(let i=0;i<5e8;i++)s+=i%7;'], { timeout: 60_000 });
  const loopSeconds = round((Date.now() - t0) / 1000, 2);
  // The owner's rule (U5i v2): the loop decides; the power line is recorded, and a measure on battery says so.
  let powerLine: string;
  try {
    powerLine = execFileSync('powershell', ['-NoProfile', '-Command', 'Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.SystemInformation]::PowerStatus.PowerLineStatus'], { encoding: 'utf8', timeout: 30_000 }).trim();
  } catch {
    powerLine = 'unknown';
  }
  const label = powerLine === 'Offline' ? 'Windows báo chạy pin' : powerLine === 'Online' ? 'cắm sạc' : powerLine;
  const skip = loopSeconds > 3 ? `bỏ qua: vòng node ${loopSeconds} s > 3 s (CPU hạ tốc)` : null;
  return { loopSeconds, powerLine, label, skip };
}

export interface Spot { tile: Point; at: Point; pixels: number }

/**
 * §A: the 8 walkable tiles with the most solid pixels of layer 2-3 pieces within 3 tiles, at least 6 tiles apart. A piece's
 * pixels are counted on a 4 px grid of its picture, each one put on the tile of the world point it lies on.
 */
export function denseSpots(deep: Deep, count = 8, radius = 3, apart = 6): Spot[] {
  const { map, pack } = deep;
  const grid = new Float64Array(map.cols * map.rows);
  const STEP = 4;
  for (const p of pack.pieces) {
    if ((p.layer !== 2 && p.layer !== 3) || p.monster || p.variantOf || p.onlyOpen || p.hiddenCover) continue;
    const alpha = alphaReader(deep, p);
    for (let y = 0; y < p.h; y += STEP)
      for (let x = 0; x < p.w; x += STEP) {
        if ((alpha(x, y) ?? 0) <= 90) continue;
        const [tx, ty] = [Math.floor((p.x - p.ax + x) / map.tile), Math.floor((p.y - p.ay + y) / map.tile)];
        if (tx >= 0 && ty >= 0 && tx < map.cols && ty < map.rows) grid[ty * map.cols + tx]! += STEP * STEP;
      }
  }
  const ground = walkableOf(map);
  const scored: Spot[] = [];
  for (let ty = 0; ty < map.rows; ty += 1)
    for (let tx = 0; tx < map.cols; tx += 1) {
      const at = tileCenter(map, tx, ty);
      if (!canStand(at, ground) || !WALK_TILES.has(map.terrain[ty]![tx]!)) continue;
      let sum = 0;
      for (let dy = -radius; dy <= radius; dy += 1)
        for (let dx = -radius; dx <= radius; dx += 1) {
          const [x, y] = [tx + dx, ty + dy];
          if (dx * dx + dy * dy <= radius * radius && x >= 0 && y >= 0 && x < map.cols && y < map.rows) sum += grid[y * map.cols + x]!;
        }
      scored.push({ tile: { x: tx, y: ty }, at, pixels: Math.round(sum) });
    }
  scored.sort((a, b) => b.pixels - a.pixels);
  const picked: Spot[] = [];
  for (const s of scored) {
    if (picked.length < count && picked.every((q) => Math.hypot(q.tile.x - s.tile.x, q.tile.y - s.tile.y) >= apart)) picked.push(s);
  }
  return picked;
}

/** A picture as grey (Rec. 709) at the same size. */
export function grey(png: Buffer): Buffer {
  const img = PNG.sync.read(png);
  for (let i = 0; i < img.data.length; i += 4) {
    const l = Math.round(0.2126 * img.data[i]! + 0.7152 * img.data[i + 1]! + 0.0722 * img.data[i + 2]!);
    img.data[i] = img.data[i + 1] = img.data[i + 2] = l;
  }
  return PNG.sync.write(img);
}

export interface Separation { walkMean: number; blockMean: number; auc: number; walkTiles: number; blockTiles: number }

/**
 * C11: each whole tile on screen is one grey value (its mean); `auc` = the chance that a random walkable tile is brighter than a
 * random blocked one, folded so that 0.5 means "no difference" and 1 "always separable" (either direction).
 */
export function separation(png: Buffer, deep: Deep, s: Map2dState): Separation {
  const img = PNG.sync.read(png);
  const walk: number[] = [];
  const block: number[] = [];
  const { map } = deep;
  const [w, h] = [map.cols * map.tile, map.rows * map.tile];
  for (let ty = 0; ty < map.rows; ty += 1)
    for (let tx = 0; tx < map.cols; tx += 1) {
      const b = screenBox(s, tx * map.tile, ty * map.tile, (tx + 1) * map.tile, (ty + 1) * map.tile);
      const full = Math.round((b.right - b.left) * (b.bottom - b.top)) >= Math.round((map.tile * s.screenPerPx) ** 2) - 2 * map.tile * s.screenPerPx;
      if (b.right <= b.left || !full || tx * map.tile >= w || ty * map.tile >= h) continue;
      let sum = 0;
      for (let y = b.top; y < b.bottom; y += 1) for (let x = b.left; x < b.right; x += 1) sum += img.data[(y * img.width + x) * 4]!;
      (WALK_TILES.has(map.terrain[ty]![tx]!) ? walk : block).push(sum / ((b.right - b.left) * (b.bottom - b.top)));
    }
  const mean = (a: number[]) => (a.length ? a.reduce((n, v) => n + v, 0) / a.length : 0);
  let wins = 0;
  for (const a of walk) for (const b of block) wins += a > b ? 1 : a === b ? 0.5 : 0;
  const raw = walk.length && block.length ? wins / (walk.length * block.length) : 0.5;
  return { walkMean: round(mean(walk), 1), blockMean: round(mean(block), 1), auc: round(Math.max(raw, 1 - raw)), walkTiles: walk.length, blockTiles: block.length };
}
