// A bank of soft mist that drifts in from the edges until the screen is covered, holds while something is changed behind it, and
// thins out again (update 1.1). Presentation only: nothing is told about what happens behind it.
//
//   const mist = createMistTransition({ tint: 'magic', still: () => reduceMotion });
//   await mist.cover();   // the screen is covered: swap what lies behind
//   await mist.reveal();  // clear again
//   mist.dispose();       // always; may be called at any moment, a promise under way then resolves
import { el } from '../dom';
import { createMistPainter, type MistColors, type MistPainter } from './mistNoise';

export const MIST_TINTS = {
  /** White with a breath of lilac: the way into a story film. */
  story: { shade: [168, 158, 206], light: [247, 243, 253] },
  /** Violet and blue, darker: the way into a fight. */
  magic: { shade: [52, 38, 122], light: [172, 160, 246] },
} as const satisfies Record<string, MistColors>;

export interface MistOptions {
  tint?: keyof typeof MIST_TINTS | MistColors;
  /** Motion reduced: a plain fade of resting clouds. */
  still?: () => boolean;
  /** Where the sheet is hung; the page itself by default, over every HUD and panel. */
  host?: HTMLElement;
}

export interface MistTransition {
  root: HTMLElement;
  /** Thickens from what is there now; resolves once nothing behind is visible. It goes on drifting until `reveal`. */
  cover(ms?: number): Promise<void>;
  /** Thins out from what is there now; resolves once the screen is clear. */
  reveal(ms?: number): Promise<void>;
  /** 0 = clear, 1 = covered. */
  amount(): number;
  dispose(): void;
}

export const MIST_COVER_MS = 1000;
export const MIST_REVEAL_MS = 1000;
const STILL_MS = 320;
/** The clouds are worked out this wide and drawn as large as the screen. */
const GRID_W = 384;
/** After a stall (pictures being unpacked) the mist goes on from where it was instead of jumping. */
const MAX_STEP_MS = 50;

/** Nearly even, with a soft start and end: the mist is on its way from the first moment. */
const ease = (t: number): number => t * 0.6 + t * t * (3 - 2 * t) * 0.4;

export function createMistTransition(o: MistOptions = {}): MistTransition {
  const colors = typeof o.tint === 'object' ? o.tint : MIST_TINTS[o.tint ?? 'story'];
  const canvas = document.createElement('canvas');
  canvas.width = GRID_W;
  canvas.height = Math.max(120, Math.min(384, Math.round((GRID_W * window.innerHeight) / Math.max(1, window.innerWidth))));
  const root = el('div', { class: 'mist', attrs: { 'aria-hidden': 'true' } }, canvas);
  const ctx = canvas.getContext('2d');
  const still = o.still?.() ?? false;
  let painter: MistPainter | null = null;
  let amount = 0;
  let drift = 0;
  let last: number | null = null;
  let raf = 0;
  let move: { from: number; to: number; ms: number; at: number; done: () => void } | null = null;

  // No press meant for the game gets through. The film's own keys listen on the window too, so Escape still reaches it.
  const swallow = (e: Event) => e.stopPropagation();
  const listen = (on: boolean) => {
    for (const type of ['keydown', 'keypress'] as const) {
      if (on) window.addEventListener(type, swallow, true);
      else window.removeEventListener(type, swallow, true);
    }
  };

  function draw() {
    if (!ctx) return;
    painter ??= createMistPainter(ctx, colors);
    if (still) {
      if (last === null) painter.draw(1, 0);
      canvas.style.opacity = String(amount);
    } else painter.draw(amount, drift);
  }
  function step(now: number) {
    const dt = Math.min(MAX_STEP_MS, now - (last ?? now));
    drift += dt / 1000;
    if (move) {
      move.at = Math.min(move.ms, move.at + dt);
      amount = move.from + (move.to - move.from) * ease(move.ms > 0 ? move.at / move.ms : 1);
    }
    draw();
    last = now;
    const ended = move && move.at >= move.ms ? move : null;
    if (ended) {
      move = null;
      if (ended.to === 0) hide();
      ended.done();
    }
    raf = root.isConnected ? requestAnimationFrame(step) : 0;
  }
  function hide() {
    cancelAnimationFrame(raf);
    raf = 0;
    last = null;
    listen(false);
    root.remove();
  }
  function run(to: number, ms: number): Promise<void> {
    move?.done();
    // Half covered already: half the way, half the time.
    const time = (still ? Math.min(ms, STILL_MS) : ms) * Math.abs(to - amount);
    if (to === 0 && amount === 0) return hide(), Promise.resolve();
    if (!root.isConnected) {
      (o.host ?? document.body).append(root);
      listen(true);
    }
    return new Promise((done) => {
      move = { from: amount, to, ms: time, at: 0, done };
      if (!raf) raf = requestAnimationFrame(step);
    });
  }

  return {
    root,
    cover: (ms = MIST_COVER_MS) => run(1, ms),
    reveal: (ms = MIST_REVEAL_MS) => run(0, ms),
    amount: () => amount,
    dispose() {
      hide();
      amount = 0;
      move?.done();
      move = null;
    },
  };
}
