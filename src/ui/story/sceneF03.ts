// F03 · A harbour for those who come late: the whale bends the tide for the last boat; half a spiral stays on the bell.
import { GOLD, ICE } from './actKit';
import { type MakePainter } from './painter';
import { createStage } from './stageKit';

export const paintF03: MakePainter = (input) => {
  const k = createStage(input);

  return k.film({
    seq: 18,
    starts: [0, 6, 12],
    dust: [ICE, ICE, 'bubbles'],
    bloom: GOLD,
    draw(shot) {
      if (shot === 0) {
        k.frame('tide', 1.054, 777, 463, -0.039, -30);
        k.glow(1165, 437, 114, GOLD, 0.28 + 0.044 * k.wave(3.1));
        k.glow(1265, 248, 338, GOLD, 0.11 + 0.09 * k.wave(1.61));
      } else if (shot === 1) {
        k.frame('harbor', 1.026, 790, 458, 0.056, -62);
        k.glow(692, 493, 144, GOLD, 0.19 + 0.045 * k.wave(4.1));
        k.glow(529, 207, 196, GOLD, 0.21 + 0.28 * k.pulse(2.83, 0.89));
        k.glow(207, 238, 180, GOLD, 0.32 * k.pulse(4.17, 0.91));
      } else {
        k.frame('stairs', 1.115, 802, 441, -0.089, 47);
        k.glow(1372, 291, 267, GOLD, 0.41 * k.pulse(1, 0.7));
        k.back('bell', k.e(1.61, 3.86));
        k.glow(886, 642, 213, GOLD, 0.32 * k.e(3.13, 4.3));
      }
      k.tint('#ffb458', 0.081); // the light of a memory
    },
  });
};
