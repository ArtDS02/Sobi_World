// The shared Area HUD of the Adventure's camp, fight and summary (the exploration screen has its own clusters, exploreHud*.ts).
import { AREA_HUD_ART } from '../../../core/config/assetIds';
import type { WorldSave } from '../../../core/save/world';
import { vi } from '../../../i18n/vi';
import { hudLevel, hudNav, hudPill, hudPills } from '../../../ui/components/areaHud';
import type { PanelId } from '../../../ui/components/popup';
import { el } from '../../../ui/dom';
import { hudVm } from './campVm';
import { hudSections } from './exploreHudVm';

/**
 * `inBattle`: the fight keeps the screen to itself — no way out to the plaza, no bag, no menu until it is over. `exploring`: the map
 * has its own clusters (the party, the compass with its Menu) and the wallet shows as a chip when coins come in: no pills, no nav.
 */
export function renderHud(w: WorldSave, inBattle: boolean, exploring: boolean, go: { leave: () => void; openPanel: (panel: PanelId) => void }): HTMLElement {
  const v = hudVm(w);
  const show = hudSections(exploring, inBattle);
  return el(
    'div',
    { class: 'adventure-ui__inner' },
    show.pills ? hudPills(hudPill(AREA_HUD_ART.coin, v.coins, vi.adventure.coins), hudLevel(v)) : null,
    !show.nav
      ? null
      : hudNav(vi.adventure.title, [
        { icon: AREA_HUD_ART.plaza, label: vi.adventure.plaza, onClick: go.leave },
        { icon: AREA_HUD_ART.items, label: vi.adventure.items, onClick: () => go.openPanel('inventory') },
        { icon: AREA_HUD_ART.menu, label: vi.adventure.menu, onClick: () => go.openPanel('menu') },
      ]),
  );
}
