import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const directory = new URL('./', import.meta.url);
const url = 'http://127.0.0.1:5175/admin.html?cutoutCapture=1#/cutout-lab';
const clips = { idle: 11000, walk: 1750, run: 1200, attack: 1240, hurt: 650, hurt_heavy: 760, cast: 1030, guard: 850, victory: 1280, ko: 1140 };
const requested = process.argv.slice(2);
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1450, height: 900 } });
const errors = [];
page.on('pageerror', (error) => { errors.push(error.message); process.stderr.write(error.message + '\n'); });
try {
  await page.goto(url);
  await page.waitForFunction('Boolean(window.cutoutCapture)', { timeout: 20000 });
  if (requested.includes('--smoke')) {
    const active = await page.evaluate(async () => {
      window.cutoutCapture.prepare('idle');
      return window.cutoutCapture.frame(16, true);
    });
    writeFileSync(new URL('smoke.png', directory), Buffer.from(active.png.split(',')[1], 'base64'));
    console.log(JSON.stringify({ alpha: active.alpha, sample: active.sample, errors }, null, 2));
  } else if (requested.includes('--admin')) {
    await page.locator('[data-part]').selectOption('head');
    const angle = page.locator('[data-angle]');
    await angle.fill('8');
    const field = page.locator('[data-field="x"]');
    const old = await field.inputValue();
    await field.fill(String(Number(old) + 5));
    await field.press('Tab');
    if (Number(await field.inputValue()) !== Number(old) + 5) throw new Error('Position edit failed');
    await page.locator('[data-undo]').click();
    if (await field.inputValue() !== old) throw new Error('Undo failed');
    await page.getByRole('button', { name: 'Về tư thế nghỉ' }).click();
    await page.locator('[data-part]').selectOption('body');
    const canvas = page.locator('canvas[aria-label="Khung xem và chỉnh rig"]');
    const rect = await canvas.boundingBox();
    const x = rect.x + (255 - 29.5 * .65) * rect.width / 760;
    const y = rect.y + (410 - 110 * .65) * rect.height / 510;
    const bodyX = await field.inputValue();
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 15, y - 5, { steps: 3 });
    await page.mouse.up();
    if (Number(await field.inputValue()) <= Number(bodyX)) throw new Error('Part drag failed');
    await page.locator('[data-undo]').click();
    await page.locator('[data-pivot-mode]').check();
    const pivot = page.locator('[data-field="px"]');
    const oldPivot = await pivot.inputValue();
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + 13, y - 6, { steps: 3 });
    await page.mouse.up();
    if (Number(await pivot.inputValue()) <= Number(oldPivot)) throw new Error('Pivot drag failed');
    await page.locator('[data-undo]').click();
    await page.locator('[data-pivot-mode]').uncheck();
    const backdrop = page.locator('[data-bg]');
    await backdrop.selectOption('combat');
    const downloadPromise = page.waitForEvent('download');
    await page.locator('[data-save]').click();
    const download = await downloadPromise;
    if (download.suggestedFilename() !== 'pig_knight.json') throw new Error('Unexpected filename');
    await page.getByRole('button', { name: 'Về tư thế nghỉ' }).click();
    await page.locator('[data-part]').selectOption('body');
    await page.screenshot({ path: fileURLToPath(new URL('admin_editor.png', directory)) });
    await page.locator('[data-sweep]').click();
    await page.waitForFunction(() => document.querySelector('[data-status]').textContent.includes('chạm mép'), { timeout: 60000 });
    console.log('Admin sweep:', await page.locator('[data-status]').textContent());
  } else {
    for (const [name, duration] of Object.entries(clips)) {
      if (requested.length && !requested.includes(name)) continue;
      await page.evaluate((clip) => window.cutoutCapture.prepare(clip), name);
      const samples = [];
      const frames = new URL('frames/' + name + '/', directory);
      mkdirSync(frames, { recursive: true });
      const dt = 1000 / 60;
      for (let n = 0; n <= Math.ceil(duration / dt); n++) {
        const keep = n % (name === 'idle' ? 4 : 2) === 0;
        const { sample, alpha, halfAlpha, png } = await page.evaluate(
          ({ step, png }) => window.cutoutCapture.frame(step, png),
          { step: n === 0 ? 0 : dt, png: keep },
        );
        samples.push({ t: n * dt, ...sample, alpha, halfAlpha });
        if (png) writeFileSync(new URL(String(n).padStart(4, '0') + '.png', frames), Buffer.from(png.split(',')[1], 'base64'));
      }
      writeFileSync(new URL(name + '_samples.json', directory), JSON.stringify(samples));
      console.log(name, samples.length, 'frames;', samples.filter(({ alpha }) => alpha.holes.length || alpha.islands !== 1 || alpha.clipped).length, 'with silhouette issues');
    }
  }
  if (errors.length) process.exitCode = 1;
} finally {
  await browser.close();
}
