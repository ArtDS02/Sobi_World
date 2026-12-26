// The camp's cards (update 1.1): a region (its painting, its name, the levels it is made for, how much of it is found, the crown of a
// beaten boss — or a plain dark tile while it is shut) and a companion (portrait, elements, level, energy, and the two quick buttons:
// its sheet and its skill tree with the points left to spend).
import { t } from '../../../i18n/format';
import { vi } from '../../../i18n/vi';
import { art } from '../../../ui/components/icon';
import { el } from '../../../ui/dom';
import { AB } from '../logic/config/content';
import type { ZoneCardVm } from './campVm';
import type { FighterCardVm } from './fighterVm';
import { bar, elementIcon, live, type ViewCtx } from './viewKit';
import { ACTION_ART, classArt } from './vmKit';

/** The pictures of the camp's own buttons (manifest ids that already exist). */
export const CAMP_ICON = {
  tree: 'ui_icon_growth',
  book: ACTION_ART.skill,
  shop: 'ui_btn_shop',
  forge: 'ui_icon_tech_workshop',
  legend: 'guardian_turtle',
  loot: 'ui_aqua_treasure',
  boss: 'ui_icon_foe_boss',
  lock: 'ui_icon_lock',
  energy: 'ui_icon_energy',
  suggest: 'ui_icon_star',
  sheet: 'ui_icon_collection',
  portal: 'adv_portal',
  knight: 'pig_knight',
} as const;

/** One region. A shut one shows nothing of itself: its tooltip (`hint`) says how to open it. */
export function zoneCard(z: ZoneCardVm, hint: string | null, ctx: ViewCtx, cls = ''): HTMLElement {
  if (z.locked)
    return el(
      'button',
      { class: `adventure-ui__zone adv-camp__zone is-locked ${cls}`.trim(), attrs: { type: 'button', 'aria-disabled': 'true', title: hint ?? z.locked, 'aria-label': `${vi.adventure.camp.mapLocked}. ${hint ?? z.locked}` } },
      art(CAMP_ICON.lock, 'adv-camp__zone-lock'),
    );
  const chosen = z.id === ctx.state.zoneId;
  return el(
    'button',
    {
      class: `adventure-ui__zone adv-camp__zone ${cls}${chosen ? ' is-selected' : ''}`,
      attrs: { type: 'button', 'aria-pressed': String(chosen), title: z.desc, 'data-focus': `zone:${z.id}` },
      on: {
        click: () => {
          ctx.state.zoneId = z.id;
          ctx.state.startMap = null;
          live(ctx).rerender();
        },
      },
    },
    art(z.backdrop, 'adv-camp__zone-art'),
    z.levels ? el('span', { class: 'adv-camp__zone-lv', text: z.levels }) : null,
    z.cleared && z.levels ? el('span', { class: 'adv-camp__zone-boss', attrs: { title: z.cleared, 'aria-label': z.cleared } }, art(CAMP_ICON.boss, 'adv-camp__zone-crown')) : null,
    el(
      'span',
      { class: 'adv-camp__zone-foot' },
      el('b', { text: z.name }),
      el('span', { class: 'adv-camp__zone-found', attrs: { title: z.explored } }, bar(z.explorePct, 'explore', z.explored), el('small', { text: z.levels ? `${z.explorePct}%` : z.explored })),
    ),
  );
}

export function fighterCard(c: FighterCardVm, ctx: ViewCtx): HTMLElement {
  const s = ctx.state;
  const chosen = s.selected.includes(c.key);
  const off = c.notReady !== null;
  return el(
    'div',
    { class: `adventure-ui__fighter adv-camp__card is-${c.elementList[0]!.toLowerCase()}${chosen ? ' is-selected' : ''}${off ? ' is-off' : ''}`, attrs: { title: [c.name, c.lineLabel, c.hearts, c.energyText, c.rageText, c.expText, c.honor ? `«${c.honor}»` : ''].filter(Boolean).join(' · ') } },
    el(
      'button',
      {
        class: 'adventure-ui__fighter-pick adv-camp__pick',
        attrs: { type: 'button', 'aria-pressed': String(chosen), 'data-focus': `pick:${c.key}`, 'aria-label': `${c.name}, ${c.classLabel}, ${c.level}`, ...(off ? { disabled: '', title: c.notReady ?? '' } : {}) },
        on: {
          click: () => {
            s.selected = s.selected.includes(c.key) ? s.selected.filter((k) => k !== c.key) : s.selected.length < AB.team.max ? [...s.selected, c.key] : s.selected;
            live(ctx).rerender();
          },
        },
      },
      el('span', { class: 'adv-camp__els' }, ...c.elementList.map((e) => elementIcon(e))),
      el('span', { class: 'adv-camp__lv', attrs: { title: c.expText } }, el('small', { text: 'Lv' }), el('b', { text: String(c.levelNumber) })),
      art(c.art, 'adv-camp__face') ?? el('span', { class: 'adv-camp__face' }),
      chosen ? el('span', { class: 'adv-camp__tick', attrs: { 'aria-hidden': 'true' } }) : null,
      c.statusChip ? el('span', { class: 'adv-camp__rest', text: c.statusChip }) : null,
      el('b', { class: 'adv-camp__name', text: c.name }),
      el('span', { class: 'adv-camp__energy', attrs: { title: c.energyText } }, art(CAMP_ICON.energy, 'adv-camp__bolt'), bar(c.energyPercent, 'energy', c.energyText)),
    ),
    el(
      'span',
      { class: 'adv-camp__quick' },
      el('button', { class: 'adventure-ui__sheet-btn', text: vi.adventure.camp.sheet, attrs: { type: 'button', 'data-focus': `sheet:${c.key}` }, on: { click: () => live(ctx).openSheet(c.key) } }),
      el(
        'button',
        { class: `adv-camp__tree-btn${c.sp > 0 ? ' has-points' : ''}`, attrs: { type: 'button', title: t(vi.adventure.camp.treeOf, { sp: c.sp }), 'aria-label': t(vi.adventure.camp.treeOf, { sp: c.sp }), 'data-focus': `tree:${c.key}` }, on: { click: () => live(ctx).openSheet(c.key, 'tree') } },
        art(CAMP_ICON.tree, 'adv-camp__btn-art'),
        el('b', { text: String(c.sp) }),
      ),
    ),
  );
}

/** One place of the team: the companion in it (a press sends it back), or the role a free place is waiting for. */
export function slotCard(c: FighterCardVm | undefined, wants: { art: string; label: string; press: () => void } | null, ctx: ViewCtx): HTMLElement {
  if (!c)
    return el(
      'button',
      { class: 'adv-camp__slot is-free', attrs: { type: 'button', title: wants?.label ?? vi.adventure.camp.slotAny }, on: { click: () => wants?.press() } },
      wants ? art(wants.art, 'adv-camp__slot-want') : null,
      el('small', { text: wants?.label ?? vi.adventure.camp.slotAny }),
    );
  const label = t(vi.adventure.camp.slotRemove, { name: c.name });
  return el(
    'button',
    {
      class: `adv-camp__slot is-${c.elementList[0]!.toLowerCase()}`,
      attrs: { type: 'button', title: label, 'aria-label': label, 'data-focus': `slot:${c.key}` },
      on: {
        click: () => {
          ctx.state.selected = ctx.state.selected.filter((k) => k !== c.key);
          live(ctx).rerender();
        },
      },
    },
    art(classArt(c.classId), 'adv-camp__slot-class'),
    el('span', { class: 'adv-camp__slot-x', text: '✕', attrs: { 'aria-hidden': 'true' } }),
    art(c.art, 'adv-camp__slot-face') ?? el('span', { class: 'adv-camp__slot-face' }),
    el('b', { text: c.name }),
    el('small', { text: c.level }),
  );
}
