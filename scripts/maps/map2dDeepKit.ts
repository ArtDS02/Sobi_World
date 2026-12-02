// Pieces of map2dDeep.ts (design map-2d U5 §B6): the Deep Forest's review points computed from maps.json and the pack (nothing
// placed by hand), reading the game's `window.map2dGame`, and the brightness steps of the surplus strips around the picture.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { PNG } from 'pngjs';
import { canStand } from '../../src/systems/character';
import { MAPS, type AreaMap } from '../../src/areas/adventure/logic/config/content';
import { hidesParty, partyBodies } from '../../src/areas/adventure/logic/map2d/layers';
import { maxJump } from '../../src/areas/adventure/logic/map2d/edge';
import { parsePack, type Pack, type Piece } from '../../src/areas/adventure/logic/map2d/pack';
import { tileCenter, walkableOf, WALK_TILES } from '../../src/areas/adventure/logic/maps';
import type { Map2dState } from '../../src/areas/adventure/scene/map2d/map2dRenderer';

export const DEEP = 'map_forest_deep';
export interface Point { x: number; y: number }
export interface Box { left: number; top: number; right: number; bottom: number }

export const gameState = (page: Page) => page.evaluate('window.map2dGame.state()') as Promise<Map2dState>;
export const hasHook = (page: Page) => page.evaluate('typeof window.map2dGame !== "undefined"') as Promise<boolean>;
export const placeAt = (page: Page, p: Point, facing?: 'up' | 'down' | 'left' | 'right') => page.evaluate(`window.map2dGame.place(${p.x}, ${p.y}, ${facing ? `'${facing}'` : 'undefined'})`);
export const overview = (page: Page, on: boolean, zoom?: number) => page.evaluate(`window.map2dGame.overview(${on}, ${zoom ?? 'undefined'})`);

/** The checked pack, the content map it draws and the folder it lies in on disk. */
export interface Deep { pack: Pack; map: AreaMap; dir: string }

export async function loadDeep(origin: string, packBase: string): Promise<Deep> {
  const result = parsePack(await (await fetch(`${origin}${packBase}/scene.json`)).json());
  if (!result.ok) throw new Error(`pack ${packBase}: ${result.reason}`);
  return { pack: result.pack, map: MAPS[DEEP]!, dir: join(process.cwd(), packBase) };
}

/** The point itself when the party's feet can stand there on the game's ground (maps.json), else the nearest such spot on a 10 px grid. */
export function standNear(map: AreaMap, p: Point): Point {
  const ground = walkableOf(map);
  for (let r = 0; r <= 400; r += 10)
    for (let a = 0; a < (r === 0 ? 1 : 36); a += 1) {
      const q = { x: p.x + Math.cos((a / 36) * 6.283) * r, y: p.y + Math.sin((a / 36) * 6.283) * r };
      if (canStand(q, ground)) return q;
    }
  throw new Error(`no standing spot near ${p.x},${p.y}`);
}

/** The tiles of the shortest walk from the spawn to the east exit (the main road), terrain only. */
export function mainRoad(map: AreaMap): Point[] {
  const open = (x: number, y: number) => x >= 0 && y >= 0 && x < map.cols && y < map.rows && WALK_TILES.has(map.terrain[y]![x]!);
  const to = map.exits.find((e) => e.id === 'exit_f2_east')!;
  const prev = new Map<number, number>();
  const id = (x: number, y: number) => y * map.cols + x;
  const queue = [map.spawn];
  prev.set(id(map.spawn.x, map.spawn.y), -1);
  for (let i = 0; i < queue.length; i += 1) {
    const c = queue[i]!;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const [x, y] = [c.x + dx, c.y + dy];
      if (open(x, y) && !prev.has(id(x, y))) {
        prev.set(id(x, y), id(c.x, c.y));
        queue.push({ x, y });
      }
    }
  }
  const road: Point[] = [];
  for (let at = id(to.x, to.y); at >= 0 && prev.has(at); at = prev.get(at)!) road.push({ x: at % map.cols, y: Math.floor(at / map.cols) });
  return road;
}

const pictures = new Map<string, PNG>();
/** The alpha (0..255) of a piece's picture at a point of the piece's own px. */
export function alphaReader(deep: Deep, p: Piece) {
  const file = join(deep.dir, deep.pack.files[p.key]!);
  if (!pictures.has(file)) pictures.set(file, PNG.sync.read(readFileSync(file)));
  const img = pictures.get(file)!;
  return (x: number, y: number) => img.data[(Math.floor((y * img.height) / p.h) * img.width + Math.floor((x * img.width) / p.w)) * 4 + 3] ?? null;
}

export interface Points { spawn: Point; trunk: Piece; behind: Point; front: Point }

/**
 * P1 the spawn; P2 / P3 behind / in front of the tallest layer-2 trunk (whole inside the pack, its foot within 6 tiles of the
 * main road) that, by the cover rule on its own picture, hides the leader from behind and not from the front.
 */
export function pointsOf(deep: Deep): Points {
  const { pack, map } = deep;
  const road = mainRoad(map);
  const near = (p: Piece) => road.some((t) => Math.abs(Math.floor(p.x / map.tile) - t.x) <= 6 && Math.abs(Math.floor(p.y / map.tile) - t.y) <= 6);
  const whole = (p: Piece) => p.x - p.ax >= 0 && p.y - p.ay >= 0 && p.x - p.ax + p.w <= pack.width && p.y - p.ay + p.h <= pack.height;
  const trunks = pack.pieces.filter((p) => p.layer === 2 && !p.monster && !p.variantOf && !p.onlyOpen && !p.hiddenCover && whole(p) && near(p)).sort((a, b) => b.h - a.h);
  const covers = (p: Piece, at: Point) => hidesParty({ ...p, layer: 2 }, partyBodies(at, []), alphaReader(deep, p), false);
  for (const p of trunks) {
    const behind = standNear(map, { x: p.x, y: p.y - 20 });
    const front = standNear(map, { x: p.x, y: p.y + 30 });
    if (behind.y < p.y && front.y > p.y && Math.abs(behind.x - p.x) <= 24 && Math.abs(front.x - p.x) <= 24 && covers(p, behind) && !covers(p, front)) return { spawn: tileCenter(map, map.spawn.x, map.spawn.y), trunk: p, behind, front };
  }
  throw new Error(`no trunk near the main road (${trunks.length} candidates) hides the leader from behind and not from the front`);
}

/** The walkable tile of a column (or a row) nearest the spawn's row (the exit's middle), as the party's spot for an edge check. */
export function edgeSpots(map: AreaMap): Record<'left' | 'right' | 'bottom', Point> {
  const open = (x: number, y: number) => WALK_TILES.has(map.terrain[y]![x]!);
  const nearest = (cells: Point[], to: Point) => cells.filter((c) => open(c.x, c.y)).sort((a, b) => Math.hypot(a.x - to.x, a.y - to.y) - Math.hypot(b.x - to.x, b.y - to.y))[0]!;
  const column = (x: number) => Array.from({ length: map.rows }, (_, y) => ({ x, y }));
  const south = map.exits.find((e) => e.id === 'exit_f2_south')!;
  const bottom = Array.from({ length: map.cols }, (_, x) => ({ x, y: map.rows - 2 }));
  return {
    left: tileCenter(map, 1, nearest(column(1), map.spawn).y),
    right: tileCenter(map, map.cols - 2, nearest(column(map.cols - 2), map.spawn).y),
    bottom: tileCenter(map, nearest(bottom, { x: south.x + south.w / 2, y: south.y }).x, map.rows - 2),
  };
}

const luma = (img: PNG, x: number, y: number) => {
  const i = (y * img.width + x) * 4;
  return 0.2126 * img.data[i]! + 0.7152 * img.data[i + 1]! + 0.0722 * img.data[i + 2]!;
};

/** The screen rectangle of a world rectangle (clipped to the canvas), from what the game says of its camera. */
export function screenBox(s: Map2dState, x0: number, y0: number, x1: number, y1: number): Box {
  const sx = (x: number) => Math.round(s.view.left + (x - s.view.x) * s.screenPerPx);
  const sy = (y: number) => Math.round(s.view.top + (y - s.view.y) * s.screenPerPx);
  return { left: Math.max(sx(x0), Math.ceil(s.view.left)), top: Math.max(sy(y0), Math.ceil(s.view.top)), right: Math.min(sx(x1), Math.floor(s.view.left + s.view.width)), bottom: Math.min(sy(y1), Math.floor(s.view.top + s.view.height)) };
}

/** The biggest brightness step between neighbouring columns (`along` cols) or rows of a screen rectangle (each one's mean). */
export function stripJump(png: Buffer, box: Box, along: 'cols' | 'rows'): { jump: number; lines: number; box: Box } {
  const img = PNG.sync.read(png);
  const values: number[] = [];
  if (along === 'cols')
    for (let x = box.left; x < box.right; x += 1) {
      let sum = 0;
      for (let y = box.top; y < box.bottom; y += 1) sum += luma(img, x, y);
      values.push(sum / Math.max(1, box.bottom - box.top));
    }
  else
    for (let y = box.top; y < box.bottom; y += 1) {
      let sum = 0;
      for (let x = box.left; x < box.right; x += 1) sum += luma(img, x, y);
      values.push(sum / Math.max(1, box.right - box.left));
    }
  return { jump: maxJump(values), lines: values.length, box };
}
