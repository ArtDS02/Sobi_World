// Everything in the plaza that moves by itself (spec §3.1: a living world, never in the way): drifting clouds in depth bands,
// the sea's foam, the fountain's drops landing in rings, the portal's breathing glow and its stars swirling up, signs swaying,
// lamps breathing, butterflies, animals, sunlit specks over the square, and the stars of a hovered door. Built from the scene's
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
import { breath, doorSpark, dustSpeck, fountainDrop, portalSpark, scaled, spawnEvery, type Box, type Piece } from './plazaFxRules';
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
const DUST_DEPTH = 5_000;

export class PlazaAmbient {
  private readonly rng = fxRng(SEED);
  private readonly random = () => this.rng.next();
  private readonly clouds: Clouds;
  private readonly shore: Shore | null;
  private readonly particles: PlazaParticles;
  private butterflies: Butterflies | null = null;
  private readonly signs: Sign[] = [];
  private readonly lamps: { glow: Phaser.GameObjects.Image; scale: number; phase: number }[] = [];
  private lampAlpha = 0;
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
    this.shore = new Shore(scene, deps.layout, !deps.painted);
    for (const d of drawn) {
      const door = d.p.portal ?? (d.p.station ? stationDoorId(d.p.station) : undefined);
      if (door && !d.p.sign) this.doors.set(door, { box: d.bounds, depth: d.img.depth + 2 });
      if (d.p.sign) this.signs.push(makeSign(scene, d, deps, this.random));
      if (d.p.glow) this.makeLamp(d);
      if (d.p.idle) this.tweens.push(idleAnimal(scene, d.img, d.p.idle, this.random));
      if (d.p.id === 'prop_fountain') this.makeFountain(d);
      if (d.p.portal === 'portal_gate') this.makePortal(d);
      if (d.p.portal === 'garden_gate') {
        this.butterflies = new Butterflies(scene, d.bounds, d.img.depth + 1, this.random);
      }
    }
    this.makeDust();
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
    this.clouds.update(dtMs, this.deps.layout.designSize.width);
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

  /** The day's light: how much the lamps shine (0..1). */
  setLampLevel(level: number) {
    const L = PLAZA_AMBIENT.lamps;
    this.lampAlpha = L.alpha[0] + (L.alpha[1] - L.alpha[0]) * level;
    this.drawLamps();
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
    for (const l of this.lamps) l.glow.destroy();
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

  private applyLevel(calm: boolean, mode: EffectsMode) {
    this.wasCalm = calm;
    this.mode = mode;
    this.level = fxScale(mode, calm);
    this.particles.setTwinkle(this.level.twinkle);
    if (calm || this.level.particles <= 0) this.particles.clear();
    this.butterflies?.setVisible(!calm);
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

  /** The portal glow breathes (4–6 s) and the lamps breathe slowly; a faint flicker only at full; all still without "breathe". */
  private drawGlows() {
    const moving = this.level.breathe && !this.wasCalm;
    if (this.portalGlow) {
      const P = PLAZA_AMBIENT.portal;
      const b = moving ? breath(this.time, P.glowPeriodMs) : 0.5;
      // Effects off: no glow at all; reduced motion: a still glow.
      this.portalGlow.setVisible(this.level.light > 0).setAlpha(P.glowAlpha[0] + (P.glowAlpha[1] - P.glowAlpha[0]) * b);
    }
    this.drawLamps();
  }

  private drawLamps() {
    const L = PLAZA_AMBIENT.lamps;
    const moving = this.level.breathe && !this.wasCalm;
    for (const l of this.lamps) {
      const b = moving ? breath(this.time, L.breatheMs, l.phase) : 0.5;
      const flicker = moving && this.level.twinkle ? 1 - L.flicker * breath(this.time, 1000 / L.flickerHz, l.phase * 2.3) : 1;
      l.glow.setScale(l.scale * (1 + L.breathe * (b - 0.5))).setAlpha(this.lampAlpha * flicker).setVisible(this.lampAlpha > 0.01);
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

  private makeDust() {
    const D = PLAZA_AMBIENT.dust;
    const { width, height } = this.deps.layout.designSize;
    const areas: Box[] = D.areas.map((a) => ({ x: a.x * width, y: a.y * height, width: a.width * width, height: a.height * height }));
    this.emitters.push({ fullMs: D.everyMs, acc: 0, n: 0, depth: DUST_DEPTH, make: (n) => dustSpeck(this.rng, areas[n % areas.length]!, n) });
  }

  private makeLamp(d: DrawnPlacement) {
    const L = PLAZA_AMBIENT.lamps;
    const glow = this.scene.add
      .image(d.bounds.x + d.bounds.width / 2, d.bounds.y + d.bounds.height * 0.16, SOFT_GLOW)
      .setTint(L.glowColor)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDisplaySize(L.radius * 2, L.radius * 2)
      // Over the evening tint: a lamp gives light, the night must not dim its own glow.
      .setDepth(PLAZA_AMBIENT.light.depth + 1)
      .setAlpha(0)
      .setVisible(false);
    this.lamps.push({ glow, scale: glow.scale, phase: this.random() * Math.PI * 2 });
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
