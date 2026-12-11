import { _electron as electron } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { captureActions } from './capture_actions.mjs';
import { benchmarkBoar } from './benchmark_boar.mjs';

const [mode = 'farm', variant = 'after', requested] = process.argv.slice(2);
const root = process.cwd();
const farmMode = mode === 'farm' || mode === 'walk';
const combatMode = mode === 'combat' || mode === 'impact' || mode === 'actions' || mode === 'benchmark';
const boar = combatMode && process.env.SOBI_CAPTURE_RIG === 'pig_boar';
const masksOnly = process.env.SOBI_CAPTURE_MASKS_ONLY === '1';
const scratch = resolve(requested ?? mkdtempSync(join(tmpdir(), 'sobi-cutout-stage3-')));
const base = join(scratch, 'fixture', 'saves', 'save.json');
const dir = join(scratch, mode + '-' + variant);
const data = mkdtempSync(join(tmpdir(), 'sobi-cutout-electron-'));
mkdirSync(dir, { recursive: true });
mkdirSync(join(data, 'saves'));
if (!existsSync(base)) execFileSync(process.execPath, ['node_modules/tsx/dist/cli.mjs', 'scripts/dev/richSave.ts', join(scratch, 'fixture'), '45', '7'], { stdio: 'inherit' });
const fixture = JSON.parse(readFileSync(base, 'utf8'));
fixture.settings.lastExportAt = Date.now();
fixture.settings.reduceMotion = false;
fixture.player.area = 'plaza';
const old = fixture.areas.sobi_farm.pigs;
const knight = old.find((pig) => pig.breed === 'PIG_KNIGHT');
if (!knight) throw new Error('Temporary seed did not produce a knight');
const fighter = boar ? old.find((pig) => pig.breed === 'PIG_BOAR') ?? knight : knight;
if (boar) Object.assign(fighter, { breed: 'PIG_BOAR', name: 'Heo Rừng', isSick: false });
const farm = fixture.areas.sobi_farm;
const knightIdsPath = join(scratch, 'knights.json');
if (!existsSync(knightIdsPath)) writeFileSync(knightIdsPath, JSON.stringify([knight.id, ...Array.from({ length: 19 }, () => randomUUID())]));
const knightIds = JSON.parse(readFileSync(knightIdsPath, 'utf8'));
if (farmMode) {
  farm.unlockedSlots = Math.max(farm.unlockedSlots, 20);
  farm.pigs = (mode === 'walk' ? knightIds.slice(0,1) : knightIds).map((id, slotIndex) => ({ ...knight, id, slotIndex, name: 'Hiệp Sĩ ' + (slotIndex + 1),
    createdAt: Date.now() - 9 * 24 * 60 * 60 * 1000, lastTickedAt: Date.now(), isSick: false, energy: 83, hunger: 62 }));
}
fixture.areas.sobi_adventure.run = null;
if (combatMode) fixture.areas.sobi_adventure.cleared.zone_ruins = 1;
writeFileSync(join(data, 'saves', 'save.json'), JSON.stringify(fixture));
const settings = { mapView: mode === 'diorama' ? 'diorama' : 'classic', mapQuality: 'full', screenShake: false };
writeFileSync(join(data, 'settings.json'), JSON.stringify(settings));
const url = (process.env.SOBI_CAPTURE_ORIGIN ?? 'http://127.0.0.1:5198') + '/?dev=1&phase=noon&fxseed=7&weather=sunny'
  + (variant === 'before' ? '&cutout=0' : '')
  + (masksOnly || process.env.SOBI_CAPTURE_POSE === '1' ? '&cutoutPose=1' : '');
const app = await electron.launch({ args: [root], cwd: root, env: { ...process.env, UNIN_DEV_URL: new URL(url).origin + '/', UNIN_USER_DATA: data } });
const errors = [];
const records = [];
const page = await app.firstWindow({ timeout: 60000 });
if (mode === 'actions') await page.addInitScript(() => {
  // Keep the rendered WebGL frame available while the replay clock is paused.
  const getContext = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, options) {
    const keep = type === 'webgl' || type === 'webgl2' || type === 'experimental-webgl';
    return getContext.call(this, type, keep ? { ...options, preserveDrawingBuffer: true } : options);
  };
});
page.on('pageerror', (error) => { errors.push(error.message); process.stderr.write(error.message + '\n'); });
page.on('console', (message) => { if (message.type() === 'error') process.stderr.write(message.text() + '\n'); });
page.on('response', (response) => { if (response.status() >= 400) process.stderr.write(response.status() + ' ' + response.url() + '\n'); });
const metrics = { scratch, mode, variant, rig: boar ? 'pig_boar' : 'pig_knight', errors, records };
let cdp;
const pause = (ms) => page.waitForTimeout(ms);
const shot = (file) => page.screenshot({ path: join(dir, file) });
const fx = (code, value) => page.evaluate(code, value);
const prefix = (n) => String(n).padStart(4, '0');

async function frames(name, count, ms, id, masks = false) {
  cdp ??= await page.context().newCDPSession(page);
  const result = [];
  const dest = join(dir, name);
  mkdirSync(dest, { recursive: true });
  for (let i = 0; i < count; i++) {
    const extracted = await fx(({ ms, id, masks }) => {
      const list = [];
      const n = masks ? 3 : 1;
      for (let sub = 0; sub < n; sub++) {
        window.__sobiFx.step(ms / n);
        for (const sample of window.__sobiFx.cutoutSamples(masks, id)) list.push({ sub, ...sample });
      }
      return list;
    }, { ms, id, masks });
    for (const sample of extracted) {
      const { mask, sub, ...rest } = sample;
      if (mask) {
        const file = prefix(i) + '-' + sub + '-mask.png';
        writeFileSync(join(dest, file), Buffer.from(mask.split(',')[1], 'base64'));
        result.push({ frame: i, sub, mask: file, ...rest });
      } else result.push({ frame: i, sub, ...rest });
    }
    if (!masksOnly) {
      const { data: png } = await cdp.send('Page.captureScreenshot', { format: 'png' });
      writeFileSync(join(dest, prefix(i) + '.png'), Buffer.from(png, 'base64'));
    }
  }
  records.push({ name, cadenceMs: ms, frames: count, samples: result });
}

async function live(name, trigger, ms) {
  cdp ??= await page.context().newCDPSession(page);
  const dest = join(dir, name);
  mkdirSync(dest, { recursive: true });
  const times = [];
  const samples = [];
  let index = 0;
  const handler = ({ data: png, metadata, sessionId }) => {
    void cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
    const n = index++;
    times.push(metadata.timestamp);
    writeFileSync(join(dest, prefix(n) + '.png'), Buffer.from(png, 'base64'));
  };
  const timer = setInterval(() => {
    void fx((mask) => ({ value: window.__sobiFx.cutoutSamples(mask), battle: window.__sobiFx.cutoutBattle() }), combatMode && variant === 'after')
      .then(sample => {
        sample.value = sample.value.map(({ mask, ...rest }, unit) => {
          if (!mask) return rest;
          const file = 'sample-' + prefix(samples.length) + '-' + unit + '-mask.png';
          writeFileSync(join(dest, file), Buffer.from(mask.split(',')[1], 'base64'));
          return { ...rest, mask: file };
        });
        samples.push({ ms: Date.now(), ...sample });
      }).catch(() => {});

  }, 45);
  cdp.on('Page.screencastFrame', handler);
  try {
    await cdp.send('Page.startScreencast', { format: 'png', maxWidth: 1100, maxHeight: 760, everyNthFrame: 1 });
    await trigger();
    await pause(ms);
  } finally {
    clearInterval(timer);
    await cdp.send('Page.stopScreencast').catch(() => {});
    cdp.off('Page.screencastFrame', handler);
  }
  records.push({ name, times, samples, frames: times.length });
}

async function openAdventure() {
  await page.locator('.plazabar__area--adventure').click();
  await page.locator('.adventure-ui__hub').waitFor({ timeout: 30000 });
  if (combatMode) await page.locator('.adventure-ui__zone').last().click();
  else await page.locator('.adventure-ui__zone:not(.is-off)').first().click();
  const picks = page.locator('.adventure-ui__fighter.is-selected .adventure-ui__fighter-pick');
  while (await picks.count()) await picks.first().click();
  const option = page.locator('.adventure-ui__fighter').filter({ hasText: fighter.name }).locator('.adventure-ui__fighter-pick');
  if (await option.count() !== 1) throw new Error('Test fighter unavailable: ' + fighter.name);
  await option.click();
}

try {
  await page.waitForURL(new URL(url).origin + '/', { waitUntil: 'load', timeout: 60000 });
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.locator('.plazabar__dock').waitFor({ timeout: 60000 });
  await page.waitForFunction('Boolean(window.__sobiFx?.cutoutSamples)', { timeout: 20000 });
  metrics.gpu = await app.evaluate(async ({ app }) => {
    const info = await app.getGPUInfo('basic');
    return { devices: info.gpuDevice, feature: app.getGPUFeatureStatus().webgl, electron: process.versions.electron };
  });
  console.log('Electron ready:', mode, variant, scratch);
  if (farmMode) {
    await page.locator('.plazabar__area--farm').click();
    await pause(2200);
    if (variant === 'after') await page.waitForFunction((n) => window.__sobiFx.cutoutSamples().length === n, mode === 'walk' ? 1 : 20, { timeout: 20000 });
    metrics.visibleCutouts = (await fx(() => window.__sobiFx.cutoutSamples(false))).length;
    if (mode === 'farm') {
      metrics.fps = await fx(() => window.__sobiFx.cutoutFps(8000));
      console.log('Farm FPS', metrics.visibleCutouts, metrics.fps);
    }
    if (mode === 'farm' && variant === 'after') await live('farm_many', async () => {
      for (const [slot, walk] of [[0, 120], [1, 130], [2, -150], [3, -110], [4, 130]]) {
        await fx(([i, d]) => window.__sobiFx.cutoutWalk(i, d), [slot, walk]);
      }
    }, 1800);
    await fx(() => window.__sobiFx.freeze());
    await fx(() => { window.__sobiFx.cutoutWalk(0, 0, { x: 570, y: 590 }); window.__sobiFx.step(200); });
    const walk = await fx(() => window.__sobiFx.cutoutWalk(0, 152, { x: 570, y: 590 }));
    if (!walk) throw new Error('No Farm mover');
    metrics.walk = walk;
    await frames('farm_walk', 40, 50, walk.id, variant === 'after');
    await shot('farm_end.png');
  } else if (mode === 'benchmark') {
    if (!boar) throw new Error('Set SOBI_CAPTURE_RIG=pig_boar for the combat benchmark');
    metrics.benchmark = await benchmarkBoar({ app, page, fx, variant, openAdventure, pause });
  } else if (combatMode) {
    await openAdventure();
    await page.getByRole('button', { name: 'Vào Vết Nứt' }).first().click();
    await pause(1200);
    if (!(await page.locator('.adventure-ui__battle').isVisible())) await page.getByRole('button', { name: /^Lên tầng/ }).first().click();
    await page.locator('.adventure-ui__battle').waitFor({ timeout: 25000 });
    const attack = page.getByRole('button', { name: /^Đánh thường/ }).first();
    await attack.waitFor({ timeout: 38000 });
    await pause(320);
    if (variant !== 'before') await page.waitForFunction((rig) => window.__sobiFx.cutoutSamples().some((x) => x.scene.includes('battle') && x.rig === rig), boar ? 'pig_boar' : 'pig_knight', { timeout: 20000 });
    await shot('battle_idle.png');
    if (mode === 'actions') {
      await captureActions({ page, fx, frames, live, pause, metrics, id: 'sobi_farm:' + fighter.id, boar, masksOnly });
    } else {
      await attack.click();
      await page.locator('.adventure-ui__unit.is-aimable').first().waitFor();
      const target = page.locator('.adventure-ui__unit.is-aimable').first();
      if (mode === 'impact') {
        await fx((id) => { window.__sobiFx.cutoutArmImpact(id); }, 'sobi_farm:' + fighter.id);
        await target.click();
        await page.waitForFunction('Boolean(window.__sobiFx.cutoutExactImpact())', { timeout: 10000 });
        metrics.exactImpact = await fx(() => window.__sobiFx.cutoutExactImpact());
        await shot('impact.png');
      } else {
        await live('battle_attack', () => target.click(), 2700);
        await pause(800);
        const auto = page.getByRole('button', { name: /Tự động/ }).first();
        await live('battle_hurt', async () => { if (await auto.isVisible()) await auto.click(); }, 3200);
      }
    }
  } else {
    await openAdventure();
    await page.getByRole('button', { name: /Lên đường/ }).first().click();
    await page.locator('.adventure-explore').waitFor({ timeout: 22000 });
    await pause(2900);
    const hint = page.getByRole('button', { name: 'Đã hiểu', exact: true }).first();
    for (let i = 0; i < 5 && await hint.isVisible(); i++) {
      await hint.click();
      await pause(200);
    }
    await shot('map_idle.png');
    await live('adventure_follow', () => page.keyboard.down('KeyD'), 1400);
    await page.keyboard.up('KeyD');
    await shot('map_end.png');
    metrics.signals = await fx(() => ({ scene: document.querySelector('.app')?.className, canvases: document.querySelectorAll('canvas').length, phaser: window.__sobiFx.cutoutSamples(false) }));
  }
} catch (error) {
  await shot('problem.png').catch(() => {});
  throw error;
} finally {
  writeFileSync(join(dir, 'capture.json'), JSON.stringify(metrics, null, 2));
  await app.close().catch(() => {});
  console.log('Evidence:', dir);
}
