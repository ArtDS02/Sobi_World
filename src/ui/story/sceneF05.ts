// F05 · The mountain that chose to lie still: Quy Son suns the little turtles, bars the way down, and moss covers the shell.
// Unlike the video, the painted island is the shell itself in the first picture (no second turtle over it), and the little ones walk.
import { createActs, GOLD, ICE } from './actKit';
import { type MakePainter } from './painter';
import { createStage } from './stageKit';

export const paintF05: MakePainter = (input) => {
  const k = createStage(input);
  const act = createActs(k);

  return k.film({
    seq: 26,
    starts: [0, 6, 12],
    dust: GOLD,
    bloom: GOLD,
    draw(shot) {
      if (shot === 0) {
        k.frame('isle', 1.088, 770, 493, 0.113);
        [[545, 604, 190], [712, 560, 150], [1105, 598, 176]].forEach(([x, y, w], j) => {
          k.glow(x!, y! - 40, w! * 0.9, '#fff0b0', 0.4);
          k.live('turtle', x! - 40 * k.progress(), y!, w!, 0.02 * k.wave(2.7, j));
        });
        k.glow(455, 167, 552, GOLD, 0.52);
      } else if (shot === 1) {
        const p = k.progress();
        k.frame('dusk', 1.09, 809, 471, 0.124);
        k.glow(787, 688, 458, '#ff9456', 0.32 * k.pulse(2.5, 1.5));
        k.live('turtle', 794, 640 + 34 * p, 620, 0.09 * (1 - p));
        for (let j = 0; j < 4; j++) k.run('turtle', 1390 + 150 * j, 752 + (j % 2) * 26, 150, 0.05 + j * 0.3, 4.9 + j * 0.28, -1500);
        act.sparks(767, 577, GOLD, 0.91, 277);
      } else {
        k.frame('isle', 1.34, 798, 529, 0.16, -152);
        k.live('turtle', 752, 665, 611, 0, 1 - k.e(1.7, 4.96));
        const a = k.e(2.46, 4.7);
        k.standing('ring', 640, 640, 190, 0, a);
        k.glow(640, 545, 140, ICE, a * (0.7 + 0.2 * k.wave(2)));
      }
      k.tint('#ffb458', 0.081); // the light of a memory
    },
  });
};
