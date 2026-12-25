// The Aquarium's care effects (GĐ14, fx-polish U5), presentation only:
// - Feeding: pellets are sprinkled over the water and splash in (rings and three droplets), sink with a wobble and lie a while on
//   the bottom; the fish that just ate claim the nearest pellet and swim to it (the scene moves them, see fishSwim.ts).
// - A ripple is 2-3 flat rings spreading from one spot (aquariumFxPlan.ts); bubbles rise with a rim and a glint.
// - Changing the water: see aquariumWaterFx.ts.
// Every piece runs on the scene's frame delta (FxClock), never on a tween: tweens follow the wall time. Pictures come from the
// manifest when painted (fx_fish_pellet, fx_water_pour); until then aquariumFxTextures.ts stands in. fx_bubble / fx_sparkle are shared.
import * as Phaser from 'phaser';
import type { Rng } from '../../../core/rng';
import type { EffectsScale } from '../../../systems/animation/rankAtmosphere';
import { fxScale } from '../../../ui/world/fxLevel';
import { ensureFxTextures, FX_DROP, FX_RING } from '../../../ui/world/fxTextures';
import { textureKey } from '../../../ui/world/keys';
import { ensureSoftTextures, SOFT_GLOW } from '../../../ui/world/softTextures';
import { AQ_FX, ensureAquariumFxTextures } from './aquariumFxTextures';
import { dropPose, FxClock, levelCount, ringPose, rippleRings, splashDrops } from './aquariumFxPlan';
import { AquariumPellets } from './aquariumPellets';
import { AQUARIUM_VIEW, type Box } from './aquariumView';
import { playWaterChange, type WaterChange } from './aquariumWaterFx';

const FULL = fxScale('full', false);

export class AquariumFx {
  readonly clock = new FxClock();
  private readonly pellets: AquariumPellets;
  /** Light level: every other ambient bubble shows. */
  private every = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly rng: Rng,
    readonly level: () => EffectsScale = () => FULL,
  ) {
    ensureAquariumFxTextures(scene);
    ensureFxTextures(scene);
    ensureSoftTextures(scene);
    this.pellets = new AquariumPellets(scene, rng, (x, y, big) => this.splash(x, y, big));
  }

  /** The painted picture when the manifest has it, else the stand-in. */
  key(art: string, fallback: string): string {
    return this.scene.textures.exists(textureKey(art)) ? textureKey(art) : fallback;
  }

  image(key: string, x: number, y: number, px: number, depth: number) {
    const img = this.scene.add.image(x, y, key).setDepth(depth);
    return img.setScale(px / Math.max(img.width, img.height));
  }

  /** A fish nibbling at the line: two small rings by the float and a droplet hop, or the lantern of the deep flaring. */
  bite(spot: { x: number; y: number; kind: 'ripple' | 'glow' }, box: Box) {
    if (spot.kind === 'glow') {
      // A real light (the lantern): the only additive piece here.
      const glow = this.scene.add.image(spot.x, spot.y, SOFT_GLOW).setDepth(AQUARIUM_VIEW.depth.ripple).setTint(0xffe9a8).setAlpha(0).setBlendMode(Phaser.BlendModes.ADD);
      this.clock.add(0, 520, (ms) => {
        const k = Math.sin((ms / 520) * Math.PI);
        glow.setAlpha(0.6 * k).setScale(0.6 + 0.7 * k);
      }, () => glow.destroy());
      for (let i = 0; i < 3; i += 1) this.clock.add(i * 140, 0, () => {}, () => this.bubble(spot.x + (this.rng.next() * 2 - 1) * 10, spot.y + 30, box, 6 + this.rng.next() * 5, 70));
      return;
    }
    this.ripple(spot.x, spot.y, 70);
    this.clock.add(170, 0, () => {}, () => this.ripple(spot.x, spot.y, 46));
    const drop = this.image(FX_DROP, spot.x, spot.y, 12, AQUARIUM_VIEW.depth.ripple).setTint(0xe4f8ff);
    this.clock.add(0, 360, (ms) => drop.setY(spot.y - 16 * Math.sin((ms / 360) * Math.PI)), () => drop.destroy());
  }

  /** 2-3 flat rings spreading on the surface from (x, y), `px` wide at most; `alpha` × their own (fainter for rain). */
  ripple(x: number, y: number, px = 120, alpha = 1) {
    const key = px >= 90 ? AQ_FX.ring : AQ_FX.ringSmall;
    for (const r of rippleRings(px, this.level())) {
      const img = this.scene.add.image(x, y, key).setDepth(AQUARIUM_VIEW.depth.ripple).setVisible(false);
      const w = img.width;
      this.clock.add(r.delayMs, r.lifeMs, (ms) => {
        const p = ringPose(r, ms);
        if (!p) return;
        const s = p.widthPx / w;
        img.setVisible(true).setScale(s, s * 0.92).setAlpha(p.alpha * alpha);
      }, () => img.destroy());
    }
  }

  /** A pellet hits the water at (x, y): rings, and (`big`) droplets thrown up to both sides. */
  private splash(x: number, y: number, big: boolean) {
    this.ripple(x, y, big ? 76 + this.rng.next() * 36 : 48);
    if (!big) return;
    for (const d of splashDrops(this.rng, this.level())) {
      const img = this.image(FX_DROP, x, y, d.sizePx, AQUARIUM_VIEW.depth.ripple).setTint(0xdcf6ff).setVisible(false);
      this.clock.add(d.delayMs, d.lifeMs, (ms) => {
        const p = dropPose(d, ms);
        if (p) img.setVisible(true).setPosition(x + p.x, y + p.y).setAngle(p.angle).setAlpha(p.alpha);
      }, () => img.destroy());
    }
  }

  /** A poke in the water at (x, y): round rings spread from it under water and a few bubbles rise. */
  poke(x: number, y: number, box: Box) {
    const v = AQUARIUM_VIEW;
    const t = v.moments.tease;
    t.rings.forEach((px, i) => {
      const ring = this.image(FX_RING, x, y, px, v.depth.ripple).setTint(0xeafcff).setVisible(false);
      const to = ring.scale;
      this.clock.add(i * 150, t.ringMs, (ms) => {
        const u = ms / t.ringMs;
        ring.setVisible(true).setScale(to * (0.1 + 0.9 * (1 - (1 - u) ** 3))).setAlpha(1 - u);
      }, () => ring.destroy());
    });
    for (let i = 0; i < t.bubbles; i += 1) this.bubble(x + (this.rng.next() * 2 - 1) * 16, y, box, 6 + this.rng.next() * 6, 80 + this.rng.next() * 40);
  }

  /** A bubble rising from (x, y) to the top of `box`, wobbling, then gone; fewer at a lower effects level. */
  bubble(x: number, y: number, box: Box, px = 10 + this.rng.next() * 8, speed = 50 + this.rng.next() * 40) {
    const level = this.level();
    if (level.particles <= 0) return;
    if (level.particles < 1 && (this.every++ & 1) === 1) return;
    const v = AQUARIUM_VIEW;
    const img = this.image(this.key(v.bubbleArt, AQ_FX.bubble), x, y, px, v.depth.bubble).setAlpha(0.85);
    const rise = Math.max(20, y - box.top);
    const life = (rise / speed) * 1000;
    const sway = (this.rng.next() * 2 - 1) * 14;
    const hz = 1 / ((500 + this.rng.next() * 400) * 2);
    this.clock.add(0, life, (ms) => {
      const u = ms / life;
      img.setPosition(x + sway * Math.sin(2 * Math.PI * hz * ms), y - rise * (1 - Math.cos((u * Math.PI) / 2)));
    }, () => img.destroy());
  }

  /** A sparkle twinkling at (x, y) after `delay` ms (the water change; a fish just cured). */
  sparkle(x: number, y: number, delay: number) {
    const v = AQUARIUM_VIEW;
    const img = this.image(this.key(v.sparkleArt, AQ_FX.bubble), x, y, 34, v.depth.sparkle).setVisible(false).setAlpha(0.95);
    const to = 34 / Math.max(img.width, 1);
    this.clock.add(delay, 640, (ms) => {
      const k = ms < 320 ? Phaser.Math.Easing.Back.Out(ms / 320) : Phaser.Math.Easing.Back.Out(1 - (ms - 320) / 320);
      img.setVisible(true).setScale(to * Math.max(0, k)).setAngle(90 * Math.min(1, ms / 320));
    }, () => img.destroy());
  }

  /** Sprinkles food for `fed` fish around `x` (they ate just now), from the drone at `fromY`. */
  feed(fed: number, x: number, box: Box, fromY: number) {
    this.pellets.feed(fed, x, box, fromY);
  }

  /** One frame: the pellets fall / sink / rest, every running piece moves. */
  update(time: number, delta: number, box: Box) {
    this.pellets.update(time, delta, box);
    this.clock.update(delta);
  }

  /** Is there food left in the water? */
  hasFood(): boolean {
    return this.pellets.hasFood();
  }

  /** The pellet `taker` goes for: the one it has, or the nearest free one; null when none is left. */
  claim(taker: string, x: number, y: number): { x: number; y: number } | null {
    return this.pellets.claim(taker, x, y);
  }

  /** `taker` ate its pellet if it is close enough; true when it did. */
  eat(taker: string, x: number, y: number, reach: number): boolean {
    return this.pellets.eat(taker, x, y, reach);
  }

  /** Fresh water (aquariumWaterFx.ts): a pour, rings and two kinds of bubbles, a glittering clear wave, sparkles. */
  changeWater(box: Box, sea: Box, murk: Phaser.GameObjects.Rectangle, murkFrom: number, view: { x: number; y: number; width: number; height: number }, pourTop: number) {
    const job: WaterChange = { box, sea, murk, murkFrom, view, pourTop };
    playWaterChange(this, this.scene, this.rng, job);
  }

  /** Pieces shown at this level out of `n` designed. */
  count(n: number): number {
    return levelCount(n, this.level());
  }

  /** Drops what is on screen (another place, the scene asleep). */
  clear() {
    this.pellets.clear();
    this.clock.clear();
  }
}
