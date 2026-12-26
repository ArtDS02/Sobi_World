// The camp's team frame (update 1.1): the three places with what each is waiting for, the team's level against the zone's, the roles it
// covers, what it should beware of; the rations, the saved teams; and at the foot, always in sight, where the trip goes, why it cannot
// start yet, and the two ways to set off.
import { t } from '../../../i18n/format';
import { vi } from '../../../i18n/vi';
import { art } from '../../../ui/components/icon';
import { itemPicture } from '../../../ui/components/popupParts';
import { el } from '../../../ui/dom';
import { saveFormation } from '../logic/actions/growth';
import { startRift } from '../logic/actions/rift';
import { startRun } from '../logic/actions/start';
import { sweepZone } from '../logic/actions/sweep';
import { activeSynergies } from '../logic/bonds';
import { AB } from '../logic/config/content';
import { CAMP_ICON, slotCard } from './campCards';
import { ROLE_CLASS, freeSlots, levelMatch, suggestTeam, teamRoles } from './campTeamVm';
import { startReason, sweepReason, teamWarnings, type CampVm, type ZoneCardVm } from './campVm';
import type { FighterCardVm } from './fighterVm';
import { RIFT_CARD, riftReason } from './riftVm';
import { live, type UiState, type ViewCtx } from './viewKit';
import { ACTION_ART, classArt, className, pct } from './vmKit';

const C = () => vi.adventure.camp;

/** The team's level on the scale, over the band of levels the zone is made for. */
function levelLine(team: readonly FighterCardVm[], zoneId: string): HTMLElement | null {
  const m = levelMatch(team, zoneId);
  if (!m) return null;
  return el(
    'div',
    { class: `adv-camp__match is-${m.verdict}` },
    el('span', { class: 'adv-camp__match-words' }, el('b', { text: t(C().teamLevel, { level: m.level }) }), el('small', { text: t(C().zoneLevel, { from: m.from, to: m.to }) }), el('em', { text: C().verdict[m.verdict] })),
    el(
      'span',
      { class: 'adv-camp__scale', attrs: { 'aria-hidden': 'true' } },
      el('span', { class: 'adv-camp__scale-band', attrs: { style: `left: ${m.bandLeft}%; width: ${m.bandWidth}%` } }),
      el('span', { class: 'adv-camp__scale-mark', attrs: { style: `left: ${m.mark}%` } }),
    ),
  );
}

/** The camp as last drawn. The button stays on screen while the world ticks: a companion may have fallen ill since it was made. */
const LAST = new WeakMap<UiState, { camp: CampVm; zone: ZoneCardVm | undefined }>();
const suggestNow = (state: UiState): string[] => suggestTeam(LAST.get(state)?.camp.fighters ?? [], LAST.get(state)?.zone);

function teamGroup(camp: CampVm, team: readonly FighterCardVm[], zone: ZoneCardVm | undefined, ctx: ViewCtx): HTMLElement {
  const { state } = ctx;
  const redraw = () => live(ctx).rerender();
  const wants = freeSlots(team);
  const bonds = activeSynergies(team.map((m) => m.lineage));
  // A missing guard or healer shows on its role chip; only what the chips cannot say takes a line of words.
  const words = teamWarnings(team, zone).filter((w) => w !== C().warnNoHeal && w !== C().warnNoTank);
  return el(
    'section',
    { class: 'adv-camp__group is-team' },
    el('h3', { text: C().teamNow }),
    el(
      'div',
      { class: 'adv-camp__slots' },
      ...Array.from({ length: AB.team.max }, (_, i) => {
        const classId = ROLE_CLASS[wants[i - team.length] ?? 'damage'];
        const want = camp.fighters.length === 0 ? null : { art: classArt(classId), label: t(C().slotFree, { class: className(classId) }), press: () => ((state.crewClass = classId), redraw()) };
        return slotCard(team[i], want, ctx);
      }),
    ),
    el(
      'div',
      { class: 'adv-camp__help' },
      el('button', { class: 'adv-camp__soft is-suggest', attrs: { type: 'button', title: C().suggestHint, 'data-focus': 'suggest', ...(camp.fighters.some((f) => !f.notReady) ? {} : { disabled: '' }) }, on: { click: () => ((state.selected = suggestNow(state)), redraw()) } }, art(CAMP_ICON.suggest, 'adv-camp__btn-art'), el('span', { text: C().suggest })),
      team.length > 0 ? el('button', { class: 'adv-camp__soft', text: C().clearTeam, attrs: { type: 'button' }, on: { click: () => ((state.selected = []), redraw()) } }) : null,
    ),
    team.length === 0 ? null : levelLine(team, state.zoneId),
    team.length === 0
      ? null
      : el(
          'div',
          { class: 'adv-camp__roles' },
          ...teamRoles(team).map((r) => el('span', { class: `adv-camp__role${r.on ? ' is-on' : ''}`, attrs: r.on ? {} : { title: r.id === 'heal' ? C().warnNoHeal : r.id === 'tank' ? C().warnNoTank : C().roleMissing } }, el('i', { text: r.on ? '✓' : '!' }), el('span', { text: C().roles[r.id] }))),
          ...bonds.map((b) => el('span', { class: 'adv-camp__bond', text: b.nameVi, attrs: { title: `${vi.adventure.engage.bonds}: ${b.descVi}` } })),
        ),
    words.length > 0 ? el('ul', { class: 'adv-camp__beware' }, ...words.map((w) => el('li', { text: w }))) : null,
  );
}

function rations(camp: CampVm, ctx: ViewCtx): HTMLElement {
  const { state } = ctx;
  const title = el('h3', { text: camp.prepSlots === 0 ? C().prepName : t(C().prepShort, { count: state.prep.length, max: camp.prepSlots }), attrs: { title: C().prepHint } });
  if (camp.prepSlots === 0) return el('section', { class: 'adv-camp__group is-prep' }, title, el('p', { class: 'adv-camp__hint', text: C().prepNone }));
  return el(
    'section',
    { class: 'adv-camp__group adventure-ui__prep is-prep' },
    title,
    el(
      'div',
      { class: 'adventure-ui__prep-list adv-camp__rations' },
      ...camp.prep.map((p) => {
        const on = state.prep.includes(p.itemId);
        const click = () => {
          state.prep = on ? state.prep.filter((id) => id !== p.itemId) : state.prep.length < camp.prepSlots ? [...state.prep, p.itemId] : state.prep;
          live(ctx).rerender();
        };
        return el(
          'button',
          { class: `adv-camp__ration${on ? ' is-on' : ''}`, attrs: { type: 'button', 'aria-pressed': String(on), title: p.have < 1 ? C().prepOut : `${p.name}: ${p.effect}\n${C().prepHint}`, 'data-focus': `prep:${p.itemId}`, ...(p.have < 1 ? { disabled: '' } : {}) }, on: { click } },
          art(itemPicture(p.itemId), 'adv-camp__ration-art', p.name),
          el('span', {}, el('b', { text: p.short }), el('small', { text: t(C().prepHave, { n: p.have }) })),
        );
      }),
    ),
  );
}

const sideButton = (mark: string, does: string, team: string, click: () => void) => el('button', { class: 'adv-camp__formation-save', text: mark, attrs: { type: 'button', title: does, 'aria-label': `${does} (${team})` }, on: { click } });

function savedTeams(camp: CampVm, ctx: ViewCtx): HTMLElement {
  const { state } = ctx;
  return el(
    'section',
    { class: 'adv-camp__group is-saved' },
    el('h3', { text: C().formations }),
    el(
      'div',
      { class: 'adv-camp__saved' },
      ...camp.formations.map((f) =>
        el(
          'span',
          { class: `adv-camp__formation${f.usable ? '' : ' is-empty'}` },
          el(
            'button',
            { class: 'adv-camp__formation-use', attrs: { type: 'button', title: f.usable ? `${C().formationUse}: ${f.names}` : C().formationEmpty, 'aria-label': `${f.label}: ${f.names}`, 'data-focus': `use:${f.index}`, 'data-keys': f.keys.join(' '), ...(f.usable ? {} : { disabled: '' }) }, on: { click: () => ((state.selected = [...f.keys]), live(ctx).rerender()) } },
            el('small', { text: f.label }),
            f.usable ? el('span', { class: 'adv-camp__formation-faces' }, ...f.arts.map((a) => art(a, 'adv-camp__mini'))) : el('span', { text: C().formationFree }),
          ),
          // With a team chosen the place saves it; with none, a saved team can be thrown away (it then stands empty).
          state.selected.length > 0
            ? sideButton('+', C().formationSave, f.label, () => live(ctx).dispatch((ww, c) => saveFormation(ww, { index: f.index, keys: [...state.selected] }, c)))
            : f.keys.length > 0
              ? sideButton('✕', C().formationClear, f.label, () => live(ctx).dispatch((ww, c) => saveFormation(ww, { index: f.index, keys: [] }, c)))
              : null,
        ),
      ),
    ),
  );
}

/** Where the trip goes, why it cannot start, and the buttons. */
function goBlock(zone: ZoneCardVm | undefined, ctx: ViewCtx): HTMLElement {
  const { state, world: w, now, roster } = ctx;
  const isRift = state.zoneId === RIFT_CARD;
  const start = zone?.starts.find((s) => s.mapId === state.startMap) ?? zone?.starts[0];
  const reason = isRift ? riftReason(w, roster, state.selected, now, state.prep) : startReason(w, roster, state.zoneId, start?.mapId, state.selected, now, state.prep);
  const sweep = isRift ? null : sweepReason(w, roster, state.zoneId, state.selected, now, state.prep);
  const launch = (fn: 'start' | 'sweep') => {
    const { selected: keys, zoneId, prep } = state;
    const { dispatch, roster: all } = live(ctx);
    state.prep = [];
    if (isRift) return dispatch((ww, c) => startRift(ww, { keys, roster: all, prep }, c));
    dispatch(fn === 'start' ? (ww, c) => startRun(ww, { zoneId, mapId: start?.mapId, keys, roster: all, prep }, c) : (ww, c) => sweepZone(ww, { zoneId, keys, roster: all, prep }, c));
  };
  const off = (why: string | null): Record<string, string> => (why ? { disabled: '', 'aria-disabled': 'true', title: why } : {});
  return el(
    'div',
    { class: 'adv-camp__go' },
    reason
      ? el('p', { class: 'adv-camp__why', text: reason, attrs: { role: 'status' } })
      : el('p', { class: 'adv-camp__where' }, art(ACTION_ART.map, 'adv-camp__btn-art'), el('span', { text: start && zone ? t(C().goTo, { map: start.place, zone: zone.name }) : (zone?.name ?? '') })),
    el(
      'div',
      { class: 'adv-camp__go-row' },
      isRift
        ? null
        : el(
            'button',
            { class: 'adv-camp__sweep', attrs: { type: 'button', ...off(sweep), title: `${sweep ? `${sweep}\n` : ''}${t(C().sweepHint, { pct: pct(AB.sweep.share) })}` }, on: { click: () => sweep === null && launch('sweep') } },
            art(ACTION_ART.sweep, 'adv-camp__btn-art'),
            el('span', { text: C().sweep }),
          ),
      el('button', { class: 'adv-camp__start', text: isRift ? vi.adventure.engage.rift.start : C().start, attrs: { type: 'button', 'data-focus': 'go', ...off(reason) }, on: { click: () => reason === null && launch('start') } }),
    ),
  );
}

export function teamFrame(camp: CampVm, zone: ZoneCardVm | undefined, ctx: ViewCtx): HTMLElement {
  LAST.set(ctx.state, { camp, zone });
  const team = ctx.state.selected.flatMap((k) => camp.fighters.find((f) => f.key === k) ?? []);
  return el(
    'section',
    { class: 'adv-camp__frame is-side', data: { parts: '' }, attrs: { 'aria-label': C().teamTitle } },
    el('header', { class: 'adv-camp__bar' }, el('i', { text: '3' }), el('h2', { text: C().teamTitle }), el('small', { text: `${team.length}/${AB.team.max}` })),
    el('div', { class: 'adv-camp__team', data: { parts: '', keepScroll: 'team' } }, teamGroup(camp, team, zone, ctx), rations(camp, ctx), savedTeams(camp, ctx)),
    goBlock(zone, ctx),
  );
}
