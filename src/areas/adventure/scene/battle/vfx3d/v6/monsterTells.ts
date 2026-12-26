// V6 choreography. p = preparation, u = flight, v = aftermath, time = ms relative to the first contact.
import { fold } from './surfaces';
import { floor, top, middle, type Score } from './cue';
import { F, sin, cos, ease, arc, move, path, orbit, each, pearl, gold, mint, blue, plum } from './paint';

export const monsterTells: Record<number, Score> = {
  // Đập Nước Ba Cửa
  69: (s) => {
    const { plus, tell, party, p, u, k, d } = s;
    const hub = top(middle(party)),
      open = plus ? 0 : 3;
    each(3, (i) => {
      const q = move(hub, (i - 1) * 0.67);
      for (const side of [-1, 1]) d.rock(move(q, side * 0.28, -0.38), 0.112, 0x837876, 0, 3.5 * (tell ? p : 1), k);
      d.rock(q, 0.36, 0x796357, 0, 0.36, k);
      d.dot(move(q, 0, -0.38), 0.63, blue, 0.64 * k, F.disc, 0, 1.69);
      d.stroke(move(q, -0.24, -0.1), move(q, 0.24, -0.1), 0.084, gold, (tell ? u : 1) * k);
    });
    if (!tell)
      s.row((r) => {
        const q = path(floor(hub), r.g, r.u);
        d.parts.sheet(floor(hub), 0.85, r.p, k * 0.69);
        d.parts.crest(q, r.dir * 1.29, (0.28 + 0.133 * open) * r.p, r.u, 0.77 * (1 - ease(r.time / 287)));
        r.hit(r.g, r.time, 0.61 + open * 0.2);
      });
  },
  // Lò Sao Rạn Vỏ
  70: (s) => {
    const { plus, tell, a, dir, p, u, v, k, spin, d } = s;
    const q = move(a, dir * 0.6, 0.32);
    d.gleam(q, 0.91 * p, 0xff4426, k);
    each(5, (_, x) => {
      const z = orbit(q, 0.3 + (tell ? 0.46 * (1 - u) : 0.5 * u), x + spin * 0.35);
      d.rock(move(z, 0, plus ? -v * 0.67 : 0), 0.18, 0x673435, x, 1, k);
    });
    if (!tell && !plus)
      s.row((r) => {
        r.trail((t) => path(q, r.g, t, 0.34), r.u, 0.21, gold, r.k);
        d.fire(r.g, 0.69, r.u * r.k);
        r.hit();
      });
  },
  // Vườn Chuông Trái Mùa
  71: (s) => {
    const { d, plus, tell, party, p, u, k, dir, spin } = s;
    const hub = move(floor(middle(party)), dir * 0.74, 0, -0.634);
    each(3, (i) => {
      const foot = move(hub, (i - 1) * 0.549);
      const lift = tell ? p : k;
      const tip = move(foot, 0.113 * sin(spin + i), lift * (0.732 + 0.17 * i));
      const stem = (t: number) => move(path(foot, tip, t), 0.113 * sin(t * 5.8) * arc(t));
      d.vine(stem, lift, k, 0.034);
      for (const side of [-1, 1]) fold(d.parts, move(stem(0.27), side * 0.118), 0.425 * p, 0.161, 0.21, side * 0.53, k);
      if (plus) return;
      const open = tell ? ease(u * 1.51 - 0.24 * i) : 1;
      each(7, (_, x) => {
        const q = move(tip, 0.136 * open * cos(x), -0.13 - 0.04 * sin(x), 0.08 * open * sin(x));
        fold(d.parts, q, 0.396 * p, 0.179, 0.21, 1.57 + 0.61 * open * cos(x), k, 0.26);
        const lip = move(q, 0.11 * open * cos(x), -0.142);
        d.dot(lip, 0.078, 0xffdb8c, k * open, F.petal, x + 0.63);
      });
      d.dot(move(tip, 0, -0.327 * open), 0.133, gold, k * open, F.petal, spin);
      if (!tell) d.scatter(tip, s.v, mint, F.ember, 0.34, 0.297, 14);
    });
    if (!tell && !plus)
      s.row((r) => {
        r.trail((t) => path(move(hub, 0, 0.68), r.b, t, 0.181), r.u + r.v * 2, 0.08, mint, r.k);
        r.gift(r.b, r.v);
      }, 110);
  },
  // Bàn Cân Sét
  72: (s) => {
    const { plus, tell, c, b, p, k, time, spin, d } = s;
    const hub = top(b);
    d.parts.cloud(move(hub, 0, 0.24), 1.91, 0.8, k * 0.8, tell ? 0 : arc((time + 92) / 453), p);
    d.stroke(move(hub, -0.54), move(hub, 0.54), 0.062, c, k);
    d.dot(hub, 0.32 * p, gold, k, F.shard, spin);
    each(2, (i) => d.gleam(move(hub, 0.36 * (i ? 1 : -1)), 0.24, pearl, k));
    if (!tell && !plus)
      each(2, (i) => {
        const age = time - 210 * i;
        d.bolt(move(hub, i ? 0.32 : -0.32), b, 0.053, 1 - ease(age / 180), ease(1 + age / 98));
        s.hit(b, age, 0.92 + 0.23 * i);
      });
  },
  // Nhật Thực Lệch Pha
  73: (s) => {
    const { plus, tell, c, d } = s;
    s.row((r) => {
      d.ring(r.b, 0.52 * r.p, pearl, r.k);
      d.parts.sun(r.b, 0.416, r.k * r.p * 0.67);
      d.parts.shadow(move(r.b, -r.dir * 0.52 * (1 - r.u), 0.37 * (1 - r.u)), 0.81 * r.p, 0.78 * r.p, (tell ? 0.49 : 0.81) * r.k * (1 - ease(r.time / 204)));
      each(plus ? 1 : 3, (_, x) => d.ring(orbit(r.b, 0.43 * (1 - r.v), x), 0.18, c, r.u * r.k, false, 0.52, x, 0.093));
      if (!tell) r.hit(r.b, r.time, plus ? 0.83 : 1.19);
    });
  },
  // Khe Nứt Ghép Đôi
  74: (s) => {
    const { plus, tell, c, b, targets, p, u, v, k, spin, d } = s;
    const other = targets[1] ?? b,
      hub = path(b, other, 0.5);
    for (const q of targets) {
      d.ring(q, 0.4 * p, c, k, false, 0.62 + (plus ? 0.38 * u : 0), spin, 0.083);
      d.trace((t) => path(q, hub, t, 0.31), 0.058, c, k, 0, u * (1 - v));
      if (!tell && !plus) s.hit(q);
    }
    d.gleam(hub, 0.31, plus ? mint : plum, arc(u));
  },
};
