// V6 choreography. p = preparation, u = flight, v = aftermath, time = ms relative to the first contact.
import { armour, slice, wheel } from './armory';
import { floor, top, type Score } from './cue';
import { F, h, sin, PI, tau, sat, ease, arc, move, path, orbit, each, ink, pearl, gold, blue, plum } from './paint';

export const revisions: Record<number, Score> = {
  // Nện Vỡ Giáp
  123: (s) => {
    const { plus, c, a, b, dir, p, u, v, k, time, d } = s;
    const q = move(b, -dir * 0.39 * (1 - u), 0.57 * (1 - p));
    armour(d.parts, q, 0.234, ease(time / 489) * 0.86, k, false, dir * 0.35 * (1 - u));
    const seam = (t: number) => move(q, 0.27 * (1 - t), 0.019 * sin(21 * t), 0.056);
    d.trace(seam, 0.035, ink, 1 - ease(time / 94), 0, u);
    if (plus) s.trail((t) => path(a, b, t, 0.16), u + v * 2, 0.109, c, k);
    s.hit(b, time, plus ? 1.2 : 0.86);
    d.scatter(b, v, 0xb7cbe1, F.shard, 0.41, 0.079);
  },
  // Màn Dung Nham
  124: (s) => {
    const { plus, c, a, v, d } = s;
    s.row((r) => {
      d.stroke(move(r.g, -0.46), move(r.g, 0.46), 0.074, 0xad321e, r.p * r.k);
      each(5, (i) => {
        const q = move(r.g, (i - 2) * 0.18);
        d.fire(q, 0.31, (0.73 + 0.27 * h(i, 2)) * arc(r.u * 0.88 + r.v), r.k * 0.84);
      });
      r.hit(r.g);
      if (plus) r.trail((t) => path(r.g, a, t, 0.36), r.v * 1.41, 0.08, gold, r.k);
    }, 120);
    if (plus) d.gleam(a, 0.44, c, arc((v - 0.43) * 1.8));
  },
  // Gọi Sấm
  125: (s) => {
    const { plus, c, dir, mate, p, v, k, time, spin, d } = s;
    const sky = s.sky();
    const hub = move(top(mate), dir * 0.51, -0.06);
    d.parts.cloud(sky, s.targets.length === 1 ? 1.62 : 2.18, 0.94, 0.91 * k, arc((time + 71) / 376), p);
    s.row((r) => {
      const start = move(sky, r.b.x - sky.x);
      const flash = ease((r.time + 98) / 98);
      const feeler = arc(r.u);
      d.bolt(move(start, -0.24, 0.07), move(start, 0.21, -0.03), 0.019, 0.74 * feeler);
      d.gleam(start, 0.31, c, feeler);
      d.bolt(start, r.g, 0.014 + 0.035 * flash, (0.51 + flash * 0.44) * (1 - ease(r.time / 205)), flash);
      r.hit(r.g, r.time, 0.84);
      if (plus && r.index < 2) r.trail((t) => path(r.b, hub, t, 0.28), r.time / 330, 0.067, c, k);
    }, 90);
    d.ring(hub, 0.295, c, p * k, false, 0.96, spin, 0.042);
    each(2, (i, x) => {
      const charged = plus ? ease((time - 274 - i * 120) / 119) : 0;
      const point = orbit(hub, 0.274, x + 0.84 + ease((time - 412) / 391) * tau);
      d.stroke(hub, point, 0.064, charged > 0.3 ? gold : ink, k * p);
      d.gleam(point, 0.16, c, charged * k);
    });
    if (plus) d.parts.plus(floor(mate), (v - 0.4) * 1.72, 'speed');
  },
  // Chém Thép
  126: (s) => {
    const { d, b, dir, p, plus, k, time } = s;
    const edge = (t: number) => move(b, dir * (t - 0.5) * 0.94, 0.47 - t, 0.13 * arc(t));
    const cut = ease((time + 86) / 92);
    const draw = move(edge(0), -dir * 0.26 * s.u, 0.13 * s.u);
    const point = path(draw, edge(cut), cut);
    d.parts.ribbon((t) => path(draw, edge(0), t), 0, s.u, 0.054, pearl, arc(s.u), true);
    if (plus) d.trace(edge, 0.044, ink, p * (1 - ease(time / 147)));
    each(14, (i) => {
      const f = h(i, 9) * (1 - p);
      d.dot(move(edge(f), 0.14 * (h(i, 7) - 0.5), 0.27 * (h(i, 8) - 0.5)), 0.081, pearl, p * (1 - cut), F.shard, i);
    });
    d.parts.steel(point, 0.055, 0.26, dir * (-0.54 - 0.39 * s.u + cut), p * (1 - cut));
    slice(d.parts, move(b, -dir * 0.45, -0.44), dir, time, plus);
    d.parts.ribbon(edge, ease((time - 30) / 197), cut, 0.127, 0x99c5ec, k, true);
    d.gleam(point, 0.25, pearl, p * (1 - ease(time / 137)));
    s.hit(b, time, plus ? 1.11 : 0.84);
  },
  // Húc Khiên
  127: (s) => {
    const { d, dir, a, b, plus, time, p, u, c, spin } = s;
    const base = move(a, dir * 0.56);
    const q = path(base, b, u * u, 0.12);
    if (plus) for (const x of [-1, 1]) d.ring(base, 0.34 + x * 0.039, c, p * (1 - u), false, 0.49, spin + x * 1.57, 0.041);
    const drop = ease(time / 351);
    const disc = move(q, -dir * 0.235 * drop, 0.15 * arc(time / 281) - 0.24 * drop);
    wheel(d.parts, disc, 0.311 * p, 0, plus, 0.17 + 0.84 * arc(u) + drop * 1.4, spin * 2.4, 1 - drop);
    d.parts.ribbon((t) => path(base, b, t, 0.12), sat(u - 0.43), u, 0.074, c, 1 - ease(time / 155), true);
    s.hit(b, time, plus ? 1.23 : 0.88);
  },
  // Mưa Chông Thép
  128: (s) => {
    const { d, a, c, dir, targets, p, k, time, spin } = s;
    const slide = [0, 1, 2].reduce((z, i) => z + ease((time + 249 - i * 210) / 143), 0);
    const hub = move(top(a), dir * (0.22 + 0.159 * slide), 0.089);
    const fold = 1 - ease((time - 598) / 448);
    const notch = (i: number) => move(hub, dir * (i - 1.5) * 0.315 * fold);
    d.parts.ribbon((f) => notch(f * 3.78 - 0.39), 0, p, 0.108, c, k * fold);
    each(4, (i) => {
      const q = notch(i),
        age = time - 210 * i,
        dest = targets[i % targets.length]!;
      const active = arc((age + 431) / 230);
      d.parts.steel(q, 0.095, 0.109, PI * 0.25, k * p * fold);
      d.gleam(q, 0.19, gold, active);
      const start = move(q, 0, -0.159);
      const arcPath = (t: number) => path(start, dest, t, 0.18);
      const f = sat(1 + age / 261);
      const tip = arcPath(f);
      d.gleam(move(top(dest), 0.075 * i), 0.145, gold, age < 0 ? p : 0);
      d.parts.steel(tip, 0.088, 0.246, -dir * (1.04 + 0.285 * f), p * (1 - ease(age / 155)));
      d.gleam(move(tip, dir * 0.11 * sin(spin * 4 + i)), 0.125, pearl, active);
      d.parts.ribbon(arcPath, sat(f - 0.42), f, 0.062, c, 1 - ease(age / 112), true);
      s.hit(dest, age, 0.32 + i * 0.068);
    });
  },
  // Sóng Vỗ Về
  129: (s) => {
    const { a, b, g, p, u, v, k, spin, d } = s;
    d.ring(floor(a), 0.39 * p, blue, k, true);
    s.trail((t) => path(floor(a), g, t, 0.17), u + v, 0.17, blue, k, 0.74);
    d.parts.sheet(g, 0.48, u, k * 0.63);
    d.parts.crest(path(floor(a), g, u), s.dir * 0.96, 0.31 * p, u, 0.73 * (1 - ease(s.time / 256)));
    d.wave(g, 0.38, 0.32 * arc((s.time + 91) / 428), 0.61 * k);
    d.ring(g, 0.54, pearl, u * k, true, 0.74, spin);
    s.gift(b, v);
  },
  // Mây Bụi
  130: (s) => {
    const { plus, c, a, mate, v, d } = s;
    s.row((r) => {
      const q = path(floor(a), r.g, r.u);
      d.trace((t) => path(floor(a), r.g, t, 0.04), 0.061, c, r.k, 0, r.p);
      r.mist(q, 0.96, r.k, 0xb78960);
      r.hit(r.g);
      if (plus) r.trail((t) => path(r.g, mate, t, 0.27), r.v * 1.5, 0.143, c, r.k);
    });
    if (plus) s.mist(mate, 1.31, arc(v), 0xc89a6b);
  },
  // Lửa Tượng Thần
  131: (s) => {
    const { plus, c, g, targets, p, u, v, k, time, spin, d } = s;
    d.rock(g, 0.46, 0x854535, 0, 0.26, p * k);
    d.ring(g, 0.42, c, k, true, u, spin, 0.072);
    d.fire(g, 0.59, 1.07 * arc((time + 153) / 470), k);
    s.hit();
    const next = targets[1];
    if (plus && next) {
      s.trail((t) => path(g, floor(next), t, 0.57), v * 1.45, 0.14, c, k);
      d.gleam(floor(next), 0.31, gold, arc((v - 0.57) * 2.32));
    }
  },
  // Xung Khe Nứt
  132: (s) => {
    const { d, plus } = s;
    s.row((r) => {
      const q = move(r.g, 0, 0.19);
      const gape = r.u * (1 - ease(r.time / 148));
      d.parts.tear(q, 1.24 * r.p, 0.18 + 0.68 * gape, r.k, -0.11);
      for (const sign of [-1, 1]) {
        const corner = move(q, 0, 0.29 * gape);
        const curve = (t: number) => path(move(q, sign * 0.213 * gape), corner, t);
        d.parts.ribbon(curve, 0, r.u, 0.088, plum, r.k, true);
      }
      r.hit(q);
      if (plus) d.dot(move(q, 0.27, 0.097), 0.19, 0x7461c8, r.u * r.k, F.shard);
    });
  },
  // Lăn Tảng
  133: (s) => {
    const { plus, c, a, g, dir, targets, p, u, k, time, spin, d } = s;
    const next = plus ? targets[1] : undefined;
    d.trace((t) => path(floor(a), g, t, 0.09, 0.22), 0.068, 0x966034, k, 0, p);
    const q = next && time > 0 ? path(g, floor(next), time / 220, 0.14) : path(floor(a), g, u * u, 0.08, 0.22);
    d.rock(move(q, 0, 0.26), (0.42 - 0.18 * ease(time / 147)) * p, c, -dir * spin * 2, 1, k);
    each(9, (i, x) => {
      const t = (h(i, 6) + s.ms * 0.003) % 1;
      const z = move(q, -dir * 0.71 * u * t, 0.098 * arc(t), 0.16 * sin(x));
      d.rock(z, 0.032 + 0.039 * h(i, 4), 0xa16746, spin + x, 0.67, k * arc(t));
    });
    for (const side of [-1, 1]) {
      const f = ease(time / 405);
      d.rock(move(g, 0.36 * f * side, 0.35 * arc(f), 0.18 * side), 0.181, 0xb38258, side * 4 * f, 0.55, arc(f));
    }
    if (next) each(5, (i) => d.dot(path(g, floor(next), (i + 0.5) / 5), 0.069, pearl, p * (1 - ease(time / 234)), F.shard, spin));
    s.hit(g);
    if (next) s.hit(floor(next), time - 220, 0.72);
  },
};
