// The Menu popup of the top bar: every screen that has no button of its own there, in groups by what it is for (approved sample,
// art_inbox/de-xuat-1-1/mau-menu); the settings stand apart under them.
import { vi } from '../../../../i18n/vi';
import { art } from '../../../../ui/components/icon';
import { group } from '../../../../ui/components/group';
import { PANEL_ART, type PanelId } from '../../../../ui/components/popup';
import { el } from '../../../../ui/dom';
import type { MenuVm } from '../menuVm';

const GROUPS = {
  trade: ['shop', 'market', 'orders', 'merchant'],
  care: ['breeder', 'tech'],
  today: ['weather', 'festival'],
  journey: ['collection', 'achievements', 'films', 'history'],
} as const satisfies Record<keyof typeof vi.menuGroups, readonly PanelId[]>;

export function renderMenuScreen(open: (panel: PanelId) => void, vm: MenuVm = { art: {}, badges: {} }): HTMLElement {
  const item = (panel: Exclude<PanelId, 'pig' | 'well'>) => {
    const badge = vm.badges[panel];
    return el(
      'button',
      {
        class: 'menu-screen__item',
        data: { open: panel },
        attrs: { type: 'button', ...(badge === undefined ? {} : { title: vi.menuWaiting }) },
        on: { click: () => open(panel) },
      },
      art(vm.art[panel] ?? PANEL_ART[panel], 'menu-screen__art'),
      el('span', { class: 'menu-screen__name', text: vi.nav[panel] }),
      badge === undefined ? null : el('span', { class: 'c-dot menu-screen__badge', text: badge > 0 ? (badge > 99 ? '99+' : String(badge)) : '!', attrs: { 'aria-hidden': 'true' } }),
    );
  };
  return el(
    'section',
    { class: 'menu-screen', data: { screen: 'menu' } },
    ...Object.entries(GROUPS).map(([id, panels]) =>
      group(vi.menuGroups[id as keyof typeof GROUPS], { cls: `menu-screen__group menu-screen__group--${panels.length > 2 ? 'wide' : 'half'}`, data: { group: id } }, el('div', { class: 'menu-screen__items' }, ...panels.map(item))),
    ),
    el('div', { class: 'menu-screen__foot' }, item('settings')),
  );
}
