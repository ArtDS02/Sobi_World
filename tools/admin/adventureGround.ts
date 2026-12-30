// The walk grid of one area cut again after its things moved (content/adventure/walk.json, cells of 10 px). A chest or a spring blocks the
// oval of its painted foot; scripts/maps/walkGrid.py cut those ovals into the grid, so a moved thing must free its old oval and block its
// new one, or it leaves a wall nobody sees. The ovals follow scripts/maps/walkPack.py (`things`, `solids`); the pictures come from the page.
import { gridRows, type AreaGrid } from '../../src/areas/adventure/logic/ground';
import { WALK_TILES, thingsOf } from '../../src/areas/adventure/logic/maps';
import { objectKey } from '../../src/areas/adventure/logic/map2d/bind';
import { pictureOf, type Pack, type PackObject, type Piece } from '../../src/areas/adventure/logic/map2d/pack';
import { LOOSE_KINDS, footOf } from '../../src/areas/adventure/logic/map2d/placeObjects';
import type { AreaMap } from '../../src/areas/adventure/logic/config/content';

const CELL = 10;
/** Solid px of a picture drawn `w` × `h`, row by row. */
export type Solid = (picture: string, w: number, h: number) => ArrayLike<boolean | number>;

interface Oval { x: number; y: number; rx: number; ry: number; rail?: boolean }

/** Growth the party walks through, low flat rocks, rails: the same names as walkPack.py. */
const SOFT = /foliage|co_dam|hoa_|lau_say|soi_[ab]$|bui_|la_sen|bong|vet_|nam_nau|ke_chim|ken_to|re_da_troi|re_troi|dem_chan/;
const FLAT = /stone__(mau__da_b|rung__da_phang|bien__da_bo|dinh_giong__granit)/;
const RAIL = /lan_can/;
const TRUNK = /bark.*than|sapling|cay_/;

/** The drawn part of a picture, and the left and right of its lowest part. */
function shapeOf(solid: ArrayLike<boolean | number>, w: number, h: number) {
  const rowHas = (y: number) => { for (let x = 0; x < w; x += 1) if (solid[y * w + x]) return true; return false; };
  let top = 0;
  while (top < h && !rowHas(top)) top += 1;
  if (top === h) return null;
  let base = h - 1;
  while (!rowHas(base)) base -= 1;
  const span = (from: number) => {
    let left = w;
    let right = -1;
    for (let y = Math.max(0, from); y <= base; y += 1) for (let x = 0; x < w; x += 1) if (solid[y * w + x]) { if (x < left) left = x; if (x > right) right = x; }
    return [left, right + 1] as const;
  };
  return { top, base: base + 1, all: span(0), low: span(base - Math.max(6, Math.round((base - top) * 0.16))) };
}

/** The foot of an object standing at (0, 0). */
export function footOval(o: PackObject, solid: Solid): Oval | null {
  const s = shapeOf(solid(o.file, o.w, o.h), o.w, o.h);
  if (!s) return null;
  const [left, right] = s.low;
  const rx = Math.max(14, ((right - left) / 2) * (o.kind === 'npc' || o.kind === 'node' ? 0.7 : 0.92));
  const ry = Math.min(Math.max(12, rx * 0.55), 40);
  return { x: (left + right) / 2 - o.ax, y: s.base - o.ay - ry - 1, rx, ry };
}

/** What a piece of scenery blocks. */
function pieceOvals(p: Piece, solid: Solid): Oval[] {
  const kind = (p.file ?? '').replace(/\.\w+$/, '');
  if (p.onlyOpen || p.hiddenCover) return [];
  const flat = p.layer === 1 && FLAT.test(kind) && p.w >= 58 && p.h >= 40;
  const rail = RAIL.test(kind);
  if (!flat && (p.layer !== 2 || (!rail && (SOFT.test(kind) || p.w < 40)))) return [];
  const s = shapeOf(solid(pictureOf(p), p.w, p.h), p.w, p.h);
  if (!s) return [];
  const [x, y] = [p.x - p.ax, p.y - p.ay];
  const box = { x: x + (s.all[0] + s.all[1]) / 2, y: y + (s.top + s.base) / 2, w: s.all[1] - s.all[0], h: s.base - s.top };
  if (flat) return [{ x: box.x, y: box.y + 2, rx: box.w * 0.46, ry: box.h * 0.42 }];
  const half = (s.low[1] - s.low[0]) / 2;
  const mid = x + (s.low[0] + s.low[1]) / 2;
  if (rail) return [p.h > p.w ? { x: box.x, y: box.y + 12, rx: 4, ry: box.h / 2 - 14, rail } : { x: mid, y: y + s.base - 6, rx: half - 4, ry: 4, rail }];
  const rx = Math.max(10, half * (TRUNK.test(kind) ? 0.5 : 0.86));
  const ry = Math.min(Math.max(8, rx * 0.5), half < 70 ? 30 : 44);
  return [{ x: mid, y: y + s.base - ry - 1, rx, ry }];
}

/** The cells of an oval on a grid of `cols` × `rows`. */
function cellsOf(o: Oval, cols: number, rows: number): number[] {
  const out: number[] = [];
  const reach = o.rail ? 0 : 1;
  for (let y = Math.max(0, Math.floor((o.y - o.ry) / CELL) - reach); y <= Math.min(rows - 1, Math.floor((o.y + o.ry) / CELL) + reach); y += 1)
    for (let x = Math.max(0, Math.floor((o.x - o.rx) / CELL) - reach); x <= Math.min(cols - 1, Math.floor((o.x + o.rx) / CELL) + reach); x += 1)
      if (o.rail || (((x + 0.5) * CELL - o.x) / o.rx) ** 2 + (((y + 0.5) * CELL - o.y) / o.ry) ** 2 <= 1) out.push(y * cols + x);
  return out;
}

const closed = (o: PackObject) => o.state !== 'open' && o.state !== 'on';

/** One word per row, as walkGrid.py writes them: the lengths of its runs in base 36, two letters each; '' = the row above again. */
export function gridWords(rows: readonly string[]): string[] {
  let last: string | null = null;
  return rows.map((row) => {
    const runs = [...row.matchAll(/0+|1+/g)].map((m) => m[0].length);
    if (row.startsWith('1')) runs.unshift(0);
    const word = runs.map((n) => n.toString(36).padStart(2, '0')).join('');
    const out = word === last ? '' : word;
    last = word;
    return out;
  });
}

/** The cells under the feet of the loose things of `map`, by object key. */
export function thingCells(map: AreaMap, pack: Pack, solid: Solid): Map<string, number[]> {
  const cols = pack.width / CELL;
  const rows = pack.height / CELL;
  const out = new Map<string, number[]>();
  for (const t of thingsOf(map)) {
    if (!LOOSE_KINDS.has(t.kind)) continue;
    const o = pack.objects?.find((x) => x.kind === t.kind && x.id === t.id && closed(x));
    const oval = o && footOval(o, solid);
    if (!oval) continue;
    const [x, y] = footOf(map.tile, t);
    out.set(objectKey(t.kind, t.id), cellsOf({ ...oval, x: oval.x + x, y: oval.y + y }, cols, rows));
  }
  return out;
}

/** `grid` of `before` cut again for `after`; the same grid when no loose thing moved. */
export function recut(before: AreaMap, after: AreaMap, pack: Pack, grid: AreaGrid, solid: Solid): AreaGrid {
  const cols = pack.width / CELL;
  const rows = pack.height / CELL;
  const at = new Map(thingsOf(before).map((t) => [objectKey(t.kind, t.id), t]));
  const moved = new Set(thingsOf(after).filter((t) => LOOSE_KINDS.has(t.kind)).filter((t) => { const o = at.get(objectKey(t.kind, t.id)); return o && (o.x !== t.x || o.y !== t.y); }).map((t) => objectKey(t.kind, t.id)));
  if (moved.size === 0) return grid;
  const cells = gridRows(grid.rows).flatMap((r) => [...r].map((c) => c === '1'));
  const old = thingCells(before, pack, solid);
  const next = thingCells(after, pack, solid);
  const freed = new Set([...moved].flatMap((k) => old.get(k) ?? []));
  const xs = [...freed].map((i) => (i % cols) * CELL);
  const ys = [...freed].map((i) => Math.floor(i / cols) * CELL);
  const [x0, x1, y0, y1] = [Math.min(...xs) - CELL, Math.max(...xs) + 2 * CELL, Math.min(...ys) - CELL, Math.max(...ys) + 2 * CELL];
  // What else stands there keeps its foot: scenery (props are pieces too) and the things that stay.
  const feet = new Set([...next].flatMap(([k, list]) => (moved.has(k) ? [] : list)));
  const looseFiles = new Set(pack.objects?.filter((o) => o.kind !== 'prop').map((o) => o.file));
  for (const p of pack.pieces) {
    if (p.monster || p.variantOf || looseFiles.has(p.key)) continue;
    const [x, y] = [p.x - p.ax, p.y - p.ay];
    if (x > x1 || x + p.w < x0 || y > y1 || y + p.h < y0) continue;
    for (const o of pieceOvals(p, solid)) for (const i of cellsOf(o, cols, rows)) feet.add(i);
  }
  const k = before.tile / CELL;
  const way = (i: number) => WALK_TILES.has(before.terrain[Math.floor(Math.floor(i / cols) / k)]?.[Math.floor((i % cols) / k)] ?? '#');
  const opened = [...freed].filter((i) => !cells[i] && way(i) && !feet.has(i));
  for (const i of opened) cells[i] = true;
  for (const key of moved) for (const i of next.get(key) ?? []) cells[i] = false;
  // A freed cell the feet do not fit on is no ground (the body is 3 × 2 cells).
  const fits = (i: number) => {
    const [x, y] = [i % cols, Math.floor(i / cols)];
    for (let top = y - 1; top <= y; top += 1) for (let left = x - 2; left <= x; left += 1) {
      let all = true;
      for (let yy = top; yy < top + 2 && all; yy += 1) for (let xx = left; xx < left + 3 && all; xx += 1) all = xx < 0 || yy < 0 || xx >= cols || yy >= rows || cells[yy * cols + xx]!;
      if (all) return true;
    }
    return false;
  };
  for (const i of opened.filter((c) => cells[c] && !fits(c))) cells[i] = false;
  const text = Array.from({ length: rows }, (_, y) => cells.slice(y * cols, (y + 1) * cols).map((c) => (c ? '1' : '0')).join(''));
  return { ...grid, rows: gridWords(text) };
}

/** Is `next` only a new cut round the things that moved: nothing else changed, no wall opened, the new places blocked. */
export function cutProblems(before: AreaMap, after: AreaMap, grid: AreaGrid, next: AreaGrid): string[] {
  const [a, b] = [gridRows(grid.rows), gridRows(next.rows)];
  if (JSON.stringify(grid.seams) !== JSON.stringify(next.seams) || a.length !== b.length || a.some((r, y) => r.length !== b[y]!.length)) return ['Lưới đi gửi lên không khớp map.'];
  const boxes = (map: AreaMap) => new Map(thingsOf(map).filter((t) => LOOSE_KINDS.has(t.kind)).map((t) => [objectKey(t.kind, t.id), t]));
  const [was, now] = [boxes(before), boxes(after)];
  const moved = [...now].flatMap(([k, t]) => { const o = was.get(k); return o && (o.x !== t.x || o.y !== t.y) ? [o, t] : []; });
  const k = before.tile / CELL;
  /** Tiles a painted foot may stick out of its own tiles. */
  const ROOM = 3;
  const near = (x: number, y: number) => moved.some((t) => x >= (t.x - ROOM) * k && x < (t.x + t.w + ROOM) * k && y >= (t.y - ROOM) * k && y < (t.y + t.h + ROOM) * k);
  const out: string[] = [];
  a.forEach((row, y) => [...row].forEach((c, x) => {
    const d = b[y]![x];
    if (c === d || out.length) return;
    if (!near(x, y)) out.push('Lưới đi đổi ở chỗ không có vật nào dời.');
    else if (d === '1' && !WALK_TILES.has(before.terrain[Math.floor(y / k)]?.[Math.floor(x / k)] ?? '#')) out.push('Lưới đi mở vào tường hoặc nước.');
  }));
  for (const [key, t] of now) {
    const o = was.get(key);
    if (!o || (o.x === t.x && o.y === t.y)) continue;
    let blocked = 0;
    for (let y = t.y * k; y < (t.y + t.h) * k; y += 1) for (let x = t.x * k; x < (t.x + t.w) * k; x += 1) if (b[y]?.[x] === '0') blocked += 1;
    if (blocked < 4) out.push('Lưới đi chưa chặn chân vật ở chỗ mới.');
  }
  return out;
}
