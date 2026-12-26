// Into a fight and out of it (owner, 1.1): a violet-blue mist with drifting motes and a rune circle that blooms where the foe stands
// thickens over the map, holds while the arena and every picture of the fight are made ready, and thins out as the two sides come in.
// Leaving is a shorter, plain mist. It looks ahead: an action is tried on a copy of the world first, so only one that really crosses
// the line between the map and a fight is veiled (a weak group beaten at a touch is not). Presentation only.
import { mulberry32 } from '../../../core/rng';
import type { WorldSave } from '../../../core/save/world';
import { vi } from '../../../i18n/vi';
import { createMistTransition, type MistTransition } from '../../../ui/components/mistTransition';
import { el } from '../../../ui/dom';
import { adventureOf } from '../logic/save/lens';
import type { SceneMarks } from '../scene/sceneMarks';
import { holdEntrance, startEntrance } from './battleFxView';
import type { AdventureRun } from './vmKit';

export type Crossing = 'enter' | 'leave' | null;

/** Night violet turning to blue, deep enough for the runes and motes to glow in it. */
const DUSK = { shade: [26, 26, 84], light: [126, 124, 212] } as const;
const COVER_MS = 450;
const REVEAL_MS = 650;
const LEAVE_COVER_MS = 300;
const LEAVE_REVEAL_MS = 420;
/** A picture that never comes must not keep the player in the mist. */
const LONGEST_WAIT_MS = 6000;

/** The battle screen is what shows (the fight, or the last blow of one just won behind its board). */
export function inFight(w: WorldSave | null): boolean {
  const run = w ? adventureOf(w).run : null;
  return !!run && (run.phase === 'battle' || !!run.report?.battle);
}

/** The party walks a map: the scene draws it and says when it stands. */
export function onMap(w: WorldSave | null): boolean {
  const run = w ? adventureOf(w).run : null;
  return !!run && !run.rift && run.phase === 'explore' && !run.report?.battle;
}

/** Whether `act` would carry the party into a fight or out of one. */
export function crossingOf(w: WorldSave, act: AdventureRun, now: number): Crossing {
  const r = act(w, { now, rng: mulberry32(0) });
  if (!r.ok) return null;
  const [before, after] = [inFight(w), inFight(r.state)];
  return before === after ? null : after ? 'enter' : 'leave';
}

export interface FightMistDeps {
  world: () => WorldSave | null;
  now: () => number;
  /** The mist is used at all (the Adventure is on screen and its stage is drawn). */
  on: () => boolean;
  reduce: () => boolean;
  /** Draws the overlay again: the fight's clock was set. */
  redraw: () => void;
}

const RUNES = ['M-4 5V-5L4 0L-4 1', 'M0 5V-5M-4 -1L0 -5L4 -1', 'M-4 5L0 -5L4 5M-2 1H2', 'M-4 -5H4L-4 5H4', 'M0 -5V5M-4 -3L4 3', 'M-3 5V-5M-3 -5L4 -1L-3 2L4 5', 'M-4 -4L4 4M4 -4L-4 4', 'M-4 5V-3L0 -5L4 -3V5'];

/** The rune circle: rings, a turning star of two triangles and eight signs, all our own strokes. */
const RING = `<svg viewBox="-100 -100 200 200" fill="none" stroke-linecap="round" stroke-linejoin="round">
<g class="fight-mist__turn"><circle r="92" stroke-width="2.5"/><circle r="72" stroke-width="1.5"/><circle r="97" stroke-width="1" stroke-dasharray="2 7"/>${RUNES.map((d, i) => `<g transform="rotate(${i * 45}) translate(0 -82)"><path d="${d}" stroke-width="2.2"/></g>`).join('')}</g>
<g class="fight-mist__turn is-back"><path d="M0 -70L60.6 35H-60.6ZM0 70L60.6 -35H-60.6Z" stroke-width="2"/><circle r="35" stroke-width="1.5"/><circle r="28" stroke-width="1" stroke-dasharray="6 5"/></g></svg>`;

const MOTES = 22;

function rune(at: { x: number; y: number }): HTMLElement {
  const ring = el('span', { class: 'fight-mist__ring', attrs: { style: `left:${(at.x * 100).toFixed(2)}%;top:${(at.y * 100).toFixed(2)}%` } });
  ring.innerHTML = RING;
  // Spread by the golden angle: even, never in rows, the same every time.
  const motes = Array.from({ length: MOTES }, (_, i) => {
    const a = i * 2.39996;
    const r = 8 + 40 * Math.sqrt((i + 0.5) / MOTES);
    return el('i', { attrs: { style: `left:${(at.x * 100 + Math.cos(a) * r).toFixed(1)}%;top:${(at.y * 100 + Math.sin(a) * r * 1.1).toFixed(1)}%;--k:${i % 5};--dx:${((i * 37) % 60) - 30}px` } });
  });
  return el('div', { class: 'fight-mist' }, ring, ...motes, el('b', { text: vi.adventure.battle.start }));
}

export function createFightMist(d: FightMistDeps) {
  let mist: MistTransition | null = null;
  let at = { x: 0.5, y: 0.5 };
  let ready: (() => void) | null = null;
  /** The stage (or the map) says it is whole; a missing picture gives up after a while. */
  const whole = () =>
    new Promise<void>((done) => {
      const end = () => (clearTimeout(timer), (ready = null), done());
      const timer = setTimeout(end, LONGEST_WAIT_MS);
      ready = end;
    });

  async function cross(way: 'enter' | 'leave', send: () => Promise<unknown>): Promise<unknown> {
    const sheet = (mist = createMistTransition({ tint: DUSK, still: d.reduce }));
    const enter = way === 'enter';
    const sign = enter && !d.reduce() ? rune(at) : null;
    if (sign) sheet.root.append(sign);
    if (enter) holdEntrance(true);
    try {
      await sheet.cover(enter ? COVER_MS : LEAVE_COVER_MS);
      const settled = whole();
      const result = await send();
      // Refused after all, or the camp comes next (a trip lost, a rift left): nobody draws a map to wait for.
      const awaited = enter ? inFight(d.world()) : onMap(d.world());
      if (awaited) await settled;
      else ready?.();
      sign?.classList.add('is-leaving');
      if (enter) startEntrance();
      d.redraw();
      await sheet.reveal(enter ? REVEAL_MS : LEAVE_REVEAL_MS);
      return result;
    } finally {
      holdEntrance(false);
      sheet.dispose();
      if (mist === sheet) mist = null;
    }
  }

  return {
    busy: () => mist !== null,
    /** Runs `send`, behind the mist when `act` crosses into a fight or out of one. `look` = the action may do so. */
    around(act: AdventureRun, look: boolean, send: () => Promise<unknown>): Promise<unknown> {
      const w = d.world();
      if (!w || mist || !d.on() || !(look || inFight(w) || adventureOf(w).run?.rift)) return send();
      const way = crossingOf(w, act, d.now());
      return way ? cross(way, send) : send();
    },
    /** Where the foe in reach (or the party) is on the screen, in shares of it: the rune blooms there. */
    mark(m: SceneMarks) {
      // `focus` is the top of the foe: the circle lies at its feet.
      const p = m.focus ? { x: m.focus.x, y: m.focus.y + 0.12 } : m.leader ? { x: m.leader.x + m.leader.w / 2, y: m.leader.y + m.leader.h } : null;
      if (p) at = { x: Math.min(0.85, Math.max(0.15, p.x)), y: Math.min(0.8, Math.max(0.2, p.y)) };
    },
    /** Told by whoever draws behind the mist: `fight` = the arena and its fighters stand, else the map does. */
    whole(fight: boolean) {
      if (ready && inFight(d.world()) === fight) ready();
    },
    dispose() {
      ready?.();
      mist?.dispose();
    },
  };
}
