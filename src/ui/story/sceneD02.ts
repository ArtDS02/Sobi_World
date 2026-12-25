// D02 · One hammer too many: a copper nail trembles in an idle basket; high above, the drake strikes and something answers.
import { createActs, GOLD, ICE, PURPLE } from './actKit';
import { type MakePainter } from './painter';
import { createStage } from './stageKit';

export const paintD02: MakePainter = (input) => {
  const k = createStage(input);
  const act = createActs(k);

  return k.film({
    seq: 11,
    starts: [0, 6],
    dust: GOLD,
    bloom: ICE,
    draw(shot) {
      if (shot === 0) {
        k.frame('hammer', 1.028, 924, 455, 0.129, 114);
        k.glow(1029, 394, 448, GOLD, k.pulse(3.83));
        act.sparks(1056, 418, GOLD, k.pulse(3.89, 0.66), 134);
      } else {
        k.frame('peak', 1.04, 728, 468, 0.205);
        act.swing('drake', 837, 700, 703);
        k.glow(887, 422, 248, PURPLE, k.pulse(3.83));
      }
    },
  });
};
