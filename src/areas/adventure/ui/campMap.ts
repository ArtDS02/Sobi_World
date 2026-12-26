// The camp's map frame (update 1.1): the regions as picture tiles — a shut one is only a dark tile —, the Rift as the daily challenge
// under them, and the chosen one below: what it is, who waits there, and the places a trip can start from.
import { t } from '../../../i18n/format';
import { vi } from '../../../i18n/vi';
import { art } from '../../../ui/components/icon';
import { el } from '../../../ui/dom';
import { RIFT, ZONES } from '../logic/config/content';
import { CAMP_ICON, zoneCard } from './campCards';
import type { CampVm, ZoneCardVm } from './campVm';
import { RIFT_CARD } from './riftVm';
import { elementIcon, live, type ViewCtx } from './viewKit';
import { ACTION_ART } from './vmKit';

/** How a shut region opens, without naming a region the player has not seen yet; null when it is open. */
export function lockHint(z: ZoneCardVm, zones: readonly ZoneCardVm[]): string | null {
  if (!z.locked) return null;
  const before = z.id === RIFT_CARD ? RIFT.requiresCleared : ZONES[z.id]?.requiresCleared;
  return zones.find((x) => x.id === before)?.locked ? vi.adventure.camp.mapLockedHint : z.locked;
}

/** The chosen region (or the Rift): its words, its boss, the elements met there, where to start. */
function chosen(z: ZoneCardVm, ctx: ViewCtx): HTMLElement {
  const C = vi.adventure.camp;
  const start = z.starts.find((s) => s.mapId === ctx.state.startMap) ?? z.starts[0];
  return el(
    'section',
    { class: 'adv-camp__group is-chosen', data: { dragScroll: 'chosen' } },
    el('h3', { text: z.name }),
    el('p', { class: 'adv-camp__desc', text: z.desc, attrs: { title: z.desc } }),
    el(
      'div',
      { class: 'adv-camp__facts' },
      el('span', { class: 'adv-camp__fact' }, art(z.levels ? CAMP_ICON.boss : ACTION_ART.map, 'adv-camp__fact-art'), el('span', { text: z.levels ? (z.cleared ?? C.bossUp) : [z.explored, z.cleared].filter(Boolean).join(' · ') })),
      z.foes ? el('span', { class: 'adv-camp__foes', attrs: { title: z.foes, 'aria-label': z.foes } }, ...z.foeElements.map((e) => elementIcon(e))) : null,
    ),
    z.starts.length === 0
      ? null
      : el(
          'div',
          { class: 'adv-camp__starts', attrs: { role: 'group', 'aria-label': C.startFrom } },
          el('small', { text: C.startFrom }),
          ...z.starts.map((s, i) =>
            el(
              'button',
              {
                class: `adv-camp__chip${s === start ? ' is-on' : ''}`,
                attrs: { type: 'button', 'aria-pressed': String(s === start), title: s.label, 'data-focus': `start:${s.mapId}` },
                on: { click: () => ((ctx.state.startMap = s.mapId), live(ctx).rerender()) },
              },
              art(i === 0 ? ACTION_ART.camp : CAMP_ICON.portal, 'adv-camp__chip-art'),
              el('span', { text: s.place }),
            ),
          ),
        ),
  );
}

export function mapFrame(camp: CampVm, rift: ZoneCardVm, zone: ZoneCardVm | undefined, ctx: ViewCtx): HTMLElement {
  const C = vi.adventure.camp;
  const open = camp.zones.filter((z) => !z.locked).length;
  return el(
    'section',
    { class: 'adv-camp__frame is-map', data: { parts: '' }, attrs: { 'aria-label': C.mapTitle } },
    el('header', { class: 'adv-camp__bar' }, el('i', { text: '1' }), el('h2', { text: C.mapTitle }), el('small', { text: t(C.mapCount, { open, total: camp.zones.length }) })),
    el(
      'div',
      { class: 'adv-camp__zones', data: { parts: '', keepScroll: 'zones' }, attrs: { 'aria-label': C.zones } },
      ...camp.zones.map((z) => zoneCard(z, lockHint(z, camp.zones), ctx)),
      zoneCard(rift, lockHint(rift, camp.zones), ctx, 'is-rift'),
    ),
    zone ? chosen(zone, ctx) : null,
  );
}
