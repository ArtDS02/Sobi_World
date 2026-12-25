// B01 · The second helping: the pig knows your steps and shares its food with a shy guest. Told as a memory (`late`) once Đậu is missing.
import { PI, sin, type MakePainter } from './painter';
import { createStage } from './stageKit';

const gold = '#ffda73';

export const paintB01: MakePainter = (input) => {
  const k = createStage(input);

  function kernel(x: number, y: number, r: number) {
    k.dot(x, y, r * 1.1, '#8f4b25', 1, r * 0.77);
    k.dot(x, y - r * 0.1, r, '#ffbf3c', 1, r * 0.65);
    k.dot(x - r * 0.27, y - r * 0.33, r * 0.53, '#fff6a6', 1, r * 0.2);
    k.glow(x, y, r * 3, gold, 0.42);
  }
  function running() {
    k.frame('farm', 1.025, 803, 450, 0.106, 54);
    k.glow(220, 120, 550, gold, 0.4);
    k.run('pig', 146, 665, 403, 0.63, 3.2, 426);
    k.standing('corn', 856, 682, 274);
    k.standing('bowl', 1030, k.shift(2, 4.3, -50, 703), 179, -0.22 * (1 - k.e(2, 4.3)));
    k.floating('butterfly', 920 + 107 * k.wave(0.85), 237, 66);
  }
  function sharing() {
    k.frame('farm', 1.38, 803, 497, 0.1, 150);
    k.glow(220, 120, 550, gold, 0.4);
    k.live('pig', 559, 646, 436, 0.11 * k.pulse(1.65));
    k.live('friend', 1590 - 575 * k.e(0.9, 3.75), 657, 238, -0.08 * k.wave(3) * k.pulse(4.6, 0.64), 1, true);
    const pass = k.e(1.5, 3.9);
    k.standing('corn', 794, 689, 244);
    kernel(733 + 238 * pass, 537 - 62 * sin(PI * pass) + 14 * pass, 18);
    k.star(966, 450, 9, gold, k.pulse(4.4, 0.54));
  }

  return k.film({
    seq: 2,
    starts: [0, 6],
    dust: gold,
    bloom: gold,
    draw(shot) {
      if (shot === 0) running();
      else sharing();
      k.cutout('branch', 120 + 100 * (1 - k.progress()), 150 + 22 * k.wave(1), 680, -0.09, 0.95);
      k.cutout('daisy', 1400 + 140 * k.progress(), 995, 385, 0.03 * k.wave(1.2));
      k.leaves(4);
      if (input.variant !== 'late') return;
      // A memory: warm light, and the first shot comes out of the bare yard.
      k.tint('#ffbd60', 0.14);
      k.glow(251, 192, 653, gold, 0.48);
      if (shot === 0) k.uncamera(() => k.back('farm', 1 - k.e(0.37, 1.87)));
    },
  });
};
