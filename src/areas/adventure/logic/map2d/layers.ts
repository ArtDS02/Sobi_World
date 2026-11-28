// How the layers of a map pack stack and turn see-through: depth bands, the hidden area, and whether a piece really
// paints over the leader. Same numbers as the trial page (tools/map2d). Pure: the picture's alpha is read by the caller.
import type { Vec } from '../../../../systems/character';
import { PARTY_TILES } from '../foeSizes';
import type { Pack, Piece } from './pack';

/** Over-everything layers. All of it stays under the labels (99 998) and sparkles (99 999) of the classic map view. */
export const DEPTH = { motes: 70_000, light: 80_000, vignette: 80_001 } as const;
const GROUND = -20;
const OVER_PARTY = { 3: 50_000, 4: 60_000 } as const;

export const REVEAL_MS = 500;
export const FADE_MS = 160;
export const SEE_THROUGH = 0.42;

/** Game px of one tile in a pack. */
const PACK_TILE = 40;
/** Where the leader's body is sampled: px left / right of the feet, share of its height above them. */
const BODY_X = [-14, 0, 14];
const BODY_Y = [0.2, 0.45, 0.7, 0.9];
const SOLID_ALPHA = 90;
const HITS_TO_COVER = 3;

/** Layer 1 lies under everyone, layer 2 sorts with the party by its foot, layers 3 and 4 hang above. */
export function depthOf(piece: Pick<Piece, 'layer' | 'y' | 'order'>): number {
  if (piece.layer === 1) return GROUND + piece.y / 10_000;
  if (piece.layer === 2) return piece.y + (piece.order ?? 0) * 0.01;
  return OVER_PARTY[piece.layer === 3 ? 3 : 4] + piece.y;
}

/** Even-odd rule: a ray to the right crosses the edge of the polygon an odd number of times from inside. */
export function inPolygon(x: number, y: number, polygon: Pack['hiddenArea']): boolean {
  let inside = false;
  polygon.forEach(([ax, ay], i) => {
    const [bx, by] = polygon[(i + polygon.length - 1) % polygon.length]!;
    if (ay > y !== by > y && x < ax + ((y - ay) * (bx - ax)) / (by - ay)) inside = !inside;
  });
  return inside;
}

/** How much of the hidden area is shown (0..1) after `dtMs`: it opens while the leader is inside and closes after. */
export function revealStep(revealed: number, inside: boolean, dtMs: number): number {
  return Math.min(1, Math.max(0, revealed + (inside ? dtMs : -dtMs) / REVEAL_MS));
}

/** The alpha of a piece after `dtMs`, easing to see-through while it covers the leader and back to solid. */
export function fadeStep(alpha: number, covering: boolean, dtMs: number): number {
  const target = covering ? SEE_THROUGH : 1;
  return alpha + (target - alpha) * (1 - Math.exp(-dtMs / FADE_MS));
}

/**
 * True when the piece paints over the leader's body, checked on its pixels and not on its box. `leader` is the point
 * between the feet; `getAlpha` reads the piece's picture (0..255, its own px) and is only asked inside that picture.
 */
export function coverHits(piece: Pick<Piece, 'x' | 'y' | 'ax' | 'ay' | 'w' | 'h'>, leader: Vec, getAlpha: (x: number, y: number) => number | null): boolean {
  const tall = PARTY_TILES.leader * PACK_TILE;
  let hits = 0;
  for (const dx of BODY_X)
    for (const k of BODY_Y) {
      const x = leader.x + dx - (piece.x - piece.ax);
      const y = leader.y - tall * k - (piece.y - piece.ay);
      if (x < 0 || y < 0 || x >= piece.w || y >= piece.h) continue;
      if ((getAlpha(Math.floor(x), Math.floor(y)) ?? 0) > SOLID_ALPHA) hits += 1;
    }
  return hits >= HITS_TO_COVER;
}
