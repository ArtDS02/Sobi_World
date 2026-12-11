import Phaser from 'phaser';
import type { CutoutRig } from '../../content/schemas/anim/cutout';
import { rest, type LocalPose } from '../../src/systems/animation/clip';
import { CutoutMotion, type CutoutFrame, type Gait } from '../../src/systems/cutout/motion';
import { CutoutView } from '../../src/ui/cutout/view';
import atlasImage from '../../asset/rigs/cutout/pig_knight.png?url';
import atlas from '../../asset/rigs/cutout/pig_knight.json';

export const WIDTH = 760;
export const HEIGHT = 510;
const GROUND = 410;
const SCALE = 0.65;
const HOME = 255;
const ATLAS = 'pig_knight_cutout';
export const CLIPS = ['idle', 'walk', 'run', 'attack', 'hurt', 'hurt_heavy', 'cast', 'guard', 'victory', 'ko'] as const;
export type LabClip = (typeof CLIPS)[number];
type CaptureInfo = { planted: string[]; feet: Record<string, { x: number; y: number }>; eyes: string; events: readonly string[]; rootX: number };
export type Backdrop = 'farm' | 'combat';
export type EditPose = { part: string; angles: ReadonlyMap<string, number>; pivots: boolean };

export class CutoutLabScene extends Phaser.Scene {
  private view: CutoutView | undefined;
  private motion: CutoutMotion | undefined;
  private backdrop!: Phaser.GameObjects.Image;
  private pivotGraphics!: Phaser.GameObjects.Graphics;
  private status = { clip: 'idle' as LabClip, speed: 1, manual: false, playing: false, now: 0, x: HOME };
  private editPose: EditPose | undefined;
  private frame: CutoutFrame | undefined;
  private rig: CutoutRig;

  constructor(rig: CutoutRig, private readonly onReady: () => void) {
    super('cutout-lab');
    this.rig = rig;
  }

  preload() {
    this.load.image('cutoutFarm', '/assets/environment/env_ground_grass.png');
    this.load.image('cutoutCombat', '/assets/environment/bg_battle_forest.png');
    this.load.atlas(ATLAS, atlasImage, atlas);
  }

  create() {
    this.backdrop = this.add.image(WIDTH / 2, HEIGHT / 2, 'cutoutCombat')
      .setDisplaySize(WIDTH, HEIGHT).setDepth(-1).setTint(0xc7c6cd);
    this.pivotGraphics = this.add.graphics().setDepth(10);
    this.rebuild(this.rig);
    this.onReady();
  }

  rebuild(rig: CutoutRig) {
    this.view?.destroy();
    this.rig = rig;
    this.view = new CutoutView(this, rig, ATLAS);
    this.view.place(HOME, GROUND, SCALE);
    this.updateRest();
  }

  setBackdrop(backdrop: Backdrop | 'transparent') {
    this.backdrop.setVisible(backdrop !== 'transparent')
      .setTexture(backdrop === 'farm' ? 'cutoutFarm' : 'cutoutCombat').setDisplaySize(WIDTH, HEIGHT);
    this.cameras.main.setBackgroundColor(backdrop === 'farm' ? '#a7be83' : 'rgba(0,0,0,0)');
  }

  stop(pose: EditPose) {
    this.status.playing = false;
    this.editPose = pose;
    this.updateRest();
  }

  private updateRest() {
    const local: LocalPose = new Map();
    if (this.editPose) for (const [id, rot] of this.editPose.angles) local.set(id, { ...rest(), rot });
    this.view?.place(HOME, GROUND, SCALE);
    this.view?.apply(local, new Map());
    this.drawPivots();
  }

  play(clip: LabClip, speed: number, manual: boolean) {
    this.status = { clip, speed, manual, playing: true, now: 0, x: HOME };
    this.motion = new CutoutMotion(this.rig, 'cutout-review-1');
    this.step(0);
  }

  setSpeed(speed: number) { this.status.speed = speed; }

  private drawPivots() {
    const graphics = this.pivotGraphics;
    if (!graphics || !this.view) return;
    graphics.clear();
    if (!this.editPose?.pivots) return;
    for (const [id, part] of Object.entries(this.rig.parts)) {
      const p = this.view.point(id);
      const q = this.view.point(part.parent ?? 'root');
      graphics.lineStyle(1, 0xf1f7fa, 0.6).lineBetween(p.x, p.y, q.x, q.y);
      graphics.fillStyle(id === this.editPose.part ? 0xffc369 : 0x123c56).fillCircle(p.x, p.y, id === this.editPose.part ? 8 : 5);
      graphics.lineStyle(1, 0xf3eee4).strokeCircle(p.x, p.y, id === this.editPose.part ? 8 : 5);
    }
  }

  joint(id: string) { return this.view!.point(id); }
  toJoint(id: string, x: number, y: number) { return this.view!.localPoint(id, x, y); }

  step(dt: number): CaptureInfo {
    const state = this.status;
    state.now += dt;
    const { clip } = state;
    const gait: Gait = clip === 'walk' || clip === 'run' ? clip : 'idle';
    const action = clip === 'idle' || gait !== 'idle' ? undefined : { id: clip, key: clip };
    const distance = (gait === 'walk' ? 0.194 : gait === 'run' ? 0.411 : 0) * dt;
    state.x += distance * SCALE;
    this.view!.place(state.x, GROUND, SCALE);
    this.frame = this.motion!.update(dt, { gait, distance, action, position: { x: state.x / SCALE, y: GROUND / SCALE } });
    this.view!.apply(this.frame.pose, this.frame.files);
    this.drawPivots();
    const feet: CaptureInfo['feet'] = {};
    for (const [id, part] of Object.entries(this.rig.parts)) {
      if (part.foot) feet[id] = this.view!.point(id, { x: part.foot.offset[0], y: part.foot.offset[1] });
    }
    return { planted: [...this.frame.planted], feet, eyes: this.frame.files.get('eyes') ?? 'eyes_open', events: this.frame.events, rootX: state.x };
  }

  override update(_time: number, delta: number) {
    if (!this.status.playing || this.status.manual) return;
    const state = this.status;
    if (state.x > WIDTH - 140 || (this.rig.clips[state.clip] && state.now > this.rig.clips[state.clip]!.len + 1000 && state.clip !== 'ko')) {
      this.play(state.clip, state.speed, false);
    } else this.step(Math.min(50, delta) * state.speed);
  }
}
