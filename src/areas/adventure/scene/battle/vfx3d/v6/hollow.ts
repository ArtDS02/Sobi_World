// V6 choreography. p = preparation, u = flight, v = aftermath, time = ms relative to the first contact.

import { vault } from './vault';
import { floor, top, middle, type Score } from './cue';
import { F, sin, cos, PI, sat, ease, arc, move, path, orbit, each, ink, pearl, gold, mint, plum } from './paint';

export const hollow: Record<number, Score> = {
  // Đinh Rỉ Nở Hoa
  95: (s) => {
    const { plus, c, a, b, dir, p, u, v, k, d } = s;
    const q = path(a, b, ease(u));
    d.stroke(q, move(q, -0.52 * dir), 0.097, c, k);
    d.stroke(move(q, -0.49 * dir, -0.12), move(q, -0.49 * dir, 0.12), 0.09, ink, k);
    d.gleam(move(q, -0.51 * dir * (1 - p)), 0.31, pearl, k);
    d.scatter(q, arc(p * 0.5), 0xb55d3a, F.shard, 0.23, 0.02);
    d.ring(b, 0.35, c, p * k);
    s.hit();
    if (plus) s.bloom(b, 0.36 * arc(v), 0xad4936);
  },
  // Lưỡi Cưa Mất Răng
  96: (s) => {
    const { d, a, b, dir, p, u, time, targets, spin } = s;
    const q = path(move(a, dir * 0.58), b, u, 0.16);
    const t = ease(time / 363);
    const angle = spin * 2.6;
    for (const side of [-1, 1]) {
      const base = move(q, side * 0.28 * t, 0.124 * arc(t) - 0.37 * t);
      const edge = (f: number) => orbit(base, (0.34 - 0.16 * t) * p, angle + side * (0.39 + 2.73 * f));
      d.parts.ribbon(edge, 0, p, 0.118, 0x624c69, 1 - t);
      each(6, (i) => {
        const f = (i + 0.37) / 6;
        const z = edge(f);
        d.parts.steel(z, 0.068, 0.112, -1.57 + angle + side * (0.39 + 2.73 * f), p * (1 - t), [0.48, 0.41, 0.47]);
      });
    }
    s.hit(b, time, 0.78);
    const next = targets[1];
    if (next) {
      const curve = (f: number) => path(b, next, f, 0.163);
      s.trail(curve, time / 210, 0.08);
      d.parts.steel(curve(sat(time / 210)), 0.058, 0.113, spin, time >= 0 ? 1 - ease((time - 210) / 138) : 0);
      s.hit(next, time - 210, 0.67);
    }
  },
  // Giáp Khâu Chỉ Gỉ
  97: (s) => {
    const { c, b, p, u, k, time, d } = s;
    each(2, (_, x) => {
      const q = move(b, cos(x) * (0.56 - 0.32 * u));
      d.dot(q, 0.65 * p, c, 0.68 * k, F.shard, cos(x) * 0.2, 1.76);
      each(3, (i) => {
        const z = move(q, -cos(x) * 0.14, (i - 1) * 0.21);
        d.dot(z, 0.12, plum, k);
        d.stroke(z, path(z, move(b, -cos(x) * 0.14, i * 0.21 - 0.28), ease(u * 1.5 - i * 0.25)), 0.046, 0xa44735, k);
      });
    });
    s.shield(b, time + 185);
  },
  // Xích Giữ Lời Thề
  98: (s) => {
    const { c, a, b, g, p, u, v, k, spin, d } = s;
    for (const q of [a, b]) {
      d.ring(q, 0.21 * p, c, k, false, 0.67, spin * 0.15, 0.067);
      d.dot(move(q, 0, -0.21), 0.61, ink, p * k, F.shard);
    }
    each(12, (i) => {
      const q = path(floor(a), g, i / 11, 0.06);
      d.ring(q, 0.071, c, k * ease(u * 2 - i / 11), false, 1, 0, 0.036);
    });
    d.gleam(path(floor(a), g, 0.5), 0.36, gold, arc(v));
  },
  // Tia Nắng Rỗng Lõi
  99: (s) => {
    const { c, a, b, p, u, v, k, time, d } = s;
    for (const x of [-1, 1]) {
      const z = move(a, 0, x * 0.19 * p);
      d.parts.ribbon((t) => orbit(z, 0.26 - 0.098 * p, t * PI + x * s.spin), 0, p, 0.066, gold, k * (1 - u), true);
      d.gleam(z, 0.26, c, k);
      d.trace((t) => path(z, b, t, x * 0.044), 0.066, gold, k, v, u);
      d.trace((t) => path(z, b, t, x * 0.044), 0.022, pearl, k, v, u);
    }
    s.hit(b, time, 0.78);
  },
  // Bình Minh Sai Hẹn
  100: (s) => {
    const { plus, c, b, g, p, u, k, d } = s;
    d.ring(g, 0.45 * p, c, k, false, 0.5, PI * u, 0.13);
    d.stroke(move(g, -0.51), move(g, 0.51), 0.051, gold, k);
    if (plus) d.dot(move(b, 0.27, 0.21 + 0.18 * arc(u)), 0.24, mint, u, F.drop);
    s.hit(g);
  },
  // Hào Quang Sứt Mép
  101: (s) => {
    const { d, b, p, u, v, k, dir, spin } = s;
    const q = move(b, dir * 0.186, 0.323);
    const radius = 0.423 * p * (1 - 0.63 * ease(v));
    const joint = (x: number) => orbit(q, radius, x);
    d.ring(q, radius, gold, k, false, 0.812, 2.18, 0.066);
    d.parts.ribbon((t) => joint(0.978 + t * 1.2 - (1 - u) * 4.17), 0, p, 0.082, ink, k, false, 'DARK');
    each(18, (i) => {
      const x = 2.18 + i * 0.294;
      d.stroke(joint(x), orbit(q, radius + 0.061 + 0.045 * sin(3 * x + spin), x), 0.024, 0xffde82, p * k);
    });
    d.gleam(joint(2.18 + u * 5.11), 0.23, pearl, arc(u));
  },
  // Thánh Đường Không Bóng
  102: (s) => {
    const { d, party, dir, p, u, k, spin, v } = s;
    const hub = move(top(middle(party)), dir * 0.61, -0.303, -0.396);
    const arch = d.parts.take('vault', vault);
    d.parts.place(arch.mesh, hub, 2.44, 1.125);
    arch.uniforms.uAssemble.value = u;
    arch.uniforms.uTime.value = d.parts.sec;
    arch.uniforms.uFade.value = p * k * d.parts.fade;
    d.parts.shadow(hub, 2.13, 0.417, p * (1 - u) * 0.51, true);
    d.parts.sun(hub, 0.364, 0.52 * u * k);
    each(11, (i) => {
      const x = ((i + 0.5) * PI) / 11;
      const q = move(hub, 1.11 * cos(x), 0.701 * sin(x));
      d.gleam(q, 0.132, gold, k * u * (0.56 + 0.42 * sin(i + spin)));
      d.dot(move(q, 0, 0.32 * v), 0.11, i % 4 === 1 ? ink : gold, arc(v), F.shard, spin, 1.31);
    });
    s.row((r) => {
      const q = move(top(r.b), dir * 0.17, -0.19);
      const t = ease((r.time + 177) / 207);
      d.dot(path(hub, q, t, 0.288), 0.242, ink, r.u * r.k, F.shard, 0.18, 1.38);
      d.ring(q, 0.162, gold, t * r.k, false, 0.87, spin * 0.2, 0.039);
    }, 111);
  },
  // Bóng Đổ Muộn
  103: (s) => {
    const { c, a, b, g, p, u, k, time, d } = s;
    d.dot(g, 1.07 * p, ink, 0.67 * k, F.smoke, 0, 0.39);
    s.trail((t) => path(a, b, t, -0.23), u, 0.15, c, k);
    s.trail((t) => path(floor(a), g, t), sat((time + 82) / 350), 0.086, ink, k);
    for (const x of [-1, 1]) d.ring(move(b, x * 0.22), 0.17, c, u * k, false, 0.44, x > 0 ? -1.4 : 1.74);
    s.hit();
  },
  // Mộng Đen Mượn Chỗ
  104: (s) => {
    const { plus, c, b, p, u, v, k, spin, d } = s;
    const q = move(b, 0.26);
    d.dot(q, 0.92 * p, ink, 0.69 * k, F.bubble, 0, 1.26);
    if (plus) d.dot(q, 0.38 * u, c, k, F.feather, spin);
    s.trail((t) => move(q, 0.41 - 0.82 * t, 0.38 - 0.76 * t), u + v, 0.18, ink, k, 0.77);
    d.ring(q, 0.34 * (1 - v), plum, u * k);
    s.hit();
  },
  // Màn Đêm Ăn Đèn
  105: (s) => {
    const { plus, c, d } = s;
    s.row((r) => {
      const q = move(r.g, 0.29, 0.29);
      r.bell(q, 0.25 * r.p, 0, c, r.k);
      d.gleam(q, 0.39, gold, 1 - r.u);
      r.trail((t) => move(q, t - 0.5, 0.16 * sin(t * 7)), r.u + r.v, 0.18, ink, r.k);
      r.hit();
      if (plus) d.ring(move(q, 0, -r.v * 0.38), 0.21, gold, r.u * r.k);
    });
  },
  // Tấm Màn Không Chủ
  106: (s) => {
    const { d, a, g, p, u, k, v, spin, b } = s;
    const start = floor(a);
    const wave = (t: number) => move(path(start, g, t), 0, 0.276 * u + 0.07 * sin(t * 14 + spin), 0.081 * sin(t * 23 - spin));
    d.parts.ribbon(wave, 0, p, 0.062 + 0.56 * u, ink, 0.78 * k);
    for (const z of [start, g]) d.parts.shadow(move(z, 0, 0.186), 0.324, 0.416, k * p);
    each(8, (i) => {
      const q = wave((i + 0.5) / 8);
      d.parts.ribbon((t) => move(q, 0.04 * sin(t * 6 + spin + i), 0.52 * u * (t - 0.5)), 0, p, 0.06, plum, k * 0.75, true, 'VOID');
    });
    s.trail((t) => path(a, b, t, 0.16), u + v * 2, 0.086, plum, k);
    d.dot(move(b, 0, 0.26), 0.176, 0xc7b7ff, k * u, F.shard, spin, 0.87);
  },
};
