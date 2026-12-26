// The exploration HUD's top right corner (explore-hud-minimal design §A, B2): the compass. Over dark glass, the area's name and its share
// found, the small map that is always there (a click or M opens the big one), and a column of three round buttons: quick win, back to the
// camp and the Menu, whose list holds the bag, the way out to the plaza and the settings. Plain functions of what to show and what to do,
// so the tests drive them without a world.
import { AREA_HUD_ART } from '../../../core/config/assetIds';
import { t } from '../../../i18n/format';
import { vi } from '../../../i18n/vi';
import { art } from '../../../ui/components/icon';
import { el } from '../../../ui/dom';
import { HUD_MENU_ITEMS, type HudMenuId } from './exploreHudVm';
import { elementIcon } from './viewKit';
import { ACTION_ART } from './vmKit';
import type { Element } from '../../../systems/combat/types';

export interface WhereView {
  placeName: string;
  exploredPct: number;
  /** "Zone · found 12%" (the progress bar's label). */
  explored: string;
  blessings: readonly { element: Element; text: string }[];
  /** The small map (null: the map has no picture). */
  mini: HTMLElement | null;
  quick: boolean;
  menuOpen: boolean;
  /** The leader's frame is near: the compass steps aside (B5). */
  dodged?: boolean;
  /** The label of the key the player has bound to what a Menu entry does (null: none). */
  menuKey(id: HudMenuId): string | null;
  /** What the quick-win button tells the mouse (the hint with its share). */
  quickHint: string;
  /** Label of the key that opens the big map. */
  mapKey: string;
}

export interface WhereActions {
  openMap(): void;
  toggleQuick(): void;
  backToCamp(): void;
  toggleMenu(): void;
  /** A Menu entry was chosen (the caller closes the list and acts). */
  pick(id: HudMenuId): void;
}

const MENU_ART: Record<HudMenuId, string> = { items: AREA_HUD_ART.items, plaza: AREA_HUD_ART.plaza, settings: 'ui_hud_settings' };

const icon = (id: string, label: string, cls: string): HTMLElement => art(id, cls, '') ?? el('span', { class: `${cls} is-missing`, text: label.slice(0, 1), attrs: { 'aria-hidden': 'true' } });

interface RoundOpts {
  art: string;
  label: string;
  title?: string;
  cls?: string;
  attrs?: Record<string, string>;
  badge?: string | null;
  click: () => void;
}

/** A round 40 px icon button; its words live in `title` and `aria-label`. */
function round(o: RoundOpts): HTMLElement {
  return el(
    'button',
    { class: `adventure-explore__btn${o.cls ? ` ${o.cls}` : ''}`, attrs: { type: 'button', title: o.title ?? o.label, 'aria-label': o.label, ...o.attrs }, on: { click: o.click } },
    icon(o.art, o.label, 'adventure-explore__btn-icon'),
    o.badge ? el('i', { class: 'adventure-explore__badge', text: o.badge, attrs: { 'aria-hidden': 'true' } }) : null,
  );
}

/** The Menu's list: one row per entry, an icon, its words and the key that does the same. */
export function menuList(pick: (id: HudMenuId) => void, keyOf: (id: HudMenuId) => string | null): HTMLElement {
  const names = vi.adventure.explore.hud.menuItems;
  return el(
    'div',
    { class: 'adventure-explore__menu', attrs: { role: 'menu', 'aria-label': vi.adventure.explore.hud.menu } },
    ...HUD_MENU_ITEMS.map((id) =>
      el(
        'button',
        { class: `adventure-explore__menu-item is-${id}`, attrs: { type: 'button', role: 'menuitem' }, on: { click: () => pick(id) } },
        icon(MENU_ART[id], names[id], 'adventure-explore__menu-icon'),
        el('span', { text: names[id] }),
        keyOf(id) ? el('kbd', { text: keyOf(id)! }) : null,
      ),
    ),
  );
}

/** The small map as a button: a click opens the big one. */
const miniButton = (v: WhereView, a: WhereActions): HTMLElement | null =>
  v.mini
    ? el(
        'button',
        { class: 'adventure-explore__mini', attrs: { type: 'button', title: t(vi.adventure.explore.hud.openMap, { key: v.mapKey }), 'aria-label': vi.adventure.explore.map }, on: { click: a.openMap } },
        v.mini,
      )
    : null;

/** The corner. Its direct children are what a redraw compares one by one (the map's picture changes as the party walks, the rest rarely). */
export function whereCluster(v: WhereView, a: WhereActions): HTMLElement {
  const H = vi.adventure.explore.hud;
  const quickLabel = v.quick ? vi.adventure.engage.quickOn : vi.adventure.engage.quickOff;
  return el(
    'div',
    { class: `adventure-explore__where${v.dodged ? ' is-dodged' : ''}`, data: { parts: '' }, attrs: { role: 'group', 'aria-label': vi.adventure.explore.map } },
    el(
      'div',
      { class: 'adventure-explore__info' },
      el('b', { class: 'adventure-explore__name', text: v.placeName, attrs: { title: v.explored } }),
      el('span', { class: 'adventure-explore__pct', text: t(H.pct, { pct: v.exploredPct }), attrs: { role: 'progressbar', 'aria-valuenow': String(v.exploredPct), 'aria-label': v.explored } }),
      ...v.blessings.map((b) => el('span', { class: 'adventure-explore__bless', attrs: { title: b.text, 'aria-label': b.text } }, elementIcon(b.element))),
    ),
    el(
      'div',
      { class: 'adventure-explore__buttons' },
      round({
        art: ACTION_ART.sweep,
        label: H.quick,
        title: `${quickLabel}. ${v.quickHint}`,
        cls: v.quick ? 'is-on' : '',
        attrs: { 'aria-pressed': String(v.quick) },
        badge: v.quick ? H.on : null,
        click: a.toggleQuick,
      }),
      round({ art: ACTION_ART.camp, label: vi.adventure.explore.returnCamp, title: `${vi.adventure.explore.returnCamp}. ${vi.adventure.explore.returnHint}`, click: a.backToCamp }),
      round({ art: AREA_HUD_ART.menu, label: H.menu, cls: v.menuOpen ? 'is-open' : '', attrs: { 'aria-haspopup': 'menu', 'aria-expanded': String(v.menuOpen) }, click: a.toggleMenu }),
    ),
    miniButton(v, a),
    v.menuOpen ? menuList(a.pick, v.menuKey) : null,
  );
}
