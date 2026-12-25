// E06 · The way home: lightning leaves the leg ring, the flock answers, and one feather carries the Thunder shard.
import { createActs, GOLD, ICE, PURPLE } from './actKit';
import { type MakePainter } from './painter';
import { createStage } from './stageKit';

export const paintE06: MakePainter = (input) => {
  const k = createStage(input);
  const act = createActs(k);

  return k.film({
    seq: 28,
    starts: [0, 6, 12],
    dust: GOLD,
    bloom: ICE,
    draw(shot) {
      const p = k.progress();
      if (shot === 0) {
        k.frame('arena', 1.05, 783, 455, 0.128);
        k.live('boss', 812, 648, 702, -0.095 * k.e(1, 2));
        act.strand(904, 586, 1218 - 289 * p, 342, PURPLE, 1 - k.e(0.2, 3.57), 131, 10);
      } else if (shot === 1) {
        k.frame('chain', 1.19, 785, 424, -0.146, 132);
        act.swarm('sparrow', 6, 812, 384, 163, 123, 76);
        for (let j = 0; j < 3; j++) k.star(461 + 330 * j, 452 + 21 * j, 32, GOLD, k.pulse(0.85 + 0.75 * j, 0.53));
        k.floating('sparrow', 613 + 597 * p, 556, 185, 0.22 * k.pulse(3.8));
      } else act.prize(6, 'chain', 'feather');
    },
  });
};
