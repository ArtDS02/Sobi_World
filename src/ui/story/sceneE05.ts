// E05 · One weight less: young roots slip out of the black knot, the colossus shoulders the trunk and the island breathes.
import { createActs, ICE, MINT, PURPLE } from './actKit';
import { type MakePainter } from './painter';
import { createStage } from './stageKit';

export const paintE05: MakePainter = (input) => {
  const k = createStage(input);
  const act = createActs(k);

  return k.film({
    seq: 24,
    starts: [0, 6, 12],
    dust: ICE,
    bloom: ICE,
    draw(shot) {
      const p = k.progress();
      if (shot === 0) {
        k.frame('stone', 1.125, 779, 492, -0.09, 48);
        k.glow(638, 563, 313, PURPLE, 0.21 * (1 - k.e(0.45, 4.2)));
        k.glow(701, 554, 362, MINT, 0.21 * k.e(2, 5));
        act.sparks(702, 520, MINT, 0.28 * k.e(2.28, 4.08), 153);
      } else if (shot === 1) {
        k.frame('isle', 1.042, 784, 487, 0.113);
        k.glow(806, 361, 350, MINT, p * 0.52);
        k.live('boss', 766, 678 - 32 * p, 514, 0.022);
        act.sparks(792, 552, ICE, k.e(0.28, 3.42), 307);
      } else act.prize(5, 'isle', 'log');
    },
  });
};
