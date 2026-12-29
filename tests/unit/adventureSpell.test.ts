import { expect, it } from 'vitest';
import { BATTLE_FX } from '../../src/areas/adventure/logic/config/content';
import { drawing, frameIndex } from '../../src/areas/adventure/ui/battleFrames';
import { stepMotion } from '../../src/areas/adventure/ui/battleMotion';
import { ringAt, spellGlyph } from '../../src/areas/adventure/ui/spellClock';
import type { BattleState } from '../../src/systems/combat/types';

const actor = 'enemy_thorn_sprout#1';
const state = { combatants: [{ id: actor, side: 'enemy', element: 'EARTH' }] } as unknown as BattleState;
const spell = (ultimate: boolean, skillId = 'skill_mm_poison_thorn') =>
  stepMotion(state, [{ type: 'use', actor, skillId, ultimate } as const] as import('../../src/systems/combat/types').BattleEvent[]).beats[0]!;

it('uses the same landmarks from frame one through release and impact', () => {
  for (const [big, at, release, impact] of [[false, 256, 950, 1235], [true, 510, 1700, 1920]] as const) {
    const b = spell(big);
    expect([b.cast, b.release, b.impact].map((t) => t - b.start)).toEqual([at, release, impact]);
    expect([0, at, release, impact].map((t) => frameIndex(big ? 'ultimate' : 'cast', t))).toEqual([0, 1, 2, 3]);
    expect(ringAt(at / release, big).arc).toBeCloseTo(1);
    expect(ringAt(1, big).alpha).toBe(0);
  }
  expect(spell(false, 'skill_e_bark_skin').element).toBe('EARTH');
  expect(spellGlyph('LIGHTNING')).toBe('adv_spell_thunder');
  expect(ringAt(.5, true).radius).toBeGreaterThan(ringAt(.5, false).radius);
});

it('keeps scripted actions opt-in and physical attacks clear', () => {
  const fx = BATTLE_FX.skills.skill_mm_poison_thorn!;
  const before = fx.circle;
  try {
    delete fx.circle;
    expect(spell(false).circle).toBe(false);
    fx.circle = true;
    expect(spell(false).circle).toBe(true);
    expect(spell(true, 'skill_e_vine_lash').circle).toBe(false);
  } finally {
    fx.circle = before;
  }
});

it('holds the first idle drawing and releases the last stunned frame at recovery', () => {
  for (const t of [0, 400, 800, 1200, 1600]) {
    const idle = drawing('enemy_mossling', { action: 'idle' }, t);
    expect(idle?.cell[0]).toBe('adv_enemy_mossling_idle_1');
    expect(idle?.clip).toEqual([idle?.cell]);
  }
  expect([0, 240, 480, 720, 960, 1200].map((t) =>
    frameIndex('stun', t, { t, marks: { end: 1380 } }))).toEqual([0, 1, 2, 1, 2, 3]);
  expect(drawing('enemy_mossling', { action: 'attack' }, 330)?.cell[0]).toMatch(/_3$/);
});
