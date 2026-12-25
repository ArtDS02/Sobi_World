// Follow-up acts. Only run on a separately confirmed event, never on a speculative cast.
import { floor, top, middle, type Score } from './cue';
import { F, cos, PI, ease, arc, move, path, orbit, each, ink, pearl, gold, mint, blue, plum } from './paint';

export const trigger: Record<number, Score> = {
  // Phân Thân Bóng Đêm
  1: (s) => {
    const { c, a, b, u, v, k, d } = s;
    d.dot(floor(a), 1, ink, k, F.smoke, 0, 0.36);
    s.trail((t) => path(a, b, t, -0.29), u + v, 0.25, c, k, 0.84);
    s.hit();
  },
  // Tích Điện
  4: (s) => {
    const { c, a, b, p, u, v, k, d } = s;
    d.ring(a, 0.38 * p, c, k);
    d.bolt(a, b, 0.045, k, u);
    d.scatter(a, v, c, F.streak);
  },
  // Quá Tải
  6: (s) => {
    const { a, u, v, k, d } = s;
    s.mist(move(a, 0, 0.52 * u), 0.92, k, pearl);
    d.dot(move(a, 0, 0.45 - 0.66 * v), 0.29, blue, u * k, F.shard, PI);
  },
  // Giáp Gai
  7: (s) => {
    const { c, a, g, dir, u, k, d } = s;
    each(3, (i) => d.dot(move(floor(a), dir * 0.19 * (i + 1), 0.12 * s.p), 0.24 * s.p, c, k * (1 - u), F.shard, -dir * 0.48, 1.88));
    each(7, (i) => d.dot(move(path(floor(a), g, i / 6), 0, 0.17), 0.22, c, ease(u * 2 - i / 6) * k, F.shard, -dir * 0.61, 1.94));
    s.hit(g);
  },
  // Luống Gai Ngầm
  9: (s) => {
    const { g, u, v, k, d } = s;
    s.bloom(g, 0.33 * u * k, plum);
    d.scatter(g, v, plum, F.smoke, 0.48, 0.53);
  },
  // Hạt Lửa Ngủ
  10: (s) => {
    const { b, g, u, v, k, d } = s;
    d.dot(b, 0.22 * s.p, gold, k * (1 - u), F.petal, s.spin, 1.24);
    s.bloom(b, (0.09 * s.p + 0.37 * u) * k, gold);
    d.fire(g, 0.41, 0.55 * arc(u));
    s.gift(b, v);
  },
  // Ấn Chắn Đôi
  11: (s) => {
    const { c, a, g, u, k, d } = s;
    d.stroke(g, floor(a), 0.066, c, k);
    s.trail((t) => path(g, floor(a), t), u, 0.18, pearl, k);
  },
  // Cầu Gai Độc
  14: (s) => {
    const { a, b, u, v, k, d } = s;
    const q = path(a, b, u, 0.48);
    d.dot(q, 0.35, plum, k, F.bubble);
    d.scatter(b, v, plum, F.smoke);
  },
  // Miệng Lò Tí Hon
  17: (s) => {
    const { c, a, b, p, u, k, time, d } = s;
    each(2, (i) => {
      const q = move(a, (i - 0.5) * 0.27);
      d.dot(q, 0.19 * p, c, k * (1 - u), F.shard, i + 0.7, 1.53);
      d.gleam(q, 0.28, gold, p * k);
      s.trail((t) => path(q, b, t, i * 0.25), u, 0.13, c, k);
    });
    s.hit(b, time, 0.78);
  },
  // Đế Khiên Tích Nộ
  25: (s) => {
    const { b, g, u, v, k, d } = s;
    d.scatter(b, u, blue, F.shard);
    d.dot(path(b, g, u), 0.19, gold, k, F.drop);
    d.gleam(g, 0.38, gold, arc(v));
  },
  // Lời Hẹn Phản Đòn
  26: (s) => {
    const { c, a, b, u, v, k } = s;
    s.d.ring(a, 0.54 - 0.29 * s.p, c, k * (1 - u), false, 0.69, s.spin, 0.061);
    s.trail((t) => path(a, b, t, 0.53), u + v, 0.19, c, k, 0.72);
    s.hit();
  },
  // Điểm Hẹn
  28: (s) => {
    const { c, b, u, v, k, spin, d } = s;
    d.ring(b, 0.35, c, k, false, 0.56 + 0.44 * u, spin, 0.086);
    d.scatter(b, v, c, F.ember);
  },
  // Hạt Phép Hẹn Giờ
  31: (s) => {
    const { c, b, u, k, spin, d } = s;
    d.dot(b, 0.24 * s.p, c, 1 - u, F.ember, spin);
    d.ring(b, 0.26, c, k, false, 0.26 * s.p + 0.74 * u, spin, 0.065);
    s.hit();
  },
  // Đèn Trông Đêm
  36: (s) => {
    const { b, party, u, v, k, spin, d } = s;
    d.dot(path(top(middle(party)), b, u, 0.24), 0.26, gold, k, F.petal, spin);
    s.gift(b, v);
  },
  // Thành Đồng Bất Diệt
  45: (s) => {
    const { b, u, v, k, spin, d } = s;
    d.dot(b, 0.61, blue, k, F.shard, PI * u);
    d.ring(b, 0.42, gold, k, false, 1, spin, 0.059);
    d.scatter(b, v, blue, F.shard);
  },
  // Đại Thụ Hộ Mệnh
  49: (s) => {
    const { g, p, u, v, k, d } = s;
    for (const side of [-1, 1]) {
      const half = (t: number) => move(orbit(g, 0.454, PI * 0.5 + side * (t * 1.86 + 0.81 * v), true), side * v * 0.27, 0.26 * arc(v));
      d.parts.ribbon(half, 0, p, 0.092, 0xb49743, k);
      d.dot(half(1), 0.145, mint, k * p, F.leaf, side * v * 4);
    }
    d.parts.ward(s.b, 0.405, u, k * 0.61, 0xb3ce5c);
    d.scatter(g, v, mint, F.leaf);
  },
  // Bong Bóng Giữ Mưa
  60: (s) => {
    const { b, g, u, v, d } = s;
    d.dot(b, 1.19, blue, 1 - u, F.bubble);
    d.scatter(g, v, blue, F.drop, 0.39, 0.89);
    s.gift(b, v);
  },
  // Bấc Lửa Hai Đầu
  61: (s) => {
    const { g, u, k, d } = s;
    each(2, (_, x) => d.fire(move(g, 0.5 * cos(x) * (1 - u)), 0.34, 0.52 * k));
    s.hit(g);
  },
  // Rễ Chia Ngọt
  62: (s) => {
    const { a, b, p, u, v, k, d } = s;
    d.vine((t) => path(a, b, t, -0.28), p, k);
    d.dot(path(a, b, u, -0.28), 0.22, mint, k, F.drop);
    s.gift(b, v);
  },
  // Cột Thu Lôi
  63: (s) => {
    const { a, b, time, d } = s;
    const tip = top(a);
    d.parts.steel(move(tip, 0, -0.24), 0.067, 0.34 * s.p, 0, s.k);
    d.bolt(move(tip, -0.25), move(tip, 0.25), 0.024, s.k * s.p);
    d.gleam(tip, 0.42, s.c, s.p * s.k);
    each(2, (i) => {
      const age = time - i * 210;
      d.bolt(move(top(a), i * 0.21), b, 0.041, 1 - ease(age / 180), ease(1 + age / 120));
      s.hit(b, age, 0.77 + i * 0.21);
    });
  },
  // Địa Tầng Mỏng
  64: (s) => {
    const { c, g, u, k, d } = s;
    each(3, (_, x) => d.rock(orbit(g, 0.33, x, true), 0.23, c, x, 1 - u, k));
    s.hit(g);
  },
  // Kính Hứng Ban Mai
  66: (s) => {
    const { c, b, u, v, k, d } = s;
    d.ring(b, 0.42 * (1 - u), gold, k);
    d.scatter(b, v, c, F.shard);
    d.gleam(b, 0.27, gold, k);
  },
  // Đèn Mực Tắt Dần
  67: (s) => {
    const { b, u, k, spin, d } = s;
    s.gift(b, 0.83 * u);
    d.dot(move(b, 0, 0.55 * u), 0.51, ink, k, F.smoke, spin);
  },
  // Vòng Khuyết Năng Lượng
  68: (s) => {
    const { c, b, u, k, spin, d } = s;
    d.ring(b, 0.41 * k, c, k, false, 0.69 + 0.31 * u, spin);
    d.dot(move(b, 0.44 * (1 - u)), 0.19, blue, k, F.drop);
  },
  // Triều Chôn Tiếng
  78: (s) => {
    const { c, b, u, v, k, d } = s;
    each(2, (_, x) => d.dot(move(b, 0.32 * cos(x) * (1 - u)), 0.46, c, k, F.bubble));
    d.scatter(b, v, ink, F.drop);
  },
  // Lồng Đèn Tàn Bấc
  82: (s) => {
    const { c, a, b, u, v, k, d } = s;
    d.scatter(a, u, c, F.shard);
    s.trail((t) => path(a, b, t, 0.21), u + v, 0.18, gold, k);
    s.hit();
  },
  // Gai Mọc Trong Khiên
  84: (s) => {
    const { c, b, u, k, d } = s;
    d.ring(b, 0.42, blue, k, false, 1 - 0.5 * u);
    each(5, (_, x) => d.dot(orbit(b, 0.45, x * 0.5), 0.17, c, u * k, F.shard, x * 0.5));
  },
  // Lưới Điện Rò
  89: (s) => {
    const { b, u, k, d } = s;
    d.dot(move(b, 0.34 * (1 - u)), 0.27, blue, k, F.drop);
    d.bolt(top(b), b, 0.055, k, u);
    s.hit();
  },
  // Nấm Mồ Của Đá
  93: (s) => {
    const { c, g, u, k, d } = s;
    d.ring(g, 0.52, c, k, true);
    each(3, (_, x) => d.rock(orbit(move(g, 0, 0.41 * u), 0.31, x, true), 0.16, c, x, u, k));
    s.hit();
  },
  // Bậc Đá Lùi
  94: (s) => {
    const { c, g, dir, u, v, k, d } = s;
    d.rock(move(g, -dir * 0.47 * u), 0.41, c, 0, 0.28, k);
    d.scatter(g, v, c, F.shard);
  },
  // Xích Giữ Lời Thề
  98: (s) => {
    const { c, a, g, u, k, d } = s;
    each(10, (i) => d.ring(path(g, floor(a), i / 9), 0.089, i < 10 * u ? gold : c, k));
    s.trail((t) => path(g, floor(a), t), u, 0.13, gold, k);
  },
  // Bình Minh Sai Hẹn
  100: (s) => {
    const { b, u, v, k, d } = s;
    d.dot(move(b, 0, 0.44 * (1 - u)), 0.18, mint, k, F.drop);
    s.gift(b, v);
  },
  // Hào Quang Sứt Mép
  101: (s) => {
    const { c, b, u, v, k, spin, d } = s;
    d.ring(b, 0.33 + 0.38 * u, c, k, false, 0.82, spin, 0.089);
    d.scatter(b, v, gold, F.star);
  },
  // Thánh Đường Không Bóng
  102: (s) => {
    const { b, u, v, d } = s;
    d.dot(b, 0.39, ink, 1 - u, F.shard);
    d.scatter(b, v, ink, F.shard);
  },
  // Bóng Đổ Muộn
  103: (s) => {
    const { b, mate, u, v, k, time } = s;
    s.d.parts.shadow(floor(mate), 0.98 * s.p, 0.56 * s.p, (1 - u) * 0.87, true);
    s.trail((t) => path(mate, b, t, -0.25), u + v, 0.23, ink, k);
    s.hit(b, time, 0.72);
  },
  // Tấm Màn Không Chủ
  106: (s) => {
    const { c, a, b, u, k, spin, d } = s;
    d.dot(path(a, b, u), 1, ink, k, F.smoke, spin, 1.4);
    s.trail((t) => path(b, a, t, 0.29), u, 0.14, c, k);
  },
  // Tiếng Vọng Bỏ Quên
  108: (s) => {
    const { c, b, u, k, time, spin, d } = s;
    d.ring(b, 0.37 * (1 - u), c, k, false, 1, spin, 0.094);
    s.hit(b, time, 0.69);
  },
  // Chỗ Trống Giữa Hai Nhịp
  109: (s) => {
    const { c, b, u, v, k, d } = s;
    d.dot(b, 0.66, ink, k, F.shard, 0, 1.36);
    d.dot(move(b, 0, 0.46 * (1 - u)), 0.22, c, k);
    d.ring(b, 0.31, pearl, arc(v));
  },
  // Đáy Bình Không Đầy
  110: (s) => {
    const { c, b, u, v, k, d } = s;
    d.ring(b, 0.24, c, k, true);
    d.dot(move(b, 0, -0.32 + 0.64 * u), 0.23, blue, k, F.drop);
    s.gift(b, v, true);
  },
  // Gương Sắt Mặt Trăng
  116: (s) => {
    const { c, a, b, k, ms, d } = s;
    d.scatter(a, ms / 390, c, F.shard);
    d.parts.steel(move(a, 0, 0.22), 0.14, 0.33 * s.p, s.spin, 1 - ease((ms - 334) / 156));
    s.trail((t) => path(a, b, t, 0.28), (ms - 360) / 230, 0.21, ink, k);
    s.hit(b, ms - 590);
  },
  // Sóng Vỗ Về
  129: (s) => {
    const { b, g, u, v, k, d } = s;
    d.ring(g, 0.51, blue, k, true, 0.58 + 0.42 * u);
    d.wave(g, 0.37, 0.32 * arc(u), k);
    s.gift(b, v);
  },
  // Xung Khe Nứt
  132: (s) => {
    const { c, b, u, v, k, spin, d } = s;
    d.dot(move(b, 0, 0.48 * (1 - u)), 0.22, gold, 1 - v, F.shard);
    d.ring(b, 0.29 * k, c, k, false, 0.83, spin);
  },
};
