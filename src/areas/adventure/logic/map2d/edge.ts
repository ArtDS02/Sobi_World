// Where the 2D map's camera may look (design map-2d U6a): never past the picture's edges. A frame smaller than the picture along an
// axis stops at the edge on that axis; a frame bigger than the picture (a very wide stage) is centred and the rest is the flat
// surround, which the picture runs into over a ramp (no hard edge). Pure.

/** Game px inside the picture's edge over which it fades into the surround, where the frame shows more than the picture. */
export const RAMP_PX = 64;
/** The ramp's ease: the higher, the less of the picture's own edge is touched (the party's tile next to the edge stays clear). */
export const RAMP_EASE = 2.4;

/** The camera centre along one axis, kept so the frame (`view` px wide in game px) stays inside the picture (`size` px); centred when it does not fit. */
export function clampCentre(centre: number, view: number, size: number): number {
  if (view >= size) return size / 2;
  return Math.min(size - view / 2, Math.max(view / 2, centre));
}

const lowScroll = (viewPx: number, stagePx: number, zoom: number) => Math.ceil(((viewPx - stagePx) / 2) * zoom - 1e-6) / zoom + 0;
const highScroll = (viewPx: number, stagePx: number, size: number, zoom: number) => Math.floor((size - viewPx / 2 - stagePx / 2) * zoom + 1e-6) / zoom + 0;

/** A scroll kept inside `scrollRange` (left as it is when there is none). Called every frame: makes no objects. */
export function keepScroll(scroll: number, viewPx: number, stagePx: number, size: number, zoom: number): number {
  if (viewPx >= size) return scroll;
  const lo = lowScroll(viewPx, stagePx, zoom);
  const hi = highScroll(viewPx, stagePx, size, zoom);
  return lo <= hi ? Math.min(hi, Math.max(lo, scroll)) : scroll;
}

/** The scroll range [lo, hi] (game px, the camera's own `scroll`, whole screen pixels at `zoom`) that keeps the frame inside the picture, or null when it does not fit. */
export function scrollRange(viewPx: number, stagePx: number, size: number, zoom: number): [number, number] | null {
  if (viewPx >= size) return null;
  const lo = lowScroll(viewPx, stagePx, zoom);
  const hi = highScroll(viewPx, stagePx, size, zoom);
  return lo <= hi ? [lo, hi] : null;
}

/** Share (0..1) of the surround's colour at `distance` px inside the picture's edge: 1 at the edge, 0 from RAMP_PX in. */
export function rampAlpha(distance: number): number {
  const t = Math.min(1, Math.max(0, 1 - distance / RAMP_PX));
  return t ** RAMP_EASE;
}

/** The biggest brightness step (0..1 of the full range) between two neighbours of a line of values (0..255). */
export function maxJump(values: readonly number[]): number {
  let jump = 0;
  for (let i = 1; i < values.length; i += 1) jump = Math.max(jump, Math.abs(values[i]! - values[i - 1]!) / 255);
  return jump;
}
