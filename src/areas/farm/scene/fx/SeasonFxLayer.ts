// Seasonal environment FX on the farm (DECISIONS MU-2): runs the emitters of config/seasonFx.ts for
// the shown season + day / night phase. Sprites are pooled per texture and reused (never more
// than each emitter's maxActive alive); spawn timing, motion and fades come from the pure
// seasonFxRules.ts, depth bands and wind gusts from seasonFxDepth.ts. View-only: no input, no
// physics, nothing the pigs or camera read. 'ground' sprites sit just under every actor (pigs,
// buildings), 'air' ones under the day / night tint, 'glow' ones (fireflies) over it like the window
// glows. Hidden with reduceMotion (spec §10.4); the effects level (off / light / full) thins them.
// A missing texture silently skips its emitter.
import * as Phaser from 'phaser';
import type { AssetRegistry } from '../../../../core/assets/registry';
import { DAY_NIGHT_VIEW, type DayPhase } from '../../../../core/config/dayNight';
import { FARM_VIEW } from '../config/farmView';
import { SEASON_VIEW, type SeasonId } from '../../../../core/config/seasons';
import type { FxEmitter } from '../config/seasonFx';
import {
  activeEmitters,
  particlePose,
  spawnParticle,
  type ActiveEmitter,
  type FxAnchor,
  type FxParticle,
} from './seasonFxRules';
import { GustTrack } from './seasonFxDepth';
import { mulberry32, type Rng } from '../../../../core/rng';
import { fxRng, fxScale } from '../../../../ui/world/fxLevel';
import { ensureFxTextures } from '../../../../ui/world/fxTextures';
import { ensureSeasonShapes } from './seasonFxShapes';
import type { EffectsMode } from '../../../../systems/animation/rankAtmosphere';
import { textureKey } from '../view/textureKeys';

interface Live {
  active: ActiveEmitter;
  p: FxParticle;
  img: Phaser.GameObjects.Image;
  /** Scale of the longest side; a flipping petal narrows its width only. */
  scale: number;
  halo: Phaser.GameObjects.Image | null;
}

/** ground: just under the Y-sorted actor band (layers 0–3 are the backdrop bands). */
const DEPTH = {
  ground: FARM_VIEW.BACK_LAYER_DEPTH + 3.5 * FARM_VIEW.BACK_LAYER_STEP,
  air: FARM_VIEW.OVERLAY_DEPTH - SEASON_VIEW.fxAirDepthBelowOverlay,
  glow: FARM_VIEW.OVERLAY_DEPTH - DAY_NIGHT_VIEW.glowDepthBelowOverlay,
} as const;
const BANDS = ['far', 'mid', 'near'] as const;
const HALO = { art: 'fx_env_glow', maxAlpha: 0.35 } as const;

const keyOf = (e: FxEmitter): string => e.code ?? textureKey(e.art);
const mean = (r: readonly [number, number]) => (r[0] + r[1]) / 2;

export class SeasonFxLayer {
  private emitters: ActiveEmitter[] = [];
  private readonly live: Live[] = [];
  private readonly pool = new Map<string, Phaser.GameObjects.Image[]>();
  private readonly nextAt = new Map<string, number>();
  private key = '';
  private at: { season: SeasonId; phase: DayPhase } | null = null;
  private hidden = false;
  private prewarm = false;
  private level = fxScale('full', false);
  private gusts: GustTrack | null = null;
  private gustsSeen = 0;
  /** The view the live particles were placed in (the camera can settle after the first fill). */
  private placedIn: { x: number; y: number; width: number; height: number } | null = null;
  private readonly rng: Rng;
  private readonly gustSeed: number;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly assets: AssetRegistry,
    private readonly anchors: () => readonly FxAnchor[],
    seed: number,
  ) {
    this.rng = mulberry32(seed);
    this.gustSeed = seed + 17;
    ensureFxTextures(scene);
    ensureSeasonShapes(scene);
  }

  /** Season / phase changed: new emitter set; particles already alive finish their life. */
  set(season: SeasonId, phase: DayPhase) {
    const key = `${season}:${phase}:${this.level.particles}`;
    if (key === this.key) return;
    this.key = key;
    this.at = { season, phase };
    this.emitters = activeEmitters(season, phase, undefined, undefined, this.level.particles).filter((a) =>
      this.scene.textures.exists(keyOf(a.emitter)),
    );
    const ids = new Set(this.emitters.map((a) => a.emitter.id));
    for (const id of [...this.nextAt.keys()]) if (!ids.has(id)) this.nextAt.delete(id);
    this.gusts = season === 'autumn' || season === 'winter' ? (this.gusts ?? new GustTrack(fxRng(this.gustSeed))) : null;
    if (this.live.length === 0) this.prewarm = true;
  }

  /** The player's effects level: fewer particles at light, none at off, no twinkle below full; `damp` thins them further (0..1). */
  setLevel(mode: EffectsMode, damp = 1) {
    const base = fxScale(mode, false);
    const next = { ...base, particles: base.particles * damp };
    if (next.particles === this.level.particles && next.twinkle === this.level.twinkle) return;
    this.level = next;
    if (next.particles <= 0) while (this.live.length) this.release(this.live.pop()!);
    this.key = '';
    if (this.at) this.set(this.at.season, this.at.phase);
  }

  /** Dev / capture: a wind gust starts now (autumn and winter only). */
  forceGust() {
    this.gusts?.force();
  }

  /** reduceMotion: no FX at all. */
  setHidden(hidden: boolean) {
    if (hidden === this.hidden) return;
    this.hidden = hidden;
    if (hidden) while (this.live.length) this.release(this.live.pop()!);
    else this.prewarm = true;
  }

  update(time: number) {
    if (this.hidden) return;
    if (this.prewarm) {
      this.prewarm = false;
      this.fill(time);
    }
    this.followView();
    for (const a of this.emitters) this.maybeSpawn(a, time);
    this.gustBursts(time);
    for (let i = this.live.length - 1; i >= 0; i--) {
      const l = this.live[i]!;
      const e = l.active.emitter;
      const gust = e.gust && this.gusts ? this.gusts.offset(l.p.depth, time) - l.p.gust0 : 0;
      const wind = e.gust && this.gusts ? this.gusts.wind(l.p.depth, time) : 0;
      const pose = particlePose(e, l.p, time, gust, wind);
      if (!pose.alive) {
        this.release(l);
        this.live.splice(i, 1);
        continue;
      }
      l.img.setPosition(pose.x, pose.y).setAngle(pose.angle).setAlpha(pose.alpha).setScale(l.scale * pose.scaleX, l.scale);
      if (e.flap && this.frameCount(l.active) > 1) l.img.setFrame(pose.frame);
      if (l.halo && e.halo) l.halo.setPosition(pose.x, pose.y).setAlpha(Math.min(HALO.maxAlpha, e.halo.alpha, pose.alpha * e.halo.alpha));
    }
  }

  destroy() {
    for (const l of this.live) {
      l.img.destroy();
      l.halo?.destroy();
    }
    for (const list of this.pool.values()) for (const img of list) img.destroy();
    this.live.length = 0;
    this.pool.clear();
  }

  private frameCount(a: ActiveEmitter): number {
    if (a.emitter.code) return 1;
    return this.assets.manifest.fx.find((r) => r.id === a.emitter.art)?.frames?.count ?? 1;
  }

  /** The season shows full from the first frame: particles start part-way through their lives. */
  private fill(time: number) {
    const view = this.scene.cameras.main.worldView;
    for (const a of this.emitters) {
      const e = a.emitter;
      const n = Math.min(a.maxActive, Math.round((a.chance * mean(e.burst) * mean(e.lifetimeMs)) / mean(a.intervalMs)));
      const frames = this.frameCount(a);
      for (let k = 0; k < n; k++) {
        const p = spawnParticle(e, frames, view, this.anchors(), time, this.rng, this.level.twinkle);
        if (!p) break;
        p.bornAt = time - this.rng.next() * p.lifeMs;
        this.add(a, p, frames, time);
      }
    }
  }

  /** The camera view changed (it settles after the scene's first frames, the window resizes): the ambient particles keep
   *  their place relative to the view instead of crowding the old one. */
  private followView() {
    const v = this.scene.cameras.main.worldView;
    const o = this.placedIn;
    this.placedIn = { x: v.x, y: v.y, width: v.width, height: v.height };
    if (!o || o.width <= 0 || o.height <= 0) return;
    if (Math.abs(o.x - v.x) + Math.abs(o.y - v.y) + Math.abs(o.width - v.width) + Math.abs(o.height - v.height) < 1) return;
    for (const l of this.live) {
      if (l.active.emitter.area === 'anchors') continue;
      l.p.x0 = v.x + ((l.p.x0 - o.x) * v.width) / o.width;
      l.p.y0 = v.y + ((l.p.y0 - o.y) * v.height) / o.height;
    }
  }

  /** A gust began: its emitters with a gust burst (wind streaks) spawn that many at once, within their cap. */
  private gustBursts(time: number) {
    if (!this.gusts) return;
    this.gusts.offset(2, time);
    if (this.gusts.started === this.gustsSeen) return;
    this.gustsSeen = this.gusts.started;
    const view = this.scene.cameras.main.worldView;
    for (const a of this.emitters) {
      const range = a.emitter.gustBurst;
      if (!range) continue;
      const alive = this.live.filter((l) => l.active.emitter.id === a.emitter.id).length;
      const n = Math.round(range[0] + (range[1] - range[0]) * this.rng.next());
      const frames = this.frameCount(a);
      for (let k = 0; k < Math.min(n, a.maxActive - alive); k++) {
        const p = spawnParticle(a.emitter, frames, view, this.anchors(), time, this.rng, this.level.twinkle);
        if (!p) return;
        this.add(a, p, frames, time);
      }
    }
  }

  private maybeSpawn(a: ActiveEmitter, time: number) {
    const e = a.emitter;
    const due = this.nextAt.get(e.id);
    const wait = () => a.intervalMs[0] + (a.intervalMs[1] - a.intervalMs[0]) * this.rng.next();
    if (due === undefined) {
      // First attempt after a random part of one interval: emitters do not all fire at once.
      this.nextAt.set(e.id, time + wait() * this.rng.next());
      return;
    }
    if (time < due) return;
    const alive = this.live.filter((l) => l.active.emitter.id === e.id).length;
    // Behind the cap (deaths since the last try): try again sooner and always spawn, so the count stays at the cap
    // and light stays half of full whatever the spawn luck.
    const behind = alive < a.maxActive;
    this.nextAt.set(e.id, time + wait() * (behind ? 0.5 : 1));
    if (!behind && this.rng.next() >= a.chance) return;
    const drawn = Math.round(e.burst[0] + (e.burst[1] - e.burst[0]) * this.rng.next());
    const burst = a.maxActive - alive > drawn ? e.burst[1] : drawn;
    const view = this.scene.cameras.main.worldView;
    const frames = this.frameCount(a);
    for (let n = 0; n < Math.min(burst, a.maxActive - alive); n++) {
      const p = spawnParticle(e, frames, view, this.anchors(), time, this.rng, this.level.twinkle);
      if (!p) return;
      this.add(a, p, frames, time);
    }
  }

  private add(a: ActiveEmitter, p: FxParticle, frames: number, time: number) {
    const e = a.emitter;
    if (e.gust && this.gusts) p.gust0 = this.gusts.offset(p.depth, time);
    const img = this.take(keyOf(e), e, p, frames);
    const scale = p.size / Math.max(img.frame.width, img.frame.height);
    img.setScale(scale);
    const haloKey = textureKey(HALO.art);
    const halo = e.halo && this.scene.textures.exists(haloKey) ? this.take(haloKey, e, p, 1) : null;
    if (halo && e.halo) {
      const [lo, hi] = e.halo.px ?? [0, Infinity];
      const px = Math.max(lo, Math.min(hi, p.size * e.halo.size));
      halo.setScale(px / Math.max(halo.frame.width, halo.frame.height)).setBlendMode(Phaser.BlendModes.ADD).setTint(e.halo.tint);
    }
    this.live.push({ active: a, p, img, scale, halo });
  }

  private take(key: string, e: FxEmitter, p: FxParticle, frames: number): Phaser.GameObjects.Image {
    const img = this.pool.get(key)?.pop() ?? this.scene.add.image(0, 0, key);
    if (frames > 1) img.setFrame(p.frame);
    img
      .setDepth(DEPTH[e.layer])
      .setBlendMode(e.blend === 'add' ? Phaser.BlendModes.ADD : Phaser.BlendModes.NORMAL)
      .setAlpha(0)
      .setVisible(true)
      .setActive(true)
      .setData('fxBand', e.depth ? BANDS[p.depth] : null);
    if (p.tint === null) img.clearTint();
    else img.setTint(p.tint);
    return img;
  }

  private release(l: Live) {
    this.stow(keyOf(l.active.emitter), l.img);
    if (l.halo) this.stow(textureKey(HALO.art), l.halo);
  }

  private stow(key: string, img: Phaser.GameObjects.Image) {
    img.setVisible(false).setActive(false);
    const list = this.pool.get(key) ?? [];
    list.push(img);
    this.pool.set(key, list);
  }
}
