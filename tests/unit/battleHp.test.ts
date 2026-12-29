import { expect, it } from 'vitest';
import { healthTimeline, HIT_HP_DELAY_MS, visuallyLow } from '../../src/areas/adventure/ui/battleHp';
import { stepMotion } from '../../src/areas/adventure/ui/battleMotion';
import type { BattleEvent, BattleState } from '../../src/systems/combat/types';

const ally = 'sobi_farm:p1';
const foe = 'enemy_mossling#1';
const hit = { type: 'damage', actor: ally, target: foe, amount: 150, absorbed: 20, hpLost: 80, crit: false, mult: 1, skillId: 'skill_mm_poison_thorn', element: 'NATURE' } as const;
const battle = (hp: number) => ({
  combatants: [{ id: ally, side: 'ally' }, { id: foe, side: 'enemy', hp, stats: { hp: 100 } }],
}) as unknown as BattleState;

it('keeps HP through casting and contact, then drops by actual damage after the impact delay', () => {
  const state = battle(0);
  const events: BattleEvent[] = [{ type: 'turn', actor: ally }, { type: 'use', actor: ally, skillId: hit.skillId, ultimate: false }, hit];
  const motion = stepMotion(state, events);
  const impact = motion.eventAt[2]!;
  const at = impact + HIT_HP_DELAY_MS * motion.speed;
  const timeline = healthTimeline(state, events, motion);
  expect(timeline.get(foe)).toEqual({ max: 100, before: 80, changes: [{ at, hp: 0 }] });
  expect(visuallyLow(timeline, foe, impact, true)).toBe(false);
  expect(visuallyLow(timeline, foe, at - 1, true)).toBe(false);
  expect(visuallyLow(timeline, foe, at, false)).toBe(true);
});

it('keeps a revive behind its triggering damage and reads old damage events', () => {
  const state = battle(30);
  const { hpLost, ...legacyHit } = hit;
  const events: BattleEvent[] = [
    { type: 'use', actor: ally, skillId: null, ultimate: false },
    { ...legacyHit, amount: hpLost + hit.absorbed, skillId: null },
    { type: 'revive', target: foe, amount: 30 },
  ];
  const motion = stepMotion(state, events, true);
  const at = motion.eventAt[1]! + HIT_HP_DELAY_MS * motion.speed;
  expect(healthTimeline(state, events, motion).get(foe)).toEqual({ max: 100, before: 80, changes: [{ at, hp: 0 }, { at, hp: 30 }] });
});
