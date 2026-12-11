// The fighters that have a rig (decision 050) are drawn as puppets instead of one picture: their parts move (legs, head, ears, fins,
// tentacles), their faces change, and the battle's whole-body tween (the dash, the knock-back) carries them. A rig's `feel.root` damps
// the tween's turn and squash, since the body now does that itself. A fighter without a rig keeps its picture (battleUnits.ts).
import * as Phaser from 'phaser';
import { rigOf, type Want } from '../../../../systems/animation';
import { Puppet, type PartCopy } from '../../../../ui/puppet/puppet';
import type { BodyPose } from '../../ui/battlePose';
import type { StageUnit } from './battleUnits';
import { combatCutout, cutoutAtlasId, loadCutout } from '../../../../ui/cutout/assets';
import { CutoutView } from '../../../../ui/cutout/view';
import { CutoutMotion, type CutoutRig } from '../../../../systems/cutout/motion';
import type { Point } from '../../../../systems/cutout/rigMath';

export type StageWant = Want & { travel?: Point };
const RECOIL = new Set(['hurt', 'hurt_heavy', 'hurt_crit', 'dodge', 'ko']);
const QUICK_BLEND = new Set([...RECOIL, 'revive', 'guard', 'enter', 'stunned', 'frozen', 'flee']);

/** The canvas of a rig is the same 512 px square as a key-pose picture: a puppet stands as big as the picture it replaces. */
const CANVAS = 512;

export class BattlePuppets {
  private puppets = new Map<string, Puppet>();
  /** The puppets' own clock (ms): it stops during a hit stop and slows with slow motion, like the rest of the stage. */
  private clock = 0;
  private cutouts = new Map<string, { view: CutoutView; performer: CutoutMotion; clock: number }>();
  private held = false;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly want: (id: string) => void,
    private readonly atlasUrl: (id: string) => string | null,
  ) {}

  /** Advances the puppets' clock by `dt` real ms at `rate` (0 while the stage holds still). */
  tick(dt: number, rate: number) {
    this.held = rate === 0;
    this.clock += dt * rate;
  }

  /** The puppet of a unit whose art has a rig (made the first time), or null. */
  of(u: StageUnit): Puppet | null {
    const known = this.puppets.get(u.id);
    // A unit whose drawing changed (a boss in a new phase) gets the puppet of the new one.
    if (known && known.rig.id === rigOf(u.art)?.id) return known;
    if (known) {
      known.destroy();
      this.puppets.delete(u.id);
    }
    const rig = rigOf(u.art);
    if (!rig) return null;
    const p = new Puppet(this.scene, rig, u.id, this.want);
    this.puppets.set(u.id, p);
    return p;
  }

  /** Keeps a puppet only for the units still on the field. */
  sync(ids: ReadonlySet<string>) {
    for (const [id, c] of this.cutouts) {
      if (ids.has(id)) continue;
      c.view.destroy();
      this.cutouts.delete(id);
    }
    for (const [id, p] of this.puppets) {
      if (ids.has(id)) continue;
      p.destroy();
      this.puppets.delete(id);
    }
  }

  usesCutout(id: string): boolean { return this.cutouts.get(id)?.view.root.visible ?? false; }

  cutoutRoot(id: string): Point | null {
    const v = this.cutouts.get(id)?.view;
    return v?.root.visible ? v.point('root') : null;
  }

  private drawCutout(u: StageUnit, rig: CutoutRig | undefined, pose: BodyPose | null, want: StageWant, look: { bright: number; gray: number; tint: number | null; glow: number | null; glowAlpha: number; opacity: number }, depth: number) {
    if (!rig) {
      this.cutouts.get(u.id)?.view.destroy();
      this.cutouts.delete(u.id);
      return false;
    }
    const atlas = cutoutAtlasId(rig.id);
    if (!this.scene.textures.exists(atlas)) {
      loadCutout(this.scene, this.atlasUrl(atlas), atlas);
      return false;
    }
    let c = this.cutouts.get(u.id);
    if (c && c.view.rig.id !== rig.id) {
      c.view.destroy();
      this.cutouts.delete(u.id);
      c = undefined;
    }
    if (!c) {
      this.puppets.get(u.id)?.destroy();
      this.puppets.delete(u.id);
      c = { view: new CutoutView(this.scene, rig, atlas), performer: new CutoutMotion(rig, u.id), clock: this.clock };
      if (import.meta.env.DEV) c.view.root.setData('cutoutId', u.id);
      this.cutouts.set(u.id, c);
    }
    const scale = Math.min(u.width, u.height) / CANVAS;
    const ownMove = !!want.travel || RECOIL.has(want.action) || want.action === 'victory' || want.action === 'flee';
    const x = u.feet.x + (ownMove ? 0 : pose?.dx ?? 0);
    const y = u.feet.y + (ownMove ? 0 : pose?.dy ?? 0);
    const actionId = want.alt?.find((id) => rig.clips[id]) ?? want.action;
    const action = pose && rig.clips[actionId]
      ? { id: actionId, key: want.key ?? actionId, timing: want.timing, blend: QUICK_BLEND.has(actionId) ? 40 : undefined,
          travel: want.travel ? { x: want.travel.x / scale * (u.mirrored ? -1 : 1), y: want.travel.y / scale } : undefined }
      : !pose && u.down ? { id: 'ko', key: 'down', timing: { t: 10_000 } } : undefined;
    if (!this.held || !c.view.lastFrame) {
      const frame = c.performer.update(pose ? Math.min(50, this.clock-c.clock) : 0, {
        gait: 'idle', action, mirrored: u.mirrored, instant: pose === null,
        position: { x: x/scale, y: y/scale }, ground: want.travel ? { x, y, scale } : undefined,
      });
      c.view.lastFrame = frame;
      if (import.meta.env.DEV) c.view.root.setData('cutoutClip', action?.id ?? 'idle');
      c.view.place(x, y, scale, u.mirrored);
      c.view.apply(frame.pose, frame.files);
    }
    c.clock = this.clock;
    const gray = Math.round(255 - look.gray * 120);
    c.view.tint(!c.view.effects.fx && look.gray > 0.01 ? gray * 0x010101 : look.tint ?? 0xffffff);
    c.view.effects.apply(look);
    c.view.root.setVisible(true).setDepth(depth).setAlpha(look.opacity);
    return true;
  }

  /**
   * Draws a unit as its puppet; false when it has none (or its parts are not loaded yet: the caller draws the picture meanwhile).
   * `pose` null is reduced motion: the puppet stands at rest, its clock stopped.
   */
  draw(u: StageUnit, pose: BodyPose | null, want: StageWant, look: { bright: number; gray: number; tint: number | null; glow: number | null; glowAlpha: number; opacity: number }, depth: number): boolean {
    const cutout = combatCutout(u.art);
    const drawn = this.drawCutout(u, cutout, pose, want, look, depth);
    // The caller already has a static picture while this atlas loads. Creating
    // a legacy puppet here would enqueue all six poses, even if none is drawn.
    if (drawn || cutout?.id === 'pig_boar') return drawn;
    const p = this.of(u);
    if (!p || !p.loaded()) return false;
    const fit = Math.min(u.width, u.height) / CANVAS;
    const root = p.rig.feel.root;
    const rot = pose ? pose.rot * root.rot : 0;
    const sx = pose ? 1 + (pose.sx - 1) * root.squash : 1;
    const sy = pose ? 1 + (pose.sy - 1) * root.squash : 1;
    const clock = pose ? this.clock : 0;
    p.update(clock, pose ? want : { action: u.down ? 'ko' : 'idle', key: 'still', timing: { t: u.down ? 10_000 : 0 } }, { x: u.feet.x + (pose?.dx ?? 0), y: u.feet.y + (pose?.dy ?? 0), scale: fit, mirrored: u.mirrored, rot, sx, sy, depth, alpha: look.opacity }, look);
    return true;
  }

  hide(id: string) {
    this.puppets.get(id)?.hide();
    this.cutouts.get(id)?.view.root.setVisible(false);
  }

  hideAll() {
    for (const p of this.puppets.values()) p.hide();
    for (const c of this.cutouts.values()) c.view.root.setVisible(false);
  }

  /** The parts of a unit's puppet as they stand (ghosts, trails, colour splits), or null when it is not a puppet. */
  copies(id: string): PartCopy[] | null {
    const p = this.puppets.get(id);
    return p && p.container.visible ? p.copies() : null;
  }

  /** Where a named anchor of a unit's puppet is now (`mouth`, `tail`…: the rig's `anchors`; a chain anchors at its tip). */
  anchor(id: string, name: string): { x: number; y: number } | null {
    const c = this.cutouts.get(id)?.view;
    if (c?.root.visible) {
      const alias: Record<string, string> = { chest: 'body', snout: 'mouth', feet: 'root' };
      const joint = alias[name] ?? name;
      return joint === 'root' || c.rig.parts[joint] ? c.point(joint) : null;
    }
    const p = this.puppets.get(id);
    const at = p?.rig.anchors[name];
    if (!p || !at) return null;
    return p.rig.chains.some((c) => c.id === at) ? p.point(`${at}:tip`) : p.point(at);
  }

  /** Where a unit's head is now (its eyes, else its head bone), for the effects that land on it. */
  head(id: string): { x: number; y: number } | null {
    const c = this.cutouts.get(id)?.view;
    if (c?.root.visible) return c.point('eyes');
    const p = this.puppets.get(id);
    if (!p) return null;
    return p.point('eyes') ?? p.point('head');
  }
}
