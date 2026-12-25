// One piece of a one-shot effect of the world (fx-polish U4: garden water, harvest, ripening, cloud spring / cauldron, the
// upgrade sequence) as plain numbers, and where it is at a moment. A piece either flies (start velocity, gravity, drag, sway) or
// follows a path to a target (an arc with a lift); it may lean along its velocity and stretch with its speed (a falling drop),
// flip like a turning petal, and it settles and fades after its motion. Pure: the scene only draws the poses.
import type { Rng } from '../../core/rng';

/** How a piece's size moves over its life (a multiplier of its size). */
export type PieceCurve = 'pop' | 'flat' | 'grow' | 'flash' | 'ring' | 'shrink' | 'land' | 'gather';

export interface Piece {
  /** Texture key. */
  key: string;
  tint: number | null;
  /** Additive blend: only for things that really shine (a star's flash, a short core). */
  add: boolean;
  delayMs: number;
  lifeMs: number;
  /** After the motion the piece stays where it ended and fades over this time. */
  restMs: number;
  /** Longest side on screen, design px. */
  sizePx: number;
  /** Height : width of the drawn piece against its texture (0.35 = a ring lying flat on the ground). */
  flatten: number;
  x0: number;
  y0: number;
  vx: number;
  vy: number;
  /** Design px / s² (negative rises). */
  gravity: number;
  /** Speed decay per second. */
  drag: number;
  /** A path to a target instead of a flight: eased from (x0, y0) to (x1, y1), lifted by `lift` px at the middle. */
  to: { x: number; y: number; lift: number; ease: 'in' | 'out' | 'inOut' } | null;
  /** Turn speed, deg / s. */
  spin: number;
  angle0: number;
  /** Lean along the velocity (the texture's top is the trailing end) and stretch by `stretch` per 1000 px/s of speed. */
  align: boolean;
  stretch: number;
  /** The texture's long side is its x axis (a streak), not its y (a drop): it leans and stretches along x. */
  alongX: boolean;
  swayPx: number;
  swayHz: number;
  swayPhase: number;
  /** A petal turning over: scaleX follows cos(2π·hz·t). */
  flipHz: number;
  curve: PieceCurve;
  alpha: number;
  /** Share of the motion after which the piece fades (1 = holds until its rest). */
  fadeFrom: number;
}

export interface PiecePose {
  x: number;
  y: number;
  scaleX: number;
  scaleY: number;
  angle: number;
  alpha: number;
}

const DEFAULTS: Omit<Piece, 'key' | 'lifeMs' | 'sizePx'> = {
  tint: null, add: false, delayMs: 0, restMs: 0, flatten: 1, x0: 0, y0: 0, vx: 0, vy: 0, gravity: 0, drag: 0, to: null, spin: 0, angle0: 0,
  align: false, stretch: 0, alongX: false, swayPx: 0, swayHz: 0, swayPhase: 0, flipHz: 0, curve: 'flat', alpha: 1, fadeFrom: 0.6,
};

/** A piece with the quiet defaults for everything not given. */
export const piece = (p: Partial<Piece> & Pick<Piece, 'key' | 'lifeMs' | 'sizePx'>): Piece => ({ ...DEFAULTS, ...p });

/** A number in [a, b) from the rng. */
export const within = (rng: Rng, a: number, b: number): number => a + rng.next() * (b - a);

/** How long a set of pieces lasts (the last one gone). */
export const piecesMs = (pieces: readonly Piece[]): number => pieces.reduce((m, p) => Math.max(m, p.delayMs + p.lifeMs + p.restMs), 0);

/** Time (ms after its start) when a flying piece without drag comes down through `y` (relative to its start); null if never. */
export function landingMs(p: Pick<Piece, 'vy' | 'gravity'>, y: number): number | null {
  const a = p.gravity / 2;
  if (a <= 0) return null;
  const d = p.vy * p.vy + 4 * a * y;
  if (d < 0) return null;
  return ((-p.vy + Math.sqrt(d)) / (2 * a)) * 1000;
}

const easeOf = (e: 'in' | 'out' | 'inOut', u: number) => (e === 'in' ? u * u : e === 'out' ? 1 - (1 - u) * (1 - u) : u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u));

function curveAt(curve: PieceCurve, ms: number, u: number, rest: number): number {
  switch (curve) {
    case 'pop':
      return ms < 80 ? 0.25 + 0.95 * (ms / 80) : ms < 160 ? 1.2 - 0.2 * ((ms - 80) / 80) : u > 0.75 ? 1 - 0.4 * ((u - 0.75) / 0.25) : 1;
    case 'flat':
      return ms < 60 ? 0.4 + 0.6 * (ms / 60) : 1;
    case 'grow':
      return 0.5 + 0.7 * (1 - (1 - u) * (1 - u));
    case 'flash':
      return 0.5 + 0.7 * Math.min(1, u * 2.5);
    case 'ring':
      return 0.15 + 0.85 * (1 - (1 - u) ** 3);
    case 'shrink':
      return ms < 70 ? ms / 70 : 1 - 0.6 * u;
    case 'gather':
      return 1 - 0.55 * u;
    case 'land': {
      // Shrinks a little on the way, then bounces once where it lands (0.7 → 0.95 → 0.7) at the start of its rest.
      if (rest <= 0) return 1 - 0.3 * u;
      return 0.7 * (1 + 0.35 * Math.sin(Math.min(1, rest / 240) * Math.PI));
    }
  }
}

/** Where a piece is `ms` after its own start; null before it starts or once it is gone. */
export function piecePose(p: Piece, ms: number): PiecePose | null {
  if (ms < 0 || ms > p.lifeMs + p.restMs) return null;
  const moving = Math.min(ms, p.lifeMs);
  const rest = ms - moving;
  const t = moving / 1000;
  const u = p.lifeMs > 0 ? moving / p.lifeMs : 1;
  let x: number;
  let y: number;
  let vx: number;
  let vy: number;
  if (p.to) {
    const e = easeOf(p.to.ease, u);
    const lift = 4 * u * (1 - u) * p.to.lift;
    x = p.x0 + (p.to.x - p.x0) * e;
    y = p.y0 + (p.to.y - p.y0) * e - lift;
    vx = p.to.x - p.x0;
    vy = p.to.y - p.y0 - p.to.lift * (4 - 8 * u);
  } else {
    const k = p.drag > 0 ? (1 - Math.exp(-p.drag * t)) / p.drag : t;
    const slow = p.drag > 0 ? Math.exp(-p.drag * t) : 1;
    x = p.x0 + p.vx * k;
    y = p.y0 + p.vy * k + 0.5 * p.gravity * t * t;
    vx = p.vx * slow;
    vy = p.vy * slow + p.gravity * t;
  }
  if (p.swayPx) x += p.swayPx * Math.sin(2 * Math.PI * p.swayHz * t + p.swayPhase);
  const s = curveAt(p.curve, moving, u, rest);
  let sx = s;
  let sy = s * p.flatten;
  let angle = p.angle0 + p.spin * t;
  if (p.align) {
    angle = (Math.atan2(vy, vx) * 180) / Math.PI - (p.alongX ? 0 : 90);
    const speed = Math.hypot(vx, vy) / 1000;
    const k = Math.min(1.9, 1 + p.stretch * speed);
    if (p.alongX) {
      sx *= k;
      sy /= Math.sqrt(k);
    } else {
      sy *= k;
      sx /= Math.sqrt(k);
    }
  }
  if (p.flipHz) {
    const f = Math.cos(2 * Math.PI * p.flipHz * t + p.swayPhase);
    sx *= Math.abs(f) < 0.15 ? (f < 0 ? -0.15 : 0.15) : f;
  }
  let alpha: number;
  if (rest > 0) alpha = p.alpha * Math.min(1, (1 - rest / Math.max(1, p.restMs)) / 0.6);
  else if (p.curve === 'flash') alpha = p.alpha * (u < 0.3 ? 1 : (1 - u) / 0.7);
  else alpha = u <= p.fadeFrom ? p.alpha : p.alpha * ((1 - u) / Math.max(0.001, 1 - p.fadeFrom));
  return { x, y, scaleX: sx, scaleY: sy, angle, alpha: Math.max(0, Math.min(1, alpha)) };
}
