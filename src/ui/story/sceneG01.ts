// G01 · Nine places on the stone: the black stone does not match the shard; the gate has eight sockets and one bare middle.
import { createActs, ICE, PURPLE } from './actKit';
import { type MakePainter } from './painter';
import { createStage } from './stageKit';

export const paintG01: MakePainter = (input) => {
  const k = createStage(input);
  const act = createActs(k);

  return k.film({
    seq: 9,
    starts: [0, 6, 12],
    dust: ICE,
    bloom: ICE,
    draw(shot) {
      if (shot === 0) {
        k.frame('chart', 1.15, 779, 432, 0.158, -130);
        act.pebble(412 + 348 * k.e(0.3, 3), 527, 144, 1);
        act.gem(1, 964, 446, 156);
        k.back('gate', 0.63 * k.e(2.9, 5.9));
      } else if (shot === 1) {
        k.frame('gate', 1.056, 800, 423, 0.099);
        act.seal(1, 0, 1.6);
      } else {
        k.frame('gate', 1.25, 806, 436, -0.135);
        act.seal(1);
        act.pebble(811, 445 + 321 * k.e(0.36, 1.95), 115, 1 - k.e(1.7, 2.3)); // falls through, back into the hand
        k.cutout('hand', 679, 1240 - 268 * k.e(1.4, 3), 449, 0.18);
        act.notes(579, 383, 2, 128, PURPLE);
      }
    },
  });
};
