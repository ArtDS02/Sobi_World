// The exploration HUD's passing pieces (explore-hud-minimal design §A): drawn by hand into a layer of their own on the Adventure's host,
// NOT into the tree `patch` redraws (a redraw would drop a timer's node). B1: the chip of coins that just came in, lit 3 s, the sum growing
// while it is lit. It is not a toast (the FeedbackDirector's toast says the same thing in words and stays).
// B3: the clocks of the words that stay only as long as they take to read — the key strip (8 s, the first walk into each map of the
// session) and the traveller's / lore card (6 s). The clocks live here, in closures; the view only asks what is on.
import { AREA_HUD_ART } from '../../../core/config/assetIds';
import { formatCompact, formatInt, t } from '../../../i18n/format';
import { vi } from '../../../i18n/vi';
import { art } from '../../../ui/components/icon';
import { el } from '../../../ui/dom';
import { createExploreBubble, type BubbleText } from './exploreBubble';
import { createHudMotion, type ClusterId } from './exploreHudMotion';
import type { SceneMarks } from '../scene/sceneMarks';
import { CHIP_MS, EVENT_MS, KEYS_MS, chipAdd, coinTrack, firstVisit, offerTimed, type CoinChip, type Timed } from './exploreHudVm';

export interface ExploreHudFx {
  /** Called on every render with the wallet: `watching` = the Adventure is on screen with a trip, `exploring` = the map is what shows. */
  coins(coins: number, watching: boolean, exploring: boolean): void;
  /**
   * Called on every exploration render (`live`: the Adventure is on screen and the map shows): the map and the key of the last event
   * (`kind:id`, null: none). Says which timed pieces are on; when a clock runs out it calls `onChange` so the screen is drawn again.
   */
  show(live: boolean, mapId: string, eventKey: string | null, team?: { hpPercent: number }[]): { keys: boolean; event: boolean; dodged: Record<ClusterId, boolean> };
  /** The last event's card comes up once more (a lore stone read again). */
  again(): void;
  /** What the interact key would do now (null: nothing); the bubble over the thing shows it once the scene says where the thing is. */
  prompt(p: BubbleText | null): void;
  /** The scene's marks (where the leader and the thing in reach are, shares of the canvas). */
  mark(m: SceneMarks): void;
  /** A key went down: the corners look at the move keys (the fade while the party walks on). */
  poke(): void;
  dispose(): void;
}

export function createExploreHudFx(host: HTMLElement, onChange: () => void = () => {}, now: () => number = () => Date.now(), moving: () => boolean = () => false): ExploreHudFx {
  const label = el('b', { class: 'adventure-ui__coin-chip-text' });
  const chipEl = el('div', { class: 'adventure-ui__coin-chip', attrs: { role: 'status', 'aria-live': 'polite' } }, el('span', { class: 'adventure-ui__coin-chip-icon' }, art(AREA_HUD_ART.coin, 'c-icon')), label);
  const layer = el('div', { class: 'adventure-ui__fx' }, chipEl);
  host.append(layer);
  const bubble = createExploreBubble(layer, () => host.getBoundingClientRect());
  // B5: the fade while the party walks and the clusters that step aside for the leader.
  const motion = createHudMotion(host, now, () => onChange(), moving);

  let base: number | null = null;
  let chip: CoinChip | null = null;
  let timer: ReturnType<typeof setTimeout> | null = null;

  // Timed pieces: the maps already walked into this session (not saved), the key strip's clock and the event card's.
  const seenMaps = new Set<string>();
  let keysOn = false;
  let keysTimer: ReturnType<typeof setTimeout> | null = null;
  let event: Timed = { key: null, on: false };
  let eventTimer: ReturnType<typeof setTimeout> | null = null;

  // The world's loading screen makes the page under it inert: the key strip's 8 s count only while the map is really seen. A strip
  // offered under the cover waits (`keysDue`); one already running when the cover falls (the first render can beat the travel screen's
  // short delay) stops and starts over in full when the cover lifts, and the screen is drawn again then.
  const covered = () => host.closest('[inert]') !== null;
  let keysDue = false;
  const stopKeys = () => {
    if (keysTimer !== null) clearTimeout(keysTimer);
    keysTimer = null;
    keysOn = false;
  };
  const lift = new MutationObserver(() => {
    if (covered()) {
      if (!keysOn) return;
      stopKeys();
      keysDue = true;
      onChange();
    } else if (keysDue) onChange();
  });
  lift.observe(host.ownerDocument.documentElement, { subtree: true, attributes: true, attributeFilter: ['inert'] });

  const hide = () => {
    if (timer !== null) clearTimeout(timer);
    timer = null;
    chip = null;
    chipEl.classList.remove('is-on');
  };

  return {
    coins(coins, watching, exploring) {
      const seen = coinTrack(base, coins, watching, exploring);
      base = seen.base;
      if (!exploring) hide();
      if (!(watching && exploring)) bubble.prompt(null);
      if (seen.gain <= 0) return;
      chip = chipAdd(chip, seen.gain, coins);
      label.textContent = t(vi.adventure.explore.hud.coinChip, { gain: formatInt(chip.gain), total: formatCompact(chip.total) });
      chipEl.setAttribute('aria-label', t(vi.adventure.explore.hud.coinChipLabel, { gain: formatInt(chip.gain), total: formatInt(chip.total) }));
      chipEl.classList.add('is-on');
      if (timer !== null) clearTimeout(timer);
      timer = setTimeout(hide, CHIP_MS);
    },
    again: () => ((event = { key: null, on: false }), onChange()),
    show(live, mapId, eventKey, team) {
      motion.team(live ? (team ?? null) : null);
      if (!live) return { keys: keysOn, event: event.on, dodged: motion.dodged() };
      if (firstVisit(seenMaps, mapId)) keysDue = true;
      if (keysDue && !covered()) {
        keysDue = false;
        stopKeys();
        keysOn = true;
        keysTimer = setTimeout(() => (stopKeys(), onChange()), KEYS_MS);
      }
      const offer = offerTimed(event, eventKey);
      event = offer.next;
      if (offer.start) {
        if (eventTimer !== null) clearTimeout(eventTimer);
        eventTimer = setTimeout(() => ((event = { ...event, on: false }), onChange()), EVENT_MS);
      }
      return { keys: keysOn, event: event.on, dodged: motion.dodged() };
    },
    prompt: (p) => bubble.prompt(p),
    poke: () => motion.poke(),
    mark(m) {
      bubble.mark(m);
      motion.mark(m);
      // For a script that measures: how many marks came, and the leader's frame (shares of the canvas).
      layer.dataset.marks = String(bubble.marks());
      layer.dataset.leader = m.leader ? [m.leader.x, m.leader.y, m.leader.w, m.leader.h].map((v) => v.toFixed(4)).join(',') : '';
    },
    dispose() {
      bubble.dispose();
      motion.dispose();
      lift.disconnect();
      if (keysTimer !== null) clearTimeout(keysTimer);
      if (eventTimer !== null) clearTimeout(eventTimer);
      hide();
      layer.remove();
    },
  };
}
