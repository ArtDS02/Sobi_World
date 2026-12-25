// The upgrade effect of a cloud tier / garden zone (decision 057 B6, fx-polish U4) as pieces, in four beats:
//  1. gather (0–200 ms): four-point stars are drawn in to the middle of the field, a soft core swells;
//  2. release (from 200 ms): a flat ring opens, a second one 160 ms later and thinner, short rays fly out (tilted ±0.12 by seed);
//  3. hit: the plots light up one after another from the middle outwards (each glow at most 1.2 × a plot, never one wash);
//  4. afterglow (300–900 ms and on): petals turn over as they rise and scatter, small stars fade one after another.
// Pure: a seeded rng and plain numbers (absolute design px); ui/world/upgradeBurst.ts draws it. Light = the short version.
import type { Rng } from '../../core/rng';
import { piece, within, type Piece } from '../../systems/animation/fxPiece';
import type { UpgradePlan } from '../../systems/animation/upgradeFx';
import { FX_RING, FX_SPARK4, FX_STREAK } from './fxTextures';

export interface UpgradeColours {
  light: number;
  petal: number;
  spark: number;
}
export interface UpgradeInput {
  field: { x: number; y: number; width: number; height: number };
  plots: readonly { x: number; y: number }[];
  plan: UpgradePlan;
  colours: UpgradeColours;
  /** Textures that are not shared fx shapes: the soft glow, the petal of the scene's atmosphere, a thin ring for the wide field rings. */
  keys: { glow: string; petal: string; ring?: string };
}
export interface UpgradeLayer {
  depth: number;
  pieces: Piece[];
}
export interface UpgradeSequence {
  layers: UpgradeLayer[];
  /** When the gather ends and the first ring opens, ms. */
  releaseMs: number;
  /** Tilt of the sky ray and the rays (radians, ±0.12 by seed). */
  tilt: number;
}

/** The smallest distance between two plot centres (the size of a plot on screen); `fallback` with fewer than two plots. */
export function plotPitch(plots: readonly { x: number; y: number }[], fallback = 120): number {
  let best = Infinity;
  for (let i = 0; i < plots.length; i++) {
    for (let j = i + 1; j < plots.length; j++) best = Math.min(best, Math.hypot(plots[i]!.x - plots[j]!.x, plots[i]!.y - plots[j]!.y));
  }
  return Number.isFinite(best) && best > 8 ? best : fallback;
}

/** A deeper, warmer tone of a pale colour (r, ·0.85 g, ·0.45 b): star bodies and rings are painted, so they read on a light ground. */
export const deepen = (c: number): number => (c & 0xff0000) | (Math.round(((c >> 8) & 0xff) * 0.85) << 8) | Math.round((c & 0xff) * 0.45);

export function planUpgrade(u: UpgradeInput, rng: Rng): UpgradeSequence {
  const { field: f, plan } = u;
  const c = { ...u.colours, spark: deepen(u.colours.spark) };
  const short = plan.durationMs < 1200;
  const T = plan.durationMs;
  const cx = f.x + f.width / 2;
  const cy = f.y + f.height / 2;
  const release = short ? 130 : 200;
  const tilt = (rng.next() < 0.5 ? -1 : 1) * 0.12;
  const rings: Piece[] = [];
  const glows: Piece[] = [];
  const sparks: Piece[] = [];
  // 1. Gather: stars pulled in from an ellipse around the field to its middle, shrinking as they come.
  const gather = Math.max(short ? 5 : 8, Math.round(plan.particles * 0.5));
  for (let i = 0; i < gather; i++) {
    const a = ((i + 0.2 + rng.next() * 0.6) / gather) * Math.PI * 2;
    const r = within(rng, 0.5, 0.62);
    const delay = Math.round(rng.next() * 40);
    sparks.push(piece({ key: FX_SPARK4, tint: c.spark, delayMs: delay, lifeMs: release - delay, sizePx: within(rng, 72, 86), x0: cx + Math.cos(a) * f.width * r, y0: cy + Math.sin(a) * f.height * r, to: { x: cx, y: cy, lift: 0, ease: 'inOut' }, spin: 240, curve: 'gather', alpha: 1, fadeFrom: 0.92 }));
    // A streak trailing each star, pointing at the middle: the pull reads in a single frame (full only).
    if (!short) sparks.push(piece({ key: FX_STREAK, tint: c.spark, delayMs: delay + 20, lifeMs: release - delay - 20, sizePx: within(rng, 90, 110), x0: cx + Math.cos(a) * f.width * (r + 0.05), y0: cy + Math.sin(a) * f.height * (r + 0.05), to: { x: cx, y: cy, lift: 0, ease: 'inOut' }, align: true, alongX: true, curve: 'gather', alpha: 0.85, fadeFrom: 0.8 }));
  }
  glows.push(piece({ key: u.keys.glow, tint: c.spark, lifeMs: release, sizePx: 110, x0: cx, y0: cy, curve: 'grow', alpha: 0.55, fadeFrom: 1 }));
  glows.push(piece({ key: u.keys.glow, tint: c.light, add: true, delayMs: release, lifeMs: 110, sizePx: 120, x0: cx, y0: cy, curve: 'flash', alpha: 0.4 }));
  // 2. Release: rings lying on the ground, each later one 160 ms behind and thinner; rays thrown out, tilted by the seed.
  for (let i = 0; i < plan.rings; i++) {
    // A thin wide ring (not the small soft one blown up into a thick band), each later one fainter: the rings thin out.
    rings.push(piece({ key: u.keys.ring ?? FX_RING, tint: c.spark, delayMs: release + i * 160, lifeMs: Math.round(T * (short ? 0.55 : 0.45)), sizePx: f.width * (1.05 + 0.1 * i), flatten: Math.min(1, (f.height / f.width) * 1.25), x0: cx, y0: cy, curve: 'ring', alpha: 0.55 ** i, fadeFrom: 0.15 }));
  }
  const rays = short ? 6 : 10;
  for (let i = 0; i < rays; i++) {
    const a = ((i + 0.5) / rays) * Math.PI * 2 + tilt + within(rng, -0.12, 0.12);
    const speed = within(rng, 620, 820);
    sparks.push(piece({ key: FX_STREAK, tint: c.spark, delayMs: release + Math.round(rng.next() * 40), lifeMs: short ? 340 : 460, sizePx: within(rng, 80, 104), x0: cx + Math.cos(a) * 30, y0: cy + Math.sin(a) * 20, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed * 0.6, drag: 3.2, align: true, alongX: true, stretch: 0.3, alpha: 0.95, fadeFrom: 0.4 }));
  }
  // 3. Hit: plots light up in order of their distance from the middle (the ring passing them), one small glow + one star each.
  const pitch = plotPitch(u.plots);
  // Light lights every other plot (in the same order), so its short beat stays as airy as the full one.
  const order = u.plots.map((p, i) => ({ p, i, d: Math.hypot(p.x - cx, (p.y - cy) * 1.4) })).sort((a, b) => a.d - b.d).filter((_, k) => !short || k % 2 === 0);
  order.forEach(({ p }, k) => {
    const at = release + 60 + k * plan.plotStepMs * (short ? 2 : 1);
    // 'flash' peaks at 1.2 × its size: sizePx = pitch keeps every glow within 1.2 × a plot.
    // A warm soft-edged glow painted on the plot (normal blend: a white cloud plot never burns to white); a thin flat ring marks one lit cell.
    glows.push(piece({ key: u.keys.glow, tint: deepen(u.colours.light), delayMs: at, lifeMs: short ? 340 : 520, sizePx: pitch * 0.72, x0: p.x, y0: p.y, curve: 'flash', alpha: Math.min(0.7, plan.plotGlow * 1.2) }));
    rings.push(piece({ key: FX_RING, tint: c.spark, delayMs: at, lifeMs: short ? 300 : 440, sizePx: pitch * 0.8, flatten: 0.5, x0: p.x, y0: p.y + pitch * 0.08, curve: 'ring', alpha: 0.9, fadeFrom: 0.35 }));
    sparks.push(piece({ key: FX_SPARK4, tint: c.spark, delayMs: at + 30, lifeMs: short ? 340 : 520, sizePx: within(rng, 36, 46), x0: p.x + within(rng, -10, 10), y0: p.y - pitch * 0.3, vy: -30, spin: within(rng, 90, 160), curve: 'pop', alpha: 1, fadeFrom: 0.5 }));
  });
  // 4. Afterglow: petals turning over as they rise and scatter (golden-ratio spread, no clumps); small stars fading in turn.
  const after = short ? 260 : 300;
  const spread = short ? 380 : 600;
  for (let i = 0; i < plan.particles; i++) {
    const gu = (i * 0.618034) % 1;
    const gv = (i * 0.381966 + 0.13) % 1;
    const delay = after + Math.round((spread * i) / Math.max(1, plan.particles)) + Math.round(rng.next() * 30);
    const life = Math.max(400, Math.min(T - delay + 200, within(rng, 900, 1250)));
    const x0 = f.x + f.width * gu;
    const y0 = f.y + f.height * (0.3 + 0.6 * gv);
    if (i % 3 === 2) {
      sparks.push(piece({ key: FX_SPARK4, tint: c.spark, delayMs: delay, lifeMs: Math.min(life, 620), sizePx: within(rng, 34, 44), x0, y0: y0 - 20, vy: -within(rng, 30, 60), spin: within(rng, 60, 140), curve: 'shrink', alpha: 1, fadeFrom: 0.4 }));
      continue;
    }
    sparks.push(piece({
      key: u.keys.petal, tint: i % 2 ? c.spark : c.petal, delayMs: delay, lifeMs: life, sizePx: within(rng, 44, 54), x0, y0, vx: (gu - 0.5) * within(rng, 120, 200), vy: -within(rng, 110, 170), gravity: 40, drag: 0.8,
      swayPx: within(rng, 6, 14), swayHz: within(rng, 0.8, 1.3), swayPhase: rng.next() * Math.PI * 2, flipHz: within(rng, 0.9, 1.6), spin: within(rng, 40, 120) * (gu < 0.5 ? -1 : 1), angle0: rng.next() * 360, curve: 'pop', alpha: 0.95, fadeFrom: 0.6,
    }));
  }
  return { layers: [{ depth: 3300, pieces: rings }, { depth: 3301, pieces: glows }, { depth: 3302, pieces: sparks }], releaseMs: release, tilt };
}
