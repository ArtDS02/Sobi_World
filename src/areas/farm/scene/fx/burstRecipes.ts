// The one-shot feedback bursts of the farm (fx-polish U3) as data: one recipe per fx id, each a few layers of pieces with their own
// motion, so every kind of feedback has its own rhythm (crumbs fall and settle, bubbles rise and pop into a ring, coins arc and flip,
// hearts float and sway, sparkles flash and spread, smoke swells and drifts). Pure: the plan and the pose of a piece at a time are
// plain numbers from a seeded rng, so the same seed draws the same burst (screenshots repeat). SceneEffects only draws them.
import type { FxId } from '../../../../core/config/assetIds';
import type { Rng } from '../../../../core/rng';
import { fxCount } from '../../../../ui/world/fxLevel';
import type { EffectsScale } from '../../../../systems/animation/rankAtmosphere';
import { FX_PUFF, FX_RING, FX_SPARK4 } from '../../../../ui/world/fxTextures';
import { SOFT_GLOW } from '../../../../ui/world/softTextures';
import { FX_CRUMB_KEYS } from './burstTextures';

type Range = readonly [number, number];
/** How a piece's size moves over its life (a multiplier of its size). */
export type ScaleCurve = 'pop' | 'popSwell' | 'flat' | 'grow' | 'flash' | 'ring' | 'shrink';

/** A small piece spawned where its parent is at one moment (a bubble's ring at its end, a coin's glint at its top). */
interface Child {
  texture: string;
  tint?: number;
  add?: boolean;
  /** Size of the child as a share of the parent's size (0 = `sizePx`). */
  sizeMul?: number;
  sizePx?: number;
  lifeMs: number;
  curve: ScaleCurve;
  alpha: number;
  spin?: number;
}

export interface BurstLayer {
  /** `art` = the fx id's own picture (the main shape); otherwise a shared fx texture key. */
  texture: 'art' | string;
  tint?: number;
  /** Pieces take these textures / tints in turn instead (mixed shards, puffs of slightly different greys). */
  textures?: readonly string[];
  tints?: readonly number[];
  /** Additive blend: only for things that really shine (a flash core, a glint). */
  add?: boolean;
  /** Pieces at full effects. */
  count: Range;
  /** Start of the pieces, spread across this window one after another (staggered, never all at once). */
  delayMs: Range;
  lifeMs: Range;
  /** After the motion ends, the piece stays where it landed and fades over this time. */
  restMs?: number;
  /** Longest side on screen, design px. */
  sizePx: Range;
  speed: Range;
  /** Phaser angle in degrees (270 = straight up). */
  angleDeg: Range;
  /** Every other piece takes the mirrored angle (left / right of the vertical), so a burst opens both ways. */
  sides?: boolean;
  /** Angles evenly over the range (a ring of pieces) instead of at random. */
  even?: boolean;
  /** Start offset; with `sides` the x offset goes to the side the piece flies to. */
  offsetX?: Range;
  offsetY?: Range;
  /** Design px / s². Negative = rises faster (buoyant). */
  gravity: number;
  /** Speed decay per second (pieces slow down and hang). */
  drag?: number;
  /** Turn speed in deg / s (either way). */
  spin?: Range;
  /** Side-to-side wobble. */
  sway?: { px: Range; hz: Range };
  /** Coin flip: scaleX follows cos(2π·hz·t). */
  flipHz?: Range;
  curve: ScaleCurve;
  alpha: number;
  /** Share of the life after which the piece fades out (1 = no fade before the rest). */
  fadeFrom: number;
  /** A child at the end of each piece (a bubble pops into a ring). */
  end?: Child;
  /** A child at the top of the arc of the first `count` pieces (a coin glints). */
  apex?: Child & { count: number };
}

export interface BurstPiece {
  texture: string;
  tint: number | null;
  add: boolean;
  delayMs: number;
  lifeMs: number;
  restMs: number;
  sizePx: number;
  x0: number;
  y0: number;
  vx: number;
  vy: number;
  gravity: number;
  drag: number;
  spin: number;
  angle0: number;
  swayPx: number;
  swayHz: number;
  swayPhase: number;
  flipHz: number;
  curve: ScaleCurve;
  alpha: number;
  fadeFrom: number;
}

export interface PiecePose {
  x: number;
  y: number;
  /** Multipliers of the piece's size (scaleX may be negative: a coin seen from the back). */
  scaleX: number;
  scaleY: number;
  angle: number;
  alpha: number;
}

const ART = 'art';
const generic: BurstLayer = { texture: ART, count: [2, 3], delayMs: [0, 200], lifeMs: [900, 1100], sizePx: [36, 44], speed: [40, 60], angleDeg: [260, 280], gravity: 0, sway: { px: [6, 10], hz: [0.9, 1.2] }, curve: 'pop', alpha: 1, fadeFrom: 0.6 };

export const BURST_RECIPES: Record<FxId, readonly BurstLayer[]> = {
  // Feeding: crumbs hop out to both sides, fall, settle beside the pig and fade; a little dust puff where they land.
  fx_crumb: [
    // They spill from in front of the pig's snout (not from above its head), so they show over the grass at once.
    { texture: 'shard', textures: FX_CRUMB_KEYS, count: [6, 8], delayMs: [0, 70], lifeMs: [360, 450], restMs: 700, sizePx: [22, 32], speed: [170, 270], angleDeg: [200, 240], sides: true, offsetX: [22, 40], offsetY: [40, 54], gravity: 1500, spin: [240, 520], curve: 'flat', alpha: 1, fadeFrom: 1 },
    { texture: ART, count: [2, 3], delayMs: [20, 80], lifeMs: [380, 460], restMs: 650, sizePx: [30, 38], speed: [150, 230], angleDeg: [215, 245], sides: true, offsetX: [18, 34], offsetY: [40, 52], gravity: 1500, spin: [150, 300], curve: 'flat', alpha: 1, fadeFrom: 1 },
    { texture: FX_PUFF, tint: 0xd8c49a, count: [1, 1], delayMs: [220, 260], lifeMs: [900, 900], sizePx: [80, 96], speed: [20, 40], angleDeg: [260, 280], offsetX: [-70, 70], offsetY: [105, 120], gravity: 0, drag: 2, curve: 'grow', alpha: 0.6, fadeFrom: 0.3 },
  ],
  // Washing: bubbles of mixed sizes rise one after another, wobbling, and each pops into a thin ring.
  fx_bubble: [
    {
      texture: ART, count: [5, 8], delayMs: [0, 260], lifeMs: [700, 1100], sizePx: [29, 62], speed: [80, 150], angleDeg: [230, 310], offsetX: [-40, 40], offsetY: [0, 24], gravity: -60,
      sway: { px: [8, 16], hz: [1.6, 2.4] }, curve: 'popSwell', alpha: 1, fadeFrom: 0.88,
      end: { texture: FX_RING, tint: 0xa9dcf7, sizeMul: 1.25, lifeMs: 470, curve: 'ring', alpha: 0.8 },
    },
  ],
  // Selling: coins jump up in arcs to both sides, flip as they fly and drop back; two of them glint at the top.
  fx_coin: [
    {
      texture: ART, count: [5, 7], delayMs: [0, 120], lifeMs: [850, 1050], sizePx: [40, 52], speed: [360, 440], angleDeg: [238, 255], sides: true, gravity: 950, flipHz: [2.5, 4],
      curve: 'pop', alpha: 1, fadeFrom: 0.75,
      apex: { count: 2, texture: FX_SPARK4, tint: 0xfff0b0, add: true, sizePx: 38, lifeMs: 280, curve: 'flash', alpha: 1, spin: 200 },
    },
  ],
  // Petting / love: a few hearts pop in (0 → 1.15 → 1) and float up slowly, swaying.
  fx_heart: [
    { texture: ART, count: [3, 5], delayMs: [0, 260], lifeMs: [1050, 1350], sizePx: [40, 56], speed: [70, 110], angleDeg: [255, 285], offsetX: [-18, 18], offsetY: [-5, 5], gravity: -40, sway: { px: [12, 22], hz: [1, 1.5] }, curve: 'pop', alpha: 1, fadeFrom: 0.6 },
  ],
  // Celebration: one soft flash, a ring opening, and four-point stars thrown out above the pig, turning and slowing down.
  fx_sparkle: [
    { texture: SOFT_GLOW, tint: 0xfff3c4, add: true, count: [1, 1], delayMs: [0, 0], lifeMs: [120, 120], sizePx: [130, 130], speed: [0, 0], angleDeg: [270, 270], gravity: 0, curve: 'flash', alpha: 0.5, fadeFrom: 0 },
    { texture: FX_RING, tint: 0xffd36b, count: [1, 1], delayMs: [20, 20], lifeMs: [480, 480], sizePx: [150, 150], speed: [0, 0], angleDeg: [270, 270], gravity: 0, curve: 'ring', alpha: 0.85, fadeFrom: 0.2 },
    { texture: ART, count: [4, 6], delayMs: [0, 80], lifeMs: [750, 1100], sizePx: [40, 58], speed: [240, 380], angleDeg: [190, 350], even: true, gravity: 30, drag: 4.5, spin: [120, 260], curve: 'shrink', alpha: 1, fadeFrom: 0.5 },
    { texture: FX_SPARK4, tint: 0xffe48a, count: [2, 4], delayMs: [40, 140], lifeMs: [600, 900], sizePx: [24, 34], speed: [300, 420], angleDeg: [200, 340], even: true, gravity: 30, drag: 4, spin: [160, 320], curve: 'shrink', alpha: 1, fadeFrom: 0.45 },
  ],
  // A box appears: puffs of smoke swell, turn a little and drift up as they thin out.
  fx_smoke: [
  // Separate puffs of warm grey-white (different sizes and ages) thrown apart, so they never merge into one yellow cloud.
    { texture: FX_PUFF, tints: [0xf6f3ee, 0xd9d3cb, 0xe9e4dd], count: [4, 6], delayMs: [0, 260], lifeMs: [900, 1300], sizePx: [50, 72], speed: [130, 200], angleDeg: [190, 350], even: true, offsetY: [-4, 8], gravity: -45, drag: 1.8, spin: [15, 40], curve: 'grow', alpha: 1, fadeFrom: 0.45 },
    { texture: ART, count: [1, 1], delayMs: [0, 0], lifeMs: [520, 520], sizePx: [52, 52], speed: [20, 30], angleDeg: [265, 275], gravity: -30, curve: 'grow', alpha: 0.75, fadeFrom: 0.3 },
  ],
  fx_sick: [generic],
  fx_pregnant: [generic],
  fx_zzz: [generic],
};

const within = (rng: Rng, [a, b]: Range) => a + rng.next() * (b - a);
const sign = (rng: Rng) => (rng.next() < 0.5 ? -1 : 1);
const DEG = Math.PI / 180;

function child(parent: BurstPiece, c: Child, atMs: number): BurstPiece {
  const at = piecePose(parent, atMs);
  const x = at?.x ?? parent.x0;
  const y = at?.y ?? parent.y0;
  return {
    ...parent, texture: c.texture, tint: c.tint ?? null, add: !!c.add, delayMs: parent.delayMs + atMs, lifeMs: c.lifeMs, restMs: 0,
    sizePx: c.sizePx ?? parent.sizePx * (c.sizeMul ?? 1), x0: x, y0: y, vx: 0, vy: 0, gravity: 0, drag: 0, spin: c.spin ?? 0, angle0: 0,
    swayPx: 0, swayHz: 0, flipHz: 0, curve: c.curve, alpha: c.alpha, fadeFrom: 0,
  };
}

/** The pieces of one burst at an effects level (off = none, light ≈ half): positions are relative to the burst origin. */
export function planBurst(fx: FxId, rng: Rng, scale: EffectsScale): BurstPiece[] {
  const out: BurstPiece[] = [];
  for (const layer of BURST_RECIPES[fx]) {
    const designed = Math.floor(within(rng, [layer.count[0], layer.count[1] + 0.999]));
    const n = fxCount(designed, scale);
    for (let i = 0; i < n; i++) {
      const slot = n > 1 ? (i + rng.next()) / n : 0;
      const raw = layer.even && n > 1 ? layer.angleDeg[0] + (layer.angleDeg[1] - layer.angleDeg[0]) * ((i + 0.3 + rng.next() * 0.4) / n) : within(rng, layer.angleDeg);
      const angle = layer.sides && i % 2 === 1 ? 540 - raw : raw;
      const speed = within(rng, layer.speed);
      const piece: BurstPiece = {
        texture: layer.textures ? layer.textures[i % layer.textures.length]! : layer.texture,
        tint: layer.tints ? layer.tints[i % layer.tints.length]! : (layer.tint ?? null), add: !!layer.add,
        delayMs: Math.round(layer.delayMs[0] + (layer.delayMs[1] - layer.delayMs[0]) * slot),
        lifeMs: Math.round(within(rng, layer.lifeMs)), restMs: layer.restMs ?? 0, sizePx: within(rng, layer.sizePx),
        x0: layer.offsetX ? within(rng, layer.offsetX) * (layer.sides && Math.cos(angle * DEG) < 0 ? -1 : 1) : 0, y0: layer.offsetY ? within(rng, layer.offsetY) : 0,
        vx: Math.cos(angle * DEG) * speed, vy: Math.sin(angle * DEG) * speed, gravity: layer.gravity, drag: layer.drag ?? 0,
        spin: layer.spin ? within(rng, layer.spin) * sign(rng) : 0, angle0: layer.spin ? rng.next() * 360 : 0,
        swayPx: layer.sway ? within(rng, layer.sway.px) : 0, swayHz: layer.sway ? within(rng, layer.sway.hz) : 0, swayPhase: rng.next() * Math.PI * 2,
        flipHz: layer.flipHz ? within(rng, layer.flipHz) : 0, curve: layer.curve, alpha: layer.alpha, fadeFrom: layer.fadeFrom,
      };
      out.push(piece);
      if (layer.end) out.push(child(piece, layer.end, piece.lifeMs - 20));
      if (layer.apex && i < layer.apex.count && piece.vy < 0 && piece.gravity > 0) {
        out.push(child(piece, layer.apex, Math.max(0, (-piece.vy / piece.gravity) * 1000 - 40)));
      }
    }
  }
  return out;
}

/** How long a burst lasts after its start (the last piece gone). */
export const burstMs = (pieces: readonly BurstPiece[]): number => pieces.reduce((m, p) => Math.max(m, p.delayMs + p.lifeMs + p.restMs), 0);

function curveAt(curve: ScaleCurve, ms: number, u: number): number {
  const out = (k: number) => 1 - (1 - k) * (1 - k);
  switch (curve) {
    case 'pop':
    case 'popSwell': {
      const base = ms < 70 ? 0.2 + 0.95 * (ms / 70) : ms < 140 ? 1.15 - 0.15 * ((ms - 70) / 70) : 1;
      if (curve === 'popSwell') return u > 0.8 ? base * (1 + 0.2 * ((u - 0.8) / 0.2)) : base;
      return u > 0.75 ? base * (1 - 0.35 * ((u - 0.75) / 0.25)) : base;
    }
    case 'flat':
      return ms < 60 ? 0.4 + 0.6 * (ms / 60) : 1;
    case 'grow':
      return 0.45 + 0.8 * out(u);
    case 'flash':
      return 0.6 + 0.6 * u;
    case 'ring':
      return 0.2 + 0.8 * (1 - (1 - u) ** 3);
    case 'shrink':
      return ms < 60 ? ms / 60 : 1 - 0.5 * u;
  }
}

/** Where a piece is `ms` after its own start (its delay already passed); null before it starts or once it is gone. */
export function piecePose(p: BurstPiece, ms: number): PiecePose | null {
  if (ms < 0 || ms > p.lifeMs + p.restMs) return null;
  const moving = Math.min(ms, p.lifeMs);
  const t = moving / 1000;
  const u = p.lifeMs > 0 ? moving / p.lifeMs : 1;
  const k = p.drag > 0 ? (1 - Math.exp(-p.drag * t)) / p.drag : t;
  const x = p.x0 + p.vx * k + (p.swayPx ? p.swayPx * Math.sin(2 * Math.PI * p.swayHz * t + p.swayPhase) : 0);
  const y = p.y0 + p.vy * k + 0.5 * p.gravity * t * t;
  const s = curveAt(p.curve, moving, u);
  let flip = p.flipHz ? Math.cos(2 * Math.PI * p.flipHz * t) : 1;
  if (Math.abs(flip) < 0.12) flip = flip < 0 ? -0.12 : 0.12;
  let alpha: number;
  // Settled pieces hold for 40 % of the rest, then fade (a readable afterglow).
  if (ms > p.lifeMs) alpha = p.alpha * Math.min(1, (1 - (ms - p.lifeMs) / Math.max(1, p.restMs)) / 0.6);
  else if (p.curve === 'flash') alpha = p.alpha * (1 - u) ** 1.5;
  else alpha = u <= p.fadeFrom ? p.alpha : p.alpha * ((1 - u) / Math.max(0.001, 1 - p.fadeFrom));
  return { x, y, scaleX: s * flip, scaleY: s, angle: p.angle0 + (p.spin * t), alpha: Math.max(0, Math.min(1, alpha)) };
}
