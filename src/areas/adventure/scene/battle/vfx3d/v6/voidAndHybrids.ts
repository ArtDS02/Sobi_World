// V6 choreography. p = preparation, u = flight, v = aftermath, time = ms relative to the first contact.
import { fold } from './surfaces';
import { floor, top, type Score } from './cue';
import { F, h, sin, cos, tau, sat, ease, arc, move, path, orbit, each, ink, pearl, gold, blue, plum } from './paint';

export const voidAndHybrids: Record<number, Score> = {
  // Nút Thắt Không Gian
  107: (s) => {
    const { d, b, targets, p, u, k, plus, spin, time } = s;
    const other = targets[1];
    if (!other) {
      d.parts.tear(move(top(b), 0, -0.13), 0.86 * p, u, k);
      s.hit();
      return;
    }
    const hub = path(b, other, 0.5);
    const knot = (t: number) => move(path(b, other, t), 0.231 * sin(t * tau), 0.071 * sin(2 * t * tau));
    d.parts.ribbon(knot, 0, p, 0.054, plum, k);
    d.parts.well(hub, 0.47 * p, u, k);
    for (const q of [b, other]) {
      d.parts.ward(q, 0.381, p, 0.48 * k, 0xa298fb);
      d.ring(q, 0.39, q === b ? blue : plum, k, false, q === b ? 0.24 : 0.74, spin * 0.11, 0.047);
      if (plus) {
        const t = (time - 94) / 360;
        const route = (f: number) => knot(q === b ? f : 1 - f);
        s.trail(route, t, q === b ? 0.058 : 0.137, blue, k, 0.63);
      }
    }
    s.hit(b);
  },
  // Tiếng Vọng Bỏ Quên
  108: (s) => {
    const { d, a, b, dir, p, u, k, v, time, spin } = s;
    const source = move(a, dir * 0.49),
      focus = move(b, -dir * 0.43, 0.32);
    const knot = (t: number) => move(path(source, b, t, 0.21), 0, 0.129 * sin(t * tau) * arc(t));
    const q = knot(u);
    d.parts.tear(path(a, b, 0.58, 0.21), 1.71 * p, 0.35 + 0.42 * arc(u), k * 0.83, -0.12);
    const hole = path(source, focus, ease(time / 367), 0.42);
    d.parts.well(hole, 0.54 * p, p, k);
    d.ring(hole, 0.189, plum, k, false, 0.76, spin, 0.046);
    s.trail(knot, u + v * 2, 0.093, blue, k);
    d.dot(q, 0.134, 0xb8adff, p * (1 - ease(time / 111)), F.star, spin);
    s.hit(b, time, 0.81);
  },
  // Chỗ Trống Giữa Hai Nhịp
  109: (s) => {
    const { d, b, p, u, v, k, spin, dir } = s;
    const center = move(b, dir * 0.261, 0.18);
    const orbitPt = (t: number) => orbit(center, 0.41 + 0.037 * sin(3 * t), t + spin * 0.21);
    d.parts.ribbon((t) => orbitPt(t * tau), 0, p, 0.064, plum, k, false);
    const notch = orbitPt(0.01);
    d.parts.tear(notch, 0.481, u, k, -0.26);
    each(3, (i) => {
      const out = i - 1;
      const q = i === 1 ? move(notch, 0, -0.36 * u) : orbitPt(out * (0.91 - 0.77 * u + 1.014 * v));
      const live = i === 1 ? 1 - ease((u - 0.25) * 1.71) : k;
      d.parts.well(q, 0.218 * p, p, live);
      d.dot(q, 0.144, 0x928bfc, p * live, F.star, spin);
    });
    d.ring(notch, 0.082, ink, u * k, false, 0.71, spin, 0.023);
  },
  // Đáy Bình Không Đầy
  110: (s) => {
    const { d, b, dir, p, u, v, k, spin } = s;
    const q = move(b, -dir * 0.586, 0.078);
    const neck = move(q, 0, 0.329);
    const slit = move(q, dir * 0.044, -0.419);
    d.parts.tear(slit, 0.86 * p, 0.16 + 0.49 * arc(u), k, 0.07);
    d.parts.well(q, 0.516 * p, u, k * 0.77);
    for (const side of [-1, 1]) {
      const curve = (t: number) => move(neck, side * (0.076 + 0.038 * (1 - t) + 0.18 * arc(t * t)) + 0.048 * t, -0.612 * t);
      d.parts.ribbon(curve, 0, p, 0.066, plum, k);
    }
    d.ring(neck, 0.148 * p, blue, k, true, 0.981, spin, 0.048);
    const drop = path(move(neck, 0, 0.129), slit, u);
    d.dot(drop, 0.172, blue, p * (1 - ease(v * 5)), F.drop, 0, 1.33);
    d.gleam(drop, 0.131, blue, k * arc(u));
  },
  // Rạn Muối Trổ Gai
  111: (s) => {
    const { plus, accent, g, p, u, v, k, time, d } = s;
    d.wave(g, 0.33, 0.31 * p * k, 0.68);
    each(2, (_, x) => {
      const q = move(g, cos(x) * 0.18, 0.26 * u);
      d.vine((t) => path(g, q, t, 0.21), u, k);
      d.dot(q, 0.29 * u, pearl, k, F.shard, 0.31 * cos(x), 2);
      d.dot(q, 0.14 * u, ink, k, F.shard, 0.31 * cos(x), 1.69);
      if (plus) d.scatter(q, v, plum, F.smoke, 0.35, 0.53, 9);
    });
    s.hit(g, time, 1, accent);
  },
  // Mưa Sắt Hóa Than
  112: (s) => {
    const { d, plus } = s;
    s.row((r) => {
      const age = r.time;
      each(6, (i, x) => {
        const q = orbit(r.g, 0.266, x, true),
          height = 1.18 + 0.31 * h(i, 2);
        const f = sat(r.u * 1.16 - 0.139 * h(i, 6));
        const z = move(q, 0, (1 - f * f) * height);
        const show = r.p * (1 - ease(age / 181));
        d.dot(q, 0.215, ink, show, F.disc, 0, 0.39);
        d.parts.steel(z, 0.074, 0.103, 0.64, show, [0.27, 0.22, 0.31]);
        d.stroke(move(z, -0.043, -0.061, 0.09), move(z, 0.033, 0.049, 0.09), 0.021, 0xf44524, show);
        if (plus) d.fire(q, 0.236, 0.52 * arc((age + 21) / 333), r.k);
      });
      r.hit(r.g, age, 0.674);
      if (plus) d.scatter(r.g, r.v, 0xeb5631, F.ember, 0.404, 0.811, 19);
    }, 98);
  },
  // Đèn Sét Trong Sương
  113: (s) => {
    const { d, b, plus, targets, p, u, k, time, dir, spin } = s;
    const cloud = move(top(b), 0, 0.25);
    d.parts.cloud(cloud, 2.113, 0.792, p * k, 0.52 * arc((time + 54) / 244), p);
    const next = plus ? targets[1] : undefined;
    const lamps = next ? [b, next] : [b];
    lamps.forEach((q, i) => {
      const age = time - i * 220;
      const lamp = move(q, -dir * 0.341, 0.371 + 0.061 * sin(spin));
      const fade = 1 - ease(age / 174);
      d.parts.shadow(floor(q), 1.364, 0.69, p * k * 0.71, true);
      d.parts.shadow(lamp, 0.483, 0.593, p * fade);
      d.ring(lamp, 0.142, gold, p * fade, false, 0.939, 0.143, 0.033);
      d.gleam(lamp, 0.332, gold, p * fade);
      const lead = i === 0 ? u : sat(time / 220);
      d.bolt(i === 0 ? cloud : b, lamp, 0.027, fade, lead);
      d.bolt(lamp, q, 0.048, fade, ease((age + 71) / 78));
      s.hit(q, age, i ? 0.713 : 0.864);
    });
  },
  // Bùn Nuốt Ánh Ngọc
  114: (s) => {
    const { plus, d, a, b, g, dir, p, u, k, v, spin } = s;
    const start = move(floor(a), 0.32 * dir);
    const way = (t: number) => move(path(start, g, t, 0.03), 0, 0.036 * sin(t * 19 + spin), 0.13 * sin(t * 7));
    d.parts.ribbon(way, ease(u), p, 0.211, 0x67412e, k);
    d.parts.ribbon((t) => move(way(t), 0, 0.021), ease(u), p, 0.047, 0xedbc59, k);
    each(16, (i, x) => {
      const q = orbit(g, (0.22 + 0.19 * h(i, 5)) * p, x, true);
      const sink = ease(v * 2.48);
      d.rock(move(q, 0, 0.036 * sin(x + spin)), 0.162, 0x653d2a, x, 0.38, p * (1 - sink));
      d.dot(move(q, 0, 0.055), 0.073, gold, k * arc(u), F.shard, spin);
    });
    d.ring(move(b, 0, -0.42 * u), 0.359, 0xf9bd46, p * (1 - ease(v * 3.31)), true, 0.941, spin, 0.054);
    if (plus) {
      d.parts.ribbon(way, 1 - ease(v * 1.69), 1, 0.058, 0xffda55, arc(v), true, 'LIGHT');
      d.parts.blessing(floor(a), 0.399, ease(v * 2), arc(v), 0xfce798);
      d.parts.plus(floor(a), (v - 0.32) * 1.47, 'guard');
    }
    s.hit(g);
  },
  // Dây Leo Cắm Vào Hư Vô
  115: (s) => {
    const { plus, d, a, b, p, u, k, v, accent, spin, time } = s;
    const hub = path(a, b, 0.49, 0.18);
    for (const side of [-1, 1]) fold(d.parts, move(hub, side * 0.29 * p), 0.667 * p, 0.358, 0.29, side * 0.77, k, 0.47);
    d.parts.tear(hub, 1.29 * p, 0.69 + 0.21 * arc(u), k, 0.54);
    const tendril = (t: number) => move(path(hub, b, t, 0.118), 0.031 * sin(t * 8 + spin), 0.121 * sin(t * 18 - spin));
    d.parts.ribbon(tendril, ease(time / 227), u, 0.089, 0xd5bc8d, k);
    each(6, (i) => {
      const start = tendril(0.14 * i);
      d.parts.ribbon((t) => move(start, 0.096 * t, (i % 2 ? 1 : -1) * 0.119 * arc(t)), 0, ease(u * 6 - i), 0.025, 0xe0cd99, k * (1 - ease(time / 227)), true);
    });
    s.hit(b, time, 0.73, accent);
    if (plus) {
      const q = v < 0.5 ? path(b, hub, v * 2, 0.18) : path(hub, a, v * 2 - 1, 0.29);
      fold(d.parts, q, 0.281, 0.18, 0.49, spin, arc(v));
      s.gift(a, (v - 0.54) * 2.18);
    }
  },
  // Gương Sắt Mặt Trăng
  116: (s) => {
    const { c, accent, b, p, u, k, spin, d } = s;
    d.dot(b, 0.9 * p, c, 0.74 * k, F.bubble, spin);
    d.dot(move(b, 0.18, 0.55 * (1 - u)), 0.78 * p, ink, 0.76 * u * k, F.smoke);
    d.ring(b, 0.39 * p, accent, k, false, 0.62, 1.17, 0.113);
    d.stroke(move(b, -0.22, 0.29), move(b, 0.08, -0.16), 0.047, pearl, arc(u));
  },
};
