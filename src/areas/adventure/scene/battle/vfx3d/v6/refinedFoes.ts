// Second pass of the cast drawings (see refined.ts): the monsters', 055 to 086.
import { floor, top, type Score } from './cue';
import { F, PI, arc, blue, each, ease, gold, h, mint, move, orbit, path, pearl, plum, sat, sin } from './paint';
import { climb, crown, hover, rays, tau } from './refinedKit';
import { fold } from './surfaces';

export const refinedFoes: Record<number, Score> = {
  // Đá Lót Đường: slabs flip up one after another in a line that runs into the prey.
  55: (s) => {
    const { d, a, g, dir, p, u, k, time } = s;
    const from = move(floor(a), dir * 0.3);
    const front = 0.12 * p + 0.88 * u;
    each(9, (i) => {
      const t = (i + 1) / 9;
      const pop = sat((front - t) * 5 + 0.5);
      if (pop <= 0) return;
      const q = path(from, g, t);
      const fall = 1 - ease((time - 60 * (9 - i)) / 380);
      d.rock(move(q, 0, 0.16 * arc(pop) + 0.06 * pop, i % 2 ? 0.05 : -0.05), 0.15, i % 2 ? 0xa98660 : 0x7c634b, 0.5 - pop * 0.5 + i, 0.4 + 0.75 * arc(pop), k * fall);
      d.scatter(q, sat((front - t) * 2.4), 0xb99a78, F.smoke, 0.2, 0.15, 4);
    });
    crown(d, g, 0.4, 0.5, 0x9c7b57, (time + 50) / 190, 1 - ease((time - 260) / 320), 7);
    s.hit(g);
  },
  // Khoảng Trống Nhỏ: a hole in the air opens on the prey, turns, and swallows the light round it.
  59: (s) => {
    const { d, a, b, p, u, k, c, time, spin } = s;
    s.trail((t) => path(a, b, t, 0.2), u * 1.2, 0.1, c, k * (1 - u), 0.5);
    const open = ease(u * 1.3) * (1 - ease((time - 180) / 260));
    d.parts.well(b, 0.66 * open + 0.001, open, k);
    each(22, (i, x) => {
      const f = (h(i, 3) + s.ms * 0.0018) % 1;
      const q = orbit(b, 0.85 * (1 - f) + 0.08, x + f * 3.6 + spin);
      d.dot(q, 0.13 * (1 - 0.6 * f), i % 3 ? c : pearl, arc(f) * open, F.shard, x + f * 5, 1.7);
    });
    d.ring(b, 0.52 * p * open, plum, k, false, 0.8, -spin * 3, 0.06);
    s.hit(b, time, 0.95);
  },
  // Rễ Chia Ngọt: a root runs along the ground to the friend, buds open on it, and the sap climbs them.
  62: (s) => {
    const { d, a, g, b, u, v, k, time } = s;
    const line = (t: number) => move(path(floor(a), g, t, 0.05), 0, 0, 0.09 * sin(t * 11));
    d.vine(line, u, k, 0.07);
    each(5, (i) => {
      const t = 0.15 + 0.17 * i,
        open = ease((u - t) * 5) * k;
      const side = i % 2 ? 1 : -1;
      fold(d.parts, move(line(t), 0.06 * side, 0.13 * open), 0.32 * open, 0.15, 0.4, side * 0.7, open);
      d.gleam(line(sat(u * 1.1 - i * 0.12)), 0.16, mint, arc(u));
    });
    d.vine((t) => move(orbit(g, 0.46 - 0.1 * t, t * tau + 1, true), 0, 0.85 * t), ease((time + 120) / 260), k, 0.05);
    s.bloom(move(b, 0, 0.42), 0.2 * ease(time / 200), 0xffa8c4, 6, k);
    d.parts.blessing(g, 0.45, ease(time / 180), k, mint);
    s.gift(b, v);
  },
  // Cột Thu Lôi: a rod drives into the ground, a cloud answers, and the strikes run down it into the caster.
  63: (s) => {
    const { d, b, g, dir, p, u, v, k, time, spin } = s;
    const foot = move(g, dir * 0.5),
      head = move(foot, 0, 1.16 * ease(p * 1.2));
    d.parts.cloud(move(top(b), dir * 0.26, 0.42, -0.1), 1.5, 0.55, 0.85 * k, arc((time + 90) / 260), p);
    d.parts.steel(path(foot, head, 0.5), 0.06, 0.58 * p, 0, k, [1, 0.72, 0.32]);
    each(3, (i) => d.ring(move(foot, 0, (0.4 + 0.27 * i) * p), 0.12 - 0.02 * i, gold, k * p, true, 1, 0, 0.05));
    const down = move(head, 0, 0.62);
    if (u > 0.25) d.bolt(down, head, 0.055, k * (0.5 + 0.5 * sin(spin * 9)), sat(u * 2 - 0.5));
    d.gleam(head, 0.36, gold, k * u);
    if (time > -80) each(3, (i) => d.bolt(move(foot, 0, 0.3 + 0.3 * i), move(b, 0, 0.24 - 0.2 * i), 0.036, k, sat((time + 80) / 90 - i * 0.2)));
    s.shock(g, time, 1.1, gold);
    climb(d, g, 0.46, 1.1, [gold, pearl], ease(time / 120) * k, F.ember, 22);
    d.parts.plus(g, v, 'speed');
  },
  // Địa Tầng Mỏng: cracks race out to the prey, thin layers of rock tip up round it and close.
  64: (s) => {
    const { d, a, g, u, k, time } = s;
    const way = (t: number) => move(path(floor(a), g, t), 0, 0, 0.06 * sin(t * 26));
    d.parts.ribbon(way, 0, u, 0.07, 0x3b2a20, 0.9 * k);
    d.parts.ribbon((t) => move(way(t), 0, 0.012), 0, u, 0.026, 0xffa45c, 0.9 * k, true);
    d.scatter(way(u), (s.ms * 0.004) % 1, 0xa9845f, F.shard, 0.2, 0.3, 5);
    const up = (time + 110) / 170;
    each(3, (i) => crown(d, g, 0.6 - 0.14 * i, 0.26 + 0.16 * i, [0xb58d62, 0x94704f, 0x6f5540][i]!, up - 0.22 * i, 1 - ease((time - 320) / 300), 7, i * 0.45));
    s.hit(g, time, 1.05);
  },
  // Kính Hứng Ban Mai: a lens gathers the morning above the friend and drops it as one clear shaft.
  66: (s) => {
    const { d, a, b, g, p, u, v, k, spin, time } = s;
    const q = move(b, 0, 0.66 + hover(d));
    s.trail((t) => path(a, q, t, 0.25), p * 1.1, 0.08, gold, (1 - u) * k, 0.5);
    d.parts.sun(q, 0.36 * p, 0.6 * k);
    d.parts.bubble(q, 0.24 * p, 1.25, k);
    d.parts.ribbon((t) => orbit(q, 0.31 * p, t * tau), 0, 1, 0.055, 0xd9a441, k, false, 'METAL');
    each(6, (_, x) => d.gleam(orbit(q, 0.31 * p, x + spin * 0.6), 0.13, gold, k * p));
    each(4, (i) => d.parts.ribbon((t) => move(path(move(q, (i - 1.5) * 0.09), move(g, (i - 1.5) * 0.2), t)), 0, ease(u * 1.4), 0.13, i % 2 ? 0xffe9a6 : 0xffd060, 0.55 * k, true, 'LIGHT'));
    d.parts.blessing(g, 0.48, ease((time + 80) / 200), k, gold);
    climb(d, g, 0.42, 1, [gold, pearl], ease(time / 160) * k, F.star, 16);
    s.gift(b, v);
  },
  // Vòng Khuyết Năng Lượng: a broken ring is thrown, spins round the prey and bites shut.
  68: (s) => {
    const { d, c, a, b, p, u, k, time, spin } = s;
    const q = path(a, b, u, 0.16),
      shut = ease((time + 70) / 110);
    const r = (0.26 + 0.34 * u) * p * (1 - 0.42 * shut);
    const live = k * (1 - ease((time - 160) / 260));
    s.trail((t) => path(a, b, t, 0.16), u, 0.1, c, k * (1 - shut), 0.45);
    d.ring(q, r, c, live, false, 0.72 + 0.27 * shut, spin * 4, 0.12);
    d.ring(q, r * 0.8, pearl, live * 0.8, false, 0.5, -spin * 5, 0.035);
    each(5, (_, x) => d.dot(orbit(q, r * 1.12, x + spin * 4), 0.16, plum, live, F.shard, x + spin * 4, 1.8));
    if (time >= 0) rays(d, b, time / 340, 0.7, c);
    s.hit(b, time, 0.9);
  },
  // Vườn Chuông Trái Mùa: bell flowers come up at every friend's side and ring rings of green light.
  71: (s) => {
    const { d, spin } = s;
    s.row((r) => {
      for (const side of [-1, 1]) {
        const foot = move(r.g, side * 0.42),
          head = move(foot, side * 0.05 + 0.03 * sin(spin * 3), 0.74 * ease(r.u * 1.2));
        d.vine((t) => move(path(foot, head, t), side * 0.1 * arc(t)), ease(r.u * 1.2), r.k, 0.05);
        const open = ease(r.u * 2 - 0.8);
        s.bell(move(head, -side * 0.05, -0.1), 0.17 * open, 0.3 * sin(spin * 6 + side), 0x9fe0c0, r.k);
        d.gleam(move(head, -side * 0.05, -0.2), 0.2, mint, r.k * open);
      }
      each(3, (i) => {
        const t = r.time / 520 - 0.22 * i;
        d.ring(move(r.b, 0, 0.1), 0.2 + 0.55 * sat(t), mint, t > 0 ? 1 - ease(t) : 0, false, 1, 0, 0.045);
      });
      d.parts.blessing(r.g, 0.42, ease((r.time + 50) / 200), r.k, 0x8ff0b8);
      r.gift(r.b, r.v);
    }, 110);
  },
  // Bàn Cân Sét: the scales hang over the prey; each pan drops in turn and its bolt goes with it.
  72: (s) => {
    const { d, b, p, k, time, spin } = s;
    const hub = move(b, 0, 0.86);
    const tip = 0.3 * sin(time > -98 ? Math.min(2, (time + 98) / 210) * PI : 0);
    d.parts.cloud(move(hub, 0, 0.28, -0.1), 1.6, 0.55, 0.85 * k, arc((time + 92) / 453), p);
    const beam = (t: number) => move(hub, (t - 0.5) * 1.1 * p, (t - 0.5) * tip * 2);
    d.parts.ribbon(beam, 0, 1, 0.075, 0xffd257, k, false, 'METAL');
    d.gleam(hub, 0.3 * p, gold, k);
    each(2, (i) => {
      const end = beam(i),
        pan = move(end, 0, -0.26);
      for (const x of [-1, 1]) d.stroke(end, move(pan, x * 0.14), 0.02, 0xe9c46b, k * p);
      d.parts.ribbon((t) => move(pan, 0.17 * (2 * t - 1), -0.09 * arc(t)), 0, 1, 0.07, 0xffc23f, k * p, false, 'METAL');
      d.dot(pan, 0.3 * p, gold, k * (0.6 + 0.4 * sin(spin * 7 + i * 3)), F.soft, 0, 1, true);
      const age = time - 210 * i;
      d.bolt(pan, b, 0.07, 1 - ease(age / 190), ease(1 + age / 98));
      s.hit(b, age, 1 + 0.25 * i);
    });
  },
  // Hoa Nở Dưới Đất: the soil swells under the prey and a dark flower opens round its feet, breathing spores.
  83: (s) => {
    const { d, a, g, p, u, v, k, time } = s;
    s.trail((t) => path(floor(a), g, t, 0.03), u * 1.3, 0.1, 0x6fae4a, k * (1 - u), 0.4);
    crown(d, g, 0.42, 0.16, 0x7a5a3d, p, 1 - ease(time / 260), 9);
    const open = ease((time + 130) / 210);
    s.bloom(move(g, 0, 0.06), 0.62 * open, 0xa84f9d, 9, k);
    each(7, (_, x) => {
      const tip = orbit(move(g, 0, 0.5 * open), 0.55, x, true);
      d.vine((t) => path(orbit(g, 0.14, x, true), tip, t, 0.3), open, k, 0.045);
      d.gleam(tip, 0.16, 0xc7f06a, k * open);
    });
    s.hit(g);
    climb(d, g, 0.5, 0.9, [0xb7e35c, plum], ease(time / 140) * k, F.smoke, 14, 0.2);
    d.scatter(g, v, 0xb7e35c, F.ember, 0.65, 0.5, 16);
  },
  // Gai Mọc Trong Khiên: the prey's own shield shows for a moment, thorns burst through it from inside and it falls apart.
  84: (s) => {
    const { d, a, b, u, k, time } = s;
    s.trail((t) => path(a, b, t, 0.24), u * 1.5, 0.09, 0x7fc65a, k * (1 - ease(u * 3 - 2)), 0.45);
    d.parts.ward(b, 0.54, ease(u * 1.6 - 0.4), 0.8 * (1 - ease(time / 90)), blue);
    const out = ease((time + 90) / 150);
    each(9, (i, x) => {
      const angle = x + 0.3,
        far = 0.3 + 0.42 * out * (0.8 + 0.4 * h(i, 3));
      d.vine((t) => orbit(b, 0.06 + far * t, angle + 0.5 * t), out, 1 - ease((time - 260) / 300), 0.075);
      d.dot(orbit(b, 0.06 + far, angle + 0.5), 0.2, 0x5b2f63, out * (1 - ease((time - 260) / 300)), F.shard, angle + 0.5 - 1.57, 2.1);
    });
    d.scatter(b, time / 520, blue, F.shard, 0.85, 0.5, 20);
    s.hit(b, time, 0.9);
  },
  // Rừng Nấm Tắt Màu: pale mushrooms push up by the prey and puff a cloud of spores over it.
  85: (s) => {
    const { d, dir, p, spin } = s;
    s.row((r) => {
      each(3, (i) => {
        const grow = ease(p * 1.7 - 0.2 * i) * [0.8, 1.25, 0.7][i]!;
        const foot = move(r.g, -dir * (0.62 - 0.27 * i), 0, [0.05, 0.3, 0.2][i]);
        const cap = move(foot, 0, (0.34 + 0.1 * (i % 2)) * grow * (1 - 0.25 * arc((r.time + 60) / 160)));
        d.stroke(foot, cap, 0.1 * grow, 0xe9dcc0, r.k);
        d.dot(move(cap, 0, 0.015), 0.5 * grow, 0x5d4a78, r.k, F.disc, 0, 0.5);
        d.dot(move(cap, 0, 0.045 * grow), 0.46 * grow, 0x9c82bd, r.k, F.disc, 0, 0.44);
        d.dot(move(cap, -0.05 * grow, 0.075 * grow), 0.28 * grow, 0xc4afdc, 0.8 * r.k, F.disc, 0, 0.36);
        each(3, (j) => d.dot(move(cap, (j - 1) * 0.13 * grow, (0.05 + 0.05 * (j % 2)) * grow), 0.055 * grow, 0xf4ecff, r.k, F.disc));
      });
      each(20, (i, x) => {
        const f = sat((r.time + 80) / 640 - 0.25 * h(i, 2));
        const q = move(orbit(r.g, 0.6 * (1 - 0.5 * f), x + spin, true), 0, 0.95 * f);
        d.dot(q, 0.26 * (0.6 + 0.6 * f), i % 3 ? 0x9bcf6a : 0xb9a0d6, 0.75 * arc(f), F.smoke, x + f * 2);
      });
      r.hit(r.g, r.time, 0.85);
    }, 0);
  },
  // Kén Rỗng: threads wind the friend into a cocoon of light, it splits, and what was wrong falls off with it.
  86: (s) => {
    const { d, a, b, g, p, u, v, k, time, spin } = s;
    s.trail((t) => path(a, b, t, 0.3), p * 1.1, 0.07, 0xf2e6cf, k * (1 - u), 0.6);
    const split = ease(time / 300);
    each(9, (i) => {
      const y = -0.42 + 0.11 * i;
      const wide = 0.42 * Math.sqrt(Math.max(0.05, 1 - (y / 0.56) ** 2));
      const show = sat(u * 1.5 - 0.06 * i);
      const side = i % 2 ? 1 : -1;
      d.parts.ribbon((t) => move(orbit(move(b, side * 0.34 * split, y - 0.2 * split), wide, side * (t * tau + spin * 2 + i), true), 0, 0.07 * sin(t * tau + i)), 0, show, 0.07, i % 3 ? 0xf6ecd8 : 0xd9c4ea, k * (1 - split), false, 'SUPPORT');
    });
    d.dot(b, 0.95 * u, 0xfff0cf, 0.4 * (1 - split), F.soft, 0, 1.2, true);
    d.scatter(b, time / 640, 0x7a4f86, F.shard, 0.7, 0.35, 16);
    d.parts.blessing(g, 0.46, split, k, mint);
    s.gift(b, v);
  },
};
