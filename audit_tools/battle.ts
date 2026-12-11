import * as Phaser from 'phaser';
import manifest from '../public/assets/manifest/assets.json';
import { BattleScene, type BattleStageState } from '../src/areas/adventure/scene/battle/BattleScene';
import { mirrored } from '../src/areas/adventure/ui/motionProfiles';
import { stepMotion } from '../src/areas/adventure/ui/battleMotion';
import type { BattleEvent, BattleState } from '../src/systems/combat/types';

const rows = new Map(Object.values(manifest).flat().filter((x: any) => x?.id).map((x: any) => [x.id, x]));
const width = 900, height = 520;
let state: BattleStageState | null = null;
let cursor = 0, cumulative = 0, seq = 0;
const scene = new BattleScene({ read: () => state, image: (id) => {
  const r = rows.get(id);
  return r?.asset ? { url: `/assets/${r.asset}`, frames: r.frames } : null;
} });
const game = new Phaser.Game({ type: Phaser.AUTO, parent: 'stage', width, height, backgroundColor: 0xdddddd, banner: false, render: { preserveDrawingBuffer: true }, audio: { noAudio: true }, scene: [scene] });
const advance = (until: number) => {
  while (cursor + 1e-5 < until) {
    const dt = Math.min(1000 / 60, until - cursor);
    cursor += dt;
    cumulative += dt;
    game.step(cumulative, dt);
  }
};
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
(window as any).auditBattle = {
  ready: () => scene.sys.isActive(),
  async start(actorArt: string, targetArt: string) {
    game.loop.sleep();
    const enemyAttack = actorArt.startsWith('enemy_');
    const ally = enemyAttack ? targetArt : actorArt;
    const enemy = enemyAttack ? actorArt : targetArt;
    const actor = enemyAttack ? 'enemy' : 'ally';
    const target = enemyAttack ? 'ally' : 'enemy';
    const combatants = [{ id: 'ally', side: 'ally' }, { id: 'enemy', side: 'enemy' }];
    const battle = { combatants } as unknown as BattleState;
    const unit = (id: 'ally' | 'enemy', art: string, x: number) => ({ id, side: id, art, mirrored: mirrored(art, id), feet: { x, y: 390 }, width: 320, height: 320, down: false, aimable: false, statuses: [], corruption: 0 });
    const fx = { floaters: [], banner: null, shake: false, shakeAt: 0 };
    state = { active: true, units: [unit('ally', ally, 250), unit('enemy', enemy, 650)], reduce: false, step: { key: `idle-${seq}`, at: performance.now(), fx, motion: stepMotion(battle, [], false), enter: false, shown: 0 } };
    for (let i = 0; i < 40; i++) {
      advance(cursor + 50);
      await pause(25);
      if (i >= 15 && !scene.load.isLoading() && scene.load.list.size === 0) break;
    }
    const ev = [{ type: 'turn', actor }, { type: 'use', actor, skillId: null, ultimate: false }, { type: 'damage', actor, target, amount: 60, crit: false, mult: 1, skillId: null, absorbed: 0, element: 'METAL' }] as BattleEvent[];
    const motion = stepMotion(battle, ev, false);
    cursor = -1;
    const time = performance.now();
    state.step = { key: `attack-${++seq}`, at: time, fx, motion, enter: false, shown: 0, fresh: true };
    return motion.beats[0];
  },
  frame(at: number) {
    const original = Object.getOwnPropertyDescriptor(performance, 'now');
    const timestamp = state!.step!.at;
    try {
      while (cursor + 1e-5 < at) {
        const next = Math.min(at, cursor + 1000 / 60);
        Object.defineProperty(performance, 'now', { configurable: true, value: () => timestamp + next });
        advance(next);
      }
      return game.canvas.toDataURL();
    } finally {
      if (original) Object.defineProperty(performance, 'now', original);
      else Reflect.deleteProperty(performance, 'now');
    }
  },
};
