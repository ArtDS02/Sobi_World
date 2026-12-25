// D05 · The island breathes: the tide runs through three cracks, then the ground lifts, held by the black roots.
import { createActs, GOLD, ICE, PURPLE } from './actKit';
import { type MakePainter } from './painter';
import { createStage } from './stageKit';

export const paintD05: MakePainter = (input) => {
  const k = createStage(input);
  const act = createActs(k);

  return k.film({
    seq: 23,
    starts: [0, 6],
    dust: GOLD,
    bloom: ICE,
    draw(shot) {
      if (shot === 0) {
        k.frame('isle', 1.51, 789, 554, -0.147, 115);
        k.glow(745, 643, 266, ICE, 0.12 + 0.085 * k.wave(1.89));
      } else {
        k.frame('reef', 1.24, 804, 501, -0.207, 34);
        act.darken(0.095 * k.e(0.8, 3.6));
        k.glow(764, 484, 276, PURPLE, 0.135 + 0.07 * k.wave(1.76));
      }
    },
  });
};
