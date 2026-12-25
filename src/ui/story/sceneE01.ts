// E01 · One root lets go: the Old Treant frees itself, the animals choose their own ways, the Nature shard is wrapped in a leaf.
import { createActs, GOLD, ICE, MINT, PURPLE } from './actKit';
import { PI, sin, type MakePainter } from './painter';
import { createStage } from './stageKit';

export const paintE01: MakePainter = (input) => {
  const k = createStage(input);
  const act = createActs(k);

  return k.film({
    seq: 8,
    starts: [0, 6, 12],
    dust: GOLD,
    bloom: ICE,
    draw(shot) {
      const p = k.progress();
      if (shot === 0) {
        k.frame('bark', 1.035, 788, 467, 0.084, 65);
        k.glow(735, 522, 309, PURPLE, 0.2 * (1 - k.e(0.5, 3.8)));
        k.glow(745, 548, 357, MINT, 0.29 * k.e(2.34, 5.27));
        act.sparks(745, 519, MINT, 0.36 * k.e(2.67, 4.6), 191);
      } else if (shot === 1) {
        k.frame('woods', 1.11, 824, 450, -0.078);
        k.live('boss', 791, 625, 596);
        k.run('wolf', 605, 701, 255, 0, 4.32, -726);
        k.run('mossling', 930, 665, 172, 0.5, 5, 766, true);
        k.live('hedgehog', 1150 + 132 * sin(p * PI) - 128 * p, 681, 189, 0.035 * k.wave(2));
        act.treeCorner();
      } else {
        act.prize(1, 'oak', 'pod');
        k.leaves(7);
      }
    },
  });
};
