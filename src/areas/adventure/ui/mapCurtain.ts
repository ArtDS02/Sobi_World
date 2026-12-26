// The way from one area to the next: a black sheet is drawn across the screen like a page being turned. It comes in from the side the
// party walks to, stays while the next area's pictures load (the scene says when they stand), then slides on and away, so the new area
// shows from that side first. Moved by the compositor (transform only), so it stays smooth while the pictures are decoded. Reduced
// motion: a plain fade. It covers the whole game, the HUD too; nothing of the game waits for it but the walker.
import { el } from '../../../ui/dom';
import type { Side } from '../logic/keeper';


/** One half of the way (ms): drawing the sheet in, and sliding it away. Reduced motion fades shorter. */
export const SLIDE_MS = 350;
export const FADE_MS = 180;
/** The sheet never stays longer than this over an area whose pictures do not come. */
export const HOLD_MAX_MS = 12_000;
const LOOK_MS = 30;

export interface MapCurtain {
  /** Draws the sheet in from `side`, runs `act` behind it (it answers the area the party is in now, or null: nothing changed), waits for that area, slides away. */
  go(side: Side, act: () => Promise<string | null>): Promise<void>;
  /** A trip has just begun in `mapId`: the sheet is there at once and slides away when the area stands. */
  cover(mapId: string): void;
  /** The scene shows `mapId`, whole. null: it shows no area any more. */
  settled(mapId: string | null): void;
  /** The walker stands still: the sheet is coming in or lies over the screen. */
  busy(): boolean;
  /** The Adventure is left: gone at once. */
  drop(): void;
}

export interface MapCurtainDeps {
  host: HTMLElement;
  reduce: () => boolean;
  wait?: ((ms: number) => Promise<void>) | undefined;
}

export function createMapCurtain(d: MapCurtainDeps): MapCurtain {
  const wait = d.wait ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
  const sheet = el('i', {});
  const root = el('div', { class: 'map-curtain', attrs: { 'aria-hidden': 'true' } }, sheet);
  let shows: string | null = null;
  let held = false;
  /** Bumped by every start and by `drop`: an older way still waiting knows it is over. */
  let turn = 0;

  const dress = (step: 'in' | 'on' | 'out', side: Side) => {
    root.className = `map-curtain is-${step} is-${side}${d.reduce() ? ' is-fade' : ''}`;
    // Reduced motion takes every stylesheet animation away: the short fade is run from here.
    if (d.reduce() && step !== 'on') sheet.animate?.({ opacity: step === 'in' ? [0, 1] : [1, 0] }, { duration: FADE_MS, fill: 'forwards' });
  };
  const length = () => (d.reduce() ? FADE_MS : SLIDE_MS);

  /** Waits for the area, then slides away. */
  async function open(mine: number, side: Side, mapId: string | null) {
    for (let ms = 0; mapId !== null && shows !== mapId && ms < HOLD_MAX_MS && mine === turn; ms += LOOK_MS) await wait(LOOK_MS);
    if (mine !== turn) return;
    held = false;
    dress('out', side);
    await wait(length());
    if (mine === turn) root.remove();
  }

  return {
    async go(side, act) {
      if (held) return;
      held = true;
      const mine = (turn += 1);
      d.host.append(root);
      dress('in', side);
      await wait(length());
      if (mine !== turn) return;
      dress('on', side);
      let mapId: string | null = null;
      try {
        mapId = await act();
      } finally {
        await open(mine, side, mapId);
      }
    },
    cover(mapId) {
      held = true;
      const mine = (turn += 1);
      dress('on', 'right');
      d.host.append(root);
      void open(mine, 'right', mapId);
    },
    settled: (mapId) => void (shows = mapId),
    busy: () => held,
    drop() {
      turn += 1;
      held = false;
      root.remove();
    },
  };
}
