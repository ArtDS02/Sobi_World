// The night sky of the farm (fx-polish U2), drawn under the backdrop for DayNightLayer: stars in three sizes (four-point sparks
// and soft motes) that twinkle slowly out of phase at "full" effects only, and a painted moon (body, shaded rim, craters, a light
// spot) in a breathing halo. When the night comes in, the stars appear one after another (40 ms apart). "off" keeps plain static
// dots (no particles); "light" half the stars, never twinkling; reduce motion stills every movement. No per-frame work of its own.
import * as Phaser from 'phaser';
import { DAY_NIGHT_VIEW } from '../../../../core/config/dayNight';
import type { EffectsMode } from '../../../../systems/animation/rankAtmosphere';
import { fxCount, fxRng, fxScale } from '../../../../ui/world/fxLevel';
import { FX_MOTE, FX_SPARK4, ensureFxTextures } from '../../../../ui/world/fxTextures';
import type { WorldRect } from '../view/farmCamera';
import { starPoints } from '../view/skyPaint';

export interface NightLevel {
  mode: EffectsMode;
  still: boolean;
}

/** Star sizes (display px) by tier: small soft motes, medium and big sparks (with a soft glow behind). Share: 50 / 32 / 18 %. */
const TIERS = [
  { key: FX_MOTE, px: 10, alpha: 1, glow: 0, upTo: 0.5 },
  { key: FX_SPARK4, px: 17, alpha: 1, glow: 0.55, upTo: 0.82 },
  { key: FX_SPARK4, px: 26, alpha: 1, glow: 0.65, upTo: 1 },
] as const;
const GLOW_SIZE = 1.5;
const STAR_TINTS = [0xfffbe8, 0xfff1c8, 0xe6eeff] as const;
/** Share of the stars that twinkle, their rate (Hz) and the dimmest they get (times their own alpha). */
const TWINKLE = { share: 0.7, hz: [0.2, 0.6], low: 0.25 } as const;
const REVEAL = { staggerMs: 40, ms: 360 } as const;
/** Moon tones: shaded rim, body, crater, light spot; the halo breathes over 6 s. */
const MOON = { rim: 0xc8a96a, body: 0xfff4cc, crater: 0xd9bf80, craterLip: 0xfffbea, light: 0xfffdf3, sheen: 0xffe9b0, sheenAlpha: 0.32, breathMs: 3000, breathScale: 1.08 } as const;

export class NightSky {
  private readonly stars: Phaser.GameObjects.Container;
  private readonly dots: Phaser.GameObjects.Graphics;
  private readonly moon: Phaser.GameObjects.Container;
  private readonly halo: Phaser.GameObjects.Image;
  private readonly tweens: Phaser.Tweens.Tween[] = [];
  private breath: Phaser.Tweens.Tween | null = null;
  private rect: WorldRect | null = null;
  private levelKey = '';
  private shownStars = 0;
  private readonly haloScale: number;

  constructor(
    private readonly scene: Phaser.Scene,
    glowKey: string,
    private readonly level: () => NightLevel,
  ) {
    ensureFxTextures(scene);
    const V = DAY_NIGHT_VIEW;
    this.dots = scene.add.graphics().setDepth(V.skyDepth + 2);
    this.stars = scene.add.container(0, 0).setDepth(V.skyDepth + 2);
    const m = V.moon;
    this.halo = scene.add
      .image(0, 0, glowKey)
      .setDisplaySize(m.haloR * 2.8, m.haloR * 2.8)
      .setTint(m.halo)
      .setAlpha(Math.min(1, m.haloAlpha * 3))
      .setBlendMode(Phaser.BlendModes.ADD);
    this.haloScale = this.halo.scaleX;
    // A warm additive sheen over the disc: the night tint (MULTIPLY) greys the paint, this gives the moon its own light back.
    const sheen = scene.add.image(0, 0, glowKey).setDisplaySize(m.r * 2.6, m.r * 2.6).setTint(MOON.sheen).setAlpha(MOON.sheenAlpha).setBlendMode(Phaser.BlendModes.ADD);
    this.moon = scene.add.container(m.x, m.y, [this.halo, paintMoon(scene, m.r), sheen]).setDepth(V.skyDepth + 3);
  }

  /** The painted view changed (resize): scatter the stars again. */
  setView(rect: WorldRect) {
    this.rect = rect;
    this.build();
  }

  /** Re-reads the effects level; rebuilds when it changed (polled with the day clock). */
  refresh() {
    const l = this.level();
    if (`${l.mode}|${l.still}` !== this.levelKey) this.build();
  }

  /** Visibility of the stars and the moon; `stagger` = a phase change is fading in, so the stars appear one by one. */
  setAlpha(stars: number, moon: number, stagger: boolean) {
    const rising = this.shownStars <= 0.01 && stars > 0.01;
    this.shownStars = stars;
    this.stars.setAlpha(stars).setVisible(stars > 0.01);
    this.dots.setAlpha(stars).setVisible(stars > 0.01);
    this.moon.setAlpha(moon).setVisible(moon > 0.01);
    if (rising && stagger && !this.level().still) this.reveal();
  }

  private reveal() {
    this.stars.list.forEach((o, i) => {
      const star = o as Phaser.GameObjects.Image;
      const scale = star.getData('scale') as number;
      star.setScale(0);
      this.tweens.push(this.scene.tweens.add({ targets: star, scale, duration: REVEAL.ms, delay: i * REVEAL.staggerMs, ease: 'Back.easeOut' }));
    });
  }

  private build() {
    const l = this.level();
    this.levelKey = `${l.mode}|${l.still}`;
    for (const t of this.tweens) t.remove();
    this.tweens.length = 0;
    this.breath?.remove();
    this.breath = null;
    this.stars.removeAll(true);
    this.dots.clear();
    const scale = fxScale(l.mode, l.still);
    this.halo.setScale(this.haloScale);
    if (scale.breathe && !l.still) {
      this.breath = this.scene.tweens.add({ targets: this.halo, scale: this.haloScale * MOON.breathScale, duration: MOON.breathMs, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    }
    if (!this.rect) return;
    const points = starPoints(this.rect);
    if (scale.particles <= 0) {
      this.dots.fillStyle(DAY_NIGHT_VIEW.starColor, 1);
      for (const s of points) this.dots.fillCircle(s.x, s.y, s.r);
      return;
    }
    const keep = fxCount(points.length, scale) / Math.max(1, points.length);
    const rng = fxRng(97);
    points.forEach((p, i) => {
      const u = rng.next();
      const tint = STAR_TINTS[Math.floor(rng.next() * STAR_TINTS.length)] ?? STAR_TINTS[0];
      const twinkle = rng.next();
      const hz = TWINKLE.hz[0] + rng.next() * (TWINKLE.hz[1] - TWINKLE.hz[0]);
      const phase = rng.next();
      const spin = (rng.next() - 0.5) * 0.4;
      if (Math.floor((i + 1) * keep) === Math.floor(i * keep)) return;
      const tier = TIERS.find((t) => u < t.upTo) ?? TIERS[0];
      const glow = tier.glow > 0 ? this.addStar(p.x, p.y, FX_MOTE, tier.px * GLOW_SIZE, tint, tier.glow, 0) : null;
      const img = this.addStar(p.x, p.y, tier.key, tier.px, tint, tier.alpha, spin);
      if (!scale.twinkle || twinkle >= TWINKLE.share) return;
      const half = 500 / hz;
      // The star and its glow dim together (same timing, each from its own alpha).
      for (const [o, a] of [[img, tier.alpha], [glow, tier.glow]] as const) {
        if (!o) continue;
        this.tweens.push(this.scene.tweens.add({ targets: o, alpha: a * TWINKLE.low, duration: half, delay: phase * half * 2, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }));
      }
    });
  }

  /** One additive star shape (stars give light), sized in display px; its full scale is kept for the staggered reveal. */
  private addStar(x: number, y: number, key: string, px: number, tint: number, alpha: number, spin: number): Phaser.GameObjects.Image {
    const img = this.scene.add.image(x, y, key).setTint(tint).setAlpha(alpha).setRotation(spin).setBlendMode(Phaser.BlendModes.ADD);
    const k = px / img.width;
    img.setScale(k).setData('scale', k);
    this.stars.add(img);
    return img;
  }

  destroy() {
    for (const t of this.tweens) t.remove();
    this.breath?.remove();
  }
}

/** The moon disc: shaded rim tone under the lit body, three craters with a pale lip, a soft light spot top left. */
function paintMoon(scene: Phaser.Scene, r: number): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics();
  g.fillStyle(MOON.rim, 1).fillCircle(0, 0, r);
  g.fillStyle(MOON.body, 1).fillCircle(-r * 0.09, -r * 0.09, r * 0.9);
  const craters: readonly [number, number, number][] = [
    [r * 0.28, -r * 0.18, r * 0.22],
    [-r * 0.34, r * 0.26, r * 0.17],
    [r * 0.22, r * 0.46, r * 0.12],
  ];
  for (const [x, y, cr] of craters) {
    g.fillStyle(MOON.craterLip, 1).fillCircle(x + cr * 0.18, y + cr * 0.18, cr);
    g.fillStyle(MOON.crater, 1).fillCircle(x, y, cr * 0.9);
  }
  g.fillStyle(MOON.light, 0.7).fillCircle(-r * 0.36, -r * 0.4, r * 0.24);
  return g;
}
