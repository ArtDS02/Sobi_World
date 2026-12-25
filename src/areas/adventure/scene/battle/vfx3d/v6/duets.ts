// V6 choreography. p = preparation, u = flight, v = aftermath, time = ms relative to the first contact.
import { armour } from './armory';
import { floor, top, middle, type Score } from './cue';
import { F, h, sin, cos, PI, tau, sat, ease, arc, move, path, orbit, each, pearl, gold, mint, blue, plum } from './paint';

export const duets: Record<number, Score> = {
  // Rừng Hoa Rực Cháy
  44: (s) => {
    const { plus, c, accent, a, mate, d } = s;
    s.row((r) => {
      d.vine((t) => path(floor(a), r.g, t, 0.16), r.p, r.k);
      r.trail((t) => path(mate, r.g, t, 0.52), r.u, 0.17, c, r.k);
      r.bloom(r.g, (plus ? 0.58 : 0.34) * r.p * r.k, accent);
      if (plus) each(3, (_, x) => d.dot(orbit(r.g, 0.32, x, true), 0.23, plum, 1 - r.u, F.leaf, x));
      d.fire(r.g, 0.72, 1.16 * arc(r.v));
      r.hit();
    });
  },
  // Thành Đồng Bất Diệt
  45: (s) => {
    const { d, dir, mate, accent } = s;
    s.row((r) => {
      const wall = move(r.b, dir * 0.47, -0.08);
      const lock = ease((r.time + 262) / 262);
      const show = r.p * (1 - ease((r.time - 81) / 375));
      d.parts.ribbon((t) => orbit(r.g, 0.51, t * tau, true), 0, r.p, 0.071, 0x623e2a, r.k);
      each(6, (_, x) => {
        const foot = orbit(r.g, 0.46, x, true);
        d.rock(move(foot, 0, 0.071 * r.u), 0.112, 0xbd8a54, x, 0.2 + 0.9 * r.u, r.p * r.k);
      });
      r.trail((f) => path(mate, wall, f, 0.46), r.u + r.v * 2, 0.11, accent, r.k);
      armour(d.parts, wall, 0.209, 0.19 * (1 - lock), show * r.u, true, dir * 0.58 * (1 - lock));
      r.shield(r.b, r.time + 220, 0xedc784, 0.475);
      d.parts.plus(r.g, r.time / 838, 'guard');
    }, 110);
  },
  // Nhật Nguyệt Giao Hòa
  46: (s) => {
    const { plus, c, a, mate, party, targets, p, u, v, k, spin, time, d } = s;
    const hub = top(path(a, middle(targets), 0.5));
    for (const side of [-1, 1]) {
      const start = side > 0 ? a : mate;
      const center = path(start, hub, p, 0.33);
      const roll = side * PI * 0.5 + 0.43 * spin;
      const edge = (t: number) => orbit(center, 0.55, roll + t * PI);
      d.parts.ribbon(edge, 0, p, 0.29, side > 0 ? c : plum, k, true, side > 0 ? 'LIGHT' : 'DARK');
      each(12, (i) => {
        const t = (h(i, 3) + 0.00071 * s.ms) % 1;
        d.dot(edge(t), 0.098, side > 0 ? gold : plum, k * p * arc(t), side > 0 ? F.star : F.smoke, t * 6);
      });
    }
    d.parts.sun(hub, 0.55, p * k * 0.52);
    s.row((r) => {
      r.trail((t) => path(hub, r.b, t, -0.21), r.u + r.v * 2, 0.127, r.accent, r.k);
      r.hit(r.b, r.time, 0.74, r.accent);
      if (plus) r.trail((t) => path(r.b, hub, t, 0.38), (r.time - 62) / 413, 0.071, gold, r.k);
    });
    party.forEach((q, i) => {
      d.parts.blessing(floor(q), 0.32, u, 0.51 * k, 0xffeda4);
      const f = (time - 104 * i) / 389;
      d.dot(move(q, 0.23 * sin(f), 0.86 * sat(f)), 0.15, gold, arc(f), F.star, spin);
      if (plus) {
        s.trail((t) => path(hub, q, t, 0.16), (v - 0.42) * 2.28, 0.076, gold, k);
        s.gift(q, (v - 0.56) * 2.28);
      }
    });
  },
  // Suối Nguồn Sự Sống
  47: (s) => {
    const { plus, c, accent, a, mate, d } = s;
    s.row((r) => {
      const flower = move(r.g, 0, 0.27);
      d.vine((t) => path(floor(a), flower, t, 0.21), r.p, r.k);
      r.bloom(flower, 0.32 * r.p * r.k, accent);
      r.trail((t) => path(mate, flower, t, 0.65), r.u, 0.2, c, r.k);
      r.gift(r.b, r.v);
      if (plus) r.shield(r.b, r.time, blue);
    }, 110);
  },
  // Thiên Lôi Hỏa Vũ
  48: (s) => {
    const { c, a, b, g, mate, p, u, v, k, time, d } = s;
    const hub = move(top(b), 0, 0.36);
    s.trail((t) => path(a, hub, t, 0.42), p + u, 0.24, c, k);
    d.bolt(mate, hub, 0.034, k * (1 - ease(time / 179)), ease(u * 2));
    each(3, (i) => {
      const age = time - i * 210,
        q = move(hub, (i - 1) * 0.52);
      d.dot(q, 0.32, c, (1 - ease((age + 400) / 400)) * p, F.flame);
      s.trail((t) => path(q, b, t, 0.14), age < 0 ? 0.69 * sat(1 + age / 431) + 0.31 * ease(1 + age / 98) : 1 + age / 254, 0.19 + i * 0.052, c, k, 0.69);
      s.hit(b, age, 0.71 + 0.21 * i);
    });
    d.fire(g, 0.85, 0.91 * arc(v));
  },
  // Đại Thụ Hộ Mệnh
  49: (s) => {
    const { d, dir, mate, party, time, spin, plus } = s;
    const p = plus ? 1 : s.p,
      u = plus ? 1 : s.u;
    const k = plus ? 1 - ease((time + 374) / 505) : s.k;
    const ring = move(floor(middle(party)), dir * 0.34);
    const base = move(ring, dir * 0.84, 0, -1.46);
    const crown = move(base, 0.057 * sin(spin), 1.09);
    const grow = ease(u * 1.5);
    for (const side of [-1, 1]) d.rock(move(base, side * (0.11 + 0.16 * u)), 0.32 * p, 0xc39063, side, 0.56, k);
    if (!plus) s.trail((t) => path(mate, base, t, 0.57), p + u, 0.11, mint, k);
    else
      s.row((r) => {
        each(Math.ceil(15 * d.env.quality), (j, x) => {
          const t = sat((r.time + 500 - 128 * h(j, 2)) / 372);
          const source = move(crown, 0.56 * cos(x), 0.18 * sin(x));
          const leaf = path(source, r.b, t, 0.21 + 0.17 * h(j, 4));
          const q = move(leaf, 0.12 * arc(t) * sin(spin * 2 + j), 0.17 * sin(x) * t);
          d.dot(q, 0.167, j % 2 ? mint : 0xcadd5a, arc(t), F.leaf, x + spin + t * 3, 0.72);
        });
        d.parts.blessing(r.g, 0.35, ease((r.time + 137) / 147), 0.65 * (1 - ease(r.time / 480)), mint);
        r.gift(r.b, r.time / 886);
        each(8, (i, x) => {
          const lift = sat((r.time - 46 * i) / 839);
          const bud = move(orbit(r.g, 0.36 - 0.13 * lift, x + lift, true), 0, 0.97 * lift);
          d.dot(bud, 0.143, mint, arc(lift), F.leaf, x + lift * 3);
        });
      }, 91);
    const trunk = (t: number) => move(path(base, crown, t), 0.079 * sin(t * tau));
    d.parts.ribbon(trunk, 0, grow, 0.236, 0x785031, k);
    d.parts.ribbon((t) => move(trunk(t), 0.049, 0, 0.014), 0, grow, 0.059, 0xeab278, k);
    each(5, (i, x) => {
      const bough = move(crown, (i - 2) * 0.27, 0.21 * cos((i - 2) * 1.3) + 0.047 * sin(spin * 1.6 + x), 0.09 * cos(x));
      const f = ease((u - 0.31) * 2.31);
      d.parts.ribbon((t) => path(trunk(0.52), bough, t, -0.095), 0, f, 0.084, 0x986034, k);
      const open = ease((u - 0.32) * 1.68 - i * 0.017);
      const end = path(trunk(0.52), bough, f, -0.095);
      d.dot(end, 0.113 * f, 0x7fbb3c, k, F.leaf, x + spin * 0.19);
      each(3, (_, a) => {
        const q = move(bough, 0.21 * cos(a), 0.09 * sin(a));
        d.parts.ribbon((t) => path(bough, q, t, -0.039), 0, open, 0.038, 0x80481e, k, true);
      });
      each(19, (j, a) => {
        const r = (0.15 + 0.21 * h(j, i)) * open;
        const q = move(bough, r * cos(a), 0.67 * r * sin(a), 0.062 * sin(j + spin));
        const color = j < 8 ? 0x235d40 : j < 15 ? 0x498834 : 0x9cce4f;
        const pos = move(q, 0, 0.13 * (j / 19 - 0.48));
        const angle = a + 0.19 * sin(spin * 2 + i + j);
        const size = (0.235 + 0.173 * h(i, j)) * open;
        d.dot(pos, size, color, k, F.leaf, angle, 0.76);
        d.dot(move(pos, 0, 0.014), 0.72 * size, j < 8 ? 0x378657 : j < 15 ? 0x77b442 : 0xc6ea68, k * 0.86, F.leaf, angle + 0.065, 0.43);
        d.stroke(orbit(pos, -0.271 * size, angle), orbit(pos, 0.32 * size, angle), 0.009, 0xeaf9a4, open * k * 0.55);
        if (j % 4 === 0) {
          const fall = sat((time - 370 * h(i, j)) / 946);
          d.dot(move(q, 0.17 * sin(fall * 8 + j), -0.85 * fall), 0.116, mint, arc(fall) * k, F.leaf, angle + fall * 4);
        }
      });
      s.bloom(move(bough, 0, -0.076), 0.089 * open, 0xffde88, 5, k);
    });
    each(3, (i, x) => {
      const end = orbit(ring, 0.88, x + 0.09, true);
      const branch = (t: number) => move(path(base, end, t, 0.08, i === 1 ? -0.74 : 0.12), 0.052 * sin(t * tau));
      const extend = plus ? 1 : ease((time + 562 - i * 101) / 562);
      d.parts.ribbon(branch, 0, extend, 0.073, 0xad8043, k * (1 - 0.76 * ease((time - 207) / 276)));
      d.ring(ring, 0.88, 0x7fce59, k * extend, true, 0.28, x, 0.075);
      if (!plus) d.scatter(end, (time - 101 * i) / 585, mint, F.leaf, 0.23, 0.31, 9);
    });
  },
  // Ngân Hà Thức Giấc
  50: (s) => {
    const { plus, c, accent, a, mate, party, targets, p, v, k, spin, d } = s;
    const hub = top(path(a, middle(targets), 0.5));
    d.parts.tear(hub, 2.24 * p, 0.61 + 0.24 * arc(s.u), k, -0.27);
    d.parts.well(hub, 0.95 * p, s.u, k);
    each(20, (i, x) => {
      const t = (s.ms * 0.00086 + h(i, 2)) % 1;
      d.dot(orbit(hub, 0.79 * (1 - t), x + spin * 0.35), 0.09, pearl, p * arc(t) * k, F.star, x + spin);
    });
    s.trail((t) => path(a, hub, t, 0.3), p, 0.21, c, k);
    s.trail((t) => path(mate, hub, t), p, 0.14, accent, k);
    s.row((r) => {
      r.trail((t) => path(hub, r.b, t, 0.31), r.u, 0.21, accent, r.k);
      if (plus) {
        d.parts.blessing(r.g, 0.47, r.u, r.k, 0xad97ff);
        r.gift(r.b, r.v);
        d.scatter(r.g, r.v, pearl, F.star, 0.24, 1.1, 36);
        r.gift(r.b, r.v, true);
      } else {
        d.ring(r.b, 0.72 - 0.48 * r.u, accent, r.k, false, 0.8, spin);
        r.hit(r.b, r.time, 1, accent);
      }
    });
    if (!plus) party.forEach((q) => s.gift(q, (v - 0.37) * 1.6, true));
  },
};
