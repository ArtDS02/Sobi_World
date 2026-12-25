// The name bubble shared by the Garden and the Cloud (ui-update-01 U3): hovered building -> bubble over its top, away on leaving.
import { describe, expect, it } from 'vitest';
import { NAME_TIP, NameTip } from '../../src/ui/world/nameTip';

function fakeScene() {
  const calls: string[] = [];
  const made: Record<string, { x: number; y: number; text?: string }> = {};
  const obj = (name: string) => {
    const o: Record<string, unknown> = { visible: false, x: 0, y: 0, width: 100, height: 30 };
    const chain = new Proxy(o, {
      get(t, k: string) {
        if (k in t) return t[k];
        if (k === 'setVisible') return (v: boolean) => ((t.visible = v), chain);
        if (k === 'setPosition') return (x: number, y: number) => ((t.x = x), (t.y = y), chain);
        if (k === 'setText') return (s: string) => ((t.text = s), chain);
        return (...a: unknown[]) => (calls.push(`${name}.${k}(${a.join(',')})`), chain);
      },
      set: (t, k: string, v) => ((t[k] = v), true),
    });
    made[name] = o as never;
    return chain as never;
  };
  const scene = { add: { graphics: () => obj('box'), text: () => obj('text') } };
  return { scene: scene as never, calls, made };
}

describe('NameTip', () => {
  it('is hidden at first, shows the name over (x, top) and hides again', () => {
    const { scene } = fakeScene();
    const tip = new NameTip(scene, 5000);
    expect(tip.shown).toBe(false);
    tip.show('Suối mây', 286, 300);
    expect(tip.shown).toBe(true);
    tip.hide();
    expect(tip.shown).toBe(false);
  });

  it('sits above the top by the gap, half its text and its padding', () => {
    const { scene, calls, made } = fakeScene();
    new NameTip(scene, 5000).show('Vạc nấu', 222, 400);
    const t = NAME_TIP;
    expect(calls.some((c) => c.startsWith('box.fillRoundedRect'))).toBe(true);
    expect(made.text).toMatchObject({ x: 222, y: 400 - t.gap - t.fontPx / 2 - t.padY, text: 'Vạc nấu' });
  });
});
