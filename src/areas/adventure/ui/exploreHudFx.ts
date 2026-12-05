// The exploration HUD's passing pieces (explore-hud-minimal design §A): drawn by hand into a layer of their own on the Adventure's host,
// NOT into the tree `patch` redraws (a redraw would drop a timer's node). B1: the chip of coins that just came in, lit 3 s, the sum growing
// while it is lit. It is not a toast (the FeedbackDirector's toast says the same thing in words and stays).
import { AREA_HUD_ART } from '../../../core/config/assetIds';
import { formatCompact, formatInt, t } from '../../../i18n/format';
import { vi } from '../../../i18n/vi';
import { art } from '../../../ui/components/icon';
import { el } from '../../../ui/dom';
import { CHIP_MS, chipAdd, coinTrack, type CoinChip } from './exploreHudVm';

export interface ExploreHudFx {
  /** Called on every render with the wallet: `watching` = the Adventure is on screen with a trip, `exploring` = the map is what shows. */
  coins(coins: number, watching: boolean, exploring: boolean): void;
  dispose(): void;
}

export function createExploreHudFx(host: HTMLElement): ExploreHudFx {
  const label = el('b', { class: 'adventure-ui__coin-chip-text' });
  const chipEl = el('div', { class: 'adventure-ui__coin-chip', attrs: { role: 'status', 'aria-live': 'polite' } }, el('span', { class: 'adventure-ui__coin-chip-icon' }, art(AREA_HUD_ART.coin, 'c-icon')), label);
  const layer = el('div', { class: 'adventure-ui__fx' }, chipEl);
  host.append(layer);

  let base: number | null = null;
  let chip: CoinChip | null = null;
  let timer: ReturnType<typeof setTimeout> | null = null;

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
      if (seen.gain <= 0) return;
      chip = chipAdd(chip, seen.gain, coins);
      label.textContent = t(vi.adventure.explore.hud.coinChip, { gain: formatInt(chip.gain), total: formatCompact(chip.total) });
      chipEl.setAttribute('aria-label', t(vi.adventure.explore.hud.coinChipLabel, { gain: formatInt(chip.gain), total: formatInt(chip.total) }));
      chipEl.classList.add('is-on');
      if (timer !== null) clearTimeout(timer);
      timer = setTimeout(hide, CHIP_MS);
    },
    dispose() {
      hide();
      layer.remove();
    },
  };
}
