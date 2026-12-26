// The exploration HUD's party cluster (explore-hud-minimal B1): the health ring's colour and label, the level ring, which pieces of the shared
// Area HUD show on which screen, and that the style gives the glass its token and the fallen their grey.
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { levelRing, memberDot } from '../../src/areas/adventure/ui/exploreHud';
import { hpTone, hudSections } from '../../src/areas/adventure/ui/exploreHudVm';
import type { MemberBarVm } from '../../src/areas/adventure/ui/exploreVm';
import { FakeEl, installFakeDocument } from './exploreHudDom';

const pig = (over: Partial<MemberBarVm> = {}): MemberBarVm => ({ key: 'a', name: 'Bé Heo', art: 'pig_none', hpText: '80/100', hpPercent: 80, mpPercent: 40, ragePercent: 10, down: false, ...over });
const node = (e: HTMLElement) => e as unknown as FakeEl;

beforeAll(installFakeDocument);

describe('the health ring', () => {
  it('is green above half, orange from a quarter to a half, red below', () => {
    expect([100, 51, 50, 25, 24, 1].map(hpTone)).toEqual(['high', 'high', 'mid', 'mid', 'low', 'low']);
    for (const [pct, cls] of [[80, 'is-hp-high'], [40, 'is-hp-mid'], [10, 'is-hp-low']] as const) expect(node(memberDot(pig({ hpPercent: pct }), false)).classList.contains(cls)).toBe(true);
  });

  it('says "name: health/max" to the mouse and the screen reader', () => {
    const dot = node(memberDot(pig({ name: 'Bé Heo', hpText: '40/100', hpPercent: 40 }), false));
    expect(dot.getAttribute('aria-label')).toBe('Bé Heo: 40/100');
    expect(dot.getAttribute('title')).toBe('Bé Heo: 40/100');
  });

  it('greys a fallen pig and marks only the leader', () => {
    const down = node(memberDot(pig({ hpPercent: 0, hpText: '0/100', down: true }), true));
    expect(down.classList.contains('is-down')).toBe(true);
    expect(down.classList.contains('is-leader')).toBe(true);
    expect(down.find('adventure-explore__lead')?.textContent).toBe('▲');
    const mate = node(memberDot(pig(), false));
    expect(mate.classList.contains('is-down')).toBe(false);
    expect(mate.find('adventure-explore__lead')).toBeNull();
  });

  it('shows mana and rage as two slim bars, no name and no figures', () => {
    const dot = node(memberDot(pig({ mpPercent: 40, ragePercent: 10 }), false));
    expect(dot.find('is-mp')?.children[0]?.getAttribute('style')).toBe('width: 40%');
    expect(dot.find('is-rage')?.children[0]?.getAttribute('style')).toBe('width: 10%');
    expect(dot.textContent).toBe('');
  });
});

describe('the level ring', () => {
  it('is a progressbar whose value is the share of experience to the next level', () => {
    const ring = node(levelRing({ levelNumber: 7, level: 'Cấp 7', xp: '120 / 300', xpProgress: 40 }));
    expect(ring.getAttribute('role')).toBe('progressbar');
    expect(ring.getAttribute('aria-valuenow')).toBe('40');
    expect(ring.getAttribute('style')).toBe('--p: 40');
    expect(ring.children[0]?.textContent).toBe('7');
  });
});

describe('the shared Area HUD on the exploration screen', () => {
  it('has no wallet pill and no nav while the map shows, and keeps them in the camp, the fight and the Rift', () => {
    expect(hudSections(true, false)).toEqual({ pills: false, nav: false });
    expect(hudSections(false, false)).toEqual({ pills: true, nav: true });
    expect(hudSections(false, true)).toEqual({ pills: false, nav: false });
  });
});

describe('the style', () => {
  const scss = readFileSync('src/styles/features/_adventure.scss', 'utf8');
  it('gives the exploration glass its tokens and greys a fallen pig', () => {
    expect(scss).toContain('--xhud-glass: rgba(28, 22, 36, 0.58)');
    expect(scss).toContain('--xhud-glass-strong: rgba(28, 22, 36, 0.78)');
    expect(scss).toContain('--xhud-rim: rgba(255, 236, 200, 0.22)');
    expect(scss).toMatch(/\.is-down\s*\{[^}]*filter: grayscale\(1\)/);
  });
  it('keeps every new rule inside the exploration screen', () => {
    const block = scss.slice(scss.indexOf('explore-hud-minimal'));
    expect(block).toContain('.adventure-ui.is-exploring');
  });
});
