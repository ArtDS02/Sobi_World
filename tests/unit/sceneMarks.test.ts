// Where things are on the canvas (explore-hud-minimal B4): the camera maths each renderer's `canvasOf` stands on, the marks of a
// frame, and how often they go out.
import { describe, expect, it, vi } from 'vitest';

vi.mock('phaser', () => ({ default: {} }));

import { MAPS } from '../../src/areas/adventure/logic/config/content';
import { cameraToCanvas, MarkSender, marksMoved, marksOf, scaleAt, type SceneMarks } from '../../src/areas/adventure/scene/sceneMarks';
import type { AdventureSceneState } from '../../src/areas/adventure/scene/sceneState';

const CAM = { scrollX: 400, scrollY: 200, zoom: 1.5, width: 1600, height: 900 };

describe('cameraToCanvas', () => {
  it('puts the point at the middle of the frame on the middle of the canvas', () => {
    expect(cameraToCanvas(CAM, { x: 400 + 800, y: 200 + 450 })).toEqual({ x: 800, y: 450 });
  });

  it('zooms about the middle', () => {
    expect(cameraToCanvas(CAM, { x: 400 + 800 + 100, y: 200 + 450 - 20 })).toEqual({ x: 950, y: 420 });
  });
});

describe('canvasOf of the classic renderer', async () => {
  const { ClassicRenderer } = await import('../../src/areas/adventure/scene/classicRenderer');
  it('reads the scene camera', () => {
    const scene = { cameras: { main: CAM } };
    const r = new ClassicRenderer(scene as never, {} as never, { reduceMotion: () => false });
    expect(r.canvasOf({ x: 1200, y: 650 })).toEqual({ x: 800, y: 450 });
    CAM.scrollX = 0;
    expect(r.canvasOf({ x: 800, y: 650 })).toEqual({ x: 800, y: 450 });
    CAM.scrollX = 400;
  });
});

const MAP = MAPS.map_forest_edge!;
const size = { w: 1600, h: 900 };
const state = { groups: MAP.groups.map((g) => ({ id: g.id, kind: 'normal', size: 2.5, disguised: false, title: null, affix: null, elements: ['NATURE'], count: 3, corruption: 2, asleep: false })) } as unknown as AdventureSceneState;
const flat = (px: { x: number; y: number }) => ({ x: px.x * 2, y: px.y * 2 });

describe('marksOf', () => {
  it('measures the scale at a point', () => {
    expect(scaleAt(flat, { x: 10, y: 10 })).toBeCloseTo(2, 6);
  });

  it('frames the leader on its feet and no focus when nothing is in reach', () => {
    const m = marksOf(flat, size, MAP, state, { x: 400, y: 450 }, null, null);
    expect(m.focus).toBeNull();
    expect(m.leader!.x * 1600 + (m.leader!.w * 1600) / 2).toBeCloseTo(800, 3);
    expect((m.leader!.y + m.leader!.h) * 900).toBeCloseTo(900, 3);
  });

  it('points over the top of a chest, centred on it', () => {
    const chest = MAP.chests[0]!;
    const m = marksOf(flat, size, MAP, state, { x: 0, y: 0 }, null, chest.id);
    expect(m.focus!.x * 1600).toBeCloseTo((chest.x + 0.5) * MAP.tile * 2, 3);
    expect(m.focus!.y * 900).toBeLessThan((chest.y + 1) * MAP.tile * 2);
  });

  it('a foe in reach wins over a thing, stands on its head (its tag rides in the bubble)', () => {
    const g = MAP.groups[0]!;
    const chest = MAP.chests[0]!;
    const m = marksOf(flat, size, MAP, state, { x: 0, y: 0 }, g.id, chest.id);
    expect(m.focus!.x * 1600).toBeCloseTo((g.x + 0.5) * MAP.tile * 2, 3);
    expect(m.focus!.y * 900).toBeCloseTo(((g.y + 0.5) * MAP.tile - 2.5 * MAP.tile) * 2, 3);
    expect(m.focus!.tag).toEqual({ kind: 'normal', elements: ['NATURE'], count: 3, corruption: 2, ribbon: null, asleep: false });
    const mimic = { groups: state.groups.map((x) => ({ ...x, disguised: true })) } as unknown as AdventureSceneState;
    expect(marksOf(flat, size, MAP, mimic, { x: 0, y: 0 }, g.id, null).focus!.tag).toBeNull();
  });
});

describe('how often marks go out', () => {
  const a: SceneMarks = { leader: { x: 0.1, y: 0.1, w: 0.04, h: 0.1 }, focus: { x: 0.5, y: 0.5 } };

  it('ignores a move of a pixel or less, sees a bigger one', () => {
    expect(marksMoved(a, { ...a, focus: { x: 0.5 + 0.5 / 1600, y: 0.5 } }, size)).toBe(false);
    expect(marksMoved(a, { ...a, focus: { x: 0.5 + 2 / 1600, y: 0.5 } }, size)).toBe(true);
    expect(marksMoved(a, { ...a, focus: null }, size)).toBe(true);
    const tag = { kind: 'normal' as const, elements: [], count: 2, corruption: 1, ribbon: null, asleep: false };
    expect(marksMoved({ ...a, focus: { x: 0.5, y: 0.5, tag } }, { ...a, focus: { x: 0.5, y: 0.5, tag: { ...tag, count: 1 } } }, size)).toBe(true);
  });

  it('sends at most 30 a second, and at once when forced', () => {
    const sent: number[] = [];
    const s = new MarkSender();
    const out = (m: SceneMarks) => sent.push(m.focus!.x);
    for (let t = 0; t < 1000; t += 4) s.send({ ...a, focus: { x: 0.2 + t / 1000, y: 0.5 } }, size, t, false, out);
    expect(sent.length).toBeLessThanOrEqual(31);
    expect(sent.length).toBeGreaterThan(20);
    const n = sent.length;
    s.send({ ...a, focus: { x: 0.1, y: 0.1 } }, size, 1001, true, out);
    expect(sent.length).toBe(n + 1);
  });

  it('keeps forced sends inside 30 in any second, and a focus change still goes out on its own frame', () => {
    const times: number[] = [];
    const forcedAt: number[] = [];
    const s = new MarkSender();
    const out = () => times.push(t);
    let t = 0;
    // 60 frames a second for 5 s, the leader moving every frame; what is in reach changes twice a second (the leave of foe-marks-30s).
    for (let f = 0; f < 300; f += 1) {
      t = f * (1000 / 60);
      const force = f % 30 === 7;
      const before = times.length;
      s.send({ ...a, leader: { x: 0.1 + f / 1000, y: 0.5, w: 0.05, h: 0.1 } }, size, t, force, out);
      if (force) forcedAt.push(times.length - before);
    }
    const maxWindow = Math.max(...times.map((t0) => times.filter((x) => x >= t0 && x < t0 + 1000).length));
    expect(maxWindow).toBeLessThanOrEqual(30);
    expect(maxWindow).toBeGreaterThan(20);
    expect(forcedAt.every((n) => n === 1)).toBe(true);
  });

  it('never goes past 30 in a second even when every frame is forced; a forced send that waits goes out once there is room', () => {
    const times: number[] = [];
    const s = new MarkSender();
    let t = 0;
    for (let f = 0; f < 240; f += 1) {
      t = f * (1000 / 120);
      s.send({ ...a, focus: { x: 0.1 + f / 1000, y: 0.5 } }, size, t, true, () => times.push(t));
    }
    const maxWindow = Math.max(...times.map((t0) => times.filter((x) => x >= t0 && x < t0 + 1000).length));
    expect(maxWindow).toBeLessThanOrEqual(30);
    const last = times[times.length - 1]!;
    // A frame that comes later with nothing forced still carries the waiting one.
    s.send({ ...a, focus: { x: 0.1, y: 0.5 } }, size, last + 1000, false, () => times.push(last + 1000));
    expect(times[times.length - 1]).toBe(last + 1000);
  });

  it('skips projection between normal updates but sends new targets immediately', () => {
    const sender = new MarkSender();
    const project = vi.fn(flat);
    const sent: SceneMarks[] = [];
    const at = { x: 100, y: 50 };
    const frame = (now: number, focus: string | null) =>
      sender.frame(project, size, MAP, state, at, null, focus, now, m => sent.push(m));
    frame(0, null);
    project.mockClear();
    frame(6, null);
    expect(project).not.toHaveBeenCalled();
    const chest = MAP.chests[0]!.id;
    frame(12, chest);
    expect(sent).toHaveLength(2);
    expect(sent[1]).toEqual(marksOf(flat, size, MAP, state, at, null, chest));
  });

  it('sends nothing when nothing moved', () => {
    const sent: SceneMarks[] = [];
    const s = new MarkSender();
    s.send(a, size, 0, false, (m) => sent.push(m));
    s.send(a, size, 100, false, (m) => sent.push(m));
    expect(sent.length).toBe(1);
  });
});
