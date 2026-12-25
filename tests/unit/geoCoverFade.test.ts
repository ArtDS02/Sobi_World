// The hidden nook's 3D canopy (docs/agent-loop/forest-3d/design.md §A "Vùng ẩn (E)", §D): its fade follows the LEADER's foot tile
// in the cover grown by one tile, eases over 0.5 s, A to nothing and B to a 15 % veil, and comes back whole; and its roof, laid out
// for the game's camera (pitch 52°, from the south), hides every ground point of the nook but the slot of the way in (over the path's
// branch), shows the path's ground there past the first row in, leaves the leader two rows north of the nook seen, and lines up no
// row of five like lumps (pilot v2: no hedge on a wire). The game's own `coverAt` is untouched.
import { describe, expect, it } from 'vitest';
import { MAPS } from '../../src/areas/adventure/logic/config/content';
import { coverAt } from '../../src/areas/adventure/logic/maps';
import { gridOf } from '../../src/areas/adventure/scene/diorama/field';
import { hash2 } from '../../src/areas/adventure/scene/diorama/noise';
import { BOTTOM, COT, LEADER_H, MOUTH_IN, STRIP, STRIP_AT, UNDER, archColumns, canopyLayout, inSlot, longestRow, mouthOf, type Lump } from '../../src/areas/adventure/scene/diorama/geo/canopyLayout';
import { FADE_S, PAD, SHEER, fadeTarget, floorOf, inPadded, newFade, stepFade } from '../../src/areas/adventure/scene/diorama/geo/coverFade';

const rect = { x: 49, y: 23, w: 10, h: 8 };

describe('geo cover fade', () => {
  it('fades by the leader foot tile in the cover grown by one tile', () => {
    expect(PAD).toBe(1);
    expect(inPadded([rect], 48, 22)).toBe(true);
    expect(inPadded([rect], 59, 31)).toBe(true);
    expect(inPadded([rect], 47, 23)).toBe(false);
    expect(inPadded([rect], 53, 21)).toBe(false);
    expect(fadeTarget([rect], 53.5, 21.9, 'A')).toBe(1);
    expect(fadeTarget([rect], 53.5, 22.1, 'A')).toBe(0);
    expect(fadeTarget([rect], 53.5, 22.1, 'B')).toBe(SHEER);
    expect([floorOf('A'), floorOf('B')]).toEqual([0, 0.15]);
  });

  it('eases over 0.5 s, half way at 0.25 s, then holds', () => {
    expect(FADE_S).toBe(0.5);
    for (const v of ['A', 'B'] as const) {
      const s = newFade();
      const to = floorOf(v);
      stepFade(s, to, 0.25);
      expect(s.value).toBeGreaterThanOrEqual(0.3);
      expect(s.value).toBeLessThanOrEqual(0.7);
      stepFade(s, to, 0.25);
      expect(s.value).toBeCloseTo(to, 6);
      stepFade(s, to, 1);
      expect(s.value).toBeCloseTo(to, 6);
      // Leaving: back to whole in 0.5 s, from wherever it was.
      stepFade(s, 1, 0.5);
      expect(s.value).toBeCloseTo(1, 6);
    }
  });

  it('turns back from the middle of an ease without a jump', () => {
    const s = newFade();
    stepFade(s, 0, 0.2);
    const mid = s.value;
    stepFade(s, 1, 0);
    expect(s.value).toBeCloseTo(mid, 6);
    stepFade(s, 1, 0.5);
    expect(s.value).toBeCloseTo(1, 6);
  });

  it('leaves the game cover rule as it is', () => {
    const map = MAPS.map_forest_edge!;
    const t = map.tile;
    expect(coverAt(map, { x: 53.5 * t, y: 24.5 * t })?.id).toBe('cover_f1_a');
    expect(coverAt(map, { x: 53.5 * t, y: 22.5 * t })).toBeUndefined();
  });
});

describe('geo canopy roof over cover_f1_a, seen from the game camera', () => {
  const map = MAPS.map_forest_edge!;
  const cover = map.covers.find((c) => c.id === 'cover_f1_a')!;
  const g = gridOf(map, new Set(), []);
  const walk = (x: number, y: number) => x >= 0 && y >= 0 && x < g.cols && y < g.rows && !g.blocked[y * g.cols + x];
  const { lumps, trunks } = canopyLayout(cover, walk, (i, j, k) => hash2(cover.x * 97 + i, cover.y * 89 + j, 400 + k));
  const arches = archColumns(cover, walk);
  const mouth = mouthOf(cover, walk)!;
  // A lump as the kit draws it: a sphere dented by at most 8 % (read at 0.9 of its radius), its underside pressed flat.
  const inside = (l: Lump, x: number, y: number, z: number) => y >= l.y - UNDER * l.r && (x - l.x) ** 2 + (y - l.y) ** 2 + (z - l.z) ** 2 < (0.9 * l.r) ** 2;
  /** True when the camera's ray from point (x, y, z) toward the camera meets a lump. */
  const hidden = (x: number, y: number, z: number) => {
    for (let h = y; h < 6; h += 0.04) if (lumps.some((l) => inside(l, x, h, z + (h - y) * COT))) return true;
    return false;
  };

  it('keeps every lump over the party: underside at 2.2 or higher', () => {
    expect(lumps.length).toBeGreaterThan(150);
    for (const l of lumps) expect(l.y - UNDER * l.r).toBeGreaterThanOrEqual(BOTTOM - 1e-9);
  });

  it('has its way in over the branch of the path (x54..55), its posts on the blocked tiles beside it', () => {
    expect([...arches].sort((a, b) => a - b)).toEqual([54, 55]);
    expect(mouth.posts.map((p) => Math.floor(p.x))).toEqual([52, 56]);
    expect(trunks.length).toBe(2);
    for (const t of trunks) expect(walk(Math.floor(t.x), Math.floor(t.z))).toBe(false);
  });

  it('lines up no row of five lumps of one size (no hedge)', () => {
    expect(longestRow(lumps)).toBeLessThan(5);
  });

  it('hides every ground point of the nook but the strip under the way in', () => {
    const open: string[] = [];
    for (let z = cover.y; z <= cover.y + cover.h; z += 0.25)
      for (let x = cover.x + 0.2; x <= cover.x + cover.w - 0.2; x += 0.25) {
        if (inSlot(cover, mouth, x, z)) continue;
        if (!hidden(x, 0, z)) open.push(`${x.toFixed(2)},${z.toFixed(2)}`);
      }
    expect(open).toEqual([]);
  });

  it('shows the path ground of the way in from outside to past the first row in (≥ 0.6 tile, ≥ 1 row of the branch)', () => {
    expect(STRIP).toBeGreaterThanOrEqual(0.6);
    expect(MOUTH_IN).toBeGreaterThanOrEqual(1);
    for (let x = 54.25; x <= 55.75; x += 0.1)
      for (let z = cover.y + STRIP_AT + 0.02; z <= cover.y + STRIP_AT + STRIP - 0.02; z += 0.05) expect(hidden(x, 0, z), `${x.toFixed(2)},${z.toFixed(2)}`).toBe(false);
  });

  it('leaves the leader two rows north of the nook seen (≥ 85 % of its height)', () => {
    for (let x = cover.x - 0.5; x <= cover.x + cover.w + 0.5; x += 0.25) {
      let covered = 0;
      let n = 0;
      for (let h = 0; h <= LEADER_H; h += 0.05, n += 1) if (hidden(x, h, cover.y - 1.5)) covered += 1;
      expect(covered / n, `x ${x}`).toBeLessThanOrEqual(0.15);
    }
  });
});
