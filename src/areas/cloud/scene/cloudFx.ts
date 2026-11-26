// The Cloud scene's motion and small drawings (decision 023), apart from CloudScene. Presentation only: skipped or instant when
// motion is reduced; none of it changes what a click does.
import * as Phaser from 'phaser';
import { anchoredCover, type WorldRect } from '../../../systems/layout/camera';
import { followContactShadow } from '../../../ui/world/contactShadow';
import { PLOTS_PER_TIER } from '../logic/config/content';
import { CLOUD_BACKDROP_REST, CLOUD_DESIGN, CLOUD_VIEW, plotCentre } from './cloudView';
import { hashSeed } from '../../../core/rng';
import { piece, within, type Piece } from '../../../systems/animation/fxPiece';
import { fxCount, fxRng } from '../../../ui/world/fxLevel';
import { effectsScale, type EffectsScale } from '../../../systems/animation/rankAtmosphere';
import { ensureFxTextures as ensureSharedFx, FX_PUFF, FX_RING, FX_SPARK4 } from '../../../ui/world/fxTextures';
import { ensureWideRing, WIDE_RING } from '../../../ui/world/upgradeBurst';
import { playPieces, runFor } from '../../../ui/world/piecePlayer';
import { planBubbles, planDropFan, planMist } from '../../../ui/world/worldBursts';

type Img = Phaser.GameObjects.Image;
const bedShadows = new WeakMap<Img, Img>();

/** Adds the shadow before its own bed so both slide with the same field container. */
export function makeCloudBed(scene: Phaser.Scene, field: Phaser.GameObjects.Container, slot: number, key: string): Img {
  const { x, y } = plotCentre(slot);
  const scale = CLOUD_VIEW.plotScale;
  const contact = scene.add.image(x, y, key).setVisible(false);
  const bed = scene.add.image(x, y, key).setScale(scale).setInteractive({ useHandCursor: true });
  bedShadows.set(bed, contact);
  field.add([contact, bed]);
  return bed;
}

export function paintCloudBed(bed: Img, key: string, tint: number, alpha: number, skin?: string | null) {
  bed.setTexture(key).setTint(tint).setAlpha(alpha);
  const contact = bedShadows.get(bed);
  if (!contact) return;
  const shadowTint = (skin ? CLOUD_VIEW.skinBedShadowTint[skin] : undefined) ?? CLOUD_VIEW.bedShadowTint;
  followContactShadow(contact, bed, 0.52, shadowTint);
  contact.setAlpha(alpha * 0.8);
}

/** A small cloud drifting across the sky behind the island. */
export interface Drift {
  img: Img;
  def: (typeof CLOUD_VIEW.drift)[number];
}

export const makeDrifts = (make: (x: number, y: number, art: string) => Img): Drift[] =>
  CLOUD_VIEW.drift.map((def) => ({ def, img: make(0, def.y, def.art).setScale(def.scale).setAlpha(def.alpha).setDepth(CLOUD_VIEW.depth.drift) }));

/** Speed of the far band of drifting clouds, design px / s; the near band goes twice as fast (depth: far : near = 1 : 2). */
const DRIFT_FAR_PX = 9;

/** The depth band of a drifting cloud: the small high ones are far, the big low one near. */
const nearDrift = (def: Drift['def']) => def.scale >= 0.6;

/** Each drifting cloud crosses the visible sky and comes back on the other side: the far band slowly, the near one twice as fast. */
export function moveDrifts(drifts: Drift[], view: WorldRect, time: number) {
  for (const { img, def } of drifts) {
    const span = view.width + img.displayWidth;
    // Its own small speed difference inside the band (from its configured period) keeps two clouds of a band out of step.
    const px = DRIFT_FAR_PX * (nearDrift(def) ? 2 : 1) * (160 / def.seconds);
    const f = ((time / 1000) * (px / span) + def.start) % 1;
    img.setX(view.x - img.displayWidth / 2 + f * span).setData('fxBand', nearDrift(def) ? 'near' : 'far');
  }
}

/** Period and phase of the n-th idle motion: spread so no two objects move in step. */
function idleTiming(n: number): { duration: number; delay: number } {
  const [lo, hi] = CLOUD_VIEW.idle.bobMs;
  const f = (n * 0.618) % 1;
  return { duration: Math.round(lo + (hi - lo) * f), delay: Math.round(f * hi) };
}

/** A brightness control (WebGL only; null on the canvas renderer), neutral until hovered. */
export function brightOf(img: Img): Phaser.FX.ColorMatrix | null {
  return img.preFX?.addColorMatrix() ?? null;
}

/** Hover brightening of a plot: a touch lighter, never coloured. */
export function setBright(fx: Phaser.FX.ColorMatrix | null, on: boolean) {
  if (!fx) return;
  if (on) fx.brightness(CLOUD_VIEW.hover.brighten);
  else fx.reset();
}

/** Hover on a plank or an arrow: it presses up (a small swell from its current scale); no glow. */
export function pressable(scene: Phaser.Scene, img: Img, opts: { paused: () => boolean; reduceMotion: () => boolean }) {
  const h = CLOUD_VIEW.hover;
  const base = { x: img.scaleX, y: img.scaleY };
  const to = (k: number) => {
    if (opts.reduceMotion()) return void img.setScale(base.x * k, base.y * k);
    scene.tweens.add({ targets: img, scaleX: base.x * k, scaleY: base.y * k, duration: h.ms, ease: 'Sine.easeOut' });
  };
  img.on(Phaser.Input.Events.POINTER_OVER, () => !opts.paused() && to(h.swell));
  img.on(Phaser.Input.Events.POINTER_OUT, () => to(1));
}

/** Code-drawn texture of the scene's caterpillar (K backend, no files); the water / bubble effects use the shared fx shapes. */
export const FX_KEYS = { pest: 'cloud_fx_pest' } as const;

export function ensureFxTextures(scene: Phaser.Scene) {
  const make = (key: string, w: number, h: number, draw: (g: Phaser.GameObjects.Graphics) => void) => {
    if (scene.textures.exists(key)) return;
    const g = scene.make.graphics({ x: 0, y: 0 }, false);
    draw(g);
    g.generateTexture(key, w, h);
    g.destroy();
  };
  ensureSharedFx(scene);
  const p = CLOUD_VIEW.pest;
  make(FX_KEYS.pest, p.width, p.height, (g) => {
    // A small green caterpillar facing right: four round segments, a darker outline, a head with an eye.
    for (let k = 0; k < 4; k += 1) {
      const x = 5 + k * 6;
      g.fillStyle(0x5c8a3a, 1).fillCircle(x, 9, 5);
      g.fillStyle(k === 3 ? 0x9bd36a : 0x86c95a, 1).fillCircle(x, 9, 4);
    }
    g.fillStyle(0x2f3a24, 1).fillCircle(25, 7.5, 1.2);
    g.lineStyle(1, 0x5c8a3a, 1).lineBetween(24, 4, 26, 1);
  });
}

let shot = 0;
const nextRng = (salt: number) => fxRng(hashSeed('cloud-fx', salt, (shot += 1)));
const FULL = effectsScale('full');

/** Water drops jump out of the spring and fall back in arcs, landing in flat rings with droplets (hover answer of the spring). */
export function splash(scene: Phaser.Scene, x: number, y: number, scale: EffectsScale = FULL) {
  const f = CLOUD_VIEW.buildingFx;
  const drops = fxCount(f.drops + 1, scale);
  if (drops === 0) return;
  ensureSharedFx(scene);
  const rng = nextRng(1);
  const fan = planDropFan({ count: drops, reach: [24, 72], rise: [36, 62], ground: [0, 12], spreadMs: 240, sizePx: [26, 32], ringTint: 0xf4fbff }, rng);
  const pieces = [piece({ key: FX_RING, tint: 0x4aa6e0, lifeMs: 520, sizePx: 96, flatten: 0.35, curve: 'ring', alpha: 0.8, fadeFrom: 0.2 }), ...fan, ...planMist(rng, 16, fxCount(2, scale), 0)];
  playPieces({ scene, at: { x, y }, pieces, depth: CLOUD_VIEW.depth.building + 20 });
}

/** Bubbles of mixed sizes rise out of the cauldron, swaying, and pop into thin rings (hover answer of the cauldron). */
export function bubbles(scene: Phaser.Scene, x: number, y: number, scale: EffectsScale = FULL) {
  const n = fxCount(CLOUD_VIEW.buildingFx.bubbles, scale);
  if (n === 0) return;
  ensureSharedFx(scene);
  playPieces({ scene, at: { x, y }, pieces: planBubbles(nextRng(2), n, 60, 0xa889e6, 0x8a64d6), depth: CLOUD_VIEW.depth.building + 20 });
}

/** A slow up-and-down float; `n` picks its own period and phase. */
export function floatIdle(scene: Phaser.Scene, targets: Phaser.GameObjects.GameObject[], px: number, n: number) {
  const { duration, delay } = idleTiming(n);
  scene.tweens.add({ targets, y: `-=${px}`, duration, delay, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
}

/** A round counter over a building: a white-rimmed pill and its text. */
export interface Badge {
  box: Phaser.GameObjects.Graphics;
  text: Phaser.GameObjects.Text;
}

/** Shows `text` in the pill (hidden when empty); `ready` paints it in the "come and take it" colour. */
export function drawBadge(b: Badge, text: string, ready: boolean) {
  const s = CLOUD_VIEW.badge;
  b.text.setText(text).setVisible(text !== '');
  b.box.clear().setVisible(text !== '');
  if (!text) return;
  const w = Math.max(s.minWidth, b.text.width + 22);
  b.box.fillStyle(s.border, 1).fillRoundedRect(-w / 2 - 3, -s.height / 2 - 3, w + 6, s.height + 6, (s.height + 6) / 2);
  b.box.fillStyle(ready ? s.readyBackground : s.background, 1).fillRoundedRect(-w / 2, -s.height / 2, w, s.height, s.height / 2);
}

/** A band of soft clouds that sweeps over the field while the tier changes (hidden otherwise). */
export function makeVeil(make: (x: number, y: number, art: string) => Img): Img[] {
  const v = CLOUD_VIEW;
  const m = v.tierMove;
  const centre = plotCentre(Math.floor(PLOTS_PER_TIER / 2));
  const arts = ['env_cloud_a', 'env_cloud_c', 'env_cloud_b', 'env_cloud_e', 'env_cloud_a', 'env_cloud_d'];
  return arts.map((art, k) => {
    const col = k % 3;
    const row = Math.floor(k / 3);
    const img = make(centre.x + (col - 1) * 300 + row * 120 - 60, centre.y + (row - 0.5) * 150, art).setScale(m.veilScale + (k % 2) * 0.2);
    img.preFX?.addBlur(0, m.veilBlur, m.veilBlur, 1);
    return img.setDepth(v.depth.veil).setAlpha(0).setVisible(false);
  });
}

export interface TierMove {
  field: Phaser.GameObjects.Container;
  backdrop: Img;
  veil: Img[];
  title: Phaser.GameObjects.Text;
  /** +1 going up, −1 going down. */
  dir: number;
  /** Puts the new tier on screen (called while the clouds cover the field); returns the title's resting scale. */
  swap: () => number;
  done: () => void;
}

const sineIn = (u: number) => 1 - Math.cos((u * Math.PI) / 2), sineOut = (u: number) => Math.sin((u * Math.PI) / 2), sineInOut = (u: number) => (1 - Math.cos(u * Math.PI)) / 2;
const backOut = (u: number) => 1 + 2.70158 * (u - 1) ** 3 + 1.70158 * (u - 1) ** 2;
const clamp01 = (u: number) => Math.min(1, Math.max(0, u));

// Two thin bands of wisps sweeping across the field while the tier changes (far: small, pale, slow, high; near: bigger, clearer,
// 2x as fast, low), kept to the field so the frame never washes over; a fine ring and a few stars as the new tier shows.
function tierWisps(dir: number, atMs: number): Piece[] {
  const rng = nextRng(3 + dir);
  const out: Piece[] = [];
  const bands = [
    { n: 3, y: -120, size: [120, 150], speed: 240, alpha: 0.3, tint: 0xd9d4f2, from: -520 },
    { n: 2, y: 100, size: [160, 190], speed: 480, alpha: 0.45, tint: 0xf2ecfc, from: -640 },
  ] as const;
  for (const b of bands) {
    for (let k = 0; k < b.n; k++) {
      const x0 = b.from + k * 210 + within(rng, -30, 30);
      out.push(piece({ key: FX_PUFF, tint: b.tint, delayMs: Math.round(k * 70 + rng.next() * 40), lifeMs: Math.round(within(rng, 1000, 1150)), sizePx: within(rng, b.size[0], b.size[1]), x0, y0: b.y + within(rng, -24, 24), vx: b.speed * within(rng, 0.9, 1.1), vy: -dir * 12, spin: within(rng, -8, 8), curve: 'grow', alpha: b.alpha, fadeFrom: 0.5 }));
    }
  }
  out.push(piece({ key: WIDE_RING, tint: 0xe9a840, delayMs: atMs + 80, lifeMs: 620, sizePx: 640, flatten: 0.42, curve: 'ring', alpha: 0.85, fadeFrom: 0.35 }));
  for (let k = 0; k < 4; k++) {
    const a = ((k + 0.5) / 4) * Math.PI * 2 + rng.next() * 0.4;
    out.push(piece({ key: FX_SPARK4, tint: 0xf0b43c, delayMs: atMs + 120 + k * 70, lifeMs: 520, sizePx: within(rng, 36, 44), x0: Math.cos(a) * within(rng, 220, 300), y0: Math.sin(a) * within(rng, 70, 120), vy: -30, spin: within(rng, 80, 140), curve: 'pop', alpha: 1, fadeFrom: 0.5 }));
  }
  return out;
}

/**
 * The pass through the clouds: the field sinks (going up) or rises (going down) and fades while a band of clouds closes in
 * from the side we travel to and the sky shifts a little (parallax); the new tier comes from the other side as they part, wisps of
 * cloud streaming past in two depths. Posed on the frame loop (not tweens), with the same timing.
 */
export function playTierMove(scene: Phaser.Scene, t: TierMove) {
  const m = CLOUD_VIEW.tierMove;
  const { dir } = t;
  const centre = plotCentre(Math.floor(PLOTS_PER_TIER / 2));
  const skyY = t.backdrop.y;
  const veil = (k: number) => (k % 2 ? 0 : m.veilAlpha * 0.38); // every other cloud, faint: the pass never washes the frame
  const homes = t.veil.map((_, k) => centre.y + (Math.floor(k / 3) - 0.5) * 150);
  t.veil.forEach((img, k) => img.setVisible(true).setAlpha(0).setY(homes[k]! - dir * m.travel));
  ensureSharedFx(scene);
  ensureWideRing(scene);
  playPieces({ scene, at: centre, pieces: tierWisps(dir, m.outMs), depth: CLOUD_VIEW.depth.veil + 1 });
  let fit = 1;
  let swapped = false;
  let finished = false;
  const skyMs = (m.outMs + m.inMs) * 2 + 40;
  runFor(
    scene,
    skyMs,
    (ms) => {
      // The sky goes and comes back (yoyo with a short hold at the far end).
      const half = m.outMs + m.inMs;
      const sky = ms < half ? sineInOut(ms / half) : ms < half + 40 ? 1 : sineInOut(1 - (ms - half - 40) / half);
      t.backdrop.setY(skyY + dir * m.sky * sky);
      if (ms < m.outMs) {
        const u = ms / m.outMs;
        t.field.setY(dir * m.shift * sineIn(u)).setAlpha(1 - sineIn(u));
        t.veil.forEach((img, k) => {
          const v = sineOut(clamp01((ms - (k % 3) * 30) / m.outMs));
          img.setY(homes[k]! - dir * m.travel * (1 - v)).setAlpha(veil(k) * v);
        });
        return;
      }
      if (!swapped) {
        swapped = true;
        fit = t.swap();
        t.veil.forEach((img, k) => img.setY(homes[k]!).setAlpha(veil(k)));
      }
      const u = clamp01((ms - m.outMs) / m.inMs);
      if (finished) return;
      t.field.setY(-dir * m.shift * (1 - sineOut(u))).setAlpha(sineOut(u));
      t.veil.forEach((img, k) => img.setY(homes[k]! + dir * m.travel * sineIn(u)).setAlpha(veil(k) * (1 - sineIn(u))).setVisible(u < 1));
      t.title.setScale(fit * (0.85 + 0.15 * backOut(u)));
      if (u >= 1) {
        finished = true;
        t.done();
      }
    },
  );
}

/**
 * The backdrop covers the whole visible view (wider or taller than the design frame), keeping its proportions. It grows around
 * the centre of the plots' field, so the cream field stays under the beds when the window is not 16:9.
 */
export function coverBackdrop(backdrop: Img, view: WorldRect) {
  const rest = CLOUD_BACKDROP_REST;
  // A little taller than the view so the sky can shift during a tier change without showing an edge.
  const sky = CLOUD_VIEW.tierMove.sky;
  const padded = { x: view.x, y: view.y - sky, width: view.width, height: view.height + sky * 2 };
  const fit = anchoredCover(padded, rest, plotCentre(Math.floor(PLOTS_PER_TIER / 2)));
  backdrop.setDisplaySize(rest.width * fit.scale, rest.height * fit.scale).setPosition(fit.x, fit.y);
}

/** The flat sky behind the backdrop (seen only where the image does not reach). */
export function paintSky(sky: Phaser.GameObjects.Graphics, night: boolean) {
  const { width, height } = CLOUD_DESIGN;
  const v = CLOUD_VIEW;
  const bleed = width * 2;
  sky.clear();
  sky.fillStyle(night ? v.sky.nightTop : v.sky.dayTop, 1).fillRect(-bleed, -bleed, width + bleed * 2, height + bleed * 2);
  sky.fillStyle(night ? v.sky.nightBottom : v.sky.dayBottom, 1).fillRect(-bleed, height * 0.55, width + bleed * 2, height + bleed);
}
