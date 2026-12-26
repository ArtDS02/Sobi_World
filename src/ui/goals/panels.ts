// The popups of the world's goals (spec V2 §9): orders (the plaza's board and the farm's pig orders in tabs),
// goals and achievements, the Codex. The shell hands in what it owns (the farm's orders screen, the tab state).
import type { AssetRegistry } from '../../core/assets/registry';
import type { CodexKind } from '../../core/collection/codex';
import type { Goals, WorldAction } from '../../core/goals/api';
import type { WorldSave } from '../../core/save/world';
import { vi } from '../../i18n/vi';
import { art } from '../components/icon';
import { el } from '../dom';
import { localDay } from '../localDay';
import { codexVm } from './codexVm';
import { achievementsVm, boardVm, dailyGoalsVm, loginVm } from './goalsVm';
import { weeklyGoalsVm } from './weeklyVm';
import { renderCodex } from './codexScreen';
import { renderBoard, renderGoals } from './goalsScreens';

export type OrdersTab = 'board' | 'farm';

export interface WorldPanelDeps {
  world: WorldSave;
  goals: Goals;
  codexKinds: readonly CodexKind[];
  assets: AssetRegistry | null;
  now: number;
  act: (run: WorldAction) => void;
}

/** The orders popup: the world's board first, the farm's own orders on the other tab. */
export function renderOrdersPanel(d: WorldPanelDeps, tab: OrdersTab, setTab: (tab: OrdersTab) => void, farmOrders: HTMLElement): HTMLElement {
  const button = (id: OrdersTab, label: string, picture: string) =>
    el(
      'button',
      { class: tab === id ? 'is-active' : '', data: { focus: `orders-${id}` }, attrs: { type: 'button', 'aria-pressed': String(tab === id) }, on: { click: () => setTab(id) } },
      art(picture, 'c-icon'),
      label,
    );
  return el(
    'div',
    { class: 'orders-panel', data: { screen: 'orders' } },
    el('div', { class: 'c-tabs orders__tabs' }, button('board', vi.board.tabBoard, 'ui_hud_hub'), button('farm', vi.board.tabFarm, 'ui_area_farm')),
    tab === 'board' ? renderBoard(boardVm(d.world, d.goals, d.now), d.act) : farmOrders,
  );
}

export const renderGoalsPanel = (d: WorldPanelDeps): HTMLElement =>
  renderGoals(dailyGoalsVm(d.world, d.goals, d.now), weeklyGoalsVm(d.world, d.goals, d.now), loginVm(d.world, d.goals, localDay(d.now)), achievementsVm(d.world, d.goals), d.act);

export const renderCodexPanel = (d: WorldPanelDeps, open: string | null, setOpen: (kind: string) => void): HTMLElement =>
  renderCodex(codexVm(d.world, d.goals, d.codexKinds, d.assets), d.act, open, setOpen);
