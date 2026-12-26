// Second pass of the cast drawings that read as flat cut-outs or never reached whom they were for (decision 111): the skills a player
// carries. `cast` only; the other modes keep the first drawings. p = preparation, u = flight, v = aftermath, time = ms from contact.
import { armour } from './armory';
import { floor, middle, top, type Score } from './cue';
import { F, arc, blue, cos, each, ease, gold, h, mint, move, orbit, path, pearl, plum, sat, sin } from './paint';
import { climb, gather, hover, rays, slash, tau } from './refinedKit';
import { fold } from './surfaces';

export const refined: Record<number, Score> = {
  // Quá Tải: three hoops of power climb the body, turning against each other, then snap tight.
  6: (s) => {
    const { d, b, g, p, k, u, v, spin, time } = s;
    const tones = [0xff8337, plum, gold];
    each(3, (i, x) => {
      const turn = spin * (i % 2 ? -2.6 : 2.6) + x;
      const q = move(g, 0, 0.05 + (0.24 + 0.26 * i) * ease(u * 1.4 - i * 0.14));
      const r = (0.6 - 0.05 * i) * p * (1 - 0.22 * arc((time + 70) / 200));
      d.ring(q, r, tones[i]!, k, true, 0.7, turn, 0.085);
      d.gleam(orbit(q, r, turn + 0.7 * tau, true), 0.22, tones[i]!, k * p);
    });
    climb(d, g, 0.5, 1.2, tones, u * k, F.ember, 30, 0.14);
    s.shock(g, time, 1.05, 0xff8337);
    d.gleam(b, 0.8, 0xff9a4a, arc((time + 60) / 280));
    d.parts.plus(move(g, 0.14), v, 'speed');
  },
  // Quang Hợp: a sun-lit flower opens before the party and sends each friend a ray that ends in petals.
  8: (s) => {
    const { d, party, dir, p, u, v, k } = s;
    const foot = move(floor(middle(party)), dir * 0.72, 0, -0.1);
    const hub = move(foot, 0, 0.86 * p + hover(d));
    d.vine((t) => move(path(foot, hub, t), dir * 0.1 * sin(t * Math.PI)), p, k, 0.06);
    for (const side of [-1, 1]) fold(d.parts, move(foot, side * 0.2, 0.3 * p), 0.46 * p, 0.2, 0.4, side * 0.5, k);
    d.parts.sun(hub, (0.42 + 0.2 * u) * p, 0.62 * k);
    s.bloom(hub, (0.2 + 0.22 * ease(u * 1.2)) * p, 0xffe57a, 12, k);
    s.row((r) => {
      const ray = (t: number) => path(hub, r.b, t, 0.3);
      s.trail(ray, r.u + r.v * 1.6, 0.12, gold, k, 0.6);
      d.parts.blessing(r.g, 0.42, ease((r.time + 60) / 180), r.k, mint);
      r.gift(r.b, r.v, false, -0.13);
      r.gift(r.b, r.v, true, 0.13);
      d.scatter(r.b, r.time / 620, 0xffd76a, F.petal, 0.42, 0.4, 12);
    }, 110);
    d.scatter(hub, v, 0xffcb56, F.petal, 0.6, 0.3, 18);
  },
  // Ấn Chắn Đôi: two steel halves fly over and lock in front of the friend, and the seal wakes a dome.
  11: (s) => {
    const { d, a, b, g, dir, p, u, k, time, v } = s;
    const front = move(b, dir * 0.4, -0.02);
    const lock = ease((time + 90) / 90);
    gather(d, move(a, dir * 0.3), p, 0.6, [0xcfe0ff, gold], F.shard);
    for (const side of [-1, 1]) {
      const way = (t: number) => path(move(a, dir * 0.3, side * 0.12), move(front, 0, side * 0.42 * (1 - lock)), t, 0.2 * side, 0.2 * side);
      s.trail(way, 0.12 * p + 0.88 * u, 0.1, side > 0 ? blue : gold, k * (1 - lock), 0.5);
    }
    armour(d.parts, front, 0.42 * p * (0.5 + 0.5 * u), 0.5 * (1 - lock), k * sat(u * 3));
    d.gleam(front, 0.7, pearl, arc((time + 30) / 240));
    s.shock(g, time, 0.95, blue);
    s.shield(b, time + 130, 0x86b6ff, 0.55);
    d.parts.plus(g, v, 'guard');
  },
  // Nhặt Gai Độc: thorns lift out of the friend, turn to petals on a green spiral, and the wound closes.
  19: (s) => {
    const { d, a, b, g, p, u, v, k, spin, time } = s;
    s.trail((t) => path(a, b, t, 0.34), u, 0.11, mint, k, 0.5);
    d.vine((t) => move(orbit(g, 0.5 - 0.12 * t, t * tau * 1.4 + spin * 0.5, true), 0, 1.02 * t), ease(u * 1.1), k, 0.05);
    each(9, (i, x) => {
      const out = ease((time + 150 - i * 24) / 420);
      const q = move(orbit(b, 0.34 + 0.4 * out, x + out * 1.7), 0, 0.42 * out * out);
      d.dot(q, 0.085, 0x7b3f8f, p * (1 - ease(out * 1.8)), F.shard, x, 2);
      d.dot(q, 0.19, i % 3 ? mint : 0xffa9c6, ease(out * 1.8 - 0.4) * (1 - ease((time - 420) / 380)), F.petal, x + spin, 1.4);
    });
    d.parts.blessing(g, 0.5, ease((time + 60) / 200), k, mint);
    s.gift(b, v);
  },
  // Vòm Đá Xếp Bậc: courses of small stones stack round each friend and a warm dome closes over them.
  20: (s) => {
    const { d, c } = s;
    s.row((r) => {
      each(3, (j) => {
        const up = ease(r.u * 1.7 - j * 0.3);
        if (up < 0.02) return;
        each(9 - j * 2, (i, x) => {
          const q = orbit(move(r.g, 0, (0.07 + 0.17 * j) * up + 0.5 * (1 - up)), 0.5 - 0.05 * j, x + j * 0.35, true);
          d.rock(q, 0.095 - 0.012 * j, i % 2 ? 0xa9845a : 0x7d6247, x + j, 0.78, r.k * up);
        });
      });
      d.ring(r.g, 0.56 * r.p, c, r.k * 0.8, true, 1, 0, 0.05);
      r.shield(r.b, r.time + 170, 0xffc878, 0.54);
      r.shock(r.g, r.time, 0.8, c);
      d.scatter(r.g, r.time / 480, 0xc7a27a, F.smoke, 0.5, 0.2, 10);
    }, 110);
  },
  // Chuyền Chớp: a ball of lightning is thrown in an arc, bursts on the friend and stays running round them.
  21: (s) => {
    const { d, a, b, g, dir, p, u, v, k, spin, time } = s;
    const hand = move(a, dir * 0.3, 0.2);
    const way = (t: number) => path(hand, b, t, 0.42);
    const ball = way(u);
    const live = 1 - ease(time / 120);
    d.dot(ball, 0.46 * p, gold, 0.9 * live, F.soft, 0, 1, true);
    d.dot(ball, 0.2 * p, pearl, live, F.soft, 0, 1, true);
    each(5, (_, x) => d.bolt(ball, orbit(ball, 0.34 * p, x + spin * 2), 0.02, live));
    s.trail(way, u, 0.12, gold, k * live, 0.55);
    if (u > 0.1) d.bolt(hand, ball, 0.03, live * 0.8);
    s.shock(g, time, 1.05, gold);
    if (time >= 0) {
      rays(d, b, time / 330, 0.62, gold);
      each(3, (i, x) => {
        const from = orbit(move(g, 0, 0.2 + 0.3 * i), 0.44, x + spin * 1.6, true);
        d.bolt(from, orbit(move(g, 0, 0.36 + 0.3 * i), 0.44, x + spin * 1.6 + 1.5, true), 0.024, k);
      });
      climb(d, g, 0.42, 1, [gold, 0xff9a4a], k, F.ember, 16);
    }
    d.parts.plus(g, v, 'speed');
  },
  // Thế Thủ Phản Công: the blade is drawn across in a guard, light runs along it, and a dome settles behind it.
  26: (s) => {
    const { d, c, b, g, dir, p, u, k, time } = s;
    const hilt = move(b, dir * 0.4, -0.16);
    const tip = move(hilt, dir * 0.12, 0.78 * p);
    gather(d, hilt, p, 0.55, [c, gold], F.ember);
    d.parts.steel(path(hilt, tip, 0.5), 0.075, 0.42 * p, -dir * 0.15, k);
    d.stroke(move(hilt, -0.13, 0.02), move(hilt, 0.13, 0.02), 0.06, gold, k * p);
    d.gleam(path(hilt, tip, u), 0.42, pearl, arc(u) * k);
    slash(d, b, 0.62, dir > 0 ? -1.5 : Math.PI + 1.5, dir * 3, 0.2, c, (time + 170) / 260);
    s.shock(g, time, 1, c);
    s.shield(b, time + 120, 0x9fc4ff, 0.56);
    climb(d, g, 0.5, 1, [c, gold], u * k, F.ember, 20);
  },
  // Điểm Hẹn: a mark burns on the ground under the prey, the caster's light rushes along to it and two cuts cross on it.
  28: (s) => {
    const { d, c, a, b, g, dir, p, u, k, time, spin } = s;
    d.parts.blessing(g, 0.5, p, k * (0.55 + 0.45 * u), c);
    d.ring(g, 0.74 - 0.26 * u, gold, k * p, true, 0.7, spin * 2, 0.05);
    s.trail((t) => path(move(a, dir * 0.24), b, t, 0.05), u, 0.2, c, k, 0.6);
    slash(d, b, 0.55, 2.2, 1.9, 0.17, c, (time + 40) / 190);
    slash(d, b, 0.55, 0.9, -1.9, 0.17, gold, (time - 50) / 190);
    s.hit(b, time, 0.95);
  },
  // Hạt Phép Hẹn Giờ: a seed of light is lobbed onto the prey; its twelve ticks go out one by one, then it opens.
  31: (s) => {
    const { d, a, b, g, c, dir, p, u, k, time, spin } = s;
    const hand = move(a, dir * 0.36, 0.1);
    const fly = ease(u * 1.7),
      seed = path(hand, b, fly, 0.8);
    gather(d, hand, p, 0.55, [c, gold], F.shard);
    s.trail((t) => path(hand, b, t, 0.8), fly, 0.1, c, 1 - ease((u - 0.6) * 5), 0.4);
    const live = 1 - ease(time / 90);
    d.dot(seed, 0.44 * p * (1 + 0.5 * arc((time + 90) / 180)), c, 0.95 * live, F.soft, 0, 1, true);
    d.dot(seed, 0.21 * p, pearl, live, F.star, spin * 2, 1, true);
    each(12, (i, x) => {
      const left = sat((1 - (u - 0.55) / 0.42) * 12 - i);
      d.stroke(orbit(b, 0.5, 1.57 - x), orbit(b, 0.6, 1.57 - x), 0.05, i % 3 ? c : gold, left * ease((fly - 0.7) * 4) * live);
    });
    if (time >= 0) {
      rays(d, b, time / 420, 1.05, c, 13);
      s.bloom(b, 0.5 * ease(time / 160), c, 8, 1 - ease((time - 120) / 330));
    }
    s.hit(b, time, 1.15);
    s.shock(g, time - 90, 1.25, gold);
    d.scatter(b, time / 700, gold, F.star, 0.75, 0.6, 18);
    d.gleam(seed, 0.3, gold, k * live);
  },
  // Gương Đổi Sắc: a tall mirror rises beside the friend, turns through the elements and pours its light over them.
  32: (s) => {
    const { d, b, g, dir, p, u, v, k, time, spin } = s;
    const q = move(b, dir * 0.62, 0.2 + hover(d));
    const tones = [0xff8a4a, blue, mint, gold];
    const tone = tones[Math.floor(u * 3.99)]!;
    const rim = (t: number) => move(q, 0.27 * p * cos(t * tau), 0.44 * p * sin(t * tau));
    d.parts.ribbon(rim, 0, 1, 0.085, 0xd9a441, k, false, 'METAL');
    d.dot(q, 0.84 * p, tone, 0.55 * k, F.soft, 0, 0.62, true);
    d.parts.bubble(q, 0.26 * p, 0.8, 0.9 * k);
    each(4, (i, x) => d.gleam(rim(i / 4 + 0.125), 0.17, tones[i]!, k * p * (0.6 + 0.4 * sin(spin * 4 + x))));
    d.stroke(move(q, -0.12, 0.2), move(q, 0.07, 0.32), 0.035, pearl, 0.8 * k * p);
    each(4, (i) => s.trail((t) => path(move(q, 0, 0.24 - 0.16 * i), move(b, 0, 0.2 - 0.14 * i), t, 0.14 - 0.08 * i), u * 1.15 + v * 1.3 - 0.08 * i, 0.1, tones[i]!, k, 0.7));
    s.shock(g, time, 0.95, tone);
    s.shield(b, time + 110, 0xc7a5ff, 0.53);
    climb(d, g, 0.44, 1, tones, ease(time / 160) * k, F.star, 18);
  },
  // Rút Chỉ Phép: a hook of light bites the prey, the spell comes off it as a long thread and winds onto the caster's hand.
  33: (s) => {
    const { d, c, a, b, dir, p, u, v, k, time, spin } = s;
    const hand = move(a, dir * 0.34, 0.1);
    const out = (t: number) => path(hand, b, t, 0.22);
    s.trail(out, u, 0.09, c, k * (1 - ease(v * 3)), 1);
    d.ring(hand, 0.17 * p, gold, k, false, 0.86, spin * 3, 0.06);
    s.hit(b, time, 0.85);
    if (time < 0) return;
    // The prey's own spell: loose coils round it that shorten as the thread runs home.
    const drawn = ease(time / 520);
    each(3, (i) => d.parts.ribbon((t) => move(orbit(b, 0.44 - 0.06 * i, t * tau + spin * 2 + i, true), 0, 0.26 * (i - 1)), 0, 1 - drawn, 0.06, plum, 1 - drawn));
    const home = (t: number) => move(path(b, hand, t, 0.3), 0, 0.07 * sin(t * 22 - spin * 5) * (1 - drawn));
    d.parts.ribbon(home, sat(drawn * 1.5 - 0.75), sat(time / 200), 0.075, plum, k, true);
    d.gleam(home(sat(time / 260)), 0.24, pearl, k * (1 - drawn));
    s.gift(a, (v - 0.4) * 1.7, true);
  },
  // Đèn Trông Đêm: a paper lantern floats up over the party; its warm light comes down to each friend.
  36: (s) => {
    const { d, party, p, u, v, k, spin } = s;
    const mid = middle(party);
    const q = move(mid, 0.05 * sin(spin), 0.42 + 0.34 * ease(p) + hover(d), -0.1);
    d.dot(q, 1.5 * p * (0.8 + 0.3 * u), 0xffb347, 0.5 * k, F.soft, 0, 1, true);
    d.dot(q, 0.5 * p, 0xd4581a, k, F.disc, 0, 1.12);
    d.dot(q, 0.32 * p, 0xffa63d, 0.9 * k, F.disc, 0, 1.2);
    each(5, (i) => {
      const w = 0.2 * Math.sqrt(1 - ((i - 2) / 2.7) ** 2) * p,
        y = (i - 2) * 0.085 * p;
      d.parts.ribbon((t) => move(q, w * (2 * t - 1), y - 0.03 * arc(t)), 0, 1, 0.014, 0x8c3f1c, k * 0.8, false, 'METAL');
    });
    d.gleam(q, 0.24 * p * (1 + 0.1 * sin(spin * 6)), 0xffd98a, k);
    for (const side of [-1, 1]) d.stroke(move(q, -0.11, side * 0.25 * p), move(q, 0.11, side * 0.25 * p), 0.075, 0x7a3c1c, k * p);
    each(3, (i) => d.stroke(move(q, -0.23 + 0.04 * Math.abs(i - 1), 0.12 * (i - 1) * p), move(q, 0.23 - 0.04 * Math.abs(i - 1), 0.12 * (i - 1) * p), 0.016, 0x8c3f1c, 0.8 * k * p));
    d.stroke(move(q, 0, -0.26 * p), move(q, 0.03 * sin(spin * 2), -0.42 * p), 0.03, 0xffb95a, k);
    s.row((r) => {
      s.trail((t) => path(move(q, 0, -0.1), r.b, t, 0.12), r.u + r.v * 1.5, 0.1, 0xffc766, k, 0.6);
      d.parts.blessing(r.g, 0.42, ease((r.time + 60) / 200), r.k, 0xffcf74);
      r.gift(r.b, r.v);
    }, 110);
    each(16, (i, x) => {
      const f = (h(i, 2) + s.ms * 0.0007) % 1;
      d.dot(move(orbit(q, 0.3 + 0.7 * f, x), 0, 0.3 * f), 0.08, gold, arc(f) * k * u, F.ember);
    });
    d.scatter(top(mid), v, 0xffe3a1, F.ember, 0.8, 0.2, 10);
  },
};
