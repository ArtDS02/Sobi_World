// Wandering targets (spec §11, art standard §2.4): visual only, anywhere on the free ground of the yard (yard.ts). Deterministic per
// (pig id, step) so tests and replays agree; never saved.
import { separation as separate } from '../../../../systems/layout/walkArea';
import { FARM_VIEW } from '../config/farmView';
import { hashId } from '../view/pigView';
import { groundGap, scatter, type Point, type Yard } from './yard';

/**
 * Next stroll target: free ground a pleasant walk away from `from`, with a clear way there and at least `gap` from every other pig.
 * When a crowd leaves no such place, the roomiest of the tries.
 */
export function wanderTarget(
  pigId: string,
  step: number,
  yard: Yard,
  from: Point | null = null,
  others: readonly Point[] = [],
  gap: number = FARM_VIEW.YARD.gapPx[1],
): Point {
  const w = FARM_VIEW.WANDER;
  const base = (hashId(pigId) % 4093) + step * 37;
  let best: Point | null = null;
  let bestScore = -Infinity;
  for (let i = 0; i < w.tries; i++) {
    const p = scatter(yard, base + i * 11, 8);
    if (!yard.free(p)) continue;
    const far = from ? Math.max(0, Math.hypot(p.x - from.x, p.y - from.y) - w.maxWalkPx) : 0;
    const blocked = from !== null && !yard.clear(from, p);
    const room = Math.min(gap, ...others.map((o) => groundGap(o, p)));
    if (!far && !blocked && room >= gap) return p;
    const score = room - far * 0.3 - (blocked ? 400 : 0);
    if (score > bestScore) {
      best = p;
      bestScore = score;
    }
  }
  return best ?? yard.clamp(from ?? { x: yard.bounds.left, y: yard.bounds.bottom });
}

/** Time to walk `distancePx` at WANDER.speedPx, never shorter than a few steps. */
export const walkMs = (distancePx: number): number =>
  Math.max(FARM_VIEW.WANDER.minWalkMs, (distancePx / FARM_VIEW.WANDER.speedPx) * 1000);

/** Walk distance for a move: vertical moves count longer (slower, WANDER.ySpeed). */
export const walkDistance = (dx: number, dy: number): number =>
  Math.hypot(dx, dy / FARM_VIEW.WANDER.ySpeed);

/** Steady walk: a short start and stop (share `edge` of the time each) with constant speed between. */
export function steady(t: number, edge: number): number {
  const e = Math.max(0.001, Math.min(0.5, edge));
  const v = 1 / (1 - e);
  if (t < e) return (v * t * t) / (2 * e);
  if (t > 1 - e) return 1 - (v * (1 - t) * (1 - t)) / (2 * e);
  return v * (t - e / 2);
}

/** Facing after moving from `fromX` to `toX`: left when the target is to the left. */
export const facesLeft = (fromX: number, toX: number, current: boolean): boolean =>
  toX === fromX ? current : toX < fromX;

/**
 * Gentle push between pigs closer than `gap` on the ground (yard.ts groundGap): each one of a pair moves half the overlap away, at
 * most `maxStep` px. Coincident pigs split by id. Pure.
 */
export function separation(
  pigs: readonly { id: string; x: number; y: number }[],
  gap: number,
  maxStep: number,
): Map<string, { dx: number; dy: number }> {
  const k = FARM_VIEW.YARD.rowWeight;
  const out = separate(pigs.map((p) => ({ ...p, y: p.y * k })), gap, maxStep, hashId);
  for (const [id, d] of out) out.set(id, { dx: d.dx, dy: d.dy / k });
  return out;
}
