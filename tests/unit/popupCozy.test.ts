// The cozy popups (docs/UI_POPUP_STANDARD.md): the parts of their markup the style relies on. Node has no DOM here: a
// tiny fake document stands in for the element builder.
import { afterAll, beforeAll, describe, expect, it, vi as spy } from 'vitest';
import { renderInventoryScreen } from '../../src/areas/farm/ui/screens/inventoryScreen';
import { defaultInventoryView } from '../../src/areas/farm/ui/screens/inventoryVm';
import { renderMenuScreen } from '../../src/areas/farm/ui/screens/menuScreen';
import type { FarmGame } from '../../src/areas/farm/logic/types';

class FakeEl {
  children: (FakeEl | string)[] = [];
  className = '';
  textContent = '';
  dataset: Record<string, string> = {};
  attrs: Record<string, string> = {};
  constructor(public tag: string) {}
  setAttribute(k: string, v: string) { this.attrs[k] = v; }
  addEventListener() {}
  append(...kids: (FakeEl | string)[]) { this.children.push(...kids); }
  get classes() { return this.className.split(' '); }
  /** Every element under this one (and itself) that has the class. */
  all(cls: string): FakeEl[] {
    const own = this.classes.includes(cls) ? [this as FakeEl] : [];
    return [...own, ...this.children.flatMap((c) => (typeof c === 'string' ? [] : c.all(cls)))];
  }
  buttons(): FakeEl[] {
    const own = this.tag === 'button' ? [this as FakeEl] : [];
    return [...own, ...this.children.flatMap((c) => (typeof c === 'string' ? [] : c.buttons()))];
  }
}
const fake = (node: unknown) => node as FakeEl;
const isSecondary = (b: FakeEl) => b.classes.includes('c-button--ghost');

beforeAll(() => spy.stubGlobal('document', { createElement: (tag: string) => new FakeEl(tag) }));
afterAll(() => spy.unstubAllGlobals());

const save = { inventory: { FOOD_BASIC: 20, MEDICINE_COMMON: 2, item_manure: 5, item_carrot: 12, item_pearl: 3, item_pig_egg_wild: 1 }, nursery: [] } as unknown as FarmGame;
const handlers = { fillTrough: () => {}, sellItem: () => {}, hatch: () => {}, raise: () => {}, view: () => {} };

describe('group 07: the bag', () => {
  const screen = () => fake(renderInventoryScreen(save, handlers, defaultInventoryView()));

  it('a card has at most one main button: the first action; the rest are secondary', () => {
    const cards = screen().all('inventory__card');
    expect(cards.length).toBeGreaterThanOrEqual(5);
    for (const card of cards) {
      const buttons = card.buttons();
      expect(buttons.filter((b) => !isSecondary(b))).toHaveLength(Math.min(1, buttons.length));
      if (buttons[0]) expect(isSecondary(buttons[0])).toBe(false);
    }
    expect(cards.some((c) => c.buttons().length > 1)).toBe(true);
  });

  it('the head is two rows: the Area tabs, then the category chips beside the search and the sort', () => {
    const head = screen().all('inventory__head')[0]!;
    const rows = head.children.map((c) => fake(c).className);
    expect(rows).toEqual(['inventory__areas', 'inventory__bar']);
    const bar = fake(head.children[1]);
    expect(bar.children.map((c) => fake(c).className)).toEqual(['inventory__cats', 'inventory__tools']);
  });
});

describe('group 14: the menu', () => {
  it('keeps its twelve entries', () => {
    expect(fake(renderMenuScreen(() => {})).all('menu-screen__item')).toHaveLength(12);
  });
});
