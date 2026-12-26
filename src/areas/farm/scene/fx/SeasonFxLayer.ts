// Seasonal environment FX on the farm (DECISIONS MU-2): runs the emitters of config/seasonFx.ts for
// the shown season + day / night phase. Sprites are pooled per texture and reused (never more
// than each emitter's maxActive alive); spawn timing, motion and fades come from the pure
// seasonFxRules.ts. View-only: no input, no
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
import { mulberry32, type Rng } from '../../../../core/rng';
import { fxScale } from '../../../../ui/world/fxLevel';
import type { EffectsMode } from '../../../../systems/animation/rankAtmosphere';
import { textureKey } from '../view/textureKeys';

interface Live {
  active: ActiveEmitter;
  p: FxParticle;
  img: Phaser.GameObjects.Image;
}

/** ground: just under the Y-sorted actor band (layers 0–3 are the backdrop bands). */
const DEPTH = {
  ground: FARM_VIEW.BACK_LAYER_DEPTH + 3.5 * FARM_VIEW.BACK_LAYER_STEP,
  air: FARM_VIEW.OVERLAY_DEPTH - SEASON_VIEW.fxAirDepthBelowOverlay,
  glow: FARM_VIEW.OVERLAY_DEPTH - DAY_NIGHT_VIEW.glowDepthBelowOverlay,
} as const;

const keyOf = (e: FxEmitter): string => textureKey(e.art);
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
  /** The view the live particles were placed in (the camera can settle after the first fill). */
  private placedIn: { x: number; y: number; width: number; height: number } | null = null;
  private readonly rng: Rng;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly assets: AssetRegistry,
    private readonly anchors: () => readonly FxAnchor[],
    seed: number,
  ) {
    this.rng = mulberry32(seed);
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
    if (this.live.length === 0) this.prewarm = true;
  }

  /** The player's effects level: fewer at light, none at off, no twinkle below full. */
  setLevel(mode: EffectsMode) {
    const next = fxScale(mode, false);
    if (next.particles === this.level.particles && next.twinkle === this.level.twinkle) return;
    this.level = next;
    if (next.particles <= 0) while (this.live.length) this.release(this.live.pop()!);
    this.key = '';
    if (this.at) this.set(this.at.season, this.at.phase);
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
    for (let i = this.live.length - 1; i >= 0; i--) {
      const l = this.live[i]!;
      const e = l.active.emitter;
      const pose = particlePose(e, l.p, time);
      if (!pose.alive) {
        this.release(l);
        this.live.splice(i, 1);
        continue;
      }
      l.img.setPosition(pose.x, pose.y).setAngle(pose.angle).setAlpha(pose.alpha);
      if (e.flap && this.frameCount(l.active) > 1) l.img.setFrame(pose.frame);
    }
  }

  destroy() {
    for (const l of this.live) l.img.destroy();
    for (const list of this.pool.values()) for (const img of list) img.destroy();
    this.live.length = 0;
    this.pool.clear();
  }

  private frameCount(a: ActiveEmitter): number {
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
        this.add(a, p, frames);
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
      this.add(a, p, frames);
    }
  }

  private add(a: ActiveEmitter, p: FxParticle, frames: number) {
    const e = a.emitter;
    const img = this.take(keyOf(e), e, p, frames);
    const scale = p.size / Math.max(img.frame.width, img.frame.height);
    img.setScale(scale);
    this.live.push({ active: a, p, img });
  }

  private take(key: string, e: FxEmitter, p: FxParticle, frames: number): Phaser.GameObjects.Image {
    const img = this.pool.get(key)?.pop() ?? this.scene.add.image(0, 0, key);
    if (frames > 1) img.setFrame(p.frame);
    img
      .setDepth(DEPTH[e.layer])
      .setBlendMode(e.blend === 'add' ? Phaser.BlendModes.ADD : Phaser.BlendModes.NORMAL)
      .setAlpha(0)
      .setVisible(true)
      .setActive(true);
    if (p.tint === null) img.clearTint();
    else img.setTint(p.tint);
    return img;
  }

  private release(l: Live) {
    this.stow(keyOf(l.active.emitter), l.img);
  }

  private stow(key: string, img: Phaser.GameObjects.Image) {
    img.setVisible(false).setActive(false);
    const list = this.pool.get(key) ?? [];
    list.push(img);
    this.pool.set(key, list);
  }
}
