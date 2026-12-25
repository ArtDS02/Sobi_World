// G06 · The places left empty: nine bowls by the fire, guardians who became a wood and a stone, and a second meal wrapped in a scarf.
// Unlike the video, the child's leaf boat floats on the brook, not on the planks of the bridge.
import { createActs, GOLD, ICE } from './actKit';
import { type MakePainter } from './painter';
import { createStage } from './stageKit';

const SLEEPERS = ['bloom', 'crab', 'whale', 'boar', 'turtle'] as const;

export const paintG06: MakePainter = (input) => {
  const k = createStage(input);
  const act = createActs(k);

  return k.film({
    seq: 29,
    starts: [0, 6, 12, 18],
    dust: GOLD,
    bloom: ICE,
    draw(shot) {
      if (shot === 0) {
        k.frame('table', 1.13, 865, 508, -0.1, -36);
        k.glow(280, 403, 384, '#ff9924', 0.34 + 0.1 * k.wave(3));
        k.glow(1350, 477, 311, ICE, k.e(1.12, 3.91) * 0.38);
      } else if (shot === 1) {
        k.frame('lake', 1.116, 887, 470, -0.102);
        SLEEPERS.forEach((name, j) => k.live(name, 289 + j * 258, 610 + 72 * (j % 2), 248, 0, 1 - k.e(0.67 + j * 0.51, 3.57 + j * 0.54)));
        k.standing('oak', 383, 632, 460, 0, k.e(0.98, 3.98));
        k.standing('boulder', 1097, 647, 291, 0, k.e(1.79, 4.7));
        act.sparks(741, 523, GOLD, 0.86, 357);
      } else if (shot === 2) {
        k.frame('town', 1.12, 820, 484, 0.063, -118);
        k.back('bridge', k.e(0.38, 2.74));
        k.standing('bi', 872, 640, 138, 0, k.e(1.92, 2.87));
        k.cutout('leaf', 1290 + 90 * k.progress(), 610 + 5 * k.wave(1.6), 74, 1.2 + 0.08 * k.wave(1.3), k.e(2.38, 3.11));
        k.leaves(8);
      } else {
        k.frame('parcel', 1.043, 816, 465, 0.154, -89);
        k.glow(744, 454, 313, GOLD, 0.29 + 0.08 * k.wave(1.63));
        act.treeCorner();
      }
    },
  });
};
