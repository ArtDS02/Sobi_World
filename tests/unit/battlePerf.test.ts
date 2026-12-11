// A puppet's want on the battle stage (decision 050): read from the step's beats and reactions, timed so the clip lands on the beat.
import { describe, expect, it } from 'vitest';
import type { PlayingStep } from '../../src/areas/adventure/ui/battleFxView';
import lineagesRaw from '../../content/adventure/lineages.json';
import { deliveryOf } from '../../src/areas/adventure/ui/battleMotion';
import { altOf, cutoutPerfOf, gestureOf, perfOf } from '../../src/areas/adventure/ui/battlePerf';
import { CutoutMotion, cutoutRigFor } from '../../src/systems/cutout/motion';
import { Performer, RIGS } from '../../src/systems/animation';

const beat = { actor: 'a', pose: 'attack', delivery: 'melee', element: null, skillId: null, targets: ['f'], circle: false, thinkAt: 0, thinkMs: 0, start: 0, cast: 0, release: 220, impact: 330, end: 650 };
const step = (extra: Partial<PlayingStep['motion']> = {}) =>
  ({ key: 's1', at: 0, enter: false, motion: { beats: [beat], reactions: [{ unit: 'f', kind: 'hit', at: 330 }], marks: [], eventAt: [], total: 650, speed: 1, ...extra } }) as unknown as PlayingStep;

describe('battle perf (puppets on the battle stage)', () => {
  it('a melee beat is an attack with its release, contact and end', () => {
    const w = perfOf('a', step(), 100, 'attack', false);
    expect(w.action).toBe('attack');
    expect(w.timing).toEqual({ t: 100, marks: { release: 220, contact: 330, end: 650 } });
  });

  it('the target is hurt from the impact, for as long as the reaction plays, then idles', () => {
    expect(perfOf('f', step(), 300, 'idle', false).action).toBe('idle');
    const w = perfOf('f', step(), 400, 'hurt', false);
    expect(w.action).toBe('hurt');
    expect(w.timing?.t).toBe(70);
    expect(perfOf('f', step(), 2000, 'idle', false).action).toBe('idle');
  });

  it('a reaction wins over the unit’s own beat; a unit that is out lies down; the winners celebrate', () => {
    const s = step({ reactions: [{ unit: 'a', kind: 'hit-crit', at: 200 }] });
    expect(perfOf('a', s, 250, 'hurt', false).action).toBe('hurt_crit');
    expect(perfOf('a', step(), 100, 'idle', true).action).toBe('ko');
    const won = step({ marks: [{ unit: 'a', kind: 'victory', id: 'win', at: 650, from: null }] });
    expect(perfOf('a', won, 900, 'idle', false).action).toBe('victory');
  });
});

describe('cutout battle actions', () => {
  it('keeps a wince on damage even when a status lands at the same time', () => {
    const p = step({ reactions: [
      { unit: 'a', kind: 'hit-crit', at: 200 },
      { unit: 'a', kind: 'debuff', at: 200 },
    ] });
    const rig = cutoutRigFor('pig_knight', true)!;
    const motion = new CutoutMotion(rig, 'a');
    for (const t of [200, 290, 950]) {
      const want = cutoutPerfOf('a', p, t, 'hurt', false, false);
      expect(want.action).toBe('hurt_crit');
      const frame = motion.update(16, { gait: 'idle', action: { id: want.action, key: want.key!, timing: want.timing } });
      expect(frame.files.get('eyes')).toBe(t === 950 ? 'eyes_focus' : 'eyes_wince');
      expect(frame.files.get('mouth')).toBe(t === 950 ? 'mouth_tense' : 'mouth_grit');
    }
  });

  it('times the fall before holding the down pose and can transition out of it on revive', () => {
    const p = step({ beats: [], reactions: [{ unit: 'a', kind: 'hit', at: 150 }, { unit: 'a', kind: 'ko', at: 270 }],
      marks: [{ unit: 'a', kind: 'revive', at: 1200, id: 'revive', from: null }] });
    expect(cutoutPerfOf('a', p, 170, 'idle', true, false).action).toBe('hurt');
    expect(cutoutPerfOf('a', p, 300, 'ko', true, false)).toMatchObject({ action: 'ko', timing: { t: 30 } });
    expect(cutoutPerfOf('a', p, 1100, 'ko', true, false).action).toBe('ko');
    expect(cutoutPerfOf('a', p, 1400, 'ko', false, false).action).toBe('revive');
    expect(cutoutPerfOf('a', p, 2000, 'ko', false, false).action).toBe('idle');
  });
});

describe('skill gestures (decision 050: the body of a skill)', () => {
  it('a skill names its gesture, or its script’s whole-body cast says it, or its delivery does', () => {
    expect(gestureOf({ skillId: 'skill_qs_quake', pose: 'cast', delivery: 'burst' })).toBe('slam');
    // skill_mm_sprout was written with `cast_bow`: a bow is channelling.
    expect(gestureOf({ skillId: 'skill_mm_sprout', pose: 'support', delivery: 'aura' })).toBe('channel');
    expect(gestureOf({ skillId: 'no_such_skill', pose: 'cast', delivery: 'projectile' })).toBe('shoot');
    expect(gestureOf({ skillId: null, pose: 'attack', delivery: 'melee' })).toBeNull();
  });

  it('a puppet tries the skill’s own clip, an ultimate’s, then the gesture and its nearest ones', () => {
    expect(altOf({ skillId: 'skill_qs_stone_skin', pose: 'support', delivery: 'aura' })).toEqual(['skill_qs_stone_skin', 'g_brace', 'g_channel']);
    expect(altOf({ skillId: 'skill_ult_mm', pose: 'ultimate', delivery: 'aura' }).slice(0, 2)).toEqual(['skill_ult_mm', 'ultimate']);
  });

  it('every skill of each prototype’s lineage plays a body clip of its own, not the generic cast', () => {
    const lineage = Object.fromEntries((lineagesRaw as { lineages: { id: string; unique: string[]; ultimate: string }[] }).lineages.map((l) => [l.id, [...l.unique, l.ultimate]]));
    const of: Record<string, string> = { pig_boar: 'moc_mau', pig_turtle: 'quy_son', fish_betta: 'hoa_giai', octopus: 'da_mac' };
    for (const [rig, line] of Object.entries(of)) {
      const p = new Performer(RIGS.get(rig)!, 't');
      for (const skillId of lineage[line]!) {
        const ult = skillId.startsWith('skill_ult_');
        const d = deliveryOf(skillId, ult);
        const clip = p.clipName(d.pose === 'attack' ? 'attack' : 'cast', altOf({ skillId, pose: d.pose, delivery: d.delivery }));
        expect(clip, `${rig} ${skillId}`).not.toBe('cast');
      }
    }
  });
});
