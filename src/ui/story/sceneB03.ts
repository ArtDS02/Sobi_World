// B03 · A bell under the water: the fish swim past the glass, then a drowned step and a bell with a piglet on its handle.
import { createActs, GOLD } from './actKit';
import { type MakePainter } from './painter';
import { createStage } from './stageKit';

export const paintB03: MakePainter = (input) => {
  const k = createStage(input);
  const act = createActs(k);

  return k.film({
    seq: 4,
    starts: [0, 6],
    dust: 'bubbles',
    bloom: GOLD,
    draw(shot) {
      if (shot === 0) {
        k.frame('sea', 1.035, 800, 450, 0.023, 11);
        act.swim('turtle', 803, 287, 195, 28, 0.7);
        act.school('butterfly', 817, 440, 42);
        act.swim('parrot', 355, 680, 211, 34, 2.3);
        k.glow(1202, 410, 438, GOLD, 0.18 * k.e(3, 6));
      } else {
        k.frame('bell', 1.017, 833, 442, 0.047, -22);
        k.glow(893, 658, 355, GOLD, 0.16 + 0.26 * k.pulse(1.51, 0.7));
        act.swim('tang', 181, 198, 98, 31, 0.54);
      }
    },
  });
};
