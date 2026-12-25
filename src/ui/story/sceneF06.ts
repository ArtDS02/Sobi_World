// F06 · The signal of the herd: Loi Duong stands in the wind for the sleepers, spends the last bolt on the chain, and each herd answers.
// Unlike the video, everyone stands on the landing and its path instead of on the clouds.
import { createActs, GOLD, ICE, SHARD_LIGHT } from './actKit';
import { type MakePainter } from './painter';
import { createStage } from './stageKit';

export const paintF06: MakePainter = (input) => {
  const k = createStage(input);
  const act = createActs(k);
  const ram = (x: number, y: number, w: number, a: number) => {
    k.live('thunder', x, y, w, 0.02 * k.wave(2), a);
    k.glow(x, y - w * 0.28, w * 0.88, SHARD_LIGHT[5], 0.16 * a);
  };

  return k.film({
    seq: 30,
    starts: [0, 6, 12],
    dust: ICE,
    bloom: GOLD,
    draw(shot) {
      if (shot === 0) {
        k.frame('chain', 1.62, 420, 560, 0.1);
        act.darken(0.21);
        ram(430, 585, 300, 1);
        act.huddle('sleep', 190, 668, 114);
        k.leaves(7);
      } else if (shot === 1) {
        k.frame('chain', 1.12, 832, 451, -0.103);
        ram(448, 582, 344, 1);
        act.strand(411, 307, 1094, 446, ICE, k.e(0.16, 2.1), 93, 12);
        for (let j = 2; j >= 0; j--) k.run('pig', 585 - j * 143, 520, 118, 0.3 + j * 0.44, 4.61 + j * 0.39, 880);
        k.glow(474, 310, 301, ICE, k.pulse(2.58, 0.94));
      } else {
        k.frame('chain', 1.25, 627, 459, 0.12);
        ram(448, 582, 330, 1 - k.e(1.19, 4.36));
        for (const j of [-1, 1]) {
          act.strand(500, 380, 660 + j * 286, 230, ICE, k.e(0.41, 2.74), 60 * j, 11);
          k.star(660 + j * 286, 230, 26, ICE, k.e(1, 3.87));
        }
        act.huddle('sleep', 225, 690, 124);
      }
      k.tint('#ffb458', 0.081); // the light of a memory
    },
  });
};
