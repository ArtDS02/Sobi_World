// `ANIM_GPU=high npx tsx scripts/maps/map2dFxStrip.ts --review --base "http://localhost:<port>/?dev&m2d" --out <dir> --maps a,b`
// Films what moves on a layered 2D map (design map2d-song-dong §B3): for each kind of effect the map has, 8 frames of the effects'
// own clock (held and stepped, so the steps are even) cut round one of them, one row per effect, joined into <dir>/<map>_dai.png.
// A creature's row spans one whole breath of it, and the px between its highest and lowest top edge is measured on the
// frames themselves (against the same place without creatures) and printed. States a fresh review world does not have (a lit
// portal, lit puzzles, an opened gate, a used spring) are put over the game's own with `map2dGame.force`. A storm map
// has a row for one flash, at its own place and moment. Fails on any page error. `--only a,b`: only rows starting so.
// An object is filmed whole: the creatures are hidden, the pieces that cover it are taken away (`--covers` leaves both, as the
// player sees it) and the party stands clear of the picture. A false wall lights up only with the party at it, so it has a row with the party
// there and one (`_xa`) from afar. `--still` runs with reduced motion and fails when a row still moves.
// `--glows` hands the game a copy of the pack's scene file with the optional `shadowTint` and two `glows` added near the
// middle of the map, to see both fields read and drawn.
import './reviewFlag';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { MAPS, type AreaMap } from '../../src/areas/adventure/logic/config/content';
import { isFlyer } from '../../src/areas/adventure/logic/map2d/fxMotion';
import { distanceToThing, groupPosition } from '../../src/areas/adventure/logic/maps';
import { openBrowser } from '../anim-review/lib/session';
import { placeAt, standNear } from './map2dDeepKit';
import { moved, topOf } from './map2dFxPixels';
import { waitInPage } from './map2dPilotKit';

const arg = (name: string) => process.argv[process.argv.indexOf(`--${name}`) + 1]!;
const [BASE, OUT] = [arg('base'), arg('out')];
const MAP_IDS = arg('maps').split(',');
const ONLY = process.argv.includes('--only') ? arg('only').split(',') : null;
const STILL = process.argv.includes('--still');
const COVERS = process.argv.includes('--covers');
const FRAMES = 8;
const EVERY = 200;
const ROW_PX = 300;

interface Thing { kind: string; id: string; state: string; x: number; y: number; w: number; h: number; left: number; top: number }
interface View { x: number; y: number; left: number; top: number }
interface Shot { name: string; x: number; y: number; w: number; h: number; force?: object; stand?: { x: number; y: number; side?: 'left' | 'right' }; foe?: string; from?: number; clear?: { x: number; y: number; w: number; h: number } }

/** Only the map: the HUD and the dev bar (its frame rate changes) are hidden. */
async function bright(page: Page) {
  await page.addStyleTag({ content: '.adventure-explore, .notices, .hud, .explore-bubble, [class*=bubble] { visibility: hidden !important; }' });
  await page.evaluate("(() => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === '+6h'); if (b) b.parentElement.style.visibility = 'hidden'; })()");
}

/** The spot to stand on nearest `p` that no exit is close to: put down on an exit, the party walks into the next map. */
function standSafe(map: AreaMap, p: { x: number; y: number }): { x: number; y: number } | null {
  for (let r = 0; r <= 320; r += 40)
    for (let a = 0; a < (r === 0 ? 1 : 12); a += 1) {
      try {
        const q = standNear(map, { x: p.x + Math.cos((a / 12) * 6.283) * r, y: p.y + Math.sin((a / 12) * 6.283) * r });
        if (map.exits.every((e) => distanceToThing(map, q, e) > 70)) return q;
      } catch {
        // Nowhere to stand round here: try further out.
      }
    }
  return null;
}

/** Where the party stands to look at a thing: nearest to it, but clear of the picture (its followers trail away from it). */
function standClear(id: string, shot: { x: number; y: number; w: number; h: number }, gate?: { x: number; y: number; w: number; h: number }) {
  const map = MAPS[id]!;
  let best: { x: number; y: number; side: 'left' | 'right'; cost: number } | null = null;
  for (const side of ['right', 'left'] as const)
    for (let far = gate ? -60 : 0; far <= 260; far += 20)
      for (let dy = -200; dy <= 240; dy += 20) {
        const sign = side === 'right' ? 1 : -1;
        const want = { x: shot.x + sign * (shot.w / 2 + 50 + far), y: shot.y + dy };
        if (want.x < 0 || want.y < 0 || want.x > map.cols * map.tile || want.y > map.rows * map.tile) continue;
        const p = standSafe(map, want);
        if (!p) continue;
        const out = (p.x - shot.x) * sign - shot.w / 2 - 50;
        const d = gate ? distanceToThing(map, p, gate) : 0;
        // The followers trail to the leader's left whichever way it looks: from the right they need room.
        if (gate ? d > 54 : out < (sign > 0 ? 170 : 0)) continue;
        const cost = gate ? Math.max(0, -out) * 3 + Math.abs(dy) * 0.1 + (sign > 0 ? 300 : 0) : Math.hypot(out, p.y - shot.y);
        if (!best || cost < best.cost) best = { ...p, side: side === 'right' ? 'left' : 'right', cost };
      }
  return best;
}

async function targets(page: Page, id: string): Promise<Shot[]> {
  const map = MAPS[id]!;
  const things = (await page.evaluate('window.map2dGame.things()')) as Thing[];
  const out: Shot[] = [];
  const around = (t: Thing, name: string, force?: object, gate?: { x: number; y: number; w: number; h: number }) => {
    // The picture's own middle: the thing's foot is not under it.
    const box = { x: t.left, y: t.top, w: t.w, h: t.h };
    const shot = { x: t.left + t.w / 2, y: t.top + t.h / 2, w: Math.max(t.kind === 'shrine' ? 300 : 220, t.w + 60), h: Math.max(t.kind === 'shrine' ? 250 : 190, t.h + 50) };
    out.push({ name, ...shot, force, clear: box, stand: standClear(id, shot, gate) ?? { x: t.x + t.w / 2 + 40, y: t.y + 230 } });
  };
  const first = (kind: string) => things.find((t) => t.kind === kind);
  const portal = first('portal');
  if (portal) {
    around(portal, 'cong-tat', { portalLit: false });
    around(portal, 'cong-bat', { portalLit: true });
  }
  for (const gate of things.filter((t) => t.kind === 'gate')) {
    const def = map.gates.find((g) => g.id === gate.id);
    const element = def?.element ?? 'none';
    around(gate, `cong-phep_${element}_${gate.id}`, { openedGates: [] }, def?.look === 'crack' ? def : undefined);
    if (def?.look === 'crack') around(gate, `cong-phep_${element}_${gate.id}_xa`, { openedGates: [] });
    around(gate, `cong-mo_${element}_${gate.id}`, { openedGates: [gate.id] });
  }
  const spring = first('spring');
  if (spring) {
    around(spring, 'suoi', { springUsed: false });
    around(spring, 'suoi-dung', { springUsed: true });
  }
  // The party behind a thing it can stand behind: the thing opens round it.
  for (const t of [portal, spring, first('shrine')])
    if (t) out.push({ name: `sau_${t.kind}`, x: t.left + t.w / 2, y: t.top + t.h / 2, w: 380, h: 300, force: { portalLit: true, springUsed: false }, stand: { x: t.left + t.w / 2 + 20, y: t.y - 45, side: 'right' } });
  for (const [i, puzzle] of things.filter((t) => t.kind === 'puzzle').entries()) {
    around(puzzle, `be-tat${i || ''}`, { litPuzzles: [] });
    around(puzzle, `be-sang${i || ''}`, { litPuzzles: map.puzzles.map((p) => p.id) });
  }
  const shrine = first('shrine');
  if (shrine) around(shrine, 'shrine');
  const groups = map.groups.filter((g) => !g.when && !g.disguise);
  const picks = [...new Set([groups.find((g) => g.kind === 'normal'), groups.find((g) => g.face === 'left'), groups.find((g) => g.kind === 'boss' || g.kind === 'subboss'), groups.find((g) => (g.corruption ?? 0) >= 3), groups.find((g) => (g.corruption ?? 0) >= 4 && g.kind !== 'boss' && g.kind !== 'subboss'), groups.find((g) => g.sleep), ...groups.filter((g) => g.pool.every((p) => isFlyer(p.enemies[0]!))).slice(0, 1)])];
  for (const [i, g] of picks.entries()) {
    if (!g) continue;
    const at = groupPosition(map, g);
    const big = g.kind === 'boss' || g.kind === 'subboss';
    out.push({ name: `quai-${i}_${g.id}`, x: at.x, y: at.y - (big ? 105 : 70), w: big ? 420 : 280, h: big ? 330 : 230, stand: { x: at.x - 260, y: at.y + 60 }, foe: g.id });
  }
  const middle = { x: (map.cols * map.tile) / 2, y: (map.rows * map.tile) / 2 };
  // The middle of the biggest stretch of water, and of its shore.
  const water = await waterSpots(id);
  if (id.includes('_storm_')) {
    // The lightning nearest the middle of the map that strikes well inside the clouds, at its own moment.
    const bolt = bolts(water).sort((a, b) => Math.hypot(a.x - middle.x, a.y - middle.y) - Math.hypot(b.x - middle.x, b.y - middle.y))[0];
    if (bolt) out.push({ name: 'may-chop', x: bolt.x, y: bolt.y, w: 420, h: 300, stand: bolt, from: bolt.ms - 300 });
  }
  for (const [name, list] of [['nuoc-bo', water.filter((w) => w.shore)], ['nuoc-giua', water.filter((w) => !w.shore)]] as const) {
    const c = list[Math.floor(list.length / 2)];
    if (c) out.push({ name, x: c.x, y: c.y, w: 420, h: 300, stand: c });
  }
  out.push({ name: 'khong-khi', x: (map.cols * map.tile) / 2, y: (map.rows * map.tile) / 2, stand: { x: (map.cols * map.tile) / 2, y: (map.rows * map.tile) / 2 }, w: 800, h: 450 });
  return out;
}

/** The centres of the pack's water cells, and whether each lies on the rim of the water. */
async function waterSpots(id: string) {
  const res = await fetch(`${new URL(BASE).origin}/art_inbox/.codex/dieu-phoi-adventure/hoan-thien-adventure/dot-codex-20261220-09/${id}/web/scene.json`);
  const w = ((await res.json()) as { water?: { x: number; y: number; cell: number; cols: number; cells: number[] } }).water;
  if (!w) return [];
  const set = new Set(w.cells);
  return w.cells.map((c) => ({
    x: w.x + ((c % w.cols) + 0.5) * w.cell,
    y: w.y + (Math.floor(c / w.cols) + 0.5) * w.cell,
    left: w.x,
    top: w.y,
    shore: [c - 1, c + 1, c - w.cols, c + w.cols].some((n) => n >= 0 && !set.has(n)),
  }));
}

/** Where and when (ms into the loop) lightning lights the clouds: the shader's own places (waterShoreGlsl.ts), kept to those deep in them. */
function bolts(water: { x: number; y: number; shore: boolean; left: number; top: number }[]) {
  const fract = (v: number) => v - Math.floor(v);
  const hash = (x: number, y: number) => {
    const [a, b, c] = [fract(x * 0.1031), fract(y * 0.1031), fract(x * 0.1031)];
    const d = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33);
    return fract((a + b + 2 * d) * (c + d));
  };
  const out: { x: number; y: number; ms: number }[] = [];
  const origin = water[0];
  if (!origin) return out;
  for (let i = 0; i < 9; i += 1)
    for (let j = 0; j < 6; j += 1) {
      const x = origin.left + (i + hash(i, j)) * 340;
      const y = origin.top + (j + hash(i + 7.7, j + 7.7)) * 340;
      if (water.filter((w) => !w.shore && Math.abs(w.x - x) < 100 && Math.abs(w.y - y) < 80).length >= 10) out.push({ x, y, ms: fract(1 - hash(i + 3.3, j + 3.3)) * 8000 });
    }
  return out;
}

/** Joins rows of frames into one picture, drawn by the browser itself. */
async function sheet(page: Page, rows: { name: string; frames: Buffer[] }[], file: string, width: number) {
  const src = (b: Buffer) => `data:image/png;base64,${b.toString('base64')}`;
  const html = rows.map((r) => `<div><b>${r.name}</b><br>${r.frames.map((f) => `<img src="${src(f)}" style="width:${width}px">`).join('')}</div>`).join('');
  await page.setViewportSize({ width: width * (rows[0]?.frames.length ?? 1) + 40, height: 600 });
  await page.setContent(`<body style="margin:4px;background:#222;color:#fff;font:14px sans-serif;white-space:nowrap">${html}</body>`);
  writeFileSync(file, await page.screenshot({ fullPage: true }));
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const { browser, gpu } = await openBrowser(true);
  console.log(`gpu ${gpu}`);
  let bad = 0;
  try {
    for (const id of MAP_IDS) {
      const context = await browser.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
      const page = await context.newPage();
      const errors: string[] = [];
      if (process.argv.includes('--glows'))
        await page.route(/\/scene(-review)?\.json/, async (route) => {
          const res = await route.fetch();
          const scene = JSON.parse(await res.text()) as Record<string, unknown>;
          const [x, y] = [(MAPS[id]!.cols * MAPS[id]!.tile) / 2, (MAPS[id]!.rows * MAPS[id]!.tile) / 2];
          scene.shadowTint = [40, 160, 90];
          scene.glows = [{ x: x - 110, y: y - 40, r: 90, rgb: [255, 170, 60], kind: 'fire' }, { x: x + 130, y: y - 40, r: 80, rgb: [90, 220, 255], kind: 'crystal' }];
          await route.fulfill({ response: res, body: JSON.stringify(scene) });
        });
      // `--art <picture>=<file>`: another picture in place of one of the pack's, to try the effects on it.
      if (process.argv.includes('--art')) {
        const [name, file] = arg('art').split('=') as [string, string];
        // The dev server's one bundle of the pack is refused, so each picture is fetched by its name.
        await page.route(/__adventure\/pack\//, (route) => route.fulfill({ status: 404 }));
        await page.route(new RegExp(`/${name}\\.(webp|png)`), (route) => route.fulfill({ path: file, contentType: 'image/png' }));
      }
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => !(process.argv.includes('--art') && m.text().includes('404')) && (m.type() === 'error' || (m.type() === 'warning' && /map2d|shader|WebGL/i.test(m.text()))) && errors.push(m.text().slice(0, 600)));
      await page.goto(`${BASE}&adventureReview=${id}${STILL ? '&dev=1&still=1' : ''}`, { timeout: 90_000 });
      const drawn = await waitInPage(page, 'window.map2dGame && window.map2dGame.state().active', 60_000);
      if (drawn === null) {
        console.log(`FAIL ${id} not drawn`, errors.slice(0, 3));
        bad += 1;
        await context.close();
        continue;
      }
      await bright(page);
      // The white light of the arrival fades with the scene's own clock, which runs late while the pack is handed to the GPU.
      const white = await waitInPage(page, '!window.map2dGame.state().arriving', 20_000);
      console.log(`  ${id} anh sang luc toi noi tan sau ${white} ms ke tu khi ve xong`);
      await page.waitForTimeout(1200);
      const rows: { name: string; frames: Buffer[] }[] = [];
      for (const t of await targets(page, id)) {
        if (ONLY && !ONLY.some((o) => t.name.startsWith(o))) continue;
        await page.evaluate(`window.map2dGame.force(${JSON.stringify(t.force ?? null)})`);
        if (t.stand) await placeAt(page, (t.name.startsWith('sau_') ? null : standSafe(MAPS[id]!, t.stand)) ?? standNear(MAPS[id]!, t.stand), t.stand.side ?? 'left');
        await page.evaluate(`window.map2dGame.show('foes', ${COVERS || !t.clear}); window.map2dGame.clearOver(${JSON.stringify(COVERS ? null : t.clear ?? null)})`);
        await page.waitForTimeout(700);
        // A party put down on an exit walks into the next map, under a white flash: that is not a picture of this one.
        const where = (await page.evaluate('window.map2dGame.state()')) as { mapId: string; arriving: boolean };
        if (where.mapId !== id || where.arriving) errors.push(`${t.name}: the party left for ${where.mapId}`);
        const v = (await page.evaluate('window.map2dGame.state().view')) as View;
        const k = (await page.evaluate('window.map2dGame.state().screenPerPx')) as number;
        const w = Math.min(1600, Math.round(t.w * k));
        const h = Math.min(900, Math.round(t.h * k));
        const c = (await page.evaluate('(({ left, top, width, height }) => ({ left, top, width, height }))(window.map2dGame.state().view)')) as { left: number; top: number; width: number; height: number };
        const within = (at: number, from: number, size: number, part: number) => Math.round(Math.max(from, Math.min(from + size - part, at - part / 2)));
        const clip = { x: within(v.left + (t.x - v.x) * k, c.left, c.width, w), y: within(v.top + (t.y - v.y) * k, c.top, c.height, h), width: w, height: h };
        const from = await page.evaluate('window.map2dGame.hold(true), performance.now()') as number;
        const at = (ms: number) => page.evaluate(`new Promise((ok) => { window.map2dGame.hold(true, ${ms}); requestAnimationFrame(() => requestAnimationFrame(ok)); })`);
        const frames: Buffer[] = [];
        const foe = async () => ((await page.evaluate('window.map2dGame.objects()')) as { foes: { id: string; x: number; y: number; tall: number; rise: number; breathMs: number; asleep: boolean; art: string; face: string; flipped: boolean; packed: boolean }[] }).foes.find((f) => f.id === t.foe);
        const breath = t.foe ? await foe() : undefined;
        const every = breath ? breath.breathMs / FRAMES : t.name === 'khong-khi' ? EVERY * 5 : EVERY;
        const start = t.from ?? from;
        for (let i = 0; i < FRAMES; i += 1) {
          await at(start + i * every);
          frames.push(await page.screenshot({ clip }));
        }
        if (breath) {
          // The same frames again without the air and with still water, which would be taken for the creature.
          await page.evaluate('window.map2dGame.show("air", false); window.map2dGame.water("off")');
          const bare: Buffer[] = [];
          const talls: number[] = [];
          for (let i = 0; i < FRAMES; i += 1) {
            await at(start + i * every);
            bare.push(await page.screenshot({ clip }));
            talls.push((await foe())!.tall);
          }
          await page.evaluate('window.map2dGame.show("foes", false)');
          await page.waitForTimeout(60);
          const empty = await page.screenshot({ clip });
          await page.evaluate('window.map2dGame.show("foes", true); window.map2dGame.show("air", true); window.map2dGame.water("live")');
          const tops = bare.map((f) => topOf(f, empty, clip.width, { x: v.left + (breath.x - v.x) * k - clip.x, y: v.top + (breath.y - breath.tall * 1.1 - 14 - v.y) * k - clip.y, half: (breath.tall * k) / 4 }));
          console.log(`  nhun ${id} ${t.foe} ${breath.art} goi=${breath.packed} quay=${breath.face} lat=${breath.flipped} ngu=${breath.asleep} chu-ky=${Math.round(breath.breathMs)}ms cao=${Math.round(breath.tall)}px anh-co-gian=${(Math.max(...talls) - Math.min(...talls)).toFixed(1)}px dinh-day=${Math.max(...tops) - Math.min(...tops)}px (${tops.join(' ')})`);
        }
        await page.evaluate('window.map2dGame.hold(false)');
        const stir = STILL && t.clear ? Math.max(...frames.map((f) => moved(f, frames[0]!))) : 0;
        if (stir > 0) {
          console.log(`  CON DONG ${id} ${t.name} ${stir} px`);
          errors.push(`moves with reduced motion: ${t.name}`);
        }
        rows.push({ name: t.name, frames });
        writeFileSync(join(OUT, `${id}_${t.name}.png`), frames[t.from === undefined ? 0 : 3]!);
      }
      const leak = (await page.evaluate('window.map2dGame.state().m2dTextures')) as number;
      const painter = await context.newPage();
      await sheet(painter, rows, join(OUT, `${id}_dai.png`), ROW_PX);
      bad += errors.length ? 1 : 0;
      console.log(`${errors.length ? 'FAIL' : 'PASS'} ${id} rows=${rows.map((r) => r.name).join(',')} m2d=${leak}`, errors.slice(0, 4));
      await context.close();
    }
  } finally {
    await browser.close();
  }
  if (bad) process.exitCode = 1;
}

void main();
