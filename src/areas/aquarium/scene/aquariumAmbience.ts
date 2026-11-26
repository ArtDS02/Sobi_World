// The weather and the night on the water (GĐ14, decision 034; fx-polish U5), presentation only:
// - rain (and snow, softer) rings the surface here and there, gently (design §G.1: a few faint rings of 2), only where the place has
//   a surface; the deep sea has no weather at all;
// - a few bubbles drift up through the water (the painted fx_bubble, else the rimmed stand-in);
// - at night fireflies drift over the water (painted body + a soft additive halo ≤ 0.35, a slow pulse out of step), the moon's
//   light lies on the water as a column of short shimmering streaks, and (full effects) a few small stars twinkle on the edge
//   of the water; in the deep sea (no surface) little glowing specks drift instead.
// Counts follow the effects level (off none, light about half, the twinkle only at full). Reads only the place and two flags.
import * as Phaser from 'phaser';
import type { Rng } from '../../../core/rng';
import type { EffectsScale } from '../../../systems/animation/rankAtmosphere';
import { fxScale } from '../../../ui/world/fxLevel';
import { ensureFxTextures, FX_MOTE, FX_SPARK4, FX_STREAK } from '../../../ui/world/fxTextures';
import { textureKey } from '../../../ui/world/keys';
import { ensureSoftTextures, SOFT_GLOW } from '../../../ui/world/softTextures';
import { AQ_FX, ensureAquariumFxTextures } from './aquariumFxTextures';
import { levelCount, moonColumn, twinkle, type MoonStreak } from './aquariumFxPlan';
import { AQUARIUM_VIEW, type AquariumPlace } from './aquariumView';

const FULL = fxScale('full', false);
const FIREFLY = { art: 'fx_env_fireflies', halo: 'fx_env_glow', tint: 0xd2ff80, haloAlpha: 0.35 } as const;
/** Where the moon's column lies across the water (share of its width): under the bright spot of the backdrops' sky. */
const MOON_AT = 0.62;
/** Rain / snow rings: how faint (× the ring's own alpha) and how wide (≤ 56 px keeps them at 2 rings). */
const DROP_RING = { rain: { alpha: 0.6, px: [36, 20] }, snow: { alpha: 0.45, px: [30, 0] } } as const;

interface Drift {
  img: Phaser.GameObjects.Image;
  speed: number;
}

interface Glow {
  img: Phaser.GameObjects.Image;
  halo: Phaser.GameObjects.Image | null;
  x: number;
  y: number;
  phase: number;
  speed: number;
  /** Pulse rate (0 = steady: no twinkle at this level). */
  hz: number;
  alpha: number;
}
interface Streak extends MoonStreak {
  img: Phaser.GameObjects.Image;
  x: number;
  y: number;
}
interface Star {
  img: Phaser.GameObjects.Image;
  hz: number;
  phase: number;
  scale: number;
}

export class AquariumAmbience {
  private glows: Glow[] = [];
  private streaks: Streak[] = [];
  private stars: Star[] = [];
  private drifts: Drift[] = [];
  private nextDrop = 0;
  private shown = '';
  private place: AquariumPlace | null = null;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly rng: Rng,
    /** Rings the water at (x, y), `px` wide, `alpha` × the ring's own. */
    private readonly ripple: (x: number, y: number, px: number, alpha: number) => void,
    private readonly level: () => EffectsScale = () => FULL,
  ) {
    ensureSoftTextures(scene);
    ensureFxTextures(scene);
    ensureAquariumFxTextures(scene);
  }

  /** The night came or went, the place or the effects level changed: the fireflies / specks and the moon follow. */
  set(place: AquariumPlace, night: boolean) {
    const level = this.level();
    const key = `${place.water.left}|${place.water.top}|${place.surface}|${night}|${level.particles}|${level.twinkle}`;
    if (key === this.shown) return;
    this.shown = key;
    this.place = place;
    this.drop();
    const a = AQUARIUM_VIEW.ambience;
    const w = place.water;
    this.driftBubbles(w, levelCount(a.bubbles, level));
    if (!night) return;
    const deep = !place.surface;
    const depth = AQUARIUM_VIEW.depth.night + 1;
    // Fireflies over the water (the air above the surface), or specks all through the deep water.
    const top = deep ? w.top : w.top - a.fireflyBand;
    const bottom = deep ? w.bottom : w.top - 12;
    const body = textureKey(FIREFLY.art);
    const painted = this.scene.textures.exists(body);
    const frames = painted ? Math.max(1, this.scene.textures.get(body).frameTotal - 1) : 1;
    const haloKey = this.scene.textures.exists(textureKey(FIREFLY.halo)) ? textureKey(FIREFLY.halo) : SOFT_GLOW;
    for (let i = 0; i < levelCount(a.fireflies, level); i += 1) {
      const x = w.left + this.rng.next() * (w.right - w.left);
      const y = top + this.rng.next() * (bottom - top);
      const near = this.rng.next();
      const g: Glow = { img: null as unknown as Phaser.GameObjects.Image, halo: null, x, y, phase: this.rng.next() * Math.PI * 2, speed: 0.4 + this.rng.next() * 0.6, hz: level.twinkle ? 0.25 + this.rng.next() * 0.45 : 0, alpha: 0.6 + 0.3 * near };
      if (deep) {
        // Glowing specks of the deep: a real light, small and soft.
        g.img = this.scene.add.image(x, y, SOFT_GLOW).setDepth(depth).setTint(0x9fe8ff).setScale(0.1 + this.rng.next() * 0.06).setBlendMode(Phaser.BlendModes.ADD);
        g.alpha = 0.35;
      } else {
        const px = 20 + 8 * near;
        g.img = this.scene.add.image(x, y, painted ? body : FX_MOTE, painted && frames > 1 ? i % frames : undefined).setDepth(depth + 1).setBlendMode(Phaser.BlendModes.ADD);
        if (!painted) g.img.setTint(FIREFLY.tint);
        g.img.setScale(px / Math.max(g.img.frame.width, g.img.frame.height)).setData('fxBand', near < 0.33 ? 'far' : near < 0.66 ? 'mid' : 'near');
        g.halo = this.scene.add.image(x, y, haloKey).setDepth(depth).setTint(FIREFLY.tint).setBlendMode(Phaser.BlendModes.ADD);
        g.halo.setScale((px * 1.3) / Math.max(g.halo.frame.width, g.halo.frame.height));
      }
      this.glows.push(g);
    }
    if (deep) return;
    // The moon's light on the water: a column of short streaks (paint, not additive), and small stars twinkling on its edge.
    const mx = w.left + (w.right - w.left) * MOON_AT;
    if (level.particles > 0) {
      // The soft body of the column (paint): a pale vertical glow the streaks lie on.
      const band = this.scene.add.image(mx, w.top + 50, SOFT_GLOW).setDepth(AQUARIUM_VIEW.depth.pellet - 2).setTint(0xe6eeff).setAlpha(0.32);
      band.setScale(170 / band.width, 300 / band.height);
      this.streaks.push({ dx: 0, dy: 50, lengthPx: 170, alpha: 0.32, hz: 0, phase: 0, img: band, x: mx, y: w.top + 50 });
    }
    for (const s of moonColumn(this.rng, level)) {
      // On the far water (above the surface line: no fish there) over the night tint; under water, beneath the fish.
      const img = this.scene.add.image(mx + s.dx, w.top + s.dy, FX_STREAK).setDepth(s.dy < 0 ? depth : AQUARIUM_VIEW.depth.pellet - 1).setTint(0xeef3ff);
      img.setScale(s.lengthPx / img.width, 9 / img.height);
      this.streaks.push({ ...s, img, x: mx + s.dx, y: w.top + s.dy });
    }
    if (!level.twinkle) return;
    for (let i = 0; i < 4; i += 1) {
      const x = mx + (i - 1.5) * 55 + (this.rng.next() * 2 - 1) * 16;
      const img = this.scene.add.image(x, w.top - 30 + this.rng.next() * 26, FX_SPARK4).setDepth(depth + 1).setTint(0xf6f8ff).setBlendMode(Phaser.BlendModes.ADD);
      const scale = (20 + this.rng.next() * 8) / img.width;
      img.setScale(scale).setAlpha(0);
      this.stars.push({ img, hz: 0.35 + this.rng.next() * 0.2, phase: this.rng.next() * Math.PI * 2, scale });
    }
  }

  /** One frame: drops on the water while it rains or snows, the fireflies wander and pulse, the moon's streaks shimmer. */
  update(time: number, delta: number, weather: string) {
    const level = this.level();
    const a = AQUARIUM_VIEW.ambience;
    const t = time / 1000;
    const place = this.place;
    if (!place) return;
    const wet = weather === 'rainy' || weather === 'snowy';
    if (wet && place.surface && level.particles > 0 && time >= this.nextDrop) {
      const w = place.water;
      const rain = weather === 'rainy';
      const ring = rain ? DROP_RING.rain : DROP_RING.snow;
      this.nextDrop = time + ((rain ? a.rainMs : a.snowMs) / level.particles) * (0.5 + this.rng.next());
      this.ripple(w.left + this.rng.next() * (w.right - w.left), w.top + this.rng.next() * 10, ring.px[0] + this.rng.next() * ring.px[1], ring.alpha);
    }
    for (const d of this.drifts) {
      d.img.y -= (d.speed * Math.min(Math.max(delta, 0), 100)) / 1000;
      if (d.img.y < place.water.top + 6) d.img.y = place.water.bottom;
    }
    for (const g of this.glows) {
      const x = g.x + Math.sin(t * g.speed + g.phase) * 40;
      const y = g.y + Math.sin(t * g.speed * 1.7 + g.phase * 2) * 16;
      const wave = g.hz > 0 ? 0.5 + 0.5 * Math.sin(t * g.hz * Math.PI * 2 + g.phase) : 0.5;
      const pulse = 0.5 + 0.5 * wave;
      g.img.setPosition(x, y).setAlpha(g.alpha * pulse);
      g.halo?.setPosition(x, y).setAlpha(Math.min(FIREFLY.haloAlpha, FIREFLY.haloAlpha * pulse));
    }
    for (const s of this.streaks) s.img.setX(s.x + Math.sin(t * s.hz * Math.PI * 2 + s.phase) * 6).setAlpha(s.alpha * (0.75 + 0.25 * Math.sin(t * s.hz * 3 + s.phase)));
    for (const s of this.stars) {
      const k = twinkle(t, s.hz, s.phase);
      s.img.setAlpha(0.9 * k).setScale(s.scale * (0.6 + 0.4 * k));
    }
  }

  /** `n` bubbles spread through the water, rising slowly at their own pace (two sizes, the small ones fainter). */
  private driftBubbles(w: { left: number; right: number; top: number; bottom: number }, n: number) {
    const art = textureKey(AQUARIUM_VIEW.bubbleArt);
    const key = this.scene.textures.exists(art) ? art : AQ_FX.bubble;
    for (let i = 0; i < n; i += 1) {
      const big = i % 3 === 0;
      const img = this.scene.add.image(w.left + this.rng.next() * (w.right - w.left), w.top + this.rng.next() * (w.bottom - w.top), key).setDepth(AQUARIUM_VIEW.depth.bubble);
      img.setScale((big ? 16 + this.rng.next() * 6 : 8 + this.rng.next() * 4) / Math.max(img.width, img.height)).setAlpha(big ? 0.7 : 0.5);
      this.drifts.push({ img, speed: (big ? 22 : 16) + this.rng.next() * 20 });
    }
  }

  private drop() {
    for (const g of this.glows) {
      g.img.destroy();
      g.halo?.destroy();
    }
    for (const s of this.streaks) s.img.destroy();
    for (const s of this.stars) s.img.destroy();
    for (const d of this.drifts) d.img.destroy();
    this.drifts = [];
    this.glows = [];
    this.streaks = [];
    this.stars = [];
  }
}
