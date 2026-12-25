// V6 choreography. p = preparation, u = flight, v = aftermath, time = ms relative to the first contact.
import { fold } from './surfaces';
import { floor, top, type Score } from './cue';
import { F, h, sin, cos, sat, ease, arc, move, path, orbit, each, ink, pearl, gold, blue, plum } from './paint';

export const elementsSecond: Record<number, Score> = {
  // Vũ Điệu Lụa Lửa
  13: (s) => {
    const { plus, d, c, a, b, time, p, dir } = s;
    const knot = move(a, dir * 0.33);
    each(3, (i) => {
      const age = time - 210 * i,
        t = (age + 311) / 311;
      const q = move(knot, 0, 0.12 * (i - 1));
      const rise = [-0.27, 0.54, 0.03][i]!;
      const curve = (f: number) => move(path(q, b, f, rise), 0, 0.063 * sin(f * 10 - s.spin) * arc(f));
      d.parts.ribbon(curve, 0, 0.19 * p, 0.052, gold, p * (1 - ease(t)));
      s.trail(curve, t, 0.126 + i * 0.031, i === 1 ? gold : c, 1, 0.68);
      const slash = (f: number) => orbit(b, 0.37 + 0.05 * i, (i - 1) * 2.1 + f * 2.42);
      d.parts.ribbon(slash, 0, ease((age + 62) / 88), 0.13, c, 1 - ease(age / 240), true);
      s.hit(b, age, 0.57 + 0.206 * i);
    });
    if (time > 420) {
      const f = (time - 420) / 577;
      each(6, (_, x) => d.fire(orbit(b, 0.25 * arc(f), x), 0.23, 0.37 * arc(f), arc(f), cos(x) * 0.6));
    }
    if (plus) s.trail((t) => path(b, a, t, 0.38), (time - 450) / 540, 0.1);
  },
  // Cầu Gai Độc
  14: (s) => {
    const { c, b, g, p, u, v, k, spin, ms, d } = s;
    s.shield(b, ms - 205, blue);
    each(8, (_, x) => {
      const q = orbit(b, 0.51 * p, x + spin * 0.27);
      d.dot(q, 0.2, plum, k, F.bubble);
      d.dot(q, 0.14, plum, u * k, F.shard, x - 1.57, 1.92);
    });
    d.ring(g, 0.43 + v * 0.61, c, k, true, 0.96, spin, 0.06);
  },
  // Vách Sóng
  15: (s) => {
    const { plus, d, g, dir, u, p, a, b, time, v, k, spin } = s;
    const foot = path(move(floor(a), 0.31 * dir), g, u);
    const snap = arc((time + 60) / 159);
    d.parts.crest(move(foot, 0.13 * dir), dir * (1.02 + 0.41 * snap), p * (0.87 - 0.24 * snap), 0.41 + 0.57 * u, 1 - ease(time / 214));
    each(19, (i, x) => d.dot(move(foot, -dir * h(i, 1) * 0.53, 0.66 * p + 0.075 * sin(x * 3 + spin)), 0.13, pearl, k * p, F.foam, x));
    if (plus) d.parts.ward(b, 0.48, 1, arc(u), blue);
    s.hit();
    for (const x of [-1, 1]) s.trail((t) => move(g, dir * t * 0.42, 0.23 * arc(t), x * t * 0.69), v * 1.6, 0.124, blue, k);
  },
  // Vành Rạn Giữ Chân
  16: (s) => {
    const { c, g, p, u, k, d } = s;
    d.ring(g, 0.67 * p, c, k, true, 0.98, 0, 0.06);
    each(9, (i, x) => {
      const q = orbit(g, 0.68 - 0.23 * u, x, true);
      d.rock(move(q, 0, u * 0.24), 0.13, c, x * 0.13, (1 + (i % 3)) * u, k);
      d.stroke(q, move(q, 0.16 * cos(x), u * 0.47), 0.074, 0x7b5236, k);
    });
    s.hit(g);
  },
  // Miệng Lò Tí Hon
  17: (s) => {
    const { b, g, p, u, v, k, spin, d } = s;
    d.fire(g, 0.65, 0.76 * p, k);
    each(3, (_, x) => d.rock(orbit(move(g, 0, 0.23 * p), 0.55 - 0.26 * u, x + spin * 0.29, true), 0.21, 0x854e45, x, 0.98, k));
    d.rock(move(g, 0, 0.91 - 0.46 * u), 0.39, 0x634239, 0, 0.22, p * k);
    for (const x of [-1, 1]) d.dot(move(g, x * 0.12, 0.27, 0.24), 0.18, ink, p * k);
    s.mist(top(b), 0.49, arc(v));
  },
  // Vỗ Sóng Đôi
  18: (s) => {
    const { plus, c, d, dir, a, b, g, targets, p, u, k, time } = s;
    const other = plus ? (targets[1] ?? b) : b,
      goal = floor(other);
    const source = move(floor(a), dir * 0.37),
      first = path(source, g, u);
    d.parts.sheet(g, 0.51, p, 0.54 * k);
    if (other !== b) d.trace((t) => path(g, goal, t, 0.08), 0.045, c, k, 0, p);
    d.parts.crest(move(first, dir * 0.18), dir * 1.27, 0.56 * p, 0.57 + 0.4 * u, 1 - ease(time / 148));
    const t = sat(time / 220),
      q = time < 0 ? path(source, g, u * 0.83) : path(path(source, g, 0.83), goal, t);
    d.parts.crest(move(q, dir * 0.14), dir * (1.19 + 0.29 * t), p * (0.73 + 0.22 * arc(t)), 0.77 + 0.17 * t, 0.83 * (1 - ease((time - 220) / 155)));
    each(23, (i) =>
      d.dot(move(q, -dir * h(i, 1) * 0.65, 0.55 * p + 0.25 * arc(t) + 0.17 * h(i, 2)), 0.119, pearl, p * (1 - ease((time - 220) / 160)), F.foam, i),
    );
    s.hit(b, time, 0.74);
    s.hit(other, time - 220, 1.18);
  },
  // Nhặt Gai Độc
  19: (s) => {
    const { d, b, g, p, u, plus, v, k, spin, time } = s;
    const center = move(g, 0, 0.061);
    fold(d.parts, center, 1.17 * p, 0.46, 0.84 * arc(u), 0.08 * sin(spin), k);
    const drop = move(center, 0, 0.133 + 0.061 * arc(u));
    d.parts.bubble(drop, 0.105 * p, 1 + 0.11 * sin(spin), k);
    if (plus)
      each(3, (i, x) => {
        const q = move(center, (i - 1) * 0.251, 0.046);
        const age = time - 83 * i,
          unfold = ease(age / 239);
        const seed = path(move(b, 0.23 * cos(x), 0.147), q, ease(1 + age / 306), 0.146);
        d.dot(seed, 0.132, plum, p * (1 - ease(age / 66)), F.drop, x);
        const bud = move(q, 0.043 * sin(spin + i), 0.341 * unfold);
        d.vine((t) => path(q, bud, t), unfold, k, 0.021);
        for (const side of [-1, 1]) fold(d.parts, move(bud, side * 0.053), 0.17 * unfold, 0.109, 0.16, side * 0.47, k);
      });
    s.gift(b, v);
  },
  // Vòm Đá Xếp Bậc
  20: (s) => {
    const { c, d } = s;
    s.row((r) => {
      d.ring(r.g, 0.53 * r.p, c, r.k, true);
      each(3, (i, x) => {
        const z = ease(1.5 * r.u - i * 0.23);
        d.rock(orbit(move(r.g, 0, 0.32 * z), 0.49, x, true), 0.24, c, x, 0.3 + 1.43 * z, r.k * 0.8);
      });
      r.shield(r.b, r.time + 210);
      d.scatter(r.g, r.v, c, F.shard);
    }, 110);
  },
  // Chuyền Chớp
  21: (s) => {
    const { d, b, g, a, u, v, p, k, spin, plus } = s;
    const start = move(top(a), 0, -0.23),
      end = move(top(b), 0, -0.176);
    const way = (t: number) => path(start, end, t, 0.26);
    each(11, (i) => {
      const q = way(i / 10);
      const y = 0.163 * (1 + 0.37 * sin(i + spin * 2)) * (1 - 0.77 * u);
      d.bolt(move(q, 0, -y), move(q, 0, y), 0.021, p * (1 - ease(v * 2.9 - i * 0.13)), ease(p * 1.44 - i * 0.042));
    });
    d.bolt(start, end, 0.036, k, u);
    d.ring(end, 0.197, gold, p * k, false, 0.89, spin);
    d.gleam(way(u), 0.215, gold, k * p);
    d.dot(path(end, g, ease(v * 2.43)), 0.164, 0xff7c39, k * u, F.ember);
    if (plus) d.parts.plus(g, v, 'speed');
  },
  // Khóa Neo
  22: (s) => {
    const { plus, c, a, g, p, u, v, k, spin, d } = s;
    const q = path(a, g, u, 0.19);
    each(11, (i) => d.ring(path(a, q, i / 10, -0.09), 0.076, c, k, false, 1, 0, 0.04));
    d.ring(q, 0.28 * p, c, k, false, 0.77 + 0.23 * u, spin, 0.094);
    d.stroke(move(q, 0, 0.39), move(q, 0, -0.15), 0.091, gold, k);
    s.hit(g);
    if (plus) d.gleam(q, 0.36, gold, arc(v));
  },
  // Bản In Mực
  23: (s) => {
    const { d, a, b, dir, p, u, plus, v, time, spin } = s;
    const lift = plus ? ease((time - 89) / 497) : 0;
    const q = path(path(move(a, 0.41 * dir), b, u, 0.12), a, lift, 0.455);
    const stamp = arc((time + 32) / 148);
    const live = 1 - ease((time - (plus ? 555 : 77)) / 231);
    const curl = 0.19 + 0.47 * arc(u) + 0.46 * arc(lift);
    d.parts.shadow(q, 0.871, 0.693, (1 - p) * 0.91);
    fold(d.parts, q, (0.29 + 0.48 * p) * (1 + 0.31 * stamp), 0.76 * p * (1 - 0.49 * stamp), curl, dir * (0.183 * sin(spin) - 0.24 * arc(lift)), live, 0, true);
    d.dot(q, 0.34, 0xcbb2ff, plus ? arc(v * 1.25) : 0, F.feather, spin * 0.41);
    each(13, (i, x) => {
      const f = (h(i, 9) + spin * 0.38) % 1;
      d.dot(move(q, 0.29 * cos(x), -0.25 - 0.26 * f), 0.112, 0x61368a, p * arc(f) * live, F.drop, 0, 1.46);
    });
    s.hit();
  },
  // Chuông Báo Bình Minh
  24: (s) => {
    const { plus, b, p, u, v, k, spin, d } = s;
    const q = top(b);
    s.bell(q, 0.39 * p, sin(spin * 5) * 0.16 * u, gold, k);
    each(2, (i) => d.ring(move(q, 0, -u * 0.57 - v * 0.57 + i * 0.22), (0.37 + i * 0.13) * u, pearl, k, true));
    if (plus) s.gift(b, v, true);
    d.scatter(q, v, gold, F.star);
  },
};
