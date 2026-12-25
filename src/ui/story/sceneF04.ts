// F04 · A gap in the row: Thiet Giap lays down a shield for the little ones, holds the gate for the slowest, and turns to bronze.
// Unlike the video, the first shield lies on the planks and the others stand on the paving: none hangs in the air.
import { createActs, GOLD, PURPLE } from './actKit';
import { abs, PI, sin, type MakePainter } from './painter';
import { createStage } from './stageKit';

export const paintF04: MakePainter = (input) => {
  const k = createStage(input);
  const act = createActs(k);

  return k.film({
    seq: 22,
    starts: [0, 6, 12],
    dust: GOLD,
    bloom: GOLD,
    draw(shot) {
      if (shot === 0) {
        k.frame('bridge', 1.16, 779, 503, 0.069, 145);
        k.live('boar', 500, 640, 430, 0.02 * k.wave(2));
        act.lying('shield', 905, 705, 250);
        for (let j = 2; j >= 0; j--) {
          const v = k.e(0.36 + j * 0.45, 4.6 + j * 0.45);
          k.live('pig', 560 - 120 * j + 640 * v, 730 - 190 * v * v - 10 * abs(sin(v * PI * 7)), 132 - 50 * v);
        }
      } else if (shot === 1) {
        k.frame('gate', 1.06, 827, 524, 0.103);
        act.darken(0.28);
        for (let j = 0; j < 3; j++) k.standing('shield', 330 + j * 170 - 70 * k.progress(), 742 + j * 14, 176, -0.12);
        act.strand(1490, 369, 1130, 600, PURPLE, 0.88, 109, 11);
        k.live('boar', 940, 768, 430, 0.02 * k.wave(2));
        act.march('so', 760, 822, 128, 560);
      } else {
        k.frame('ruins', 1.21, 863, 476, 0.162);
        k.standing('stone', 1088, 641, 270);
        k.live('boar', 633, 664, 527, 0, 1, false, '#807168be');
        k.glow(889, 463, 478, GOLD, 0.45 + 0.12 * k.wave(2));
        act.sparks(886, 489, GOLD, 0.79);
      }
      k.tint('#ffb458', 0.081); // the light of a memory
    },
  });
};
