// G07 · The crack still breathes: under the old victory something waits, and it wears one creature after another.
// Unlike the video, the black stone lies in the foreground instead of over the creatures.
import { createActs, ICE, PURPLE } from './actKit';
import { type MakePainter } from './painter';
import { createStage } from './stageKit';

const HERD = ['hedgehog', 'frog', 'wolf', 'toad', 'mossling'];
const HOSTS = [['arena1', 'treant'], ['arena2', 'kraken'], ['arena3', 'moth']] as const;

export const paintG07: MakePainter = (input) => {
  const k = createStage(input);
  const act = createActs(k);

  return k.film({
    seq: 33,
    starts: [0, 6, 12],
    dust: ICE,
    bloom: ICE,
    draw(shot) {
      if (shot === 0) {
        const p = k.progress();
        k.frame('first', 1.026, 821, 451, 0.156);
        act.darken(0.28 * p);
        k.back('core', k.e(2.19, 5.91));
        k.glow(753, 564, 242, PURPLE, p);
      } else if (shot === 1) {
        k.frame('core', 1.09, 824, 438, 0.137);
        k.glow(785, 447, 395, PURPLE, 0.43 + 0.34 * k.wave(3.74));
        for (let j = 0; j < 2; j++) act.crowd(HERD, 316 + 80 * j + 23 * k.wave(3.74), 673 + 114 * j, 6, 189, '#1c0c37ea', j * 2);
      } else {
        k.frame('arena1', 1.081, 826, 464, 0.09);
        HOSTS.forEach(([arena, boss], j) => {
          const z = k.e(j * 1.53 + 0.03, j * 1.53 + 0.46);
          if (j) k.back(arena, z);
          k.standing(boss, 765, 632, 572, 0, z);
        });
        act.pebble(1240, 742, 150, 1);
        k.glow(1240, 670, 290, PURPLE, 0.64 + 0.29 * k.wave(4));
        act.notes(1072, 520, 2.28, 111, PURPLE);
      }
    },
  });
};
