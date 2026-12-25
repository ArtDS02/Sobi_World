// E02 · Fire that warms: the dragon lays its claws down, shelters a shivering newt by the embers, and the Fire shard shows.
import { createActs, ICE, PURPLE } from './actKit';
import { PI, sin, type MakePainter } from './painter';
import { createStage } from './stageKit';

export const paintE02: MakePainter = (input) => {
  const k = createStage(input);
  const act = createActs(k);

  return k.film({
    seq: 12,
    starts: [0, 6, 12],
    dust: ICE,
    bloom: ICE,
    draw(shot) {
      const p = k.progress();
      if (shot === 0) {
        k.frame('arena', 1.2, 821, 490, -0.133);
        k.live('boss', 828, 663 - 43 * (1 - k.e(0.36, 2.86)), 686, -0.043 * (1 - p));
        act.darken(0.17 * (1 - p));
        k.glow(913, 401, 394, PURPLE, 0.34 * (1 - k.e(0.43, 4.4)));
        act.sparks(881, 404, PURPLE, 0.53 * (1 - p));
      } else if (shot === 1) {
        k.frame('ember', 1.035, 664, 564, 0.121, 98);
        k.glow(642, 671, 213, '#ff9d39', 0.22 + 0.05 * k.wave(4) + 0.038 * k.wave(7.3));
        k.glow(647, 657, 60, '#ffdb75', 0.28 + 0.077 * k.wave(5.9));
        for (let j = 0; j < 7; j++) {
          const h = (k.clock().s * 0.41 + 0.43 * j) % 1;
          k.dot(645 + 20 * sin(j * 2.5 + h * 2.8) + 23 * h, 665 - 94 * h, 1 + (j % 2), '#ffe394', sin(PI * h) * 0.84);
        }
      } else act.prize(2, 'arena');
    },
  });
};
