// V6 choreography. p = preparation, u = flight, v = aftermath, time = ms relative to the first contact.

import { waterspout } from './weather';
import { floor, top, middle, type Score } from './cue';
import { F, h, sat, sin, cos, PI, tau, ease, arc, move, path, orbit, each, ink, pearl, gold, mint, blue, plum } from './paint';

export const ultimates: Record<number, Score> = {
  // Đảo Đón Bình Minh
  37: (s) => {
    const { d, p, u, k, dir, party, plus, v } = s;
    const high = move(floor(middle(party)), dir * 1.13, 0.15, -1.59);
    const sun = move(high, 0, 0.42 + 0.45 * u);
    d.parts.sun(sun, 0.76 * u, k * 0.62);
    each(4, (i) => {
      const height = 0.136 * i,
        level = ease(p * 1.57 - i * 0.185);
      const z = move(high, 0, height * u, 0);
      d.ring(z, (0.89 - i * 0.16) * level, 0xbd8647, k, true);
      each(5, (j, x) => {
        const q = orbit(z, (0.69 - 0.122 * i) * level, x, true);
        d.rock(q, (0.32 - i * 0.042) * level, 0xb68c5e, x + j, 0.42 * u * k, 0.86 * k);
        d.dot(move(q, 0, 0.112), 0.26 * u, mint, k, F.leaf, x);
      });
    });
    s.row((r) => {
      d.parts.blessing(r.g, 0.46, r.p, r.k, 0xa3c9ff);
      r.shield(r.b, r.time + 220, 0xfad589, 0.46);
      d.parts.plus(r.g, r.time / 866, 'guard');
      if (plus && r.b.distanceTo(party[0]!) < 0.1) {
        d.scatter(r.g, v, mint, F.leaf);
        r.gift(r.b, r.v);
      }
    }, 110);
  },
  // Chòm Sao Lạc Nhịp
  38: (s) => {
    const { d, plus, a, dir, targets, p, u, v, k, spin, party } = s;
    const sky = top(path(a, middle(targets), 0.5)),
      seed = move(sky, -dir * 1.41, 0.06);
    d.parts.tear(sky, 3.57 * p, 0.67 + 0.3 * arc(u), k, 0.05);
    d.dot(seed, 0.27, blue, p * k, F.drop);
    each(6, (i) => {
      const q = move(seed, dir * (0.33 + 0.414 * i), 0.31 + 0.058 * sin(i * 4 + spin * 0.32));
      const star = (f: number) => orbit(q, 0.081 * (1 + 0.31 * cos(5 * tau * f)), f * tau + spin * 0.14);
      d.parts.ribbon(star, 0, p, 0.035, 0x8d86e8, k, false, 'LIGHT');
      if (plus && i < targets.length) {
        const echo = path(targets[i]!, q, ease((u - i * 0.069) * 1.35), 0.18);
        d.dot(echo, 0.116, 0xb794ff, arc(u), F.star, spin);
        const z = path(q, seed, ease((v - 0.19) * 2.57), 0.23);
        d.dot(z, 0.21, pearl, u * k, F.star, spin);
        d.gleam(z, 0.14, blue, u * k);
      }
    });
    s.row((r) => {
      const q = move(top(r.b), -dir * 0.14);
      d.parts.tear(q, 0.78 * r.p, r.u, r.k, -0.38);
      r.trail((t) => path(sky, r.b, t, 0.19), r.u + r.v * 2, 0.15);
      r.hit();
      if (plus) r.trail((t) => path(r.b, sky, t, 0.21), r.v * 2, 0.13);
    });
    party.forEach((q) => {
      s.trail((f) => path(seed, q, f, 0.13), (v - 0.45) * 2.53, 0.085, blue, k);
      s.gift(q, (v - 0.64) * 2.8, true);
    });
  },
  // Cầu Vồng Qua Mưa
  39: (s) => {
    const { d, party, dir, p, u, v, k, spin } = s;
    const hub = move(middle(party), dir * 0.43, -0.25, -0.24);
    const curve = (t: number, i: number) => move(hub, 3.04 * t - 1.52, arc(t) * (1.17 - 0.056 * i));
    each(7, (i) => {
      const hue = [0xfd7475, 0xffa94c, gold, mint, blue, 0x8d9cff, plum][i]!;
      d.parts.ribbon((t) => curve(t, i), 0, u, 0.061, hue, p * k);
      each(6, (j) => {
        const x = (j + h(i, j)) / 6;
        d.dot(move(curve(x, i), 0, 0.16 * sin(spin + i + j) + v * 0.87), 0.117, hue, p * (1 - u * 0.9 + arc(v) * 0.83), F.drop, 0, 1.41);
      });
    });
    d.parts.sun(move(hub, 0, 0.97), 0.39, arc(u) * 0.54);
    s.row((r) => {
      const foot = curve(0.3 + r.index * 0.17, 4);
      const bridge = (t: number) => path(r.g, foot, t, 0.042);
      const rise = ease((r.time + 84) / 377);
      d.parts.ribbon(bridge, 0, rise, 0.088, 0xf7d47f, 0.49 * (1 - ease((r.time - 135) / 271)), true);
      each(7, (i) => {
        const f = sat((r.time + 34 - i * 12) / 330);
        d.dot(move(bridge(f), 0.18 * sin(i * 2)), 0.095, pearl, arc(f), F.star, spin + i);
      });
      d.parts.blessing(r.g, 0.394, r.u, r.k * 0.69, 0xffffc4);
      d.scatter(r.g, r.v, pearl, F.star, 0.43, 0.73);
      r.gift(r.b, (r.time - 280) / 847);
      d.parts.plus(r.g, (r.time - 560) / 818, 'speed');
    }, 110);
  },
  // Ấn Mực Đêm
  40: (s) => {
    const { d, c, a, g, b, time, p, u, k, spin } = s;
    d.parts.shadow(g, 1.37 * p, 0.92 * p, k, true);
    d.trace((t) => path(floor(a), g, t, 0.04), 0.26, ink, k, 0, p);
    each(3, (i, x) => {
      const q = orbit(b, 0.69, x),
        age = time - i * 210;
      d.parts.ribbon((t) => path(g, q, t, 0.16), 0, u, 0.16, c, 1 - ease(age / 168), true);
      d.parts.shadow(q, 0.47, 0.43, p * (1 - ease(age / 131)));
      s.trail((t) => path(q, b, t, 0.29), 1 + age / 239, 0.19, c, k, 0.8);
      s.hit(b, age, 0.66);
    });
    const lock = ease((time - 360) / 270);
    d.ring(move(b, 0, 0.36 * (1 - lock)), 0.33 + 0.19 * (1 - lock), plum, ease((time - 210) / 179) * k, false, 0.73, spin * 0.29, 0.135);
    d.parts.shadow(b, 0.98 * lock, 0.74 * lock, arc((time - 566) / 298));
    s.hit(b, time - 630, 1.41);
  },
  // Lụa Lửa Khai Hoa
  41: (s) => {
    const { d, plus, a, dir, targets, p, u, v, k, spin, c } = s;
    const hub = move(top(middle(targets)), -dir * 0.58, 0.13);
    each(10, (i, x) => {
      const angle = x + 0.11 * spin + 0.049 * sin(spin + i);
      const curve = (f: number) => orbit(hub, p * (0.12 + (0.21 + (0.336 + 0.144 * h(i, 1)) * u) * arc(f)), angle + 0.62 * f + 1.9 * (1 - u));
      d.parts.ribbon(curve, 0, p, 0.087 + 0.067 * u, c, k, true);
      const tip = curve(0.5);
      d.fire(tip, 0.23, (0.21 + 0.117 * h(i, 6)) * arc((s.time + 655 - i * 19) / 953), k, 0.53 * cos(x));
      d.dot(move(tip, 0, 0.21 * v), 0.14, gold, k, F.ember, i + spin);
    });
    s.row((r) => {
      const ready = ease((r.time + 571) / 297) * (1 - ease(r.time / 177));
      d.dot(r.g, 0.73, 0x672921, ready * 0.47, F.petal, -0.27, 0.47);
      if (plus) d.dot(move(r.g, 0, 0.142), 0.144, gold, ready, F.ember);
      const petal = (f: number) => path(hub, r.b, f, 0.24);
      r.trail(petal, r.u + r.v * 2, 0.167, c, r.k);
      d.fire(r.g, 0.61, 0.88 * arc((r.time + 96) / 378));
      r.hit();
      if (plus) r.trail((t) => path(r.b, a, t, 0.58), (r.v - 0.14) * 1.73, 0.12, gold, r.k);
    });
    if (plus) {
      s.bloom(a, 0.23 * arc((v - 0.55) * 2.22), mint);
      s.gift(a, (v - 0.63) * 2.7);
    }
  },
  // Rạp Xiếc Thủy Triều
  42: (s) => {
    const { d, a, dir, targets, party, p, u, v, time, spin } = s;
    const hub = middle(targets),
      base = move(floor(a), 0.4 * dir);
    const way = (f: number) => move(path(move(base, 0, 0.46), top(hub), f), 0, 0.16 * sin(f * PI * 3));
    const q = way(u);
    d.parts.sheet(base, 0.55, p, 1 - u);
    d.dot(floor(q), 0.542 - 0.15 * arc(u), 0x2b496a, 0.414 * p * (1 - u), F.disc, 0, 0.41);
    each(19, (i, x) => {
      const t = sat((time + 68 - h(i, 4) * 51) / 308);
      d.dot(orbit(top(hub), 0.32 + 0.23 * t, x), 0.104, pearl, arc(t), F.drop, x, 1.49);
    });
    each(3, (i) => {
      const z = way((i + 1) / 4);
      each(19, (_, x) => d.dot(orbit(z, 0.34, x + 0.14 * spin), 0.116, pearl, p * (1 - ease((u - (i + 1) / 4) * 4)), F.bubble, x));
    });
    d.parts.crest(floor(q), dir * 1.69, p * (0.44 + 0.44 * u), u, 0.87 * (1 - ease(time / 390)));
    d.parts.bubble(move(q, 0, -0.46 * (1 - p)), 0.31 + 0.078 * arc(u), 1 + 0.13 * sin(u * PI * 6), 1 - ease((time + 120) / 135));
    s.row((r) => {
      const drop = ease((r.time + 239) / 239);
      const lip = path(top(hub), r.g, drop, 0.21);
      d.wave(lip, 0.21 + 0.17 * drop, 0.47 * drop, 0.68 * (1 - ease(r.time / 204)));
      r.hit(r.g);
    }, 108);
    party.forEach((friend, i) => {
      const t = (v - 0.21 - i * 0.05) * 1.83;
      const lens = move(friend, dir * 0.246, 0.186);
      s.trail((f) => path(hub, lens, f, 0.45), t, 0.102, blue, 1 - ease((t - 0.73) / 0.48));
      d.parts.bubble(lens, 0.302, 1, 0.65 * arc(t - 0.47));
      s.gift(friend, t - 0.58, true, dir * 0.26);
      const lock = arc((v - 0.59 - i * 0.04) * 3.01);
      d.parts.ribbon((f) => orbit(lens, 0.167, f * tau), 0, 1, 0.026, 0xffc148, lock, false, 'LIGHT');
      each(4, (_, x) => d.stroke(orbit(lens, 0.139, x), orbit(lens, 0.224, x), 0.024, pearl, lock));
    });
  },
  // Bão Điện Đại Dương
  43: (s) => {
    const { d, targets, p, time, spin, ms, accent, dir } = s;
    const cloud = s.sky(),
      count = targets.length;
    const last = time - (count - 1) * 120;
    const width = Math.max(1.93, 1.03 + 1.74 * Math.max(...targets.map((t) => Math.abs(t.x - cloud.x))));
    const breakUp = ease((last - 115) / 740);
    const flash = Math.max(...targets.map((_, i) => arc((time + 76 - i * 120) / 213)));
    const swell = arc((ms - 610) / 630);
    d.parts.cloud(cloud, width, 1.01 + 0.15 * swell, 0.96 * (1 - breakUp), 0.79 * flash + 0.12 * swell, p);
    // Local billows condense in place. Only their tops lift when the storm breaks.
    each(5, (i) => {
      const q = move(cloud, (i - 2) * width * 0.138, 0.102 * cos(i * 3) + 0.21 * breakUp);
      const puff = ease((ms - 46 * Math.abs(i - 2)) / 535);
      const dissolve = 1 - ease((last - 242 - 63 * (i % 3)) / 763);
      d.parts.cloud(q, width * 0.42, 0.81 - 0.37 * breakUp, 0.72 * puff * dissolve, flash * 0.67, puff, i * 9.7 + 2);
      const pulse = arc((ms - 427 - i * 123) / 431);
      d.bolt(move(q, -0.174, 0.034), move(q, 0.168, -0.06), 0.016, pulse * 0.66);
    });
    // Rain identifies the columns before they rise. No water travels through the actors.
    s.row((r) => {
      const age = r.time,
        z = move(r.g, 0, 0.02);
      const peak = move(cloud, r.b.x - cloud.x, -0.042);
      const wet = ease((ms - 368) / 675),
        drain = 1 - ease((age - 263) / 952);
      const rain = arc((ms - 535) / 1200);
      each(Math.ceil(d.env.quality * 16), (i) => {
        const fall = (ms * 0.0023 + h(i, 4 + r.index)) % 1;
        const q = move(path(peak, z, fall), 0.69 * (h(i, 1) - 0.5), 0, 0.23 * sin(i));
        d.dot(q, 0.038, blue, 0.77 * arc(fall) * rain, F.drop, 0, 2.21);
      });
      d.parts.sheet(z, (0.22 + 0.31 * wet) * (0.55 + 0.45 * drain), wet, wet * drain * 0.83);
      const grow = ease((age + 866) / 661),
        collapse = 1 - ease((age - 61) / 418);
      const height = (0.94 + 0.046 * sin(3 * spin)) * grow * collapse;
      waterspout(d.parts, z, height, grow * collapse, arc((age + 48) / 229), r.index);
      each(Math.ceil(d.env.quality * 23), (i, x) => {
        const t = (h(i, 2 + r.index) + r.ms * 0.00157) % 1;
        const angle = x + t * 1.3 + spin * 0.37;
        const radius = 0.245 + 0.148 * t * t;
        const q = move(z, radius * cos(angle), height * (0.61 + 0.36 * t) + 0.139 * arc(t), 0.234 * sin(angle));
        d.dot(q, 0.041 + 0.039 * h(i, 3), i % 3 ? blue : pearl, grow * collapse * arc(t), F.drop, 0.32 * sin(x), 1.4);
      });
      if (s.plus && r.index === 0) {
        // The preview explicitly supplies a wet first target. The rest of the row stays dry.
        const side = move(r.b, -dir * 0.45, 0.27);
        const pull = ease((age + 116) / 116);
        const drop = path(side, z, pull, 0.063);
        d.dot(drop, 0.264, 0x236ac3, wet * (1 - pull), F.drop);
        d.dot(move(drop, 0, 0.02), 0.166, 0x7de6f9, wet * (1 - pull), F.drop);
        const close = ease((age + 42) / 99),
          fade = 1 - ease((age - 136) / 276);
        const rim = (t: number) => move(orbit(z, 0.437, t * tau, true), 0, 0.071 + 0.021 * sin(107 * t + spin * 5));
        d.parts.ribbon(rim, 0, close, 0.052, accent, fade, false, 'LIGHTNING');
        each(7, (i) => d.bolt(rim(i / 7), rim((i + 1) / 7), 0.013, 0.81 * fade, sat(close * 7 - i), accent));
      }
      const strike = ease((age + 94) / 94);
      d.bolt(peak, move(z, 0, 0.19), 0.013 + 0.035 * strike, (0.54 + strike * 0.5) * (1 - ease(age / 222)), strike, accent);
      r.hit(z, age, 0.81, accent);
      d.wave(z, 0.31 + 0.13 * ease(age / 285), 0.29 * arc((age + 28) / 327), 0.49);
      d.scatter(z, age / 788, blue, F.drop, 0.58, 0.81, 32);
      const ripple = sat((age - 201) / 913);
      d.ring(z, 0.25 + 0.35 * ease(ripple), blue, 0.56 * arc(ripple), true, 0.98, 0, 0.047 * (1 - 0.77 * ripple));
    }, 120);
  },
};
