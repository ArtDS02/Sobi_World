// F02 · A gap in the mould: Hoa Giai the crab holds the closing gate until the last little fish is through, then only the hammer is heard.
// Unlike the video, no rune pillars and no gear are pasted over the crab: it goes to the painted gate, and cools with one gap of light.
import { createActs, GOLD, SHARD_LIGHT } from './actKit';
import { type MakePainter } from './painter';
import { createStage } from './stageKit';

export const paintF02: MakePainter = (input) => {
  const k = createStage(input);
  const act = createActs(k);
  const crab = (x: number, y: number, w: number, mask = '') => {
    k.live('crab', x, y, w, 0.02 * k.wave(2), 1, false, mask);
    k.glow(x, y - w * 0.28, w * 0.88, SHARD_LIGHT[1], 0.16);
  };

  return k.film({
    seq: 14,
    starts: [0, 6, 12],
    dust: 'bubbles',
    bloom: GOLD,
    draw(shot) {
      if (shot === 0) {
        k.frame('forge', 1.14, 625, 490, 0.096);
        crab(653, 700, 488);
        act.drop(806, 532, 0.34, 1.15);
        act.drop(732, 550, 1.6, 2.27);
      } else if (shot === 1) {
        k.frame('forge', 1.11, 979, 428, 0.094, 113);
        const v = k.e(0.4, 3.4);
        k.glow(1310, 500, 300, GOLD, 0.35 * v + 0.12 * k.wave(3));
        crab(820 + 190 * v, 704, 440);
        act.school('fish', 640, 270, 105, 0.84);
        act.swim('fish', 110, 330, 76, 88, 2.9);
      } else {
        k.frame('forge', 1.34, 774, 460, 0.148, -143);
        act.darken(0.32);
        crab(734, 689, 514, '#454f63a8');
        const gap = k.e(0.7, 2);
        act.strand(912, 470, 1010, 640, GOLD, gap, 26, 9);
        k.glow(962, 566, 170, GOLD, gap * (0.5 + 0.12 * k.wave(2)));
        act.sparks(946, 553, GOLD, 0.6, 110);
      }
      k.tint('#ffb458', 0.081); // the light of a memory
    },
  });
};
