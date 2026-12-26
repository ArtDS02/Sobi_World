// The world's goals screens (spec V2 §9): the Order Board of the plaza, and the daily goals / weekly tasks / login reward /
// achievements. DOM only; every number and every reason comes from goalsVm.ts.
import type { WorldAction } from '../../core/goals/api';
import { t } from '../../i18n/format';
import { vi } from '../../i18n/vi';
import { group } from '../components/group';
import { art } from '../components/icon';
import { payChips, type Pay } from '../components/rewards';
import { el } from '../dom';
import type { AchievementVm, ActionVm, BoardVm, DailyGoalsVm, LoginVm, OrderCardVm } from './goalsVm';

/** What the screens do: run a world action. */
export type Act = (run: WorldAction) => void;

export const actionButton = (vm: Pick<ActionVm, 'label' | 'reason'>, onClick: () => void, variant = '', picture?: string) =>
  el(
    'span',
    { class: 'c-action' },
    el(
      'button',
      {
        class: `c-button ${variant}`.trim(),
        attrs: { type: 'button', ...(vm.reason !== null ? { disabled: '', 'aria-disabled': 'true' } : {}) },
        on: { click: () => vm.reason === null && onClick() },
      },
      picture ? art(picture, 'c-icon') : null,
      vm.label,
    ),
    vm.reason !== null ? el('span', { class: 'c-action__reason', text: vm.reason }) : null,
  );

const bar = (percent: number) =>
  el(
    'span',
    { class: 'c-bar goal__bar', attrs: { role: 'progressbar', 'aria-valuenow': String(percent) } },
    el('span', { class: 'c-bar__fill', attrs: { style: `width: ${Math.min(100, percent)}%` } }),
  );

// ---- Order Board --------------------------------------------------------------------------------------------------

const orderCard = (c: OrderCardVm, act: Act): HTMLElement =>
  el(
    'li',
    { class: `orders__card orders__card--board${c.deliver.reason === null ? ' is-ready' : ''}`, data: { order: c.id } },
    el(
      'ul',
      { class: 'orders__lines' },
      ...c.lines.map((l) =>
        el(
          'li',
          { class: `orders__line${l.enough ? ' is-enough' : ''}` },
          art(l.artId, 'orders__item', l.name),
          el('span', { class: 'orders__line-name', text: l.name }),
          el('span', { class: 'orders__line-have', text: `${l.have}/${l.qty} ${l.enough ? '✓' : '!'}` }),
        ),
      ),
    ),
    el('div', { class: 'orders__reward' }, payChips(c.pay, c.reward), c.bonus ? el('span', { class: 'c-pay__chip', attrs: { title: c.bonus } }, c.bonusArt ? art(c.bonusArt, 'c-pay__art') : null, el('b', { text: c.bonus })) : null),
    el(
      'div',
      { class: 'orders__foot' },
      actionButton(c.deliver, () => act(c.deliver.run)),
      actionButton(c.reroll, () => act(c.reroll.run), 'c-button--ghost', 'ui_icon_adv_auto'),
    ),
  );

/** The Order Board: one card per order with what it asks for, what it pays and the two buttons. */
export function renderBoard(vm: BoardVm, act: Act): HTMLElement {
  return el(
    'section',
    { class: 'orders__board' },
    el('p', { class: 'c-lead', text: vm.hint }),
    el(
      'ul',
      { class: 'orders__list' },
      ...vm.cards.map((c) => orderCard(c, act)),
      ...vm.empty.map((text) => el('li', { class: 'orders__card orders__card--empty' }, art('ui_icon_order', 'orders__empty-pin'), el('p', { class: 'orders__req', text }))),
    ),
  );
}

// ---- Goals and achievements ----------------------------------------------------------------------------------------

interface GoalRow {
  name: string;
  /** Progress; null = nothing to measure (the bonus). */
  percent: number | null;
  progress: string;
  reward: string;
  pay: Pay;
  state: 'ready' | 'claimed' | 'working';
  /** The button of a reward that waits. */
  claim: ActionVm;
}

/** One goal: its name, the bar with its numbers, what it pays, and the button once it can be taken. */
function goalRow(g: GoalRow, act: Act, data: Record<string, string>, cls = ''): HTMLElement {
  return el(
    'li',
    { class: `goal is-${g.state}${cls}`, data },
    el('p', { class: 'goal__name', text: g.name }),
    g.percent === null ? null : el('div', { class: 'goal__progress' }, bar(g.percent), el('span', { class: 'goal__count', text: g.progress })),
    el('div', { class: 'goal__pay' }, payChips(g.pay, g.reward)),
    el(
      'div',
      { class: 'goal__end' },
      g.state === 'ready' ? actionButton(g.claim, () => act(g.claim.run), 'c-button--go') : el('span', { class: 'goal__state', text: g.state === 'claimed' ? `✓ ${vi.goals.daily.claimed}` : '' }),
    ),
  );
}

/** The daily or the weekly goals, and the bonus once every goal is claimed. */
function goalSection(vm: DailyGoalsVm, copy: { title: string; hint: string; empty: string; picture: string }, act: Act, kind: 'daily' | 'weekly'): HTMLElement {
  const { bonus } = vm;
  const done = vm.goals.filter((g) => g.status !== 'working').length;
  return group(
    copy.title,
    { cls: 'goals', data: { goals: kind }, picture: copy.picture, aside: vm.goals.length > 0 ? `${done}/${vm.goals.length}` : null },
    el('p', { class: 'goals__hint', text: vm.goals.length === 0 ? copy.empty : copy.hint }),
    vm.goals.length === 0
      ? null
      : el(
          'ul',
          { class: 'goals__list' },
          ...vm.goals.map((g) => goalRow({ ...g, name: g.text, state: g.status }, act, { goal: g.text })),
          goalRow(
            { name: bonus.title, percent: null, progress: '', reward: bonus.reward, pay: bonus.pay, claim: bonus.claim, state: bonus.claimed ? 'claimed' : bonus.claim.reason === null ? 'ready' : 'working' },
            act,
            { goal: `${kind}-bonus` },
            ' goal--bonus',
          ),
        ),
  );
}

function loginSection(login: LoginVm, act: Act): HTMLElement {
  return group(
    vi.daily.title,
    { cls: 'login', picture: 'ui_aqua_treasure', aside: login.streak },
    el(
      'ol',
      { class: 'login__days' },
      ...login.days.map((d) =>
        el('li', { class: `login__day is-${d.state}` }, el('b', { text: d.label }), payChips(d.pay, d.reward), d.state === 'done' ? el('span', { class: 'login__tick', text: '✓', attrs: { 'aria-hidden': 'true' } }) : null),
      ),
    ),
    login.claim
      ? el('button', { class: 'c-button c-button--go login__claim', text: vi.daily.claim, attrs: { type: 'button' }, on: { click: () => act(login.claim!) } })
      : el('p', { class: 'goals__hint', text: vi.daily.claimed }),
    el('p', { class: 'goals__hint', text: vi.daily.hint }),
  );
}

/** Waiting ones first and in full; what is done is kept short at the end. */
function achievementSection(vm: { summary: string; items: AchievementVm[] }, act: Act): HTMLElement {
  const parts = [
    ['claimable', vi.achievements.waiting],
    ['locked', vi.achievements.working],
    ['claimed', vi.achievements.finished],
  ] as const;
  return group(
    vi.achievements.title,
    { cls: 'goals', picture: 'ui_icon_star', aside: vm.summary },
    ...parts.flatMap(([status, title]) => {
      const list = vm.items.filter((a) => a.status === status);
      if (list.length === 0) return [];
      const state = status === 'claimable' ? 'ready' : status === 'claimed' ? 'claimed' : 'working';
      return [
        el('h4', { class: 'goals__part', text: t(title, { count: list.length }) }),
        el('ul', { class: 'goals__list goals__list--two' }, ...list.map((a) => goalRow({ ...a, percent: status === 'claimed' ? null : a.percent, state }, act, { achievement: a.id }))),
      ];
    }),
  );
}

/** The gift of the day across the top, today's and this week's goals side by side, then every achievement. */
export function renderGoals(daily: DailyGoalsVm, weekly: DailyGoalsVm, login: LoginVm, achievements: { summary: string; items: AchievementVm[] }, act: Act): HTMLElement {
  const g = vi.goals;
  return el(
    'section',
    { class: 'achievements', data: { screen: 'achievements' } },
    loginSection(login, act),
    el(
      'div',
      { class: 'achievements__pair' },
      goalSection(daily, { title: g.daily.title, hint: g.daily.hint, empty: g.daily.empty, picture: 'ui_icon_weather_sunny' }, act, 'daily'),
      goalSection(weekly, { title: g.weekly.title, hint: g.weekly.hint, empty: g.weekly.empty, picture: 'ui_icon_order' }, act, 'weekly'),
    ),
    achievementSection(achievements, act),
  );
}
