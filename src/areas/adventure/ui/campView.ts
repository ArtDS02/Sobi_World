// The camp screen (update 1.1, the owner's request): one board that fills the window, without a page scroll. Over it the camp's tools
// (a companion's skill tree with the points left, the skill book, the shop, the forge, the First Guardians' picture, who leads the way,
// the loot waiting); under them three frames in the order they are used: 1 the map (campMap.ts), 2 the companions by class
// (campCrew.ts), 3 the team and the button that sets off (campTeam.ts). A pure function of the world, the roster and the screen's
// little state; a click calls back into the controller (adventureUi.ts).
import { t } from '../../../i18n/format';
import { vi } from '../../../i18n/vi';
import { art } from '../../../ui/components/icon';
import { el } from '../../../ui/dom';
import { claimStarter, collectLoot } from '../logic/actions/camp';
import { setLeader } from '../logic/actions/growth';
import { CAMP_ART, GUARDIANS_LEGEND_ART } from '../logic/art';
import { CAMP_ICON } from './campCards';
import { crewFrame } from './campCrew';
import { mapFrame } from './campMap';
import { teamFrame } from './campTeam';
import { treeOwner } from './campTeamVm';
import { campVm, type CampVm } from './campVm';
import { RIFT_CARD, riftCard } from './riftVm';
import { live, remember, type ViewCtx } from './viewKit';

function toolButton(icon: string, label: string, click: () => void, more: { hint?: string; count?: number; off?: boolean; cls?: string; owner?: string } = {}): HTMLElement {
  return el(
    'button',
    { class: `adv-camp__tool${more.cls ? ` ${more.cls}` : ''}`, attrs: { type: 'button', title: more.hint ?? label, 'data-focus': `tool:${label}`, ...(more.owner ? { 'data-owner': more.owner } : {}), ...(more.off ? { disabled: '' } : {}) }, on: { click } },
    art(icon, 'adv-camp__tool-art'),
    el('span', { text: label }),
    more.count ? el('b', { class: 'adv-camp__count', text: more.count > 99 ? '99+' : String(more.count) }) : null,
  );
}

function toolsRow(camp: CampVm, ctx: ViewCtx): HTMLElement {
  const C = vi.adventure.camp;
  const owner = treeOwner(camp.fighters, ctx.state.selected);
  const leader = (who: 'so' | 'bi') =>
    el(
      'button',
      { class: `adv-camp__leader-btn${camp.leader === who ? ' is-on' : ''}`, attrs: { type: 'button', 'aria-pressed': String(camp.leader === who), 'data-focus': `leader:${who}` }, on: { click: () => camp.leader !== who && live(ctx).dispatch((ww, c) => setLeader(ww, { leader: who }, c)) } },
      art(`chr_${who}@down_idle`, 'adv-camp__leader-art'),
      el('span', { text: C[who] }),
    );
  return el(
    'nav',
    { class: 'adv-camp__tools', attrs: { 'aria-label': C.tools }, data: { parts: '' } },
    toolButton(CAMP_ICON.tree, C.treeOpen, () => owner && live(ctx).openSheet(owner.key, 'tree'), owner ? { hint: t(C.treeHint, { name: owner.name, sp: owner.sp }), count: owner.sp, owner: owner.key } : { hint: C.treeNobody, off: true }),
    toolButton(CAMP_ICON.book, vi.adventure.skillBook.open, () => live(ctx).openSkillBook(), { cls: 'adventure-ui__skillbook-btn' }),
    toolButton(CAMP_ICON.shop, vi.adventure.workshop.tabShop, () => live(ctx).openWorkshop('shop'), { cls: 'adventure-ui__workshop-btn' }),
    toolButton(CAMP_ICON.forge, vi.adventure.workshop.tabForge, () => live(ctx).openWorkshop('forge')),
    toolButton(CAMP_ICON.legend, C.legend, () => ((ctx.state.legend = true), live(ctx).rerender())),
    camp.loot
      ? el(
          'button',
          { class: 'adv-camp__loot', attrs: { type: 'button', ...(camp.loot.reason ? { disabled: '', title: camp.loot.reason } : {}) }, on: { click: () => live(ctx).dispatch((ww, c) => collectLoot(ww, c)) } },
          art(CAMP_ICON.loot, 'adv-camp__tool-art'),
          el('span', { text: camp.loot.label }),
        )
      : null,
    el('span', { class: 'adv-camp__leader', attrs: { role: 'group', 'aria-label': C.leader } }, el('small', { text: C.leader }), leader('so'), leader('bi')),
  );
}

/** The First Guardians' picture over the board: a click anywhere or Esc closes it (and Esc does nothing else then). */
function legend(ctx: ViewCtx): HTMLElement {
  const C = vi.adventure.camp;
  const close = () => ((ctx.state.legend = false), live(ctx).rerender());
  const button = el('button', { class: 'adv-camp__legend-x', text: '✕', attrs: { type: 'button', 'aria-label': C.legendClose, 'data-focus': 'legend' } });
  setTimeout(() => button.isConnected && button.focus({ preventScroll: true }), 0);
  return el(
    'div',
    {
      class: 'adv-camp__legend',
      attrs: { role: 'dialog', 'aria-label': C.legend },
      on: {
        click: close,
        keydown: (e) => {
          if ((e as KeyboardEvent).code !== 'Escape') return;
          e.stopPropagation();
          close();
        },
      },
    },
    el('figure', {}, el('figcaption', { text: C.legend }), art(GUARDIANS_LEGEND_ART, 'adv-camp__legend-art', C.legend), button),
  );
}

export function renderCamp(ctx: ViewCtx): HTMLElement {
  const { world: w, now, roster, state } = ctx;
  remember(ctx);
  const camp = campVm(w, roster, now, { starter: (ww, c) => claimStarter(ww, { give: ctx.give }, c), loot: (ww, c) => collectLoot(ww, c) });
  state.selected = state.selected.filter((k) => camp.fighters.some((c) => c.key === k && c.notReady === null));
  state.prep = state.prep.filter((id) => camp.prep.some((p) => p.itemId === id && p.have > 0)).slice(0, camp.prepSlots);
  const rift = riftCard(w, now, ctx.dayOffsetMs);
  const places = [...camp.zones, rift];
  // A shut region cannot be the chosen one: the first open one takes its place.
  if (places.find((z) => z.id === state.zoneId)?.locked !== null) state.zoneId = camp.zones.find((z) => !z.locked)?.id ?? camp.zones[0]!.id;
  const zone = state.zoneId === RIFT_CARD ? rift : camp.zones.find((z) => z.id === state.zoneId && !z.locked);
  return el(
    'div',
    { class: 'adventure-ui__hub adv-camp', data: { parts: '' } },
    el('div', { class: 'adv-camp__sign' }, art(CAMP_ART.peek, 'adv-camp__peek'), el('div', { class: 'adv-camp__sign-board' }, art(CAMP_ART.sign, 'adv-camp__sign-art'), el('h1', { text: vi.adventure.camp.title.replace(' ', '\n') }))),
    el(
      'div',
      { class: 'adv-camp__board', data: { parts: '' } },
      toolsRow(camp, ctx),
      el('div', { class: 'adv-camp__cols', data: { parts: '' } }, mapFrame(camp, rift, zone, ctx), crewFrame(camp, ctx), teamFrame(camp, zone, ctx)),
    ),
    state.legend ? legend(ctx) : null,
  );
}
