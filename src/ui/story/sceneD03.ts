// D03 · Footprints to the sea: bean-shaped prints run to the water; a violet arm drags the bell into the bay.
import { createActs, GOLD, ICE } from './actKit';
import { type MakePainter } from './painter';
import { createStage } from './stageKit';

export const paintD03: MakePainter = (input) => {
  const k = createStage(input);
  const act = createActs(k);

  return k.film({
    seq: 15,
    starts: [0, 6],
    dust: ICE,
    bloom: ICE,
    draw(shot) {
      const p = k.progress();
      if (shot === 0) {
        k.frame('shore', 1.27, 750, 524, -0.197, 120);
        act.steps(473, 784, 7, 85, -55, 0.66);
      } else {
        k.frame('shore', 1.12, 1043, 451, 0.19, 156);
        k.live('kraken', 1410 - 157 * p, 496, 419, 0.038 * k.wave(2));
        k.glow(1268, 664, 122, GOLD, 0.17 * k.e(2.6, 4.5));
        k.glow(1152, 451, 241, GOLD, k.pulse(1.32));
        act.steps(701, 718, 4, 69, -53);
      }
    },
  });
};
