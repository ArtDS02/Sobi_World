// G03 · A road between two rows of shields: people and beasts hold the bridge, then carry home the one that fell.
// Unlike the video, the shields are held instead of hanging in the air, and the fallen wolf rests on the ground, not on a log.
import { createActs, GOLD, ICE, ROSE } from './actKit';
import { abs, PI, sin, type MakePainter } from './painter';
import { createStage } from './stageKit';

export const paintG03: MakePainter = (input) => {
  const k = createStage(input);
  const act = createActs(k);
  /** A little one running up the bridge. */
  const runUp = (x: number, from: number) => {
    const v = k.e(from, from + 5.4);
    k.live('pig', x + 980 * v, 800 - 230 * v - 9 * abs(sin(v * PI * 8)), 150 - 62 * v);
  };

  return k.film({
    seq: 17,
    starts: [0, 6, 12],
    dust: GOLD,
    bloom: ICE,
    draw(shot) {
      if (shot === 0) {
        k.frame('burn', 1.24, 613, 447, -0.216, 70);
        k.glow(207, 478, 500, '#ff691a', 0.61 + 0.14 * k.wave(4));
        act.sparks(300, 415, ROSE, 0.95, 301);
      } else if (shot === 1) {
        k.frame('bridge', 1.12, 883, 484, -0.084, -78);
        act.darken(0.24);
        for (let j = 2; j >= 0; j--) {
          const [x, y, w] = [420 + 210 * j, 640 - 52 * j, 128 - 14 * j];
          k.live('wolf', x + w * 1.05, y + 6, w * 1.3);
          k.standing(j % 2 ? 'bi' : 'so', x, y, w);
          k.cutout('shield', x - w * 0.24, y - w * 0.12, w * 0.74, -0.08);
        }
        for (let j = 0; j < 3; j++) runUp(193 - 165 * j, 0.1 + j * 0.1);
        k.leaves(7);
      } else {
        k.frame('burn', 1.44, 946, 521, 0.125, 158);
        const tow = k.e(2.1, 5.9) * 300;
        const calm = k.e(1.2, 3.6);
        k.standing('wolf', 700 + tow, 700, 300, -0.1 * (1 - calm), 1, false, '#69338977');
        k.glow(690 + tow, 610, 230, GOLD, 0.5 * calm);
        act.strand(800 + tow, 590, 960 + tow, 560, GOLD, 0.93, 24, 11);
        k.live('wolf', 1068 + tow, 690, 353, k.pulse(1.82) * -0.17);
        act.sparks(690 + tow, 600, GOLD, 0.47 * calm, 150);
      }
    },
  });
};
