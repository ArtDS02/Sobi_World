// V6 choreography. p = preparation, u = flight, v = aftermath, time = ms relative to the first contact.
import { fold } from './surfaces';
import { floor, top, middle, type Score } from './cue';
import { F, h, sin, cos, PI, sat, ease, arc, move, path, orbit, each, ink, pearl, gold, blue, plum } from './paint';

export const blight: Record<number, Score> = {
  // Mưa Ngược Đáy Giếng
  75: (s) => {
    const { d } = s;
    s.row((r) => {
      const { g, p, k, u, spin, time } = r;
      const drain = ease((time + 22) / 314);
      each(11, (i, x) => d.rock(orbit(g, 0.431, x, true), 0.096, 0x6d6179, x, 0.51 + 0.13 * h(i, 2), p * k));
      d.parts.shadow(g, 0.92, 0.93, p * (1 - drain), true);
      d.parts.sheet(g, 0.35, p, p * (1 - drain) * 0.8);
      each(2, (_, x) => d.ring(g, 0.35 * (1 - 0.84 * u), 0x6ad1e6, p * (1 - drain), true, 0.43, x + spin, 0.042));
      d.wave(g, 0.286, 0.38 * arc((time + 113) / 319), 0.69);
      r.hit(g, time, 0.68);
      each(Math.ceil(20 * d.env.quality), (i) => {
        const q = orbit(g, 0.34 * h(i, 3), i, true);
        const y = sat((time - 74 * h(i, 2)) / 458);
        const z = move(q, 0.064 * sin(i + y * 5), 1.54 * y * (0.85 + 0.15 * h(i, 1)));
        const live = arc(y);
        d.dot(z, 0.101, 0x244566, live, F.drop, PI, 1.85);
        d.dot(move(z, 0, 0.043), 0.089, i % 3 ? blue : pearl, live, F.drop, PI, 1.61);
        const soot = sat((time - 140 - h(i, 4) * 167) / 483);
        d.dot(move(q, 0.103 * sin(i) * soot, 0.89 * arc(soot)), 0.069, ink, arc(soot), F.shard, soot * 6);
      });
    }, 90);
  },
  // Muối Trong Vết Nứt
  76: (s) => {
    const { plus, a, b, g, p, u, v, k, d } = s;
    s.trail((t) => path(floor(a), g, t, 0.08), p, 0.14, 0x426479, k);
    if (plus)
      each(6, (_, x) => {
        const q = orbit(b, 0.43, x);
        d.stroke(q, path(q, b, u), 0.052, ink, k);
        d.dot(q, 0.23, pearl, u * k, F.shard, x);
      });
    d.wave(g, 0.35, 0.48 * arc(v * 2), k);
    s.hit();
  },
  // Vũng Nước Mượn Mặt
  77: (s) => {
    const { plus, c, g, p, u, k, spin, d } = s;
    d.dot(g, 1.31 * p, ink, 0.84 * k, F.disc, 0, 0.46);
    d.ring(g, 0.49, c, k, true, 0.84, spin);
    if (plus) each(2, (_, x) => d.stroke(move(g, 0.18 * cos(x), 0, 0.21), move(g, 0, 0, -0.23), 0.069, plum, k));
    d.wave(g, 0.38, u * 0.57 * k, 0.67 * k);
    s.hit();
  },
  // Triều Chôn Tiếng
  78: (s) => {
    const { targets, p, u, k, spin, d } = s;
    const q = move(top(middle(targets)), 0, -0.51 * u);
    s.bell(q, 0.42 * p, 0.1 * sin(spin), 0x578691, k);
    targets.forEach((z) => {
      d.wave(floor(z), 0.37, 0.44 * p * k, 0.45 * k);
      d.trace((t) => path(q, floor(z), t, 0.15), 0.053, 0x2a596b, k, 0, u);
    });
    each(2, (i) => d.dot(move(q, (i - 0.5) * 0.22), 0.19, ink, u * k, F.bubble));
  },
  // Than Đói
  79: (s) => {
    const { plus, c, a, b, p, u, v, k, spin, d } = s;
    d.ring(a, 0.26 * p, c, k, false, 0.91, spin, 0.07);
    d.dot(a, 0.48 * p, ink, k);
    for (const x of [-1, 1]) s.trail((t) => path(a, b, t, x * 0.21), u + v, 0.16, c, k, 0.96);
    s.hit();
    if (plus) each(3, (i) => s.trail((t) => path(b, a, t, 0.43 - i * 0.19), v * 1.55 - i * 0.12, 0.11, gold, k));
  },
  // Tro Bít Lò
  80: (s) => {
    const { d, spin } = s;
    s.row((r) => {
      const q = move(r.g, -r.dir * 0.229);
      const burn = 1 - ease((r.time + 56) / 128);
      d.fire(q, 0.33, 0.536 * r.p * burn, r.k);
      d.parts.shadow(move(q, 0, 0.2), 0.339, 0.401, r.u * burn);
      each(Math.ceil(22 * d.env.quality), (i) => {
        const t = (h(i, 2) + spin * 0.61) % 1;
        const z = move(q, 0.127 * cos(i) * (1.29 - t), 0.44 * t, 0.079 * sin(i));
        d.dot(z, 0.101, i % 4 ? ink : plum, arc(t) * burn * r.u, F.shard, spin + i);
      });
      r.hit(q, r.time, 0.703);
      d.scatter(q, r.v, 0x4a283c, F.shard, 0.34, 0.38);
    }, 103);
  },
  // Nợ Lửa
  81: (s) => {
    const { a, b, g, dir, p, u, v, k, d } = s;
    each(4, (i, x) => {
      const q = orbit(a, 0.38, x + 0.77);
      d.stroke(q, orbit(a, 0.38, x + 0.77 + PI / 2), 0.076, i === 0 ? 0xa92524 : ink, p * k * (i === 0 ? 1 - u : 1));
    });
    s.trail((t) => path(a, b, t, -0.19), u + v, 0.19, 0xcf3021, k, 0.87);
    d.fire(g, 0.45, 0.82 * arc(v * 2), k, dir * 0.67);
    s.hit();
  },
  // Lồng Đèn Tàn Bấc
  82: (s) => {
    const { b, g, p, u, k, ms, d } = s;
    each(7, (_, x) => {
      const q = orbit(g, 0.49, x, true);
      d.trace((t) => path(q, top(b), t, 0.24), 0.048, ink, p * k, 0, p);
    });
    s.shield(b, ms - 300, 0xd97836);
    d.fire(move(g, 0.26), 0.38, 0.61 * u, k, -0.42);
    d.stroke(move(b, 0.27, 0.37), move(b, 0.43, -0.16), 0.046, ink, u * k);
  },
  // Hoa Nở Dưới Đất
  83: (s) => {
    const { plus, g, p, u, v, k, d } = s;
    s.bloom(g, (plus ? 0.52 : 0.36) * p * k, 0x75456f);
    each(6, (_, x) => {
      const q = orbit(g, 0.53, x, true);
      d.trace((t) => path(q, g, t, 0.38), 0.049, pearl, k, 0, u);
      d.dot(path(q, g, u, 0.38), 0.12, plum, p * k, F.drop);
    });
    s.hit(g);
    d.scatter(g, v, 0xb9a996, F.smoke);
  },
  // Gai Mọc Trong Khiên
  84: (s) => {
    const { d, a, b, dir, p, u, k, spin, v } = s;
    const q = move(b, -dir * 0.51, 0.218);
    const seed = path(floor(a), q, p, 0.172);
    for (const side of [-1, 1]) fold(d.parts, move(seed, 0.079 * side * arc(u)), 0.334, 0.169, 0.36, side * (0.26 + arc(u)), k, 0.573);
    const hook = (t: number) => orbit(q, 0.391 * (1 - 0.79 * t), t * 10 + 0.24 * spin);
    d.vine(hook, u, k, 0.036);
    each(9, (i) => {
      const t = (i + 0.4) / 9;
      if (t > u) return;
      const z = hook(t);
      d.dot(z, 0.114, 0x64334c, k, F.shard, t * 10 + spin * 0.24, 1.67);
    });
    d.dot(q, 0.138, plum, u * k, F.shard, 0.41 + v, 1.51);
  },
  // Rừng Nấm Tắt Màu
  85: (s) => {
    const { d, g, dir, p, u, k, time, targets, plus, spin } = s;
    const base = move(g, -dir * 0.561);
    each(3, (i) => {
      const x = (i - 1) * 0.226;
      const foot = move(base, x, 0, i * 0.049);
      const size = i === 1 ? 1 : 0.46;
      const life = ease(1.41 * p - 0.124 * i) * (1 - ease(time / 163));
      const cap = move(foot, x * 0.26, 0.38 * size * life);
      const edge = (t: number) => move(cap, (t - 0.5) * 0.547 * size, 0.151 * arc(t) * life * size + 0.017 * sin(13 * t + spin));
      d.parts.ribbon((t) => path(foot, cap, t), 0, 1, 0.099 * size, 0xccc8a1, life);
      d.parts.ribbon(edge, 0, 1, 0.122 * size, 0xf3dcae, life);
      each(9, (j) => {
        const end = edge((j + 0.5) / 9);
        d.parts.ribbon((t) => path(cap, end, t, 0.017), 0, 1, 0.021, plus ? 0x4f2546 : 0xb59877, life);
        d.dot(move(end, 0, 0.051 * size), 0.058 * size, 0x7e567a, life, F.shard, j);
      });
    });
    const next = targets[1];
    if (plus && next) {
      const line = (t: number) => move(path(base, floor(next), t, 0.081), 0.038 * sin(t * 13));
      d.vine(line, u, k);
      const spore = line(ease(time / 568));
      d.dot(spore, 0.17, plum, u * k, F.ember);
      d.scatter(floor(next), (time - 568) / 256, plum, F.smoke, 0.31, 0.14);
    }
    s.hit(g);
    d.scatter(base, time / 671, 0xdabf92, F.smoke, 0.57, 0.55, 31);
  },
  // Kén Rỗng
  86: (s) => {
    const { d, a, b, dir, g, p, u, v, k, time, spin } = s;
    const start = floor(a),
      q = move(b, dir * 0.443);
    fold(d.parts, start, 0.87 * p, 0.391, 0.27, 0.15, k, u);
    fold(d.parts, g, 0.78 * p, 0.35, 0.33, -0.17, k);
    const vein = (t: number) => move(path(start, q, t, 0.14), 0.043 * sin(16 * t));
    d.parts.ribbon(vein, 0, p, 0.065, 0x583946, k);
    d.dot(vein(u), 0.22, plum, arc(u), F.drop, spin);
    const split = ease(time / 345);
    for (const side of [-1, 1]) {
      const edge = move(q, side * (0.091 + 0.21 * split), -0.23 * split);
      fold(d.parts, edge, 0.88 * p, 0.36, 0.14, 1.57 + side * (0.11 - 0.73 * split), k, 0.86);
    }
    each(9, (i, x) => {
      const z = move(q, 0, -0.26 + i * 0.071);
      d.stroke(move(z, -0.144, 0.05 * sin(x)), move(z, 0.16, -0.071), 0.023, 0x755455, p * (1 - split));
    });
    d.scatter(q, v, 0x735474, F.shard, 0.34, 0.32);
    s.gift(b, v);
  },
};
