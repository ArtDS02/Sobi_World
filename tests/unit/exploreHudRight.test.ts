// The exploration HUD's top right corner (explore-hud-minimal B2): the quick-win switch, the Menu's list, how it closes, the small map.
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { menuList, whereCluster, type WhereActions, type WhereView } from '../../src/areas/adventure/ui/exploreHudRight';
import { createHudMenu } from '../../src/areas/adventure/ui/exploreHudMenu';
import { closesMenu, hudMenuTarget, hudSections } from '../../src/areas/adventure/ui/exploreHudVm';
import { FakeEl, installFakeDocument } from './exploreHudDom';

beforeAll(installFakeDocument);
const node = (e: HTMLElement) => e as unknown as FakeEl;
const view = (over: Partial<WhereView> = {}): WhereView => ({ placeName: 'Rừng', exploredPct: 12, explored: 'Rừng · 12%', blessings: [], mini: null, quick: true, quickHint: 'hint', menuOpen: false, mapKey: 'M', menuKey: (id) => (id === 'items' ? 'I' : id === 'settings' ? 'Esc' : null), ...over });
const actions = (): WhereActions => ({ openMap: vi.fn(), toggleQuick: vi.fn(), backToCamp: vi.fn(), toggleMenu: vi.fn(), pick: vi.fn() });

describe('the quick-win switch', () => {
  it('says pressed, glows gold and carries the ON badge while it is on; none of that when off', () => {
    const on = node(whereCluster(view({ quick: true }), actions())).all('aria-pressed', 'true')[0]!;
    expect(on.classList.contains('is-on')).toBe(true);
    expect(on.find('adventure-explore__badge')?.textContent).toBe('BẬT');
    const off = node(whereCluster(view({ quick: false }), actions())).all('aria-pressed', 'false')[0]!;
    expect(off.classList.contains('is-on')).toBe(false);
    expect(off.find('adventure-explore__badge')).toBeNull();
  });
  it('toggles on a click', () => {
    const a = actions();
    node(whereCluster(view(), a)).all('aria-pressed', 'true')[0]!.fire('click');
    expect(a.toggleQuick).toHaveBeenCalledTimes(1);
  });
});

describe('the Menu button and its list', () => {
  it('announces a menu and its open state; the list is there only while open', () => {
    const closed = node(whereCluster(view(), actions()));
    const btn = closed.all('aria-haspopup', 'menu')[0]!;
    expect(btn.getAttribute('aria-expanded')).toBe('false');
    expect(closed.find('adventure-explore__menu')).toBeNull();
    const open = node(whereCluster(view({ menuOpen: true }), actions()));
    expect(open.all('aria-haspopup', 'menu')[0]!.getAttribute('aria-expanded')).toBe('true');
    expect(open.find('adventure-explore__menu')?.getAttribute('role')).toBe('menu');
  });
  it('lists the bag (I), the way to the plaza and the settings (Esc), each calling pick', () => {
    const pick = vi.fn();
    const list = node(menuList(pick, (id) => (id === 'items' ? 'I' : id === 'settings' ? 'Esc' : null)));
    const rows = list.all('role', 'menuitem');
    expect(rows.map((r) => r.children.slice(1).map((c) => c.textContent).join('|'))).toEqual(['Vật phẩm|I', 'Ra Sảnh', 'Cài đặt / Lưu|Esc']);
    rows.forEach((r) => r.fire('click'));
    expect(pick.mock.calls.map((c) => c[0])).toEqual(['items', 'plaza', 'settings']);
  });
  it('names the keys the player has bound, not the defaults', () => {
    const list = node(menuList(vi.fn(), (id) => (id === 'items' ? 'B' : id === 'settings' ? 'P' : null)));
    expect(list.all('role', 'menuitem').map((r) => r.children.slice(1).map((c) => c.textContent).join('|'))).toEqual(['Vật phẩm|B', 'Ra Sảnh', 'Cài đặt / Lưu|P']);
  });
  it('sends each entry to its panel, and the plaza entry out', () => {
    expect([hudMenuTarget('items'), hudMenuTarget('settings'), hudMenuTarget('plaza')]).toEqual([{ panel: 'inventory' }, { panel: 'menu' }, 'leave']);
  });
  it('closes on Esc and on a press outside, not on a press inside or another key', () => {
    expect(closesMenu({ type: 'key', code: 'Escape' })).toBe(true);
    expect(closesMenu({ type: 'key', code: 'KeyM' })).toBe(false);
    expect(closesMenu({ type: 'press', inside: false })).toBe(true);
    expect(closesMenu({ type: 'press', inside: true })).toBe(false);
  });
});

describe('the Menu controller', () => {
  const setup = () => {
    const listeners: Record<string, (e: unknown) => void> = {};
    const doc = {
      addEventListener: (k: string, f: (e: unknown) => void) => void (listeners[k] = f),
      removeEventListener: (k: string) => void delete listeners[k],
    } as unknown as Document;
    const d = { doc, state: { hudMenu: false }, rerender: vi.fn(), leave: vi.fn(), openPanel: vi.fn() };
    return { menu: createHudMenu(d), d, listeners };
  };
  it('in a fight, Esc drops the target being chosen (or the open skill list) before the game menu may open', () => {
    const { menu, d, listeners } = setup();
    Object.assign(d.state, { aim: { action: {} }, menu: null });
    menu.sync();
    const stop = vi.fn();
    listeners.keydown!({ code: 'Escape', stopPropagation: stop });
    expect(d.state).toMatchObject({ aim: null, menu: null });
    expect(stop).toHaveBeenCalledOnce();
    menu.sync();
    expect(Object.keys(listeners)).toEqual([]);
  });
  it('listens only while open; Esc closes it and stops the press there', () => {
    const { menu, d, listeners } = setup();
    menu.sync();
    expect(Object.keys(listeners)).toEqual([]);
    menu.toggle();
    menu.sync();
    expect(d.state.hudMenu).toBe(true);
    const stop = vi.fn();
    listeners.keydown!({ code: 'Escape', stopPropagation: stop });
    expect(d.state.hudMenu).toBe(false);
    expect(stop).toHaveBeenCalled();
    menu.sync();
    expect(Object.keys(listeners)).toEqual([]);
  });
  it('a press outside closes it', () => {
    const { menu, d, listeners } = setup();
    menu.toggle();
    menu.sync();
    listeners.pointerdown!({ target: { closest: () => ({}) } }); // on the list or its button
    expect(d.state.hudMenu).toBe(true);
    listeners.pointerdown!({ target: { closest: () => null } });
    expect(d.state.hudMenu).toBe(false);
  });
  it('picking an entry closes it and opens the panel or leaves', () => {
    const { menu, d } = setup();
    menu.toggle();
    menu.pick('items');
    expect(d.state.hudMenu).toBe(false);
    expect(d.openPanel).toHaveBeenCalledWith('inventory');
    menu.pick('settings');
    expect(d.openPanel).toHaveBeenLastCalledWith('menu');
    menu.pick('plaza');
    expect(d.leave).toHaveBeenCalledTimes(1);
  });
});

describe('the corner', () => {
  it('has the map button only when there is a map, and the exploration screen has no nav', () => {
    const a = actions();
    const mini = new FakeEl('div') as unknown as HTMLElement;
    expect(node(whereCluster(view({ mini }), a)).find('adventure-explore__mini')).not.toBeNull();
    expect(node(whereCluster(view(), a)).find('adventure-explore__mini')).toBeNull();
    node(whereCluster(view({ mini }), a)).find('adventure-explore__mini')!.fire('click');
    expect(a.openMap).toHaveBeenCalledTimes(1);
    expect(hudSections(true, false).nav).toBe(false);
  });
  it('is sized for a corner in the style: 40 px buttons, a map at most 200 x 140', () => {
    const scss = readFileSync('src/styles/features/_adventure.scss', 'utf8');
    expect(scss).toMatch(/\.adventure-explore__btn \{[^}]*width: 40px;[^}]*height: 40px/s);
    expect(scss).toContain('width: min(200px, calc(140px * var(--ar, 1.4)))');
  });
});
