// V6 choreography. p = preparation, u = flight, v = aftermath, time = ms relative to the first contact.
import { floor, type Score } from './cue';
import { F, h, sin, cos, PI, tau, ease, arc, move, path, orbit, each, ink, pearl, gold, blue } from './paint';

export const corruptStorm: Record<number, Score> = {
  // Sấm Mất Tiếng
  87: (s) => {
    const { b, g, p, u, v, k, time, d } = s;
    s.mist(s.sky(), 1.26, p * k, 0x514653);
    d.gleam(s.sky(), 0.43, s.c, arc(u));
    d.bolt(s.sky(), b, 0.028, p * (1 - ease(time / 125)), ease(1 + time / 94));
    d.bolt(move(s.sky(), 0.26), b, 0.066, 1 - ease((time - 210) / 167), ease((time - 102) / 108));
    each(2, (i) => s.hit(b, time - i * 210, 0.87 + i * 0.18));
    d.dot(g, 0.51, ink, arc(v), F.smoke);
  },
  // Kim Chỉ Bão
  88: (s) => {
    const { d, a, b, dir, plus, p, u, k, time } = s;
    const hub = path(a, b, 0.44, 0.343),
      fire = ease((time + 106) / 106);
    const step = Math.floor(Math.min(s.ms, s.track.release) / 63) * 0.76;
    const aim = Math.atan2(b.y - hub.y, b.x - hub.x);
    const angle = step + Math.atan2(sin(aim - step), cos(aim - step)) * ease(u * 1.76);
    d.bolt(move(s.sky(), dir * 0.13), move(s.sky(), -dir * 0.32), 0.021, arc(u));
    d.bolt(s.sky(), move(b, 0, 0.44), 0.013, arc(u) * 0.64, 0.47);
    d.parts.cloud(s.sky(), 1.79, 0.68, p * k * 0.79, arc((time + 73) / 148), p);
    d.ring(hub, 0.49 * p, 0xd68a48, k, false, 0.96, 0.11, 0.061);
    each(16, (i, x) => {
      const q = orbit(hub, 0.462 * p, x);
      d.stroke(orbit(hub, (i % 4 ? 0.395 : 0.321) * p, x), q, 0.028, i % 4 ? pearl : gold, p * k);
      if (i % 4 === 0) d.bolt(q, orbit(hub, 0.527, x + 0.17), 0.014, p * k * 0.65);
    });
    const tip = path(hub, b, fire, 0.094);
    d.parts.steel(tip, plus ? 0.108 : 0.072, 0.368 * p, angle - PI * 0.5, p * (1 - ease(time / 122)), [0.96, 0.63, 0.17]);
    d.gleam(hub, 0.167, pearl, k * p);
    d.bolt(hub, tip, 0.038, 1 - ease(time / 175));
    d.bolt(move(hub, -dir * 0.28, 0.013), hub, 0.017, k * p);
    s.hit();
  },
  // Lưới Điện Rò
  89: (s) => {
    const { d, b, dir, p, u, k, v, spin } = s;
    // Thrown open beside the caster, the net flies and closes over the prey.
    const q = path(move(b, -dir * 1.5, 0.34), b, 0.35 * p + 0.65 * u, 0.12);
    const point = (i: number, j: number) => move(q, 0.186 * i, 0.19 * j + 0.022 * sin(spin + i * 1.6 + j));
    each(4, (i) => {
      const z = i - 1.5;
      d.bolt(point(z, -1.52), point(z, 1.52), 0.016, 0.75 * k, p);
      d.bolt(point(-1.52, z), point(1.52, z), 0.016, 0.75 * k, p);
      for (const side of [-1, 1]) d.dot(point(z, side * 1.52), 0.075, gold, p * k, F.shard, spin);
    });
    const drop = move(q, -dir * 0.476, -0.023);
    d.dot(drop, 0.244, blue, k * p, F.drop);
    d.gleam(drop, 0.18, blue, 0.64 * k);
    d.bolt(point(-dir * 1.5, 1), point(-dir * 1.5, -1), 0.029, k * (0.69 + 0.25 * sin(spin * 6)), u * (1 - v));
  },
  // Đánh Cắp Tiếng Sấm
  90: (s) => {
    const { plus, c, a, b, p, u, v, k, time, d } = s;
    s.mist(s.sky(), 1.17, k);
    d.bolt(move(s.sky(), -0.21), move(s.sky(), 0.19), 0.022, arc(u));
    d.bolt(s.sky(), b, 0.047, p * (1 - ease(time / 192)), ease(1 + time / 98));
    s.hit();
    if (plus) {
      const q = path(b, a, ease(v * 1.54), 0.28);
      d.trace((t) => move(q, 0.29 * (t - 0.5), 0.13 * sin(t * 33)), 0.034, c, k);
      s.shield(a, time - 378);
    }
  },
  // Hố Sụt Không Đáy
  91: (s) => {
    const { plus, d, k, p, u, spin, time, v } = s;
    const g = move(s.g, -s.dir * 0.116, -0.052, 0.219);
    const close = ease((time - 77) / 297);
    const size = p * (1 - close);
    d.parts.shadow(g, 1.06 * size, 0.91 * size, k, true);
    each(plus ? 4 : 3, (i) => {
      const r = (0.437 - i * 0.102) * size;
      const spiral = (t: number) => move(orbit(g, r * (1 - 0.18 * t), t * tau + spin * 0.167 + i, true), 0, 0.024 * t + 0.012 * i);
      d.parts.ribbon(spiral, 0, p, 0.084, i % 2 ? 0xa16c48 : 0x70412a, k);
      each(6, (j) => d.rock(spiral(j / 6), 0.067 * size, 0xab7851, j + i * 0.5, 0.69, k));
    });
    each(11, (i, x) => {
      const t = (u + h(i, 6)) % 1;
      d.rock(orbit(g, 0.354 * (1 - t), x + spin * 0.5, true), 0.081 * size, 0x694131, t * 5, 0.7, arc(t));
    });
    for (const x of [-1, 1]) d.rock(move(g, x * (0.481 - 0.33 * ease((time + 87) / 92))), 0.229 * size, 0x805237, x * 0.32, 0.94, k);
    s.hit(g);
    d.scatter(g, v, 0x654738, F.smoke, 0.42, 0.285, 17);
  },
  // Bụi Hóa Thạch
  92: (s) => {
    const { plus, c, a, spin, d } = s;
    s.row((r) => {
      const q = path(floor(a), r.b, r.p, -0.1);
      r.mist(q, 1.19, r.k, 0x9d8065);
      if (plus) d.trace((t) => orbit(q, 0.36 * t, t * 14), 0.052, 0x45343f, r.k, 0, r.u);
      d.rock(move(r.g, 0, 0.71 * (1 - r.u)), 0.27, c, spin, 0.54, r.k);
      r.hit(r.g);
    });
  },
  // Nấm Mồ Của Đá
  93: (s) => {
    const { g, p, u, v, k, d } = s;
    each(3, (i, x) => {
      const q = orbit(g, 0.49, x, true),
        z = ease(p * 1.45 - 0.22 * i);
      d.rock(move(q, 0, 0.27 * z * k), 0.19, 0x685767, 0.11 * i, 2 * z, k);
      d.dot(move(q, 0, 0.4 * z * k, 0.14), 0.19, ink, u * k, F.shard);
      d.scatter(q, v, 0x685767, F.smoke, 0.31, 0.27);
    });
  },
  // Bậc Đá Lùi
  94: (s) => {
    const { d, dir } = s;
    s.row((r) => {
      const base = move(r.g, dir * 0.115, -0.015, 0.101);
      each(2, (i) => {
        const q = move(base, -dir * (0.094 * i + 0.113 * arc(r.u)), i * 0.043, i * 0.19);
        d.rock(q, 0.251, 0xa16e4e, 0, 0.14 * r.p, r.k);
        const groove = move(q, 0, 0.058, i * 0.043);
        d.parts.ribbon((t) => move(groove, dir * 0.435 * (t - 0.5), 0.012 * sin(t * 9)), 0, r.p, 0.029, i ? 0x402e29 : 0xf3c086, r.k);
      });
      d.scatter(base, r.v, 0xad8162, F.shard, 0.29, 0.105, 12);
    }, 110);
  },
};
