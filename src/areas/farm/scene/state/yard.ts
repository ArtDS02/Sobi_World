// Where the pigs may stand (update 1.1): the whole yard in front of the fence minus the ground the buildings and props take. Pure, in
// design px, and deterministic: homes, strolls and sleeping places are spread over the free ground, never one heap in the middle.
import { FARM_VIEW } from '../config/farmView';
import type { FarmLayout } from '../view/pigView';

export interface Point {
  x: number;
  y: number;
}
interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}
/** Which owned decoration stands on which spot (none by default). */
export type DecorShown = (decor: string, spot: number) => boolean;

export interface Yard {
  readonly bounds: Box;
  /** Free ground: inside the yard, outside every prop. */
  free(p: Point): boolean;
  /** The nearest free ground to `p` (`p` itself when free). */
  clamp(p: Point): Point;
  /** A straight walk that never enters a prop once it has left the one it may start in. */
  clear(from: Point, to: Point): boolean;
}

const Y = FARM_VIEW.YARD;
const frac = (n: number) => n - Math.floor(n);

export function makeYard(layout: FarmLayout, shown: DecorShown = () => false): Yard {
  const { width, height } = layout.designSize;
  const bounds: Box = { left: Y.left, top: Y.top, right: width - Y.right, bottom: height - Y.bottom };
  const boxes: Box[] = [];
  for (const p of layout.placements) {
    if (p.layer < 3 || !p.width || (p.decor && !shown(p.decor, p.spot ?? 0))) continue;
    const x = p.x * width;
    const foot = p.y * height;
    const box = { left: x - p.width * 0.5 - Y.sidePx, right: x + p.width * 0.5 + Y.sidePx, top: foot - p.width * Y.depth, bottom: foot + Y.frontPx };
    if (box.bottom > bounds.top && box.top < bounds.bottom) boxes.push(box);
  }
  const inBox = (b: Box, p: Point) => p.x > b.left && p.x < b.right && p.y > b.top && p.y < b.bottom;
  const inYard = (p: Point) => p.x >= bounds.left && p.x <= bounds.right && p.y >= bounds.top && p.y <= bounds.bottom;
  const free = (p: Point) => inYard(p) && !boxes.some((b) => inBox(b, p));
  const clamp = (p: Point): Point => {
    let q = { x: Math.max(bounds.left, Math.min(bounds.right, p.x)), y: Math.max(bounds.top, Math.min(bounds.bottom, p.y)) };
    for (let k = 0; k < 6; k += 1) {
      const b = boxes.find((o) => inBox(o, q));
      if (!b) return q;
      // Out through the nearest side that is still in the yard (a neighbour box is handled by the next turn).
      const ways = [
        { x: b.left - 1, y: q.y }, { x: b.right + 1, y: q.y }, { x: q.x, y: b.top - 1 }, { x: q.x, y: b.bottom + 1 },
      ].filter(inYard);
      ways.sort((m, n) => Number(!free(m)) - Number(!free(n)) || Math.hypot(m.x - q.x, m.y - q.y) - Math.hypot(n.x - q.x, n.y - q.y));
      if (!ways[0]) return q;
      q = ways[0];
    }
    return q;
  };
  const clear = (from: Point, to: Point) => {
    const steps = Math.max(1, Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / 16));
    let out = free(from);
    for (let i = 1; i <= steps; i += 1) {
      const ok = free({ x: from.x + ((to.x - from.x) * i) / steps, y: from.y + ((to.y - from.y) * i) / steps });
      if (out && !ok) return false;
      out = out || ok;
    }
    return out;
  };
  return { bounds, free, clamp, clear };
}

const bare = new WeakMap<FarmLayout, Yard>();
/** The yard without decorations (homes of the save's pigs never move when a decoration is bought). */
export function bareYard(layout: FarmLayout): Yard {
  let y = bare.get(layout);
  if (!y) bare.set(layout, (y = makeYard(layout)));
  return y;
}

/** Point `n` of an even, endless sequence over the whole yard (R2): any run of numbers is spread out. */
const spread = ({ bounds: b }: Yard, n: number): Point => ({
  x: b.left + frac(0.5 + (n + 1) * 0.7548776662) * (b.right - b.left),
  y: b.top + frac(0.5 + (n + 1) * 0.5698402909) * (b.bottom - b.top),
});

/** Free ground for number `n`; where a prop stands, another point far along the sequence. */
export function scatter(yard: Yard, n: number, tries = 24): Point {
  let p = { x: 0, y: 0 };
  for (let i = 0; i < tries; i += 1) {
    p = spread(yard, n + i * 1009);
    if (yard.free(p)) return p;
  }
  return yard.clamp(p);
}

const homes = new WeakMap<Yard, { at: Point[]; next: number }>();
/** Home `n`: the n-th FREE point of the same sequence, so a prop in the way never sends two homes to one spot. */
export function homeAt(yard: Yard, n: number): Point {
  let h = homes.get(yard);
  if (!h) homes.set(yard, (h = { at: [], next: 0 }));
  for (let tries = 0; h.at.length <= n && tries < 4000; tries += 1) {
    const p = spread(yard, h.next++);
    if (yard.free(p)) h.at.push(p);
  }
  return h.at[n] ?? scatter(yard, n);
}

/** Distance as the eye sees it on the slanted ground: a row further back counts more than a step aside. */
export const groundGap = (a: Point, b: Point): number => Math.hypot(a.x - b.x, (a.y - b.y) * Y.rowWeight);

/** Room between pigs for a farm of `count`: wide for a few, closer for a crowd. */
export const crowdGap = (count: number): number => Math.max(Y.gapPx[0], Math.min(Y.gapPx[1], Y.gapFull * Math.sqrt(Y.roomFor / Math.max(1, count))));

/** Size of the pigs in a farm of `count`: full up to `roomFor`, then smaller so all of them stay in view. */
export const crowdScale = (count: number): number => Math.max(Y.minScale, Math.min(1, Math.pow(Y.roomFor / Math.max(1, count), 0.3)));

/** Sleeping place `index`: an even spiral from `anchor` (the pig house's yard) over free ground, `gap` apart. */
export function sleepPlaces(yard: Yard, anchor: Point, gap: number, count: number): Point[] {
  const out: Point[] = [];
  for (let k = 0; out.length < count && k < count * 12 + 40; k += 1) {
    const r = gap * 0.62 * Math.sqrt(k);
    const t = k * 2.39996;
    const p = { x: anchor.x + Math.cos(t) * r * 1.25, y: anchor.y + (Math.sin(t) * r * 1.25) / Y.rowWeight };
    if (yard.free(p) && !out.some((o) => groundGap(o, p) < gap * 0.85)) out.push(p);
  }
  // No room for all at this distance: everyone lies a little closer, rather than the last ones on top of others.
  return out.length < count && gap > 4 ? sleepPlaces(yard, anchor, gap * 0.93, count) : out;
}
