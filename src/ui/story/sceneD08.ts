// D08 · The hour with no shadows: the clock stopped at dusk under a lamp post; a pipe wrapped in black thread leaves town.
import { createActs, GOLD, ICE, PURPLE } from './actKit';
import { type MakePainter } from './painter';
import { createStage } from './stageKit';

export const paintD08: MakePainter = (input) => {
  const k = createStage(input);
  const act = createActs(k);

  return k.film({
    seq: 35,
    starts: [0, 6],
    dust: GOLD,
    bloom: ICE,
    draw(shot) {
      if (shot === 0) {
        k.frame('clock', 1.015, 943, 415, 0.14, 61);
        act.darken(0.17);
        k.glow(1522, 362, 190, GOLD, 0.38 + 0.13 * k.wave(5)); // the painted street lamp; the video pastes a second one over the fountain
        k.leaves(4);
      } else {
        k.frame('lamp', 1.27, 765, 534, 0.096, -233);
        act.darken(0.46);
        act.strand(1283, 560, 70, 632, PURPLE, k.e(0.25, 2.23), 54, 9);
        k.star(1282 - 1142 * k.e(0.47, 4.69), 587 + 28 * k.wave(3), 13, PURPLE);
        k.glow(1280, 391, 258, GOLD, 0.23);
      }
    },
  });
};
