// The fighters on the battle stage (decision 042): each one a picture standing on the feet the DOM laid out for it, looking at the other
// side (mirrored when its art says so), showing its key pose (`cb_<art>_<pose>` in the manifest; the picture itself while it has none),
// moved every frame by its pose (ui/battlePose.ts). Brightness is a copy of the picture added on top, a glow a tinted copy under it,
// both drawn by the GPU — no CSS filter. Pictures still missing are loaded the first time they are asked for.
import * as Phaser from 'phaser';
import type { PoseArt } from '../../../../../content/schemas/adventure/battleFx';
import type { BodyPose } from '../../ui/battlePose';
import type { Want } from '../../../../systems/animation';
import { drawing } from '../../ui/battleFrames';
import { footprintOf } from '../../ui/battleFootprint';
import { READY_LOOPS, poseArts, readyFrameAt } from '../../ui/motionProfiles';
import { hash } from '../../ui/poseKit';
import { VEINS_TINT } from '../foeMarks';
import { BattlePuppets } from './battlePuppets';
import type { Ghost } from './fxGhosts';
import { CONTACT_SHADOW_KEY } from './fxTextures';
import { GROUND_DEPTH } from './fxBursts';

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
  /** Top of the visible nameplate in page px, when it shares the arrow's space. */
  turnCeiling?: number | undefined;
  /** The statuses it carries now (decision 044 status_overlay). */
  statuses: readonly string[];
  /** An enemy's corruption 1–5 (decision 045), 0 when none. */
  corruption: number;
  /** Down to a quarter of its health (ANIM-100: it breathes hard and sways). */
  low?: boolean;
  boss?: boolean;
}

interface Body {
  clip?: string;
  since?: number;
  shown?: ReturnType<typeof drawing>;
  loaded?: ReturnType<typeof drawing>;
  source?: { x: number; y: number } | null;
  art: string;
  main: Phaser.GameObjects.Image;
  light: Phaser.GameObjects.Image;
  glow: Phaser.GameObjects.Image;
  /** Corruption marks (decision 045): violet veins on the ground from 3, a crystal cluster behind it from 4. */
  veins: Phaser.GameObjects.Image;
  spikes: Phaser.GameObjects.Image;
  /** A broad penumbra and a dark contact shadow, both below every fighter. */
  shadow: Phaser.GameObjects.Image;
  contact: Phaser.GameObjects.Image;
}

const VEINS = 'fx_corrupt_veins';
const SPIKES = 'fx_corrupt_spikes';

const everyImage = (b: Body) => [b.main, b.light, b.glow, b.veins, b.spikes, b.shadow, b.contact];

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
  ) {
    this.puppets = new BattlePuppets(scene, want);
  }

  /** What a ghost of a unit copies (an afterimage, a trail): its puppet's parts as they stand, or its picture. */
  ghosts(id: string): Ghost[] {
    const parts = this.puppets.copies(id);
    if (parts) return parts.map((c) => ({ ...c, flipX: false }));
    const m = this.bodies.get(id)?.main;
    return m && m.visible ? [{ key: m.texture.key, frame: m.frame.name, x: m.x, y: m.y, originX: m.originX, originY: m.originY, scaleX: m.scaleX, scaleY: m.scaleY, rotation: m.rotation, depth: m.depth, flipX: m.flipX }] : [];
  }

  /** The ghosts of every unit (a colour split copies the whole field). */
  allGhosts(): Ghost[] {
    return [...this.bodies.keys()].flatMap((id) => this.ghosts(id));
  }

  emission(id: string) {
    return this.bodies.get(id)?.source ?? null;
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
        shadow: make().setTexture(CONTACT_SHADOW_KEY).setOrigin(0.5).setDepth(GROUND_DEPTH - 2),
        contact: make().setTexture(CONTACT_SHADOW_KEY).setOrigin(0.5).setDepth(GROUND_DEPTH - 1),
      };
      this.bodies.set(u.id, b);
    }
  }

  /**
   * Draws a unit at its pose (`pose` null: standing still, reduced motion). `now` drives the pulse of a unit that can be aimed at;
   * `statusTint` colours the body while a status says so (a pose's own tint wins). `want` is what a puppet performs (a fighter with a rig).
   */
  apply(u: StageUnit, pose: BodyPose | null, now: number, statusTint: number | null = null, want: Want = { action: 'idle' }, hold = false) {
    const b = this.bodies.get(u.id);
    if (!b) return;
    const posture: PoseArt = u.down ? 'ko' : (pose?.posture ?? 'idle');
    b.source = null;
    const clock = this.puppets.elapsed;
    const clip = u.art + ':' + want.action + ':' + (want.key ?? '');
    if (b.clip !== clip && !hold) {
      b.since = clock;
      b.clip = clip;
    }
    const play = pose ? want : { action: u.down ? 'ko' : 'idle', timing: { t: u.down ? 10000 : 0 } };
    if (!hold || !b.shown) b.shown = u.side === 'enemy' ? drawing(u.art, play, clock - (b.since ?? clock)) : null;
    const frame = b.shown;
    if (frame) for (const [id] of frame.clip) if (!this.scene.textures.exists(id)) this.want(id);
    // Stay on a loaded drawing of this fighter while the next clip decodes.
    if (!frame || b.art !== u.art) b.loaded = null;
    b.art = u.art;
    if (frame && this.scene.textures.exists(frame.cell[0])) b.loaded = frame;
    const ready = b.loaded;
    // An aquatic fighter plays its painted ready loop while nothing else moves it (decision 092).
    const loop = READY_LOOPS[u.art];
    if (loop && pose) for (const page of loop.pages) this.want(page.asset, loop.frameSize);
    const sample = loop && pose?.ready && !u.down && want.action === 'idle' ? readyFrameAt(loop, clock + (hash(u.id) >>> 0) % 1000) : null;
    const drawn = sample && this.scene.textures.exists(sample.key) ? sample : null;
    const key = drawn?.key ?? ready?.cell[0] ?? this.texture(u.art, posture);
    if (!key) {
      for (const img of everyImage(b)) img.setVisible(false);
      return;
    }
    for (const img of [b.main, b.light, b.glow]) {
      if (img.texture.key !== key) img.setTexture(key, drawn?.frame);
      else if (drawn && img.frame.name !== String(drawn.frame)) img.setFrame(drawn.frame);
    }
    const footY = drawn ? loop!.originY : loop && key === `cb_${u.art}_idle` ? loop.restOriginY : 1;
    const tw = b.main.width || 1;
    const th = b.main.height || 1;
    // Fitted into the box the DOM gave it, standing on its feet (object-fit: contain, bottom).
    const fit = Math.min(u.width / tw, u.height / th) * (ready?.scale ?? 1);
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
        .setOrigin(ready ? ready.foot[0] / tw : 0.5, ready ? ready.foot[1] / th : footY)
        .setFlipX(ready ? true : u.mirrored);
    }
    if (ready && ready.cell.length === 3) {
      // Source drawings face right. Phaser flips pixels in the canvas before applying the body transform.
      const [, x, y] = ready.cell;
      const pt = b.main.getWorldTransformMatrix().transformPoint(tw - x - ready.foot[0], y - ready.foot[1]);
      b.source = { x: pt.x, y: pt.y };
    }
    b.main.setDepth(depth).setAlpha(opacity);
    const tint = p.tint ?? statusTint;
    if (gray > 0.01) b.main.setTint(grey(gray));
    else if (tint !== null) b.main.setTint(tint);
    else b.main.clearTint();
    // A fighter with a rig is its puppet: the picture stays hidden (its key pose is still set, for the cut-in portrait).
    const glowAim = p.glow ?? (u.aimable ? 0xffffff : null);
    const glowAimAlpha = p.glow !== null ? 0.6 : u.aimable ? 0.35 + 0.2 * Math.sin(now / 160) : 0;
    if (!ready && this.puppets.draw(u, pose, want, { bright: p.bright, gray, tint, glow: glowAim, glowAlpha: glowAimAlpha, opacity }, depth)) {
      for (const img of [b.main, b.light, b.glow]) img.setVisible(false);
      this.marks(u, b, u.width * 0.9, u.height * 0.8, p.dx, opacity, depth);
      this.shadow(u, b, p, opacity, false);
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
    this.shadow(u, b, p, opacity, !drawn && !ready && footY === 1);
  }

  /** Paint shadows under the projected feet. The contact fades first as the body lifts. */
  private shadow(u: StageUnit, b: Body, p: BodyPose, opacity: number, sample: boolean) {
    const image = b.main.frame.source.image;
    const f = sample && image instanceof HTMLImageElement ? footprintOf(image) : null;
    const x = u.feet.x + p.dx + (f ? (f.center - 0.5) * b.main.displayWidth * (b.main.flipX ? -1 : 1) : 0);
    const y = u.feet.y + p.dy + p.air - (f?.inset ?? 0) * b.main.displayHeight;
    const w = f ? b.main.displayWidth * Math.max(0.22, f.width) : u.width * 0.58 * p.sx;
    const lift = Math.min(1, p.air / Math.max(28, u.height * 0.42));
    const contactOpacity = opacity * 0.52 * Math.max(0, 1 - lift * 3);
    b.shadow
      .setVisible(opacity > 0)
      .setPosition(x + w * 0.11, y + w * 0.035)
      .setDisplaySize(w * (1.55 + lift * 0.38), w * (0.34 + lift * 0.16))
      .setAlpha(opacity * (0.39 - lift * 0.24));
    b.contact
      .setVisible(contactOpacity > 0)
      .setPosition(x, y)
      .setDisplaySize(w * 1.06, w * 0.19)
      .setAlpha(contactOpacity);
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
