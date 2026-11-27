// The farm's fold-away dock (ui-update-01): its own host beside the top bar, because the top bar is redrawn every second and
// the dock's slide must not restart with it. The open state lives in the toggle, so every visit to the farm starts folded.
import { DOCK_OPEN_ART } from '../../../core/config/assetIds';
import { vi } from '../../../i18n/vi';
import { createDockToggle } from '../../../ui/components/dockToggle';
import { el } from '../../../ui/dom';

const IDLE = { art: DOCK_OPEN_ART.farm, label: vi.dock.open, alert: false };

export function createFarmDock() {
  const host = el('div', { class: 'topbar-dock a-hud__bottom' });
  const toggle = createDockToggle(host);
  return {
    host,
    toggle,
    /** Not in the farm (or no game yet): nothing shown, and the next visit starts folded. */
    hide() {
      toggle.render(null, IDLE);
      toggle.set(false, true);
    },
  };
}
