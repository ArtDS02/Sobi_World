// E04 · A road through the shield: the Guardian turns its shield to the falling roof, and leaves the Metal shard.
// Unlike the video, no second shield is pasted over the Guardian (its painting already holds one) and no loose pillar slides by.
import { createActs, GOLD, ICE, PURPLE } from './actKit';
import { type MakePainter } from './painter';
import { createStage } from './stageKit';

export const paintE04: MakePainter = (input) => {
  const k = createStage(input);
  const act = createActs(k);

  return k.film({
    seq: 20,
    starts: [0, 6, 12],
    dust: GOLD,
    bloom: ICE,
    draw(shot) {
      const p = k.progress();
      if (shot === 0) {
        k.frame('arena', 1.07, 841, 452, 0.155, -86);
        k.live('boss', 759, 685, 711, 0.067 * p);
        act.strand(1046, 421, 1430, 198, PURPLE, 1 - k.e(0.64, 2.35), 107, 13);
        for (let j = 0; j < 5; j++) k.cutout('rocks', 462 + j * 217, 694 * k.e(0.3 + j * 0.25, 2.9 + j * 0.25), 122, p * 2 + j, 1 - k.e(2.5, 4.4));
      } else if (shot === 1) {
        k.frame('ruins', 1.15, 914, 432, 0.12, -120);
        k.standing('exit', 887, 617, 494);
        act.steps(759, 726, 5, 43, -41, 0.65);
        k.standing('shield', 892, 628, 150, -0.1);
        k.glow(905, 369, 407, GOLD, 0.82 * p);
      } else act.prize(4, 'ruins', 'gauntlet');
    },
  });
};
