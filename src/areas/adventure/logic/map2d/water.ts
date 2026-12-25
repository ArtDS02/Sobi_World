// The stream of a layered 2D map pack (design map-2d U5 §B8b): the pack's entry for it (the stream picture, the baked ground
// cut to the water, listed under its name in the pack's files like every other picture) and its flow field on a grid of cells.
// Pure. How the water moves over time lives in waterMotion.ts.
import { z } from 'zod';

const name = z.string().regex(/^[\w-]+$/);
const size = z.number().int().positive();

/** The stream picture's entry in a pack: where it lies (game px), its cell grid, the flow at the grid's corners, the cells with water. */
export const waterSchema = z.object({
  file: name,
  x: z.number(),
  y: z.number(),
  w: size,
  h: size,
  cell: size,
  cols: size,
  rows: size,
  /** (cols + 1) x (rows + 1) corners, row by row: unit vector [fx, fy] of the flow at each. */
  flow: z.array(z.number().min(-1).max(1)),
  /** Index (row * cols + col) of every cell that holds water. */
  cells: z.array(z.number().int().min(0)),
});
export type PackWater = z.infer<typeof waterSchema>;

/** What the shape alone does not say. */
export function waterProblem(w: PackWater): string | null {
  if (w.cols * w.cell < w.w || w.rows * w.cell < w.h || (w.cols - 1) * w.cell >= w.w || (w.rows - 1) * w.cell >= w.h) return 'water: cols x rows cells do not cover the picture';
  if (w.flow.length !== 2 * (w.cols + 1) * (w.rows + 1)) return `water.flow: ${w.flow.length} numbers, expected ${2 * (w.cols + 1) * (w.rows + 1)}`;
  if (w.cells.some((c) => c >= w.cols * w.rows)) return 'water.cells: an index is outside the grid';
  return new Set(w.cells).size === w.cells.length ? null : 'water.cells: an index is listed twice';
}

/** A flow vector as the 0xRRGGBB tint a quad's corner carries to the shader (x in red, y in green), 0..255 for -1..1. */
export const flowTint = (fx: number, fy: number): number => (Math.round((fx * 0.5 + 0.5) * 255) << 16) | (Math.round((fy * 0.5 + 0.5) * 255) << 8);

/** The flow vector a tint carries (the shader's own decoding). */
export const tintFlow = (tint: number): { x: number; y: number } => ({ x: (((tint >> 16) & 255) / 255) * 2 - 1, y: (((tint >> 8) & 255) / 255) * 2 - 1 });

/** The flow at a point of the stream picture, bilinear between the four corners of its cell. */
export function flowAt(w: PackWater, x: number, y: number): { x: number; y: number } {
  const gx = Math.min(w.cols, Math.max(0, x / w.cell));
  const gy = Math.min(w.rows, Math.max(0, y / w.cell));
  const i = Math.min(w.cols - 1, Math.floor(gx));
  const j = Math.min(w.rows - 1, Math.floor(gy));
  const [u, v] = [gx - i, gy - j];
  const at = (cx: number, cy: number, k: 0 | 1) => w.flow[2 * (cy * (w.cols + 1) + cx) + k]!;
  const lerp = (k: 0 | 1) => (at(i, j, k) * (1 - u) + at(i + 1, j, k) * u) * (1 - v) + (at(i, j + 1, k) * (1 - u) + at(i + 1, j + 1, k) * u) * v;
  return { x: lerp(0), y: lerp(1) };
}

/** One quad of the view: a cell with water, its place and its frame in the picture, and the tints of its four corners (flow). */
export interface WaterCell { index: number; x: number; y: number; fx: number; fy: number; w: number; h: number; tints: [number, number, number, number] }

/** The cells with water, each cut to the picture's size, with the flow at its corners. */
export function waterCells(w: PackWater): WaterCell[] {
  const tint = (i: number, j: number) => flowTint(w.flow[2 * (j * (w.cols + 1) + i)]!, w.flow[2 * (j * (w.cols + 1) + i) + 1]!);
  return w.cells.map((index) => {
    const i = index % w.cols;
    const j = Math.floor(index / w.cols);
    const [fx, fy] = [i * w.cell, j * w.cell];
    return { index, x: w.x + fx, y: w.y + fy, fx, fy, w: Math.min(w.cell, w.w - fx), h: Math.min(w.cell, w.h - fy), tints: [tint(i, j), tint(i + 1, j), tint(i, j + 1), tint(i + 1, j + 1)] };
  });
}
