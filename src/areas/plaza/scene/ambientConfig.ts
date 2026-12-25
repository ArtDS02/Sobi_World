// The numbers of the plaza's living details (design px, ms, 0..1): clouds, water, the fountain, the portal,
// butterflies, signs, lamps and sparkles. Looks only; where things stand is the layout.
export const PLAZA_AMBIENT = {
  clouds: {
    /** Cloud art ids (manifest rows), drifting right and wrapping round. */
    ids: ['env_cloud_a', 'env_cloud_b', 'env_cloud_c', 'env_cloud_d', 'env_cloud_e', 'env_cloud_f', 'env_cloud_g'],
    /** Band of the frame they float in (fraction of the frame height). */
    band: { from: 0.02, to: 0.15 },
    /** Depth band of each cloud (cycled): 0 far, 1 mid, 2 near. */
    layer: [0, 2, 1, 0, 2, 0, 1],
    /**
     * Per depth band (far, mid, near): px per second, on-screen width (design px), alpha, and where in the sky band it floats
     * (0 top .. 1 bottom). Far clouds are small, pale and slow; near ones big and at least twice as fast (parallax).
     */
    layers: [
      { speed: 4.5, width: 150, alpha: 0.72, at: 0.15 },
      { speed: 7.5, width: 195, alpha: 0.85, at: 0.5 },
      { speed: 11.5, width: 250, alpha: 0.95, at: 0.85 },
    ],
    depth: -8_900,
  },
  water: {
    /** Foam puffs along the shore: how many per row, how far a puff creeps, how long one wave takes. Two rows: far, near. */
    waves: 9,
    travel: 14,
    periodMs: 3200,
    /** Per row (far, near): puff width (design px), peak alpha, period stretch, how far inside the rim (design px). */
    rows: [
      { width: 34, alpha: 0.42, stretch: 1.35, inset: 22 },
      { width: 52, alpha: 0.7, stretch: 1, inset: 6 },
    ],
    color: 0xffffff,
    /** Water glints (four-point stars; they only twinkle at "full"). */
    sparkles: 7,
    sparkleColor: 0xffffff,
    sparkleWidth: 20,
    /** Where on the sea they sit: share of the water ellipse's radius (near its edge, over the painted sea). */
    glintFrom: 0.62,
    glintTo: 0.9,
    depth: -8_800,
  },
  fountain: {
    /**
     * Drops spill from the small top bowl under the cloud figure (share of the art's height from the top) in low arcs out to
     * the sides, and land in the big basin (share from the top), never over the figure.
     */
    spoutAt: 0.45,
    basinAt: 0.7,
    /** Half width of the basin a drop may land in (share of the art's width). */
    basinHalf: 0.3,
    /** A new drop every this many ms (full effects); each falls back by gravity and leaves a small ring where it lands. */
    everyMs: 190,
    speed: [55, 85] as [number, number],
    /** Spread round straight up (deg): wide, so the arcs go out to the sides. */
    spreadDeg: 58,
    /** Drops never go straight up: at least this far from vertical (deg). */
    minTiltDeg: 25,
    gravity: 380,
    color: 0x55aee2,
    /** Drop height (design px). */
    size: [18, 24] as [number, number],
    /** A deeper blue ring than the basin's water, and a light rim inside it, so it reads on the water. */
    ring: { color: 0x2f86c8, lifeMs: 760, size: [22, 52] as [number, number], squash: 0.4, alpha: 1 },
    rim: { color: 0xffffff, scale: 0.68, alpha: 0.9 },
  },
  portal: {
    glowColor: 0xb06bff,
    glowAlpha: [0.14, 0.32] as [number, number],
    /** One slow breath of the glow (4–6 s). */
    glowPeriodMs: 5000,
    /** Share of the gate's width/height the glow covers, and where its centre is (from the top). */
    glowSize: { w: 0.75, h: 0.7 },
    glowCentre: 0.45,
    /** Four-point stars swirling up round the opening: a new one every this many ms (far / pointer over the gate). */
    sparkleMs: { far: 440, near: 170 },
    sparkleLifeMs: [1900, 2600] as [number, number],
    /** Pale gold like the star on the gate's arch (reads on the violet opening); the specks beside them are lilac. */
    sparkleColor: 0xffe58a,
    moteColor: 0xe2c6ff,
    /** Star size (design px), how high it rises (px), and the swirl: radius from / to (share of the gate's width) and turns. */
    sparkleSize: [20, 30] as [number, number],
    rise: [46, 80] as [number, number],
    swirl: { from: 0.3, to: 0.1, turns: 0.75 },
    /** A soft speck now and then beside the stars (second layer). */
    moteEvery: 3,
  },
  hover: {
    /** A hovered door: a little welcome of stars rising round its art, then a steady trickle while the pointer stays. */
    welcome: 5,
    welcomeSpreadMs: 320,
    everyMs: 180,
    lifeMs: [1200, 1700] as [number, number],
    size: [22, 32] as [number, number],
    rise: [34, 60] as [number, number],
    color: 0xfff7d6,
  },
  butterflies: {
    count: 6,
    ids: ['prop_butterfly_blue', 'prop_butterfly_violet', 'prop_butterfly_orange', 'prop_butterfly_azure', 'prop_butterfly_white', 'prop_butterfly_red'],
    /** Their flight area: the garden art's bounds grown by this many px. */
    marginPx: 70,
    width: 30,
    speed: [34, 70] as [number, number],
    /** How sharply they may turn (rad/s) and how long they keep a heading (ms). */
    turnRate: 2.4,
    headingMs: [700, 1800] as [number, number],
    flapHz: 7,
  },
  signs: {
    /** A gentle sway all the time; a bigger bounce when the pointer comes over its door. */
    swayDeg: 1.2,
    swayMs: 2200,
    nearBounceDeg: 5,
    fontFamily: '"Baloo 2", system-ui, "Segoe UI", sans-serif',
    color: '#5a3a1c',
    /**
     * Where the writing goes on each sign art: the board's centre (share of the art's height from its top) and width, the
     * font size, and where the area icon sits (share of the board's width right of its centre; the plank only).
     */
    boards: {
      prop_signboard: { centre: 0.27, width: 0.86, fontPx: 18, icon: null },
      prop_plaza_sign: { centre: 0.345, width: 0.6, fontPx: 26, icon: { at: 0.29, size: 0.17 } },
    } as Record<string, { centre: number; width: number; fontPx: number; icon: { at: number; size: number } | null }>,
  },
  lamps: {
    glowColor: 0xffd48a,
    radius: 48,
    /** Glow alpha by how dark it is (the day look's `lights` 0..1): [by day, at night]. */
    alpha: [0.0, 0.62] as [number, number],
    /** A slow breath of the glow's size (amount, period); a faint flicker of its alpha only at "full" (amount, Hz, never > 3). */
    breathe: 0.12,
    breatheMs: 3600,
    flicker: 0.06,
    flickerHz: 1.6,
  },
  animals: {
    /** Idle moves: how far (px / rad), and how long one takes (ms). */
    breathe: { scale: 0.045, ms: 1500 },
    peck: { angle: 0.35, ms: 380, everyMs: [1400, 3600] as [number, number] },
    hop: { height: 9, ms: 260, everyMs: [1800, 4200] as [number, number] },
    sway: { angle: 0.05, ms: 2000 },
  },
  dust: {
    /** Sunlit specks drifting slowly over the grass (darker than the stone, so they read) and, now and then, a small glint. */
    areas: [
      { x: 0.225, y: 0.4, width: 0.07, height: 0.065 },
      { x: 0.62, y: 0.45, width: 0.12, height: 0.12 },
      { x: 0.56, y: 0.26, width: 0.13, height: 0.085 },
    ],
    everyMs: 520,
    lifeMs: [4200, 6000] as [number, number],
    moteSize: [11, 15] as [number, number],
    moteAlpha: 0.85,
    color: 0xffeaa6,
    /** Every this-many-th speck is a glint instead. */
    sparkEvery: 4,
    sparkSize: [17, 23] as [number, number],
    sparkColor: 0xffd56a,
  },
  light: {
    /** The evening tint is a multiply layer over the world; this much of its strength is used. */
    strength: 0.85,
    depth: 90_000,
    pollMs: 20_000,
    transitionMs: 1200,
  },
} as const;
