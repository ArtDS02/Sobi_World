// H01 · One jar of light, one white night: the thread of the lake and the lamp line were one; the town closes the valve.
import { createActs, GOLD, ICE, PURPLE, ROSE } from './actKit';
import { type MakePainter } from './painter';
import { createStage } from './stageKit';

export const paintH01: MakePainter = (input) => {
  const k = createStage(input);
  const act = createActs(k);

  return k.film({
    seq: 39,
    starts: [0, 6, 13],
    dust: ICE,
    bloom: ICE,
    draw(shot) {
      if (shot === 0) {
        k.frame('lamp', 1.03, 824, 451, 0.116, 63);
        act.strand(778, 581, 1231, 490, PURPLE, k.e(0.48, 2.46), 103, 8);
        k.glow(1330, 399, 399, GOLD, k.e(1.49, 3.24));
        k.back('night', k.e(3.17, 4.87));
        k.glow(1171, 449, 271, PURPLE, k.pulse(4.84, 0.62));
      } else if (shot === 1) {
        k.frame('lamp', 1.17, 745, 416, 0.113, -226);
        act.darken(0.22);
        k.glow(425, 305, 229, ROSE, k.pulse(1.52));
        k.glow(1326, 411, 392, GOLD, k.e(0.64, 2.18));
        k.back('valley', k.e(2.16, 3.81));
        const awake = k.e(3.88, 4.47);
        k.live('sleep', 861, 624, 459, 0, k.e(2.54, 3.73) * (1 - awake));
        k.live('pig', 861, 624, 459, 0, awake);
        act.strand(0, 518, 793, 534, PURPLE, k.e(2.18, 3.69), 135, 5);
      } else {
        k.frame('lamp', 1.13, 828, 433, -0.086);
        act.darken(0.38 * k.progress());
        k.back('night', k.e(1.84, 3.62));
        act.strand(0, 481, 1123, 499, PURPLE, 1 - k.e(1.94, 4.76), 103, 6);
        k.glow(1186, 391, 308, GOLD, 0.36);
        k.star(375, 218, 12, ICE, k.pulse(5, 0.9));
      }
    },
  });
};
