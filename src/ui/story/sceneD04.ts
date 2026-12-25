// D04 · Where did the keeper go: a swaying lamp and a mossed bronze print; an empty armour still holds up the shield.
import { createActs, GOLD, ICE, PURPLE } from './actKit';
import { type MakePainter } from './painter';
import { createStage } from './stageKit';

export const paintD04: MakePainter = (input) => {
  const k = createStage(input);
  const act = createActs(k);

  return k.film({
    seq: 19,
    starts: [0, 6],
    dust: GOLD,
    bloom: ICE,
    draw(shot) {
      const p = k.progress();
      if (shot === 0) {
        k.frame('gate', 1.041, 824, 493, 0.133, 121);
        k.glow(455, 321, 342, GOLD, 0.34 + 0.1 * k.wave(3));
        k.leaves(4);
      } else {
        k.frame('hall', 1.08, 823, 465, 0.12);
        k.standing('statue', 680, 667, 393);
        k.cutout('shield', 806, 542 - 112 * p, 228, 0.29 - 0.51 * p);
        k.live('armor', 1178, 622, 276, -0.047, k.e(0.61, 3.07));
        act.strand(1146, 482, 798, 379, PURPLE, k.e(1.25, 4));
        k.cutout('pillar', 203 + 142 * p, 916, 432);
      }
    },
  });
};
