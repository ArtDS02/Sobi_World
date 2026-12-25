// Draws the upgrade effect of a cloud tier / garden zone (systems/animation/upgradeFx.ts, beats in ./upgradeSequence.ts): stars
// gathering to the middle, rings and rays released, the plots lighting up one after another (a small tinted glow each, never a wash
// over the field), petals turning over as they rise, and a faint sweep of light across the sky. Generated textures posed on the
// frame loop, so it works without WebGL and under a stepped loop; it blocks nothing and removes itself.
import * as Phaser from 'phaser';
import type { AreaVfx } from '../../core/events';
import { hashSeed } from '../../core/rng';
import { effectsWith, PLAIN_COLOURS, type EffectsMode } from '../../systems/animation/rankAtmosphere';
import { parseUpgradeVfx, upgradePlan, type UpgradePlan } from '../../systems/animation/upgradeFx';
import { fxRng } from './fxLevel';
import { ensureFxTextures } from './fxTextures';
import { playPieces, runFor } from './piecePlayer';
import { ensureAtmosphereTextures, PETAL_TEXTURE, RAY_TEXTURE } from './rankAtmosphere';
import type { SceneryTheme } from './rankScenery';
import { SOFT_GLOW } from './softTextures';
import { planUpgrade } from './upgradeSequence';

export interface UpgradeBurstDeps {
  /** The rectangle around the plots, design px. */
  field: { x: number; y: number; width: number; height: number };
  /** Centres of the plots on screen (they light up from the middle outwards). */
  plots: readonly { x: number; y: number }[];
  area: keyof typeof PLAIN_COLOURS;
  /** The skin's mood (null = the plain colours of the Area). */
  theme: SceneryTheme | null;
  plan: UpgradePlan;
  /** Seed of the picture (the same effect draws the same pieces). */
  seed?: number;
}

/** A thin ring drawn large (512 px, a 7 px band): the wide rings of the upgrade and the tier change stay fine lines on screen. */
export const WIDE_RING = 'fx_up_ring_wide';

export function ensureWideRing(scene: Phaser.Scene) {
  if (scene.textures.exists(WIDE_RING)) return;
  const tex = scene.textures.createCanvas(WIDE_RING, 512, 512);
  const ctx = tex?.getContext();
  if (!tex || !ctx) return;
  const g = ctx.createRadialGradient(256, 256, 244, 256, 256, 254);
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(0.5, 'rgba(255,255,255,0.95)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(256, 256, 254, 0, Math.PI * 2);
  ctx.fill();
  tex.refresh();
}

/** Plays the sequence once on `scene`, posed on the frame loop. Everything it adds is destroyed when it ends. */
export function playUpgradeBurst(scene: Phaser.Scene, d: UpgradeBurstDeps) {
  ensureAtmosphereTextures(scene);
  ensureFxTextures(scene);
  ensureWideRing(scene);
  const { field: f, plan } = d;
  const plain = PLAIN_COLOURS[d.area];
  const colours = d.theme ? { light: d.theme.scenery, petal: d.theme.frame, spark: d.theme.frame } : plain;
  const seq = planUpgrade({ field: f, plots: d.plots, plan, colours, keys: { glow: SOFT_GLOW, petal: PETAL_TEXTURE, ring: WIDE_RING } }, fxRng(d.seed ?? 1));
  for (const layer of seq.layers) playPieces({ scene, at: { x: 0, y: 0 }, pieces: layer.pieces, depth: layer.depth });
  // A faint sweep of light across the SKY only, behind the plots (depth 5 < plots at 10), tilted by the seed.
  if (plan.skySweep <= 0) return;
  const T = plan.durationMs;
  const sky = Math.max(60, f.y + 10);
  const peak = plan.bigRay ? plan.skySweep * 1.6 : plan.skySweep;
  const ray = scene.add.image(f.x - 60, -10, RAY_TEXTURE).setOrigin(0.5, 0).setDepth(5).setTint(colours.light).setAlpha(0).setBlendMode(Phaser.BlendModes.ADD).setDisplaySize(plan.bigRay ? 190 : 90, sky).setRotation(-seq.tilt);
  const span = T * 0.85;
  runFor(
    scene,
    span,
    (ms) => {
      const u = ms / span;
      const e = (1 - Math.cos(u * Math.PI)) / 2;
      const rise = T * 0.25;
      const a = ms < rise ? ms / rise : ms < rise + T * 0.3 ? 1 : Math.max(0, 1 - (ms - rise - T * 0.3) / rise);
      ray.setX(f.x - 60 + (f.width + 120) * e).setRotation(-seq.tilt + 2 * seq.tilt * e).setAlpha(peak * a);
    },
    () => ray.destroy(),
  );
}

/** What a scene tells about itself when the FeedbackDirector hands it an effect. */
export interface UpgradeStage {
  area: keyof typeof PLAIN_COLOURS;
  /** The tier / zone on screen (0-based); -1 while it is changing. */
  shown: number;
  field: UpgradeBurstDeps['field'];
  /** Centres of the owned plots on screen. */
  plots: readonly { x: number; y: number }[];
  theme: SceneryTheme | null;
  /** The effects intensity setting and "Giảm chuyển động". */
  mode: EffectsMode;
  still: boolean;
}

/**
 * Plays `vfx` when it is an upgrade effect of this Area for the tier / zone on screen and the settings allow a moving effect.
 * Anything else (another Area's effect, a tier that is not on screen, effects off, reduced motion) plays nothing: the toast and
 * the sound already told. Returns whether it played.
 */
export function playUpgradeVfx(scene: Phaser.Scene, vfx: AreaVfx, s: UpgradeStage): boolean {
  const target = parseUpgradeVfx(vfx);
  if (!target || target.area !== s.area || target.group !== s.shown) return false;
  const plan = upgradePlan(target.rank, effectsWith(s.mode, s.still));
  if (!plan) return false;
  playUpgradeBurst(scene, { field: s.field, plots: s.plots, area: s.area, theme: s.theme, plan, seed: hashSeed(vfx.at ?? '', target.rank) });
  return true;
}
