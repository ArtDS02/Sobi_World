// The ground of an area as the walker feels it: content/adventure/walk.json holds it in cells of 10 px, cut to the painting (the foot of
// a tree, not its tile), with everything that always stands there taken out. Gates, shut ways out, the portal and creatures are laid
// over it as they are now. An area without such a grid (a draft of the map builder) walks on its tiles. Pure.
import { canStand, type Rect, type Vec, type Walkable } from '../../../systems/character';
import { AB, ADVENTURE_CONTENT, MAPS, type AreaMap } from './config/content';
import { obstaclesOf } from './map2d/grid';
import { blockedTiles, distanceToThing, type Thing } from './maps';

const { cell: CELL, maps: GRIDS } = ADVENTURE_CONTENT.walk;
type Box = Pick<Thing, 'x' | 'y' | 'w' | 'h'>;

/** The rows of a grid, '1' walkable and '0' blocked. */
export function gridRows(words: readonly string[]): string[] {
  let above = '';
  return words.map((word) => {
    if (word === '') return above;
    let row = '';
    for (let i = 0; i < word.length; i += 2) row += ((i / 2) % 2 ? '1' : '0').repeat(parseInt(word.slice(i, i + 2), 36));
    return (above = row);
  });
}

/** The area's own grid, or null when it has none or is a draft of another shape. */
const gridOf = (map: AreaMap) => (MAPS[map.id] === map ? (GRIDS[map.id] ?? null) : null);

const fixed = new WeakMap<AreaGrid, readonly Rect[]>();
function fixedOf(grid: AreaGrid): readonly Rect[] {
  let rects = fixed.get(grid);
  if (!rects) fixed.set(grid, (rects = obstaclesOf(gridRows(grid.rows), CELL)));
  return rects;
}

/** The grid of an area as walk.json holds it. */
export type AreaGrid = (typeof GRIDS)[string];

/** The cells `id` (a gate, a creature on guard) shuts besides its tiles. */
export const seamOf = (map: AreaMap, id: string, grid: AreaGrid | null = gridOf(map)): Rect[] => (grid?.seams[id] ?? []).map(([x, y]) => ({ x: x * CELL, y: y * CELL, width: CELL, height: CELL }));

const boxRect = (t: number, b: Box): Rect => ({ x: b.x * t, y: b.y * t, width: b.w * t, height: b.h * t });

/** The foot of the ring of stones on its 2×2 tiles. */
const portalFoot = (t: number, p: { x: number; y: number }): Rect => ({ x: (p.x + 0.1) * t, y: (p.y + 0.9) * t, width: 1.8 * t, height: 1.1 * t });

/** The ground with `opened` gates open; `closed` = tiles shut now (locked ways out), `more` = anything else that stands in the way, px;
 * `grid` = the area's own by default (the admin tries a draft on the grid it would have). */
export function walkableOf(map: AreaMap, opened: ReadonlySet<string> = new Set(), closed: readonly Box[] = [], more: readonly Rect[] = [], grid: AreaGrid | null = gridOf(map)): Walkable {
  const t = map.tile;
  const size = { bounds: { x: 0, y: 0, width: map.cols * t, height: map.rows * t }, halfW: AB.explore.feetHalfWidth, halfH: AB.explore.feetHalfHeight };
  if (!grid) {
    const blocked = blockedTiles(map, opened, closed);
    const rows = Array.from({ length: map.rows }, (_, y) => blocked.slice(y * map.cols, (y + 1) * map.cols).map((b) => (b ? '0' : '1')).join(''));
    return { ...size, obstacles: [...obstaclesOf(rows, t), ...more] };
  }
  const gates = map.gates.filter((g) => !opened.has(g.id));
  const obstacles = [
    ...fixedOf(grid),
    ...gates.flatMap((g) => [boxRect(t, g), ...seamOf(map, g.id, grid)]),
    ...(map.portal ? [portalFoot(t, map.portal)] : []),
    ...closed.map((c) => boxRect(t, c)),
    ...more,
  ];
  return { ...size, obstacles };
}

/** Where the feet can get to from a point: spots `STEP` px apart. */
export interface Reach {
  has(p: Vec): boolean;
  /** The reached spot nearest to `p` within `far` px that `ok` accepts. */
  nearest(p: Vec, far: number, ok?: (p: Vec) => boolean): Vec | null;
}

const STEP = 5;

export function reachFrom(from: Vec, walk: Walkable): Reach {
  const cols = Math.floor(walk.bounds.width / STEP) + 1;
  const rows = Math.floor(walk.bounds.height / STEP) + 1;
  // 1 = the feet do not fit there: every obstacle grown by the half feet (their edges may touch).
  const shut = new Uint8Array(cols * rows);
  const close = (x0: number, y0: number, x1: number, y1: number) => {
    for (let y = Math.max(0, Math.floor(y0 / STEP) + 1); y * STEP < y1 && y < rows; y += 1) shut.fill(1, y * cols + Math.max(0, Math.floor(x0 / STEP) + 1), y * cols + Math.max(0, Math.min(cols, Math.ceil(x1 / STEP))));
  };
  for (const o of walk.obstacles) close(o.x - walk.halfW, o.y - walk.halfH, o.x + o.width + walk.halfW, o.y + o.height + walk.halfH);
  const { width, height } = walk.bounds;
  close(-STEP, -STEP, width + STEP, walk.halfH);
  close(-STEP, height - walk.halfH, width + STEP, height + STEP);
  close(-STEP, -STEP, walk.halfW, height + STEP);
  close(width - walk.halfW, -STEP, width + STEP, height + STEP);
  const seen = new Uint8Array(cols * rows);
  const queue: number[] = [];
  const add = (i: number) => {
    if (shut[i] || seen[i]) return;
    seen[i] = 1;
    queue.push(i);
  };
  const around = (p: Vec) => [[0, 0], [1, 0], [0, 1], [1, 1]].map(([dx, dy]) => ({ x: Math.floor(p.x / STEP) + dx!, y: Math.floor(p.y / STEP) + dy! })).filter((c) => c.x >= 0 && c.y >= 0 && c.x < cols && c.y < rows);
  for (const c of around(from)) add(c.y * cols + c.x);
  for (let q = 0; q < queue.length; q += 1) {
    const i = queue[q]!;
    const x = i % cols;
    if (x > 0) add(i - 1);
    if (x < cols - 1) add(i + 1);
    if (i >= cols) add(i - cols);
    if (i < cols * (rows - 1)) add(i + cols);
  }
  return {
    has: (p) => canStand(p, walk) && around(p).some((c) => seen[c.y * cols + c.x]),
    nearest(p, far, ok = () => true) {
      let best: Vec | null = null;
      let least = far;
      for (let y = Math.max(0, Math.ceil((p.y - far) / STEP)); y < rows && y * STEP <= p.y + far; y += 1)
        for (let x = Math.max(0, Math.ceil((p.x - far) / STEP)); x < cols && x * STEP <= p.x + far; x += 1) {
          const at = { x: x * STEP, y: y * STEP };
          const d = Math.hypot(at.x - p.x, at.y - p.y);
          if (seen[y * cols + x] && (best ? d < least : d <= least) && ok(at)) {
            best = at;
            least = d;
          }
        }
      return best;
    },
  };
}

/** How far to the side of a way out (tiles) the edge of the map still counts as it: the painted path is wider than its tiles. */
const MOUTH = 3;

/** The way out the party walks into at `p`: its tiles, or the edge of the area right beside them. */
export function exitAt(map: AreaMap, p: Vec): AreaMap['exits'][number] | undefined {
  const t = map.tile;
  const inside = map.exits.find((e) => distanceToThing(map, p, e) < t * 0.3);
  if (inside) return inside;
  const edge = 4;
  const { feetHalfWidth: w, feetHalfHeight: h } = AB.explore;
  const beside = (e: AreaMap['exits'][number]) => {
    const upright = (e.x === 0 && p.x - w <= edge) || (e.x + e.w === map.cols && p.x + w >= map.cols * t - edge);
    const flat = (e.y === 0 && p.y - h <= edge) || (e.y + e.h === map.rows && p.y + h >= map.rows * t - edge);
    return (upright || flat) && distanceToThing(map, p, e) < MOUTH * t;
  };
  return map.exits.filter(beside).sort((a, b) => distanceToThing(map, p, a) - distanceToThing(map, p, b))[0];
}
