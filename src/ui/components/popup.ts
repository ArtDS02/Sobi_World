// Popup window over the farm canvas (DECISIONS R05C-1): one at a time, closed by ✕, Esc or a click
// on the backdrop. The shell is stable per panel; only the body is re-rendered, so scroll survives.
import { vi } from '../../i18n/vi';
import { el } from '../dom';
import { art } from './icon';

/** Everything that opens over the farm; the farm itself is the canvas, never a panel. */
export const PANELS = [
  'shop',
  'inventory',
  'orders',
  'collection',
  'achievements',
  'market',
  'history',
  'settings',
  'menu',
  'pig',
  'well',
  'breeder',
  'tech',
  'weather',
  'festival',
  'merchant',
  'films',
] as const;
export type PanelId = (typeof PANELS)[number];

/** The picture of each popup (manifest id): in its title, and on its button in the Menu. */
export const PANEL_ART: Record<PanelId, string> = {
  shop: 'ui_btn_shop',
  inventory: 'ui_hud_items',
  orders: 'ui_icon_order',
  collection: 'ui_hud_collection',
  achievements: 'ui_icon_star',
  market: 'ui_icon_gold',
  history: 'ui_item_adv_exp_small',
  settings: 'ui_hud_settings',
  menu: 'ui_hud_menu',
  pig: 'ui_area_farm', // its popup has no header (its own portrait column names it)
  well: 'ui_btn_clean_all',
  breeder: 'ui_btn_breed',
  tech: 'ui_icon_tech_workshop',
  weather: 'ui_icon_weather_rainbow',
  festival: 'ui_fest_flower',
  merchant: 'prop_npc_merchant',
  films: 'ui_icon_adv_skill',
};

export interface PopupShell {
  panel: PanelId;
  root: HTMLElement;
  body: HTMLElement;
}

export function createPopupShell(panel: PanelId, label: string, onClose: () => void): PopupShell {
  const body = el('div', { class: 'c-window__body' });
  const root = el(
    'div',
    {
      class: 'c-window',
      data: { panel },
      on: { click: (e) => e.target === root && onClose() },
    },
    el(
      'div',
      {
        class: 'c-window__panel',
        attrs: { role: 'dialog', 'aria-modal': 'true', 'aria-label': label },
      },
      panel === 'pig'
        ? null
        : el(
            'header',
            { class: 'c-window__head' },
            el('span', { class: 'c-window__badge' }, art(PANEL_ART[panel], 'c-icon')),
            el('h2', { class: 'c-window__title', text: label }),
          ),
      el('button', {
        class: 'c-window__close',
        text: '✕',
        attrs: { type: 'button', 'aria-label': vi.action.close },
        on: { click: onClose },
      }),
      body,
    ),
  );
  return { panel, root, body };
}

/** Plays the closing fade (R12A), then removes the window; at once with reduceMotion. */
export function closePopupShell(shell: PopupShell, reduceMotion: boolean) {
  const { root } = shell;
  if (reduceMotion || !root.isConnected) {
    root.remove();
    return;
  }
  root.classList.add('is-closing');
  root.addEventListener('animationend', () => root.remove(), { once: true });
}
