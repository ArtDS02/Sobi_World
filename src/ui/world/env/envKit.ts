// The environment of one scene: light of the hour, weather, wind (README.md here has the how-to). A scene makes one kit, tells it
// where its ground starts, gives it its lamps and its plants, and calls `update` every frame. The kit reads the sky from the app
// (EnvState), glides from one to the next and draws: one post pass (envPost), one quad on the ground (envGround), a few dozen
// loose leaves (envLitter) and sheared plants (envSway).
import * as Phaser from 'phaser';
import { MAX_LAMPS, MAX_PLATES } from './airGlsl';
import { EnvGround } from './envGround';
import { EnvLitter } from './envLitter';
import { ENV_POST, EnvPost } from './envPost';
import { gradeOf, piecesOf, type Grade, type Pieces } from './envRules';
import { easeInto, flashAt } from './envEase';
import type { EnvMotion, EnvState } from './envState';
import { makeSwaying, setSway, type Swaying } from './envSway';
import { swayLean, WindField } from './windField';

export type LampKind = 'lamp' | 'window' | 'fire' | 'steady';

export interface LampSpec {
  x: number;
  y: number;
  /** Reach of the light, design px. */
  r: number;
  color?: number;
  /** 1 = as bright as noon in the middle. */
  strength?: number;
  /** How it breathes: a street lamp slowly, a window hardly, a fire restlessly. */
  kind?: LampKind;
  /** Lit by day too (a portal). Default: from dusk to dawn. */
  always?: boolean;
}

export interface EnvKitSpec {
  /** The sky now (the app's `host.env()`). */
  read: () => EnvState;
  /** The player's effects level and reduced motion. */
  motion: () => EnvMotion;
  /** World y where the land begins (the horizon) and of its near edge. */
  ground: { top: number; bottom: number };
  /** The land is an island (centre, radii in world px): wet, rings and snow stay on it. Absent = all below `ground.top`. */
  island?: { x: number; y: number; rx: number; ry: number };
  /** Depth of the quad over the painted ground and under everything that stands; null = nothing lies on the ground here. */
  groundDepth: number | null;
  /** Depth of drifting leaves; null = none. */
  litterDepth: number | null;
  /** Where the moon stands in the kit's own night sky; absent = no stars, no moon. */
  moon?: { x: number; y: number; r: number };
  /** The scene paints its sky for the hour itself (a night gradient): the grade leaves the open sky as painted. */
  ownSky?: boolean;
  /** World y of a water line: no weather below it (null = none). Read every frame. */
  weatherBottom?: () => number | null;
  /** World y the fireflies stay above, a water line for one (null / absent = no limit). Read every frame. */
  fireflyBottom?: () => number | null;
  /** Last word on the grade or on what shows (an underwater place, an indoor one). */
  tuneGrade?: (grade: Grade, env: EnvState) => Grade;
  tunePieces?: (pieces: Pieces, env: EnvState) => Pieces;
  /** The rainbow's middle and radius; absent = over the middle of the land. */
  rainbow?: { x: number; y: number; r: number };
  seed?: number;
}

/** A counter or a name tag in the scene, a pill: its centre and size, world px. */
export interface Plate {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Plant {
  img: Swaying;
  phase: number;
  supple: number;
  on: boolean;
}

export class EnvKit {
  readonly wind: WindField;
  private readonly post: EnvPost | null;
  private readonly ground: EnvGround | null;
  private readonly litter: EnvLitter | null;
  private readonly lamps: Required<LampSpec>[] = [];
  private readonly plants: Plant[] = [];
  private readonly plates: (() => Plate | null)[] = [];
  private grade: Grade | null = null;
  private pieces: Pieces | null = null;
  private time = 0;

  constructor(private readonly scene: Phaser.Scene, private readonly spec: EnvKitSpec) {
    const view = scene.cameras.main;
    this.wind = new WindField(view.midPoint.x || 800, view.midPoint.y || 450);
    this.post = EnvPost.on(scene);
    this.ground = spec.groundDepth === null ? null : new EnvGround(scene, spec.groundDepth);
    this.litter = spec.litterDepth === null ? null : new EnvLitter(scene, spec.litterDepth, spec.seed ?? 71);
    this.update(0);
  }

  /** How dark it is: 0 by day, 1 with every lamp on. */
  get lampLevel(): number {
    return this.grade?.lamps ?? 0;
  }

  /** A light in the scene; at most 16. Keep the returned spec to move it or change its strength. */
  lamp(spec: LampSpec): Required<LampSpec> {
    const lamp = { color: 0xffc777, strength: 0.75, kind: 'lamp' as LampKind, always: false, ...spec };
    this.lamps.push(lamp);
    return lamp;
  }

  removeLamp(lamp: Required<LampSpec>) {
    const i = this.lamps.indexOf(lamp);
    if (i >= 0) this.lamps.splice(i, 1);
  }

  /** A counter or name tag that keeps its colours at night and in the rain; `read` answers null while it is hidden. At most 6 show. */
  bright(...read: (() => Plate | null)[]) {
    this.plates.push(...read);
  }

  /** The wind bends this plant from its foot (the bottom of the picture). `supple`: 0.4 a thick tree, 1 a shrub, 2 long grass. */
  sway(img: Phaser.GameObjects.Image, supple = 1) {
    if (this.plants.some((p) => p.img === img)) return;
    this.plants.push({ img, supple, phase: Math.abs(Math.sin(img.x * 12.9898 + img.y * 78.233) * 43758.5453) % 1, on: makeSwaying(this.scene, img) });
  }

  /** Once per frame, with the scene's own delta. */
  update(dtMs: number) {
    const env = this.spec.read();
    const motion = this.spec.motion();
    const { tuneGrade, tunePieces } = this.spec;
    const wantGrade = tuneGrade ? tuneGrade(gradeOf(env), env) : gradeOf(env);
    const wantPieces = tunePieces ? tunePieces(piecesOf(env, motion), env) : piecesOf(env, motion);
    const first = !this.grade || dtMs === 0;
    this.grade = first ? wantGrade : easeInto(this.grade!, wantGrade, dtMs / 1600);
    this.pieces = first || motion.still ? wantPieces : easeInto(this.pieces!, wantPieces, dtMs / 1600);
    if (!motion.still) {
      this.time += Math.min(dtMs, 100) / 1000;
      this.wind.step(dtMs, this.pieces.force);
    }
    this.draw(env, motion);
  }

  private draw(env: EnvState, motion: EnvMotion) {
    const { grade, pieces, wind, time } = this;
    if (!grade || !pieces) return;
    const view = this.scene.cameras.main.worldView;
    const { top, bottom } = this.spec.ground;
    const edge = this.spec.weatherBottom?.() ?? 1e6;
    const box: [number, number, number, number] = [view.x, view.y, view.width, view.height];
    const twinkle = motion.mode === 'full' && !motion.still;
    if (this.post) {
      const n = this.post.numbers;
      n.view = box;
      n.ground = [top, bottom, edge];
      n.time = time;
      n.drift = wind.drift;
      n.wind = wind.now;
      n.sky = grade.sky;
      n.land = grade.ground;
      n.shade = grade.shade;
      const own = this.spec.moon;
      n.tone = [grade.saturation, grade.contrast, 1, own ? grade.stars : 0];
      n.fall = [pieces.rain, pieces.snow, pieces.fog * (this.ground ? 0.42 : 1), pieces.shafts];
      n.more = [pieces.shade, pieces.fireflies, own ? grade.moon : 0, twinkle && env.weather === 'rainy' ? flashAt(time) : 0];
      n.moon = own ? [own.x, own.y, own.r] : [0, 0, 0];
      this.fillLamps(n.lamps, n.lampTints, grade.lamps, twinkle);
      n.ownSky = this.spec.ownSky ? Math.min(1, env.look.stars * 1.2) : 0;
      n.flyFloor = this.spec.fireflyBottom?.() ?? 1e6;
      n.lampCount = Math.min(MAX_LAMPS, this.lamps.length);
      const plates = this.plates.flatMap((read) => read() ?? []).slice(0, MAX_PLATES);
      plates.forEach((p, i) => n.plates.set([p.x, p.y, p.w / 2, p.h / 2], i * 4));
      n.plateCount = plates.length;
    }
    if (this.ground) {
      const g = this.ground.numbers;
      g.view = box;
      g.ground = [top, bottom, edge];
      g.time = time;
      const isle = this.spec.island;
      g.island = isle ? [isle.x, isle.y, isle.rx, isle.ry] : [0, 0, 0, 0];
      g.lie = [pieces.wet, pieces.frost, pieces.rain, pieces.snow];
      g.mist = [pieces.fog, wind.drift, 0];
      const bow = this.spec.rainbow ?? { x: view.centerX, y: top + 260, r: Math.max(420, top + 320) };
      g.bow = [bow.x, bow.y, bow.r, pieces.rainbow];
      this.ground.draw();
    }
    this.litter?.frame(env.season, pieces.litter, Math.max(0, 1 - grade.lamps * 1.6), view, wind);
    setSway(this.scene, time, motion.still ? 0 : wind.now);
    for (const p of this.plants) p.img.envLean = motion.still || !p.on ? 0 : swayLean(wind.at(p.img.x, p.img.y), time, p.phase, p.supple);
  }

  private fillLamps(at: Float32Array, tints: Float32Array, level: number, alive: boolean) {
    this.lamps.slice(0, MAX_LAMPS).forEach((l, i) => {
      const t = this.time + i * 7.3;
      const breath = !alive || l.kind === 'steady' ? 0 : l.kind === 'fire' ? 0.09 * Math.sin(t * 7.1) + 0.07 * Math.sin(t * 11.7) : (l.kind === 'lamp' ? 0.045 : 0.02) * Math.sin(t * 1.7);
      at.set([l.x, l.y, l.r, l.strength * (1 + breath)], i * 4);
      tints.set([((l.color >> 16) & 255) / 255, ((l.color >> 8) & 255) / 255, (l.color & 255) / 255, 1], i * 4);
      at[i * 4 + 3]! *= l.always ? 1 : level;
    });
  }

  destroy() {
    if (this.post) this.scene.cameras.main?.removePostPipeline(ENV_POST);
    this.ground?.destroy();
    this.litter?.destroy();
    for (const p of this.plants) if (p.img.active) p.img.resetPipeline();
    this.plants.length = this.lamps.length = 0;
  }
}
