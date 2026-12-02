import { describe, expect, it } from 'vitest';
import { coverHits, CoverStack, fadeStep, hiddenBodies, LEADER_TALL, SEE_THROUGH, stackedAlpha } from '../../src/areas/adventure/logic/map2d/layers';
import { cycleNumber, FALL_MAX, FALL_SHEETS, fallShare, FOAM, foamAt, foamShare, sheetAt } from '../../src/areas/adventure/logic/map2d/waterFall';
import { LOOP_MS, SPEED_MAX } from '../../src/areas/adventure/logic/map2d/waterMotion';

describe('a fall', () => {
  it('is nothing at the stream pace (and one 8-bit step off it): the approved stream keeps its look', () => {
    for (const pace of [0.4, 1, 1 + (2 * SPEED_MAX) / 255]) {
      expect(fallShare(pace)).toBe(0);
      expect(foamShare(pace)).toBe(0);
    }
    expect(fallShare(SPEED_MAX)).toBe(1);
  });

  it('foams only at its foot, where its pace eases into the stream', () => {
    expect(foamShare(SPEED_MAX)).toBe(0);
    expect(foamShare(1.55)).toBeGreaterThan(0.9);
  });

  it('closes the loop: whole cycles, the same picture one loop later, no jump over the wrap', () => {
    for (const s of [...FALL_SHEETS, FOAM]) expect(Number.isInteger(s.cycles)).toBe(true);
    expect(cycleNumber(LOOP_MS - 1, 8, 0.4)).toBe(cycleNumber(0, 8, 0.4));
    let jump = 0;
    for (let x = 0; x < 120; x += 7) {
      expect(sheetAt(x, 50, 0, 1, 1234 + LOOP_MS)).toBeCloseTo(sheetAt(x, 50, 0, 1, 1234), 6);
      expect(foamAt(x, 50, 0, 1, 1234 + LOOP_MS)).toBeCloseTo(foamAt(x, 50, 0, 1, 1234), 6);
      jump = Math.max(jump, Math.abs(sheetAt(x, 50, 0, 1, LOOP_MS - 1) - sheetAt(x, 50, 0, 1, LOOP_MS + 1)), Math.abs(foamAt(x, 50, 0, 1, LOOP_MS - 1) - foamAt(x, 50, 0, 1, LOOP_MS + 1)));
    }
    expect(jump).toBeLessThan(0.06);
  });

  it('shows threads with gaps between them, never a flat sheet, and not the same ones a second later', () => {
    const row = (t: number) => Array.from({ length: 300 }, (_, i) => sheetAt(i % 150, Math.floor(i / 150) * 90, 0, 1, t));
    const lit = row(500).filter((v) => v > 0.3 * FALL_MAX).length / 300;
    expect(lit).toBeGreaterThan(0.15);
    expect(lit).toBeLessThan(0.75);
    const [a, b] = [row(500), row(1500)];
    expect(a.reduce((n, v, i) => n + Math.abs(v - b[i]!), 0) / 300).toBeGreaterThan(0.05);
  });
});

describe('pieces lying over one another', () => {
  it('together hide as much as one see-through piece', () => {
    expect(stackedAlpha(1)).toBe(SEE_THROUGH);
    for (const n of [2, 3, 4]) expect(1 - (1 - stackedAlpha(n)) ** n).toBeCloseTo(SEE_THROUGH, 9);
    expect(fadeStep(stackedAlpha(3), true, 16, 3)).toBeCloseTo(stackedAlpha(3), 9);
  });

  it('the stack of a member is what the last frame counted over it', () => {
    const stack = new CoverStack();
    stack.next();
    expect([stack.add(0b1), stack.add(0b101), stack.add(0b100), stack.add(0b101), stack.add(0)]).toEqual([1, 1, 1, 1, 1]);
    stack.next();
    expect([stack.add(0b1), stack.add(0b100), stack.add(0b10), stack.add(0)]).toEqual([3, 3, 1, 1]);
    stack.next();
    expect(stack.add(0b1)).toBe(1);
  });

  it('asks no pixel of a picture the body is not on, and finds the same members as sampling every piece would', () => {
    let asked = 0;
    const count = () => ((asked += 1), 255);
    const at = (x: number, y: number) => ({ x, y, tall: LEADER_TALL });
    const piece = { x: 200, y: 400, ax: 60, ay: 120, w: 120, h: 120, layer: 2 };
    expect(hiddenBodies(piece, [at(600, 380), at(200, 100)], count, false)).toBe(0);
    expect(asked).toBe(0);
    // Every place round the piece: the mask's answer is the plain count of the twelve points (coverHits).
    for (let y = 250; y < 400; y += 7)
      for (let x = 100; x < 300; x += 7) expect(hiddenBodies(piece, [at(x, y)], () => 255, false) !== 0).toBe(coverHits(piece, { x, y }, () => 255));
  });

  it('a piece names the members it hides, one bit each', () => {
    const trunk = { x: 200, y: 400, ax: 20, ay: 300, w: 40, h: 300, layer: 2 };
    const at = (x: number, y: number) => ({ x, y, tall: LEADER_TALL });
    expect(hiddenBodies(trunk, [at(200, 450), at(200, 380), at(330, 380), at(202, 390)], () => 255, false)).toBe(0b1010);
  });
});
