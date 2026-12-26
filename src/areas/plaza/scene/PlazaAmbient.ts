// Everything in the plaza that moves by itself (spec §3.1: a living world, never in the way): drifting clouds in depth bands,
// the fountain's drops landing in rings, the portal's breathing glow and its stars swirling up, signs swaying, butterflies,
// animals, and the stars of a hovered door. (Light, lamps, wind and weather: plazaEnv.ts; the sea: PlazaSea.ts.) Built from the scene's
// drawn placements; it owns what it creates and releases it in `destroy`. A hovered door wakes up (`setNear`). The player's
// effects level thins the pieces (off: none, light: about half, no twinkle below full); with reduced motion it all stands still.
// Moving pieces and glows run from the frame delta (not tweens), so a stepped frame loop draws the same frames.
import * as Phaser from 'phaser';
import type { PlazaLayout, PlazaPlacement } from '../../../../content/schemas/plaza/layout';
import type { Rect } from '../../../systems/character';
import type { EffectsMode, EffectsScale } from '../../../systems/animation/rankAtmosphere';
import { SOFT_GLOW, ensureSoftTextures } from '../../../ui/world/softTextures';
import { ensureFxTextures } from '../../../ui/world/fxTextures';
import { fxRng, fxScale } from '../../../ui/world/fxLevel';
import { stationDoorId } from '../logic/portals';
import { Butterflies, idleAnimal } from './ambientLife';
import { Clouds, Shore } from './ambientSky';
import { makeSign, type Sign } from './plazaSigns';
import { PLAZA_AMBIENT } from './ambientConfig';
import { breath, doorSpark, fountainDrop, portalSpark, scaled, spawnEvery, type Box, type Piece } from './plazaFxRules';
import { PlazaParticles } from './plazaParticles';

export interface DrawnPlacement {
  p: PlazaPlacement;
  /** The art drawn (the placement's own, or its fallback). */
  art: string;
  img: Phaser.GameObjects.Image;
  bounds: Rect;
}

export interface AmbientDeps {
  layout: PlazaLayout;
  /** The name written on a door's signpost. */
  nameOf: (portal: string) => string | undefined;
  /** Texture key of the small area icon on a door's plank, or null (no art yet). */
  iconOf: (portal: string) => string | null;
  /** The painted backdrop is shown: its sea already has foam, so only the code glints are drawn on it. */
  painted: boolean;
  /** Reduced motion: movement and particles stop. */
  calm: () => boolean;
  /** The player's effects level (decision 057 B8). */
  effects: () => EffectsMode;
}

/** A source of pieces: one every `fullMs` at full effects. */
interface Emitter {
  fullMs: number;
  acc: number;
  n: number;
  make: (n: number) => Piece | null;
  depth: number;
}

const SEED = 7919;
const PREWARM_MS = 3000;

export class PlazaAmbient {
  private readonly rng = fxRng(SEED);
  private readonly random = () => this.rng.next();
  private readonly clouds: Clouds;
  private readonly shore: Shore | null;
  private readonly particles: PlazaParticles;
  private butterflies: Butterflies | null = null;
  private butterfliesOut = true;
  private readonly signs: Sign[] = [];
  private readonly tweens: Phaser.Tweens.Tween[] = [];
  private readonly emitters: Emitter[] = [];
  private portalEmitter: Emitter | null = null;
  private readonly hoverEmitter: Emitter;
  private portalGlow: Phaser.GameObjects.Image | null = null;
  private readonly doors = new Map<string, { box: Box; depth: number }>();
  private near: string | null = null;
  private wasCalm = false;
  private mode: EffectsMode | null = null;
  private level: EffectsScale = fxScale('full', false);
  private time = 0;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly deps: AmbientDeps,
    drawn: DrawnPlacement[],
  ) {
    ensureSoftTextures(scene);
    ensureFxTextures(scene);
    this.particles = new PlazaParticles(scene);
    this.clouds = new Clouds(scene, deps.layout);
    this.shore = deps.painted ? null : new Shore(scene, deps.layout);
    for (const d of drawn) {
      const door = d.p.portal ?? (d.p.station ? stationDoorId(d.p.station) : undefined);
      if (door && !d.p.sign) this.doors.set(door, { box: d.bounds, depth: d.img.depth + 2 });
      if (d.p.sign) this.signs.push(makeSign(scene, d, deps, this.random));
      if (d.p.idle) this.tweens.push(idleAnimal(scene, d.img, d.p.idle, this.random));
      if (d.p.id === 'prop_fountain') this.makeFountain(d);
      if (d.p.portal === 'portal_gate') this.makePortal(d);
      if (d.p.portal === 'garden_gate') {
        this.butterflies = new Butterflies(scene, d.bounds, d.img.depth + 1, this.random);
      }
    }
    this.hoverEmitter = { fullMs: PLAZA_AMBIENT.hover.everyMs, acc: 0, n: 0, depth: 0, make: () => this.hoverPiece() };
    this.applyLevel(deps.calm(), deps.effects());
    // Start with the air already alive (no empty first seconds).
    if (!this.wasCalm) for (let t = 0; t < PREWARM_MS; t += 50) this.tick(50);
  }

  update(dtMs: number) {
    const calm = this.deps.calm();
    const mode = this.deps.effects();
    if (calm !== this.wasCalm || mode !== this.mode) this.applyLevel(calm, mode);
    if (calm) return;
    this.clouds.update(dtMs, this.scene.cameras.main.worldView);
    this.butterflies?.update(dtMs, this.random);
    this.tick(dtMs);
  }

  /** The door under the pointer (a `portal` id), or null. Wakes that door's sign and a little welcome of stars. */
  setNear(portal: string | null) {
    if (portal === this.near) return;
    this.near = portal;
    this.hoverEmitter.acc = 0;
    if (this.portalEmitter) this.portalEmitter.fullMs = this.sparkleMs();
    if (!portal || this.deps.calm()) return;
    const door = this.doors.get(portal);
    if (door) {
      // A staggered welcome: the gate's own swirling stars, warm rising ones for the other doors.
      const H = PLAZA_AMBIENT.hover;
      const n = scaled(H.welcome, this.level);
      for (let i = 0; i < n; i++) {
        const delay = (i / Math.max(1, n)) * H.welcomeSpreadMs;
        const piece = portal === 'portal_gate' ? { ...portalSpark(this.rng, door.box, i * 3), ageMs: -delay } : doorSpark(this.rng, door.box, delay);
        this.particles.add(piece, door.depth);
      }
    }
    const sign = this.signs.find((s) => s.portal === portal);
    if (!sign) return;
    // A short bounce, once per arrival.
    const S = PLAZA_AMBIENT.signs;
    this.scene.tweens.add({
      targets: sign.box,
      angle: { from: -S.nearBounceDeg, to: S.nearBounceDeg },
      duration: 160,
      yoyo: true,
      repeat: 2,
      onComplete: () => sign.box.setAngle(0),
    });
  }

  destroy() {
    this.clouds.destroy();
    this.shore?.destroy();
    this.butterflies?.destroy();
    this.particles.destroy();
    for (const t of this.tweens) t.stop();
    for (const s of this.signs) {
      s.sway.stop();
      this.scene.tweens.killTweensOf(s.box);
      s.box.destroy();
    }
    this.portalGlow?.destroy();
  }

  /** One step of the pieces and the breathing glows. */
  private tick(dtMs: number) {
    this.time += dtMs;
    this.shore?.update(dtMs, this.level.twinkle, this.level.particles);
    const sources = this.near && this.doors.has(this.near) ? [...this.emitters, this.hoverEmitter] : this.emitters;
    for (const e of sources) {
      const every = spawnEvery(e.fullMs, this.level);
      if (!Number.isFinite(every)) continue;
      e.acc += dtMs;
      while (e.acc >= every) {
        e.acc -= every;
        const piece = e.make(e.n++);
        if (piece) this.particles.add(piece, e === this.hoverEmitter ? (this.doors.get(this.near!)?.depth ?? 0) : e.depth);
      }
    }
    this.particles.update(dtMs);
    this.drawGlows();
  }

  /** Butterflies stay home in winter and in rain. */
  setButterflies(out: boolean) {
    if (out === this.butterfliesOut) return;
    this.butterfliesOut = out;
    this.butterflies?.setVisible(out && !this.wasCalm);
  }

  private applyLevel(calm: boolean, mode: EffectsMode) {
    this.wasCalm = calm;
    this.mode = mode;
    this.level = fxScale(mode, calm);
    this.particles.setTwinkle(this.level.twinkle);
    if (calm || this.level.particles <= 0) this.particles.clear();
    this.butterflies?.setVisible(this.butterfliesOut && !calm);
    for (const t of this.tweens) {
      if (calm) t.pause();
      else t.resume();
    }
    for (const s of this.signs) {
      if (calm) s.sway.pause();
      else s.sway.resume();
    }
    this.drawGlows();
  }

  /** The portal glow breathes (4–6 s); still without "breathe". */
  private drawGlows() {
    const moving = this.level.breathe && !this.wasCalm;
    if (this.portalGlow) {
      const P = PLAZA_AMBIENT.portal;
      const b = moving ? breath(this.time, P.glowPeriodMs) : 0.5;
      // Effects off: no glow at all; reduced motion: a still glow.
      this.portalGlow.setVisible(this.level.light > 0).setAlpha(P.glowAlpha[0] + (P.glowAlpha[1] - P.glowAlpha[0]) * b);
    }
  }

  private sparkleMs() {
    const P = PLAZA_AMBIENT.portal.sparkleMs;
    return this.near === 'portal_gate' ? P.near : P.far;
  }

  private hoverPiece(): Piece | null {
    // The gate has its own swirl (faster while hovered); the other doors get rising stars.
    if (!this.near || this.near === 'portal_gate') return null;
    const door = this.doors.get(this.near);
    return door ? doorSpark(this.rng, door.box) : null;
  }

  private makeFountain(d: DrawnPlacement) {
    const F = PLAZA_AMBIENT.fountain;
    const spout = { x: d.bounds.x + d.bounds.width / 2, y: d.bounds.y + d.bounds.height * F.spoutAt };
    const basinY = d.bounds.y + d.bounds.height * F.basinAt;
    const half = d.bounds.width * F.basinHalf;
    this.emitters.push({ fullMs: F.everyMs, acc: 0, n: 0, depth: d.img.depth + 1, make: () => fountainDrop(this.rng, spout, basinY, half) });
  }

  /** The gate of Sobi Adventure: a breathing violet glow behind its opening and stars swirling up round it. */
  private makePortal(d: DrawnPlacement) {
    const P = PLAZA_AMBIENT.portal;
    const cx = d.bounds.x + d.bounds.width / 2;
    const cy = d.bounds.y + d.bounds.height * P.glowCentre;
    this.portalGlow = this.scene.add
      .image(cx, cy, SOFT_GLOW)
      .setTint(P.glowColor)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDisplaySize(d.bounds.width * P.glowSize.w * 1.6, d.bounds.height * P.glowSize.h * 1.4)
      .setDepth(d.img.depth + 1)
      .setAlpha(P.glowAlpha[0]);
    const gate: Box = d.bounds;
    this.portalEmitter = { fullMs: P.sparkleMs.far, acc: 0, n: 0, depth: d.img.depth + 2, make: (n) => portalSpark(this.rng, gate, n) };
    this.emitters.push(this.portalEmitter);
  }
}
