import { describe, expect, it } from 'vitest';
import battleFx from '../../content/adventure/battle_fx.json';
import { cutoutSchema } from '../../content/schemas/anim/cutout';
import { CutoutMotion, cutoutRigFor } from '../../src/systems/cutout/motion';
import { matrices, project } from '../../src/systems/cutout/rigMath';

const rig = cutoutRigFor('pig_knight', true)!;

describe('pig knight cutout pilot', () => {
  it('gates the registry and rejects parent cycles', () => {
    expect(cutoutRigFor('pig_knight', false)).toBeUndefined();
    expect(cutoutRigFor('pig_ninja', true)).toBeUndefined();
    const invalid = structuredClone(rig);
    invalid.parts.body!.parent = 'head';
    expect(cutoutSchema.safeParse(invalid).success).toBe(false);
  });

  it.each(['walk', 'run'] as const)('keeps consecutive %s contacts planted under varying speed', (gait) => {
    const m = new CutoutMotion(rig, 5);
    const last = new Map<string, { x: number; y: number }>();
    let x = 0;
    let stableSamples = 0;
    for (let i = 0; i < 260; i++) {
      const distance = 0.83 + (i % 13) * 0.45;
      x += distance;
      const frame = m.update(10 + i % 7, { gait, distance, position: { x, y: 0 } });
      const world = matrices(rig, frame.pose);
      const next = new Map<string, { x: number; y: number }>();
      for (const id of frame.planted) {
        const p = project(world.get(id)!, ...rig.parts[id]!.foot!.offset);
        p.x += x;
        const before = last.get(id);
        if (before) {
          expect(Math.hypot(p.x - before.x, p.y - before.y)).toBeLessThan(0.00001);
          stableSamples++;
        }
        next.set(id, p);
      }
      last.clear();
      for (const [id, p] of next) last.set(id, p);
    }
    expect(stableSamples).toBeGreaterThan(200);
  });

  it('warps markers to the combat caller and emits each marker once', () => {
    const motion = new CutoutMotion(rig, 12);
    const { release, impact, end } = battleFx.deliveries.melee;
    const marks = { release, contact: impact, end };
    const at = (t: number) => motion.update(16, { gait: 'idle', action: { id: 'attack', key: 1, timing: { t, marks } } });
    const times = [0, release - 1, release, impact - 1, impact, end - 1, end, end + 1];
    expect(times.map((t) => at(t).events)).toEqual([[], [], ['release'], [], ['impact'], [], ['end'], []]);
  });

  it('blinks by a discrete texture switch on the injected clock', () => {
    const motion = new CutoutMotion(rig, 7);
    const closed = [];
    for (let t = 0; t <= 5200; t += 10) {
      if (motion.update(10, { gait: 'idle' }).files.get('eyes') === 'eyes_closed') closed.push(t);
    }
    expect(closed[0]).toBeGreaterThanOrEqual(2480);
    expect(closed[0]).toBeLessThanOrEqual(5000);
    expect(closed.length).toBeGreaterThanOrEqual(8);
  });
  it('pins soles across a curved path with zoom and mirrored placement', () => {
    const m = new CutoutMotion(rig, 15);
    const start = new Map<string, { x: number; y: number }>();
    let x = 0;
    let y = 0;
    let checked = 0;
    for (let i = 0; i < 185; i++) {
      const dx = -0.7 - Math.sin(i / 22) * 0.2;
      const dy = Math.cos(i / 20) * 0.55;
      x += dx;
      y += dy;
      const scale = 0.3 + i / 4000;
      const frame = m.update(16, { gait: 'walk', mirrored: true, distance: Math.hypot(dx, dy) / scale, ground: { x, y, scale } });
      const joints = matrices(rig, frame.pose);
      for (const id of start.keys()) if (!frame.planted.has(id)) start.delete(id);
      for (const id of frame.planted) {
        const p = project(joints.get(id)!, ...rig.parts[id]!.foot!.offset);
        const sole = { x: x - p.x * scale, y: y + p.y * scale };
        const first = start.get(id);
        if (first) {
          expect(Math.hypot(sole.x-first.x, sole.y-first.y)).toBeLessThan(1e-7);
          checked++;
        } else start.set(id, sole);
      }
    }
    expect(checked).toBeGreaterThan(200);
  });

  it('lands the scripted impact at the actual target and returns home', () => {
    const m = new CutoutMotion(rig, 'target');
    const action = { id: 'attack', key: 1, travel: { x: 632, y: -43 } };
    m.update(0, { gait: 'idle', action: { ...action, timing: { t: 0 } } });
    const hit = m.update(180, { gait: 'idle', action: { ...action, timing: { t: 460 } } });
    expect(hit.pose.get('root')?.x).toBeCloseTo(632);
    expect(hit.pose.get('root')?.y).toBeCloseTo(-43);
    const home = m.update(650, { gait: 'idle', action: { ...action, timing: { t: 1080 } } });
    expect(home.pose.get('root')?.x).toBe(0);
  });

  it('releases stale foot supports after abrupt placement without dislocating a leg', () => {
    const performer = new CutoutMotion(rig, 'placement');
    const first = performer.update(16, { gait: 'walk', distance: 1, ground: { x: 100, y: 100, scale: 0.4 } });
    expect(first.planted.size).toBeGreaterThan(0);
    const moved = performer.update(16, { gait: 'walk', distance: 0, ground: { x: 275, y: 200, scale: 0.4 } });
    expect(moved.planted.size).toBe(0);
    for (const id of first.planted) {
      expect(moved.pose.get(id)?.x).toBeCloseTo(first.pose.get(id)!.x);
      expect(moved.pose.get(id)?.y).toBeCloseTo(first.pose.get(id)!.y);
    }
    const replanted = performer.update(16, { gait: 'walk', distance: 1, ground: { x: 275.4, y: 200, scale: 0.4 } });
    expect(replanted.planted.size).toBeGreaterThan(0);
  });

});

describe('pig boar combat review', () => {
  const boar = cutoutRigFor('pig_boar', true)!;

  it('preserves the combat action vocabulary and timing contract', () => {
    expect(cutoutRigFor('pig_boar', false)).toBeUndefined();
    for (const [id, clip] of Object.entries(rig.clips)) {
      if (!id.startsWith('farm_')) expect(boar.clips[id]?.marks).toEqual(clip.marks);
    }
    expect(boar.parts.mane?.parent).toBe('head');
    expect(boar.feel.weight).toBeGreaterThan(rig.feel.weight);
  });

  it('reacts to impact with a grimace and keeps the down face until revival', () => {
    const performer = new CutoutMotion(boar, 'review');
    const update = (id: string, t: number) => performer.update(16, { gait: 'idle', action: { id, key: id, timing: { t } } });
    for (const id of ['hurt', 'hurt_heavy', 'hurt_crit']) {
      expect(Object.fromEntries(update(id, 60).files)).toEqual({ eyes: 'eyes_wince', mouth: 'mouth_grit' });
      expect(update(id, boar.clips[id]!.len - 5).files.get('mouth')).toBe('mouth_tense');
    }
    expect(update('ko', 1200).files.get('eyes')).toBe('eyes_down');
    expect(update('revive', 320).files.get('eyes')).toBe('eyes_focus');
    expect(update('victory', 400).files.get('eyes')).toBe('eyes_happy');
  });
});
