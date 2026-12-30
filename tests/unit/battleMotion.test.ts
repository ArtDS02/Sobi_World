import { describe, expect, it } from 'vitest';
import { deliveryOf, stepMotion } from '../../src/areas/adventure/ui/battleMotion';
import { BODY, FAST_SHARE, READY_LOOPS, STEP_MAX_MS, TIMING, bodyOf, mirrored, readyFrameAt, timingOf } from '../../src/areas/adventure/ui/motionProfiles';
import { poseOf, type PoseAnchor } from '../../src/areas/adventure/ui/battlePose';
import { BATTLE_FX, ENEMY_LIST } from '../../src/areas/adventure/logic/config/content';
import type { BattleEvent, BattleState } from '../../src/systems/combat/types';

const ally = 'sobi_farm:p1';
const foe = 'enemy_mossling#1';
const battle = { combatants: [{ id: ally, side: 'ally' }, { id: foe, side: 'enemy' }] } as unknown as BattleState;
const hit = (actor: string, target: string, extra: Partial<Extract<BattleEvent, { type: 'damage' }>> = {}): BattleEvent => ({ type: 'damage', actor, target, amount: 50, crit: false, mult: 1, skillId: null, absorbed: 0, element: 'NATURE', ...extra });

it('plays each ready loop through its exact page boundaries and wraps at the approved duration', () => {
  const loops = Object.values(READY_LOOPS).filter((loop) => loop !== undefined);
  expect(loops).toHaveLength(10);
  let totalFrames = 0;
  for (const loop of loops) {
    expect(loop.frameMs).toBe(20);
    let elapsed = 0;
    for (const page of loop.pages) {
      expect(readyFrameAt(loop, elapsed)).toEqual({ key: page.asset, frame: 0 });
      elapsed += page.count * loop.frameMs;
      expect(readyFrameAt(loop, elapsed - 1)).toEqual({ key: page.asset, frame: page.count - 1 });
      totalFrames += page.count;
    }
    expect(readyFrameAt(loop, elapsed)).toEqual(readyFrameAt(loop, 0));
  }
  expect(totalFrames).toBe(1088);
});

it('bobs the ready loop without deforming the texture and stops it over freeze or an action pose', () => {
  const anchor: PoseAnchor = { side: 'ally', art: 'fish_ca_tran_de', feet: { x: 200, y: 200 }, width: 100 };
  const log: BattleEvent[] = [{ type: 'turn', actor: ally }, { type: 'use', actor: ally, skillId: null, ultimate: false }, hit(ally, foe)];
  const motion = stepMotion(battle, log);
  const step = { motion, enter: false } as Parameters<typeof poseOf>[3];
  const anchors = new Map([[ally, anchor]]);
  const resting = poseOf(ally, anchor, anchors, step, -1, 500);
  expect(resting).toMatchObject({ ready: true, sx: 1, sy: 1, dx: 0, rot: 0 });
  expect(resting.dy).toBeLessThan(0);
  expect(resting.air).toBe(-resting.dy);
  const turtle = poseOf(ally, { ...anchor, art: 'fish_rua_mai_bac' }, anchors, step, -1, 500);
  expect(turtle).toMatchObject({ ready: true, dx: 0, dy: 0, sx: turtle.sy });
  expect(turtle.sy).not.toBe(1);
  expect(poseOf(ally, { ...anchor, frozen: true }, anchors, step, -1, 500).ready).toBe(false);
  expect(poseOf(ally, anchor, anchors, step, motion.beats[0]!.impact - 1, 500).ready).toBe(false);
});

describe('battle motion (GĐ14 vertical slice)', () => {
  it('a skill moves its user by category and target count; the slice skill has its own', () => {
    expect(deliveryOf(null, false)).toEqual({ pose: 'attack', delivery: 'melee' });
    expect(deliveryOf('skill_mm_poison_thorn', false)).toEqual({ pose: 'cast', delivery: 'projectile' });
    expect(deliveryOf('skill_mm_binding_roots', false)).toEqual({ pose: 'cast', delivery: 'burst' });
    expect(deliveryOf('skill_mm_sprout', false)).toEqual({ pose: 'support', delivery: 'aura' });
    expect(deliveryOf('skill_e_seal_quake', false)).toEqual({ pose: 'attack', delivery: 'slam' });
    expect(deliveryOf('skill_ult_nh', true).pose).toBe('ultimate');
    expect(deliveryOf('no_such_skill', false)).toEqual({ pose: 'cast', delivery: 'burst' });
  });

  it('one beat per turn, played in order; the numbers land on the impact, not before', () => {
    const log: BattleEvent[] = [
      { type: 'turn', actor: ally },
      { type: 'use', actor: ally, skillId: 'skill_mm_poison_thorn', ultimate: false },
      hit(ally, foe, { skillId: 'skill_mm_poison_thorn' }),
      { type: 'status', actor: ally, target: foe, status: 'poison', skillId: 'skill_mm_poison_thorn' },
      { type: 'turn', actor: foe },
      { type: 'use', actor: foe, skillId: null, ultimate: false },
      hit(foe, ally, { crit: true }),
    ];
    const m = stepMotion(battle, log);
    expect(m.beats.map((b) => [b.actor, b.pose, b.delivery, b.element])).toEqual([
      [ally, 'cast', 'projectile', 'NATURE'],
      [foe, 'attack', 'melee', 'NATURE'],
    ]);
    const [a, b] = m.beats;
    // A spell opens with its magic circle even with a script (ANIM-001); the plain attack has none.
    expect(a!.circle).toBe(true);
    expect(a!.cast).toBeGreaterThan(a!.start);
    expect(b!.circle).toBe(false);
    expect(b!.cast).toBe(b!.start);
    expect(a!.impact - (a!.cast - a!.start)).toBe(timingOf('cast', 'projectile', 'skill_mm_poison_thorn').impact);
    expect(a!.impact).not.toBe(TIMING.projectile.impact);
    expect(b!.start).toBeGreaterThan(a!.end);
    expect(m.eventAt[2]).toBe(a!.impact);
    expect(m.eventAt[1]).toBe(a!.start);
    expect(m.eventAt[6]).toBe(b!.impact);
    expect(m.reactions).toEqual([
      { unit: foe, kind: 'hit', at: a!.impact },
      { unit: foe, kind: 'debuff', at: a!.impact },
      { unit: ally, kind: 'hit-crit', at: b!.impact },
    ]);
    expect(m.total).toBe(b!.end);
  });

  it('a knock-out follows its blow; guard and a lost turn are beats with no effect', () => {
    const m = stepMotion(battle, [
      { type: 'guard', actor: ally },
      { type: 'turn', actor: foe },
      { type: 'skip', actor: foe, reason: 'stun' },
    ] as BattleEvent[]);
    expect(m.beats.map((b) => b.pose)).toEqual(['guard', 'stunned']);
    expect(m.beats[0]?.actor).toBe(ally);
    expect(m.beats.every((b) => b.delivery === null)).toBe(true);
    const blow: BattleEvent[] = [{ type: 'turn', actor: ally }, { type: 'use', actor: ally, skillId: null, ultimate: false }, hit(ally, foe), { type: 'defeat', target: foe }];
    const ko = stepMotion(battle, blow);
    const r = ko.reactions.find((x) => x.kind === 'ko')!;
    expect(r.at).toBeGreaterThan(ko.beats[0]!.impact);
  });

  it('an enemy thinks 2-3 s before it acts; an ally and a lost turn do not (decision 062)', () => {
    const turn = (actor: string): BattleEvent[] => [{ type: 'turn', actor }, { type: 'use', actor, skillId: 'skill_mm_poison_thorn', ultimate: false }, hit(actor, actor === foe ? ally : foe)];
    const m = stepMotion(battle, [...turn(ally), ...turn(foe)]);
    expect(m.beats[0]!.thinkMs).toBe(0);
    const think = m.beats[1]!;
    expect(think.thinkMs).toBeGreaterThanOrEqual(2000);
    expect(think.thinkMs).toBeLessThanOrEqual(3000);
    expect(think.start).toBeCloseTo(think.thinkAt + think.thinkMs);
    expect(think.thinkAt).toBeCloseTo(m.beats[0]!.end + 80 * m.speed);
    const lost: BattleEvent[] = [{ type: 'turn', actor: foe }, { type: 'skip', actor: foe, reason: 'stun' }];
    const stunned = stepMotion(battle, lost);
    expect(stunned.beats.every((b) => b.thinkMs === 0)).toBe(true);
  });

  it('an item is a support beat; damage over time alone is a quiet beat', () => {
    const potion: BattleEvent[] = [{ type: 'heal', actor: ally, target: ally, amount: 30, skillId: null }];
    const item = stepMotion(battle, potion);
    expect(item.beats[0]).toMatchObject({ actor: ally, pose: 'support', delivery: 'aura', targets: [ally] });
    const dot: BattleEvent[] = [{ type: 'tick', target: foe, status: 'poison', amount: 9 }];
    const tick = stepMotion(battle, dot);
    expect(tick.beats[0]).toMatchObject({ actor: null, pose: null, delivery: null });
    expect(tick.reactions).toEqual([{ unit: foe, kind: 'hit', at: 0 }]);
  });

  it('a long step is squeezed under the cap, x2 plays faster, nothing plays with no battle', () => {
    const many: BattleEvent[] = Array.from({ length: 8 }, (_, i): BattleEvent[] => [
      { type: 'turn', actor: i % 2 ? foe : ally },
      { type: 'use', actor: i % 2 ? foe : ally, skillId: 'skill_mm_poison_thorn', ultimate: false },
      hit(i % 2 ? foe : ally, i % 2 ? ally : foe),
    ]).flat();
    const slow = stepMotion(battle, many);
    expect(slow.beats).toHaveLength(8);
    // The enemies' thinking pauses (decision 062) come on top of the squeezed motion.
    const thinks = (m: typeof slow) => m.beats.reduce((n, x) => n + x.thinkMs, 0);
    expect(slow.total - thinks(slow)).toBeLessThanOrEqual(STEP_MAX_MS + 1e-6);
    const fast = stepMotion(battle, many, true);
    expect(Math.abs(fast.total - slow.total * FAST_SHARE)).toBeLessThan(8);
    expect(thinks(fast)).toBeLessThan(thinks(slow));
    expect(stepMotion(null, many).beats).toEqual([]);
    expect(stepMotion(battle, []).total).toBe(0);
  });

  it('a body moves by its picture: as battle_fx.json says, else fish swim and the rest walk', () => {
    expect(bodyOf('fish_betta')).toBe('aquatic');
    expect(bodyOf('pig_knight')).toBe('quadruped');
    expect(bodyOf('enemy_cliff_hawk')).toBe('flyer');
    expect(BODY[bodyOf('enemy_unknown')]).toBe(BODY.quadruped);
  });
});

describe('battle art facing (decision 042)', () => {
  it('art drawn looking right stays as drawn on our side and is mirrored on theirs', () => {
    expect(mirrored('pig_knight', 'ally')).toBe(false);
    expect(mirrored('pig_knight', 'enemy')).toBe(true);
    expect(mirrored('enemy_thunder_ram', 'enemy')).toBe(true);
  });
  it('a creature redrawn with key poses looks right like the rest (decision 044): mirrored on the enemy side only', () => {
    expect(mirrored('enemy_forest_wolf', 'enemy')).toBe(true);
    expect(mirrored('enemy_forest_wolf', 'ally')).toBe(false);
    expect(mirrored('enemy_mossling', 'enemy')).toBe(true);
  });
  it('every creature of battle_fx.json that breaks the convention is an enemy of the content', () => {
    const ids = new Set(ENEMY_LIST.map((e) => e.art));
    for (const [art, c] of Object.entries(BATTLE_FX.creatures)) if (c.facing) expect(ids.has(art), art).toBe(true);
  });
});

describe('every spell opens with its magic circle (ANIM-001)', () => {
  it('each non-physical skill gets a circle that ends after it starts; a physical blow gets none', async () => {
    const { SKILLS } = await import('../../src/areas/adventure/logic/config/content');
    for (const [id, skill] of Object.entries(SKILLS)) {
      if (!skill) continue;
      const log: BattleEvent[] = [{ type: 'turn', actor: ally }, { type: 'use', actor: ally, skillId: id, ultimate: false }, hit(ally, foe, { skillId: id })];
      const beat = stepMotion(battle, log).beats[0]!;
      if (skill.category === 'physical') expect(beat.circle, id).toBe(false);
      else {
        expect(beat.circle, id).toBe(true);
        expect(beat.cast, id).toBeGreaterThan(beat.start);
      }
      expect(stepMotion(battle, log).total, id).toBeLessThanOrEqual(STEP_MAX_MS + 1);
    }
  });
});
