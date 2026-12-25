// The U6 round-2 proof of map2dFallStep.ts (design map-2d U5 §B10): the still pictures that show the fall and the pond's west lobe
// moving (map2dMotionProof.ts), the numbers against the first round's (v1) frames, and the grown rim of the water mask (the
// pack's mask minus the traced `walk.water` polygons of the scene profile). It also writes where the game stood (state + foes),
// so map2dFallCompare.ts can read the first round's frames with the same mask and screen mapping.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { PNG } from 'pngjs';
import type { ObjectsReport } from '../../src/areas/adventure/scene/map2d/objectLayer';
import type { Map2dState } from '../../src/areas/adventure/scene/map2d/map2dRenderer';
import { bandProof, cropsProof, motionProof, type Box } from './map2dMotionProof';
import { crowd, type Mask } from './map2dWaterStep';
import { flowLine, kymograph } from './map2dWaterLook';
import { AREA, world } from './map2dWaterStrip';

/** The fall's own water (world px): the segment of the scene profile and its foot down to the north bridge's deck. */
export const FALL_WORLD: Box = { x0: 1480, y0: 0, x1: 1700, y1: 280 };
/** The pond's west lobe at the main bridge (world px). */
export const LOBE_WORLD: Box = { x0: 960, y0: 490, x1: 1160, y1: 650 };
const SCENE = join(process.cwd(), 'scripts', 'art', 'map2d', 'scenes', 'forest_deep.json');

export interface Place { state: Map2dState; foes: ObjectsReport['foes'] }

/** The screen box of a world box (clipped to the 1600 x 900 stage). */
export function screenOf(s: Map2dState, b: Box): Box {
  const k = s.screenPerPx;
  const sx = (x: number) => Math.round(s.view.left + (x - s.view.x) * k);
  const sy = (y: number) => Math.round(s.view.top + (y - s.view.y) * k);
  return { x0: Math.max(0, sx(b.x0)), y0: Math.max(0, sy(b.y0)), x1: Math.min(1600, sx(b.x1)), y1: Math.min(900, sy(b.y1)) };
}

/** The traced water polygons (game = world px) filled into a bitmap of the pack's size, scanline by scanline. */
function tracedWater(width: number, height: number): Uint8Array {
  const polys = (JSON.parse(readFileSync(SCENE, 'utf8')) as { walk: { water: [number, number][][] } }).walk.water;
  const out = new Uint8Array(width * height);
  for (let y = 0; y < height; y += 1) {
    const xs: number[] = [];
    for (const poly of polys)
      poly.forEach(([ax, ay], i) => {
        const [bx, by] = poly[(i + 1) % poly.length]!;
        if (ay > y + 0.5 !== by > y + 0.5) xs.push(ax + ((y + 0.5 - ay) * (bx - ax)) / (by - ay));
      });
    xs.sort((p, q) => p - q);
    for (let k = 0; k + 1 < xs.length; k += 2)
      for (let x = Math.max(0, Math.ceil(xs[k]! - 0.5)); x < Math.min(width, Math.ceil(xs[k + 1]! - 0.5)); x += 1) out[y * width + x] = 1;
  }
  return out;
}

let traced: { w: number; h: number; bits: Uint8Array } | null = null;
const inTraced = (x: number, y: number, w = 2560, h = 1440) => {
  if (!traced) traced = { w, h, bits: tracedWater(w, h) };
  const [ix, iy] = [Math.floor(x), Math.floor(y)];
  return ix >= 0 && iy >= 0 && ix < traced.w && iy < traced.h && traced.bits[iy * traced.w + ix] === 1;
};

/** Screen-pixel tests at a place: the water (mask, crowd left out), the grown rim, the traced core. */
export function tests(place: Place, mask: Mask) {
  const skip = crowd(place.state, place.foes);
  const at = (x: number, y: number) => world(place.state, x, y);
  return {
    touched: (x: number, y: number) => {
      const w = at(x, y);
      return mask.touched(w.x, w.y) && !skip(w.x, w.y);
    },
    water: (x: number, y: number) => {
      const w = at(x, y);
      return mask.inside(w.x, w.y);
    },
    wet: (x: number, y: number) => {
      const w = at(x, y);
      return mask.inside(w.x, w.y) && !skip(w.x, w.y);
    },
    band: (x: number, y: number) => {
      const w = at(x, y);
      return mask.touched(w.x, w.y) && !inTraced(w.x, w.y) && !skip(w.x, w.y);
    },
    core: (x: number, y: number) => {
      const w = at(x, y);
      return mask.inside(w.x, w.y) && inTraced(w.x, w.y) && !skip(w.x, w.y);
    },
  };
}

/** The fall's proof and numbers from its strip (`tag` names the pictures, e.g. fall / fall_v1). */
export function fallProof(frames: PNG[], place: Place, mask: Mask, out: string, fine: PNG[], tag = 'fall') {
  const t = tests(place, mask);
  return motionProof(frames, screenOf(place.state, FALL_WORLD), t.wet, out, tag, 4, t.water, fine);
}

/** The stream at P12 (the strip's default area) and the pond's west lobe, from the strip at the main bridge. */
export function pondProof(frames: PNG[], place: Place, mask: Mask, out: string, fine: PNG[], tag = 'lobe') {
  const t = tests(place, mask);
  const lobe = motionProof(frames, screenOf(place.state, LOBE_WORLD), t.wet, out, tag, 10, t.water, fine);
  const stream = motionProof(frames, AREA, t.wet, out, `${tag}_p12_area`);
  return { lobe, stream };
}

/** Two stretches of the lobe's shore (world px): earth, rock, grass and the painted water line. */
const SHORE_WORLD: Box[] = [{ x0: 1060, y0: 490, x1: 1150, y1: 610 }, { x0: 960, y0: 590, x1: 1050, y1: 710 }];

/** The shore 4x larger with the water off and at three moments of the strip 500 ms apart. */
export const shoreProof = (off: PNG, frames: PNG[], place: Place, out: string) =>
  cropsProof([off, frames[0]!, frames[2]!, frames[4]!], SHORE_WORLD.map((b) => screenOf(place.state, b)), 4, join(out, 'm2d_proof_shore_off_0_500_1000.png'));

/** The lobe's kymograph along its own flow (ex, ey), from the fine frames: time runs down, downstream is to the right. */
export function flowKymo(fine: PNG[], place: Place, mask: Mask, flow: { x: number; y: number }, out: string) {
  const t = tests(place, mask);
  const { width, height } = fine[0]!;
  const lum = fine.map((f) => Float32Array.from({ length: width * height }, (_, i) => 0.2126 * f.data[i * 4]! + 0.7152 * f.data[i * 4 + 1]! + 0.0722 * f.data[i * 4 + 2]!));
  const mean = new Float32Array(width * height);
  for (const l of lum) for (let i = 0; i < mean.length; i += 1) mean[i]! += l[i]! / lum.length;
  const look = { lum, residual: lum.map((l) => l.map((v, i) => v - mean[i]!)), width, height };
  const b = screenOf(place.state, LOBE_WORLD);
  const pts: [number, number][] = [];
  for (let y = b.y0; y < b.y1; y += 2) for (let x = b.x0; x < b.x1; x += 2) if (t.water(x, y)) pts.push([x, y]);
  const path = join(out, 'm2d_proof_lobe_kymo_flow.png');
  writeFileSync(path, PNG.sync.write(kymograph(look, flowLine(look, t.water, pts, flow.x, flow.y, 130), 130, 12, 4, 2)));
  return path;
}

/** The grown rim at a place, between frames one gap apart. */
export function rimProof(a: PNG, b: PNG, off: PNG, place: Place, mask: Mask, out: string, tag: string) {
  const t = tests(place, mask);
  return bandProof(a, b, off, { x0: 0, y0: 0, x1: 1600, y1: 900 }, t.band, t.core, t.touched, out, tag);
}

export function savePlace(out: string, tag: string, place: Place) {
  writeFileSync(join(out, `m2d_place_${tag}.json`), JSON.stringify(place));
}
