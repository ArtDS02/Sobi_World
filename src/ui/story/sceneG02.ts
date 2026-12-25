// G02 · The second fall: a dark shard strikes the world, its light turns the animals; one pair of horns keeps its own beat.
// Unlike the video, the crowd stands in staggered rows instead of three copies on top of each other.
import { createActs, GOLD, ICE, PURPLE, SHARD_LIGHT } from './actKit';
import { type MakePainter } from './painter';
import { createStage } from './stageKit';

const HERD = ['hedgehog', 'frog', 'wolf', 'toad', 'mossling'];

export const paintG02: MakePainter = (input) => {
  const k = createStage(input);
  const act = createActs(k);

  return k.film({
    seq: 13,
    starts: [0, 6, 12, 18],
    dust: GOLD,
    bloom: ICE,
    draw(shot) {
      if (shot === 0) {
        k.frame('space', 1.026, 814, 443, 0.115);
        k.back('hollow', k.e(2.9, 4.75));
        const v = k.e(0.2, 3.1);
        act.pebble(315 + 512 * v, 70 + 569 * v, 126, 1 - k.e(3.05, 3.9));
        k.glow(820, 554, 772, PURPLE, k.pulse(3.28, 0.62));
      } else if (shot === 1) {
        k.frame('seed', 1.14, 870, 442, 0.137);
        act.darken(0.51 * k.e(0.1, 2));
        act.strand(778, 657, 927, 347, PURPLE, k.e(0, 1.63), 97, 17);
        k.live('wolf', 955 + 363 * k.progress(), 680, 413, -0.03, k.e(1, 2.2), true, '#54239370');
        k.live('wolf', 556, 674, 192, 0, k.e(1, 2.2), true);
        k.glow(831, 463, 323, PURPLE, k.pulse(2.4, 0.71));
      } else if (shot === 2) {
        k.frame('woods', 1.13, 774, 450, 0.08, -115);
        const p = k.progress();
        for (let j = 0; j < 3; j++) act.crowd(HERD, 130 - (j % 2) * 120 + 65 * p, 430 + j * 118, 8, 236, '#3d174e99', j * 2);
        k.live('thunder', 833, 713, 390, 0.02 * k.wave(2));
        k.glow(833, 604, 343, SHARD_LIGHT[5], 0.16);
        k.glow(815, 375, 202, GOLD, 0.38 + 0.3 * k.wave(4));
      } else {
        k.frame('first', 1.25, 765, 457, -0.242);
        k.glow(796, 384, 522, GOLD, k.pulse(2.7, 1.5));
        act.sparks(815, 456, GOLD, 0.94, 409);
        k.leaves(4);
      }
    },
  });
};
