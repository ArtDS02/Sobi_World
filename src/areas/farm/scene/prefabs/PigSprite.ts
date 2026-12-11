// Farm sprite, feedback and overlays. PigMover owns its feet position.
import * as Phaser from 'phaser';
import { anchorOffset, type Anchors } from '../../../../core/assets/anchors';
import { type AnchorName, type FxId } from '../../../../core/config/assetIds';
import { FARM_VIEW } from '../config/farmView';
import { FEEDBACK } from '../config/feedback';
import type { AnimationId } from '../feedback/feedbackTable';
import {
  FEEDBACK_STATE,
  pigVisualState,
  type ActiveFeedback,
  type VisualState,
} from '../state/pigVisualState';
import type { PigRestState } from '../state/sleepCycle';
import { frameLook, pigScale, type PigView } from '../view/pigView';
import { HOLD_MS, playPigAnimation, type Motion, type TweenablePig } from '../fx/pigAnimations';
import { PigMover } from './PigMover';
import type { PlateAnchor } from './Nameplates';
import { FeetShadow } from './ObjectDecor';
import type { PigEnv } from './pigEnv';
import { PigOverlays } from './PigOverlays';
import { SickTint } from './SickTint';
import { FarmCutout, makePigImage, PIG_ID_DATA } from './FarmCutout';

export { PIG_ID_DATA };

interface Applied {
  view: PigView;
  anchors: Anchors;
  selected: boolean;
  anchorOf: (fx: FxId) => AnchorName;
}

const T = FEEDBACK.TWEEN;

export class PigSprite {
  private readonly image: Phaser.GameObjects.Image;
  private readonly cutout: FarmCutout;
  private readonly marker: Phaser.GameObjects.Ellipse;
  private readonly shadow: FeetShadow;
  private readonly bright: Phaser.FX.ColorMatrix | null;
  private readonly overlays: PigOverlays;
  private applied: Applied | null = null;
  private readonly motion: Motion = { dx: 0, dy: 0, scale: 1, angle: 0, alpha: 1, bright: 0 };
  private readonly mover: PigMover;
  private feedback: ActiveFeedback | null = null;
  private leaving = false;
  private readonly sick: SickTint;
  private readonly handle: TweenablePig;

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly pigId: string,
    view: PigView,
    private readonly env: PigEnv,
    /** The pose the pig appears in (asleep when it appears at night, PL-1). */
    private readonly initialRest: PigRestState = 'IDLE',
  ) {
    this.shadow = new FeetShadow(scene);
    const sel = FARM_VIEW.SELECTION;
    this.marker = scene.add
      .ellipse(0, 0, 1, 1, sel.color, sel.alpha)
      .setStrokeStyle(sel.strokeWidth, sel.stroke)
      .setVisible(false);
    this.image = makePigImage(scene, pigId, view.x, view.y, this.textureFor(view));
    this.overlays = new PigOverlays(scene);
    this.cutout = new FarmCutout(scene, this.image, env.cutoutUrl);
    this.sick = new SickTint(scene, env.reduceMotion, () => this.layout());
    this.bright = this.image.preFX?.addColorMatrix() ?? null; // WebGL only
    this.mover = new PigMover(
      scene,
      pigId,
      env.layout,
      () => this.layout(),
      () => this.held() || this.interacting(),
      () => this.interacting(),
      () => env.reduceMotion(),
      () => this.cutout.active,
    );
    this.handle = {
      motion: this.motion,
      mover: this.mover,
      layout: () => this.layout(),
      tween: (c) => this.tween(c),
      reset: (k) => this.reset(k),
      troughX: () => env.troughX(),
    };
  }

  private readonly textureFor = (view: PigView): string =>
    this.scene.textures.exists(view.textureId) ? view.textureId : view.fallbackId;
  private readonly interacting = (): boolean =>
    this.feedback !== null && this.scene.time.now < this.feedback.until;

  /** Selected or leaving: the pig's activity holds (spec §11: pauses during interaction). */
  readonly held = (): boolean => this.leaving || !this.applied || this.applied.selected;

  /** Where the pig stands or is walking to; null before the first view. */
  readonly dest = () => this.mover.dest;
  readonly stand = () => this.mover.pos;
  readonly nudge = (dx: number, dy: number) => !this.leaving && this.mover.nudge(dx, dy);
  /** The mover, for the life simulation's commands (PL-1); null once leaving. */
  readonly body = (): PigMover | null => (this.leaving ? null : this.mover);

  /** Eating at the trough (PL-1): the eat state repeats while the brain keeps the pig there. */
  eatAtTrough() {
    if (this.leaving || this.interacting()) return;
    this.mover.anchor();
    this.play('eat', 0);
  }

  /** Species art row drawn right now; null before the first view. */
  get artId(): string | null {
    return this.applied?.view.artId ?? null;
  }

  visualState(): VisualState {
    const care = this.applied?.view.care ?? { isSick: false, pregnancy: null };
    return pigVisualState(care, this.scene.time.now, this.feedback, this.mover.motion);
  }

  apply(view: PigView, anchors: Anchors, selected: boolean, anchorOf: (fx: FxId) => AnchorName) {
    if (this.leaving) return;
    this.sick.follow(view.care.isSick);
    this.applied = { view, anchors, selected, anchorOf };
    this.cutout.setArt(view.artId);
    this.mover.place({ x: view.x, y: view.y }, view.flipX, this.initialRest);
    this.mover.refresh();
    this.layout();
  }

  private setTexture(key: string) {
    if (this.image.texture.key === key) return;
    this.image.setTexture(key);
    // A rectangle hit area keeps its first size: follow the new frame. The pixel-perfect test
    // has a plain-object hit area and reads the current texture itself (sleep / wake frames).
    const area = this.image.input?.hitArea as unknown;
    if (area instanceof Phaser.Geom.Rectangle) area.setSize(this.image.width, this.image.height);
  }

  // Frame + overlays for the visual state (frameLook); an unloaded idle shows the flat fill.
  private look(view: PigView): { textureId: string; overlays: readonly FxId[] } {
    const loaded = (k: string) => this.scene.textures.exists(k);
    const l = frameLook(view, this.visualState(), loaded, this.mover.motion === 'sleep');
    return l.textureId === view.textureId ? { ...l, textureId: this.textureFor(view) } : l;
  }

  /** Wander position + pose + feedback motion → every game object of the pig. */
  private layout() {
    const pos = this.mover.pos;
    if (!this.applied || !pos) return;
    const { view, anchors, selected, anchorOf } = this.applied;
    const look = this.look(view);
    this.setTexture(look.textureId);
    // Sick: green tint on top of the fx_sick overlay (spec §11 table).
    this.sick.apply(this.image);
    const m = this.motion;
    const pose = this.mover.pose;
    const { height } = this.env.layout.designSize;
    const scale = pigScale(view.growth, pos.y / height, this.env.layout);
    const displayH = FARM_VIEW.PIG_DISPLAY_PX * scale * m.scale;
    const flipX = this.mover.facingLeft;
    const x = pos.x + m.dx;
    const y = pos.y + m.dy;
    const base = displayH / this.image.height;
    this.image
      .setScale(base * pose.bx * pose.turn, base * pose.by)
      .setPosition(x, y)
      .setFlipX(flipX)
      .setAngle(flipX ? -m.angle : m.angle)
      .setAlpha(m.alpha)
      .setDepth(pos.y); // Y-sort (spec §11, D23)
    this.bright?.brightness(1 + m.bright * T.cleanBright.amount);
    const displayW = this.image.width * base;
    this.cutout.place(x, y, displayH, this.mover, this.motion, this.sick.color());

    this.shadow.follow(x, pos.y, displayW, m.alpha);
    const sel = FARM_VIEW.SELECTION;
    this.marker
      .setPosition(x, pos.y + m.dy)
      .setSize(displayW * sel.width, displayH * sel.height)
      .setDepth(pos.y - 0.5)
      .setVisible(selected && !this.leaving);

    this.overlays.sync({
      fx: look.overlays,
      animate: !this.env.reduceMotion(),
      anchors,
      anchorOf,
      flipX,
      scale,
      depth: pos.y,
      displayW,
      displayH,
      x,
      y,
      alpha: m.alpha,
    });
  }

  updateCutout(delta: number) {
    this.cutout.update(delta, this.mover, this.env.reduceMotion(), this.pigId, this.leaving, () => this.layout());
  }

  /** World position of an anchor right now (for particle bursts). */
  anchorPoint(name: AnchorName): { x: number; y: number } {
    if (!this.applied) return { x: this.image.x, y: this.image.y };
    const w = Math.abs(this.image.displayWidth);
    const off = anchorOffset(
      this.applied.anchors,
      name,
      this.mover.facingLeft,
      w,
      this.image.displayHeight,
    );
    return { x: this.image.x + off.x, y: this.image.y + off.y };
  }

  private tween(config: Omit<Phaser.Types.Tweens.TweenBuilderConfig, 'targets'>) {
    this.scene.tweens.add({
      targets: this.motion,
      onUpdate: () => this.layout(),
      ...config,
    });
  }

  /** Where the name plate hangs (U05); null before the first view or while leaving. */
  plateAnchor(): PlateAnchor | null {
    const pos = this.mover.pos;
    if (!pos || !this.applied || this.leaving) return null;
    return { x: this.image.x, feetY: this.image.y, depth: pos.y, alpha: this.motion.alpha };
  }

  feet(): { x: number; y: number } {
    return { x: this.image.x, y: this.image.y };
  }

  /** Holds a feedback state (eat / clean / happy): wandering pauses until it ends. */
  private hold(animation: AnimationId, delayMs: number) {
    const state = FEEDBACK_STATE[animation];
    if (!state) return;
    const until = this.scene.time.now + delayMs + HOLD_MS[state];
    this.feedback = { state, until };
    this.mover.refresh();
    this.scene.time.delayedCall(delayMs + HOLD_MS[state], () => {
      if (this.feedback?.until === until) this.feedback = null;
      if (!this.leaving) this.mover.refresh();
    });
  }

  /** Feedback animation (§11.3); `exit` is played by `leave`. `from`: popIn starts there. */
  play(animation: AnimationId, delay: number, from?: { x: number; y: number }) {
    if (this.leaving) return;
    this.hold(animation, delay);
    if (this.cutout.play(animation, delay, this.mover, this.env.troughX)) return;
    playPigAnimation(this.handle, animation, delay, from);
  }

  private reset(key: keyof Motion) {
    this.motion[key] = key === 'scale' || key === 'alpha' ? 1 : 0;
    this.layout();
  }

  /** Removed from the save: hop off and fade (§11.2), or vanish at once with reduceMotion. */
  leave(reduceMotion: boolean, done: () => void) {
    this.leaving = true;
    this.mover.refresh();
    this.image.disableInteractive();
    this.cutout.disablePicking();
    this.marker.setVisible(false);
    this.shadow.hide();
    if (reduceMotion) {
      this.destroy();
      done();
      return;
    }
    this.tween({
      dy: -T.exit.px,
      alpha: 0,
      duration: T.exit.ms,
      ease: 'Quad.easeIn',
      onComplete: () => {
        this.destroy();
        done();
      },
    });
  }

  destroy() {
    this.mover.destroy();
    this.sick.destroy();
    this.scene.tweens.killTweensOf(this.motion);
    this.cutout.destroy();
    this.image.destroy();
    this.marker.destroy();
    this.shadow.destroy();
    this.overlays.destroy();
  }
}
