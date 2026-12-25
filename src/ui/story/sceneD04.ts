// D04 · Where did the keeper go: a swaying lamp and a mossed bronze print; an empty armour still commands the stone arm with the shield.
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
      if (shot === 0) {
        k.frame('gate', 1.041, 824, 493, 0.133, 121);
        k.glow(455, 321, 342, GOLD, 0.34 + 0.1 * k.wave(3));
        k.leaves(4);
      } else {
        k.frame('hall', 1.08, 823, 465, 0.12);
        const order = k.e(1.25, 3.2);
        k.standing('keeper', 640, 720 - 14 * k.e(2.6, 4.2), 560, -0.03 * k.e(2.6, 4.2));
        k.live('armor', 1238, 650, 250, -0.047, k.e(0.61, 3.07));
        act.strand(1206, 492, 800, 585, PURPLE, order, 90);
        k.glow(800, 585, 190, PURPLE, 0.3 * k.e(2.4, 3.8));
      }
    },
  });
};
