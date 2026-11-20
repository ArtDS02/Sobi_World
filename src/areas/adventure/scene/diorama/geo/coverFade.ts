// The fade of a hidden nook's 3D canopy (docs/agent-loop/forest-3d/design.md §A "Vùng ẩn (E)"). Pure: no three, no clock. The canopy
// is whole (1, opaque) until the LEADER's foot tile is inside a cover's rectangle grown by PAD tiles each way; then it eases over
// FADE_S seconds (smoothstep) to its variant's floor — A: 0 (the canopy is then hidden, no shadow), B: SHEER (a thin veil that still
// casts its dappled shadow). Leaving eases it back to whole. The game's own cover rules (`coverAt`, findCover, foundSecrets) are not
// read nor changed here: this only draws.

export type CoverVariant = 'A' | 'B';

export interface CoverRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Seconds of one fade, either way. */
export const FADE_S = 0.5;
/** Tiles the rectangle grows each way for the leader's foot (the canopy starts thinning one step before the nook). */
export const PAD = 1;
/** What is left of the canopy in variant B (a veil of leaves). */
export const SHEER = 0.15;

/** The floor of a variant (what the canopy fades to while the leader is in). */
export const floorOf = (v: CoverVariant): number => (v === 'B' ? SHEER : 0);

/** True when tile (tx, ty) (the leader's foot tile) is in a rectangle grown by PAD. */
export function inPadded(rects: readonly CoverRect[], tx: number, ty: number): boolean {
  return rects.some((c) => tx >= c.x - PAD && tx < c.x + c.w + PAD && ty >= c.y - PAD && ty < c.y + c.h + PAD);
}

/** Where the canopy fades to with the leader's feet at (x, y) tiles (its foot tile decides). */
export function fadeTarget(rects: readonly CoverRect[], x: number, y: number, v: CoverVariant): number {
  return inPadded(rects, Math.floor(x), Math.floor(y)) ? floorOf(v) : 1;
}

/** The running fade: its value now, the value its current ease started from, where it goes, and the seconds into that ease. */
export interface FadeState {
  value: number;
  from: number;
  to: number;
  t: number;
}

export const newFade = (): FadeState => ({ value: 1, from: 1, to: 1, t: FADE_S });

const ease = (k: number) => k * k * (3 - 2 * k);

/** Moves the fade `dt` seconds toward `target` (a new target restarts the ease from where the fade is now). Returns the state. */
export function stepFade(s: FadeState, target: number, dt: number): FadeState {
  if (target !== s.to) {
    s.from = s.value;
    s.to = target;
    s.t = 0;
  }
  s.t = Math.min(FADE_S, s.t + Math.max(0, dt));
  s.value = s.from + (s.to - s.from) * ease(s.t / FADE_S);
  return s;
}
