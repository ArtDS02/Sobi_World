interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
  tile: string;
}

/** Coalesce identical grid cells, preserving the original CSS grid lines and transparent gaps. */
export function minimapRects(tiles: readonly string[]): Rect[] {
  const rects: Rect[] = [];
  const previous: (Rect | undefined)[] = [];
  for (const [y, row] of tiles.entries()) {
    for (let x = 0; x < row.length;) {
      const tile = row[x]!;
      const start = x++;
      while (row[x] === tile) x++;
      if (tile === '.') continue;
      const w = x - start;
      const above = previous[start];
      if (above && above.y + above.h === y && above.w === w && above.tile === tile) {
        above.h++;
      } else {
        const rect = { x: start, y, w, h: 1, tile };
        rects.push(rect);
        previous[start] = rect;
      }
    }
  }
  return rects;
}
