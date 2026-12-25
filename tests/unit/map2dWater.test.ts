import { describe, expect, it } from 'vitest';
import { FRAME_PICTURES, packFiles, parsePack } from '../../src/areas/adventure/logic/map2d/pack';
import { flowAt, flowTint, tintFlow, waterCells, waterProblem, type PackWater } from '../../src/areas/adventure/logic/map2d/water';
import { cycle, GLINT_MAX, hash, LOOP_MS, loopPhase, noise, paceOf, RIPPLES, rippleAt, SLIDE, slideAt, SPEED_MAX, waterAt } from '../../src/areas/adventure/logic/map2d/waterMotion';

/** A 2 x 2 cell stream picture (cell 10) whose flow turns from east (left corners) to south (right corners). */
const stream = (): PackWater => ({
  file: 'agua', x: 100, y: 50, w: 20, h: 15, cell: 10, cols: 2, rows: 2,
  flow: [1, 0, 0.7, 0.7, 0, 1, 1, 0, 0.7, 0.7, 0, 1, 1, 0, 0.7, 0.7, 0, 1],
  cells: [0, 1, 3],
});

describe('the loop', () => {
  it('each cycle weighs 1 over its two copies, a copy that has just restarted is invisible, and the loop repeats', () => {
    for (const t of [0, 123, 2000, 3999, 4000, 7999]) {
      const c = cycle(loopPhase(t), 3, 0.37);
      expect(c.wa + (1 - c.wa)).toBe(1);
      expect(cycle(loopPhase(t + LOOP_MS), 3, 0.37).wa).toBeCloseTo(c.wa, 9);
    }
    expect(cycle(0, 4, 0).wa).toBe(0);
    expect(cycle(0.125, 4, 0).wa).toBeCloseTo(1, 10);
  });

  it('every layer closes the loop: a whole number of cycles', () => {
    for (const l of RIPPLES) expect(Number.isInteger(l.cycles)).toBe(true);
  });
});

describe('noise', () => {
  it('is a pure hash of the coordinates in [0, 1), and smooth between whole points', () => {
    expect(hash(12, -7)).toBe(hash(12, -7));
    const values = Array.from({ length: 400 }, (_, i) => hash(i % 20, Math.floor(i / 20)));
    expect(Math.min(...values)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...values)).toBeLessThan(1);
    expect(new Set(values.map((v) => v.toFixed(3))).size).toBeGreaterThan(300);
    expect(noise(3, 4)).toBeCloseTo(hash(3, 4), 12);
    expect(Math.abs(noise(3.001, 4) - noise(3, 4))).toBeLessThan(0.01);
  });
});

describe('waterAt', () => {
  it('looks the same one loop later, and has no jump across the wrap', () => {
    const [x, y] = [37.3, 81.9];
    const a = waterAt(x, y, 0.6, 0.8, 1234);
    const b = waterAt(x, y, 0.6, 0.8, 1234 + LOOP_MS);
    expect(b.glint).toBeCloseTo(a.glint, 6);
    expect(b.shade).toBeCloseTo(a.shade, 6);
    const before = waterAt(x, y, 0.6, 0.8, LOOP_MS - 1);
    const after = waterAt(x, y, 0.6, 0.8, LOOP_MS + 1);
    expect(Math.abs(before.glint - after.glint)).toBeLessThan(0.01);
    const sa = slideAt(x, y, 0.6, 0.8, LOOP_MS - 1);
    const sb = slideAt(x, y, 0.6, 0.8, LOOP_MS + 1);
    expect(Math.abs(sa.wa - sb.wa)).toBeLessThan(0.01);
  });

  it('glints are sparse: at most GLINT_MAX, and most of the water has none', () => {
    let lit = 0;
    let n = 0;
    for (let y = 0; y < 300; y += 3)
      for (let x = 0; x < 300; x += 3) {
        const s = waterAt(x, y, 0.6, 0.8, 2100);
        expect(s.glint).toBeGreaterThanOrEqual(0);
        expect(s.glint).toBeLessThanOrEqual(GLINT_MAX + 1e-9);
        expect(Math.abs(s.shade)).toBeLessThanOrEqual(RIPPLES.reduce((n, l) => n + l.shade, 0) + 1e-9);
        n += 1;
        if (s.glint > 0.15 * GLINT_MAX) lit += 1; // a glint the eye picks out
      }
    expect(lit / n).toBeGreaterThan(0.01);
    expect(lit / n).toBeLessThan(0.2);
  });

  it('a ripple layer runs down the flow: the best shift of a row between two moments points down the flow', () => {
    const layer = RIPPLES[0]!;
    // A row where the layer's cycle shift is about the same, read across a short gap inside one cycle.
    const row = (t: number, fx: number) => Array.from({ length: 160 }, (_, i) => rippleAt(i, 40, fx, 0, t, layer));
    const best = (from: { va: number }[], to: { va: number }[]) => {
      let at = 0;
      let low = Infinity;
      for (let s = -20; s <= 20; s += 1) {
        let sad = 0;
        for (let i = 30; i < 130; i += 1) sad += Math.abs(to[i]!.va - from[i - s]!.va);
        if (sad < low) [low, at] = [sad, s];
      }
      return at;
    };
    const dt = 120;
    const t0 = 1000;
    const expected = (layer.travelPx * layer.cycles * dt) / LOOP_MS;
    expect(best(row(t0, 1), row(t0 + dt, 1))).toBeGreaterThan(0);
    expect(best(row(t0, -1), row(t0 + dt, -1))).toBeLessThan(0);
    expect(Math.abs(best(row(t0, 1), row(t0 + dt, 1)) - expected)).toBeLessThanOrEqual(2);
  });

  it('the painting slides down the flow, a few px at most', () => {
    // The copy is read further upstream as time goes (except where its cycle restarts), so what shows moves downstream.
    let down = 0;
    for (let t = 0; t < LOOP_MS; t += 100) {
      const [a, b] = [slideAt(50, 50, 1, 0, t), slideAt(50, 50, 1, 0, t + 100)];
      expect(Math.abs(a.a.x - 50)).toBeLessThanOrEqual(SLIDE.travelPx / 2 + 1e-9);
      if (b.a.x < a.a.x) down += 1;
    }
    expect(down).toBeGreaterThanOrEqual(80 - SLIDE.cycles - 2);
    const a = slideAt(50, 50, 1, 0, 1000);
    expect(a.a.y).toBe(50);
  });

  it('is a pure function of its inputs', () => {
    expect(waterAt(5, 6, 0, 1, 99)).toEqual(waterAt(5, 6, 0, 1, 99));
    expect(slideAt(10, 20, 0, 1, 99)).toEqual(slideAt(10, 20, 0, 1, 99));
  });
});

describe('pace', () => {
  it('a vector carries its pace by its length: the stream (1) is 1 / SPEED_MAX long, a fall longer, none is the stream', () => {
    expect(paceOf(0, 1 / SPEED_MAX)).toBeCloseTo(1, 9);
    expect(paceOf(0, 0.9)).toBeCloseTo(0.9 * SPEED_MAX, 9);
    expect(paceOf(0, 0)).toBe(1);
    expect(Math.abs(paceOf(0.6, 0.8) - SPEED_MAX)).toBeLessThan(1e-9);
  });

  it('the painting slides pace times as far, and a ripple layer runs pace times as fast', () => {
    const [slow, fast] = [slideAt(50, 50, 0, 1, 1000, 1), slideAt(50, 50, 0, 1, 1000, 1.8)];
    expect(Math.abs(fast.a.y - 50)).toBeCloseTo(1.8 * Math.abs(slow.a.y - 50), 6);
    const layer = RIPPLES[0]!;
    const col = (t: number, pace: number) => Array.from({ length: 200 }, (_, i) => rippleAt(40, i, 0, 1, t, layer, pace));
    const shiftOf = (pace: number) => {
      const [from, to] = [col(1000, pace), col(1120, pace)];
      let at = 0;
      let low = Infinity;
      for (let s = -40; s <= 40; s += 1) {
        let sad = 0;
        for (let i = 50; i < 150; i += 1) sad += Math.abs(to[i]!.va - from[i - s]!.va);
        if (sad < low) [low, at] = [sad, s];
      }
      return at;
    };
    expect(shiftOf(1)).toBeGreaterThan(0);
    expect(shiftOf(1.8)).toBeGreaterThan(shiftOf(1));
  });

  it('a fall loops like the stream: the same picture one loop later', () => {
    const a = waterAt(37.3, 81.9, 0, 1, 1234, 1.8);
    const b = waterAt(37.3, 81.9, 0, 1, 1234 + LOOP_MS, 1.8);
    expect(b.glint).toBeCloseTo(a.glint, 6);
  });
});

describe('flow field', () => {
  it('a tint carries the vector within one step of 8 bits', () => {
    for (const [x, y] of [[1, 0], [0, 1], [-0.6, 0.8], [0.3, -0.95]] as const) {
      const v = tintFlow(flowTint(x, y));
      expect(Math.abs(v.x - x)).toBeLessThan(2 / 255);
      expect(Math.abs(v.y - y)).toBeLessThan(2 / 255);
    }
  });

  it('flowAt is the corner value at a corner and bilinear between them', () => {
    const w = stream();
    expect(flowAt(w, 0, 0)).toEqual({ x: 1, y: 0 });
    expect(flowAt(w, 10, 0).x).toBeCloseTo(0.7);
    expect(flowAt(w, 5, 0).x).toBeCloseTo(0.85);
    expect(flowAt(w, 20, 20).y).toBe(1);
  });

  it('cells carry the pack position, the cut of the last cells and the four corner tints', () => {
    const w = stream();
    const cells = waterCells(w);
    expect(cells.map((c) => c.index)).toEqual([0, 1, 3]);
    expect(cells[1]).toMatchObject({ x: 110, y: 50, fx: 10, fy: 0, w: 10, h: 10 });
    expect(cells[2]).toMatchObject({ x: 110, y: 60, w: 10, h: 5 });
    expect(tintFlow(cells[0]!.tints[0])).toMatchObject({ x: expect.closeTo(1, 1) });
    expect(tintFlow(cells[0]!.tints[1]).x).toBeCloseTo(0.7, 1);
  });
});

describe('the pack entry', () => {
  it('checks the grid against the picture, the flow length and the cells', () => {
    expect(waterProblem(stream())).toBeNull();
    expect(waterProblem({ ...stream(), flow: [0, 1] })).toMatch(/flow/);
    expect(waterProblem({ ...stream(), cells: [0, 6] })).toMatch(/outside/);
    expect(waterProblem({ ...stream(), cells: [1, 1] })).toMatch(/twice/);
    expect(waterProblem({ ...stream(), cols: 1 })).toMatch(/cover/);
  });

  it('a pack with water lists its picture; one without has none', () => {
    const base = {
      width: 40, height: 30, cell: 10, walk: ['1111', '1111', '1111'], walkOpen: ['1111', '1111', '1111'], hiddenArea: [[0, 0], [20, 0], [20, 20]], start: [5, 5],
      pieces: [], monsters: [], files: Object.fromEntries(FRAME_PICTURES.map((n) => [n, `${n}.png`])),
    };
    const plain = parsePack(base);
    expect(plain.ok && plain.pack.water).toBeFalsy();
    const missing = parsePack({ ...base, water: stream() });
    expect(missing).toEqual({ ok: false, reason: "files: no entry for picture 'agua'" });
    const ok = parsePack({ ...base, water: stream(), files: { ...base.files, agua: 'agua.png' } });
    expect(ok.ok).toBe(true);
    if (ok.ok) expect(packFiles(ok.pack, '/p').some((f) => f.key === 'm2d:agua' && f.url === '/p/agua.png')).toBe(true);
    expect(parsePack({ ...base, water: { ...stream(), flow: [] }, files: { ...base.files, agua: 'agua.png' } }).ok).toBe(false);
  });
});
