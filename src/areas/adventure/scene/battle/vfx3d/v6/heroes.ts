// V6 choreography. p = preparation, u = flight, v = aftermath, time = ms relative to the first contact.
import { wheel } from './armory';
import { fold } from './surfaces';
import { floor, top, middle, type Score } from './cue';
import { F, h, sin, PI, tau, sat, ease, arc, move, path, orbit, each, ink, pearl, gold, mint, blue } from './paint';

export const heroes: Record<number, Score> = {
  // Đế Khiên Tích Nộ
  25: (s) => {
    const { b, g, p, u, v, k, time, d } = s;
    const q = move(g, 0, 0.63 * (1 - p));
    d.ring(q, 0.5, 0xb78953, k, true, 1, 0, 0.14);
    each(6, (_, x) => {
      const z = orbit(q, 0.47, x, true);
      d.stroke(z, move(z, 0, 0.23 * u), 0.13, gold, k);
    });
    s.shield(b, time + 218, blue);
    d.gleam(q, 0.36, gold, p * k);
    s.gift(b, v, true);
  },
  // Lời Hẹn Phản Đòn
  26: (s) => {
    const { c, b, dir, p, u, k, spin, d } = s;
    const q = move(b, dir * (0.5 - 0.21 * arc(u)));
    d.ring(q, 0.36 * p, c, k, false, 0.67, spin * 0.4, 0.04 + 0.095 * u);
    d.stroke(q, move(q, -dir * 0.37, -0.3), 0.088, c, p * k);
    each(2, (i) => d.gleam(move(q, 0, 0.14 * i), 0.19, pearl, u * k));
  },
  // Phá Vòng Vây
  27: (s) => {
    const { c, a, dir, p, u, d } = s;
    const center = floor(a);
    d.ring(center, 0.84 - 0.57 * p, c, 1 - u, true, 1, 0, 0.085);
    s.row((r) => {
      const q = path(center, r.g, r.u);
      d.ring(q, 0.41, c, r.p * r.k, true, 0.31, dir > 0 ? -1 : 2.1, 0.12);
      r.hit(r.g);
      d.scatter(q, r.v, c, F.shard);
    });
  },
  // Điểm Hẹn
  28: (s) => {
    const { c, a, b, p, u, k, spin, d } = s;
    d.ring(a, 0.29 * p, c, k, false, 0.74, spin);
    s.trail((t) => path(a, b, t, -0.26), u, 0.077, c, k, 1);
    d.ring(b, 0.42 - 0.24 * u, c, u * k, false, 0.79, -spin, 0.068);
    s.hit();
  },
  // Đổi Đà
  29: (s) => {
    const { d, a, b, u, p, k, time, dir, spin, c } = s;
    const z = move(a, dir * 0.55, 0.26),
      drop = ease(time / 380);
    const q = move(path(z, b, u, 0.215), -dir * 0.48 * drop, 0.26 * arc(time / 320) - 0.35 * drop);
    const latch = s.plus ? ease((time - 396) / 166) : 0;
    wheel(d.parts, z, 0.16 * p, 10, true, 0.17, spin * 0.35 - (latch * tau) / 10, k * 0.88);
    d.parts.ribbon((t) => move(path(z, b, t, 0.22), 0, 0.058 * sin(26 * t)), sat(u - 0.51), u, 0.091, c, 1 - ease(time / 166), true);
    wheel(d.parts, q, 0.29 * p, 10, true, 0.28 + 0.85 * drop, spin * 2.8, 1 - ease(time / 391));
    s.hit();
    const rim = orbit(q, 0.256 * p, spin * 2.8);
    const home = orbit(z, 0.143, spin * 0.35 - (latch * tau) / 10);
    const tooth = s.plus ? path(rim, home, ease((time - 35) / 527), 0.46) : rim;
    const flash = s.plus ? k : 1 - ease(time / 186);
    if (s.plus) {
      d.parts.ribbon((t) => path(b, home, t, 0.46), sat((time - 197) / 372), sat((time - 35) / 527), 0.054, 0xf5a335, k, true, 'METAL');
      d.scatter(home, (time - 536) / 209, gold, F.ember, 0.17, 0.15, 9);
    }
    d.parts.steel(tooth, 0.07, 0.097, spin, flash, [1, 0.62, 0.14]);
    d.gleam(tooth, 0.14, gold, flash);
  },
  // Lách Qua Kẽ Hở
  30: (s) => {
    const { plus, c, a, b, p, u, v, k, spin, d } = s;
    for (const side of [1, -1])
      s.trail((t) => path(a, b, t, (plus ? 0.35 : 0.045) * side, 0.17 * side), 0.21 * p + 0.79 * u + v, 0.085, side === 1 ? c : pearl, k, 0.92);
    if (plus) d.ring(b, 0.49, blue, k, false, 0.95, spin);
    s.hit();
  },
  // Hạt Phép Hẹn Giờ
  31: (s) => {
    const { d, a, b, c, dir, p, u, k, time, spin } = s;
    const base = move(a, dir * 0.41),
      dest = move(b, -dir * 0.476, 0.102);
    const q = path(base, dest, u, 0.746);
    each(28, (i, x) => {
      const z = orbit(base, (1 - p) * (0.27 + 0.377 * h(i, 4)), x + spin * 0.59);
      d.dot(z, 0.099, i % 5 ? c : gold, arc(p), F.shard, x + spin);
    });
    const close = ease((time + 38) / 143);
    d.dot(floor(path(base, dest, sat(u + 0.09))), 0.431 - 0.221 * arc(u), ink, 0.49 * k, F.disc, 0, 0.43);
    d.parts.bubble(q, 0.193 * p, 1 + 0.071 * arc(u), k);
    for (const side of [-1, 1]) {
      const center = move(q, side * 0.08 * (1 - close));
      d.parts.ribbon((t) => orbit(center, 0.189 * p, side * PI * 0.5 + t * PI), 0, p, 0.069, c, k);
    }
    d.dot(q, 0.179, c, p * k, F.star, spin);
    d.gleam(q, 0.14, pearl, arc((time + 43) / 166));
  },
  // Gương Đổi Sắc
  32: (s) => {
    const { d, a, b, c, dir, p, u, v, k, spin } = s;
    const hub = move(top(path(a, b, 0.5)), dir * 0.44, -0.192);
    const q = path(hub, move(a, dir * 0.396, 0.248), ease(v), 0.19);
    const radius = 0.327 * p * (1 - 0.51 * v);
    d.parts.bubble(q, radius, 1 - 0.196 * u, k);
    each(10, (i, x) => {
      const a = x + spin * 0.16,
        z = orbit(q, radius, a);
      const next = orbit(q, radius, a + tau / 10);
      d.parts.ribbon((t) => path(z, next, t), 0, 1, 0.054, i % 3 ? 0xcea150 : 0x9cadc9, p * k, false, 'METAL');
      d.dot(z, 0.062, pearl, p * k, F.shard, a);
    });
    s.trail((t) => path(b, q, t, 0.16), u + v * 2, 0.081, c, k);
    if (c === 0xffe14a) d.bolt(move(q, 0, -radius), move(q, 0, radius), 0.024, k, u);
    else if (c === 0xff7a2a) d.fire(move(q, 0, -radius * 0.49), radius * 0.95, radius * u, k);
    else if (c === 0x5cc24e) fold(d.parts, q, 0.339 * u, 0.226, 0.31, spin * 0.24, k);
    else d.dot(q, 0.293 * u, c, k, c === blue || c === 0x3fb2ff ? F.drop : F.star, spin * 0.14);
    d.gleam(move(q, radius * 0.47, radius * 0.43), 0.161, pearl, arc(v));
  },
  // Rút Chỉ Phép
  33: (s) => {
    const { plus, c, a, b, p, u, v, k, spin, d } = s;
    d.ring(a, 0.21, c, k, false, 1, spin, 0.11);
    d.trace((t) => path(a, b, t, 0.26), 0.04, c, k, 0, p);
    d.ring(b, 0.42 - 0.34 * u, c, p * k, false, 0.98, spin);
    s.hit();
    if (plus)
      each(3, (i) => {
        s.trail((t) => path(b, a, t, 0.32 * i - 0.2), v * 1.34, 0.085, c, k);
        s.gift(a, (v - 0.58) * 2.4, true, (i - 1) * 0.15);
      });
  },
  // Gọi Bạn Trở Về
  34: (s) => {
    const { d, a, b, g, p, u, v, k, time, spin } = s;
    const rose = 0xff9cbc;
    d.dot(move(g, 0.14 * sin(p * PI * 2), 0.94 * (1 - p)), 0.245, rose, 1 - u, F.petal, spin);
    each(24, (i, x) => {
      const fraction = i / 24,
        light = sat((u - fraction) * 18);
      const bend = path(floor(a), g, fraction, 0.137 + 0.047 * sin(9 * fraction + spin));
      const q = path(bend, orbit(g, 0.45, x + spin * 0.17, true), ease((u - 0.56) * 2.3), 0.06);
      d.dot(q, 0.185, i % 3 ? rose : pearl, light * k, F.petal, x + spin * 0.17, 1.66);
      d.gleam(q, 0.094, gold, light * k * 0.39);
    });
    d.parts.blessing(g, 0.43, ease((time + 134) / 134), k * 0.88, mint);
    each(13, (i, x) => {
      const life = sat((time - h(i, 4) * 198) / 715);
      const q = orbit(g, 0.39 + 0.1 * sin(x + spin), x + life * 1.6, true);
      d.dot(move(q, 0, 1.1 * life), 0.16, i % 2 ? rose : mint, arc(life), F.petal, spin + x);
    });
    s.gift(b, v);
  },
  // Chia Bữa
  35: (s) => {
    const { d, party, p, u, k, spin, time } = s;
    const hub = move(top(middle(party)), 0.81 * s.dir, 0.033, -0.36);
    fold(d.parts, hub, 1.48 * p, 0.758, 0.31 + 0.44 * ease((time - 219) / 347), 0.19 * u * s.dir, k);
    d.parts.bubble(move(hub, 0, 0.093), 0.221 * p, 1 + 0.23 * arc(u), 1 - ease(u * 1.76));
    s.row((r) => {
      const radius = r.index === 0 ? 0.193 : 0.121;
      const drop = path(move(hub, 0, 0.076), r.b, r.u, 0.274);
      d.parts.bubble(drop, radius, 1 - 0.146 * arc(r.u), ease(4 * r.u) * (1 - ease(r.time / 116)));
      d.wave(r.g, 0.247, 0.231 * arc(r.time / 291), 0.71);
      d.scatter(r.b, r.time / 412, blue, F.drop, 0.22, 0.16, 11);
      d.gleam(move(drop, -0.057 * sin(spin), 0.05), 0.119, blue, arc(r.u));
      r.gift(r.b, r.v);
    }, 110);
  },
  // Đèn Trông Đêm
  36: (s) => {
    const { c, party, p, u, v, k, d } = s;
    const q = move(top(middle(party)), 0, -0.18, -0.38);
    const flame = move(q, 0, 0.049 * sin(s.spin * 2));
    d.dot(flame, 0.39 * p, 0xd88837, k, F.petal, 0, 1.32);
    d.dot(flame, 0.26 * p, pearl, k, F.drop, 0, 1.25);
    d.gleam(q, (0.53 + 0.44 * u) * p, gold, k);
    each(5, (i, x) => {
      const t = sat(1.25 * v - i * 0.058);
      const mote = move(orbit(q, 0.14 + 0.42 * t, x), 0, 0.45 * t);
      d.dot(mote, 0.107, gold, arc(t), F.ember);
    });
    d.ring(move(q, 0, 0.19), 0.16 * u, gold, k);
    for (const x of [-1, 1]) d.dot(move(q, x * (0.12 + 0.17 * v)), 0.36 * u, c, 1, F.leaf, x * 0.66, 1.64);
  },
};
