// D07 · Where the night got caught: young animals that cannot sleep, and a skein of night pulled east over the lake.
import { createActs, GOLD, ICE, PURPLE } from './actKit';
import { type MakePainter } from './painter';
import { createStage } from './stageKit';

export const paintD07: MakePainter = (input) => {
  const k = createStage(input);
  const act = createActs(k);

  return k.film({
    seq: 31,
    starts: [0, 6],
    dust: GOLD,
    bloom: ICE,
    draw(shot) {
      if (shot === 0) {
        k.frame('arena', 1.019, 790, 497, 0.161);
        k.live('toad', 530, 617, 307, 0.05 * k.wave(2));
        k.live('pig', 822, 688, 249, 0, 1, true, '#7c6cb253');
        k.live('hedgehog', 1097, 643, 209);
        act.strand(182, 693, 1459, 709, PURPLE, 0.4, 29);
      } else {
        k.frame('timer', 1.162, 783, 432, -0.152, 129);
        const end = k.e(-0.65, 3.39);
        for (let j = 0; j < 4; j++) act.strand(0, 260 + 65 * j, 1642 * end, 575 - 23 * j, PURPLE, 0.69, 201 - j * 38, 4);
        k.star(1569 * end, 435, 20, PURPLE);
        k.floating('moth', 365 + 560 * k.progress(), 382, 351, 0.09 * k.wave(4));
      }
    },
  });
};
