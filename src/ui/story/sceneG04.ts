// G04 · Two halves of one stair: the way from the garden to the sea is torn in two; the halves of the spiral still fit.
import { createActs, GOLD, ICE, PURPLE } from './actKit';
import { type MakePainter } from './painter';
import { createStage } from './stageKit';

export const paintG04: MakePainter = (input) => {
  const k = createStage(input);
  const act = createActs(k);

  return k.film({
    seq: 21,
    starts: [0, 6, 12, 18],
    dust: ICE,
    bloom: ICE,
    draw(shot) {
      if (shot === 0) {
        k.frame('stairs', 1.033, 820, 435, 0.061);
        act.march('so', 560, 690, 105, 300);
        act.march('bi', 455, 730, 103, 290);
        act.flight('butterfly', 694 + 271 * k.progress(), 377, 63);
        k.leaves(7);
      } else if (shot === 1) {
        k.frame('stairs', 1.094, 820, 435, 0.021);
        act.strand(97, 77, 813, 541, PURPLE, k.e(0.21, 1.92), 125, 23);
        act.strand(1492, 155, 813, 541, GOLD, k.e(0.32, 1.94), -83, 20);
        k.glow(816, 513, 402, PURPLE, 0.47 * k.pulse(2.21, 0.64));
        k.glow(815, 506, 733, GOLD, k.pulse(2.87, 0.77));
        k.back('break', k.e(2.46, 4.55));
        act.sparks(773, 502, GOLD, 0.74, 318);
      } else if (shot === 2) {
        k.frame('break', 1.115, 783, 449, -0.111);
        k.glow(759, 411, 352, GOLD, 0.59);
      } else {
        k.frame('stairs', 1.64, 803, 523, 0.235);
        k.back('bell', 0.55 * (1 - k.e(0.2, 2.78)));
        k.glow(798, 535, 301, GOLD, k.pulse(2.82, 0.9));
        act.seed(809, 533, 22, k.e(1.89, 3.15));
        k.leaves(4);
      }
    },
  });
};
