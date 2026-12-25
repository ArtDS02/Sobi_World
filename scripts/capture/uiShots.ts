// `npx tsx scripts/capture/uiShots.ts --save <rich save> --url http://localhost:5181 --out art_inbox/ui_update_01 --tag before|after [--only U1] [--size 1600x900|1024x640]`
// The HUD pieces of the Areas at fixed moments (ui-update-01). Electron on the dev server of `npm run dev:sandbox`, a throw-away copy of a
// prepared save (`npm run dev:rich-save`), the dev hooks of src/app/devFx.ts (`?dev=1`: freeze / step, and `__sobiUi.rects()` / `seek`).
// A strip is: freeze, press, hold every animation at 0/110/220/350 ms, screenshot + rects each time. It writes
// <out>/<tag>/<size>/<shot>_<ms>.png, sheet_<shot>.png, boxes.json (the rects of every frame) and timing.json (wall clock per shot).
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
const SAVE = arg('save', join(tmpdir(), 'sobiworld-sandbox', 'saves', 'save.json'));
const URL = arg('url', 'http://localhost:5181');
const OUT = arg('out', join(root, 'art_inbox', 'ui_update_01'));
const TAG = arg('tag', 'before');
/** Comma list of units or shot ids (`U3,CX1`; `CB2` also takes `CB2_verdant`...). */
const ONLY = arg('only', '').split(',').filter(Boolean);
const SIZE = arg('size', '1600x900');
const [W, H] = SIZE.split('x').map(Number) as [number, number];
const DIR = join(OUT, TAG, String(W));
const OPEN_STRIP = [0, 110, 220, 350];

type Area = 'plaza' | 'farm' | 'garden' | 'aquarium' | 'cloud' | 'adventure';
type Save = { settings?: Record<string, unknown>; areas?: Record<string, { plots?: Array<Record<string, unknown>> }> };
interface Scene {
  id: string;
  unit: string;
  area: Area;
  query?: string;
  tweak?: (save: Save) => void;
  run: (page: Page, rec: Rec) => Promise<void>;
}
type Rec = (name: string, extra?: Record<string, unknown>) => Promise<string>;

// A run that finds boxes.json / timing.json in its folder adds to them, so a long set can be shot in several runs.
const old = (name: string): Record<string, unknown> => (existsSync(join(DIR, name)) ? (JSON.parse(readFileSync(join(DIR, name), 'utf8')) as Record<string, unknown>) : {});
const boxes: Record<string, unknown> = old('boxes.json');
const timing: Record<string, unknown> = old('timing.json');
const wait = (page: Page, ms: number) => page.waitForTimeout(ms);
const ui = <T>(page: Page, expr: string) => page.evaluate<T>(`window.__sobiUi.${expr}`);
const fx = (page: Page, expr: string) => page.evaluate(`window.__sobiFx.${expr}`);
let pristine: { path: string; text: string } | null = null;

/** Every clock stamp of the copy moves forward so it reads as saved just now (as fxShots does). */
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
const gardenPlots = (sv: Save) => sv.areas?.sobi_garden?.plots ?? [];
/** Every plot holds a ripe crop. */
const allRipe: Scene['tweak'] = (sv) => {
  freshen(sv);
  for (const p of gardenPlots(sv)) Object.assign(p, { cropId: 'crop_wheat', grown: 1e12, wetUntil: 0, ripeAt: Date.now() - 1000 });
};
/** Every plot grows and is watered for a long time: nothing to harvest, water or sow. */
const nothingToDo: Scene['tweak'] = (sv) => {
  freshen(sv);
  for (const p of gardenPlots(sv)) Object.assign(p, { cropId: 'crop_wheat', grown: 0, wetUntil: Date.now() + 99 * 3_600_000, ripeAt: null });
};
const reduced: Scene['tweak'] = (sv) => void (sv.settings = { ...sv.settings, reduceMotion: true });

async function closePopups(page: Page) {
  const open = page.locator('.app__popup .c-window, .app__dialogs .c-dialog');
  for (let i = 0; i < 5 && (await open.count()) > 0; i++) {
    const close = open.first().getByRole('button', { name: /^(Đóng|Nhận|OK|Để sau)/ }).first();
    if (await close.isVisible().catch(() => false)) await close.click();
    else await page.keyboard.press('Escape');
    await wait(page, 500);
  }
}

async function enter(page: Page, area: Area) {
  await page.locator(`.plazabar__area--${area}`).click();
  await page.locator('.app:not(.is-plaza)').waitFor({ timeout: 30_000 });
  await wait(page, 2500);
  await closePopups(page);
}

async function open(page: Page, s: Scene) {
  await page.goto(`${URL}/?dev=1&fxseed=7&effects=full&phase=day&weather=sunny${s.query ? `&${s.query}` : ''}`);
  await page.locator('.plazabar__dock').waitFor({ timeout: 60_000 });
  await wait(page, 1500);
  await closePopups(page);
  if (s.area !== 'plaza') await enter(page, s.area);
}

/** The frames side by side in one picture (drawn in the page: no image library needed). */
async function sheet(page: Page, id: string, files: string[]) {
  const imgs = files.map((f) => `data:image/png;base64,${readFileSync(join(DIR, f)).toString('base64')}`);
  const url = (await page.evaluate(`(async () => {
    const list = ${JSON.stringify(imgs)};
    const w = 480, h = Math.round(480 * ${H} / ${W});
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

/** One screenshot + the rects at that moment, under `<id>_<name>`. */
const recorder =
  (page: Page, id: string, files: string[]): Rec =>
  async (name, extra) => {
    const file = `${id}_${name.padStart(4, '0')}.png`;
    await page.screenshot({ path: join(DIR, file), timeout: 30_000 });
    files.push(file);
    boxes[`${id}_${name}`] = { ...(await ui<object>(page, 'rects()')), ...extra };
    return file;
  };

/** Freeze, press, then hold every animation at each time of the strip. */
async function strip(page: Page, rec: Rec, press: () => Promise<void>, times = OPEN_STRIP) {
  await fx(page, 'freeze()');
  await press();
  for (const t of times) {
    await ui(page, `seek(${t})`);
    await wait(page, 60);
    await rec(String(t), { t });
  }
  await fx(page, 'resume()');
  await settled(page);
}

/** The slide is over (the toggle drops its marker once every slide animation has ended). */
const settled = (page: Page) => page.waitForFunction("!document.querySelector('.a-docktgl.is-fresh')", undefined, { timeout: 8000 });
const openBtn = (page: Page) => page.locator('.a-docktgl__open:visible');
const closeTab = (page: Page) => page.locator('.a-docktgl__close:visible');

const SCENES: Scene[] = [
  {
    id: 'GD0',
    unit: 'U1',
    area: 'garden',
    run: async (page, rec) => {
      await rec('0');
      await buttonShot(page, 'GD0');
    },
  },
  {
    id: 'GD1',
    unit: 'U1',
    area: 'garden',
    run: async (page, rec) => strip(page, rec, () => openBtn(page).click({ timeout: 8000 })),
  },
  {
    id: 'GD2',
    unit: 'U1',
    area: 'garden',
    run: async (page, rec) => {
      await openBtn(page).click();
      await settled(page);
      await rec('0');
    },
  },
  {
    id: 'GD3',
    unit: 'U1',
    area: 'garden',
    run: async (page, rec) => {
      await openBtn(page).click();
      await settled(page);
      await strip(page, rec, () => closeTab(page).click({ timeout: 8000 }));
    },
  },
  { id: 'GD4', unit: 'U1', area: 'garden', tweak: allRipe, run: async (_p, rec) => void (await rec('0')) },
  { id: 'GD4b', unit: 'U1', area: 'garden', tweak: nothingToDo, run: async (_p, rec) => void (await rec('0')) },
  {
    id: 'GD5',
    unit: 'U1',
    area: 'garden',
    tweak: reduced,
    run: async (page, rec) => {
      await rec('pre');
      await openBtn(page).click();
      await rec('0'); // the frame right after the press
      await wait(page, 16);
      await rec('16');
    },
  },
  {
    id: 'GD6',
    unit: 'U1',
    area: 'garden',
    run: async (page, rec) => {
      await openBtn(page).click();
      await settled(page);
      await page.locator('.garden-ui__seed').first().focus();
      for (let t = 0; t <= 3000; t += 500) {
        await rec(String(t), { t });
        await wait(page, 500);
      }
    },
  },
  {
    id: 'GD8',
    unit: 'U1',
    area: 'garden',
    run: async (page, rec) => {
      await openBtn(page).click();
      await settled(page);
      await rec('open');
      await page.locator('.garden-ui .a-hud__btn').first().click(); // back to the plaza
      await page.locator('.app.is-plaza').waitFor({ timeout: 20_000 });
      await wait(page, 800);
      await enter(page, 'garden');
      await rec('again');
    },
  },
];

/** U2: the same dock for the Cloud, the Aquarium and the Farm: arrival, the slide, the key, the tutorial, the open button's picture. */
type DockArea = { code: string; area: Area };
const DOCK_AREAS: DockArea[] = [
  { code: 'C', area: 'cloud' },
  { code: 'A', area: 'aquarium' },
  { code: 'F', area: 'farm' },
];
const tutorialOn: Scene['tweak'] = (sv) => void (sv.settings = { ...sv.settings, tutorialDone: false });
/** The open button alone, large, for the four-icons sheet (the Garden's is taken in GD0). */
const buttonShot = async (page: Page, id: string) => void (await openBtn(page).screenshot({ path: join(DIR, `${id}_btn.png`), timeout: 15_000 }));
const U2: Scene[] = DOCK_AREAS.flatMap(({ code, area }): Scene[] => [
  { id: `${code}D0`, unit: 'U2', area, run: async (page, rec) => {
      await rec('0');
      await buttonShot(page, `${code}D0`);
    },
  },
  { id: `${code}D1`, unit: 'U2', area, run: async (page, rec) => strip(page, rec, () => openBtn(page).click({ timeout: 8000 })) },
  {
    id: `${code}D2`,
    unit: 'U2',
    area,
    run: async (page, rec) => {
      await rec('closed'); // the open button as the player first sees it (AD2: the "n/m" badge)
      await openBtn(page).click();
      await settled(page);
      await rec('open');
    },
  },
  {
    id: `${code}D6`,
    unit: 'U2',
    area,
    run: async (page, rec) => {
      await page.keyboard.press('KeyH');
      await settled(page);
      await rec('h1');
      await page.keyboard.press('KeyH');
      await settled(page);
      await rec('h2');
    },
  },
]);
const FT2: Scene = {
  id: 'FT2',
  unit: 'U2',
  area: 'farm',
  tweak: tutorialOn,
  run: async (page, rec) => {
    await wait(page, 600);
    await settled(page);
    await rec('0');
    await closeTab(page).click({ timeout: 8000 }); // the player can still fold it
    await settled(page);
    await rec('closed');
  },
};
const GH6: Scene = { ...U2[3]!, id: 'GH6', area: 'garden' }; // the dock key on the Garden (U2 round 2)
SCENES.push(...U2, FT2, GH6);

/**
 * U3: the Cloud without name planks, the building names on hover, the buildings on each skin's pads (?cloudskin=), and the tier bar
 * riding above the open dock (U3-X: closed, the slide strip, reduced motion, an arrow pressed while the dock is open).
 */
const CLOUD_SKINS = ['plain', 'verdant', 'pearl_sea', 'crystal', 'starry', 'blossom', 'dew', 'amber', 'moonlit', 'sunset'];
type Parts = { tipShown: boolean; tier: number | null; arrows: Array<{ x: number; y: number; w: number; h: number }>; spring: { rect: { x: number; y: number; w: number; h: number } } | null; cauldron: { rect: { x: number; y: number; w: number; h: number } } | null };
const cloudParts = async (page: Page) => (await ui<{ cloud: Parts }>(page, 'rects()')).cloud;
const hoverBuilding = async (page: Page, which: 'spring' | 'cauldron') => {
  const r = (await cloudParts(page))[which]!.rect;
  await page.mouse.move(r.x + r.w / 2, r.y + r.h * 0.6);
  await wait(page, 220); // the bubble shows within 200 ms
};
const U3: Scene[] = [
  { id: 'CB0', unit: 'U3', area: 'cloud', run: async (_p, rec) => void (await rec('0')) },
  {
    id: 'CB1',
    unit: 'U3',
    area: 'cloud',
    run: async (page, rec) => {
      await page.mouse.move(5, 5);
      await rec('none');
      await hoverBuilding(page, 'spring');
      await rec('spring');
      await page.mouse.move(5, 5);
      await wait(page, 300);
      await hoverBuilding(page, 'cauldron');
      await rec('cauldron');
    },
  },
  {
    // The bubble within 200 ms of the pointer arriving: time from the move to the first frame that shows it, then its picture at once.
    id: 'CB1t',
    unit: 'U3',
    area: 'cloud',
    run: async (page, rec) => {
      await page.mouse.move(5, 5);
      await wait(page, 400);
      for (const which of ['spring', 'cauldron'] as const) {
        const r = (await cloudParts(page))[which]!.rect;
        const t0 = Date.now();
        await page.mouse.move(r.x + r.w / 2, r.y + r.h * 0.6);
        let ms = -1;
        while (Date.now() - t0 < 1500) {
          if ((await cloudParts(page)).tipShown) {
            ms = Date.now() - t0;
            break;
          }
        }
        await rec(`${which}_fast`, { bubbleMs: ms });
        await page.mouse.move(5, 5);
        await wait(page, 400);
      }
    },
  },
  ...CLOUD_SKINS.map((skin): Scene => ({ id: `CB2_${skin}`, unit: 'U3', area: 'cloud', query: skin === 'plain' ? undefined : `cloudskin=${skin}`, run: async (_p, rec) => void (await rec('0', { skin })) })),
  { id: 'CX0', unit: 'U3', area: 'cloud', run: async (_p, rec) => void (await rec('closed')) },
  { id: 'CX1', unit: 'U3', area: 'cloud', run: async (page, rec) => strip(page, rec, () => openBtn(page).click({ timeout: 8000 })) },
  {
    id: 'CX1c',
    unit: 'U3',
    area: 'cloud',
    run: async (page, rec) => {
      await openBtn(page).click();
      await settled(page);
      await strip(page, rec, () => closeTab(page).click({ timeout: 8000 })); // the bar goes back to its place
      await wait(page, 200);
      await rec('after');
    },
  },
  {
    id: 'CX2',
    unit: 'U3',
    area: 'cloud',
    tweak: reduced,
    run: async (page, rec) => {
      await rec('pre');
      await openBtn(page).click();
      await rec('0');
      await wait(page, 16);
      await rec('16');
    },
  },
  {
    id: 'CX3',
    unit: 'U3',
    area: 'cloud',
    run: async (page, rec) => {
      await openBtn(page).click();
      await settled(page);
      await wait(page, 300);
      await rec('before');
      const arrows = (await cloudParts(page)).arrows;
      const a = arrows[0]!; // the up arrow (down is hidden on the lowest tier)
      const was = (await cloudParts(page)).tier;
      await page.mouse.move(a.x + a.w / 2, a.y + a.h / 2);
      await wait(page, 400); // the frame loop can be slow in a capture: let it see the pointer first
      await page.mouse.down();
      await page.mouse.up();
      // The tier changes once the clouds cover the field (a slow frame loop stretches that): wait for it, up to 10 s.
      for (let i = 0; i < 50 && (await cloudParts(page)).tier === was; i++) await wait(page, 200);
      await wait(page, 1500);
      await rec('after', { tierWas: was });
    },
  },
];
SCENES.push(...U3);
/** The Garden's name bubble (shared with the Cloud since U3): hovering the mill. */
SCENES.push({
  id: 'GH7',
  unit: 'U3',
  area: 'garden',
  run: async (page, rec) => {
    const m = (await ui<{ mill: { x: number; y: number; w: number; h: number } }>(page, 'rects()')).mill;
    await page.mouse.move(m.x + m.w / 2, m.y + m.h * 0.6);
    await wait(page, 300);
    await rec('mill');
  },
});

/** The four open buttons side by side (U2: each Area has its own picture). Only when all four were shot in this run's folder. */
async function iconSheet(page: Page) {
  const files = ['GD0', 'CD0', 'AD0', 'FD0'].map((id) => join(DIR, `${id}_btn.png`));
  if (!files.every(existsSync)) return;
  const imgs = files.map((f) => `data:image/png;base64,${readFileSync(f).toString('base64')}`);
  const url = (await page.evaluate(`(async () => {
    const list = ${JSON.stringify(imgs)};
    const c = document.createElement('canvas'); c.width = 4 * 160; c.height = 160;
    const x = c.getContext('2d'); x.fillStyle = '#cfd6e8'; x.fillRect(0, 0, c.width, c.height);
    for (let i = 0; i < list.length; i++) { const im = new Image(); im.src = list[i]; await im.decode(); x.drawImage(im, i * 160 + 16, 16, 128, 128); }
    return c.toDataURL('image/png');
  })()`)) as string;
  writeFileSync(join(DIR, 'sheet_icons4.png'), Buffer.from(url.split(',')[1]!, 'base64'));
}

async function runScene(page: Page, s: Scene) {
  const t0 = Date.now();
  const files: string[] = [];
  try {
    if (s.tweak && pristine) {
      await page.goto('about:blank').catch(() => {});
      const sv = JSON.parse(pristine.text) as Save;
      s.tweak(sv);
      writeFileSync(pristine.path, JSON.stringify(sv));
    }
    await open(page, s);
    await page.evaluate('window.__sobiUi').then((v) => {
      if (!v) throw new Error('no __sobiUi hook (is ?dev=1 on a dev server?)');
    });
    await s.run(page, recorder(page, s.id, files));
    await sheet(page, s.id, files);
    timing[s.id] = { status: 'captured', ms: Date.now() - t0, frames: files };
    console.log(`  ok  ${s.id}`);
  } catch (e) {
    mkdirSync(DIR, { recursive: true });
    await page.screenshot({ path: join(DIR, `${s.id}_FAIL.png`), timeout: 15_000 }).catch(() => {});
    const note = (e instanceof Error ? e.message : String(e)).split('\n')[0]!.slice(0, 200);
    timing[s.id] = { status: 'blocked', note, frames: files };
    console.log(`  --  ${s.id}: ${note}`);
  } finally {
    if (s.tweak && pristine) {
      await page.goto('about:blank').catch(() => {});
      writeFileSync(pristine.path, pristine.text);
    }
  }
}

async function main() {
  if (!existsSync(SAVE)) throw new Error(`No save at ${SAVE} (pass --save)`);
  mkdirSync(DIR, { recursive: true });
  const data = mkdtempSync(join(tmpdir(), 'sobi-uicap-'));
  mkdirSync(join(data, 'saves'), { recursive: true });
  const save = JSON.parse(readFileSync(SAVE, 'utf8')) as { settings?: { lastExportAt?: number | null } };
  if (save.settings) save.settings.lastExportAt = Date.now(); // the copy only: the backup reminder would cover the top
  freshen(save);
  writeFileSync(join(data, 'saves', 'save.json'), JSON.stringify(save));
  pristine = { path: join(data, 'saves', 'save.json'), text: JSON.stringify(save) };
  console.log(`Capture -> ${DIR}\n  save copy: ${data}\n  dev url: ${URL}`);
  const app: ElectronApplication = await electron.launch({ args: [root], cwd: root, env: { ...(process.env as Record<string, string>), UNIN_DEV_URL: URL, UNIN_USER_DATA: data } });
  try {
    const page = await passFilms(await app.firstWindow());
    await page.setViewportSize({ width: W, height: H });
    for (const s of SCENES) {
      if (ONLY.length && !ONLY.some((o) => s.unit === o || s.id === o || s.id.startsWith(`${o}_`))) continue;
      await runScene(page, s);
    }
    await iconSheet(page);
  } finally {
    await app.close().catch(() => {});
    try {
      rmSync(data, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
    } catch {
      /* left in %TEMP% */
    }
  }
  writeFileSync(join(DIR, 'boxes.json'), JSON.stringify(boxes, null, 2));
  writeFileSync(join(DIR, 'timing.json'), JSON.stringify(timing, null, 2));
  const all = Object.values(timing) as Array<{ status: string }>;
  console.log(`\n${all.filter((r) => r.status === 'captured').length} captured, ${all.filter((r) => r.status === 'blocked').length} blocked`);
}

await main();
