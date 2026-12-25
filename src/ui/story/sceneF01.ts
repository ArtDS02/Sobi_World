// F01 · The first shade: Moc Mau plants a seed for a piglet in the rain, shields the herd from the fire, and becomes the wood.
// Unlike the video, the piglet stands on the grass, not on the mushrooms.
import { createActs, GOLD, MINT, ROSE } from './actKit';
import { type MakePainter } from './painter';
import { createStage } from './stageKit';

export const paintF01: MakePainter = (input) => {
  const k = createStage(input);
  const act = createActs(k);

  return k.film({
    seq: 10,
    starts: [0, 6, 12],
    dust: GOLD,
    bloom: GOLD,
    draw(shot) {
      if (shot === 0) {
        k.frame('stump', 1.052, 768, 433, 0.122);
        act.darken(0.21);
        k.live('sow', 613, 625, 493, 0.123 * k.pulse(2));
        k.live('pig', 1215, 705, 218, 0, 1, true);
        const v = k.e(1.7, 4);
        act.seed(835 + 250 * v, 622 + 70 * v * v, 18);
        act.rain();
        act.treeCorner();
      } else if (shot === 1) {
        k.frame('burnt', 1.1, 782, 481, 0.1, 110);
        k.glow(239, 444, 665, '#ff712a', 0.92);
        k.glow(787, 688, 458, '#ff9456', 0.32 * k.pulse(2.5, 1.5));
        k.live('sow', 798, 639 + 41 * k.progress(), 602, 0.048);
        for (let j = 0; j < 4; j++) k.run('pig', 185 - j * 97, 740, 152, 0.3 + j * 0.3, 4.7 + j * 0.34, 1625);
        act.sparks(393, 477, ROSE, 0.75, 377);
      } else {
        const p = k.progress();
        k.frame('forest', 1.25, 782, 443, -0.194);
        k.standing('oak', 801, 655, 346 + 330 * p, 0, k.e(0, 3));
        k.live('sow', 792, 675, 461, 0, 1 - k.e(2, 5.8));
        k.cutout('leaf', 907 - 160 * p, 508 + 113 * p, 130, 0.64 * k.wave(1.5), k.e(2, 4));
        k.glow(791, 517, 309, MINT, k.e(1.7, 3.5));
        act.treeCorner();
      }
      k.tint('#ffb458', 0.081); // the light of a memory
    },
  });
};
