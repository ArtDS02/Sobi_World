// D01 · Roots that listen: three trails of different sizes fall into one line on the bridge; four notes over the stone ring.
import { createActs, GOLD, ICE, PURPLE } from './actKit';
import { type MakePainter } from './painter';
import { createStage } from './stageKit';

export const paintD01: MakePainter = (input) => {
  const k = createStage(input);
  const act = createActs(k);

  return k.film({
    seq: 7,
    starts: [0, 6],
    dust: GOLD,
    bloom: ICE,
    draw(shot) {
      if (shot === 0) {
        k.frame('bridge', 1.25, 791, 558, -0.168, 70);
        act.steps(408, 804, 9, 90, -51, 0.52, true);
        k.leaves(7);
      } else {
        k.frame('creep', 1.19, 682, 410, 0.117, -146);
        k.tint('#150c31', 0.12 * k.e(0.15, 3.5));
        k.glow(347, 359, 226, PURPLE, 0.23 * k.pulse(1.21, 0.85));
        k.glow(502, 402, 145, PURPLE, 0.24 * k.pulse(2.47, 0.95));
        k.glow(1182, 226, 308, PURPLE, k.e(2.3, 4.84) * 0.49);
        act.notes(1075, 185, 2.11, 65, PURPLE, undefined, 0.72);
      }
    },
  });
};
