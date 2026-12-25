// Staging layer of the V6 animation keys: the acts around the 3D drawing (pose, gathering, screen punch, target reaction).
// Pure: the original script of a "take" key is passed in, nothing is read from src/ or from JSON here.
import type { z } from 'zod';
import type { Act, actSchema } from './battleScript';
import type { V6Id, V6Track } from './v6';
import { CAST_MOVE, GAP_BY_AIM, GAP_BY_N, NIGHT_ELEMENTS, NIGHT_SUPPORT, TIER_OVERRIDE, TINT_ALPHA, type Tier } from './v6StageTables';

/** An act in the schema's input form: colours are "#rrggbb" strings or `$color` / `$glow`. */
export type ActInput = z.input<typeof actSchema>;

export interface StageOriginal {
  timing: { release: number; impact: number; end: number };
  script: readonly Act[];
}
export interface StageCtx {
  /** The key's targets are on the actor's own side (self / ally / team). */
  support: boolean;
  /** Hit times (ms of the key's clock); empty when the key has no hit. */
  hits: number[];
  /** How many units the key strikes (1 when left out). */
  targets?: number;
  original?: StageOriginal;
}

/** Force tier of a key (docs/animation/library/STANDARDS.md §4). */
export function v6Tier(track: V6Track, support: boolean): Tier {
  const forced = TIER_OVERRIDE[track.fx as V6Id];
  if (forced) return forced;
  if (track.mode === 'tell') return 'tell';
  if (track.n >= 37 && track.n <= 50 && track.mode !== 'proc') return support || ['self', 'ally', 'team'].includes(track.card.aim) ? 'T4s' : 'T4';
  if (support || track.card.element === 'SUPPORT') return 'T0';
  if (track.mode === 'proc') return 'T2';
  return track.card.aim === 'row' || track.card.aim === 'cycle' ? 'T3' : 'T2';
}

/** Gap (ms) between two struck units: what the drawing of the key does (see GAP_BY_N), else by aim. */
export function v6Gap(track: V6Track): number {
  if (track.mode !== 'proc' && GAP_BY_N[track.n] !== undefined) return GAP_BY_N[track.n]!;
  return GAP_BY_AIM[track.card.aim];
}

type Move = Extract<ActInput, { do: 'move' }>['move'];
const field = { who: 'field' } as const;
const move = (at: number, dur: number, m: Move, who: ActInput['who'], extra: { x?: number; y?: number; deg?: number; n?: number; stagger?: number } = {}): ActInput => ({
  do: 'move', at, dur, move: m, who, ...extra,
});

/** Gathering (0 → release): pose, the element's way of charging, a glow, the back-drop dye. */
function gather(track: V6Track, tier: Tier): ActInput[] {
  const { release, impact, settle, end, card } = track;
  // A storm in either element (main or second) darkens the stage like night.
  const dims = tier === 'T4s' ? NIGHT_SUPPORT : NIGHT_ELEMENTS;
  const night = dims.includes(card.element) || (card.secondary !== undefined && dims.includes(card.secondary));
  const kind = night ? 'night' : card.element === 'FIRE' ? 'fire' : 'plain';
  const color = kind === 'night' ? '#0c1030' : kind === 'fire' ? '#ff7a2a' : '$color';
  return [
    { do: 'pose', at: 0, who: 'actor', dur: release, pose: 'cast' },
    move(0, release, CAST_MOVE[card.element], 'actor'),
    { do: 'glow', at: 0, who: 'actor', dur: release + 120, color: '$color', bright: 1.2 },
    // Night falls slowly through the whole gathering (to about the impact) and lifts over the fade.
    night
      ? { do: 'tint', at: 0, ...field, dur: end, color, alpha: TINT_ALPHA[kind][tier], fade: Math.round(Math.min(impact, end * 0.4)) }
      : { do: 'tint', at: 0, ...field, dur: settle, color, alpha: TINT_ALPHA[kind][tier], fade: 160 },
  ];
}

/** Casting (at release): the attack pose and the body's push, or a held pose and a float for support. */
function cast(track: V6Track, support: boolean): ActInput[] {
  const { release, settle, card } = track;
  const hold = settle - release;
  if (support) return [{ do: 'pose', at: release, who: 'actor', dur: hold, pose: 'cast' }, move(release, Math.min(500, hold), 'float', 'actor')];
  const lunge = card.aim === 'one' || card.aim === 'pair' || card.element === 'METAL' || card.element === 'SELF';
  return [{ do: 'pose', at: release, who: 'actor', dur: hold, pose: 'attack' }, move(release, 300, lunge ? 'lunge' : 'recoil', 'actor')];
}

/** The cinematic frame of a T4 key; a support ultimate rises and keeps the stage bright (no dark veil). */
function frame(track: V6Track, tier: Tier): ActInput[] {
  const { impact, end, n } = track;
  const help = tier === 'T4s';
  return [
    { do: 'letterbox', at: 0, ...field, dur: 240, on: true },
    { do: 'letterbox', at: Math.max(0, end - 240), ...field, dur: 240, on: false },
    { do: 'cutin', at: 0, who: 'actor', dur: 400, color: '$color', style: help || n <= 42 ? 'rise' : 'bars' },
    ...(help ? [] : [{ do: 'vignette', at: 0, ...field, dur: impact, color: '#0a0612', alpha: 0.4 } as ActInput]),
  ];
}

/** Burst (each hit): the stage's reaction by tier, then what the struck units do. */
function burst(tier: Tier, hits: number[], gap: number, count: number): ActInput[] {
  const out: ActInput[] = [];
  const last = hits.length - 1;
  // The hit-stop (once) and the big flash / punch fall on the very last blow: the last hit of the last struck unit.
  const fin0 = hits.length ? hits[last]! + (count - 1) * gap : 0;
  hits.forEach((at, i) => {
    const fin = i === last;
    const t = { stagger: gap };
    if (tier === 'T0') {
      out.push({ do: 'flash', at, ...field, dur: 120, color: '$color', alpha: 0.1 }, move(at, 300, 'hop', 'targets', { y: 12, ...t }));
    } else if (tier === 'T2') {
      out.push({ do: 'shake', at, ...field, dur: 260, amount: fin ? 4 : 3 });
      if (fin) out.push({ do: 'stop', at: fin0, ...field, dur: 80, tier: 'medium' }, { do: 'flash', at: fin0, ...field, dur: 60, color: '#fff6c8', alpha: 0.2 });
      out.push(move(at, 600, 'knock', 'targets', { x: 26, ...t }));
    } else if (tier === 'T3') {
      out.push({ do: 'shake', at, ...field, dur: 280, amount: fin ? 6 : 5 });
      if (fin) out.push({ do: 'stop', at: fin0, ...field, dur: 80, tier: 'medium' }, { do: 'flash', at: fin0, ...field, dur: 70, color: '$color', alpha: 0.2 }, { do: 'punch', at: fin0, who: 'target', dur: 220, zoom: 1.04 });
      out.push(move(at, 320, 'lift', 'targets', { y: 24, ...t }), move(at, 600, 'knock', 'targets', { x: 38, ...t }));
    } else if (tier === 'T4s') {
      // A support ultimate: the ground rumbles, a warm glow, a short light stop; the team hops, nobody is thrown.
      out.push({ do: 'shake', at, ...field, dur: 300, amount: fin ? 5 : 4 });
      if (fin) out.push({ do: 'stop', at: fin0, ...field, dur: 50, tier: 'light' }, { do: 'flash', at: fin0, ...field, dur: 120, color: '$color', alpha: 0.15 }, { do: 'punch', at: fin0, who: 'target', dur: 260, zoom: 1.06 });
      out.push(move(at, 360, 'hop', 'targets', { y: 16, ...t }));
    } else if (tier === 'T4') {
      out.push({ do: 'shake', at, ...field, dur: 300, amount: fin ? 10 : i === 0 ? 7 : 8 });
      // The screen flash stays low and short: the effect's own light (a cloud lit from inside) carries the blow through the hit-stop.
      if (fin) out.push({ do: 'stop', at: fin0, ...field, dur: 220, tier: 'ultimate' }, { do: 'flash', at: fin0, ...field, dur: 70, color: '#fff6c8', alpha: 0.25 }, { do: 'punch', at: fin0, who: 'target', dur: 260, zoom: 1.08 });
      out.push(
        move(at, 480, 'lift', 'targets', { y: 56, deg: 30, ...t }),
        move(at, 680, 'knock', 'targets', { x: 62, ...t }),
        { do: 'pose', at, who: 'targets', dur: 420, pose: 'hurt', stagger: gap },
      );
    }
  });
  return out;
}

// Screen-level acts are one slot per kind; body acts one per kind and side (the actor, or anyone else).
const slot = (a: ActInput) => (a.do === 'pose' || a.do === 'move' || a.do === 'glow' ? `${a.do}:${a.who === 'actor' ? 'actor' : 'other'}` : a.do === 'vignette' ? 'tint' : a.do);

const hex = (n: number) => '#' + n.toString(16).padStart(6, '0');
/** A parsed act (colours are numbers) back in the schema's input form. */
function asInput(a: Act): ActInput {
  const out: Record<string, unknown> = { ...a };
  for (const k of ['color', 'tint']) {
    const v = out[k];
    if (typeof v === 'number') out[k] = hex(v);
    else if (Array.isArray(v)) out[k] = v.map((c) => (typeof c === 'number' ? hex(c) : c));
  }
  return out as ActInput;
}

/** The acts of the original (a 123–133 take) that are not drawing / sound, moved onto this key's beats piece by piece. */
function inherit(track: V6Track, o: StageOriginal): ActInput[] {
  const { release, impact, end } = track;
  const { release: r0, impact: i0, end: e0 } = o.timing;
  const map = (t: number) => {
    if (t >= i0) return impact + ((t - i0) * (end - impact)) / Math.max(1, e0 - i0);
    if (t >= r0) return release + ((t - r0) * (impact - release)) / Math.max(1, i0 - r0);
    return (t * release) / Math.max(1, r0);
  };
  const out: ActInput[] = [];
  for (const a of o.script) {
    if (a.do === 'vfx3d' || a.do === 'sound') continue;
    const at = Math.min(end, Math.round(map(a.at)));
    const copy = { ...asInput(a), at } as ActInput;
    if ('dur' in a && a.dur !== undefined) {
      const stop = Math.min(end, Math.round(map(a.at + a.dur)));
      (copy as { dur: number }).dur = Math.max(0, stop - at);
    }
    if (copy.stagger === undefined && ['targets', 'allies', 'foes'].includes(copy.who ?? 'actor')) copy.stagger = v6Gap(track);
    out.push(copy);
  }
  return out;
}

/** Every act the staging adds around the 3D drawing of `track` (the drawing and the sounds are the caller's). */
export function stageV6(track: V6Track, ctx: StageCtx): ActInput[] {
  const tier = v6Tier(track, ctx.support);
  const gap = v6Gap(track);
  const { impact, end } = track;
  let acts: ActInput[];
  if (tier === 'tell') {
    acts = [
      ...gather(track, tier),
      { do: 'vignette', at: impact, ...field, dur: Math.min(500, end - impact), color: '$color', alpha: 0.25 },
      move(impact, 300, 'shake', 'actor', { x: 3, n: 2 }),
    ];
  } else {
    acts = [...gather(track, tier), ...cast(track, ctx.support), ...(tier === 'T4' || tier === 'T4s' ? frame(track, tier) : []), ...burst(tier, ctx.hits, gap, ctx.targets ?? 1)];
  }
  if (ctx.original) {
    const own = inherit(track, ctx.original);
    const have = new Set(own.map(slot));
    acts = [...acts.filter((a) => !have.has(slot(a))), ...own];
  }
  return acts.flatMap((a) => {
    const at = Math.max(0, a.at ?? 0);
    if (at > end) return [];
    return 'dur' in a && a.dur !== undefined ? [{ ...a, at, dur: Math.max(0, Math.min(a.dur, end - at)) } as ActInput] : [{ ...a, at } as ActInput];
  });
}
