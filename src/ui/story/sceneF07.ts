// F07 · A dream left open: Da Mac hands the last thread to a sleeper, weaves its own shadow into the net, and a sleeper hums.
import { createActs, GOLD, ICE, PURPLE, SHARD_LIGHT } from './actKit';
import { type MakePainter } from './painter';
import { createStage } from './stageKit';

export const paintF07: MakePainter = (input) => {
  const k = createStage(input);
  const act = createActs(k);

  return k.film({
    seq: 34,
    starts: [0, 6, 12],
    dust: GOLD,
    bloom: GOLD,
    draw(shot) {
      if (shot === 0) {
        k.frame('night', 1.091, 894, 457, 0.073, -121);
        k.live('octopus', 518, 586, 393, 0.02 * k.wave(2));
        k.glow(518, 476, 346, SHARD_LIGHT[6], 0.16);
        act.strand(621, 471, 1126, 471, ICE, 1, 155, 4);
        k.star(677 + 437 * k.progress(), 466 + k.wave(2) * 26, 16, ICE);
      } else if (shot === 1) {
        k.frame('valley', 1.133, 813, 464, 0.139);
        for (let j = 0; j < 8; j++) act.strand(810 + j * 9, 520, 116 + j * 196, j % 2 ? 815 : 139, j % 2 ? PURPLE : ICE, 0.88, 111, 4);
        k.live('octopus', 811, 659, 431, 0.05 * k.wave(2), 1 - k.e(2.2, 5.53));
        k.glow(819, 459, 385, PURPLE, k.progress());
      } else {
        k.frame('night', 1.115, 1039, 414, 0.13, 157);
        k.glow(1195, 445, 415, GOLD, 0.4 + 0.16 * k.wave(2.4));
        act.notes(502, 387, 3, 118, ICE, [0, 0.54, 0.87]);
        k.star(851, 406, 10, ICE, k.e(5.56, 6.57) * 0.28);
      }
      k.tint('#ffb458', 0.081); // the light of a memory
    },
  });
};
