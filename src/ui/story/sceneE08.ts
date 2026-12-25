// E08 · Low lamps by the road: the eater gives back its lights, the townsfolk lower their lamps, the Light shard lies still.
import { createActs, GOLD, ICE, PURPLE } from './actKit';
import { abs, PI, sin, type MakePainter } from './painter';
import { createStage } from './stageKit';

export const paintE08: MakePainter = (input) => {
  const k = createStage(input);
  const act = createActs(k);

  return k.film({
    seq: 36,
    starts: [0, 6, 12],
    dust: ICE,
    bloom: ICE,
    draw(shot) {
      if (shot === 0) {
        k.frame('arena', 1.08, 802, 442, 0.116);
        k.live('boss', 875, 665, 627, -0.082 * k.progress());
        act.strand(806, 412, 1286, 249, PURPLE, 1 - k.e(0.28, 2.48), 188, 9);
        for (let j = 0; j < 9; j++) {
          const z = k.e(0.38 + 0.23 * j, 4.05 + 0.17 * j);
          k.star(661 - 375 * z + 216 * z * sin(j), 491 - z * (202 + 23 * j), 14 + (j % 5), GOLD, sin(z * PI));
        }
        k.glow(598, 415, 275, GOLD, k.pulse(2.6, 0.9));
      } else if (shot === 1) {
        k.frame('clock', 1.157, 732, 423, -0.128, 106);
        for (let j = 0; j < 5; j++) {
          const x = 213 + j * 275;
          const y = 319 + 201 * k.e(0.21 + j * 0.45, 2 + j * 0.44) + 83 * abs(2 - j);
          k.cutout('lantern', x, y, 81 + 31 * abs(2 - j), 0.03 * k.wave(3, j));
          k.glow(x, y - 83, 263, GOLD, k.e(1.21 + j * 0.57, 2.21 + j * 0.57));
        }
        act.march('so', 616, 711, 129, 337);
        act.march('bi', 453, 736, 121, 321);
      } else act.prize(8, 'lamp', 'lantern');
    },
  });
};
