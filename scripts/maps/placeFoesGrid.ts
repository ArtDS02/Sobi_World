// Tile-grid helpers of placeFoes.ts: flood fill, the smallest vertex cut between a target and the ways in, and the split of a cut
// into the runs the guards hold. Tiles are row-major indices.

export interface Size {
  cols: number;
  rows: number;
}

export const xy = (g: Size, i: number) => ({ x: i % g.cols, y: Math.floor(i / g.cols) });

/** The 4- (or 8-) neighbours of a tile inside the grid. */
export function around(g: Size, i: number, eight = false): number[] {
  const { x, y } = xy(g, i);
  const out: number[] = [];
  for (let dy = -1; dy <= 1; dy += 1)
    for (let dx = -1; dx <= 1; dx += 1) {
      if ((!dx && !dy) || (!eight && dx && dy) || x + dx < 0 || y + dy < 0 || x + dx >= g.cols || y + dy >= g.rows) continue;
      out.push(i + dy * g.cols + dx);
    }
  return out;
}

export function flood(g: Size, from: readonly number[], open: (i: number) => boolean): Set<number> {
  const seen = new Set(from.filter(open));
  for (const i of seen) for (const j of around(g, i)) if (open(j)) seen.add(j);
  return seen;
}

/**
 * The smallest set of free tiles that cuts every way from `from` to `to`, the one nearest `from`; tiles of `fixed` are never picked.
 * [] = already apart; null = no cut of at most `limit` tiles exists.
 */
export function minCut(g: Size, free: (i: number) => boolean, from: readonly number[], to: ReadonlySet<number>, fixed: (i: number) => boolean, limit: number): number[] | null {
  // Node split: in = 2i, out = 2i + 1; the capacity of in→out is 1 (unlimited on fixed tiles), edges between tiles are unlimited.
  const through = new Map<number, number>();
  const edge = new Map<number, number>();
  const n = g.cols * g.rows;
  const starts = from.filter(free);
  // The tiles' neighbours and whether they are free, once for every pass.
  const open = Array.from({ length: n }, (_, i) => free(i));
  const next = open.map((ok, i) => (ok ? around(g, i).filter((j) => open[j]) : []));
  const prev = new Int32Array(n * 2);
  const search = () => {
    prev.fill(-2);
    const queue: number[] = [];
    const go = (node: number, by: number) => {
      if (prev[node] === -2) {
        prev[node] = by;
        queue.push(node);
      }
    };
    for (const i of starts) go(i * 2, -1);
    for (let h = 0; h < queue.length; h += 1) {
      const node = queue[h]!;
      const i = node >> 1;
      if (node & 1) {
        if (to.has(i)) return { queue, end: node };
        for (const j of next[i]!) go(j * 2, node);
        if ((through.get(i) ?? 0) > 0) go(i * 2, node);
      } else {
        if (fixed(i) || !through.get(i)) go(i * 2 + 1, node);
        for (const j of next[i]!) if ((edge.get(j * n + i) ?? 0) > 0) go(j * 2 + 1, node);
      }
    }
    return { queue, end: -1 };
  };
  for (let flow = 0; flow <= limit; flow += 1) {
    const { queue, end } = search();
    if (end < 0) return queue.filter((node) => !(node & 1) && prev[node + 1] === -2).map((node) => node >> 1).sort((a, b) => a - b);
    for (let node = end; prev[node]! >= 0; node = prev[node]!) {
      const p = prev[node]!;
      const a = p >> 1;
      const b = node >> 1;
      if (a === b) through.set(a, (through.get(a) ?? 0) + (node & 1 ? 1 : -1));
      else if (p & 1) edge.set(a * n + b, (edge.get(a * n + b) ?? 0) + 1);
      else edge.set(b * n + a, edge.get(b * n + a)! - 1);
    }
  }
  return null;
}

/** The touching runs (8-neighbour) of a set of tiles. */
export function clusters(g: Size, cells: readonly number[]): number[][] {
  const left = new Set(cells);
  const out: number[][] = [];
  while (left.size) {
    const run = [left.values().next().value!];
    left.delete(run[0]!);
    for (const i of run)
      for (const j of around(g, i, true))
        if (left.delete(j)) run.push(j);
    out.push(run);
  }
  return out.sort((a, b) => b.length - a.length || a[0]! - b[0]!);
}

/** A run cut into pieces of the given sizes, each touching itself: walked from one end, or around its middle when it closes a ring. */
export function split(g: Size, run: readonly number[], sizes: readonly number[]): number[][] {
  const spots = run.map((i) => xy(g, i));
  const xs = spots.map((p) => p.x);
  const ys = spots.map((p) => p.y);
  const wide = Math.max(...xs) - Math.min(...xs) >= Math.max(...ys) - Math.min(...ys);
  const mid = { x: xs.reduce((a, b) => a + b, 0) / run.length, y: ys.reduce((a, b) => a + b, 0) / run.length };
  const cutBy = (along: (i: number) => number) => {
    const sorted = [...run].sort((a, b) => along(a) - along(b));
    let at = 0;
    return sizes.map((s) => sorted.slice(at, (at += s))).filter((p) => p.length);
  };
  const line = cutBy((i) => (wide ? xy(g, i).x * g.rows + xy(g, i).y : i));
  if (line.every((p) => clusters(g, p).length === 1)) return line;
  const ring = cutBy((i) => Math.atan2(xy(g, i).y - mid.y, xy(g, i).x - mid.x));
  return ring.every((p) => clusters(g, p).length === 1) ? ring : line;
}
