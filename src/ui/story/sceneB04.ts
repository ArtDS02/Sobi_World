// B04 · Steps in the clouds: worn stone steps above the blue, then a broken gate post with half a spiral.
import { GOLD } from './actKit';
import { type MakePainter } from './painter';
import { createStage } from './stageKit';

export const paintB04: MakePainter = (input) => {
  const k = createStage(input);

  return k.film({
    seq: 5,
    starts: [0, 6],
    dust: GOLD,
    bloom: GOLD,
    draw(shot) {
      if (shot === 0) {
        k.frame('sky', 1.48, 697, 521, 0.048, 102);
        k.glow(720, 471, 206, GOLD, 0.16 * k.pulse(3.8, 1.1));
      } else {
        k.frame('sky', 1.22, 958, 420, -0.192, 110);
        k.glow(1386, 228, 385, GOLD, k.pulse(1.32));
        k.leaves(7);
      }
    },
  });
};
