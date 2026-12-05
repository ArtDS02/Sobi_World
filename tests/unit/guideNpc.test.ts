// The guide NPC's shapes (explore-hud-minimal B3): the full button everywhere, a round compact face on the Adventure's exploration screen.
import { beforeAll, describe, expect, it } from 'vitest';
import { npcOf } from '../../src/core/config/goals';
import { npcButton } from '../../src/ui/goals/guideLayer';
import { FakeEl, installFakeDocument } from './exploreHudDom';

beforeAll(installFakeDocument);
const npc = npcOf('sobi_adventure')!;
const node = (e: HTMLElement | null) => e as unknown as FakeEl;

describe('npcButton', () => {
  it('full: the face and the name span, no compact class', () => {
    const b = node(npcButton(npc, false, false, () => {}));
    expect(b.className).toBe('npc-button');
    expect(b.find('npc-button__name')?.textContent).toBe(npc.nameVi);
  });
  it('compact: round class, the name only in title, no name span', () => {
    const b = node(npcButton(npc, 'compact', false, () => {}));
    expect(b.classList.contains('is-compact')).toBe(true);
    expect(b.getAttribute('title')).toBe(npc.nameVi);
    expect(b.find('npc-button__name')).toBeNull();
    expect(b.find('npc-button__news')).toBeNull();
  });
  it('compact with a task waiting: the "!" dot and an aria-label that says so', () => {
    const b = node(npcButton(npc, 'compact', true, () => {}));
    expect(b.find('npc-button__news')?.textContent).toBe('!');
    expect(b.getAttribute('aria-label')).toContain('có điều mới');
  });
  it('hidden: nothing', () => {
    expect(npcButton(npc, 'hidden', true, () => {})).toBeNull();
  });
});
