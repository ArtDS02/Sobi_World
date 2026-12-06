// The bubble over the thing in reach (explore-hud-minimal B4): its words are the prompt's, it stands on the anchor, stays in the frame
// and goes the moment nothing is in reach.
import { beforeAll, describe, expect, it } from 'vitest';
import { bubbleSpot, createExploreBubble } from '../../src/areas/adventure/ui/exploreBubble';
import { FakeEl, installFakeDocument } from './exploreHudDom';

beforeAll(installFakeDocument);

const FRAME = { left: 100, top: 50, width: 1600, height: 900 };

describe('bubbleSpot', () => {
  it('centres on the thing and rests 8 px over its top', () => {
    const s = bubbleSpot({ x: 0.5, y: 0.5 }, FRAME, { w: 120, h: 30 });
    expect(s.x + 60).toBeCloseTo(800, 5);
    expect(s.y + 30 + 8).toBeCloseTo(450, 5);
    expect(s.anchorX).toBe(900);
    expect(s.anchorY).toBe(500);
  });

  it('is kept inside the frame at its edges', () => {
    const left = bubbleSpot({ x: 0.01, y: 0.02 }, FRAME, { w: 120, h: 30 });
    expect(left.x).toBeGreaterThanOrEqual(0);
    expect(left.y).toBeGreaterThanOrEqual(0);
    const right = bubbleSpot({ x: 0.995, y: 0.5 }, FRAME, { w: 120, h: 30 });
    expect(right.x + 120).toBeLessThanOrEqual(1600);
  });
});

function setup() {
  const layer = new FakeEl('div');
  const b = createExploreBubble(layer as unknown as HTMLElement, () => FRAME);
  const node = layer.find('adventure-ui__bubble')!;
  return { b, node, on: () => node.classList.contains('is-on') };
}

describe('the bubble', () => {
  it('needs both the words and the thing\'s place', () => {
    const { b, node, on } = setup();
    b.prompt({ key: 'Space', label: 'Mở rương', reason: null });
    expect(on()).toBe(false);
    b.mark({ leader: null, focus: { x: 0.5, y: 0.5 } });
    expect(on()).toBe(true);
    expect(node.find('kbd')).toBeNull(); // el() tags are not classes: the words are checked below
    expect(node.children.map((c) => c.textContent)).toEqual(['Space', 'Mở rương', '', '']);
    expect(node.find('adventure-ui__bubble-tag')!.children).toHaveLength(0); // a thing has no tag
    expect(node.dataset.x).toBe('900.0');
  });

  it('says why when the key would do nothing', () => {
    const { b, node } = setup();
    b.mark({ leader: null, focus: { x: 0.2, y: 0.4 } });
    b.prompt({ key: 'Space', label: 'Rương', reason: 'Đã mở' });
    expect(node.classList.contains('is-off')).toBe(true);
    expect(node.children[2]!.textContent).toBe('Đã mở');
  });

  it('goes at once when nothing is in reach, and when the scene loses the thing', () => {
    const { b, on } = setup();
    b.mark({ leader: null, focus: { x: 0.5, y: 0.5 } });
    b.prompt({ key: 'Space', label: 'Giao chiến', reason: null });
    expect(on()).toBe(true);
    b.prompt(null);
    expect(on()).toBe(false);
    b.prompt({ key: 'Space', label: 'Giao chiến', reason: null });
    expect(on()).toBe(true);
    b.mark({ leader: null, focus: null });
    expect(on()).toBe(false);
  });

  it('carries the tag of a foe in reach (its canvas tag is hidden then), drawn again only when it changes', () => {
    const { b, node } = setup();
    b.prompt({ key: 'Space', label: 'Giao chiến: Rêu Con', reason: null });
    const tag = { kind: 'normal' as const, elements: ['NATURE' as const], count: 1, corruption: 1, ribbon: null, asleep: false };
    b.mark({ leader: null, focus: { x: 0.5, y: 0.5, tag } });
    const box = node.find('adventure-ui__bubble-tag')!;
    expect(box.children.map((c) => c.textContent)).toContain('×1');
    expect(box.find('adventure-ui__corruption')!.textContent).toBe('◆◇◇◇◇');
    const first = box.children[0];
    b.mark({ leader: null, focus: { x: 0.52, y: 0.5, tag: { ...tag } } });
    expect(box.children[0]).toBe(first);
    b.mark({ leader: null, focus: { x: 0.52, y: 0.5, tag: { ...tag, count: 2, asleep: true } } });
    expect(box.children.map((c) => c.textContent)).toEqual(expect.arrayContaining(['×2', 'Đang ngủ']));
    b.mark({ leader: null, focus: { x: 0.52, y: 0.5, tag: null } });
    expect(box.children).toHaveLength(0);
  });

  it('counts the marks it was given', () => {
    const { b } = setup();
    b.mark({ leader: null, focus: null });
    b.mark({ leader: null, focus: null });
    expect(b.marks()).toBe(2);
  });
});
