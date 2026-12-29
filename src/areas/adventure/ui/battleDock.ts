// The party on the left and the commands on the right share one strip under the field.
import { t } from '../../../i18n/format';
import { vi } from '../../../i18n/vi';
import { el } from '../../../ui/dom';
import type { ActionTab, BattleActionVm, BattleVm, UnitVm } from './battleVm';
import { statusRow } from './battlePlate';
import { type ViewCtx, bar, elementIcon, iconOf, skillIcon } from './viewKit';
import { ACTION_ART } from './vmKit';
import { choose } from './battleCommand';
import { portrait } from './battleField';


function meter(label: string, percent: number, kind: string, value: string, attrs: Record<string, string> = {}, shown = value): HTMLElement {
  return el(
    'span',
    { class: `adventure-ui__team-meter is-${kind.split(' ')[0]}`, attrs },
    el('b', { class: 'adventure-ui__stat-label', text: label }),
    el('small', { text: shown }),
    bar(percent, kind, `${label} ${value}`),
  );
}

export function party(vm: BattleVm): HTMLElement {
  return el(
    'div',
    { class: 'adventure-ui__party' },
    ...vm.units
      .filter((u) => u.side === 'ally')
      .map((u) =>
        el(
          'div',
          { class: `adventure-ui__teamrow${u.active ? ' is-active' : ''}${u.down ? ' is-down' : ''}` },
          el(
            'div',
            { class: 'adventure-ui__teamrow-side' },
            el(
              'span',
              { class: 'adventure-ui__teamrow-face' },
              portrait(u, 'adventure-ui__teamrow-art'),
              u.level !== null ? el('small', { text: String(u.level), attrs: { title: t(vi.adventure.battle.level, { level: u.level }) } }) : null,
            ),
            statusRow(u.statuses, 4, 'adventure-ui__teamrow-statuses'),
          ),
          el(
            'div',
            { class: 'adventure-ui__teamrow-text' },
            el('b', {}, el('span', { text: u.name, attrs: { title: u.name } }), ...u.elements.map((e) => elementIcon(e))),
            meter('HP', u.hpPercent, 'hp', u.hpText, { 'data-battle-hp': u.id }, u.down ? vi.adventure.explore.down : u.hpText),
            meter('MP', u.mpPercent, 'mp', u.mpText),
            meter(vi.adventure.battle.dock.rage, u.ragePercent, `rage${u.rageFull ? ' is-full' : ''}`, `${u.ragePercent}%`),
            u.expPercent !== null ? el('i', { class: 'adventure-ui__teamrow-exp', attrs: { style: `width:${u.expPercent}%` } }) : null,
          ),
        ),
      ),
  );
}

/** A skill (or item) card: its icon, name, cost and what it does; greyed with the reason when it cannot be used. */
function actionCard(a: BattleActionVm, vm: BattleVm, ctx: ViewCtx): HTMLElement {
  const off = a.reason !== null;
  return el(
    'button',
    {
      class: `adventure-ui__card is-${a.kind}${off ? ' is-off' : ''}`,
      attrs: {
        type: 'button',
        ...(off ? { disabled: '', 'aria-disabled': 'true' } : {}),
        title: off ? (a.reason ?? '') : a.detail,
      },
      on: { click: () => !off && choose(a, vm, ctx) },
    },
    a.kind === 'item'
      ? iconOf(a.art, a.label, 'adv-icon--skill')
      : skillIcon(a.id, a.element, a.label),
    el('b', { text: a.label }),
    a.mp > 0
      ? el('small', { class: 'adventure-ui__card-mp', text: `${a.mp} MP` })
      : a.kind === 'ultimate'
        ? el('small', {
            class: 'adventure-ui__card-mp is-rage',
            text: vi.adventure.battle.ultimate,
          })
        : null,
    el('small', { class: 'adventure-ui__card-desc', text: off ? (a.reason ?? '') : a.detail }),
  );
}

const TAB_ART: Readonly<Record<Exclude<ActionTab, 'basic'>, string>> = {
  main: ACTION_ART.ultimate,
  sub: ACTION_ART.skill,
  item: 'ui_item_potion_healing',
};

/** All six controls keep their slots through targeting and the opponents' turns. */
export function commands(vm: BattleVm, ctx: ViewCtx, actor: UnitVm | undefined, resolving: boolean): HTMLElement {
  const { state } = ctx;
  const battle = vi.adventure.battle;
  const aim = resolving ? null : state.aim;
  const ready = actor?.side === 'ally' && !resolving && !aim;
  const hint = aim ? t(battle.aimHint, { skill: aim.action.label })
    : resolving ? battle.dock.resolving
    : actor?.side === 'ally' ? t(battle.yourTurn, { name: actor.name })
    : battle.waitingFoes;
  const basic = (kind: 'attack' | 'guard' | 'flee') => {
    const action = vm.actions.find((a) => a.kind === kind);
    return el(
      'button',
      {
        class: `adventure-ui__command is-${kind}`,
        attrs: { type: 'button', title: action?.reason ?? action?.detail ?? battle[kind], 'aria-label': battle[kind], ...(!ready || !action || action.reason ? { disabled: '' } : {}) },
        on: { click: () => { if (ready && action) choose(action, vm, ctx); } },
      },
      iconOf(ACTION_ART[kind], ''),
      el('span', { text: battle.dock[kind] }),
    );
  };
  const listOf = (tab: ActionTab) => vm.actions.filter((a) => a.tab === tab);
  const open = ready && state.menu && state.menu !== 'basic' ? state.menu : null;
  const tabButton = (tab: Exclude<ActionTab, 'basic'>) => {
    const list = listOf(tab);
    const on = open === tab;
    return el(
      'button',
      {
        class: `adventure-ui__command is-${tab}${on ? ' is-on' : ''}${ready && list.some((a) => a.kind === 'ultimate' && a.reason === null) ? ' is-ult' : ''}`,
        attrs: { type: 'button', title: battle.tabs[tab], 'aria-label': battle.tabs[tab], 'aria-expanded': String(on), ...(!ready ? { disabled: '' } : {}) },
        on: { click: () => ((state.menu = on ? null : tab), ctx.rerender()) },
      },
      iconOf(TAB_ART[tab], ''),
      el('span', { text: tab === 'item' ? battle.items : battle.dock[tab] }),
    );
  };
  const panelList = open ? listOf(open) : [];
  return el(
    'div',
    { class: `adventure-ui__cmd${aim ? ' is-aiming' : ''}` },
    el(
      'div',
      { class: 'adventure-ui__cmd-head' },
      el('b', { text: hint, attrs: { title: hint } }),
      aim ? el('button', {
        class: 'adventure-ui__aim-cancel',
        text: battle.cancel,
        attrs: { type: 'button' },
        on: { click: () => ((state.aim = null), ctx.rerender()) },
      }) : null,
    ),
    el(
      'div',
      { class: 'adventure-ui__commands' },
      basic('attack'), tabButton('main'), tabButton('sub'),
      tabButton('item'), basic('guard'), basic('flee'),
    ),
    open
      ? el(
          'div',
          { class: `adventure-ui__panel is-${open}`, attrs: { 'aria-label': battle.tabs[open] } },
          el(
            'div',
            { class: 'adventure-ui__panel-head' },
            el('b', { text: vi.adventure.battle.tabs[open] }),
            el('button', {
              class: 'adventure-ui__panel-close',
              attrs: {
                type: 'button',
                'aria-label': vi.adventure.battle.close,
                title: vi.adventure.battle.close,
              },
              on: { click: () => ((state.menu = null), ctx.rerender()) },
            }),
          ),
          panelList.length > 0
            ? el(
                'div',
                { class: 'adventure-ui__cards', attrs: { 'data-keep-scroll': `cards-${open}` } },
                ...panelList.map((a) => actionCard(a, vm, ctx)),
              )
            : el('small', {
                class: 'adventure-ui__note',
                text: vi.adventure.battle.tabEmpty[open],
              }),
        )
      : null,
  );
}
