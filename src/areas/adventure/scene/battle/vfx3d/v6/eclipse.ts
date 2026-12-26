// V6 choreography. p = preparation, u = flight, v = aftermath, time = ms relative to the first contact.

import { hangingSea } from './hangingSea';
import { top, middle, type Score } from './cue';
import { F, h, sin, cos, PI, tau, sat, ease, arc, move, path, orbit, each, ink, pearl, gold, blue, plum } from './paint';

export const eclipse: Record<number, Score> = {
  // Biển Treo Ngược
  117: (s) => {
    const { plus, tell, p, k, spin, u, d } = s;
    const sky = s.sky();
    const water = (t: number) => move(sky, 1.98 * (t - 0.5), 0.068 * sin(19 * t + spin));
    const sea = d.parts.take('hangingSea', hangingSea);
    d.parts.place(sea.mesh, move(sky, 0, 0.169), 2.49 * p, 0.95);
    sea.uniforms.clockT.value = d.parts.sec;
    sea.uniforms.release.value = tell ? 0 : s.v;
    sea.uniforms.alpha.value = p * k * d.parts.fade;
    each(29, (i) => {
      const t = (i + 0.35) / 29,
        f = (h(i, 2) + spin * 0.36) % 1;
      d.dot(move(water(t), 0.041 * sin(i), -0.165 * f), 0.046 + 0.08 * h(i, 3), i % 3 ? pearl : ink, p * k * arc(f), F.drop, PI, 1.37);
    });
    s.row((r) => {
      const start = move(sky, r.b.x - sky.x);
      const q = move(start, 0, -0.17 - 0.25 * u);
      if (!plus) {
        d.parts.shadow(q, 0.39, 0.51, r.p * (tell ? 1 : 1 - ease((r.time + 130) / 143)));
        d.dot(q, 0.178, 0x578dee, r.p * (tell ? 1 : 1 - r.u), F.drop, PI, 1.4);
      }
      if (tell) return;
      const f = ease((r.time - 16) / 172);
      const front = ease((r.time + 173) / 175);
      const lip = path(start, r.g, front * 0.89);
      d.parts.bubble(lip, 0.123, 1.08, arc(front) * 0.78);
      const pour = (t: number) => move(path(start, r.g, t), 0.062 * sin(t * 12 + spin * 2) * arc(t));
      d.parts.ribbon(pour, f, front, plus ? 0.153 : 0.256, blue, r.k, 'pour');
      if (!plus) d.parts.ribbon(pour, f, front, 0.087, plum, r.k * 0.83, 'pour', 'DARK');
      each(Math.ceil(29 * d.env.quality), (i) => {
        const t = (h(i, 5) + s.ms * 0.0037) % 1;
        const lit = arc(t) * sat((front - f) * 5);
        const q = pour(f + (front - f) * t);
        d.dot(move(q, (i % 2 ? 1 : -1) * (0.079 + 0.111 * h(i, 4))), 0.056 + 0.056 * h(i, 3), i % 3 ? blue : pearl, lit, F.drop, PI, 1.33);
      });
      r.hit(r.g, r.time, plus ? 0.71 : 1.06);
      r.trail((t) => path(r.g, start, t, 0.16), (r.v - 0.18) * 1.36, 0.083, blue, r.k);
    }, 104);
  },
  // Đêm Cháy Lạnh
  118: (s) => {
    const { d, targets, dir, p, k, plus, tell, u, v, spin } = s;
    const hub = move(top(middle(targets)), -dir * 0.57, -0.18, -0.59);
    const close = tell ? 0 : ease((s.time + 303) / 323);
    const rad = 0.756 * p * (1 - close * 0.81);
    d.parts.shadow(hub, rad * 1.76, rad * 1.67, 0.67 * k);
    d.parts.ribbon((t) => orbit(hub, rad, t * tau), 0, p, 0.117, ink, k, false, 'DARK');
    each(17, (i, x) => {
      const z = orbit(hub, rad, x + spin * 0.27);
      const life = 1 - close;
      d.fire(z, 0.136, life * (0.19 + 0.19 * h(i, 3)), k, 0.31 * sin(x));
      d.dot(z, 0.175, ink, life * k, F.smoke, x + spin);
    });
    s.row((r) => {
      const start = orbit(hub, rad, (r.index * tau) / targets.length);
      if (!plus) d.parts.ribbon((t) => path(r.b, start, t, 0.2), 0, p, 0.034, gold, k, true, 'FIRE');
      if (tell) return;
      r.trail((t) => path(start, r.b, t, 0.21), r.u + v * 2, 0.14, r.c, r.k);
      d.fire(r.g, 0.51, 0.72 * arc((r.time + 69) / 308), r.k);
      r.hit(r.g, r.time, plus ? 0.68 : 1.01);
      if (!plus) d.parts.ribbon((t) => path(r.g, hub, t, 0.16), sat((v - 0.31) * 2.06), u * v * 2, 0.064, ink, r.k, true, 'DARK');
    });
  },
  // Rừng Rễ Ngược
  119: (s) => {
    const { d, tell, plus, dir, spin } = s;
    s.row((r) => {
      const sky = move(top(r.b), -dir * 0.19, 0.21, -0.17);
      const tip = path(move(sky, 0, -0.34), r.g, tell ? 0 : ease((r.time + 205) / 205) * (plus ? 0.33 : 1));
      d.parts.shadow(sky, 0.86, 0.36, r.p * r.k * 0.85);
      each(8, (i, x) => d.dot(move(sky, 0.28 * cos(x), 0.061 * sin(x + spin)), 0.21, i % 2 ? 0x624270 : ink, r.p * r.k, F.leaf, x));
      d.parts.shadow(r.g, 1.12, 0.84, r.p * r.k, true);
      each(6, (_, x) => d.dot(orbit(r.g, 0.193, x + 0.21 * spin, true), 0.339, 0x2d1736, r.p * r.k * 0.77, F.leaf, x, 0.69));
      const branch = (t: number) => move(path(sky, tip, t), 0.099 * sin(9 * t + spin * 0.61) * arc(t));
      const end = tell ? 0 : ease((r.time - 26) / 345);
      d.parts.ribbon(branch, end, r.p, 0.112, 0xead7b5, r.k);
      each(4, (i) => {
        const t = 0.26 + 0.16 * i;
        const root = branch(t);
        const side = i % 2 ? 1 : -1;
        d.parts.ribbon((f) => move(root, side * 0.16 * f, -0.13 * f + 0.043 * sin(f * 7)), end, r.p, 0.051, 0xc7aa94, r.k, true);
      });
      if (!plus) d.ring(tip, 0.124, 0xeac893, r.p * (1 - end), false, 0.91, spin, 0.059);
      if (!tell) {
        r.hit(r.g, r.time, plus ? 0.58 : 1.03);
        d.scatter(r.g, r.v, 0xbd9154, F.leaf, 0.52, 0.28);
      }
    }, 105);
  },
  // Đại Hồng Chung Rạn Vỡ
  120: (s) => {
    const { plus, tell, c, accent, party, p, u, k, spin, d } = s;
    const q = move(top(middle(party)), 0, 0.17, -0.17);
    s.bell(q, 0.56 * p, sin(u * tau) * 0.21, c, k);
    d.trace((t) => move(q, 0.062 * sin(17 * t), 0.42 - t * 0.76), 0.066, ink, p * k);
    if (!plus)
      each(2, (i) => {
        const z = move(q, (i - 0.5) * 0.76);
        if (i) d.dot(z, 0.19, accent, k);
        else each(4, (_, x) => d.stroke(orbit(z, 0.094, x + 0.785), orbit(z, 0.094, x + 2.356), 0.072, accent, k));
        d.bolt(z, q, 0.023, k * 0.7, u);
      });
    if (!tell)
      s.row((r) => {
        const hub = path(q, r.b, r.u);
        d.ring(hub, 0.55, accent, r.k, true, 1, spin, plus ? 0.035 : 0.061);
        r.hit(r.b, r.time, plus ? 0.7 : 1.21);
      });
  },
  // Nhà Nguyện Của Bóng Rỗng
  121: (s) => {
    const { d, tell, plus, party, dir, p, u, k, spin } = s;
    const hub = move(top(middle(party)), dir * 0.61, -0.17, -0.91);
    d.parts.shadow(hub, 2.09 * p, 1.52, p * k * 0.82);
    each(5, (i) => {
      const side = i - 2;
      const base = move(hub, side * 0.266, -0.49);
      const hgt = 1.02 - 0.16 * Math.abs(side);
      const pane = (t: number) => move(base, -0.102 * cos(t * PI), hgt * (1 - Math.abs(2 * t - 1) ** 1.71));
      d.parts.ribbon(pane, 0, p, 0.053, 0x9b70bc, k, false, 'VOID');
      d.parts.ribbon((t) => move(base, 0, hgt * t), 0, p, 0.119, 0xeec87b, (plus ? 0.212 : 0.57) * k, false, 'LIGHT');
      d.dot(move(base, 0, 0.57 * hgt), 0.131, plus ? ink : gold, p * k, F.shard, 0, 1.47);
    });
    s.row((r) => {
      const floorPt = move(r.g, -dir * 0.39);
      const wick = move(floorPt, 0, 0.43);
      d.parts.shadow(floorPt, 0.58, 0.41, r.p * r.k, true);
      d.trace((t) => move(path(floorPt, wick, t), 0.03 * sin(11 * t + spin)), 0.056, ink, r.k, 0, r.p);
      if (!plus) {
        d.fire(wick, 0.15, 0.25 * r.p, r.k * (tell ? 1 : 1 - u));
        if (!tell) {
          r.trail((t) => path(wick, hub, t, 0.17), r.u + r.v * 2, 0.074, gold, r.k);
          r.trail((t) => path(hub, r.b, t, 0.15), r.v * 1.65, 0.117, gold, r.k);
          r.gift(r.b, (r.v - 0.38) * 1.67);
        }
      }
    }, 110);
  },
  // Khe Trời Nuốt Tên
  122: (s) => {
    const { plus, tell, c, b, p, u, v, k, time, spin, d } = s;
    const q = top(b);
    d.parts.tear(q, 2.36 * p, 0.42 + 0.54 * (tell ? u : 1 - u), k, 0.08);
    d.parts.well(q, 0.48 * p, u, k * 0.88);
    for (const x of [-1, 1]) d.trace((t) => move(q, t * 1.32 - 0.66, x * arc(t) * 0.19 * k), 0.055, c, k, 0, p);
    if (!plus) {
      const page = path(b, q, tell ? u : 1 - u);
      d.dot(page, 0.52, plum, k, F.shard, spin * 0.3, 1.33);
      d.dot(page, 0.26, ink, k);
    }
    if (!tell) {
      s.hit(b, time, plus ? 0.82 : 1.36);
      d.scatter(q, v, c, F.shard, 0.62, 0.05);
    }
  },
};
