// What a film's drawing code is given and gives back (decision 108). A painter draws the whole 1600 x 900 frame of a moment and
// keeps nothing between frames, so any moment can be drawn in any order (next picture, pause, the frame check of the tests).
export const FILM_W = 1600;
export const FILM_H = 900;

export type Art = Readonly<Record<string, HTMLImageElement>>;
export type Ctx = CanvasRenderingContext2D;

export interface PainterInput {
  ctx: Ctx;
  art: Art;
  seconds: number;
  /** How the film is told (core/story/rules `variantNow`); null: plainly. */
  variant: string | null;
}

/** Draws second `t`; `still` = the player asked for less motion: one resting pose a picture, plain fades between them. */
export type Paint = (t: number, still: boolean) => void;
export type MakePainter = (input: PainterInput) => Paint;

export const { sin, cos, PI, exp, min, max, abs, floor, sqrt } = Math;
export const TAU = PI * 2;
export const cap = (x: number): number => max(0, min(1, x));
export const lerp = (a: number, b: number, k: number): number => a + (b - a) * k;
/** 0 before `a`, 1 after `b`, smooth between. */
export const ease = (t: number, a: number, b: number): number => {
  const x = cap((t - a) / (b - a));
  return x * x * (3 - 2 * x);
};
/** 1 between `a` and `b`, with `len` seconds of fade at both ends. */
export const env = (t: number, a: number, b: number, len = 0.45): number => ease(t, a, a + len) * (1 - ease(t, b - len, b));

export function surface(w = FILM_W, h = FILM_H): { canvas: HTMLCanvasElement; ctx: Ctx } {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('no 2D canvas for the film');
  return { canvas, ctx };
}
