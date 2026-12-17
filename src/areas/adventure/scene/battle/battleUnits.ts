// The fighters on the battle stage (decision 042): each one a picture standing on the feet the DOM laid out for it, looking at the other
// side (mirrored when its art says so), showing its key pose (`cb_<art>_<pose>` in the manifest; the picture itself while it has none),
// moved every frame by its pose (ui/battlePose.ts). Brightness is a copy of the picture added on top, a glow a tinted copy under it,
// both drawn by the GPU — no CSS filter. Pictures still missing are loaded the first time they are asked for.
import * as Phaser from 'phaser';
import type { PoseArt } from '../../../../../content/schemas/adventure/battleFx';
import type { BodyPose } from '../../ui/battlePose';
import { READY_LOOPS, poseArts, readyFrameAt } from '../../ui/motionProfiles';
import { hash } from '../../ui/poseKit';
import { VEINS_TINT } from '../foeMarks';
import { BattlePuppets, type StageWant } from './battlePuppets';
import type { Ghost } from './fxGhosts';
import { SHADOW_KEY } from './fxTextures';
import { combatCutout } from '../../../../ui/cutout/assets';

/** One fighter as the DOM laid it out (game px). */
export interface StageUnit {
  id: string;
  side: 'ally' | 'enemy';
  art: string;
  mirrored: boolean;
  feet: { x: number; y: number };
  width: number;
  height: number;
  down: boolean;
  aimable: boolean;
  /** It is this unit's turn to act (the DOM's `is-active`). */
  active?: boolean;
  /** The statuses it carries now (decision 044 status_overlay). */
  statuses: readonly string[];
  /** An enemy's corruption 1–5 (decision 045), 0 when none. */
  corruption: number;
  /** Down to a quarter of its health (ANIM-100: it breathes hard and sways). */
  low?: boolean;
  boss?: boolean;
}

interface Body {
  art: string;
  main: Phaser.GameObjects.Image;
  light: Phaser.GameObjects.Image;
  glow: Phaser.GameObjects.Image;
  /** Corruption marks (decision 045): violet veins on the ground from 3, a crystal cluster behind it from 4. */
  veins: Phaser.GameObjects.Image;
  spikes: Phaser.GameObjects.Image;
  /** The dark spot on the ground under the feet: it stays on the ground while the body jumps (shrinking and fading with the height). */
  shadow: Phaser.GameObjects.Image;
}

const VEINS = 'fx_corrupt_veins';
const SPIKES = 'fx_corrupt_spikes';

const everyImage = (b: Body) => [b.main, b.light, b.glow, b.veins, b.spikes, b.shadow];

const grey = (k: number) => {
  const c = Math.round(255 - k * 120);
  return (c << 16) | (c << 8) | c;
};

export class BattleUnits {
  private bodies = new Map<string, Body>();
  /** The fighters whose art has a rig, drawn as puppets (decision 050). */
  readonly puppets: BattlePuppets;

  constructor(
    private readonly scene: Phaser.Scene,
    /** Asks for a manifest image the scene does not have yet (it arrives later). */
    private readonly want: (id: string, frameSize?: number) => void,
    atlasUrl: (id: string) => string | null,
  ) {
    this.puppets = new BattlePuppets(scene, want, atlasUrl);
  }

  /** What a ghost of a unit copies (an afterimage, a trail): its puppet's parts as they stand, or its picture. */
  ghosts(id: string): Ghost[] {
    if (this.puppets.usesCutout(id)) return [];
    const parts = this.puppets.copies(id);
    if (parts) return parts.map((c) => ({ ...c, flipX: false }));
    const m = this.bodies.get(id)?.main;
    return m && m.visible ? [{ key: m.texture.key, frame: m.frame.name, x: m.x, y: m.y, originX: m.originX, originY: m.originY, scaleX: m.scaleX, scaleY: m.scaleY, rotation: m.rotation, depth: m.depth, flipX: m.flipX }] : [];
  }

  /** The ghosts of every unit (a colour split copies the whole field). */
  allGhosts(): Ghost[] {
    return [...this.bodies.keys()].flatMap((id) => this.ghosts(id));
  }

  picture(id: string): Phaser.GameObjects.Image | null {
    return this.bodies.get(id)?.main ?? null;
  }


  private texture(art: string, pose: PoseArt): string | null {
    for (const id of poseArts(art, pose)) {
      if (this.scene.textures.exists(id)) return id;
      this.want(id);
    }
    return null;
  }

  /** A manifest image by its id, asked for the first time it is missing. */
  private image(id: string): string | null {
    if (this.scene.textures.exists(id)) return id;
    this.want(id);
    return null;
  }

  /** Keeps one body per unit on the field (new ones made, gone ones removed). */
  sync(units: readonly StageUnit[]) {
    const ids = new Set(units.map((u) => u.id));
    this.puppets.sync(ids);
    for (const [id, b] of this.bodies) {
      if (ids.has(id)) continue;
      for (const img of everyImage(b)) img.destroy();
      this.bodies.delete(id);
    }
    for (const u of units) {
      if (this.bodies.has(u.id)) continue;
      const make = () => this.scene.add.image(0, 0, '__MISSING').setOrigin(0.5, 1).setVisible(false);
      const b: Body = {
        art: u.art,
        main: make(),
        light: make().setBlendMode(Phaser.BlendModes.ADD),
        glow: make().setBlendMode(Phaser.BlendModes.ADD),
        veins: make().setOrigin(0.5),
        spikes: make(),
        shadow: make().setOrigin(0.5),
      };
      this.bodies.set(u.id, b);
    }
  }

  /**
   * Draws a unit at its pose (`pose` null: standing still, reduced motion). `now` drives the pulse of a unit that can be aimed at;
   * `statusTint` colours the body while a status says so (a pose's own tint wins). `want` is what a puppet performs (a fighter with a rig).
   */
  apply(u: StageUnit, pose: BodyPose | null, now: number, readyClock: number, statusTint: number | null = null, want: StageWant = { action: 'idle' }) {
    const b = this.bodies.get(u.id);
    if (!b) return;
    const boarCutout = u.art === 'pig_boar' && combatCutout(u.art);
    const posture: PoseArt = (boarCutout || this.puppets.usesCutout(u.id)) ? 'idle' : u.down ? 'ko' : (pose?.posture ?? 'idle');
    const loop = READY_LOOPS[u.art];
    if (loop && pose) for (const page of loop.pages) this.want(page.asset, loop.frameSize);
    const sample = loop && pose?.ready && !u.down && want.action === 'idle' ? readyFrameAt(loop, readyClock + (hash(u.id) >>> 0) % 1000) : undefined;
    const frame = sample && this.scene.textures.exists(sample.key) && this.scene.textures.get(sample.key).has(String(sample.frame)) ? sample : undefined;
    const key = frame?.key ?? this.texture(u.art, posture);
    if (!key) {
      for (const img of everyImage(b)) img.setVisible(false);
      return;
    }
    for (const img of [b.main, b.light, b.glow]) {
      if (img.texture.key !== key) img.setTexture(key, frame?.frame);
      else if (frame && String(img.frame.name) !== String(frame.frame)) img.setFrame(frame.frame);
      const originY = frame ? loop!.originY : loop && key === `cb_${u.art}_idle` ? loop.restOriginY : 1;
      img.setOrigin(0.5, originY);
    }
    const tw = b.main.width || 1;
    const th = b.main.height || 1;
    // Fitted into the box the DOM gave it, standing on its feet (object-fit: contain, bottom).
    const fit = Math.min(u.width / tw, u.height / th);
    const p = pose ?? { dx: 0, dy: 0, rot: 0, sx: 1, sy: 1, bright: 1, gray: 0, opacity: 1, glow: null, tint: null, posture, air: 0 };
    const sx = loop ? Math.sqrt(p.sx * p.sy) : p.sx;
    const sy = loop ? sx : p.sy;
    // A monster that fell is gone once the fall has played (ANIM-103); a friend stays down, faded, so it is clear it can be saved.
    const gone = u.down && u.side === 'enemy';
    const gray = u.down && !gone ? 1 : p.gray;
    const opacity = gone ? (pose ? p.opacity : 0) : u.down ? 0.5 : p.opacity;
    const depth = 1000 + u.feet.y;
    for (const img of [b.main, b.light, b.glow]) {
      img
        .setVisible(true)
        .setPosition(u.feet.x + p.dx, u.feet.y + p.dy)
        .setAngle(p.rot)
        .setScale(fit * sx, fit * sy)
        .setFlipX(u.mirrored);
    }
    b.main.setDepth(depth).setAlpha(opacity);
    const tint = p.tint ?? statusTint;
    if (gray > 0.01) b.main.setTint(grey(gray));
    else if (tint !== null) b.main.setTint(tint);
    else b.main.clearTint();
    // A fighter with a rig is its puppet: the picture stays hidden (its key pose is still set, for the cut-in portrait).
    const glowAim = p.glow ?? (u.aimable ? 0xffffff : null);
    const glowAimAlpha = p.glow !== null ? 0.6 : u.aimable ? 0.35 + 0.2 * Math.sin(now / 160) : 0;
    if (this.puppets.draw(u, pose, want, { bright: p.bright, gray, tint, glow: glowAim, glowAlpha: glowAimAlpha, opacity }, depth)) {
      for (const img of [b.main, b.light, b.glow]) img.setVisible(false);
      const origin = this.puppets.cutoutRoot(u.id);
      const adjusted = origin ? { ...p, dx: origin.x-u.feet.x, dy: origin.y-u.feet.y, air: 0 } : p;
      this.marks(u, b, u.width * 0.9, u.height * 0.8, adjusted.dx, opacity, depth);
      this.shadow(u, b, adjusted, opacity, depth);
      return;
    }
    this.puppets.hide(u.id);
    const light = Math.min(1, Math.max(0, (p.bright - 1) / 1.2));
    b.light.setDepth(depth + 0.1).setAlpha(light * opacity).setVisible(light > 0.01);
    // A glow under the body: the pose's (a cast, a heal), or a soft white pulse on a unit that can be aimed at.
    const glow = glowAim;
    const glowAlpha = glowAimAlpha;
    b.glow
      .setDepth(depth - 0.1)
      .setVisible(glow !== null && glowAlpha > 0.01)
      .setScale(fit * sx * 1.08, fit * sy * 1.05)
      .setTintFill(glow ?? 0xffffff)
      .setAlpha(glowAlpha * opacity);
    this.marks(u, b, b.main.width * fit, b.main.height * fit, p.dx, opacity, depth);
    this.shadow(u, b, p, opacity, depth);
  }

  /** The shadow stays where the feet would land; the higher the body, the smaller and fainter it is. */
  private shadow(u: StageUnit, b: Body, p: BodyPose, opacity: number, depth: number) {
    if (!this.scene.textures.exists(SHADOW_KEY)) {
      b.shadow.setVisible(false);
      return;
    }
    const lift = Math.min(1, p.air / 140);
    // The body's squash widens it a little: a squashed body sits wider on the ground.
    const w = u.width * 0.78 * (1 - 0.35 * lift) * Math.min(1.25, Math.max(0.85, p.sx));
    if (b.shadow.texture.key !== SHADOW_KEY) b.shadow.setTexture(SHADOW_KEY);
    b.shadow
      .setVisible(true)
      .setPosition(u.feet.x + p.dx, u.feet.y + p.dy + p.air - 2)
      .setDisplaySize(w, w * 0.2)
      .setTintFill(0x000000)
      .setDepth(depth - 0.5)
      .setAlpha(0.55 * (1 - 0.6 * lift) * opacity);
  }

  /** The veins under a corrupted enemy's feet and the spikes at its back (it looks at the other side); they stay when it moves. */
  private marks(u: StageUnit, b: Body, w: number, h: number, dx: number, opacity: number, depth: number) {
    const veins = u.corruption >= 3 && !u.down ? this.image(VEINS) : null;
    b.veins.setVisible(veins !== null);
    if (veins) {
      if (b.veins.texture.key !== veins) b.veins.setTexture(veins);
      b.veins.setPosition(u.feet.x + dx * 0.3, u.feet.y - h * 0.03).setDisplaySize(w * 1.2, h * 0.3).setDepth(depth - 0.2).setTint(VEINS_TINT).setAlpha(0.9 * opacity);
    }
    const spikes = u.corruption >= 4 && !u.down ? this.image(SPIKES) : null;
    b.spikes.setVisible(spikes !== null);
    if (spikes) {
      if (b.spikes.texture.key !== spikes) b.spikes.setTexture(spikes);
      const back = u.side === 'enemy' ? 1 : -1;
      const size = h * (u.corruption >= 5 ? 0.6 : 0.48);
      b.spikes.setPosition(u.feet.x + dx + back * w * 0.46, u.feet.y).setDisplaySize(size, size).setFlipX(back < 0).setDepth(depth - 0.15).setAlpha(opacity);
    }
  }

  hideAll() {
    this.puppets.hideAll();
    for (const b of this.bodies.values()) for (const img of everyImage(b)) img.setVisible(false);
  }
}
