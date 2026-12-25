// The walk grid of a map pack as the ground the game's walker knows (systems/character): blocked cells become
// rectangles, and the feet box is the same one the exploration maps use. Pure.
import { canStand, type Rect, type Vec, type Walkable } from '../../../../systems/character';
import { AB } from '../config/content';
import type { Pack } from './pack';

/** Blocked cells as rectangles: runs along each row, equal runs of the next rows merged into one. */
export function obstaclesOf(rows: readonly string[], cell: number): Rect[] {
  const out: Rect[] = [];
  let above = new Map<string, Rect>();
  rows.forEach((row, y) => {
    const next = new Map<string, Rect>();
    for (const m of row.matchAll(/0+/g)) {
      const id = `${m.index}:${m[0].length}`;
      let rect = above.get(id);
      if (rect) {
        rect.height += cell;
      } else {
        rect = { x: m.index * cell, y: y * cell, width: m[0].length * cell, height: cell };
        out.push(rect);
      }
      next.set(id, rect);
    }
    above = next;
  });
  return out;
}

/** The ground of the pack; `open` = the seal is broken. */
export function walkableOf(pack: Pack, open: boolean): Walkable {
  return {
    bounds: { x: 0, y: 0, width: pack.width, height: pack.height },
    obstacles: obstaclesOf(open ? pack.walkOpen : pack.walk, pack.cell),
    halfW: AB.explore.feetHalfWidth,
    halfH: AB.explore.feetHalfHeight,
  };
}

/**
 * The point itself when the feet box can stand there, else the nearest cell centre where it can (seal closed).
 * Null when the whole pack has no such place. A walkable cell is not enough: next to a blocked one the walker
 * would start stuck.
 */
export function nearestOpen(pack: Pack, x: number, y: number): Vec | null {
  const walk = walkableOf(pack, false);
  if (canStand({ x, y }, walk)) return { x, y };
  let best: Vec | null = null;
  let bestDist = Infinity;
  pack.walk.forEach((row, r) => {
    for (let c = 0; c < row.length; c += 1) {
      const p = { x: (c + 0.5) * pack.cell, y: (r + 0.5) * pack.cell };
      const dist = Math.hypot(p.x - x, p.y - y);
      if (row[c] === '1' && dist < bestDist && canStand(p, walk)) {
        best = p;
        bestDist = dist;
      }
    }
  });
  return best;
}
