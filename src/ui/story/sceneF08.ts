// F08 · A lamp for those behind: Quang Tru lets a butterfly choose its way, leaves the lamp, and the stone keeps a warning.
// Unlike the video, the lamp is set down on the bench and on the paving, and the stone stands on the ground, not on the fountain.
import { createActs, GOLD, SHARD_LIGHT } from './actKit';
import { type MakePainter } from './painter';
import { createStage } from './stageKit';

export const paintF08: MakePainter = (input) => {
  const k = createStage(input);
  const act = createActs(k);

  return k.film({
    seq: 38,
    starts: [0, 6, 12],
    dust: GOLD,
    bloom: GOLD,
    draw(shot) {
      if (shot === 0) {
        const p = k.progress();
        k.frame('clock', 1.09, 782, 473, 0.116);
        k.live('light', 642, 669, 401, 0.02 * k.wave(2));
        k.glow(642, 557, 353, SHARD_LIGHT[7], 0.16);
        act.flight('butterfly', 826 + 461 * p, 411 - 172 * p, 121);
        k.glow(629, 364, 346, GOLD, 0.46);
      } else if (shot === 1) {
        k.frame('lamp', 1.061, 823, 428, 0.08);
        act.darken(0.18);
        k.live('light', 463, 742, 339, 0.051, 1 - k.e(2.6, 5.5));
        const v = k.e(0.96, 3.07);
        k.standing('lantern', 640 + 320 * v, 640 + 112 * v, 130, 0.05 * k.wave(2) * (1 - v), v);
        k.glow(640 + 320 * v, 560 + 112 * v, 284, GOLD, 0.73 * v);
      } else {
        k.frame('clock', 1.16, 747, 482, 0.119, -147);
        act.march('so', 1050, 655, 100, 230);
        k.standing('stone', 880, 780, 240);
        k.standing('lantern', 690, 800, 118);
        k.glow(690, 730, 260, GOLD, 0.81);
        act.sparks(880, 640, GOLD, k.e(2.35, 4.8), 121);
      }
      k.tint('#ffb458', 0.081); // the light of a memory
    },
  });
};
