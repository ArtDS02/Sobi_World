// `npx tsx scripts/capture/fxShots.ts --save <save.json> --url http://localhost:5191 --out art_inbox/fx_polish --tag before|after [--only U1]`
// The ambient / feedback effects of every Area at fixed moments (fx-polish). It starts Electron on the dev server of a sandbox with a
// throw-away copy of a prepared save, opens each scene with the dev hook (`?dev=1&fxseed=7&effects=full&...`, src/app/devFx.ts),
// freezes the frame loop, steps 6 s so the particles are there, then writes a strip of frames (<out>/<tag>/<shot>_<ms>.png), a sheet per
// scene and stats.json (live particle counts + FPS of a real 5 s run). A scene that cannot be reached is written down as `blocked`.
import { _electron as electron, type ElectronApplication, type Page } from '@playwright/test';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { passFilms } from '../lib/passFilms';

const arg = (name: string, fallback: string) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 && process.argv[i + 1] ? process.argv[i + 1]! : fallback;
};
const root = process.cwd();
const SAVE = arg('save', join(tmpdir(), 'sobiworld-fx', 'saves', 'save.json'));
const URL = arg('url', 'http://localhost:5181');
const OUT = arg('out', join(root, 'art_inbox', 'fx_polish'));
const TAG = arg('tag', 'before');
const ONLY = arg('only', '');
const VARIANTS_ONLY = arg('variants-only', '') === '1';
const VIEW = { width: 1600, height: 900 };
const DIR = join(OUT, TAG);

type Area = 'plaza' | 'farm' | 'garden' | 'aquarium' | 'cloud' | 'adventure';
interface Scene {
  id: string;
  unit: string;
  area: Area;
  query: string;
  /** Ambient: 4 frames 250 ms apart. Once: 6 frames after `act`. */
  once?: boolean;
  act?: (page: Page) => Promise<void>;
  /** Runs after the Area is entered, before the frame loop is frozen (navigation inside the Area). */
  pre?: (page: Page) => Promise<void>;
  /** Texture keys of the effect itself: the scene is `effectSeen` when one of them is alive at 100-450 ms. */
  watch?: RegExp;
  /** Last ms of the window where the effect must show (default 450; feeding pellets need longer to fall). */
  win?: number;
  /** Run again with these extra queries as `<id>_<name>` (the safe variants). */
  variants?: Record<string, string>;
  /** `pre` moves the dev clock (the store ticks and saves): the prepared copy of the save is put back after the scene. */
  dirty?: boolean;
  /** Changes the save copy for this scene only (another tank level); the prepared copy is put back after it. */
  tweak?: (save: { areas?: Record<string, { tank?: { level?: number }; cleared?: Record<string, number> }> }) => void;
}
/** The prepared save copy (path, text), written back after a `dirty` scene. */
let pristine: { path: string; text: string } | null = null;
const play = (kind: string, i = 0) => (page: Page) => page.evaluate(`window.__sobiFx.play(${JSON.stringify(kind)}, ${i})`).then(() => undefined);
/** A real button of the Area's HUD, clicked while the loop is frozen (the store acts at once, the scene reads it on the next steps). */
const click = (name: RegExp) => async (page: Page) => {
  const b = page.getByRole('button', { name }).first();
  await b.click({ timeout: 8000 });
  await page.waitForTimeout(500); // the store's action settles in real time; the scene reads it on the next steps
};
const VAR = { light: 'effects=light', off: 'effects=off', still: 'still=1' };
/**
 * Clicks a HUD button, then steps the frozen loop one frame at a time (real time passes between steps: the Aquarium's drone flies
 * on tweens, which follow the wall clock) until a texture of `watch` shows, then `leadMs` more. Frame 0 is then a fixed time
 * after the effect began (the effect itself runs on the frame delta), whatever the drone's flight took.
 */
const clickUntil = (name: RegExp, watch: RegExp, leadMs: number) => async (page: Page) => {
  await click(name)(page);
  for (let i = 0; i < 600; i++) {
    await page.evaluate('window.__sobiFx.step(17)');
    const st = (await page.evaluate('window.__sobiFx.stats()')) as { live: Record<string, { far: number; mid: number; near: number }> };
    if (Object.entries(st.live).some(([k, b]) => watch.test(k) && b.far + b.mid + b.near > 0)) break;
    await page.waitForTimeout(15);
  }
  if (leadMs > 0) await page.evaluate(`window.__sobiFx.step(${leadMs})`);
};
/** Hovers a point of the Area (a Cloud building: its real hover answer), then steps the frozen loop until `watch` shows. */
const hoverUntil = (x: number, y: number, watch: RegExp) => async (page: Page) => {
  await page.mouse.move(800, 600);
  await page.evaluate('window.__sobiFx.step(50)');
  await page.mouse.move(x, y, { steps: 4 });
  for (let i = 0; i < 120; i++) {
    await page.evaluate('window.__sobiFx.step(17)');
    const st = (await page.evaluate('window.__sobiFx.stats()')) as { live: Record<string, { far: number; mid: number; near: number }> };
    if (Object.entries(st.live).some(([k, b]) => watch.test(k) && b.far + b.mid + b.near > 0)) break;
  }
};
/** The Cloud's day and night follow the dev clock (not ?phase=): the dev bar's +6h / +1h move it to about noon, like the TRƯỚC set. */
async function toNoon(page: Page) {
  const hour = (await page.evaluate('new Date().getHours()')) as number;
  let k = (12 - hour + 24) % 24;
  while (k > 0) {
    const six = k >= 6;
    await page.getByRole('button', { name: six ? '+6h' : '+1h', exact: true }).first().click();
    k -= six ? 6 : 1;
    await page.waitForTimeout(150);
  }
  await page.waitForTimeout(1500);
  await closePopups(page);
}
/** The Aquarium's night follows the dev clock (not ?phase=): the dev bar's +6h / +1h move it to about 22:00. */
async function toNight(page: Page) {
  const hour = (await page.evaluate('new Date().getHours()')) as number;
  let k = (22 - hour + 24) % 24;
  while (k > 0) {
    const six = k >= 6;
    await page.getByRole('button', { name: six ? '+6h' : '+1h', exact: true }).first().click();
    k -= six ? 6 : 1;
    await page.waitForTimeout(150);
  }
  await page.waitForTimeout(1500);
  await closePopups(page);
}
const farm = (id: string, query: string, extra: Partial<Scene> = {}): Scene => ({ id, unit: 'U1', area: 'farm', query, ...extra });
const burst = (id: string, fx: string, extra: Partial<Scene> = {}): Scene => ({ id, unit: 'U3', area: 'farm', query: 'season=spring&phase=day', once: true, act: play(`burst:${fx}`), ...extra });

const wait = (page: Page, ms: number) => page.waitForTimeout(ms);
/** Clears the chosen team, then picks the first 3 ready fighters. */
async function pickTeam(page: Page) {
  await page.locator('.adventure-ui__hub').waitFor({ timeout: 15_000 });
  const picked = page.locator('.adventure-ui__fighter.is-selected .adventure-ui__fighter-pick');
  while ((await picked.count()) > 0) await picked.first().click();
  const free = page.locator('.adventure-ui__fighter:not(.is-off):not(.is-selected) .adventure-ui__fighter-pick');
  for (let i = 0; i < 3 && (await free.count()) > 0; i++) await free.first().click();
}
/** Camp -> pick 3 fighters -> "Lên đường": the exploration map (as adventureShots does). */
async function toMap(page: Page) {
  await pickTeam(page);
  await page.getByRole('button', { name: /^Lên đường/ }).first().click();
  await page.locator('.adventure-explore').waitFor({ timeout: 15_000 });
  await wait(page, 2500);
  const tip = page.locator('.adventure-ui__tip button, .adventure-explore button', { hasText: /Đã hiểu|OK|Hiểu rồi/ }).first();
  if (await tip.isVisible().catch(() => false)) await tip.click();
}
/** Camp -> the last zone card -> "Vào Vết Nứt": a real Rift battle (as anim-review's battleUi does), waiting for the first turn. */
async function toRift(page: Page) {
  await page.locator('.adventure-ui__hub').waitFor({ timeout: 15_000 });
  await page.locator('.adventure-ui__zone').last().click();
  await wait(page, 300);
  await pickTeam(page);
  await page.getByRole('button', { name: 'Vào Vết Nứt' }).first().click();
  await wait(page, 1200);
  if (!(await page.locator('.adventure-ui__battle').isVisible())) await page.getByRole('button', { name: /^Lên tầng/ }).first().click();
  await page.locator('.adventure-ui__battle').waitFor({ timeout: 20_000 });
  await page.getByRole('button', { name: /^Đánh thường/ }).first().waitFor({ timeout: 40_000 });
  await wait(page, 800);
}
/**
 * The prepared save was written a while ago: the game would catch the farm up to now on load and the fighters fall ill. Every clock
 * stamp of the copy (`...At`, `...Until`) moves forward by the same amount, so the copy reads as saved just now.
 */
function freshen(sv: object) {
  const stamps: number[] = [];
  const walk = (o: unknown, fn: (rec: Record<string, unknown>, k: string, v: number) => void) => {
    if (!o || typeof o !== 'object') return;
    for (const [k, v] of Object.entries(o)) {
      if (typeof v === 'number' && v > 1.6e12 && /(At|Until)$/.test(k)) fn(o as Record<string, unknown>, k, v);
      else walk(v, fn);
    }
  };
  walk(sv, (_r, k, v) => void (k === 'lastTickedAt' && stamps.push(v)));
  const shift = stamps.length ? Date.now() - Math.max(...stamps) : 0;
  if (shift > 0) walk(sv, (r, k, v) => void (r[k] = v + shift));
}
/** The Rift opens once the three zones are cleared; the fighters are fresh (the save copy only). */
const riftOpen: Scene['tweak'] = (sv) => {
  freshen(sv);
  const adv = sv.areas?.sobi_adventure as { cleared?: Record<string, number>; fighters?: Record<string, { energy?: number; energyAt?: number }> } | undefined;
  if (!adv) return;
  adv.cleared = { zone_forest: 38, zone_mountain: 30, zone_ruins: 34, zone_coast: 30 };
  for (const f of Object.values(adv.fighters ?? {})) Object.assign(f, { energy: 100, energyAt: Date.now() });
};
/** A real Rift battle with the air of `style` laid over it (dev hook `ambient:<style>`; the Rift itself paints the ruins). */
const battleAir = (id: string, style: string, extra: Partial<Scene> = {}): Scene => ({
  id,
  unit: 'U7',
  area: 'adventure',
  query: '',
  pre: toRift,
  tweak: riftOpen,
  act: async (page) => {
    await play(`ambient:${style}`)(page);
    await page.waitForTimeout(1500); // the zone's painting may be fetched first (real time)
    await page.evaluate('window.__sobiFx.step(3000)');
  },
  ...extra,
});

const SCENES: Scene[] = [
  farm('F1', 'season=spring&phase=day&weather=sunny', { variants: VAR }),
  farm('F2', 'season=summer&phase=day&weather=sunny'),
  farm('F3', 'season=summer&phase=night&weather=sunny'),
  farm('F4', 'season=autumn&phase=afternoon&weather=sunny'),
  farm('F5', 'season=winter&phase=day&weather=sunny'),
  farm('F5_gust', 'season=winter&phase=day&weather=sunny', { act: async (p) => void (await p.evaluate("window.__sobiFx.play('call:farm@forceGust')")) }),
  { id: 'D1', unit: 'U2', area: 'farm', query: 'season=spring&phase=night&weather=sunny', variants: { light: VAR.light } },
  { id: 'D2', unit: 'U2', area: 'farm', query: 'season=spring&phase=dawn&weather=sunny' },
  { id: 'W1', unit: 'U2', area: 'farm', query: 'season=spring&phase=day&weather=rainy', variants: VAR },
  { id: 'W2', unit: 'U2', area: 'farm', query: 'season=winter&phase=day&weather=snowy' },
  { id: 'W3', unit: 'U2', area: 'farm', query: 'season=spring&phase=day&weather=foggy' },
  { id: 'W4', unit: 'U2', area: 'plaza', query: 'phase=day&weather=rainy' }, // day like P1, so the darkness reads against P1
  { id: 'W5', unit: 'U2', area: 'aquarium', query: 'weather=rainy' }, // the rich save's tank (level 4): a place with a surface
  // The deep sea (tank level 5, no surface): no weather at all over it (design §G.2).
  { id: 'W5deep', unit: 'U5', area: 'aquarium', query: 'weather=rainy', tweak: (sv) => void (sv.areas?.sobi_aquarium?.tank && (sv.areas.sobi_aquarium.tank.level = 5)) },
  burst('R1', 'fx_crumb', { variants: VAR, watch: /fx_crumb/ }),
  burst('R2', 'fx_bubble', { watch: /fx_bubble/ }),
  burst('R3', 'fx_coin', { watch: /fx_coin/ }),
  burst('R4', 'fx_sparkle', { watch: /fx_sparkle/ }),
  burst('R5', 'fx_heart', { watch: /fx_heart/ }),
  burst('R6', 'fx_smoke', { watch: /fx_smoke/ }),
  burst('R7', 'fx_sparkle', { act: play('burst:fx_sparkle', -1), watch: /fx_sparkle/ }), // LEVEL_UP: the burst at the top of the scene
  { id: 'G1', unit: 'U4', area: 'garden', query: 'phase=day&weather=sunny', once: true, act: play('call:garden@spray'), watch: /fxt_drop/ },
  { id: 'G3', unit: 'U4', area: 'garden', query: 'phase=day&weather=sunny', once: true, act: play('ripen'), watch: /fxt_spark4/ },
  { id: 'C1', unit: 'U4', area: 'cloud', query: 'phase=day&weather=sunny', once: true, pre: toNoon, dirty: true, act: hoverUntil(315, 320, /fxt_drop/), watch: /fxt_drop/ }, // the spring's real hover answer
  { id: 'C2', unit: 'U4', area: 'cloud', query: 'phase=day&weather=sunny', once: true, pre: toNoon, dirty: true, act: hoverUntil(250, 585, /fxt_bubble/), watch: /fxt_bubble/ }, // the cauldron's real hover answer
  { id: 'C3', unit: 'U4', area: 'cloud', query: 'phase=day&weather=sunny', once: true, pre: toNoon, dirty: true, act: play('call:cloud@changeTier', -1), watch: /fxt_puff/ },
  { id: 'UP1', unit: 'U4', area: 'garden', query: 'phase=day&weather=sunny', once: true, act: play('upgrade:garden'), watch: /fxt_ring|fxt_spark4/, variants: VAR },
  { id: 'UP2', unit: 'U4', area: 'cloud', query: 'phase=day&weather=sunny', once: true, pre: toNoon, dirty: true, act: play('upgrade:cloud'), watch: /fxt_ring|fxt_spark4/, variants: VAR },
  { id: 'G2', unit: 'U4', area: 'garden', query: 'phase=day&weather=sunny', once: true, act: click(/Thu hoạch hết/), watch: /text:/ }, // last of U4: the harvest is kept in the save copy
  // Frame 0 = 200 ms after the pellets leave the drone (in the air); they splash in from about 100 ms.
  { id: 'A1', unit: 'U5', area: 'aquarium', query: '', once: true, act: clickUntil(/Cho ăn cả bể/, /pellet/, 200), watch: /pellet/, win: 1200 },
  { id: 'A2', unit: 'U5', area: 'aquarium', query: '', once: true, act: clickUntil(/^Thay nước/, /pour|sweep/, 80), watch: /pour|sweep/, win: 1200 },
  { id: 'A3', unit: 'U5', area: 'aquarium', query: 'phase=night&weather=sunny', pre: toNight, dirty: true, variants: VAR },
  { id: 'P1', unit: 'U6', area: 'plaza', query: 'phase=day&weather=sunny', variants: VAR },
  {
    id: 'P2',
    unit: 'U6',
    area: 'plaza',
    query: 'phase=day&weather=sunny',
    act: async (page) => {
      const box = (await page.locator('.app__stage canvas').boundingBox())!;
      const zoom = Math.min(box.width / 1932, box.height / 900);
      await page.mouse.move(box.x + box.width / 2 + (1625 - 966) * zoom, box.y + box.height / 2 + (560 - 450) * zoom);
      await page.evaluate('window.__sobiFx.step(600)');
    },
  },
  { id: 'P3', unit: 'U6', area: 'plaza', query: 'phase=night&weather=sunny' },
  // The Adventure gate hovered (its swirl speeds up), and the farm left after a hover (its stars fade out one by one).
  {
    id: 'P2gate',
    unit: 'U6',
    area: 'plaza',
    query: 'phase=day&weather=sunny',
    act: async (page) => {
      const box = (await page.locator('.app__stage canvas').boundingBox())!;
      const zoom = Math.min(box.width / 1932, box.height / 900);
      await page.mouse.move(box.x + box.width / 2 + (300 - 966) * zoom, box.y + box.height / 2 + (390 - 450) * zoom);
      await page.evaluate('window.__sobiFx.step(900)');
    },
  },
  {
    id: 'P2out',
    unit: 'U6',
    area: 'plaza',
    query: 'phase=day&weather=sunny',
    // A one-shot strip after leaving: the series counts the door's own stars (they fade out one by one).
    once: true,
    watch: /plaza_door_spark/,
    win: 1200,
    act: async (page) => {
      const box = (await page.locator('.app__stage canvas').boundingBox())!;
      const zoom = Math.min(box.width / 1932, box.height / 900);
      const at = (x: number, y: number) => page.mouse.move(box.x + box.width / 2 + (x - 966) * zoom, box.y + box.height / 2 + (y - 450) * zoom);
      await at(1625, 560);
      await page.evaluate('window.__sobiFx.step(1500)');
      await at(1000, 640);
      await page.evaluate('window.__sobiFx.step(50)');
    },
  },
  battleAir('B1', 'forest', { variants: VAR }),
  battleAir('B2', 'mountain'),
  battleAir('B3', 'ruins'),
  battleAir('B4', 'coast'),
  { id: 'M1', unit: 'U7', area: 'adventure', query: '', once: true, pre: toMap, tweak: riftOpen, act: play('secret'), watch: /fxt_spark4|fxt_ring|fx_secret_found/, variants: { still: VAR.still } },
];

interface Result {
  status: 'captured' | 'blocked';
  unit: string;
  note: string;
  frames: string[];
  stats: unknown;
  series?: { t: number; total: number; watch: number }[];
  effectSeen?: boolean;
  fps: { avg: number; p95FrameMs: number } | null;
}
const results: Record<string, Result> = {};
/** The effect is seen when a watched texture is alive at 100-450 ms (no watch: the particle total rises above the frame at 0 ms). */
const seen = (id: string, s: Scene) => {
  const r = (series[id] ?? []).filter((x) => x.t >= 100 && x.t <= (s.win ?? 450));
  const base = series[id]?.[0]; // the frame before the act (t = -1)
  return r.some((x) => x.watch > (base?.watch ?? 0) || (!s.watch && x.total > (base?.total ?? 0)));
};
const effectNote = (id: string, s: Scene) => (seen(id, s) ? '' : 'effect NOT seen in stats at 100-450 ms');
const pause = (page: Page, ms: number) => page.waitForTimeout(ms);
const call = <T>(page: Page, expr: string) => page.evaluate<T>(expr);

async function closePopups(page: Page) {
  const open = page.locator('.app__popup .c-window, .app__dialogs .c-dialog');
  for (let i = 0; i < 5 && (await open.count()) > 0; i++) {
    const close = open.first().getByRole('button', { name: /^(Đóng|Nhận|OK|Để sau)/ }).first();
    if (await close.isVisible().catch(() => false)) await close.click();
    else await page.keyboard.press('Escape');
    await pause(page, 500);
  }
}

/** Opens the scene with the hook on and leaves the page frozen with 6 s of the world behind it. */
async function open(page: Page, s: Scene, query: string) {
  await page.goto(`${URL}/?dev=1&fxseed=7${query.includes('effects=') ? '' : '&effects=full'}${query ? `&${query}` : ''}`);
  await page.locator('.plazabar__dock').waitFor({ timeout: 60_000 });
  await pause(page, 1500);
  await closePopups(page);
  if (s.area !== 'plaza') {
    await page.locator(`.plazabar__area--${s.area}`).click();
    await page.locator(s.area === 'adventure' ? '.app.is-adventure' : '.app:not(.is-plaza)').waitFor({ timeout: 30_000 });
    await pause(page, 2500);
    await closePopups(page);
  }
  await s.pre?.(page);
  await call(page, 'window.__sobiFx.freeze()');
  await call(page, 'window.__sobiFx.step(6000)');
}

const series: Record<string, { t: number; total: number; watch: number }[]> = {};
async function baseline(page: Page, id: string, watch?: RegExp) {
  const st = (await call(page, 'window.__sobiFx.stats()')) as { total: number; live: Record<string, { far: number; mid: number; near: number }> };
  series[id] = [{ t: -1, total: st.total, watch: Object.entries(st.live).filter(([k]) => watch?.test(k)).reduce((n, [, b]) => n + b.far + b.mid + b.near, 0) }];
}
async function frames(page: Page, id: string, times: readonly number[], watch?: RegExp) {
  mkdirSync(DIR, { recursive: true });
  const files: string[] = [];
  let at = 0;
  for (const t of times) {
    if (t > at) await call(page, `window.__sobiFx.step(${t - at})`);
    at = t;
    const name = `${id}_${String(t).padStart(4, '0')}.png`;
    await page.screenshot({ path: join(DIR, name), timeout: 20_000 }).catch(() => page.screenshot({ path: join(DIR, name), timeout: 40_000 }));
    files.push(name);
    const st = (await call(page, 'window.__sobiFx.stats()')) as { total: number; live: Record<string, { far: number; mid: number; near: number }> };
    const w = Object.entries(st.live).filter(([k]) => watch?.test(k)).reduce((n, [, b]) => n + b.far + b.mid + b.near, 0);
    (series[id] ??= []).push({ t, total: st.total, watch: w });
  }
  return files;
}

/** The frames side by side in one picture (drawn in the page: no image library needed). */
async function sheet(page: Page, id: string, files: string[]) {
  const imgs = files.map((f) => `data:image/png;base64,${readFileSync(join(DIR, f)).toString('base64')}`);
  const url = (await page.evaluate(`(async () => {
    const list = ${JSON.stringify(imgs)};
    const w = 480, h = 270;
    const c = document.createElement('canvas'); c.width = w * list.length; c.height = h;
    const x = c.getContext('2d');
    for (let i = 0; i < list.length; i++) {
      const im = new Image(); im.src = list[i]; await im.decode();
      x.drawImage(im, i * w, 0, w, h);
    }
    return c.toDataURL('image/png');
  })()`)) as string;
  writeFileSync(join(DIR, `sheet_${id}.png`), Buffer.from(url.split(',')[1]!, 'base64'));
}

async function measureFps(page: Page) {
  await call(page, 'window.__sobiFx.resume()');
  const r = (await page.evaluate(`new Promise((done) => {
    const t = []; let last = performance.now(); const t0 = last;
    const tick = (now) => { t.push(now - last); last = now; if (now - t0 < 5000) requestAnimationFrame(tick); else done(t); };
    requestAnimationFrame(tick);
  })`)) as number[];
  const sorted = [...r].sort((a, b) => a - b);
  return { avg: Math.round((r.length / r.reduce((a, b) => a + b, 0)) * 1000 * 10) / 10, p95FrameMs: Math.round((sorted[Math.floor(sorted.length * 0.95)] ?? 0) * 10) / 10 };
}

async function runScene(page: Page, s: Scene, id: string, query: string) {
  try {
    if (s.tweak && pristine) {
      await page.goto('about:blank').catch(() => {});
      const sv = JSON.parse(pristine.text) as Parameters<NonNullable<Scene['tweak']>>[0];
      s.tweak(sv);
      writeFileSync(pristine.path, JSON.stringify(sv));
    }
    await open(page, s, query);
    const hasHook = await call<boolean>(page, 'typeof window.__sobiFx === "object"');
    if (!hasHook) throw new Error('no __sobiFx hook (is ?dev=1 on a dev server?)');
    if (s.once) {
      await call(page, 'window.__sobiFx.step(500)');
      await baseline(page, id, s.watch);
      await s.act?.(page);
      const files = await frames(page, id, [0, 100, 250, 450, 800, 1200], s.watch);
      const stats = await call(page, 'window.__sobiFx.stats()');
      await sheet(page, id, files);
      results[id] = { status: 'captured', unit: s.unit, note: effectNote(id, s), frames: files, stats, series: series[id], effectSeen: seen(id, s), fps: await measureFps(page) };
    } else {
      await s.act?.(page);
      const stats = await call(page, 'window.__sobiFx.stats()');
      const files = await frames(page, id, [0, 250, 500, 750]);
      await sheet(page, id, files);
      results[id] = { status: 'captured', unit: s.unit, note: '', frames: files, stats, fps: await measureFps(page) };
    }
    console.log(`  ok  ${id}`);
  } catch (e) {
    mkdirSync(DIR, { recursive: true });
    await page.screenshot({ path: join(DIR, `${id}_FAIL.png`), timeout: 15_000 }).catch(() => {});
    const note = (e instanceof Error ? e.message : String(e)).split('\n')[0]!.slice(0, 200);
    results[id] = { status: 'blocked', unit: s.unit, note, frames: [], stats: null, fps: null };
    console.log(`  --  ${id}: ${note}`);
  } finally {
    if ((s.dirty || s.tweak) && pristine) {
      await page.goto('about:blank').catch(() => {});
      writeFileSync(pristine.path, pristine.text);
    }
  }
}

/** The nine shared textures on a grey and a dark ground. */
async function textures(page: Page) {
  const s: Scene = { id: 'textures', unit: 'U0', area: 'plaza', query: '' };
  try {
    await open(page, s, '');
    await call(page, 'window.__sobiFx.textures()');
    await pause(page, 300);
    mkdirSync(DIR, { recursive: true });
    await page.screenshot({ path: join(DIR, 'sheet_textures.png'), timeout: 30_000 });
    results.textures = { status: 'captured', unit: 'U0', note: '', frames: ['sheet_textures.png'], stats: null, fps: null };
    console.log('  ok  textures');
  } catch (e) {
    results.textures = { status: 'blocked', unit: 'U0', note: String(e).split('\n')[0]!.slice(0, 200), frames: [], stats: null, fps: null };
  }
}

async function tour(app: ElectronApplication) {
  const page = await passFilms(await app.firstWindow());
  await page.setViewportSize(VIEW);
  for (const s of SCENES) {
    if (ONLY && s.unit !== ONLY && s.id !== ONLY) continue;
    if (!VARIANTS_ONLY) await runScene(page, s, s.id, s.query);
    for (const [name, q] of Object.entries(s.variants ?? {}).filter(([n]) => !VARIANTS_ONLY || n !== 'still')) await runScene(page, s, `${s.id}_${name}`, `${s.query}&${q}`);
  }
  if (!ONLY || ONLY === 'U0') await textures(page);
}

async function main() {
  if (!existsSync(SAVE)) throw new Error(`No save at ${SAVE} (pass --save)`);
  const data = mkdtempSync(join(tmpdir(), 'sobi-fxcap-'));
  mkdirSync(join(data, 'saves'), { recursive: true });
  // The copy only: the backup reminder would cover the top of every picture.
  const save = JSON.parse(readFileSync(SAVE, 'utf8')) as { settings?: { lastExportAt?: number | null } };
  if (save.settings) save.settings.lastExportAt = Date.now();
  writeFileSync(join(data, 'saves', 'save.json'), JSON.stringify(save));
  pristine = { path: join(data, 'saves', 'save.json'), text: JSON.stringify(save) };
  console.log(`Capture -> ${DIR}\n  save copy: ${data}\n  dev url: ${URL}`);
  const app = await electron.launch({ args: [root], cwd: root, env: { ...(process.env as Record<string, string>), UNIN_DEV_URL: URL, UNIN_USER_DATA: data } });
  try {
    await tour(app);
  } finally {
    await app.close().catch(() => {});
    try {
      rmSync(data, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
    } catch {
      /* left in %TEMP% */
    }
  }
  mkdirSync(DIR, { recursive: true });
  writeFileSync(join(DIR, ONLY ? `stats_${ONLY}.json` : 'stats.json'), JSON.stringify(results, null, 2));
  const all = Object.values(results);
  console.log(`\n${all.filter((r) => r.status === 'captured').length} captured, ${all.filter((r) => r.status === 'blocked').length} blocked`);
}

await main();
