// The fold-away dock (ui-update-01): closed by default, the open state only in the closure, a repeated draw never replays the
// slide, and the style has no transitions (a capture hook steps keyframe animations). Node has no DOM here: a small fake stands in.
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it, vi as spy } from 'vitest';
import { createDockToggle } from '../../src/ui/components/dockToggle';
import { gardenDockAlert } from '../../src/areas/garden/ui/gardenDockAlert';
import { DOCK_OPEN_ART } from '../../src/core/config/assetIds';
import { vi } from '../../src/i18n/vi';

class FakeEl {
  children: FakeEl[] = [];
  className = '';
  textContent = '';
  title = '';
  dataset: Record<string, string> = {};
  attrs: Record<string, string> = {};
  offsetWidth = 0;
  listeners: Record<string, () => void> = {};
  constructor(public tag: string) {}
  setAttribute(k: string, v: string) { this.attrs[k] = v; }
  removeAttribute(k: string) { delete this.attrs[k]; }
  hasAttribute(k: string) { return k in this.attrs; }
  addEventListener(type: string, fn: () => void) { this.listeners[type] = fn; }
  append(...kids: (FakeEl | string)[]) { for (const k of kids) if (typeof k !== 'string') this.children.push(k); }
  replaceChildren(...kids: FakeEl[]) { this.children = [...kids]; }
  get firstElementChild(): FakeEl | null { return this.children[0] ?? null; }
  get classList() {
    const list = () => this.className.split(' ').filter(Boolean);
    const put = (names: string[]) => void (this.className = [...new Set(names)].join(' '));
    return {
      add: (...c: string[]) => put([...list(), ...c]),
      remove: (c: string) => put(list().filter((x) => x !== c)),
      toggle: (c: string, on: boolean) => put(on ? [...list(), c] : list().filter((x) => x !== c)),
      contains: (c: string) => list().includes(c),
    };
  }
  focus() { markFocus(this); }
  get outerHTML(): string {
    return `<${this.tag} class="${this.className}" ${JSON.stringify(this.attrs)}>${this.textContent}${this.children.map((c) => c.outerHTML).join('')}</${this.tag}>`;
  }
  find(cls: string): FakeEl | null {
    if (this.classList.contains(cls)) return this;
    for (const c of this.children) {
      const f = c.find(cls);
      if (f) return f;
    }
    return null;
  }
}
let focused: FakeEl | null = null;
const markFocus = (e: FakeEl) => void (focused = e);

beforeAll(() => spy.stubGlobal('document', { createElement: (tag: string) => new FakeEl(tag) }));
afterAll(() => spy.unstubAllGlobals());

function setup() {
  const host = new FakeEl('div');
  const toggle = createDockToggle(host as unknown as HTMLElement);
  const dock = () => {
    const d = new FakeEl('div');
    d.className = 'a-dock';
    return d as unknown as HTMLElement;
  };
  const vm = { art: DOCK_OPEN_ART.garden, label: vi.dock.open, alert: false };
  toggle.render(dock(), vm);
  const root = host.find('a-docktgl')!;
  return { host, toggle, dock, vm, root };
}

describe('dock toggle', () => {
  it('starts closed: the panel is inert and hidden from screen readers, the button says collapsed', () => {
    const { toggle, root } = setup();
    expect(toggle.isOpen()).toBe(false);
    expect(root.find('a-docktgl__panel')!.hasAttribute('inert')).toBe(true);
    expect(root.find('a-docktgl__panel')!.attrs['aria-hidden']).toBe('true');
    expect(root.find('a-docktgl__open')!.attrs['aria-expanded']).toBe('false');
    expect(root.find('a-docktgl__open')!.attrs['aria-label']).toBe('Mở thanh chức năng');
    expect(root.find('a-docktgl__close')!.attrs['aria-label']).toBe('Thu thanh chức năng');
    expect(root.classList.contains('is-fresh')).toBe(false);
  });

  it('toggle flips aria-expanded and inert, moves the focus, and marks the one slide as fresh', () => {
    const { toggle, root } = setup();
    toggle.toggle();
    expect(toggle.isOpen()).toBe(true);
    expect(root.find('a-docktgl__open')!.attrs['aria-expanded']).toBe('true');
    expect(root.find('a-docktgl__panel')!.hasAttribute('inert')).toBe(false);
    expect(root.classList.contains('is-open')).toBe(true);
    expect(root.classList.contains('is-fresh')).toBe(true);
    expect(focused).toBe(root.find('a-docktgl__close'));
    toggle.toggle();
    expect(toggle.isOpen()).toBe(false);
    expect(root.find('a-docktgl__panel')!.hasAttribute('inert')).toBe(true);
    expect(focused).toBe(root.find('a-docktgl__open'));
  });

  it('drawing again never adds is-fresh; a quiet reset (leaving the Area) closes without a slide', () => {
    const { toggle, root, dock, vm } = setup();
    toggle.render(dock(), vm);
    toggle.render(dock(), { ...vm, alert: true });
    expect(root.classList.contains('is-fresh')).toBe(false);
    toggle.set(true);
    toggle.set(false, true);
    expect(toggle.isOpen()).toBe(false);
    expect(root.classList.contains('is-fresh')).toBe(false);
  });

  it('draws the red dot and the badge only when asked, and opens by itself once on forceOpen', () => {
    const { toggle, root, dock, vm } = setup();
    expect(root.find('a-docktgl__dot')).toBeNull();
    toggle.render(dock(), { ...vm, alert: true, badge: '3/12' });
    expect(root.find('a-docktgl__dot')).not.toBeNull();
    expect(root.find('a-docktgl__badge')!.textContent).toBe('3/12');
    toggle.render(dock(), { ...vm, forceOpen: true });
    expect(toggle.isOpen()).toBe(true);
    toggle.set(false);
    toggle.render(dock(), { ...vm, forceOpen: true });
    expect(toggle.isOpen()).toBe(false); // once only: the player can close it
  });

  it('keeps its state in the closure: no localStorage, no store, no save', () => {
    const src = readFileSync('src/ui/components/dockToggle.ts', 'utf8');
    expect(src).not.toMatch(/localStorage|sessionStorage|gameStore|SaveStorage/);
  });

  it('the style slides with keyframes, never a transition, and has a reduced-motion rule', () => {
    const css = readFileSync('src/styles/features/_docktoggle.scss', 'utf8');
    expect(css).not.toMatch(/transition\s*:/);
    expect(css).toContain('@keyframes docktgl-dock-in');
    expect(css).toMatch(/\.is-reduced-motion[^{]*\{[^}]*animation: none/);
    expect(css).not.toContain('prefers-reduced-motion');
  });

  it('the four Areas have four different stand-in pictures', () => {
    expect(new Set(Object.values(DOCK_OPEN_ART)).size).toBe(4);
  });
});

describe('gardenDockAlert', () => {
  const on = { label: '', reason: null };
  const off = { label: '', reason: 'x' };
  it('is on when harvest, water or sow works', () => {
    expect(gardenDockAlert({ harvest: on, water: off, plantAll: off })).toBe(true);
    expect(gardenDockAlert({ harvest: off, water: on, plantAll: off })).toBe(true);
    expect(gardenDockAlert({ harvest: off, water: off, plantAll: on })).toBe(true);
  });
  it('is off when all three are off', () => {
    expect(gardenDockAlert({ harvest: off, water: off, plantAll: off })).toBe(false);
  });
  it('ignores expanding and fertilising: they are not work waiting', () => {
    const bulk = { harvest: off, water: off, plantAll: off, fertilizeAll: on, expand: on };
    expect(gardenDockAlert(bulk)).toBe(false);
  });
});
