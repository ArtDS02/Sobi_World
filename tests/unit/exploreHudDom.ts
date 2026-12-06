// A small fake DOM for the exploration HUD's tests (the unit tests run in Node, which has no document): enough of an element for `el()`
// (ui/dom.ts), classList, attributes and a walk down the tree.
export class FakeEl {
  children: FakeEl[] = [];
  className = '';
  textContent = '';
  dataset: Record<string, string> = {};
  attrs: Record<string, string> = {};
  parent: FakeEl | null = null;
  inert = false;
  style: Record<string, string> = {};
  offsetWidth = 0;
  offsetHeight = 0;
  constructor(public tag: string) {}
  get ownerDocument() {
    return (globalThis as unknown as { document: unknown }).document;
  }
  /** Only `[inert]` (the loading screen's cover): itself or an ancestor that is inert. */
  closest(sel: string): FakeEl | null {
    if (sel !== '[inert]') return null;
    if (this.inert) return this;
    return this.parent ? this.parent.closest(sel) : null;
  }
  /** Covers / uncovers the element (the loading screen) and tells the observers, like the attribute change would. */
  setInert(v: boolean) {
    this.inert = v;
    for (const o of FakeObserver.live) o.fn([]);
  }
  setAttribute(k: string, v: string) {
    this.attrs[k] = v;
  }
  getAttribute(k: string): string | null {
    return this.attrs[k] ?? null;
  }
  listeners: Record<string, ((e: unknown) => void)[]> = {};
  addEventListener(type: string, fn: (e: unknown) => void) {
    (this.listeners[type] ??= []).push(fn);
  }
  /** Runs the handlers of `type` (a click). */
  fire(type: string, e: unknown = {}) {
    for (const fn of this.listeners[type] ?? []) fn(e);
  }
  /** Every descendant (or itself) with this attribute value. */
  all(attr: string, value: string): FakeEl[] {
    return [...(this.attrs[attr] === value ? [this] : []), ...this.children.flatMap((c) => c.all(attr, value))];
  }
  append(...kids: (FakeEl | string)[]) {
    for (const k of kids) {
      if (typeof k === 'string') continue;
      k.parent = this;
      this.children.push(k);
    }
  }
  replaceChildren(...kids: (FakeEl | string)[]) {
    for (const c of this.children) c.parent = null;
    this.children = [];
    this.append(...kids);
  }
  remove() {
    if (this.parent) this.parent.children = this.parent.children.filter((c) => c !== this);
    this.parent = null;
  }
  get classList() {
    const list = () => this.className.split(' ').filter(Boolean);
    const put = (names: string[]) => void (this.className = [...new Set(names)].join(' '));
    return {
      add: (...c: string[]) => put([...list(), ...c]),
      remove: (c: string) => put(list().filter((x) => x !== c)),
      contains: (c: string) => list().includes(c),
      toggle: (c: string, on: boolean) => put(on ? [...list(), c] : list().filter((x) => x !== c)),
    };
  }
  /** The first descendant (or itself) with this class. */
  find(cls: string): FakeEl | null {
    if (this.classList.contains(cls)) return this;
    for (const c of this.children) {
      const hit = c.find(cls);
      if (hit) return hit;
    }
    return null;
  }
}

/** A MutationObserver that the fake elements call on `setInert`. */
class FakeObserver {
  static live = new Set<FakeObserver>();
  constructor(public fn: (records: unknown[]) => void) {}
  observe() {
    FakeObserver.live.add(this);
  }
  disconnect() {
    FakeObserver.live.delete(this);
  }
}

/** Installs the fake `document` that `el()` builds with. */
export function installFakeDocument() {
  (globalThis as unknown as { document: unknown }).document = { createElement: (tag: string) => new FakeEl(tag), documentElement: new FakeEl('html') };
  (globalThis as unknown as { MutationObserver: unknown }).MutationObserver = FakeObserver;
}
