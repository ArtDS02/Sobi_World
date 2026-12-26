// The director supplies actual struck positions in order. Never infer damage, status success or a new target here.
import type { V6Element, V6Track } from '../../../../../../../content/schemas/adventure/v6';
import { F, Paint, arc, blue, each, ease, gold, h, ink, move, orbit, pearl, sat, sin, type Curve, type P } from './paint';
import { rays } from './refinedKit';

const palette: Record<V6Element, number> = {
  FIRE: 0xff7a2a,
  WATER: 0x3fb2ff,
  NATURE: 0x5cc24e,
  EARTH: 0xc08a50,
  METAL: 0xcfd9e6,
  LIGHTNING: 0xffe14a,
  DARK: 0x7a4ed0,
  LIGHT: 0xffe98a,
  VOID: 0x8c7cff,
  SELF: 0xffe7b0,
  SUPPORT: 0x75e69d,
};
const frames: Record<V6Element, import('../atlas').Frame> = {
  FIRE: F.ember,
  WATER: F.drop,
  NATURE: F.leaf,
  EARTH: F.shard,
  METAL: F.shard,
  LIGHTNING: F.streak,
  DARK: F.smoke,
  LIGHT: F.star,
  VOID: F.shard,
  SELF: F.ember,
  SUPPORT: F.petal,
};
export const floor = (p: P) => move(p, 0, -p.y + 0.025);
export const top = (p: P) => move(p, 0, 1.21 - p.y);
export const middle = (ps: P[]) => ps.reduce((sum, p) => sum.add(p), ps[0]!.clone().setScalar(0)).divideScalar(ps.length);
export type Score = (cue: Cue) => void;
export class Cue {
  readonly n: number;
  readonly dark: boolean;
  readonly plus: boolean;
  readonly tell: boolean;
  readonly c: number;
  readonly accent: number;
  readonly a: P;
  readonly b: P;
  readonly g: P;
  readonly mate: P;
  readonly dir: number;
  readonly party: P[];
  readonly targets: P[];
  readonly p: number;
  readonly u: number;
  readonly v: number;
  readonly k: number;
  readonly time: number;
  readonly spin: number;
  readonly ms: number;

  constructor(
    readonly d: Paint,
    readonly track: V6Track,
    offset = 0,
    readonly index = 0,
  ) {
    const { env, ms } = d;
    const { release, impact, end, card, n } = track;
    this.n = n;
    this.ms = ms - offset;
    this.dark = n >= 75 && n <= 122;
    this.plus = track.mode === 'plus';
    this.tell = track.mode === 'tell';
    this.c = card.element === 'SELF' ? (env.color ?? palette.SELF) : palette[card.element];
    this.accent = card.secondary ? palette[card.secondary] : this.dark ? 0x64365f : pearl;
    const chest = (p: P) => move(p.clone().divideScalar(env.tall), 0, 0.46 / d.grow);
    this.a = chest(env.from);
    this.party = env.friends.map(chest);
    this.mate = this.party.find((p) => p.distanceTo(this.a) > 0.05) ?? this.a;
    this.targets = env.struck.map(chest);
    this.b = this.targets[index] ?? this.targets[0]!;
    this.g = floor(this.b);
    this.dir = this.a.x < 0 ? 1 : -1;
    this.time = this.ms - impact;
    this.p = ease(this.ms / release);
    const flight = sat((this.ms - release) / (impact - release));
    // Brief launch, sustained travel, then a snap into the last quarter of the path.
    this.u = 0.79 * flight + 0.21 * ease((this.time + 98) / 98);
    this.v = sat(this.time / (end - impact - offset));
    this.k = 1 - ease((this.v - 0.18) / 0.82);
    this.spin = this.ms * 0.004;
  }

  row(draw: Score, gap = 100) {
    this.targets.forEach((_, i) => {
      if (this.ms >= gap * i) draw(new Cue(this.d, this.track, gap * i, i));
    });
  }

  trail(fn: Curve, t: number, w: number, c = this.c, a = 1, tail = 0.47) {
    const { d, track } = this;
    const elem = track.card.secondary && c === this.accent ? track.card.secondary : track.card.element;
    const start = sat(t - tail),
      end = sat(t);
    if (end <= start || a < 0.005) return;
    const tip = fn(end),
      hot = elem === 'FIRE',
      wet = elem === 'WATER',
      soft = elem === 'DARK' || elem === 'VOID';
    const landed = t === 1 && this.time > 0 && tip.distanceToSquared(this.b) < 0.37;
    const fade = a * sat((1 - t + tail) / tail) * (landed ? 1 - ease((this.time - 37) / 194) : 1);
    if (fade < 0.004) return;
    const width = w * (hot ? 1.69 : soft ? 1.53 : 1.09);
    d.parts.ribbon(fn, start, end, width, c, fade, true, elem);
    if (hot || wet || soft) {
      const flow = (x: number) => move(fn(x), 0, w * 0.37 * sin(x * 14 - this.spin * 3), w * 0.18);
      d.parts.ribbon(flow, start, end, width * 0.38, c, 0.79 * fade, true, elem);
    }
    // Shed flecks tangent to the path. Each leaves the head at a different point and falls or rises independently.
    each(Math.ceil((wet || hot ? 28 : 15) * d.env.quality), (i) => {
      const j = (h(i, 2) + this.ms * 0.0025) % 1;
      const q = fn(sat(t - tail * j));
      const up = (hot ? 0.3 * j : wet ? -0.18 * j * j : 0.03 * j) + w * (h(i, 5) - 0.5) * 2.4;
      const size = (0.046 + 0.078 * h(i, 4)) * (1 - 0.6 * j);
      d.dot(move(q, 0.06 * sin(i), up, w * sin(i)), size, soft ? this.accent : i % 4 ? c : pearl, fade * (1 - j * j), frames[elem], i + j * 3, 1.4);
    });
    if (t > 1) return;
    if (soft) d.parts.shadow(tip, w * 2.1, w * 1.89, fade);
    else if (hot) d.fire(move(tip, 0, -w * 0.55), w * 1.72, w * 2.36, fade, this.dir * 0.6);
    else if (wet) d.parts.bubble(tip, w * 0.59, 1.19, fade);
    else if (elem !== 'EARTH' && elem !== 'NATURE') d.gleam(tip, w * 1.72, c, fade * 0.62);
  }

  hit(at = this.b, age = this.time, scale = 1, c = this.c) {
    if (age < 0 || age >= 1200) return;
    const { d, track } = this;
    const elem = track.card.secondary && c === this.accent ? track.card.secondary : track.card.element;
    const seed = Math.round((at.x + 11) * 73 + at.z * 19 + this.ms - age);
    d.parts.impact(at, age, scale, elem, seed);
    this.shock(floor(at), age, scale, c);
    if (elem === 'WATER') {
      const t = age / 530;
      d.wave(floor(at), (0.11 + 0.34 * ease(t * 1.6)) * scale, 0.43 * scale * arc(t), 0.75 * (1 - ease(t)));
      d.scatter(at, t, blue, F.drop, scale * 0.47, 0.55, 36);
    }
    if (elem === 'DARK') d.parts.shadow(at, scale * (0.36 + 0.59 * ease(age / 120)), 0.68, 0.81 * (1 - ease(age / 250)));
    if (elem === 'SELF') rays(d, at, age / 340, 0.72 * scale, c);
    if (elem === 'FIRE' || elem === 'WATER' || elem === 'SELF') d.gleam(at, 0.64 * scale, c, 1 - ease(age / 134));
  }

  /** The ground answers a hit: one ring runs out from the feet while a softer one follows it. */
  shock(foot: P, age: number, scale: number, c: number) {
    const t = age / 420;
    if (t >= 1.35) return;
    const reach = 0.95 * scale;
    const { d } = this;
    d.dot(foot, 2.3 * reach * ease(0.25 + 0.75 * t), c, 0.95 * (1 - ease(t)), F.ring, 0, 0.46, true);
    d.dot(foot, 1.7 * reach * ease(0.8 * t), pearl, 0.6 * (1 - ease(t - 0.2)), F.ring, 0, 0.46, true);
    d.dot(foot, 2 * reach, c, 0.34 * (1 - ease(t * 1.2)), F.soft, 0, 0.46, true);
    each(Math.ceil(14 * d.env.quality), (i, x) => {
      const r = reach * (0.35 + 0.6 * ease(t)) * (0.8 + 0.4 * h(i, 6));
      const q = orbit(foot, r, x + h(i, 1), true);
      d.dot(move(q, 0, 0.42 * arc(t) * h(i, 8)), 0.12 * (1 - 0.5 * sat(t)), i % 3 ? c : pearl, 1 - ease(t), F.soft, 0, 1, true);
    });
  }

  bloom(at: P, r: number, c = this.c, petals = 7, a = 1) {
    if (r <= 0.008) return;
    const { d } = this;
    const open = ease((this.ms - this.track.release * 0.66) / Math.max(140, this.track.impact - this.track.release));
    const turn = this.spin * 0.19;
    d.parts.blossom(at, r, open, turn, c, petals, a);
    each(Math.ceil(petals * 2 * d.env.quality), (i, x) => {
      const t = (this.ms * 0.0017 + h(i, 2)) % 1;
      const q = orbit(at, r * (0.24 + open * 0.52 + t * 0.47), x + turn);
      d.dot(move(q, 0, 0.24 * t), 0.06, gold, a * arc(t), F.ember, turn + i, 1.32, true);
    });
  }

  shield(at: P, t: number, c = this.c, r = 0.57) {
    if (t <= 0 || t >= 820) return;
    const close = ease(t / 220),
      fade = 1 - ease((t - 255) / 530);
    this.d.parts.ward(at, r, close, fade, c);
    const point = orbit(at, r, close * Math.PI - 1.57);
    this.d.gleam(point, 0.23, c, arc(t / 320));
  }

  gift(at: P, t: number, mp = false, dx = 0) {
    if (t <= 0 || t >= 1) return;
    const q = move(floor(at), dx);
    if (!mp) {
      this.d.parts.plus(q, t);
      return;
    }
    each(Math.max(4, Math.ceil(8 * this.d.env.quality)), (i) => {
      const f = sat(1.43 * t - 0.43 * h(i, 3));
      const p = move(q, 0.19 * sin(i * 7 + f * 4), 0.25 + f * (0.79 + 0.39 * h(i, 2)), 0.11);
      this.d.dot(p, 0.17, blue, arc(f), F.drop, 0, 1.14);
      this.d.gleam(p, 0.13, blue, 0.55 * arc(f));
    });
  }

  bell(at: P, r: number, turn = 0, c = this.c, a = 1) {
    const { d } = this;
    const rim = (x: number, y: number) => move(at, r * (x + y * turn), y * r);
    d.ring(rim(0, 0.85), r * 0.18, c, a);
    d.bellShell(at, r, turn, c, a);
    d.dot(rim(0, -0.62), 2.1 * r, ink, a, F.disc, 0, 0.26);
    d.dot(rim(-turn, -0.71), 0.47 * r, gold, a);
    d.gleam(rim(-0.41, 0.26), 0.6 * r, pearl, a);
  }

  // Use the highest projected head in the row, even if the lead target is in front.
  sky() {
    const center = middle(this.targets);
    return move(top(center), 0, 0.25, Math.min(...this.targets.map((q) => q.z)) - center.z);
  }

  mist(at: P, width: number, a = 1, c = ink) {
    const elem = this.track.card.element;
    if (elem === 'LIGHTNING') return this.d.parts.cloud(at, width * 1.5, width * 0.62, a, arc((this.time + 89) / 244), this.p);
    if (elem === 'DARK') return this.d.parts.shadow(at, width, width * 0.66, a);
    if (elem === 'VOID') return this.d.parts.tear(at, width, this.p, a);
    each(9, (i) => {
      const x = h(i, 2) - 0.5;
      this.d.dot(
        move(at, x * width, 0.06 * sin(this.spin * 2 + i)),
        width * (0.38 + h(i, 3) * 0.31),
        i % 3 ? c : this.accent,
        0.48 * a,
        F.smoke,
        sin(i + this.spin) * 0.3,
        0.61,
      );
    });
  }
}
