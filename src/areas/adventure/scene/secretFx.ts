// The plan of `fx_secret_found` on the map (decision 045, fx-polish U7), pure: what each piece looks like at a time. Four beats: gather
// (0-180 ms, six sparks drawn into the spot), release (the picture swells 0.4 -> 1.05 in 110 ms), hit (one ring and eight sparks thrown
// out at varied angles and speeds) and afterglow (the sparks fade one by one, 400-900 ms after the hit). With reduced motion (`still`) the
// picture only fades in and out where it stands. Sizes are shares of the picture's own size; mapVfx.ts draws it on the frame delta.
import type { Rng } from '../../../core/rng';

export type SecretPieceKind = 'art' | 'ring' | 'spark';

export interface SecretPiece {
  kind: SecretPieceKind;
  /** Direction (deg) and reach (share of the picture size) of a spark; its start and length of life (ms). */
  angle: number;
  reach: number;
  startMs: number;
  lifeMs: number;
  /** Size, share of the picture size; turn (deg over its life). */
  size: number;
  turn: number;
  /** A gathering spark flies in, a thrown one flies out. */
  inward: boolean;
}

export interface SecretPose {
  /** Offset from the spot, in shares of the picture size. */
  x: number;
  y: number;
  /** Size, share of the picture size. */
  size: number;
  alpha: number;
  angle: number;
}

export const GATHER_MS = 180;
export const RELEASE_MS = 110;
/** The moment of the hit: the ring and the thrown sparks start here. */
export const HIT_MS = GATHER_MS + RELEASE_MS;
const ART_FADE = { from: 760, to: 1250 } as const;
const RING_MS = 480;
const STILL = { in: 300, hold: 400, out: 600 } as const;

const between = (rng: Rng, a: number, b: number) => a + (b - a) * rng.next();
const clamp01 = (t: number) => Math.max(0, Math.min(1, t));
const easeOut = (t: number) => 1 - (1 - t) ** 3;

/** The pieces of one secret found: the picture, then six gathering sparks, one ring and eight thrown sparks (just the picture when `still`). */
export function secretPieces(rng: Rng, still: boolean): SecretPiece[] {
  const art: SecretPiece = { kind: 'art', angle: 0, reach: 0, startMs: still ? 0 : GATHER_MS, lifeMs: still ? STILL.in + STILL.hold + STILL.out : ART_FADE.to - GATHER_MS, size: 1, turn: still ? 0 : 12, inward: false };
  if (still) return [art];
  const out: SecretPiece[] = [art];
  for (let i = 0; i < 6; i += 1) {
    const startMs = Math.round(between(rng, 0, 40));
    out.push({ kind: 'spark', angle: i * 60 + between(rng, -20, 20), reach: between(rng, 0.75, 0.95), startMs, lifeMs: GATHER_MS - startMs, size: between(rng, 0.14, 0.18), turn: 90, inward: true });
  }
  out.push({ kind: 'ring', angle: 0, reach: 0, startMs: HIT_MS, lifeMs: RING_MS, size: 1, turn: 0, inward: false });
  for (let i = 0; i < 8; i += 1) {
    out.push({ kind: 'spark', angle: i * 45 + between(rng, -16, 16), reach: 0.85 * between(rng, 0.8, 1.3), startMs: HIT_MS, lifeMs: Math.round(between(rng, 400, 900)), size: between(rng, 0.12, 0.2), turn: between(rng, -120, 120), inward: false });
  }
  return out;
}

/** The whole length of the effect (ms). */
export const secretMs = (pieces: readonly SecretPiece[]): number => Math.max(0, ...pieces.map((p) => p.startMs + p.lifeMs));

function artPose(p: SecretPiece, ms: number): SecretPose {
  if (p.turn === 0) {
    // Still: in, hold, out at its own size.
    const alpha = ms < STILL.in ? ms / STILL.in : ms < STILL.in + STILL.hold ? 1 : 1 - (ms - STILL.in - STILL.hold) / STILL.out;
    return { x: 0, y: 0, size: 1, alpha: clamp01(alpha), angle: 0 };
  }
  const t = ms + GATHER_MS;
  const angle = (p.turn * ms) / p.lifeMs;
  if (t < HIT_MS) return { x: 0, y: 0, size: 0.4 + 0.65 * easeOut(ms / RELEASE_MS), alpha: 1, angle };
  if (t < ART_FADE.from) return { x: 0, y: 0, size: 1.05 - 0.05 * easeOut((t - HIT_MS) / (ART_FADE.from - HIT_MS)), alpha: 1, angle };
  const f = (t - ART_FADE.from) / (ART_FADE.to - ART_FADE.from);
  return { x: 0, y: 0, size: 1 + 0.08 * f, alpha: clamp01(1 - f), angle };
}

/** A piece's pose `ms` after its own start; null before it starts or after it ends. */
export function secretPose(p: SecretPiece, ms: number): SecretPose | null {
  if (ms < 0 || ms > p.lifeMs) return null;
  const t = ms / p.lifeMs;
  if (p.kind === 'art') return artPose(p, ms);
  if (p.kind === 'ring') return { x: 0, y: 0, size: 0.35 + 1.25 * easeOut(t), alpha: 0.75 * (1 - t) ** 1.5, angle: 0 };
  const rad = (p.angle * Math.PI) / 180;
  if (p.inward) {
    const e = t * t;
    const r = p.reach * (1 - e);
    return { x: Math.cos(rad) * r, y: Math.sin(rad) * r, size: p.size * (1 - 0.5 * e), alpha: clamp01(t * 4) * (1 - clamp01((t - 0.8) / 0.2)), angle: p.angle + p.turn * e };
  }
  const r = p.reach * easeOut(clamp01(t * 1.6));
  return { x: Math.cos(rad) * r, y: Math.sin(rad) * r, size: p.size * (1 - 0.4 * t), alpha: t < 0.5 ? 1 : clamp01(1 - (t - 0.5) / 0.5), angle: p.angle + p.turn * t };
}
