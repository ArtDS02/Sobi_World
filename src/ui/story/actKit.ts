// The actions shared by the short films, on top of the stage (stageKit): paw prints, falling drops, swimming fish, sparks, the glowing
// thread and the four notes, a creature striking. A film picks what it needs; names are the film's own picture names.
import { abs, cap, cos, ease, floor, lerp, PI, sin } from './painter';
import type { Stage } from './stageKit';

export const GOLD = '#ffda73';
export const ICE = '#7deaff';
export const PURPLE = '#bf7aff';
export const MINT = '#9dff85';
export const ORANGE = '#ff8346';
export const ROSE = '#ff927d';
/** The light of each element's shard, in the order the zones were freed in the story (E01 to E08). */
export const SHARD_LIGHT = [MINT, ORANGE, ICE, '#ffe3ac', '#efc282', '#a9c5ff', PURPLE, '#fff191'] as const;

export function createActs(k: Stage) {
  /** Paw prints appearing one after another; `three` = three walkers who end up in one line. */
  function steps(x: number, y: number, n: number, dx: number, dy: number, tempo = 0.53, three = false) {
    for (let r = 0; r < (three ? 3 : 1); r++) {
      for (let l = 0; l < n; l++) {
        const shown = k.e(0.3 + l * tempo + r * 0.17, 0.56 + l * tempo + r * 0.17);
        const xx = x + dx * l + (l % 2 ? 10 : -10) + r * 88 * Math.max(0, 1 - l / 5);
        const yy = y + l * dy + r * 15;
        const rad = (19 + r * 6) * (1 - l * 0.041);
        k.dot(xx, yy, rad, '#441f18', 0.46 * shown, rad * 0.59);
        for (let a = -1; a < 2; a++) k.dot(xx + a * rad * 0.78, yy - rad * (1 - 0.26 * abs(a)), rad * 0.28, '#4a2819', 0.51 * shown, rad * 0.235);
        k.glow(xx, yy, rad * 3, GOLD, k.pulse(0.5 + l * tempo + r * 0.17));
      }
    }
  }
  /** A drop of water falling to x, y between two seconds of the shot. */
  function drop(x: number, y: number, a: number, b: number) {
    const v = k.e(a, b);
    const yy = y - 380 * (1 - v);
    k.dot(x, yy, 14, ICE, 0.88 * (1 - v ** 12), 19);
    k.star(x - 3, yy - 4, 10, ICE, 1 - v ** 12);
  }
  function swim(name: string, x: number, y: number, w: number, speed: number, phase: number) {
    const { t, d, still } = k.clock();
    const time = still ? d * 0.46 : t;
    const cycle = time * 0.94 + phase;
    k.cutout(name, x + speed * time + 2.4 * sin(cycle), y + 7.2 * sin(cycle) + 3.4 * sin(time * 0.45 + phase), w, 0.0175 * cos(cycle) + 0.006 * sin(time * 2.2 + phase));
  }
  /** Five fish of one kind swimming together. */
  function school(name: string, x: number, y: number, speed: number, size = 1) {
    const places = [[0, 0, 100], [-130, -69, 87], [-170, 49, 92], [-280, -28, 92], [-380, 52, 76]] as const;
    places.forEach(([xx, yy, w], j) => swim(name, x + xx * size, y + yy * size, w * size, speed - 0.9 * j, 1.07 * j));
  }
  /** Lights rising in a circle around x, y. */
  function sparks(x: number, y: number, c = GOLD, strength = 0.7, r = 212) {
    const { s, still } = k.clock();
    if (still) return;
    for (let j = 0; j < 22; j++) {
      const a = (s * 0.33 + j * 0.415) % 1;
      const h = j * 4.1 + a * 1.3;
      k.star(x + r * cos(h) * (0.5 + a * 0.61), y + r * sin(h) * (0.5 + a * 0.61) - 74 * a, 3 + (j % 6), c, strength * sin(PI * a));
    }
  }
  /** A thread of light from x, y to ex, ey with a bead running along it. */
  function strand(x: number, y: number, ex: number, ey: number, c = PURPLE, a = 1, bend = 60, width = 5) {
    if (a <= 0) return;
    const { s } = k.clock();
    const w0 = Math.min(width * 0.6, 5);
    const x1 = lerp(x, ex, 0.34);
    const x2 = lerp(x, ex, 0.66);
    const y1 = y + bend * 0.74 + k.wave(1.5) * 9;
    const y2 = ey - bend * 0.61;
    const v = (s * 0.24 + 0.18) % 1;
    const h = 1 - v;
    const b = 3 * v * h;
    k.draw(a, (ctx) => {
      ctx.globalCompositeOperation = 'screen';
      for (const [ww, aa] of [[9, 0.045], [4, 0.085], [2, 0.12], [0.72, 0.43]] as const) {
        ctx.save();
        ctx.globalAlpha *= cap(aa);
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.bezierCurveTo(x1, y1, x2, y2, ex, ey);
        ctx.lineWidth = w0 * ww;
        ctx.lineCap = 'round';
        ctx.strokeStyle = c;
        ctx.stroke();
        ctx.restore();
      }
      k.glow(x * h ** 3 + b * (x1 * h + x2 * v) + ex * v ** 3, y * h ** 3 + b * (y1 * h + y2 * v) + ey * v ** 3, w0 * 12, c, 0.51 * sin(v * PI));
    });
  }
  /** Dau's four notes, one after another from second `at` of the shot. */
  function notes(x: number, y: number, at: number, dx = 98, c = GOLD, offsets: readonly number[] = [0, 0.54, 0.87, 1.44], scale = 1) {
    const rise = [0, -52, -29, 21];
    const { t, still } = k.clock();
    offsets.forEach((offset, j) => {
      const yy = y + rise[j]! * scale;
      const since = t - at - offset;
      if (since < 0) return;
      const a = (still ? 0.85 : 0.26 + 0.74 * Math.exp(-(((since - 0.18) / 0.34) ** 2))) * (1 - ease(since, 2.4, 3.3));
      k.star(x + dx * j, yy, 17 * scale, c, a);
      k.glow(x + dx * j, yy, 85 * scale, c, a);
      if (j) strand(x + dx * (j - 1), y + rise[j - 1]! * scale, x + dx * j, yy, c, 0.55 * a, 12, 2);
    });
  }
  /** A creature rising and striking three times. */
  function swing(name: string, x: number, y: number, w: number, first = 1.1) {
    const b = [0, 0.75, 1.5].reduce((sum, j) => sum + k.pulse(first + j, 0.145), 0);
    k.live(name, x, y - 31 * b, w, -0.08 * b);
  }

  const darken = (a = 0.35) => k.tint('#150c31', a);
  /** Branch of the big tree in the upper left corner, sliding in, with its leaves (pictures `branch`, `leaf`). */
  function treeCorner() {
    const p = k.progress();
    k.cutout('branch', 192 - p * 186, 246, 729, 0.02 * k.wave(1));
    k.leaves(5);
  }
  /** The black stone, humming (picture `pebble`). */
  function pebble(x: number, y: number, w: number, a: number) {
    k.standing('pebble', x, y, w, 0.025 * k.wave(3), a);
    k.glow(x, y - w * 0.48, w, PURPLE, a * (0.6 + 0.2 * k.wave(4)));
  }
  /**
   * The reward of a freed zone, `n` from 1 to 8: its shard rises over the painting `back` (picture `elem`), with the zone's own
   * `item` under it, and the black stone answers.
   */
  function prize(n: number, back: string, item = '') {
    const p = k.progress();
    const c = SHARD_LIGHT[n - 1]!;
    const x = 675 + 55 * p;
    const y = 400 - 76 * k.e(0.6, 2.46) + 8 * k.wave(2);
    const v = k.e(0.35, 1.76);
    k.frame(back, 1.18, 777, 440, 0.1, -70);
    darken(0.43);
    if (item) k.cutout(item, x, 635, n === 3 ? 178 : 352, 0.09 * k.wave(1));
    k.glow(x, y, 362, c, 0.71 * v);
    const w = 160 * v;
    k.glow(x, y, w * 1.27, c, v * 0.9);
    k.cutout('elem', x, y + w * 0.49, w, 0, v);
    k.star(x + w * 0.26, y - w * 0.34, 11, c, v * (0.6 + 0.39 * k.wave(3, x)));
    sparks(x, y, c, v);
    const h = k.e(1.2, 2.31);
    pebble(1077, 524, 163, h);
    k.glow(1077, 451, 234, PURPLE, h * (0.68 + 0.2 * k.wave(4)));
    notes(946, 269, 2.2, 90, PURPLE, [0, 0.54, 0.87, n === 1 ? 1.57 : 1.14]);
  }
  /** One walker on the road: the pictures `<who>_idle`, `_walk1`, `_walk2`. */
  function march(who: string, x: number, y: number, w: number, travel: number) {
    const { s, still } = k.clock();
    const pose = (['idle', 'walk1', 'idle', 'walk2'] as const)[still ? 0 : floor(s * 6) % 4]!;
    k.standing(`${who}_${pose}`, x + travel * k.progress(), y, w);
  }
  /** A flock in a loose line flying at `speed` pixels a second. */
  function swarm(name: string, n: number, x: number, y: number, w: number, speed: number, spread: number) {
    const { t, s, still } = k.clock();
    for (let j = 0; j < n; j++) k.floating(name, x + (still ? 1.75 : t) * speed - j * w * 0.86, y + spread * sin(j * 1.75 + s * 1.07), w * (1 - 0.08 * (j % 4)), 0.022 * k.wave(1.45, j));
  }
  /** `n` creatures of `names` in a loose row facing left, starting from the name number `from`. */
  function crowd(names: readonly string[], x: number, y: number, n: number, span: number, mask: string, from = 0) {
    for (let j = 0; j < n; j++) k.live(names[(from + j) % names.length]!, x + j * span, y + (j % 2) * 68 + 18 * k.wave(2, j), span * 0.93, 0.024 * k.wave(3, j), 1, true, mask);
  }
  /** Three little ones side by side. */
  function huddle(name: string, x: number, y: number, w: number) {
    for (let j = 0; j < 3; j++) k.live(name, x + j * w * 0.77, y + (j % 2) * 20, w - j * 6, 0, 1, true);
  }
  /** A butterfly beating its wings. */
  const flight = (name: string, x: number, y: number, w: number) => k.floating(name, x, y, w * (0.74 + 0.26 * k.wave(15)), k.wave(2) * 0.14);
  /** A grain of corn catching the light. */
  function seed(x: number, y: number, r: number, a = 1) {
    k.dot(x, y, r * 1.1, '#8f4b25', a, r * 0.77);
    k.dot(x, y - r * 0.1, r, '#ffbf3c', a, r * 0.65);
    k.dot(x - r * 0.27, y - r * 0.33, r * 0.53, '#fff6a6', a, r * 0.2);
    k.glow(x, y, r * 3, GOLD, a * 0.42);
  }
  function rain() {
    const { s, still } = k.clock();
    if (still) return;
    k.draw(1, (ctx) => {
      ctx.strokeStyle = '#cff6ff82';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let j = 0; j < 66; j++) {
        const x = (j * 176.76 - s * 119 + 4000) % 1810;
        const y = ((s * 691 + j * 73.6) % 1050) - 41;
        ctx.moveTo(x, y);
        ctx.lineTo(x - 6, y + 31);
      }
      ctx.stroke();
    });
  }
  /** A picture lying on the ground, seen from the camera's low angle. */
  const lying = (name: string, x: number, y: number, w: number, squash = 0.36) =>
    k.draw(1, (ctx) => {
      ctx.translate(x, y);
      ctx.scale(1, squash);
      k.cutout(name, 0, 0, w);
    });
  /** Shard `n` (1 to 8) as a round token, `w` wide around x, y (pictures `gem1` to `gem8`). */
  function gem(n: number, x: number, y: number, w: number, a = 1) {
    const c = SHARD_LIGHT[n - 1]!;
    k.glow(x, y, w * 1.27, c, a * 0.9);
    k.cutout(`gem${n}`, x, y + w * 0.49, w, 0, a);
    k.star(x + w * 0.26, y - w * 0.34, 11, c, a * (0.6 + 0.39 * k.wave(3, x)));
  }
  /** The ring of eight sockets on the great gate, turned by `turn`; the first `filled` hold their shard, one after another from `from`. */
  function seal(filled: number, turn = 0, from = -10) {
    const [x, y] = [800, 410];
    k.ring(x, y, 221, GOLD, 0.4, 1, 4);
    k.ring(x, y, 206, ICE, 0.27, 1, 2);
    for (let j = 0; j < 8; j++) {
      const a = (j * PI) / 4 + turn - PI / 2;
      const [v, w] = [x + 215 * cos(a), y + 215 * sin(a)];
      k.dot(v, w, 52, '#130e24', 0.87);
      k.ring(v, w, 53, '#ffd486', 0.95, 1, 4);
      if (j < filled) gem(j + 1, v, w, 86, k.e(from + 0.4 * j, from + 0.4 * j + 0.42));
    }
    k.dot(x, y, 83, '#0b1234', 0.74);
    k.ring(x, y, 82, GOLD, 0.81, 1, 4);
  }

  return { steps, drop, swim, school, sparks, strand, notes, swing, darken, treeCorner, pebble, prize, march, swarm, crowd, huddle, flight, seed, rain, lying, gem, seal };
}
