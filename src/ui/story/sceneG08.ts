// G08 · The tune that cannot wait: eight calls laid over each other hurry at the same spot, and a lock turns by itself.
import { createActs, GOLD, ICE, PURPLE, SHARD_LIGHT } from './actKit';
import { cos, sin, TAU, type MakePainter } from './painter';
import { createStage } from './stageKit';

/** The last note comes too early: the voice does not wait for an answer. */
const HURRIED = [0, 0.54, 0.87, 1.14];
const RISE = [0, -48, -24, 32];

export const paintG08: MakePainter = (input) => {
  const k = createStage(input);
  const act = createActs(k);

  return k.film({
    seq: 37,
    starts: [0, 6, 12, 18],
    dust: GOLD,
    bloom: ICE,
    draw(shot) {
      if (shot === 0) {
        k.frame('chart', 1.121, 792, 442, 0.078);
        act.darken(0.35);
        for (let j = 0; j < 8; j++) act.gem(j + 1, 811 + 374 * cos((TAU * j) / 8), 436 + 209 * sin((TAU * j) / 8), 124, k.e(0.3 + 0.36 * j, 0.69 + 0.36 * j));
        act.pebble(803, 556, 194, 1);
        for (const at of [1.4, 4.1]) act.notes(660, 307, at, 98, PURPLE, HURRIED);
      } else if (shot === 1) {
        k.frame('chart', 1.29, 810, 423, 0.131, -82);
        act.darken(0.61);
        const apart = 54 * (1 - k.e(1.13, 4.13));
        SHARD_LIGHT.forEach((c, j) => {
          const y = 409 + (j - 3.5) * apart;
          RISE.forEach((rise, l) => {
            k.star(584 + 140 * l, y + rise, 10, c, 0.83);
            if (l < 3) act.strand(584 + 140 * l, y + rise, 724 + 140 * l, y + RISE[l + 1]!, c, 0.69, 5, 2);
          });
        });
        k.star(1150, 438, 18, GOLD, k.pulse(4.54, 0.42));
      } else if (shot === 2) {
        k.frame('wood', 1.04, 837, 456, 0.176);
        k.cutout('hand', 819, 1159 - 154 * k.progress(), 553, -0.011 * k.wave(3));
        act.notes(533, 282, 2.15, 153, GOLD, [0, 0.54, 0.87]);
        k.star(992, 302, 24, PURPLE, k.pulse(3.41, 0.43));
        k.glow(814, 534, 317, PURPLE, k.pulse(3.29, 0.38));
      } else {
        k.frame('gate', 1.04, 800, 425, 0.165);
        act.seal(8, 0.39 * k.e(2.04, 3.26));
        act.strand(798, 367, 802, 477, PURPLE, k.e(2.19, 3.81), 13, 8);
      }
    },
  });
};
