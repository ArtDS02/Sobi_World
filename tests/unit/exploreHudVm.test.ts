// The exploration HUD's pure parts (explore-hud-minimal): the short number of the wallet in both languages.
import { afterAll, describe, expect, it } from 'vitest';
import { formatCompact } from '../../src/i18n/format';
import { applyLanguage } from '../../src/i18n/language';
import { DODGE_PAD, EVENT_MS, KEYS_MS, STANDING, WALK_FADE_MS, dodgedClusters, firstVisit, leaderBox, offerTimed, teamHp, walkFaded, walkHurt, walkSample } from '../../src/areas/adventure/ui/exploreHudVm';

afterAll(() => applyLanguage('vi'));

describe('formatCompact', () => {
  it('keeps small wallets whole and shortens millions and billions (vi)', () => {
    applyLanguage('vi');
    expect(formatCompact(999_999)).toBe('999.999');
    expect(formatCompact(6_370_000)).toBe('6,37 Tr');
    expect(formatCompact(12_000_000)).toBe('12 Tr');
    expect(formatCompact(2_500_000_000)).toBe('2,5 Tỷ');
  });

  it('follows the language (en)', () => {
    applyLanguage('en');
    expect(formatCompact(6_370_000)).toBe('6.37M');
    expect(formatCompact(2_500_000_000)).toBe('2.5B');
    expect(formatCompact(999)).toBe('999');
  });
});

describe('the timed words (B3)', () => {
  it('offerTimed lights a new key once, keeps a spent one dark and forgets on null', () => {
    const first = offerTimed({ key: null, on: false }, 'lore:a');
    expect(first).toEqual({ next: { key: 'lore:a', on: true }, start: true });
    expect(offerTimed({ key: 'lore:a', on: false }, 'lore:a')).toEqual({ next: { key: 'lore:a', on: false }, start: false });
    expect(offerTimed(first.next, 'npc:b').start).toBe(true);
    expect(offerTimed(first.next, null)).toEqual({ next: { key: null, on: false }, start: false });
  });
  it('firstVisit is true once per map', () => {
    const seen = new Set<string>();
    expect([firstVisit(seen, 'a'), firstVisit(seen, 'a'), firstVisit(seen, 'b')]).toEqual([true, false, true]);
    expect([KEYS_MS, EVENT_MS]).toEqual([8000, 6000]);
  });
});

describe('the fade while the party walks (B5)', () => {
  /** A hand on the move keys, looked at every 30 ms from `from` to `to`. */
  const walk = (from: number, to: number) => {
    let s = STANDING;
    for (let t = from; t <= to; t += 30) s = walkSample(s, true, t);
    return s;
  };
  it('fades after 600 ms of walking on, not before', () => {
    expect(walkFaded(walk(0, 300), 300)).toBe(false);
    expect(walkFaded(walk(0, WALK_FADE_MS - 30), WALK_FADE_MS - 30)).toBe(false);
    expect(walkFaded(walk(0, WALK_FADE_MS), WALK_FADE_MS)).toBe(true);
    expect(walkFaded(walk(0, 1000), 1000)).toBe(true);
  });
  it('lights again the moment the hand leaves the keys, and a new walk starts its 600 ms again', () => {
    const s = walk(0, 1000);
    expect(walkSample(s, false, 1030)).toBe(STANDING);
    expect(walkFaded(walkSample(s, false, 1030), 1030)).toBe(false);
    const again = walkSample(walkSample(s, false, 1030), true, 1060);
    expect(again.since).toBe(1060);
    expect(walkFaded(again, 1500)).toBe(false);
  });
  it('lights again when the party loses health, and the 600 ms start over', () => {
    const s = walk(0, 1000);
    expect(walkHurt(s, 140, 150)).toBe(STANDING);
    expect(walkHurt(s, 150, 150)).toBe(s);
    expect(walkHurt(s, 150, null)).toBe(s);
    expect(teamHp([{ hpPercent: 100 }, { hpPercent: 60 }])).toBe(160);
  });
});

describe('the clusters that step aside for the leader (B5)', () => {
  const frame = { left: 0, top: 0, width: 1600, height: 900 };
  const top = { x: 12, y: 12, w: 300, h: 90 };
  const where = { x: 1320, y: 12, w: 266, h: 190 };
  it('turns the leader frame (shares) into page px', () => {
    expect(leaderBox({ x: 0.5, y: 0.5, w: 0.04, h: 0.1 }, frame)).toEqual({ x: 800, y: 450, w: 64, h: 90 });
  });
  it('steps aside only the cluster the frame is within 16 px of', () => {
    const near = { x: 312 + DODGE_PAD - 1, y: 50, w: 64, h: 100 };
    expect(dodgedClusters(near, { top, where })).toEqual(['top']);
    expect(dodgedClusters({ ...near, x: 312 + DODGE_PAD + 1 }, { top, where })).toEqual([]);
    expect(dodgedClusters({ x: 1300, y: 150, w: 64, h: 100 }, { top, where })).toEqual(['where']);
    expect(dodgedClusters({ x: 700, y: 400, w: 64, h: 100 }, { top, where })).toEqual([]);
  });
  it('does nothing without a leader or a cluster', () => {
    expect(dodgedClusters(null, { top, where })).toEqual([]);
    expect(dodgedClusters({ x: 20, y: 20, w: 64, h: 100 }, { top: null, where: null })).toEqual([]);
  });
});
