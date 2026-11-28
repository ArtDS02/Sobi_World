import { describe, expect, it } from 'vitest';
import { DEPTH, FADE_MS, FOLLOWER_TALL, LEADER_TALL, SEE_THROUGH, coverHits, depthOf, fadeStep, hidesParty, inPolygon, partyBodies, revealStep } from '../../src/areas/adventure/logic/map2d/layers';

describe('depthOf', () => {
  const ys = [0, 720, 1440];
  const band = (layer: number) => ys.map((y) => depthOf({ layer, y }));

  it('stacks layer 1 < 2 < 3 < 4 < motes < light < vignette, under the classic labels', () => {
    const bands = [band(1), band(2), band(3), band(4), [DEPTH.motes], [DEPTH.light], [DEPTH.vignette]];
    bands.slice(1).forEach((upper, i) => expect(Math.min(...upper)).toBeGreaterThan(Math.max(...bands[i]!)));
    expect(Math.max(...bands.flat())).toBeLessThan(99_998);
  });

  it('sorts layer 2 by the foot, then by the placing order', () => {
    expect(depthOf({ layer: 2, y: 300 })).toBe(300);
    expect(depthOf({ layer: 2, y: 301 })).toBeGreaterThan(depthOf({ layer: 2, y: 300, order: 5 }));
    expect(depthOf({ layer: 2, y: 300, order: 2 })).toBeGreaterThan(depthOf({ layer: 2, y: 300, order: 1 }));
  });
});

describe('revealStep', () => {
  it('goes from 0 to 1 in exactly 500 ms and back, never past the ends', () => {
    expect(revealStep(0, true, 250)).toBeCloseTo(0.5);
    expect(revealStep(0, true, 499)).toBeLessThan(1);
    expect(revealStep(0, true, 500)).toBe(1);
    expect(revealStep(1, true, 100)).toBe(1);
    expect(revealStep(1, false, 250)).toBeCloseTo(0.5);
    expect(revealStep(0, false, 100)).toBe(0);
  });
});

describe('fadeStep', () => {
  const settle = (from: number, covering: boolean) => Array.from({ length: 200 }).reduce<number>((a) => fadeStep(a, covering, 16), from);

  it('eases to 0.42 while covering and back to solid after', () => {
    expect(SEE_THROUGH).toBe(0.42);
    expect(settle(1, true)).toBeCloseTo(0.42, 4);
    expect(settle(0.42, false)).toBeCloseTo(1, 4);
  });

  it('covers 1 - 1/e of the way in one time constant', () => {
    expect(fadeStep(1, true, FADE_MS)).toBeCloseTo(1 - 0.58 * (1 - 1 / Math.E));
    expect(fadeStep(1, true, 0)).toBe(1);
  });
});

describe('inPolygon', () => {
  // a U: two arms with a notch between them from the top
  const u: [number, number][] = [[0, 0], [30, 0], [30, 60], [60, 60], [60, 0], [90, 0], [90, 90], [0, 90]];

  it('tells inside from outside, the notch of a concave shape included', () => {
    expect(inPolygon(15, 30, u)).toBe(true);
    expect(inPolygon(75, 30, u)).toBe(true);
    expect(inPolygon(45, 75, u)).toBe(true);
    expect(inPolygon(45, 30, u)).toBe(false);
    expect(inPolygon(-5, 30, u)).toBe(false);
    expect(inPolygon(95, 30, u)).toBe(false);
    expect(inPolygon(45, 95, u)).toBe(false);
  });

  it('is never inside an empty polygon', () => {
    expect(inPolygon(0, 0, [])).toBe(false);
  });
});

describe('coverHits', () => {
  // a 200 × 200 piece whose top-left lands on (0, 0); the leader stands at (100, 150), 98 px tall
  const piece = { x: 100, y: 180, ax: 100, ay: 180, w: 200, h: 200 };
  const leader = { x: 100, y: 150 };

  /** The picture pixels asked for. */
  function sampled() {
    const asked: [number, number][] = [];
    coverHits(piece, leader, (x, y) => (asked.push([x, y]), 0));
    return asked;
  }

  /** A picture solid on the first `n` sample points only. */
  const solidOn = (n: number, alpha = 255) => {
    const solid = new Set(sampled().slice(0, n).map(String));
    return (x: number, y: number) => (solid.has(String([x, y])) ? alpha : 0);
  };

  it('samples twelve points of the leader body, above the feet', () => {
    const asked = sampled();
    expect(new Set(asked.map(String)).size).toBe(12);
    expect([...new Set(asked.map(([x]) => x))]).toEqual([86, 100, 114]);
    expect(asked.every(([, y]) => y < leader.y && y >= leader.y - 98)).toBe(true);
  });

  it('counts as cover from three solid points on', () => {
    expect(coverHits(piece, leader, solidOn(2))).toBe(false);
    expect(coverHits(piece, leader, solidOn(3))).toBe(true);
  });

  it('ignores faint or unreadable pixels', () => {
    expect(coverHits(piece, leader, () => 90)).toBe(false);
    expect(coverHits(piece, leader, () => 91)).toBe(true);
    expect(coverHits(piece, leader, () => null)).toBe(false);
  });

  it('only reads inside the picture, in its own pixels', () => {
    const small = { x: 114, y: 150, ax: 4, ay: 100, w: 8, h: 100 };
    const asked: [number, number][] = [];
    expect(coverHits(small, leader, (x, y) => (asked.push([x, y]), 255))).toBe(true);
    expect(asked).toHaveLength(4);
    expect(asked.every(([x, y]) => x === 4 && y >= 0 && y < 100)).toBe(true);
    expect(coverHits(piece, { x: 900, y: 900 }, () => 255)).toBe(false);
  });
});

describe('hidesParty', () => {
  // a trunk 40 px wide, 300 px tall, foot at y = 400, its picture solid everywhere
  const trunk = { x: 200, y: 400, ax: 20, ay: 300, w: 40, h: 300, layer: 2 };
  const solid = () => 255;
  const leaderInFront = { x: 200, y: 450 };
  const pigBehind = { x: 200, y: 380 };
  const pigAside = { x: 330, y: 380 };

  it('fades for a follower behind it even while the leader stands in front', () => {
    expect(hidesParty(trunk, partyBodies(leaderInFront, [pigAside, pigBehind]), solid, false)).toBe(true);
    expect(hidesParty(trunk, partyBodies(leaderInFront, [pigAside]), solid, false)).toBe(false);
  });

  it('stays solid when the whole party stands in front of it, wherever its picture is', () => {
    expect(hidesParty(trunk, partyBodies(leaderInFront, [{ x: 200, y: 420 }, { x: 205, y: 401 }]), solid, false)).toBe(false);
  });

  it('a layer-3 piece hangs over everyone; ground and over-all layers never fade', () => {
    const party = partyBodies(leaderInFront, [pigBehind]);
    expect(hidesParty({ ...trunk, layer: 3 }, partyBodies(leaderInFront, []), solid, false)).toBe(true);
    expect(hidesParty({ ...trunk, layer: 1 }, party, solid, false)).toBe(false);
    expect(hidesParty({ ...trunk, layer: 4 }, party, solid, false)).toBe(false);
  });

  it('samples a follower on its own smaller body', () => {
    const asked: [number, number][] = [];
    hidesParty(trunk, [{ ...pigBehind, tall: FOLLOWER_TALL }], (x, y) => (asked.push([x, y]), 0), false);
    const top = pigBehind.y - FOLLOWER_TALL - (trunk.y - trunk.ay);
    expect(asked).toHaveLength(12);
    expect(asked.every(([, y]) => y >= top && y < pigBehind.y - (trunk.y - trunk.ay))).toBe(true);
    expect(FOLLOWER_TALL).toBeLessThan(LEADER_TALL);
  });

  it('holds a faded piece while one point of a hidden body is still on it (no flicker along the rim)', () => {
    // the picture is solid on one sampled point of the leader only: the rim of the trunk
    const body = [{ x: 200, y: 380, tall: LEADER_TALL }];
    const asked: string[] = [];
    hidesParty(trunk, body, (x, y) => (asked.push(String([x, y])), 0), false);
    const rimOnly = (x: number, y: number) => (String([x, y]) === asked[0] ? 255 : 0);
    expect(hidesParty(trunk, body, rimOnly, false)).toBe(false);
    expect(hidesParty(trunk, body, rimOnly, true)).toBe(true);
    expect(hidesParty(trunk, body, () => 0, true)).toBe(false);
    expect(hidesParty(trunk, [{ x: 200, y: 450, tall: LEADER_TALL }], solid, true)).toBe(false);
  });
});
