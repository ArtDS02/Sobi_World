// D06 · A link out of time: three knocks light the chains; a violet pulse runs back and turns the bird toward the drop.
import { GOLD, ICE, PURPLE } from './actKit';
import { PI, sin, type MakePainter } from './painter';
import { createStage } from './stageKit';

export const paintD06: MakePainter = (input) => {
  const k = createStage(input);

  return k.film({
    seq: 27,
    starts: [0, 6],
    dust: ICE,
    bloom: ICE,
    draw(shot) {
      if (shot === 0) {
        k.frame('chain', 1.05, 821, 436, 0.084, 111);
        k.standing('so', 391, 668, 155);
        for (let j = 0; j < 3; j++) k.star(551 + 246 * j, 481 - 33 * j, 27, GOLD, k.pulse(1.12 + j * 0.75));
      } else {
        k.frame('chain', 1.24, 734, 434, -0.161, -131);
        const x = 1409 - 1240 * k.e(0.71, 4.7);
        k.star(x, 404 + 62 * sin(k.progress() * PI), 27, PURPLE);
        k.glow(x, 413, 225, PURPLE, 0.77);
        k.floating('bird', 1304 - 696 * k.progress(), 506 - 73 * sin(k.progress() * PI), 466, 0.14 - 0.36 * k.progress());
      }
    },
  });
};
