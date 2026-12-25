// B02 · Ground that remembers: water fills two small footprints in the Garden and a sprout leans toward the pens.
import { createActs, GOLD, ICE } from './actKit';
import { type MakePainter } from './painter';
import { createStage } from './stageKit';

export const paintB02: MakePainter = (input) => {
  const k = createStage(input);
  const act = createActs(k);

  return k.film({
    seq: 3,
    starts: [0, 6],
    dust: ICE,
    bloom: GOLD,
    draw(shot) {
      if (shot === 0) {
        k.frame('bud', 1.67, 731, 629, 0.18, -107);
        act.steps(502, 745, 2, 73, -84, 0.75);
        act.drop(574, 650, 0.24, 1.15);
        act.drop(533, 726, 1.57, 2.27);
        act.drop(722, 663, 2.65, 3.39);
        k.glow(762, 639, 232, GOLD, k.e(3, 5));
      } else {
        k.frame('bud', 1.14, 785, 462, -0.113);
        k.back('seed', k.e(0.65, 2.64));
        k.glow(784, 537, 510, GOLD, k.pulse(1.65, 0.71));
        k.star(1117, 385, 20, GOLD, k.e(2.1, 3) * (0.57 + 0.4 * k.wave(2)));
        k.leaves(7);
      }
    },
  });
};
