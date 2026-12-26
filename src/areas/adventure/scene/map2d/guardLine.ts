// What a creature on guard keeps shut can be seen (owner, 1.1): crystals of its corruption stand across the way it holds, beside its own
// feet, so nobody walks into an empty spot that stops them. They belong to the group's marks and go with it when it is beaten.
import type * as Phaser from 'phaser';
import type { AreaMap, MapGroup } from '../../logic/config/content';
import { foeFeet } from '../../logic/foeBody';
import { seamOf } from '../../logic/ground';

/** One cluster: its foot, px, and its height. */
export interface LineSpot {
  x: number;
  y: number;
  size: number;
}

/** Px between two clusters, and how tall they are (the smallest, and how much more the biggest). */
const APART = 27;
const SIZE = { least: 40, more: 18 } as const;
/** The feet of the creature hide this much more than themselves, px. */
const BESIDE = 6;

/** 0..1, the same for the same place. */
const hash01 = (x: number, y: number) => {
  const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
  return v - Math.floor(v);
};

/** Where the clusters of a guard stand: over the tiles and the seam it holds, none under its own feet. */
export function guardLine(map: AreaMap, g: MapGroup, art: string): LineSpot[] {
  if (!g.guard) return [];
  const t = map.tile;
  const feet = foeFeet(map, g, art);
  const spots: LineSpot[] = [];
  const tiles = g.guard.cells.flatMap(([x, y]) => [0.25, 0.75].map((k) => ({ x: (x + k) * t, y: (y + 0.62) * t })));
  for (const p of [...tiles, ...seamOf(map, g.id).map((r) => ({ x: r.x + r.width / 2, y: r.y + r.height + 2 }))]) {
    if (Math.abs(p.x - feet.x) < feet.hx + BESIDE && Math.abs(p.y - feet.y) < feet.hy + t * 0.6) continue;
    if (spots.some((s) => Math.hypot(s.x - p.x, s.y - p.y) < APART * 0.7)) continue;
    const n = hash01(p.x, p.y);
    spots.push({ x: p.x + (n - 0.5) * 6, y: p.y + (hash01(p.y, p.x) - 0.5) * 9, size: SIZE.least + SIZE.more * n });
  }
  return spots;
}

/** The clusters as pictures, `make` giving one of the group's own crystals. */
export function placeLine(spots: readonly LineSpot[], make: (size: number) => Phaser.GameObjects.Image | null): Phaser.GameObjects.Image[] {
  return spots.flatMap((s, i) => {
    const img = make(s.size);
    return img ? [img.setPosition(s.x, s.y).setFlipX(i % 2 === 1).setDepth(s.y)] : [];
  });
}
