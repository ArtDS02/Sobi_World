import type { CutoutRig } from '../../../content/schemas/anim/cutout';
import { REST, type Local, type LocalPose } from '../animation/clip';

export const RAD = Math.PI / 180;
export interface Point { x: number; y: number }
export interface Matrix extends Point { a: number; b: number; c: number; d: number }

export const IDENTITY: Matrix = { a: 1, b: 0, c: 0, d: 1, x: 0, y: 0 };
export const clamp = (x: number, min: number, max: number) => Math.min(max, Math.max(min, x));
export const smooth = (x: number) => { const t = clamp(x, 0, 1); return t * t * (3 - 2 * t); };
export const fract = (x: number) => x - Math.floor(x);

export function project(m: Matrix, x: number, y: number): Point {
  return { x: m.x + m.a * x + m.c * y, y: m.y + m.b * x + m.d * y };
}

export function unproject(m: Matrix, x: number, y: number): Point {
  const det = m.a * m.d - m.b * m.c;
  const dx = x - m.x;
  const dy = y - m.y;
  return { x: (m.d * dx - m.c * dy) / det, y: (m.a * dy - m.b * dx) / det };
}

function localMatrix(parent: Matrix, px: number, py: number, l: Readonly<Local>): Matrix {
  const sin = Math.sin(l.rot * RAD);
  const cos = Math.cos(l.rot * RAD);
  return {
    ...project(parent, px + l.x, py + l.y),
    a: (parent.a * cos + parent.c * sin) * l.sx,
    b: (parent.b * cos + parent.d * sin) * l.sx,
    c: (parent.c * cos - parent.a * sin) * l.sy,
    d: (parent.d * cos - parent.b * sin) * l.sy,
  };
}

/** Exact affine FK, also used by the evaluator for planting soles against the ground. */
export function matrices(rig: CutoutRig, pose: LocalPose): Map<string, Matrix> {
  const result = new Map<string, Matrix>([['root', localMatrix(IDENTITY, 0, 0, pose.get('root') ?? REST)]]);
  const solve = (id: string): Matrix => {
    const known = result.get(id);
    if (known) return known;
    const { at, parent } = rig.parts[id]!;
    const matrix = localMatrix(solve(parent ?? 'root'), at[0], at[1], pose.get(id) ?? REST);
    result.set(id, matrix);
    return matrix;
  };
  for (const id of Object.keys(rig.parts)) solve(id);
  return result;
}
