// E07 · The first yawn: the moth leaves the hourglass, weaves back enough night for the young, and the Dark shard falls.
import { createActs, GOLD, ICE } from './actKit';
import { type MakePainter } from './painter';
import { createStage } from './stageKit';

export const paintE07: MakePainter = (input) => {
  const k = createStage(input);
  const act = createActs(k);

  return k.film({
    seq: 32,
    starts: [0, 6, 12],
    dust: GOLD,
    bloom: ICE,
    draw(shot) {
      const p = k.progress();
      if (shot === 0) {
        k.frame('timer', 1.18, 795, 412, -0.168);
        k.floating('boss', 832 - 870 * k.e(0.35, 5.36), 601 - 432 * p, 483, 0.21 * k.wave(3));
        k.glow(805, 437, 147, GOLD, k.e(1.28, 3.46));
        k.star(805, 441 + 183 * k.e(2.52, 3.69), 18, GOLD, k.pulse(3.42, 0.73));
      } else if (shot === 1) {
        k.frame('night', 1.04, 798, 457, 0.105, 123);
        k.floating('boss', 397 + 201 * p, 481 - 143 * p, 357, 0.095 * k.wave(2));
        for (let j = 0; j < 4; j++) act.strand(461, 342, 1058 + 129 * j, 496 + 22 * j, ICE, 0.63 * (1 - p), 192, 3);
        k.glow(1154, 428, 332, GOLD, 0.39 + 0.14 * k.wave(2.2));
      } else act.prize(7, 'timer', 'veil');
    },
  });
};
