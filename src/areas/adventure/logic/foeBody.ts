// Creatures are solid (owner, 1.1): a group that stands on an area blocks the ground under its feet, as wide as it is drawn there, and one
// on guard its whole line. A body the party's feet are already on (a creature that came back, night falling, an older save) blocks
// nothing until they are off it, so nobody is ever shut in. The scene's ground and the touch both read it here. Pure.
import type { Rect, Vec } from '../../../systems/character';
import { AB, type AreaMap, type MapGroup } from './config/content';
import { mapDrawing } from './foeSizes';
import { seamOf } from './ground';
import { guardCells } from './guards';

/** Half the feet of a drawing as a share of its width, and the px they are kept between. */
const FEET_SHARE = 0.3;
const HALF_WIDTH = { min: 18, max: 140 } as const;
/** How deep the feet are for their width, px between. */
const DEPTH_SHARE = 0.55;
const HALF_DEPTH = { min: 10, max: 56 } as const;
/** The feet of a drawing stand this far under the middle of its tile (objectLayer.ts). */
const FEET_BELOW = 8;
/** The gap between the party's feet and a body within which the party stands right against it, px (a sleeping one lets it closer). */
export const BODY_TOUCH = { awake: 15, asleep: 9 } as const;

const within = (v: number, r: { min: number; max: number }) => Math.min(r.max, Math.max(r.min, v));

/** The oval of the feet of a group: its middle and half sizes. */
export function foeFeet(map: Pick<AreaMap, 'tile'>, g: Pick<MapGroup, 'x' | 'y' | 'kind' | 'disguise' | 'reach'>, art: string): { x: number; y: number; hx: number; hy: number } {
  const t = map.tile;
  const wide = g.disguise ? t * 0.5 : Math.min(mapDrawing(art, g.kind).w * FEET_SHARE, g.reach ?? Infinity) * t;
  const hx = within(wide, HALF_WIDTH);
  const hy = within(hx * DEPTH_SHARE, HALF_DEPTH);
  return { x: (g.x + 0.5) * t, y: (g.y + 0.5) * t + FEET_BELOW - hy, hx, hy };
}

/** The oval as three flat boxes, so the party slips round its corners. */
export function foeBody(map: Pick<AreaMap, 'tile'>, g: Pick<MapGroup, 'x' | 'y' | 'kind' | 'disguise' | 'reach'>, art: string): Rect[] {
  const f = foeFeet(map, g, art);
  return [[1, 0.45], [0.8, 0.75], [0.5, 1]].map(([kx, ky]) => ({ x: f.x - f.hx * kx!, y: f.y - f.hy * ky!, width: 2 * f.hx * kx!, height: 2 * f.hy * ky! }));
}

/** Px between the party's feet at `p` and a box (0 = touching or on it). */
function gap(p: Vec, r: Rect): number {
  const { feetHalfWidth: w, feetHalfHeight: h } = AB.explore;
  return Math.hypot(Math.max(r.x - p.x - w, 0, p.x - w - r.x - r.width), Math.max(r.y - p.y - h, 0, p.y - h - r.y - r.height));
}

const onIt = (p: Vec, r: Rect) => {
  const { feetHalfWidth: w, feetHalfHeight: h } = AB.explore;
  return p.x + w > r.x && p.x - w < r.x + r.width && p.y + h > r.y && p.y - h < r.y + r.height;
};

/** Px between the party's feet and the body of a group. */
export const bodyGap = (map: AreaMap, g: MapGroup, art: string, p: Vec): number => Math.min(...foeBody(map, g, art).map((r) => gap(p, r)));

/** Is the party right against the body of a group. */
export const atBody = (map: AreaMap, g: MapGroup, art: string, p: Vec, asleep: boolean, slack = 0): boolean => bodyGap(map, g, art, p) < (asleep ? BODY_TOUCH.asleep : BODY_TOUCH.awake) + slack;

/** What the groups still standing block now, px, by group id: their bodies and the lines they hold. */
export function standingBodies(map: AreaMap, groups: readonly { id: string; defeated: boolean; art: string }[], party: Vec): Map<string, Rect[]> {
  const t = map.tile;
  const out = new Map<string, Rect[]>();
  for (const g of groups) {
    if (g.defeated) continue;
    const row = map.groups.find((x) => x.id === g.id);
    if (!row) continue;
    const body = foeBody(map, row, g.art);
    const rects = body.some((r) => onIt(party, r)) ? [] : body;
    if (row.guard) {
      const line = [...guardCells(map, [g], party).map((c) => ({ x: c.x * t, y: c.y * t, width: t, height: t })), ...seamOf(map, g.id)];
      if (!line.some((r) => onIt(party, r))) rects.push(...line);
    }
    if (rects.length) out.set(g.id, rects);
  }
  return out;
}
