// V6 choreography. p = preparation, u = flight, v = aftermath, time = ms relative to the first contact.
import { floor, top, middle, type Score } from './cue';
import { F, h, sin, cos, PI, tau, sat, ease, arc, move, path, orbit, each, ink, pearl, gold, mint, blue, plum } from './paint';

export const elemental: Record<number, Score> = {
  // Phân Thân Bóng Đêm
  1: (s) => {
    const { d, g, p, u, v, k, dir, spin, ms } = s;
    const twin = move(g, dir * (0.34 + 0.33 * ease(p)), 0, -0.09),
      drop = move(g, 0, (1 - p * p) * 0.98);
    d.dot(drop, 0.18 + 0.08 * arc(p), ink, 1 - u, F.drop, 0, 1.48 - 0.7 * arc(p));
    for (const q of [g, twin]) {
      d.parts.shadow(q, 1.12 * p, 0.74 * p, 0.92, true);
      each(11, (i, x) => {
        const z = orbit(q, (0.19 + 0.19 * h(i, 1)) * p, x + 0.21 * spin, true);
        d.dot(move(z, 0, 0.27 * arc((ms - 158 - h(i, 9) * 85) / 420)), 0.08, ink, p * k, F.drop, x);
      });
    }
    const swell = arc(u),
      echo = move(twin, 0, 0.34 * swell + 0.07);
    d.parts.shadow(echo, 0.61 + 0.36 * swell, 0.22 + 0.91 * swell, k);
    d.parts.ribbon((t) => move(echo, dir * (0.13 - 0.28 * arc(t)), (t - 0.5) * 0.68 * swell), 0, 1, 0.073, plum, 0.76 * k, true, 'VOID');
    d.parts.ribbon((t) => path(g, twin, t, 0.13 * arc(u)), 0, 1, 0.1 * (1 - u), ink, k);
    d.scatter(twin, v, plum, F.drop, 0.38, 0.26, 21);
  },
  // Dạ Yến
  2: (s) => {
    const { plus, c, a, b, u, v, k, time, d } = s;
    const q = plus ? path(b, a, ease(v * 1.25), 0.32) : b;
    each(2, (_, x) => d.ring(move(q, 0.33 * cos(x) * (1 - u)), 0.25, c, k, false, 0.47, x - 1.5, 0.105));
    d.dot(q, 0.52, ink, plus ? arc(v) : 0);
    s.hit(b, time, 0.78);
    if (plus) s.gift(a, (v - 0.7) * 3.34);
  },
  // Ấn Tam Lôi
  3: (s) => {
    const { d, b, p, u, k, time, plus, c, spin } = s;
    d.parts.cloud(move(top(b), 0, 0.17, -0.23), 1.68, 0.56, 0.79 * k, arc((time + 87) / 197), p);
    const snap = ease((time + 96) / 96),
      r = (0.57 + 0.12 * p) * (1 - 0.39 * u - 0.54 * snap);
    each(3, (i, x) => {
      const q = orbit(b, r, x + 1.57 + (0.44 - 0.44 * u));
      const next = orbit(b, r, x + 1.57 + tau / 3 + (0.44 - 0.44 * u));
      d.bolt(q, path(q, b, 0.3 + 0.58 * snap), 0.019, 0.8 * p);
      d.bolt(q, next, 0.024, 0.73 * (1 - snap), u * 1.46);
      d.gleam(q, 0.19, c, p * (1 - snap));
      if (time >= 0) {
        const mark = orbit(b, 0.32, x + 1.57),
          other = orbit(b, 0.32, x + 1.57 + tau / 3);
        d.parts.ribbon((t) => path(mark, other, t), 0, 1, plus ? 0.072 : 0.038, plus ? pearl : c, k);
        d.dot(orbit(b, 0.32 + 0.38 * ease(time / 450), x + spin * 0.12), 0.16, c, k, F.shard, i + spin);
      }
    });
    s.hit(b, time, plus ? 1.22 : 0.89);
  },
  // Tích Điện
  4: (s) => {
    const { c, b, dir, p, u, v, k, spin, d } = s;
    const q = move(b, dir * 0.4, 0.3);
    s.mist(move(q, 0, -0.35), 0.72, k, 0x555268);
    d.dot(q, 0.75 * p * k, c, 0.84, F.bubble);
    d.bolt(move(q, -0.2, -0.31), move(q, 0.11, 0.08), 0.047, k, u);
    d.ring(q, 0.29 * p * k, pearl, k, false, 0.72 + 0.28 * u, spin);
    s.gift(q, v, true);
  },
  // Thảm Lửa Cuộn
  5: (s) => {
    const { d, a, p, dir, spin, ms, plus, c } = s;
    const nozzle = move(a, dir * 0.39, -0.05);
    each(Math.ceil(29 * d.env.quality), (i, x) => {
      const q = orbit(nozzle, (1 - p) * (0.25 + 0.43 * h(i, 4)), x + spin);
      d.dot(q, 0.112, gold, (1 - s.u) * p, F.ember, spin + x);
    });
    d.fire(move(nozzle, 0, -0.18), 0.35 * p, 0.48 * p, s.k, dir * 0.51);
    s.row((r) => {
      const age = r.time;
      const e = move(r.b, -dir * 0.08, -0.14);
      const curve = (t: number) => move(path(nozzle, e, t), 0, 0.06 * sin(t * 12 - ms * 0.011) * t);
      const cut = ease(age / 369);
      d.parts.ribbon(curve, cut, r.u, 0.34 + 0.14 * r.u, c, 0.95 * r.k, true);
      each(13, (i) => {
        const f = (i + 1) / 13,
          tip = curve(f),
          hgt = (0.09 + 0.38 * f) * (0.98 + 0.37 * sin(14 * f - spin * 4));
        const live = sat((r.u - f) * 9 + 1) * (1 - ease((age - 230 * f) / 202));
        if (live > 0.01) d.dot(move(tip, 0, 0.18 * f), 0.17 + 0.27 * f, i % 2 ? 0xff7324 : gold, 0.81 * live, F.flame, -dir * 0.84, hgt * 2.24);
      });
      if (r.u > 0.01) d.fire(move(curve(r.u), 0, -0.18), 0.51, 0.73 * r.u, 0.83 * (1 - ease(age / 224)), dir * 0.53);
      r.hit(e, age, 0.86);
      if (plus) d.scatter(e, r.v, gold, F.ember, 0.35, 0.86);
    }, 90);
  },
  // Quá Tải
  6: (s) => {
    const { g, d, p, u, k, time } = s;
    const face = move(g, 0, 0.031);
    d.parts.ribbon((t) => orbit(face, 0.536, t * tau, true), 0, p, 0.083, 0xba803a, k);
    each(21, (i, x) => {
      const length = i % 7 === 0 ? 0.153 : 0.068;
      const tone = [0xff8337, plum, gold][Math.floor(i / 7)]!;
      const live = ease((u - i / 21) * 11);
      d.stroke(orbit(face, 0.49 - length, x, true), orbit(face, 0.51, x, true), 0.038, live > 0.21 ? tone : ink, p * k);
    });
    const needle = orbit(face, 0.437, tau * (u - 0.047), true);
    d.stroke(face, needle, 0.048, pearl, p * k);
    d.gleam(needle, 0.118, gold, k);
    each(3, (i, x) => {
      const color = [0xff8337, plum, gold][i]!;
      const base = orbit(face, 0.341, x, true);
      d.stroke(face, base, 0.049, color, p * k);
      each(3, (j) => {
        const t = sat((time - j * 78) / 408),
          tip = move(base, 0, 0.097 + 0.95 * t);
        for (const side of [-1, 1]) d.stroke(move(tip, side * 0.074, -0.084), tip, 0.044, color, arc(t));
      });
    });
  },
  // Giáp Gai
  7: (s) => {
    const { d, b, g, p, u, k, time } = s;
    each(11, (i, x) => {
      const lock = ease((u - 0.028 * i) * 1.42),
        angle = x + 0.37 * (1 - lock);
      const hgt = (0.18 + 0.044 * (i % 2)) * p,
        tip = orbit(g, 0.42 + 0.057 * lock, angle, true);
      d.parts.steel(move(tip, 0, hgt - 0.08 * (1 - lock)), 0.063, hgt, -cos(angle) * lock * 0.84, k);
      d.gleam(move(tip, 0.12 * cos(angle), hgt * 1.73), 0.18, pearl, sat(1 - Math.abs(i - 11 * u)) * k);
    });
    s.shield(b, time + 202, 0x97bdf7, 0.45);
  },
  // Quang Hợp
  8: (s) => {
    const { d, party, dir, p, u, v, k, spin, plus } = s;
    const base = move(floor(middle(party)), dir * 0.49, 0, -0.34);
    const hub = move(base, dir * (0.15 + 0.09 * sin(spin)), 1.22 * p);
    d.vine((t) => move(path(base, hub, t), dir * 0.078 * sin(t * PI)), p, k);
    for (const x of [-1, 1]) d.dot(move(path(base, hub, 0.51), x * 0.12, 0.06), 0.49 * p, mint, k, F.leaf, x * 0.61, 1.28);
    s.bloom(hub, (0.16 + 0.29 * u) * p * k, gold, 12);
    s.row((r) => {
      const launch = ease((r.time + 176) / 176);
      const seed = path(hub, r.b, launch, 0.17);
      d.dot(seed, 0.145, gold, p * (1 - ease(r.time / 105)), F.drop, spin);
      d.gleam(seed, 0.17, pearl, p * (1 - launch));
      r.gift(r.b, r.v, false, -0.13);
      if (plus) r.gift(r.b, r.v, true, 0.13);
    }, 110);
    d.scatter(hub, v, 0xffcb56, F.petal, 0.45, 0.19, 16);
  },
  // Luống Gai Ngầm
  9: (s) => {
    const { plus, a, g, p, u, v, k, d } = s;
    // The bed opens from the caster's feet: turned soil runs ahead, a row of thorns breaks out behind it and leans to the prey.
    const way = (t: number) => move(path(floor(a), g, t), 0, 0, 0.07 * sin(t * 9));
    const front = 0.2 * p + 0.8 * u;
    each(13, (i) => {
      const t = (i + 1) / 13,
        up = ease((front - t) * 7 + 0.4) * k,
        q = move(way(t), 0, 0, 0.09 * (i % 2 ? 1 : -1));
      if (front < t - 0.05) return;
      d.rock(move(q, 0, -0.01), 0.1, 0x8a5c39, i * 1.3, 0.5, k);
      d.vine((x) => move(q, s.dir * 0.2 * x * x, (0.24 + 0.24 * h(i, 3) + 0.2 * t) * up * x), up, k, 0.075);
      d.scatter(q, sat((front - t) * 3), 0x9b6b42, F.shard, 0.16, 0.2, 4);
    });
    each(7, (i, x) => {
      const up = ease((s.time + 40) / 130 - i * 0.05) * k,
        q = orbit(g, 0.34, x, true);
      d.vine((t) => move(path(q, move(g, 0, 0.78), t * 0.86), 0.09 * cos(x) * arc(t), 0.1 * t), up, k, 0.085);
    });
    s.hit(g);
    if (plus) s.bloom(move(g, 0.23, 0.12), 0.15 * ease(v * 4), plum, 4);
  },
  // Hạt Lửa Ngủ
  10: (s) => {
    const { c, a, b, p, u, k, time, spin, d } = s;
    const q = path(a, move(b, 0.31, 0.45), ease(u), 0.28);
    each(5, (_, x) => d.ring(q, 0.13 + 0.21 * (1 - p), c, k, false, 0.42, x + spin, 0.044));
    d.fire(move(q, 0, -0.13), 0.32, 0.37, k);
    s.shield(b, time + 180, gold, 0.47);
    d.gleam(q, 0.36, gold, p);
  },
  // Ấn Chắn Đôi
  11: (s) => {
    const { d, a, b, g, p, u, v, k, spin } = s;
    const base = move(a, 0, -0.196);
    const line = (t: number) => path(base, move(b, 0, -0.196), t, -0.176);
    d.parts.ribbon(line, ease(v * 1.51), u, 0.051, 0x9baec7, k);
    for (const side of [-1, 1]) {
      const center = side === 1 ? line(u) : base;
      const angle = side * (PI * 0.5 + tau * u);
      d.parts.ribbon((t) => orbit(center, 0.257 * p, angle + PI * t), 0, 1, 0.152, 0x92a1c8, k);
      d.parts.steel(orbit(center, 0.184 * p, angle + 1.57), 0.049, 0.113, angle, k, [0.87, 0.63, 0.26]);
      d.gleam(center, 0.181, blue, arc(v * 2.7));
    }
    d.ring(g, 0.427, blue, k * u, true, 0.66, spin);
  },
  // Vớt Kho Báu
  12: (s) => {
    const { plus, a, b, g, p, u, v, k, d } = s;
    const q = plus ? path(b, a, ease(v * 1.4), -0.17) : b;
    d.wave(g, 0.43 * p, 0.44 * arc(u), k);
    d.dot(q, (0.35 + 0.48 * u) * p, blue, 1 - v, F.bubble, 0, 1.27 - 0.35 * arc(v * 3));
    s.hit();
    if (plus) {
      d.dot(q, 0.19, gold, k);
      d.scatter(a, (v - 0.66) * 3, gold, F.star, 0.4, 0.7);
    }
  },
};
