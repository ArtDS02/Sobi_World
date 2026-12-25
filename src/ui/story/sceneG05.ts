// G05 · Locked from the inside: no blade can strike a will without a body; people and guardians close the ring around it.
// Unlike the video, the people stand on the paving before the gate instead of over the flower beds.
import { createActs, GOLD, ICE, PURPLE, SHARD_LIGHT } from './actKit';
import { PI, sin, type MakePainter } from './painter';
import { createStage } from './stageKit';

export const paintG05: MakePainter = (input) => {
  const k = createStage(input);
  const act = createActs(k);

  return k.film({
    seq: 25,
    starts: [0, 6, 12],
    dust: GOLD,
    bloom: ICE,
    draw(shot) {
      if (shot === 0) {
        k.frame('hollow', 1.044, 788, 441, 0.084);
        k.glow(803, 426, 336, PURPLE, 0.23 + 0.088 * k.wave(1.52));
        k.glow(805, 395, 267, PURPLE, 0.32);
        const v = k.e(0.46, 3.73);
        const y = 420 - 60 * v;
        act.strand(120 + 1100 * v, y + 40, 330 + 1100 * v, y - 10, ICE, sin(v * PI), 6, 6);
        k.cutout('sword', 340 + 1100 * v, y, 170, 0.52);
        (['bloom', 'boar', 'thunder', 'light'] as const).forEach((name, j) => k.live(name, 415 + 251 * j, 743 + 15 * (j % 2), 231, 0.05, 1, j > 1));
        k.glow(777, 423, 382, PURPLE, k.pulse(2.06, 0.51));
      } else if (shot === 1) {
        k.frame('gate', 1.055, 800, 430, 0.052);
        const p = k.progress();
        act.seal(8, -0.77 * (1 - p), 1.55);
        (['so', 'whale', 'turtle', 'bi'] as const).forEach((name, j) => {
          const x = [300, 470, 1135, 1310][j]!;
          k.standing(name, x, 800, 150);
          act.strand(x, 700, 801, 422, SHARD_LIGHT[j]!, sin(p * PI) * 0.78, 65);
        });
        k.glow(798, 406, 314, ICE, k.e(3.26, 5.5));
      } else {
        k.frame('gate', 1.27, 799, 421, -0.17);
        act.seal(8, PI * k.e(0.5, 4.9));
        k.glow(800, 418, 505, GOLD, k.pulse(2.6, 0.86));
      }
    },
  });
};
