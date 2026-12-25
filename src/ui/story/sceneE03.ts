// E03 · The bell rises: the kraken lets go of the bell and frees the fish under it; the Water shard rests on the bronze.
import { createActs, GOLD, ICE, PURPLE } from './actKit';
import { type MakePainter } from './painter';
import { createStage } from './stageKit';

export const paintE03: MakePainter = (input) => {
  const k = createStage(input);
  const act = createActs(k);

  return k.film({
    seq: 16,
    starts: [0, 6, 12],
    dust: [GOLD, 'bubbles', 'bubbles'],
    bloom: ICE,
    draw(shot) {
      const p = k.progress();
      if (shot === 0) {
        k.frame('shore', 1.51, 1117, 600, -0.417, 93);
        k.live('boss', 1194 + 249 * p, 500, 402, -0.023 * k.wave(1));
        act.steps(852, 761, 5, 82, -24, 0.48);
        k.glow(1278, 669, 115, GOLD, 0.32 * k.pulse(2.9, 0.83));
      } else if (shot === 1) {
        k.frame('bell', 1.037, 809, 442, 0.101);
        k.floating('boss', 1305 + 82 * p, 737, 510, 0.061 * k.wave(1));
        act.strand(783, 587, 1102, 434, PURPLE, 1 - k.e(0.92, 2.82), 144 - 147 * p, 9);
        act.school('fish', 648, 582, 38, 0.92);
      } else act.prize(3, 'bell');
    },
  });
};
