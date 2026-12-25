// How the stream of a layered 2D map moves (design map-2d U5 §B8b). Pure: the time is passed in; the noise is a hash of the
// coordinates (no clock, no random number, no page). The view (scene/map2d/waterPipeline.ts) runs the same steps in GLSL, built
// from the numbers below; the functions here are that GLSL in TypeScript, for the tests and the capture scripts.
//
// Three things move, each on its own rhythm, and the whole repeats every LOOP_MS:
// - the painting itself slides a few pixels down the flow (two copies half a cycle apart cross-fade, the classic flow map),
//   with a slow wobble, so the painted ripples drift instead of new marks being laid on top;
// - three ripple layers: long thin streaks drawn out along the flow, sparse, clustered by a slow noise (calm and busy stretches,
//   never an even scatter of dots), each with its own speed and a slight heading; the last one is a broad shading, not a glint.
//   The streaks travel far enough (about 10 px per quarter second) for the eye to follow them down the stream;
// - near a bank, a lily pad or a rock (where the water mask ends) and in their wake, the second layer shows more streaks.
// Every layer's cycle starts at a place-dependent moment (a slow noise), so no cross-fade pulses over the whole stream at once.

export const LOOP_MS = 8000;

/** The pace a flow vector of length 1 stands for (the stream's own pace is 1, so its vectors are 1 / SPEED_MAX long, a fall's longer).
 * The same number as SPEED_MAX in scripts/art/map2d/water.py, which writes the pack's flow. */
export const SPEED_MAX = 2;

/** The pace (1 = the stream's own) a flow vector carries by its length; a vector with none (nothing there) is the stream's pace. */
export const paceOf = (fx: number, fy: number): number => {
  const len = Math.hypot(fx, fy);
  return len > 0.001 ? len * SPEED_MAX : 1;
};

/** The painting's slide: cycles per loop, px travelled per cycle, scale (px) of the noise that shifts the cycle per place, wobble. */
/** `meanPx`: how far round a point the view reads the painting's local mean (it keeps the contrast of the cross-fade there). */
export const SLIDE = { cycles: 6, travelPx: 36, phaseScale: 190, phaseSeed: 5.3, warpPx: 2.4, warpScale: 34, meanPx: 6 } as const;

export interface RippleLayer {
  /** Cycles per loop (an integer, so the loop closes) and px travelled per cycle: the speed is travelPx * cycles / LOOP_MS. */
  cycles: number;
  travelPx: number;
  /** Heading away from the flow (degrees). */
  turnDeg: number;
  /** Noise cell (px) and how far the streak reaches each way along its heading (noise cells, STREAK_TAPS samples). */
  scale: number;
  stretch: number;
  /** Noise values from..to fade the streak in: only the top of the noise glints, so the streaks are sparse. */
  from: number;
  to: number;
  /** Brightness a streak adds (0..1 of white) and the shading of the layer (± share of the colour). */
  glint: number;
  shade: number;
  seed: number;
}

export const RIPPLES: readonly RippleLayer[] = [
  { cycles: 4, travelPx: 100, turnDeg: 0, scale: 7, stretch: 2.6, from: 0.6, to: 0.7, glint: 0.3, shade: 0.02, seed: 3.1 },
  { cycles: 6, travelPx: 80, turnDeg: 12, scale: 4.5, stretch: 2.6, from: 0.62, to: 0.72, glint: 0.18, shade: 0, seed: 11.7 },
  { cycles: 5, travelPx: 72, turnDeg: -10, scale: 26, stretch: 1.6, from: 1, to: 1, glint: 0, shade: 0.13, seed: 23.9 },
];
/** Samples averaged along a streak's heading (an odd number): more make a longer, smoother thread. */
export const STREAK_TAPS = 7;
/** The slow noise that gathers the glints into busy stretches and calm ones: scale (px), the fade from..to, the calm share. */
export const DENSITY = { scale: 150, from: 0.35, to: 0.62, floor: 0.3, seed: 41.3 } as const;
/** Scale (px) of the noise that shifts each ripple layer's cycle per place. */
export const RIPPLE_PHASE_SCALE = 400;
/** The most all glints may add at one pixel, and the glint's colour. */
export const GLINT_MAX = 0.36;
export const GLINT_RGB = [0.9, 0.96, 1] as const;
/** Ripples by the water's edges: layer `layer` with a lower threshold, read `nearPx` around and `wakePx` upstream. */
export const EDGE = { layer: 1, from: 0.56, to: 0.68, glint: 0.14, nearPx: 9, wakePx: [11, 22], near: 0.7 } as const;

const fract = (v: number) => v - Math.floor(v);
const smooth = (a: number, b: number, v: number) => {
  if (b <= a) return v >= b ? 1 : 0;
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** A hash of a point to [0, 1) (Dave Hoskins' hash without sine, the same in the GLSL). */
export function hash(x: number, y: number): number {
  let [a, b, c] = [fract(x * 0.1031), fract(y * 0.1031), fract(x * 0.1031)];
  const d = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33);
  [a, b, c] = [a + d, b + d, c + d];
  return fract((a + b) * c);
}

/** Value noise in [0, 1]: the hash at whole points, smoothly between them. */
export function noise(x: number, y: number): number {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  let [u, v] = [x - i, y - j];
  [u, v] = [u * u * (3 - 2 * u), v * v * (3 - 2 * v)];
  const top = hash(i, j) * (1 - u) + hash(i + 1, j) * u;
  const low = hash(i, j + 1) * (1 - u) + hash(i + 1, j + 1) * u;
  return top * (1 - v) + low * v;
}

/** Noise averaged along a heading (dx, dy) over STREAK_TAPS samples `stretch` cells each way: threads drawn out that way. */
export function streak(x: number, y: number, dx: number, dy: number, stretch: number): number {
  const half = (STREAK_TAPS - 1) / 2;
  let sum = 0;
  for (let k = -half; k <= half; k += 1) sum += noise(x + (dx * stretch * k) / half, y + (dy * stretch * k) / half);
  return sum / STREAK_TAPS;
}

/** How busy the glints are at a point (0 calm .. 1 busy): a slow noise, the same for every layer. */
export const density = (x: number, y: number): number =>
  DENSITY.floor + (1 - DENSITY.floor) * smooth(DENSITY.from, DENSITY.to, noise(x / DENSITY.scale + DENSITY.seed, y / DENSITY.scale - DENSITY.seed));

/** Where a time falls in the loop, [0, 1). */
export const loopPhase = (timeMs: number): number => fract(timeMs / LOOP_MS);

/** A cross-faded cycle at a point: phase `a` (and `b`, half a cycle on) in [0, 1) and the weight of `a` (b weighs 1 - wa). */
export function cycle(loop: number, cycles: number, shift: number): { a: number; b: number; wa: number } {
  const a = fract(loop * cycles + shift);
  return { a, b: fract(a + 0.5), wa: 1 - Math.abs(2 * a - 1) };
}

/** The flow (fx, fy) turned by `deg` degrees. */
export function turn(fx: number, fy: number, deg: number): { x: number; y: number } {
  const r = (deg * Math.PI) / 180;
  return { x: fx * Math.cos(r) - fy * Math.sin(r), y: fx * Math.sin(r) + fy * Math.cos(r) };
}

/** The painting's slide at a point of the stream picture: where the two copies are read (px, before the wobble) and a's weight. `pace`: 1 = the stream's own. */
export function slideAt(x: number, y: number, fx: number, fy: number, timeMs: number, pace = 1) {
  const { a, b, wa } = cycle(loopPhase(timeMs), SLIDE.cycles, noise(x / SLIDE.phaseScale + SLIDE.phaseSeed, y / SLIDE.phaseScale + SLIDE.phaseSeed));
  const at = (p: number) => ({ x: x - fx * SLIDE.travelPx * pace * (p - 0.5), y: y - fy * SLIDE.travelPx * pace * (p - 0.5) });
  return { a: at(a), b: at(b), wa };
}

/** One ripple layer at a point: the glint it adds, its shading, and its raw values (copies a and b, a's weight) for the edge. */
export function rippleAt(x: number, y: number, fx: number, fy: number, timeMs: number, layer: RippleLayer, pace = 1) {
  const d = turn(fx, fy, layer.turnDeg);
  const s = layer.seed;
  const { a, b, wa } = cycle(loopPhase(timeMs), layer.cycles, noise(x / RIPPLE_PHASE_SCALE + s, y / RIPPLE_PHASE_SCALE - s));
  const at = (p: number) => streak((x - d.x * layer.travelPx * pace * (p - 0.5)) / layer.scale, (y - d.y * layer.travelPx * pace * (p - 0.5)) / layer.scale, d.x, d.y, layer.stretch * pace);
  const [va, vb] = [at(a), at(b)];
  const wb = 1 - wa;
  return {
    glint: layer.glint * density(x, y) * (smooth(layer.from, layer.to, va) * wa + smooth(layer.from, layer.to, vb) * wb),
    shade: layer.shade * ((va * wa + vb * wb) - 0.5) * 2,
    va,
    vb,
    wa,
  };
}

/** The ripples at a point away from any edge: the glint added (0..GLINT_MAX) and the shading (± share of the colour). */
export function waterAt(x: number, y: number, fx: number, fy: number, timeMs: number, pace = 1): { glint: number; shade: number } {
  let [glint, shade] = [0, 0];
  for (const layer of RIPPLES) {
    const r = rippleAt(x, y, fx, fy, timeMs, layer, pace);
    glint += r.glint;
    shade += r.shade;
  }
  return { glint: Math.min(GLINT_MAX, glint), shade };
}
