import { describe, expect, it } from 'vitest';
import { canStand, stepCharacter, type CharacterState, type Rect } from '../../src/systems/character';
import { AB } from '../../src/areas/adventure/logic/config/content';
import { nearestOpen, obstaclesOf, walkableOf } from '../../src/areas/adventure/logic/map2d/grid';
import type { Pack } from '../../src/areas/adventure/logic/map2d/pack';

const CELL = 10;

const GRIDS: Record<string, string[]> = {
  lShapes: ['011111', '011100', '000100', '111111', '100011'],
  holes: ['000000', '011110', '010010', '011110', '000000'],
  checks: ['101010', '010101', '101010', '001100', '110011'],
  stairs: ['000111', '001111', '011110', '111100', '111000'],
};

/** Paints the rectangles back on an open grid; a cell painted twice shows as '2'. */
function paint(rects: Rect[], cols: number, rows: number): string[] {
  const out = Array.from({ length: rows }, () => new Array<string>(cols).fill('1'));
  for (const r of rects)
    for (let y = r.y / CELL; y < (r.y + r.height) / CELL; y += 1)
      for (let x = r.x / CELL; x < (r.x + r.width) / CELL; x += 1) out[y]![x] = out[y]![x] === '1' ? '0' : '2';
  return out.map((row) => row.join(''));
}

describe('obstaclesOf', () => {
  it.each(Object.entries(GRIDS))('covers exactly the blocked cells (%s)', (_name, rows) => {
    expect(paint(obstaclesOf(rows, CELL), rows[0]!.length, rows.length)).toEqual(rows);
  });

  it('merges equal runs of following rows into one rectangle', () => {
    expect(obstaclesOf(['1001', '1001', '1001'], CELL)).toEqual([{ x: 10, y: 0, width: 20, height: 30 }]);
  });
});

/** A 200 × 60 corridor with a wall across it (x 100..120) that only the open grid lets through. */
function corridor(): Pack {
  const row = (wall: string) => '1'.repeat(10) + wall + '1'.repeat(8);
  return {
    width: 200, height: 60, cell: CELL, walk: Array<string>(6).fill(row('00')), walkOpen: Array<string>(6).fill(row('11')),
    brokenSeal: 1, hiddenArea: [], start: [30, 30], pieces: [], monsters: [], files: {},
  };
}

function walkRight(open: boolean): CharacterState {
  const walk = walkableOf(corridor(), open);
  let state: CharacterState = { x: 30, y: 30, facing: 'right', moving: false };
  for (let i = 0; i < 60; i += 1) {
    state = stepCharacter(state, { x: 1, y: 0 }, 16, AB.explore.speed, walk);
    expect(canStand(state, walk)).toBe(true);
  }
  return state;
}

describe('walkableOf', () => {
  it('uses the feet box of the exploration maps inside the pack bounds', () => {
    const walk = walkableOf(corridor(), false);
    expect(walk.halfW).toBe(AB.explore.feetHalfWidth);
    expect(walk.halfH).toBe(AB.explore.feetHalfHeight);
    expect(walk.bounds).toEqual({ x: 0, y: 0, width: 200, height: 60 });
  });

  it('keeps the walker out of the blocked cells while the seal holds', () => {
    expect(walkRight(false).x + AB.explore.feetHalfWidth).toBeLessThanOrEqual(100);
  });

  it('lets the walker through the sealed cells once open', () => {
    expect(walkRight(true).x - AB.explore.feetHalfWidth).toBeGreaterThan(120);
  });
});

describe('nearestOpen', () => {
  it('keeps a point the walker can stand on', () => {
    expect(nearestOpen(corridor(), 33, 27)).toEqual({ x: 33, y: 27 });
  });

  it('gives the nearest cell centre where the feet fit, on the same side of the wall', () => {
    const walk = walkableOf(corridor(), false);
    // inside the wall, nearer to its left face: the feet (half width 14) only fit from centre 85 leftwards
    const left = nearestOpen(corridor(), 104, 35)!;
    expect(left).toEqual({ x: 85, y: 35 });
    expect(canStand(left, walk)).toBe(true);
    expect(nearestOpen(corridor(), 117, 35)).toEqual({ x: 135, y: 35 });
  });

  it('moves off a walkable cell too narrow for the feet', () => {
    expect(nearestOpen(corridor(), 95, 35)).toEqual({ x: 85, y: 35 });
  });

  it('gives null when there is nowhere to stand', () => {
    expect(nearestOpen({ ...corridor(), walk: Array<string>(6).fill('0'.repeat(20)) }, 30, 30)).toBeNull();
  });
});
