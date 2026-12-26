// Second pass of the cast drawings (see refined.ts): the monsters', 093 to 121.
import { floor, middle, type Score } from './cue';
import { F, PI, arc, blue, each, ease, gold, h, move, orbit, path, pearl, plum, sat, sin } from './paint';
import { chain, climb, crown, hover, rays, tau } from './refinedKit';

export const refinedFoesLate: Record<number, Score> = {
  // Nấm Mồ Của Đá: boulders slam up round the caster in two rings and a hard dome seals them.
  93: (s) => {
    const { d, b, g, p, u, v, k, time } = s;
    const hold = 1 - ease((time - 420) / 320);
    d.ring(g, 0.66 * p, 0xc9a06c, k, true, 1, 0, 0.05);
    crown(d, g, 0.58, 0.42, 0x9a7d5c, u * 1.1, hold, 9);
    crown(d, move(g, 0, 0, 0.04), 0.4, 0.26, 0x7c6650, u * 1.1 - 0.3, hold, 7, 0.4);
    s.shock(g, time, 1.15, 0xe0b277);
    d.scatter(g, time / 520, 0xbfa483, F.smoke, 0.85, 0.25, 18);
    s.shield(b, time + 130, 0xf0c98a, 0.58);
    d.parts.plus(g, v, 'guard');
  },
  // Bậc Đá Lùi: a low wall climbs in steps before every friend and the light of it folds back over them.
  94: (s) => {
    const { d, dir } = s;
    s.row((r) => {
      const hold = 1 - ease((r.time - 380) / 320);
      each(3, (j) => {
        const up = ease(r.u * 1.8 - 0.32 * j);
        if (up < 0.02) return;
        each(4, (i) => {
          const q = move(r.g, dir * (0.62 - 0.15 * j), (0.08 + 0.2 * j) * up, (i - 1.5) * 0.2);
          d.rock(q, 0.13, (i + j) % 2 ? 0xa98660 : 0x806750, i + j * 2, 0.75 + 0.2 * j, hold * up);
        });
        d.scatter(move(r.g, dir * (0.62 - 0.15 * j)), sat(r.u * 1.8 - 0.32 * j), 0xbfa483, F.smoke, 0.22, 0.12, 4);
      });
      r.shield(r.b, r.time + 130, 0xf0c98a, 0.5);
      r.shock(r.g, r.time, 0.7, 0xe0b277);
    }, 110);
  },
  // Đinh Rỉ Nở Hoa: a volley of long nails drives in, and rust opens like petals where they stand.
  95: (s) => {
    const { d, a, b, dir, p, u, k, time } = s;
    each(3, (i) => {
      const y = (i - 1) * 0.17;
      const way = (t: number) => path(move(a, dir * 0.3, y * 1.8), move(b, -dir * 0.06, y), t, 0.05 * (1 - i));
      const t = sat(u * 1.12 - 0.06 * i),
        q = way(t);
      const hold = 1 - ease((time - 420) / 260);
      d.parts.steel(move(q, -dir * 0.16), 0.05, 0.27 * p, dir * 1.57, hold, [0.86, 0.52, 0.36]);
      d.gleam(q, 0.2, 0xffb27a, p * (1 - ease(time / 90)));
      s.trail(way, t, 0.06, 0xffa070, (1 - ease(time / 60)) * u, 0.35);
      const bloom = ease((time - 60 * i) / 200) * hold;
      each(7, (j, x) => d.dot(orbit(move(b, 0, y), 0.13 * bloom, x), 0.24 * bloom, j % 2 ? 0xc1592b : 0xe58a45, bloom, F.petal, x - 1.57, 1.5));
    });
    if (time >= 0) rays(d, b, time / 300, 0.6, 0xff9a5c, 7);
    s.hit(b, time, 0.75);
    d.scatter(b, time / 620, 0xb5522a, F.shard, 0.6, 0.5, k > 0 ? 16 : 0);
  },
  // Xích Giữ Lời Thề: a chain runs from one to the other, is pulled tight, and both ends light up.
  98: (s) => {
    const { d, a, b, g, u, v, k, time, dir } = s;
    const near = a.distanceTo(b) < 0.1 ? move(a, -dir * 0.5) : a;
    chain(d, near, b, ease(u * 1.15), 0.26 * (1 - ease((time + 80) / 120)), 0xaebcd2, k * (1 - ease((time - 420) / 300)));
    for (const q of [near, b]) d.ring(move(q, 0, -0.1), 0.4, 0xd7e2f3, k * u, true, 1, 0, 0.07);
    d.gleam(path(near, b, 0.5), 0.5, gold, arc((time + 20) / 260));
    s.shock(g, time, 0.95, 0xd7e2f3);
    s.shield(b, time + 100, 0xaecbff, 0.55);
    d.parts.plus(g, v, 'guard');
  },
  // Hào Quang Sứt Mép: a chipped halo comes down over the friend, the missing piece snaps in, and it opens into a dome.
  101: (s) => {
    const { d, b, g, p, u, v, k, time, spin } = s;
    const q = move(b, 0, 0.5 + 0.4 * (1 - ease(p)) + hover(d));
    const live = k * (1 - ease((time - 300) / 320));
    d.ring(q, 0.4 * p, 0xffd35e, live, true, 0.8, spin * 1.4, 0.11);
    d.ring(q, 0.4 * p, pearl, live * 0.8, true, 0.8, spin * 1.4, 0.035);
    const gap = orbit(q, 0.4 * p, spin * 1.4 + 0.9 * tau, true);
    const piece = path(move(gap, 0.3, 0.45), gap, ease((time + 180) / 180));
    d.dot(piece, 0.2, 0xffc23f, live * sat(u * 2), F.shard, spin * 2, 1.5);
    d.gleam(gap, 0.42, pearl, arc((time + 30) / 220));
    each(14, (i, x) => {
      const f = (h(i, 4) + s.ms * 0.0012) % 1;
      d.dot(move(orbit(q, 0.4, x, true), 0, -0.85 * f), 0.09, i % 3 ? gold : pearl, arc(f) * live * u, F.ember);
    });
    s.shield(b, time + 60, gold, 0.53);
    s.shock(g, time, 0.85, gold);
    d.scatter(b, v, gold, F.star, 0.55, 0.4, 10);
  },
  // Chỗ Trống Giữa Hai Nhịp: two waves of the same beat pass the friend, and between them it goes half unseen.
  109: (s) => {
    const { d, b, g, c, p, u, v, k, time, spin } = s;
    each(4, (i) => {
      const f = (s.ms * 0.0016 + i / 4) % 1;
      d.ring(b, 0.22 + 0.55 * f, i % 2 ? c : blue, arc(f) * p * k, false, 0.86, spin * (i % 2 ? 2 : -2), 0.055);
    });
    for (const side of [-1, 1]) {
      const q = move(b, side * 0.34 * u);
      d.parts.shadow(q, 0.62 * u, 0.9 * u, 0.5 * k);
      d.parts.ribbon((t) => move(q, side * 0.12 * arc(t), (t - 0.5) * 0.95), 0, u, 0.08, c, k, true);
    }
    s.shock(g, time, 0.9, c);
    s.shield(b, time + 90, 0xa99bff, 0.5);
    climb(d, g, 0.46, 1, [c, blue], ease(time / 140) * k, F.shard, 16, 0.1);
    d.parts.plus(g, v, 'speed');
  },
  // Đáy Bình Không Đầy: the jar tips over by the prey and drinks a long stream of its power.
  110: (s) => {
    const { d, a, b, dir, p, u, k, c, time, spin } = s;
    const q = move(path(a, b, 0.42), 0, 0.12 + hover(d));
    const live = k * p;
    const side = (sgn: number) => (t: number) => move(q, sgn * (0.12 + 0.2 * Math.sin(Math.min(1, t * 1.15) * PI) ** 0.7) * p, 0.42 - 0.78 * t);
    d.parts.shadow(move(q, 0, -0.04), 0.72 * p, 0.74 * p, live);
    for (const sgn of [-1, 1]) d.parts.ribbon(side(sgn), 0, 1, 0.07, 0x9d8cff, live, false, 'METAL');
    d.ring(move(q, 0, 0.42), 0.16 * p, 0xd8ceff, live, true, 1, 0, 0.055);
    d.parts.well(move(q, 0, -0.02), 0.3 * p, 0.4 + 0.6 * u, live);
    const mouth = move(q, 0, 0.42);
    each(3, (i) => {
      const flow = (t: number) => move(path(b, mouth, t, 0.34 + 0.1 * i), 0, 0.05 * sin(t * 16 - spin * 6 + i * 2));
      d.parts.ribbon(flow, sat(u * 1.5 - 0.9), sat(u * 1.5), 0.075 - 0.015 * i, i ? c : blue, k * (1 - ease((time - 220) / 260)), true);
    });
    each(14, (i) => {
      const f = (h(i, 3) + s.ms * 0.0019) % 1;
      d.dot(path(b, mouth, f, 0.38), 0.11, i % 2 ? blue : pearl, arc(f) * u * k, F.drop, f * 4);
    });
    if (time >= 0) rays(d, b, time / 320, 0.6, c, 7);
    s.hit(b, time, 0.85);
    d.gleam(move(b, dir * 0.02), 0.4, c, arc((time + 60) / 220));
  },
  // Rạn Muối Trổ Gai: white coral breaks out in branches round the prey, green at the tips, and shuts on it.
  111: (s) => {
    const { d, a, b, g, u, k, time } = s;
    const line = (t: number) => path(floor(a), g, t, 0.02);
    each(7, (i) => {
      const t = (i + 1) / 8,
        up = ease((u - t) * 5 + 0.3) * (1 - ease(time / 320));
      d.vine((f) => move(line(t), 0.1 * sin(i * 3) * f, 0.24 * f * up), up, k * up, 0.05);
      d.dot(move(line(t), 0.1 * sin(i * 3), 0.24 * up), 0.12, 0xeafff2, up, F.shard, i, 1.6);
    });
    const grow = ease((time + 140) / 200),
      hold = k * (1 - ease((time - 380) / 300));
    each(9, (i, x) => {
      const foot = orbit(g, 0.52, x, true),
        tip = move(orbit(g, 0.3, x, true), 0, 0.5 + 0.3 * h(i, 4));
      d.parts.ribbon((t) => path(foot, tip, t, 0, 0.05), 0, grow, 0.1, 0xf2f7ee, hold, true, 'EARTH');
      each(2, (j) => d.parts.ribbon((t) => path(path(foot, tip, 0.45 + 0.2 * j), move(path(foot, tip, 0.5 + 0.2 * j), 0.17 * (j ? 1 : -1), 0.2), t), 0, ease(grow * 2 - 1), 0.055, 0xcff0dc, hold, true, 'EARTH'));
      d.gleam(path(foot, tip, grow), 0.15, 0x8df08a, hold);
    });
    s.hit(b, time, 0.85);
  },
  // Dây Leo Cắm Vào Hư Vô: vines come out of a tear beside the prey, wrap it, and pump what they take back to the caster.
  115: (s) => {
    const { d, a, b, g, dir, p, u, v, k, c, time, spin } = s;
    const gate = move(b, -dir * 0.72, 0.18);
    d.parts.tear(gate, 0.95 * p, p, k, dir * 0.9);
    each(3, (i) => {
      const y = (i - 1) * 0.24;
      const wrap = (t: number) => (t < 0.45 ? path(gate, move(b, -dir * 0.34, y), t / 0.45, 0.12 * (i - 1)) : move(orbit(move(b, 0, y), 0.34, (dir > 0 ? PI : 0) + (t - 0.45) * 9, true), 0, 0.08 * t));
      d.vine(wrap, sat(u * 1.15), k * (1 - ease((time - 420) / 300)), 0.075);
      d.gleam(wrap(sat(u * 1.15)), 0.18, plum, u * k);
    });
    s.hit(b, time, 0.9);
    const back = (t: number) => path(b, a, t, 0.4);
    if (time > 60) s.trail(back, (time - 60) / 420, 0.1, c, k, 0.5);
    s.gift(a, (v - 0.45) * 1.8);
    d.scatter(g, time / 560, plum, F.shard, 0.6, 0.35, 12);
    d.ring(gate, 0.4 * p, c, 0.5 * k, false, 0.7, spin * 2, 0.04);
  },
  // Nhà Nguyện Của Bóng Rỗng: hollow candles stand up among the pack and their violet warmth runs to each of them.
  121: (s) => {
    const { d, party, p, u, k, spin } = s;
    const mid = floor(middle(party));
    s.row((r) => {
      each(3, (i) => {
        const foot = move(r.g, (i - 1) * 0.42, 0, i === 1 ? -0.34 : 0.1);
        const tall = (0.34 + 0.12 * (i % 2)) * ease(r.p * 1.4 - 0.15 * i);
        d.parts.ribbon((t) => move(foot, 0, tall * t), 0, 1, 0.13, 0x4a3560, r.k, false, 'DARK');
        d.parts.ribbon((t) => move(foot, -0.02, tall * t), 0, 1, 0.045, 0xb79be0, r.k, false, 'EARTH');
        const wick = move(foot, 0, tall + 0.09);
        d.dot(wick, 0.2 * r.u * (1 + 0.12 * sin(spin * 9 + i)), 0xc58bff, r.k, F.flame, 0, 1.6);
        d.gleam(wick, 0.3 * r.u, 0xd9a6ff, r.k);
      });
      d.parts.blessing(r.g, 0.44, ease((r.time + 60) / 220), r.k, 0xc79bff);
      climb(d, r.g, 0.4, 0.95, [0xd9a6ff, 0xffd9a0], ease(r.time / 160) * r.k, F.ember, 10);
      r.gift(r.b, r.v);
    }, 110);
    d.parts.shadow(mid, 2.1 * p, 1.1 * p, 0.35 * k * u, true);
  },
};
