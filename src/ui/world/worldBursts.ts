// The small one-shot effects of the Garden and the Cloud (fx-polish U4) as pieces (systems/animation/fxPiece.ts): water drops that
// lean and stretch along their arc and land in a flat ring with two or three droplets, a soft mist, bubbles that sway and pop into
// a ring, ripening stars one after another, a harvest trail of stars. Pure: a seeded rng and plain numbers, so the same seed draws
// the same picture. Coordinates are relative to the effect's origin.
import type { Rng } from '../../core/rng';
import { landingMs, piece, within, type Piece } from '../../systems/animation/fxPiece';
import { FX_BUBBLE, FX_DROP, FX_MOTE, FX_PUFF, FX_RING, FX_SPARK4 } from './fxTextures';

const WATER = { body: 0x3a98d8, light: 0x6cbcec, ring: 0x4aa6e0, mist: 0xe4f5ff } as const;
const GRAVITY = 1500;

export interface DropFan {
  count: number;
  /** Horizontal reach of a drop, px (both sides in turn). */
  reach: readonly [number, number];
  /** Height of the arc above the origin, px. */
  rise: readonly [number, number];
  /** Where the ground is below the origin, px. */
  ground: readonly [number, number];
  /** Drops leave one after another over this window. */
  spreadMs: number;
  sizePx: readonly [number, number];
  /** Leans the fan to one side (−1..1, e.g. a turning sprinkler head). */
  lean?: number;
  /** Tint of the landing ring (a pale ring reads on blue water). */
  ringTint?: number;
}

/** A splash where a drop lands: a flat ring on the ground and two or three droplets hopping out. */
function landing(rng: Rng, x: number, y: number, at: number, size: number, k: number, ringTint: number = WATER.ring): Piece[] {
  const out = [piece({ key: FX_RING, tint: ringTint, delayMs: at, lifeMs: 520, sizePx: size * 2.6, flatten: 0.35, x0: x, y0: y, curve: 'ring', alpha: 1, fadeFrom: 0.35 })];
  const kids = 2 + (k % 2);
  for (let j = 0; j < kids; j++) {
    const side = j % 2 === 0 ? -1 : 1;
    const vy = -within(rng, 170, 250);
    const life = landingMs({ vy, gravity: GRAVITY }, 0) ?? 260;
    out.push(piece({ key: FX_DROP, tint: WATER.light, delayMs: at, lifeMs: life, sizePx: size * within(rng, 0.48, 0.6), x0: x, y0: y, vx: side * within(rng, 60, 130), vy, gravity: GRAVITY, align: true, stretch: 0.5, alpha: 0.95, fadeFrom: 0.7 }));
  }
  return out;
}

/** Drops thrown up and out, falling back in arcs, each landing in a ring with droplets. */
export function planDropFan(f: DropFan, rng: Rng): Piece[] {
  const out: Piece[] = [];
  for (let k = 0; k < f.count; k++) {
    const side = k % 2 === 0 ? -1 : 1;
    const h = within(rng, f.rise[0], f.rise[1]);
    const vy = -Math.sqrt(2 * GRAVITY * h);
    const ground = within(rng, f.ground[0], f.ground[1]);
    const life = landingMs({ vy, gravity: GRAVITY }, ground) ?? 600;
    const reach = within(rng, f.reach[0], f.reach[1]) * side * (1 + (f.lean ?? 0) * side * 0.35);
    const delay = Math.round((f.spreadMs * (k + rng.next() * 0.6)) / Math.max(1, f.count));
    const size = within(rng, f.sizePx[0], f.sizePx[1]);
    out.push(piece({ key: FX_DROP, tint: WATER.body, delayMs: delay, lifeMs: life, sizePx: size, x0: side * within(rng, 0, 6), vx: (reach / life) * 1000, vy, gravity: GRAVITY, align: true, stretch: 0.8, alpha: 1, fadeFrom: 1 }));
    out.push(...landing(rng, reach, ground, delay + life, size, k, f.ringTint));
  }
  return out;
}

/** A soft mist: a few pale puffs swelling and thinning, with a few fine drops settling through them. */
export function planMist(rng: Rng, spread: number, puffs: number, drops: number): Piece[] {
  const out: Piece[] = [];
  for (let k = 0; k < puffs; k++) {
    out.push(piece({ key: FX_PUFF, tint: WATER.mist, delayMs: k * 90, lifeMs: within(rng, 800, 1100), sizePx: within(rng, 56, 80), x0: within(rng, -spread, spread), y0: within(rng, -24, 8), vy: -within(rng, 10, 24), vx: within(rng, -10, 10), spin: within(rng, -20, 20), curve: 'grow', alpha: 0.38, fadeFrom: 0.35 }));
  }
  for (let k = 0; k < drops; k++) {
    out.push(piece({ key: FX_DROP, tint: WATER.body, delayMs: 60 + k * 80, lifeMs: within(rng, 420, 560), sizePx: within(rng, 13, 17), x0: within(rng, -spread, spread), y0: -within(rng, 40, 64), vy: within(rng, 40, 80), gravity: 500, align: true, stretch: 0.6, alpha: 0.9, fadeFrom: 0.75 }));
  }
  return out;
}

/** Bubbles of mixed sizes (×0.5–1.2) rising one after another, swaying, each popping into a thin ring; a wisp of steam. */
export function planBubbles(rng: Rng, count: number, basePx: number, tint: number, ring: number): Piece[] {
  const out: Piece[] = [];
  for (let k = 0; k < count; k++) {
    const life = within(rng, 800, 1150);
    const vy = -within(rng, 80, 130);
    const x0 = within(rng, -50, 50);
    const p = piece({ key: FX_BUBBLE, tint, delayMs: Math.round(k * 70 + rng.next() * 30), lifeMs: life, sizePx: basePx * within(rng, 0.5, 1.2), x0, vy, gravity: -20, swayPx: within(rng, 6, 12), swayHz: within(rng, 1.5, 2.4), swayPhase: rng.next() * Math.PI * 2, curve: 'pop', alpha: 1, fadeFrom: 0.92 });
    out.push(p);
    const t = life / 1000;
    const px = x0 + p.swayPx * Math.sin(2 * Math.PI * p.swayHz * t + p.swayPhase);
    out.push(piece({ key: FX_RING, tint: ring, delayMs: p.delayMs + life - 20, lifeMs: 300, sizePx: p.sizePx * 1.4, x0: px, y0: vy * t - 10 * t * t, curve: 'ring', alpha: 0.85, fadeFrom: 0.2 }));
  }
  for (let k = 0; k < 2; k++) {
    out.push(piece({ key: FX_PUFF, tint: 0xf1eaff, delayMs: 120 + k * 260, lifeMs: 1000, sizePx: within(rng, 60, 76), x0: within(rng, -18, 18), y0: -10, vy: -within(rng, 30, 45), spin: within(rng, -25, 25), curve: 'grow', alpha: 0.45, fadeFrom: 0.3 }));
  }
  return out;
}

/** A crop that just ripened: two or three four-point stars popping one after another (150 ms apart), a few rising motes. */
export function planRipen(rng: Rng): Piece[] {
  const out: Piece[] = [];
  const spots = [
    [-26, -18],
    [24, -34],
    [2, 6],
  ] as const;
  spots.forEach(([x, y], k) => {
    const at = k * 150;
    out.push(piece({ key: FX_SPARK4, tint: 0xffd75e, delayMs: at, lifeMs: 560, sizePx: within(rng, 52, 60) - k * 5, x0: x + within(rng, -6, 6), y0: y + within(rng, -6, 6), vy: -18, spin: within(rng, 70, 120) * (k % 2 ? -1 : 1), angle0: within(rng, -15, 15), curve: 'pop', alpha: 1, fadeFrom: 0.55 }));
    out.push(piece({ key: FX_SPARK4, tint: 0xfff6cc, add: true, delayMs: at + 30, lifeMs: 110, sizePx: 36, x0: x, y0: y, curve: 'flash', alpha: 0.6 }));
  });
  for (let k = 0; k < 4; k++) {
    out.push(piece({ key: FX_MOTE, tint: 0xfff0a0, delayMs: 80 + k * 110, lifeMs: within(rng, 800, 1100), sizePx: within(rng, 9, 13), x0: within(rng, -34, 34), y0: within(rng, -10, 20), vy: -within(rng, 35, 60), swayPx: 5, swayHz: 1.2, swayPhase: rng.next() * 6, alpha: 0.9, fadeFrom: 0.5 }));
  }
  return out;
}

/**
 * The harvest: the crop's icon hops up, then arcs to the bag (its own height and speed from the rng) and bounces there; a trail of
 * `trail` stars, smaller towards the tail, fades behind it one after another. `delayMs` staggers the plots of one harvest.
 */
export function planHarvest(rng: Rng, iconKey: string, iconPx: number, to: { x: number; y: number }, delayMs = 0, trail = 5): Piece[] {
  const lift = within(rng, 140, 230);
  const fly = Math.round(within(rng, 780, 980));
  const hop = piece({ key: iconKey, delayMs, lifeMs: 180, sizePx: iconPx, y0: -20, vy: -260, gravity: 900, curve: 'pop', alpha: 1, fadeFrom: 1 });
  const y0 = -20 - 260 * 0.18 + 0.5 * 900 * 0.18 * 0.18;
  const start = delayMs + 180;
  const flight = piece({ key: iconKey, delayMs: start, lifeMs: fly, restMs: 360, sizePx: iconPx, x0: 0, y0, to: { x: to.x, y: to.y, lift, ease: 'in' }, curve: 'land', alpha: 1, fadeFrom: 1 });
  const out = [hop, flight];
  for (let k = 0; k < trail; k++) {
    // A star drops off where the icon is at u, the later ones nearer its tail are smaller and fade sooner.
    const u = 0.18 + k * 0.15;
    const x = to.x * u * u;
    const y = y0 + (to.y - y0) * u * u - 4 * u * (1 - u) * lift;
    out.push(piece({ key: FX_SPARK4, tint: k % 2 ? 0xffd75e : 0xfff0a8, delayMs: start + Math.round(u * fly), lifeMs: Math.round(within(rng, 480, 600) - k * 40), sizePx: within(rng, 40, 46) - k * 4, x0: x + within(rng, -6, 6), y0: y + within(rng, -6, 6), vy: 30, spin: within(rng, 90, 160), curve: 'shrink', alpha: 1, fadeFrom: 0.35 }));
  }
  return out;
}
