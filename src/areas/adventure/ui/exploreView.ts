// The exploration HUD over the map (spec §3, §17): the party cluster (exploreHud.ts), the area and its discovery, the shrine blessings, the key hint for
// the thing in reach, the last event (a traveller, a lore stone), the small map (M) and the way back to the camp. The map itself is the
// Phaser scene underneath; this layer only takes clicks on its own pieces. Decision 039: the area's tip the first time, the quick-win
// switch, the Rift between two floors, the advice after a lost trip.
import { t } from '../../../i18n/format';
import { vi } from '../../../i18n/vi';
import { art } from '../../../ui/components/icon';
import { el, patch } from '../../../ui/dom';
import { foeTextNodes } from '../../../ui/foeText';
import { closeRun, collectLoot } from '../logic/actions/camp';
import { returnToCamp, seeTip } from '../logic/actions/explore';
import { riftNext } from '../logic/actions/rift';
import { ENGAGEMENT } from '../logic/config/content';
import { adventureOf } from '../logic/save/lens';
import { lossAdvice } from './adviceVm';
import { hudVm } from './campVm';
import type { ReviewMinimap } from './reviewMinimap';
import { partyCluster } from './exploreHud';
import { whereCluster } from './exploreHudRight';
import { resultVm } from './tripResultVm';
import { exploreVm, minimapVm, type MemberBarVm } from './exploreVm';
import { riftVm } from './riftVm';
import { actionButton, bar, iconOf, type ViewCtx } from './viewKit';
import { ACTION_ART, pct } from './vmKit';

export const MINI_COLOUR: Record<string, string> = { f: '#4a4468', '.': '#cfe8b4', '#': '#5d7a4a', '~': '#7fc4e8', P: '#b98cf0', C: '#f2c14e', c: '#c9b37a', G: '#e0703a', '>': '#fff6d8' };

function minimap(ctx: ViewCtx, reuse: boolean): HTMLElement | null {
  if (reuse) return el('div', { class: 'adventure-mini' });
  const run = adventureOf(ctx.world).run;
  const m = run ? minimapVm(ctx.world, run) : null;
  if (!m) return null;
  const cells: HTMLElement[] = [];
  m.tiles.forEach((row, y) =>
    [...row].forEach((c, x) => {
      if (c === '.') return;
      cells.push(el('i', { attrs: { style: `grid-column:${x + 1};grid-row:${y + 1};background:${MINI_COLOUR[c] ?? '#000'}` } }));
    }),
  );
  cells.push(el('i', { class: 'adventure-mini__me', attrs: { style: `grid-column:${m.player.x + 1};grid-row:${m.player.y + 1}` } }));
  return el('div', { class: 'adventure-mini', attrs: { style: `grid-template-columns:repeat(${m.cols},1fr);grid-template-rows:repeat(${m.rows},1fr);aspect-ratio:${m.cols}/${m.rows};--ar:${m.cols / m.rows}`, 'aria-label': vi.adventure.explore.map } }, ...cells);
}

export function drawExplore(host: HTMLElement, ctx: ViewCtx, review: ReviewMinimap | null) {
  const run = adventureOf(ctx.world).run!;
  const v = exploreVm(ctx.world, run, ctx.state.focus, ctx.state.foe);
  if (!v) return patch(host, null);
  const shown = ctx.hudShow(run.mapId, v.event?.key ?? null, v.team);
  const lore = shown.event ? v.event : null;
  ctx.hudPrompt(v.prompt ? { key: ctx.interactKey(), label: v.prompt.label, reason: v.prompt.reason } : null);
  const reuse = !!review;
  const hud = hudVm(ctx.world);
  const hint = () => v.prompt
        ? el('span', { class: `adventure-explore__prompt${v.prompt.reason ? ' is-off' : ''}` }, iconOf(ACTION_ART.interact, ''), el('kbd', { text: ctx.interactKey() }), el('b', {}, ...foeTextNodes(v.prompt.label)), v.prompt.reason ? el('small', {}, ...foeTextNodes(v.prompt.reason)) : null)
        : shown.keys
          ? el('small', { class: 'adventure-explore__keys', text: t(vi.adventure.explore.keys, { interact: ctx.interactKey() }) })
          : null;
  const hintKey = review ? JSON.stringify([v.prompt, shown.keys, ctx.interactKey()]) : '';
  // In review mode a hint changes independently of the portraits and compass.
  // Keep the shell's hint slot empty in patch's stored markup.
  if (review && !review.changed(host, [hud, v.team, v.placeName, v.explored, v.exploredPct, v.blessings, lore, v.tip,
    shown.dodged, ctx.state.showMap, ctx.state.quick, ctx.state.hudMenu, ctx.controlKey('inventory'), ctx.controlKey('menu')])) {
    review.hint(host, hintKey, hint);
    return;
  }
  patch(host, el(
    'div',
    // Walking changes the hint and the area's share all the time: only those pieces are drawn again, not the team's pictures (dom.ts patch).
    { class: 'adventure-explore', data: { parts: '' } },
    // Top left: the party cluster (explore-hud-minimal B1); its portraits only change with health, mana, rage and level.
    el('div', { class: `adventure-explore__top${shown.dodged.top ? ' is-dodged' : ''}`, data: { parts: '' }, attrs: { role: 'group', 'aria-label': vi.adventure.explore.hud.team } }, ...partyCluster(hud, v.team)),
    // Top right: the compass (explore-hud-minimal B2): the area and its share, the small map, three round buttons.
    whereCluster(
      {
        placeName: v.placeName,
        exploredPct: v.exploredPct,
        explored: v.explored,
        blessings: v.blessings,
        mini: minimap(ctx, reuse),
        quick: ctx.state.quick,
        quickHint: t(vi.adventure.engage.quickHint, { pct: pct(ENGAGEMENT.quickWin.share) }),
        menuOpen: ctx.state.hudMenu,
        dodged: shown.dodged.where,
        menuKey: (id) => (id === 'items' ? ctx.controlKey('inventory') : id === 'settings' ? ctx.controlKey('menu') : null),
        mapKey: 'M',
      },
      {
        openMap: () => ((ctx.state.showMap = !ctx.state.showMap), ctx.rerender()),
        toggleQuick: () => ((ctx.state.quick = !ctx.state.quick), ctx.rerender()),
        backToCamp: () => ctx.dispatch((w, c) => returnToCamp(w, c)),
        toggleMenu: () => ctx.hudMenu.toggle(),
        pick: (id) => ctx.hudMenu.pick(id),
      },
    ),
    ctx.state.showMap ? el('div', { class: 'adventure-explore__map' }, el('b', { text: v.explored }), minimap(ctx, reuse)) : null,
    lore ? el('div', { class: 'adventure-explore__event' }, el('b', { text: lore.title }), el('p', { text: lore.text })) : null,
    v.tip
      ? el(
          'div',
          { class: 'adventure-explore__event is-tip', attrs: { role: 'note' } },
          el('b', { text: v.tip.title }),
          el('p', { text: v.tip.text }),
          actionButton({ label: vi.adventure.engage.tipOk, reason: null }, () => {
            const id = v.tip!.id;
            ctx.dispatch((w, c) => seeTip(w, { tipId: id }, c));
          }),
        )
      : null,
    el(
      'div',
      { class: 'adventure-explore__hint' },
      review ? null : hint(),
    ),
  ));
  if (review) review.hint(host, hintKey, hint);
}

/** A team member's face and bars (the map's HUD and the Rift's card). */
function memberBar(m: MemberBarVm): HTMLElement {
  return el(
    'div',
    { class: `adventure-explore__member${m.down ? ' is-down' : ''}` },
    art(m.art, 'adventure-explore__face', m.name) ?? el('span', { class: 'adventure-explore__face' }),
    el(
      'div',
      { class: 'adventure-explore__bars' },
      el('b', { text: m.name }),
      el('span', { class: 'adventure-explore__hp' }, bar(m.hpPercent, 'hp', m.hpText), el('small', { text: m.down ? vi.adventure.explore.down : m.hpText })),
      el('span', { class: 'adventure-explore__sub' }, bar(m.mpPercent, 'mp'), bar(m.ragePercent, 'rage')),
    ),
  );
}

/** Between two Rift floors: what was cleared, today's rule, the next floor (a Nightmare on it), the team, the way out. */
export function renderRift(ctx: ViewCtx): HTMLElement | null {
  const run = adventureOf(ctx.world).run!;
  const v = riftVm(ctx.world, run);
  if (!v) return null;
  return el(
    'div',
    { class: 'adventure-ui__done is-rift' },
    el('h3', { text: v.title }),
    el('p', { class: 'adventure-rift__floor', text: v.cleared }),
    el('p', { class: 'adventure-rift__rule' }, el('b', { text: `${vi.adventure.engage.rift.rule}: ${v.rule.name}` }), el('small', { text: v.rule.desc })),
    el('div', { class: 'adventure-rift__team' }, ...v.team.map(memberBar)),
    v.next.nightmare ? el('p', { class: 'adventure-rift__nightmare' }, ...foeTextNodes(v.next.nightmare)) : null,
    el(
      'div',
      { class: 'adventure-rift__go' },
      actionButton({ label: v.next.label, reason: v.next.reason }, () => ctx.dispatch((w, c) => riftNext(w, c))),
      actionButton({ label: vi.adventure.engage.rift.leave, reason: null }, () => ctx.dispatch((w, c) => returnToCamp(w, c)), 'c-button--ghost'),
    ),
    el('small', { class: 'adventure-ui__note', text: `${v.record} · ${v.hint}` }),
    v.board.length > 0 ? el('div', { class: 'adventure-rift__board' }, el('b', { text: vi.adventure.engage.rift.boardTitle }), el('ol', {}, ...v.board.map((line) => el('li', { text: line })))) : null,
  );
}

export function renderDone(ctx: ViewCtx): HTMLElement {
  const run = adventureOf(ctx.world).run!;
  const r = resultVm(run, new Map(run.team.map((m) => [m.key, m.name])))!;
  const advice = lossAdvice(ctx.world, run);
  return el(
    'div',
    { class: `adventure-ui__done is-${r.result}` },
    el('h3', { text: r.title }),
    el('p', { text: r.body }),
    r.lines.length > 0 ? el('ul', {}, ...r.lines.map((l) => el('li', { text: l }))) : null,
    advice.length > 0 ? el('div', { class: 'adventure-ui__advice' }, el('b', { text: vi.adventure.engage.advice.title }), el('ul', {}, ...advice.map((l) => el('li', { text: l })))) : null,
    r.loot.length > 0
      ? el(
          'div',
          { class: 'adventure-ui__loot' },
          el('b', { text: vi.adventure.lootTitle }),
          el('ul', {}, ...r.loot.map((l) => el('li', {}, art(l.art, 'adventure-ui__loot-icon', l.name), el('span', { text: `${l.name} x${l.count}` })))),
        )
      : null,
    actionButton({ label: r.close, reason: null }, () =>
      Object.keys(adventureOf(ctx.world).pending).length > 0 ? ctx.dispatchThen((w, c) => collectLoot(w, c), (w, c) => closeRun(w, c)) : ctx.dispatch((w, c) => closeRun(w, c)),
    ),
  );
}
