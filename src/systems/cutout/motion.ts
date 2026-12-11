import type { CutoutClip, CutoutRig } from '../../../content/schemas/anim/cutout';
import { cutoutSchema } from '../../../content/schemas/anim/cutout';
import knight from '../../../content/anim/cutout/pig_knight.json';
import boar from '../../../content/anim/cutout/pig_boar.json';
import { hashSeed, mulberry32 } from '../../core/rng';
import { mixPose, REST, rest, sampleTrack, type LocalPose } from '../animation/clip';
import { warpTime, type ActionTiming } from '../animation/warp';
import type { Channel } from '../../../content/schemas/anim/rig';
import { clamp, fract, matrices, project, RAD, smooth, unproject, type Point } from './rigMath';
import { FootSupports } from './footSupports';
export type { CutoutRig } from '../../../content/schemas/anim/cutout';

export type Gait = 'idle' | 'walk' | 'run';
export type Marker = 'release' | 'impact' | 'end';
export interface CutoutInput {
  gait: Gait;
  /** Signed horizontal displacement along the facing axis, in rig units, since the previous update. */
  distance?: number;
  action?: { id: string; key: string | number; timing?: ActionTiming; travel?: Point; blend?: number | undefined };
  /** Actual feet origin and scale for a moving scene. Supports stay fixed through curves and depth scaling. */
  ground?: Point & { scale: number };
  /** External placement in rig units, used only to drive inertial springs. */
  position?: Point;
  mirrored?: boolean;
  instant?: boolean;
}
export interface CutoutFrame {
  pose: LocalPose;
  files: ReadonlyMap<string, string>;
  planted: ReadonlySet<string>;
  events: readonly Marker[];
  time: number;
}
type Spring = { angle: number; speed: number; last: Point; vx: number; vy: number; ready: boolean };

const pilots = new Map([knight, boar].map((rig) => [rig.id, cutoutSchema.parse(rig)]));
export function cutoutRigFor(id: string, enabled: boolean): CutoutRig | undefined {
  return enabled ? pilots.get(id) : undefined;
}

const tau = Math.PI * 2;
const markers = ['release', 'impact', 'end'] as const;
const zeros: Point = { x: 0, y: 0 };

function sample(clip: CutoutClip, t: number) {
  const pose: LocalPose = new Map();
  for (const [id, channels] of Object.entries(clip.tracks)) {
    const local = rest();
    for (const key of Object.keys(channels) as Channel[]) local[key] = sampleTrack(channels[key]!, t);
    pose.set(id, local);
  }
  return pose;
}

function clock(clip: CutoutClip, timing: ActionTiming | undefined, elapsed: number, tempo: number) {
  return timing ? warpTime({ len: clip.len, marks: { release: clip.marks.release, contact: clip.marks.impact } }, timing, tempo) : elapsed * tempo;
}

export class CutoutMotion {
  private readonly rng;
  private readonly restWorld;
  private readonly springs = new Map<string, Spring>();
  private elapsed = 0;
  private nextBlink: number;
  private blinkIntervals: [number, number][] = [];
  private nextFidget: number;
  private fidget: { clip: CutoutClip; since: number } | undefined;
  private phase = 0;
  private direction = 1;
  private readonly supports: FootSupports;
  private actionKey: string | number | undefined;
  private actionElapsed = 0;
  private actionTime = 0;
  private lastGait: Gait | undefined;
  private lastActionId: string | undefined;
  private previous: LocalPose = new Map();
  private transition: { from: LocalPose; since: number; duration: number } | undefined;

  constructor(readonly rig: CutoutRig, seed: string | number) {
    this.supports = new FootSupports(rig);
    this.rng = mulberry32(hashSeed(seed, rig.id));
    this.restWorld = matrices(rig, new Map());
    this.nextBlink = this.interval(rig.feel.blink.interval);
    this.nextFidget = this.interval(rig.feel.fidget.interval);
  }

  private interval([min, max]: readonly [number, number]) {
    return min + (max - min) * this.rng.next();
  }

  update(dt: number, input: CutoutInput): CutoutFrame {
    const rig = this.rig;
    const feel = rig.feel;
    this.elapsed += Math.max(0, dt);
    const nextAction = input.action?.id;
    const key = input.action?.key;
    const newAction = key !== this.actionKey || nextAction !== this.lastActionId;
    if (newAction || (this.lastGait !== undefined && this.lastGait !== input.gait)) {
      this.transition = { from: this.previous, since: this.elapsed, duration: input.action?.blend ?? feel.blend };
      this.fidget = undefined;
    }
    this.lastGait = input.gait;
    this.lastActionId = nextAction;
    if (newAction) {
      this.actionKey = key;
      this.actionElapsed = 0;
      this.actionTime = 0;
    } else this.actionElapsed += dt;

    const clip = nextAction ? rig.clips[nextAction] : undefined;
    const time = clip ? clock(clip, input.action?.timing, this.actionElapsed, feel.tempo) : 0;
    const events = clip ? markers.filter((id) => {
      const mark = clip.marks[id];
      return mark !== undefined && this.actionTime < mark && time >= mark;
    }) : [];
    const active = clip && (time <= clip.len || clip.holdLast);
    let pose: LocalPose = active ? sample(clip, Math.min(time, clip.len)) : new Map();
    const files = new Map<string, string>();
    if (active) {
      for (const [part, keys] of Object.entries(clip.variants ?? {})) {
        for (const [at, value] of keys) if (time >= at) files.set(part, rig.variants[part]![value]!);
      }
    }
    if (!active && input.gait === 'idle') {
      if (this.elapsed >= this.nextFidget) {
        const id = feel.fidget.clips[Math.floor(this.rng.next() * feel.fidget.clips.length)]!;
        this.fidget = { clip: rig.clips[id]!, since: this.elapsed };
        this.nextFidget = this.elapsed + feel.hold + this.interval(feel.fidget.interval);
      }
      if (this.fidget) {
        const current = this.elapsed - this.fidget.since;
        if (current <= this.fidget.clip.len) pose = sample(this.fidget.clip, current);
        else this.fidget = undefined;
      }
    } else if (this.elapsed >= this.nextFidget) {
      this.nextFidget = this.elapsed + feel.hold + this.interval(feel.fidget.interval);
    }

    const planted = new Set<string>();
    const reach = input.action?.travel;
    const rootTrack = clip?.tracks.root?.x;
    const impactX = rootTrack && clip?.marks.impact ? sampleTrack(rootTrack, clip.marks.impact) : 0;
    const moveX = (x: number) => reach && impactX > 0 && x > 0 ? x * reach.x / impactX : x;
    const root = pose.get('root');
    if (root && reach && impactX > 0) {
      root.y += reach.y * clamp(root.x / impactX, 0, 1);
      root.x = moveX(root.x);
    }
    const stride = active ? clip.strides?.find(({ from, to }) => time >= from && time <= to) : undefined;
    if (stride && clip) {
      const start = rootTrack ? moveX(sampleTrack(rootTrack, stride.from)) : 0;
      const current = rootTrack ? moveX(sampleTrack(rootTrack, time)) : 0;
      const end = rootTrack ? moveX(sampleTrack(rootTrack, stride.to)) : 0;
      const phase = Math.abs(current - start) / feel[stride.gait].stride;
      const direction = Math.sign(end - start) || 1;
      const weight = smooth((time - stride.from) / stride.fade) * smooth((stride.to - time) / stride.fade);
      this.walk(pose, stride.gait, phase, direction, weight, planted);
      if (weight < 0.999) planted.clear();
    } else if (!active && input.gait !== 'idle') {
      const distance = input.distance ?? 0;
      if (distance !== 0) this.direction = Math.sign(distance);
      this.phase += Math.abs(distance) / feel[input.gait].stride;
      this.walk(pose, input.gait, this.phase, this.direction, 1, planted);
    } else if (!active) {
      const torso = pose.get(rig.torso) ?? rest();
      const head = pose.get(rig.head) ?? rest();
      const tail = pose.get(rig.tail) ?? rest();
      const breath = this.elapsed * tau * feel.tempo / feel.idle.period;
      torso.sy *= 1 + feel.idle.sy * Math.sin(breath);
      torso.sx *= 1 - feel.idle.sx * Math.sin(breath);
      head.rot += feel.idle.nod * Math.sin(breath - 0.85);
      tail.rot += feel.idle.tail * Math.sin(this.elapsed * tau * feel.tempo / feel.idle.tailPeriod);
      pose.set(rig.torso, torso).set(rig.head, head).set(rig.tail, tail);
    }

    this.blink(files);
    this.actionTime = time;

    if (input.instant) this.transition = undefined;
    if (this.transition) {
      const weight = smooth((this.elapsed - this.transition.since) / this.transition.duration);
      if (weight < 1) {
        pose = mixPose(this.transition.from, pose, weight);
        planted.clear();
      } else this.transition = undefined;
    }
    this.supports.lock(pose, planted, input.ground, input.mirrored ?? false);
    this.previous = pose;
    const withSprings = new Map(pose);
    this.follow(withSprings, dt, input.position ?? zeros, input.mirrored ?? false);
    this.clampAngles(withSprings);
    return { pose: withSprings, files, planted, events, time };
  }

  private blink(files: Map<string, string>) {
    const blink = this.rig.feel.blink;
    while (this.elapsed >= this.nextBlink) {
      const at = this.nextBlink;
      this.blinkIntervals.push([at, at + blink.duration]);
      if (this.rng.next() < blink.double) this.blinkIntervals.push([at + blink.duration + 65, at + blink.duration * 2 + 65]);
      this.nextBlink += this.interval(blink.interval);
    }
    this.blinkIntervals = this.blinkIntervals.filter(([, end]) => end > this.elapsed);
    const closed = this.rig.variants.eyes?.closed;
    if (closed && !files.has('eyes') && this.blinkIntervals.some(([at]) => this.elapsed >= at)) files.set('eyes', closed);
  }

  private walk(pose: LocalPose, mode: 'walk' | 'run', phase: number, direction: number, weight: number, planted: Set<string>) {
    const rig = this.rig;
    const gait = rig.feel[mode];
    const swingRatio = fract(phase * 2);
    const wave = Math.sin(Math.PI * swingRatio) ** 2;
    // Two body rebounds per cycle. The planted-foot solver cancels body bob at each supporting hoof.
    const torso = pose.get(rig.torso) ?? rest();
    const bodyBounce = gait.bounce * rig.feel.bounciness / (0.5 + rig.feel.weight * 0.5);
    torso.y -= bodyBounce * wave * weight;
    torso.rot += gait.lean * direction * weight;
    if (mode === 'run') {
      const stretch = (wave - 0.5) * 0.115 * weight;
      torso.sy *= 1 + stretch;
      torso.sx *= 1 - stretch * 0.65;
    }
    const head = pose.get(rig.head) ?? rest();
    const tail = pose.get(rig.tail) ?? rest();
    head.rot -= (gait.lean * 0.56 * direction + Math.sin(phase * 2 * tau - 0.4) * 2.8) * weight;
    tail.rot += Math.sin(phase * tau - 1.3) * (mode === 'run' ? 14 : 8) * weight;
    pose.set(rig.torso, torso).set(rig.head, head).set(rig.tail, tail);
    this.clampAngles(pose);
    const world = matrices(rig, pose);
    for (const [id, part] of Object.entries(rig.parts)) {
      if (!part.foot) continue;
      const p = fract(phase + part.foot.phase);
      const onGround = p < gait.duty;
      const swing = onGround ? 0 : (p - gait.duty) / (1 - gait.duty);
      const x = gait.stride * (gait.duty / 2 - p + smooth(swing)) * direction;
      const y = -gait.lift * Math.sin(Math.PI * swing) ** 2;
      const local = pose.get(id) ?? rest();
      const [hx, hy] = part.foot.offset;
      local.rot = clamp(local.rot - direction * gait.rotation * Math.cos(tau * (p - gait.duty / 2 + 0.25)) * weight, ...part.rotation);
      const parent = world.get(part.parent ?? 'root')!;
      const root = world.get('root')!;
      const base = project(this.restWorld.get(id)!, hx, hy);
      const desired = project(root, base.x + x, base.y + y);
      const at = unproject(parent, desired.x, desired.y);
      const sin = Math.sin(local.rot * RAD);
      const cos = Math.cos(local.rot * RAD);
      const solveX = at.x - part.at[0] - (hx * local.sx * cos - hy * local.sy * sin);
      const solveY = at.y - part.at[1] - (hx * local.sx * sin + hy * local.sy * cos);
      local.x += (solveX - local.x) * weight;
      local.y += (solveY - local.y) * weight;
      pose.set(id, local);
      if (onGround) planted.add(id);
    }
  }

  private clampAngles(pose: LocalPose) {
    for (const [id, part] of Object.entries(this.rig.parts)) {
      const joint = pose.get(id);
      if (joint) joint.rot = clamp(joint.rot, ...part.rotation);
    }
  }

  private follow(pose: LocalPose, dt: number, position: Point, mirrored: boolean) {
    const seconds = Math.min(0.1, dt / 1000);
    if (seconds <= 0) return;
    const world = matrices(this.rig, pose);
    const facing = mirrored ? -1 : 1;
    for (const [id, part] of Object.entries(this.rig.parts)) {
      const spec = part.spring;
      if (!spec) continue;
      const parent = world.get(part.parent ?? 'root')!;
      const attachment = project(parent, part.at[0], part.at[1]);
      const point = { x: facing * attachment.x + position.x, y: attachment.y + position.y };
      let spring = this.springs.get(id);
      if (!spring) {
        spring = { angle: 0, speed: 0, last: point, vx: 0, vy: 0, ready: false };
        this.springs.set(id, spring);
      }
      const vx = (point.x - spring.last.x) / seconds;
      const vy = (point.y - spring.last.y) / seconds;
      const force = spring.ready
        ? clamp(-((vx - spring.vx) * spec.gain[0] * facing + (vy - spring.vy) * spec.gain[1]) / (seconds * this.rig.feel.weight), -spec.max, spec.max)
        : 0;
      const steps = Math.ceil(seconds * 120);
      const step = seconds / steps;
      for (let i = 0; i < steps; i++) {
        spring.speed += ((force - spring.angle) * spec.stiff - spring.speed * spec.damp) * step;
        spring.angle = clamp(spring.angle + spring.speed * step, -spec.max, spec.max);
      }
      spring.last = point;
      spring.vx = vx;
      spring.vy = vy;
      spring.ready = true;
      const local = { ...(pose.get(id) ?? REST) };
      local.rot += spring.angle;
      pose.set(id, local);
    }
  }
}
