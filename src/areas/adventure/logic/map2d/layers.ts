// How the layers of a map pack stack and turn see-through: depth bands, the hidden area, and whether a piece really
// paints over a member of the party. Same rule as the trial page (tools/map2d), which uses this file too. Pure: the
// picture's alpha is read by the caller.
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

/** Game px of the body of the leader and of a follower (what shows of their pictures). */
export const LEADER_TALL = PARTY_TILES.leader * PACK_TILE;
export const FOLLOWER_TALL = PARTY_TILES.follower * PACK_TILE;
/** A faded piece stays faded while this many points of anyone it hides are still on it (no flicker along its rim). */
const HOLD_HITS = 1;
/** Below this alpha a piece is on its way to see-through or back (the caller's `holding`). */
export const HOLD_BELOW = 0.999;

type CoverPiece = Pick<Piece, 'x' | 'y' | 'ax' | 'ay' | 'w' | 'h'>;
type AlphaOf = (x: number, y: number) => number | null;

/** One member of the party for the cover test: the point between its feet and the height of its body. */
export interface Body extends Vec {
  tall: number;
}

/** The leader and the followers behind it, as bodies. */
export const partyBodies = (leader: Vec, followers: readonly Vec[]): Body[] => [
  { x: leader.x, y: leader.y, tall: LEADER_TALL },
  ...followers.map((f) => ({ x: f.x, y: f.y, tall: FOLLOWER_TALL })),
];

/** Solid points of the piece's picture on the body; the sample grid narrows with a smaller body. */
function bodyHits(piece: CoverPiece, body: Vec, tall: number, getAlpha: AlphaOf): number {
  const k = tall / LEADER_TALL;
  let hits = 0;
  for (const dx of BODY_X)
    for (const share of BODY_Y) {
      const x = body.x + dx * k - (piece.x - piece.ax);
      const y = body.y - tall * share - (piece.y - piece.ay);
      if (x < 0 || y < 0 || x >= piece.w || y >= piece.h) continue;
      if ((getAlpha(Math.floor(x), Math.floor(y)) ?? 0) > SOLID_ALPHA) hits += 1;
    }
  return hits;
}

/**
 * True when the piece paints over the leader's body, checked on its pixels and not on its box. `leader` is the point
 * between the feet; `getAlpha` reads the piece's picture (0..255, its own px) and is only asked inside that picture.
 */
export function coverHits(piece: CoverPiece, leader: Vec, getAlpha: AlphaOf, tall = LEADER_TALL): boolean {
  return bodyHits(piece, leader, tall, getAlpha) >= HITS_TO_COVER;
}

/**
 * True when the piece should be see-through: it stands in front of some member of the party (its foot below that
 * member's own feet; layer 3 hangs over everyone) and paints over that member's body. `holding` = the piece is faded
 * now: it then stays faded while any point of such a body is still on it, so walking along its rim does not flicker.
 */
export function hidesParty(piece: CoverPiece & Pick<Piece, 'layer'>, bodies: readonly Body[], getAlpha: AlphaOf, holding: boolean): boolean {
  if (piece.layer !== 2 && piece.layer !== 3) return false;
  const need = holding ? HOLD_HITS : HITS_TO_COVER;
  return bodies.some((b) => (piece.layer === 3 || piece.y > b.y) && bodyHits(piece, b, b.tall, getAlpha) >= need);
}
