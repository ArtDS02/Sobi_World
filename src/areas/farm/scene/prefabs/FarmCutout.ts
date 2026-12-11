import Phaser from 'phaser';
import { REST } from '../../../../systems/animation/clip';
import { CutoutMotion } from '../../../../systems/cutout/motion';
import type { Point } from '../../../../systems/cutout/rigMath';
import { activeCutout, CUTOUT_HEIGHT, KNIGHT_ATLAS, loadCutout } from '../../../../ui/cutout/assets';
import { CutoutView } from '../../../../ui/cutout/view';
import { FEEDBACK } from '../config/feedback';
import { FARM_VIEW } from '../config/farmView';
import { PIG_FEET_Y } from '../../../../core/config/assetIds';
import type { AnimationId } from '../feedback/feedbackTable';
import type { Motion } from '../fx/pigAnimations';
import { HOLD_MS } from '../fx/pigAnimations';
import type { PigMover } from './PigMover';

export const PIG_ID_DATA = 'pigId';

export function makePigImage(scene: Phaser.Scene, id: string, x: number, y: number, texture: string) {
  return scene.add.image(x, y, texture).setOrigin(0.5, PIG_FEET_Y).setData(PIG_ID_DATA, id)
    .setInteractive({ pixelPerfect: true, alphaTolerance: FARM_VIEW.HIT_ALPHA, useHandCursor: true });
}

export class FarmCutout {
  private rig: { view: CutoutView; motion: CutoutMotion; last?: Point } | null = null;
  private art = '';
  private feedback: { id: string; key: number; start: number; duration: number } | null = null;
  constructor(private readonly scene: Phaser.Scene, private readonly image: Phaser.GameObjects.Image, private readonly atlasUrl: string | null) {}

  get active() { return !!activeCutout(this.art) && this.scene.textures.exists(KNIGHT_ATLAS); }

  setArt(art: string) {
    this.art = art;
    if (activeCutout(art)) loadCutout(this.scene, this.atlasUrl);
    else if (this.rig) {
      this.rig.view.destroy();
      this.rig = null;
      this.image.setVisible(true).setInteractive({ pixelPerfect: true, alphaTolerance: FARM_VIEW.HIT_ALPHA, useHandCursor: true });
    }
  }

  place(x: number, y: number, displayH: number, mover: PigMover, motion: Motion, tint: number) {
    if (!this.rig) return;
    const k = displayH * (328 / 512) / CUTOUT_HEIGHT;
    const { view } = this.rig;
    view.place(x, y, k, mover.facingLeft);
    view.root.scaleX *= Math.max(0.001, mover.pose.turn);
    view.root.setAngle(mover.facingLeft ? -motion.angle : motion.angle);
    view.root.setAlpha(motion.alpha).setDepth(mover.pos?.y ?? y);
    view.tint(tint);
    view.effects.apply({ bright: 1 + motion.bright * FEEDBACK.TWEEN.cleanBright.amount });
  }

  play(animation: AnimationId, delay: number, mover: PigMover, troughX: () => number | null) {
    if (!this.active || (animation !== 'eat' && animation !== 'happy')) return false;
    const target = animation === 'eat' ? troughX() : null;
    if (target !== null) mover.faceX(target);
    const start = this.scene.time.now + delay;
    this.feedback = { id: animation === 'eat' ? 'farm_eat' : 'victory', key: start, start, duration: HOLD_MS[animation] };
    return true;
  }

  update(delta: number, mover: PigMover, reduced: boolean, pid: string, leaving: boolean, layout: () => void) {
    const spec = activeCutout(this.art);
    if (!spec || !mover.pos || !this.scene.textures.exists(KNIGHT_ATLAS)) return;
    if (!this.rig) {
      const view = new CutoutView(this.scene, spec, KNIGHT_ATLAS);
      view.root.setData(PIG_ID_DATA, pid);
      view.root.setInteractive(new Phaser.Geom.Rectangle(-230, -460, 460, 500),
        (_area: unknown, x: number, y: number) => view.hit(x, y, FARM_VIEW.HIT_ALPHA));
      view.root.input!.cursor = 'pointer';
      if (leaving) view.root.disableInteractive();
      this.image.setVisible(false).disableInteractive();
      this.rig = { view, motion: new CutoutMotion(spec, pid) };
      layout();
    }
    const { view, motion, last } = this.rig;
    const { x, y, scaleY: k } = view.root;
    if (k <= 0) return;
    const rest = mover.motion;
    const feedback = this.feedback;
    const now = this.scene.time.now;
    const playing = feedback && now >= feedback.start && now <= feedback.start + feedback.duration;
    const action = rest === 'sleep' || rest === 'drowsy'
      ? { id: 'farm_sleep', key: 'sleep', timing: reduced ? { t: 750 } : undefined }
      : playing && !reduced ? { ...feedback, timing: { t: now - feedback.start, marks: { end: feedback.duration } } } : undefined;
    const walking = rest === 'walk' && !reduced && !!last;
    const mirrored = mover.facingLeft;
    const turning = mover.pose.turn < 0.999;
    const frame = motion.update(reduced ? 0 : delta, {
      gait: walking ? 'walk' : 'idle', action, mirrored, instant: reduced,
      distance: walking ? Math.hypot(x-last.x, y-last.y) / k : 0,
      position: { x: x / k, y: y / k },
      ground: walking && !turning ? { x, y, scale: k } : undefined,
    });
    if (turning) frame.planted = new Set();
    // The shield rests closer to the chest in the farm carry. Overlap stays closed as the foreleg plants.
    const shield = frame.pose.get('shield') ?? REST;
    frame.pose.set('shield', { ...shield, x: shield.x - 15 });
    view.lastFrame = frame;
    view.apply(frame.pose, frame.files);
    this.rig.last = { x, y };
  }

  disablePicking() { this.rig?.view.root.disableInteractive(); }
  destroy() { this.rig?.view.destroy(); }
}
