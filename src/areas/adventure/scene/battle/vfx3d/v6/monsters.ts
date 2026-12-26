// V6 choreography. p = preparation, u = flight, v = aftermath, time = ms relative to the first contact.
import { ray } from '../glowParts';
import { fold } from './surfaces';
import { floor, top, type Score } from './cue';
import { F, h, sin, cos, PI, tau, ease, arc, move, path, orbit, each, ink, pearl, gold, mint, blue, plum } from './paint';

export const monsters: Record<number, Score> = {
  // Sóng Hồi Âm
  51: (s) => {
    const { plus, c, a, g, targets, p, u, v, k, time, d } = s;
    const second = targets[1];
    d.ring(g, 0.36 * p, c, k, true);
    if (second) d.ring(floor(second), 0.26 * p, c, k, true);
    s.trail((t) => path(a, g, t, 0.11), u, 0.17);
    d.wave(g, 0.34, 0.46 * arc(v * 2), k);
    s.hit(g);
    if (plus && second) {
      s.trail((t) => path(g, floor(second), t, 0.42), time / 210, 0.14, c, k);
      s.hit(floor(second), time - 210, 0.73);
    }
  },
  // Tàn Tro Mở Lối
  52: (s) => {
    const { c, b, g, p, u, v, k, spin, d } = s;
    each(3, (_, x) => d.gleam(orbit(b, 0.42 * p, x), 0.24, gold, k));
    s.mist(b, 0.86, p * k, 0x653832);
    d.ring(b, 0.38 + 0.19 * v, c, k, false, u, spin, 0.094);
    d.fire(g, 0.56, 0.63 * arc(u), k);
    s.hit();
  },
  // Hạt Dẻ Chia Đôi
  53: (s) => {
    const { plus, c, a, b, mate, p, u, v, k, spin, d } = s;
    const q = path(a, b, u, 0.24);
    d.dot(q, 0.49 * p, 0x985935, k, F.drop, spin);
    d.stroke(move(q, -0.12, -0.16), move(q, 0.13, 0.14), 0.039, c, k);
    each(2, (_, x) => d.rock(move(q, 0.37 * cos(x) * v, -0.33 * v), 0.14, 0x744327, x + v, k));
    s.hit();
    if (plus) {
      s.trail((t) => path(b, mate, t, 0.47), v * 1.47, 0.16, c, k);
      s.bloom(floor(mate), 0.26 * arc((v - 0.47) * 2));
      s.gift(mate, (v - 0.54) * 2.21);
    }
  },
  // Dây Sấm Chùng
  54: (s) => {
    const { d, b, p, u, k, v, time, spin } = s;
    const split = ease(time / 116);
    d.parts.cloud(s.sky(), 1.18, 0.55, k * 0.77, arc((time + 68) / 109), p);
    for (const side of [-1, 1]) {
      const anchor = move(b, 0.53 * side, 0.056 * sin(spin));
      d.parts.steel(anchor, 0.094, 0.226, side * 0.179, k * p, [1, 0.64, 0.22]);
      d.bolt(anchor, move(b, side * 0.13 * split, -0.31 * split), 0.032 + 0.013 * u, k, u);
      d.gleam(anchor, 0.176, gold, p * k);
      each(4, (i) => d.dot(move(anchor, 0.073 * sin(i + spin), 0.16 + v * 0.26), 0.054, gold, k * arc(u), F.streak, spin));
    }
    s.hit();
  },
  // Đá Lót Đường
  55: (s) => {
    const { d, a, g, p, u, k, v, dir, time, mate, c, plus, party } = s;
    const start = move(floor(a), dir * 0.368);
    const way = (t: number) => path(start, g, t, 0.031, 0.19);
    const q = way(u);
    d.parts.ribbon(way, 0, p, 0.06, 0xb08a5c, 0.7 * k);
    d.rock(move(q, 0, 0.052), 0.323, c, 0.091 * sin(u * 8), 0.33 * p, k * (1 - ease(time / 181)));
    each(23, (i) => {
      const t = (h(i, 4) + s.ms * 0.003) % 1;
      const pos = move(q, dir * (0.247 - 0.281 * t), 0.181 * arc(t), 0.191 * sin(i));
      d.rock(pos, 0.048, 0xc79062, i + t, 0.69, p * k * arc(t));
    });
    s.hit(g);
    if (plus && party.length > 1) {
      const fly = ease(v * 1.88);
      const wall = move(floor(mate), dir * 0.35, 0.16);
      d.rock(path(g, wall, fly, 0.319), 0.225, 0xb48a63, fly * PI, 1.23, arc(v));
      s.shield(mate, time - 340);
    }
  },
  // Kẹp Đồng Lệch Nhịp
  56: (s) => {
    const { c, b, p, u, v, k, time, d } = s;
    for (const x of [-1, 1]) {
      const phase = ease(u * 1.45 - (x > 0 ? 0.45 : 0)),
        q = move(b, x * (0.37 * (1 - phase) + 0.53 * ease(v * 3)));
      d.ring(q, 0.32, gold, p * k, false, 0.49, x > 0 ? -1.55 : 1.55, 0.094);
      each(4, (i) => d.stroke(move(q, 0, 0.15 * i - 0.22), move(q, -x * 0.12, 0.15 * i - 0.22), 0.049, c, k));
    }
    s.hit(b, time, 0.8);
  },
  // Đèn Soi Khe Hở
  57: (s) => {
    const { d, a, b, p, u, k, v, plus, party, spin, time } = s;
    const lens = path(a, b, 0.253, 0.067);
    d.parts.sun(lens, 0.29 * p, k * 0.51);
    each(3, (_, x) => {
      const phase = x + spin * 0.16;
      const q = orbit(lens, 0.337 * p, phase);
      const next = orbit(lens, 0.337 * p, phase + tau / 3);
      d.stroke(q, next, 0.04, 0x996228, k);
      d.gleam(q, 0.163, pearl, p * k);
    });
    const shaft = d.parts.take('lens', (root) => ray(root));
    shaft.set(d.parts.world(lens), d.parts.world(b), d.parts.size * 0.081, u, ease(time / 236), d.parts.sec, k);
    s.hit(b, time, 0.78);
    if (plus)
      party.forEach((q) => {
        s.trail((t) => path(b, q, t, 0.22), v * 1.93, 0.055, gold, k);
        const center = move(top(q), 0, -0.17);
        const aim = arc((v - 0.36) * 1.56);
        d.ring(center, 0.238, 0xf4b442, aim);
        each(4, (_, x) => d.stroke(orbit(center, 0.154, x), orbit(center, 0.296, x), 0.039, pearl, aim));
      });
  },
  // Mực Che Tàn Lửa
  58: (s) => {
    const { d, b, dir, p, u, k, time, spin } = s;
    const wick = move(b, -dir * 0.28, -0.17);
    d.fire(wick, 0.291, 0.47 * p * (1 - ease((time + 96) / 96)), k);
    for (const side of [-1, 1]) {
      const mouth = move(wick, 0, 0.16 + 0.193 * side * (1 - u) - 0.39 * ease(time / 407));
      const curve = (t: number) => move(mouth, (t - 0.5) * 1.06, 0.084 * sin(t * 7 + spin) + side * 0.13 * arc(t) * (1 - u));
      d.parts.ribbon(curve, 0, p, 0.148, plum, k, true);
      d.parts.shadow(mouth, 0.728, 0.253, p * k * 0.77);
      each(7, (i) => {
        const f = (h(i, 7) + spin * 0.33) % 1;
        d.dot(move(curve(i / 7), 0, -f * 0.266), 0.081, ink, arc(f) * k * u, F.drop);
      });
    }
    s.hit(b, time, 0.67);
  },
  // Khoảng Trống Nhỏ
  59: (s) => {
    const { plus, c, b, p, v, k, spin, d } = s;
    const q = move(b, 0.21, 0);
    d.dot(q, 0.49 * p * k, ink, 1, F.shard, 0, 2);
    d.ring(q, 0.32 * p * k, c, k, false, 0.83, spin);
    if (plus) d.dot(move(q, 0.23 * v, 0.12 + 0.47 * v), 0.25, blue, k, F.drop);
    s.hit(q);
  },
  // Bong Bóng Giữ Mưa
  60: (s) => {
    const { b, g, p, u, k, time, spin, d } = s;
    const q = move(top(b), 0, -0.53 * u);
    d.parts.bubble(q, 0.11 + 0.095 * p, 1.09, k * (1 - u));
    d.dot(q, 0.28 * p, blue, k, F.drop);
    d.wave(g, 0.34, 0.4 * arc(u), 0.56);
    s.shield(b, time + 216);
    d.ring(b, 0.54 * p, pearl, u * k, false, 0.31, spin * 2, 0.044);
  },
  // Bấc Lửa Hai Đầu
  61: (s) => {
    const { c, g, p, u, k, d } = s;
    d.trace((t) => orbit(g, 0.41, PI * (1 + t), true), 0.063, c, p * k);
    for (const x of [-1, 1]) {
      const q = move(g, x * (0.52 - 0.26 * u), 0, 0.12);
      d.fire(q, 0.31, 0.49 * u, k);
      d.gleam(q, 0.19, gold, p * k);
    }
  },
  // Rễ Chia Ngọt
  62: (s) => {
    const { d, a, g, p, u, k, v, dir, spin } = s;
    const hub = move(path(floor(a), g, 0.5), dir * 0.881, 0.041);
    for (const side of [-1, 1]) {
      const q = side === 1 ? g : floor(a);
      d.dot(move(q, 0, 0.33 * (1 - p)), 0.192, mint, k, F.drop, spin * 0.17);
      const root = (t: number) => move(path(q, hub, t, 0.13), 0.064 * sin(t * 14 + spin * 0.3), 0, 0.103 * sin(t * 19));
      d.vine(root, u, k, 0.041);
      fold(d.parts, move(hub, 0.156 * side, 0.08), 0.471 * u, 0.215, 0.34, 0.45 * side, k);
      each(3, (i) => fold(d.parts, root(0.21 + 0.133 * i), 0.181 * u, 0.118, 0.18, 0.66 * side, k));
      fold(d.parts, q, 0.247 * v, 0.144, 0.39, side * 0.43, k);
    }
    s.bloom(move(hub, 0, 0.08), 0.097 * arc(v), 0x8ce088);
  },
  // Cột Thu Lôi
  63: (s) => {
    const { c, g, dir, p, u, k, spin, d } = s;
    const q = move(g, dir * 0.52),
      head = move(q, 0, 1.06 * u);
    d.ring(q, 0.29 * p, gold, k, true, 1, 0, 0.05);
    d.bolt(q, head, 0.042, k);
    each(2, (i) => d.ring(move(head, 0, -0.26 * i), 0.116, c, u * k, false, 0.85, spin + i));
  },
  // Địa Tầng Mỏng
  64: (s) => {
    const { c, g, p, u, k, spin, d } = s;
    each(3, (i, x) => {
      const q = orbit(g, 0.51 * p, x, true);
      d.stroke(g, q, 0.03, 0x5a4030, k);
      d.rock(orbit(g, 0.29, x + 0.95, true), 0.21, c, x, u * (i + 1) * 0.19, k);
    });
    each(2, (i) => d.rock(orbit(g, 0.26, u * 4 + i * PI, true), 0.087, 0x8e6848, spin, 1, k));
  },
  // Chuông Đồng Rỗng
  65: (s) => {
    const { plus, c, b, g, p, u, v, k, spin, d } = s;
    d.dot(g, 0.85 * p, ink, 0.46 * k, F.disc, 0, 0.42);
    s.bell(move(top(b), 0, -u * u * 0.84), 0.44 * p, 0.1 * sin(spin), 0xd48e49, k);
    s.hit();
    if (plus) d.dot(move(b, 0.27, 0.66 * v), 0.17, c, k, F.shard, spin);
  },
  // Kính Hứng Ban Mai
  66: (s) => {
    const { c, b, p, u, k, d } = s;
    const q = move(b, 0.36, 0.45);
    each(6, (_, x) => d.stroke(orbit(q, 0.31 * p, x), orbit(q, 0.31 * p, x + tau / 6), 0.049, gold, k));
    d.dot(q, 0.66 * p, blue, 0.76 * k, F.bubble);
    d.gleam(orbit(q, 0.28, u * tau), 0.37, c, k);
  },
  // Đèn Mực Tắt Dần
  67: (s) => {
    const { d, b, p, u, v, k, dir, spin } = s;
    const q = move(b, -dir * 0.532, 0.136 + 0.041 * sin(spin));
    const radius = 0.291 * p * (1 - 0.489 * v);
    d.parts.bubble(q, radius, 1, k);
    for (const side of [-1, 1]) {
      const tip = move(q, 0, radius * side);
      d.parts.ribbon((t) => move(tip, radius * (t - 0.5) * 1.49, side * radius * 0.23 * arc(t)), 0, p, 0.058, 0x682e60, k, false, 'METAL');
      d.parts.ribbon((t) => move(q, side * radius * (0.64 + 0.41 * arc(t)), radius * (t * 2 - 1)), 0, p, 0.037, 0x8362a5, k, false, 'METAL');
    }
    d.parts.shadow(move(q, 0, -0.13), radius * 1.91, radius * 1.12, u * k);
    d.gleam(move(q, 0, 0.074), 0.24 * (1 - 0.53 * u), mint, k);
    for (const a of [0, 1.57]) d.parts.ribbon((t) => orbit(q, (t - 0.5) * 0.19, a), 0, 1, 0.047, mint, k * p, false, 'SUPPORT');
  },
  // Vòng Khuyết Năng Lượng
  68: (s) => {
    const { c, b, p, u, k, spin, d } = s;
    const q = move(b, 0.27, 0.28);
    d.ring(q, 0.33 * p, c, k, false, 0.79, spin, 0.066);
    each(3, (_, x) => d.gleam(orbit(q, 0.33, x * 0.74 + spin), 0.12, pearl, u * k));
    d.dot(move(q, 0.14 * u), 0.16, blue, p * k, F.drop);
  },
};
