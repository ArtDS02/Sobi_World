// A small fake DOM for the exploration HUD's tests (the unit tests run in Node, which has no document): enough of an element for `el()`
// (ui/dom.ts), classList, attributes and a walk down the tree.
export class FakeEl {
  children: FakeEl[] = [];
  className = '';
  textContent = '';
  dataset: Record<string, string> = {};
  attrs: Record<string, string> = {};
  parent: FakeEl | null = null;
  constructor(public tag: string) {}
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

/** Installs the fake `document` that `el()` builds with. */
export function installFakeDocument() {
  (globalThis as unknown as { document: unknown }).document = { createElement: (tag: string) => new FakeEl(tag) };
}
