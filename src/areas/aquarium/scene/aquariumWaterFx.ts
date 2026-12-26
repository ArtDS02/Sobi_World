// Changing the Aquarium's water (fx-polish U5), presentation only: a stream pours in at the left of the water with glints running
// down it and foam where it lands, rings spread there, big bubbles (a rim and a glint) and twice as many small fizz rush up, then
// a clear wave carries the dirt off along a glittering front with bubbles in its wake, and a few sparkles twinkle.
// Every piece runs on the frame delta (AquariumFx.clock), never on a tween.
import type * as Phaser from 'phaser';
import type { Rng } from '../../../core/rng';
import { FX_BUBBLE, FX_MOTE, FX_PUFF, FX_RING, FX_STREAK } from '../../../ui/world/fxTextures';
import type { AquariumFx } from './aquariumFx';
import type { AquariumWater } from './water/AquariumWater';
import { AQ_FX } from './aquariumFxTextures';
import { pourBubbles } from './aquariumFxPlan';
import { AQUARIUM_VIEW, type Box } from './aquariumView';

export interface WaterChange {
  box: Box;
  water: Pick<AquariumWater, 'sweep' | 'frontX' | 'setDirt'>;
  /** How dirty the water was and is now (0..1). */
  from: number;
  to: number;
  view: { x: number; y: number; width: number; height: number };
  pourTop: number;
  /** The wave has crossed: the dirt is the state's again. */
  done: () => void;
}

const sineInOut = (u: number) => 0.5 - 0.5 * Math.cos(Math.PI * Math.min(1, Math.max(0, u)));

export function playWaterChange(fx: AquariumFx, scene: Phaser.Scene, rng: Rng, j: WaterChange) {
  const v = AQUARIUM_VIEW;
  const w = v.water;
  const { box } = j;
  const x = box.left + (box.right - box.left) * w.pourAt;
  const top = j.pourTop;
  const length = box.top + 50 - top;

  // The stream: it grows down to the water, pours, then thins and fades.
  const pour = scene.add.image(x, top, fx.key(w.pourArt, AQ_FX.pour)).setOrigin(0.5, 0).setDepth(v.depth.pour).setAlpha(0.9);
  pour.setDisplaySize(70, 1);
  fx.clock.add(0, w.pourMs, (ms) => {
    const end = Math.max(0, (ms - (w.pourMs - 300)) / 300);
    pour.setDisplaySize(70 - 46 * end, Math.max(1, length * Math.min(1, (ms / 260) ** 2))).setAlpha(0.9 * (1 - end));
  }, () => pour.destroy());
  // Glints running down the stream.
  const glints = fx.count(8);
  for (let i = 0; i < glints; i += 1) {
    const g = fx.image(FX_STREAK, x, top, 30, v.depth.pour).setAngle(90).setTint(0xffffff).setVisible(false);
    const dx = (rng.next() * 2 - 1) * 14;
    const life = (length / 900) * 1000;
    fx.clock.add(180 + (i * (w.pourMs - 500)) / Math.max(1, glints), life, (ms) => {
      const u = ms / life;
      g.setVisible(true).setPosition(x + dx, top + length * u).setAlpha(Math.sin(Math.PI * u));
    }, () => g.destroy());
  }
  // Foam where it lands: a soft white swell that breathes while the water pours.
  const foam = fx.image(FX_PUFF, x, box.top + 8, 120, v.depth.pour).setTint(0xf4fdff).setVisible(false);
  const foamTo = foam.scale;
  fx.clock.add(220, w.pourMs - 120, (ms) => {
    const u = ms / (w.pourMs - 120);
    foam.setVisible(true).setScale(foamTo * (0.7 + 0.3 * Math.min(1, u * 4) + 0.05 * Math.sin(ms / 90)), foamTo * 0.45).setAlpha(0.7 * Math.min(1, u * 5) * (1 - Math.max(0, (u - 0.75) / 0.25)));
  }, () => foam.destroy());
  for (let t = 200; t < w.pourMs; t += 220) fx.clock.add(t, 0, () => {}, () => fx.ripple(x, box.top, 150));

  // Two kinds of bubbles: big ones with a rim (they pop into a small ring at the top) and small fizz.
  const low = Math.min(box.top + 300, box.bottom - 10);
  for (const b of pourBubbles(rng, fx.level(), w.bubbles, x, box.top + 40, low, w.pourMs)) {
    // Big: the painted bubble when the manifest has it (a blue rim and a glint), else FX_BUBBLE.
    const img = fx.image(b.kind === 'big' ? fx.key(v.bubbleArt, FX_BUBBLE) : FX_MOTE, b.x, b.y, b.sizePx, v.depth.bubble).setVisible(false);
    if (b.kind === 'fizz') img.setTint(0xf2fcff);
    const rise = Math.max(20, b.y - box.top - 4);
    const life = (rise / b.speed) * 1000;
    fx.clock.add(b.delayMs, life, (ms) => {
      const u = ms / life;
      img.setVisible(true).setPosition(b.x + b.swayPx * Math.sin(2 * Math.PI * b.swayHz * (ms / 1000) + b.phase), b.y - rise * u * (0.6 + 0.4 * u)).setAlpha(b.kind === 'big' ? 0.95 : 0.85);
    }, () => {
      img.destroy();
      if (b.kind !== 'big') return;
      const pop = fx.image(FX_RING, b.x, box.top + 2, b.sizePx * 1.3, v.depth.bubble).setTint(0xe6fbff).setVisible(false);
      const to = pop.scale;
      fx.clock.add(0, 220, (ms) => pop.setVisible(true).setScale(to * (0.5 + 0.7 * (ms / 220)), to * 0.5 * (0.5 + 0.7 * (ms / 220))).setAlpha(0.9 * (1 - ms / 220)), () => pop.destroy());
    });
  }

  // The clear wave: the shader carries the dirt off along a curling, glittering front (waterFrontGlsl.ts); bubbles boil up in its wake.
  const n = fx.count(26);
  const wake = Array.from({ length: n }, (_, i) => ({ at: (i + rng.next()) / n, y: box.top + 40 + rng.next() * (box.bottom - box.top - 30), px: 9 + rng.next() * 15 }));
  let next = 0;
  fx.clock.add(350, w.sweepMs, (ms) => {
    const u = sineInOut(ms / w.sweepMs);
    j.water.sweep(j.from, j.to, Math.min(0.999, u));
    for (; next < n && wake[next]!.at <= u; next += 1) {
      const b = wake[next]!;
      const bx = j.water.frontX(u) - 20;
      if (bx > box.left && bx < box.right) fx.bubble(bx, b.y, box, b.px, 110 + b.px * 3);
    }
  }, () => {
    j.water.setDirt(j.to);
    j.done();
  });
  for (let i = 0; i < w.sparkles; i += 1) {
    const sx = box.left + 40 + rng.next() * (box.right - box.left - 80);
    const sy = box.top + 20 + rng.next() * (box.bottom - box.top - 40);
    fx.sparkle(sx, sy, 900 + i * 120 + rng.next() * 200);
  }
}
