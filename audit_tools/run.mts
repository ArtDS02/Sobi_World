import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createServer } from 'vite';
import { openBrowser } from '../scripts/anim-review/lib/session';
import { devSaveApi } from '../scripts/dev/saveApi';

const tmp = mkdtempSync(join(tmpdir(), 'sobi-creature-audit-'));
const output = 'audit_screenshots/creatures';
mkdirSync(output, { recursive: true });
const logs: unknown[] = [];
const mode = process.argv[2] ?? 'world';
execFileSync(process.execPath, ['node_modules/tsx/dist/cli.mjs', 'scripts/dev/richSave.ts', tmp, '45', '7']);
process.env.UNIN_USER_DATA = tmp;
const samplePath = join(tmp, 'saves', 'save.json');
const sample = JSON.parse(readFileSync(samplePath, 'utf8'));
sample.settings.reduceMotion = false;
sample.areas.sobi_adventure.run = null;
writeFileSync(samplePath, JSON.stringify(sample));
const server = await createServer({ configFile: false, envDir: false, cacheDir: join(tmp, 'vite'), plugins: [devSaveApi()], server: { host: '127.0.0.1', port: 5199, watch: null } });
await server.listen();
const addr = server.httpServer!.address() as { port: number };
const url = `http://127.0.0.1:${addr.port}`;
const { browser, gpu } = await openBrowser(true);
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
page.on('pageerror', (e) => logs.push({ pageerror: e.message }));
const name = (i: number) => String(i + 1).padStart(2, '0');
const save = (path: string, data: string) => writeFileSync(`${output}/${path}.png`, Buffer.from(data.split(',')[1]!, 'base64'));
try {
  if (mode === 'world') {
    await page.goto(`${url}/?dev=1&phase=noon&fxseed=7`);
    await page.locator('.plazabar__dock').waitFor({ timeout: 90_000 });
    await page.waitForFunction('window.__sobiFx');
    const snap = (id: string, n = 1) => page.screenshot({ path: `${output}/${id}_${name(n - 1)}.png` });
    const step = (ms: number) => page.evaluate((t) => (window as any).__sobiFx.step(t), ms);
    const thaw = () => page.evaluate(() => (window as any).__sobiFx.resume());
    const canvas = page.locator('.app__stage canvas').first();
    const frames = async (id: string, count: number) => {
      for (let i = 0; i < count; i++) {
        await step(49.9);
        save(`${id}_${name(i)}`, await canvas.evaluate((c) => (c as HTMLCanvasElement).toDataURL()));
      }
    };
    await page.waitForTimeout(800);
    await snap('hub_panorama');
    await page.locator('.plazabar__area--farm').click();
    await page.waitForTimeout(3000);
    await snap('farm_panorama');
    await frames('farm_wander', 12);
    await thaw();
    await page.reload();
    await page.locator('.plazabar__area--adventure').waitFor({ timeout: 60_000 });
    await page.locator('.plazabar__area--adventure').click();
    const choose = page.locator('.adventure-ui__fighter-pick').first();
    await choose.waitFor({ timeout: 25_000 });
    await choose.click();
    await page.getByRole('button', { name: /Lên đường/ }).first().click();
    await page.locator('.adventure-explore').waitFor({ timeout: 25_000 });
    await page.waitForTimeout(2500);
    await snap('adventure_map');
    await step(0);
    await page.keyboard.down('KeyD');
    await frames('leader_walk', 12);
    await page.keyboard.up('KeyD');
    await page.keyboard.down('KeyA');
    await frames('leader_reverse', 8);
    await page.keyboard.up('KeyA');
    await frames('leader_stop', 8);
  } else if (mode === 'areas') {
    for (const id of ['garden', 'aquarium', 'cloud']) {
      await page.goto(`${url}/?dev=1&phase=noon&fxseed=7`);
      await page.locator(`.plazabar__area--${id}`).waitFor({ timeout: 60_000 });
      await page.locator(`.plazabar__area--${id}`).click();
      await page.locator(`.app.is-${id}`).waitFor({ timeout: 15_000 });
      await page.waitForTimeout(2600);
      await page.screenshot({ path: `${output}/${id}_panorama_01.png` });
      await page.evaluate(() => (window as any).__sobiFx.step(0));
      for (let i = 0; i < 12; i++) {
        await page.evaluate(() => (window as any).__sobiFx.step(49.9));
        const cnv = page.locator('.app__stage canvas').first();
        save(`${id}_motion_${name(i)}`, await cnv.evaluate((c) => (c as HTMLCanvasElement).toDataURL()));
      }
    }
  } else if (mode === 'battle') {
    await page.goto(`${url}/audit_tools/battle.html`);
    await page.waitForFunction('window.auditBattle?.ready()', undefined, { timeout: 90_000 });
    for (const [actor, target] of [['pig_knight', 'enemy_forest_wolf'], ['enemy_forest_wolf', 'pig_knight'], ['enemy_mossling', 'pig_knight'], ['pig_knight', 'enemy_mossling']]) {
      const timing = await page.evaluate(([actor, target]) => (window as any).auditBattle.start(actor, target), [actor, target]);
      logs.push({ actor, target, timing });
      const hurt = Math.ceil((timing.impact - timing.start) / 50);
      for (let i = 0; i < Math.max(12, hurt + 8); i++) {
        const data = await page.evaluate((at) => (window as any).auditBattle.frame(at), timing.start + i * 50);
        if (i < 12) save(`battle_${actor}_attack_${target}_${name(i)}`, data);
        if (i >= hurt && i < hurt + 8) save(`battle_${target}_hurt_${actor}_${name(i - hurt)}`, data);
      }
    }
  } else if (mode === 'procedural') {
    await page.goto(`${url}/audit_tools/stage.html`);
    await page.waitForFunction('window.auditStage', undefined, { timeout: 90_000 });
    const out = await page.evaluate(() => (window as any).auditStage.procedural());
    for (const [id, frame] of Object.entries(out)) save(id, frame as string);
  } else {
    await page.goto(`${url}/audit_tools/stage.html`);
    await page.waitForFunction('window.auditStage', undefined, { timeout: 90_000 });
    const ids = await page.evaluate(() => (window as any).auditStage.ids);
    for (const id of ids) {
      await page.evaluate((id) => (window as any).auditStage.load(id), id);
      save(`${id}_rest_01`, await page.evaluate(() => (window as any).auditStage.frame('idle', 0, false)));
      save(`${id}_debug_01`, await page.evaluate(() => (window as any).auditStage.frame('idle', 0, true)));
      if (!['pig_knight', 'enemy_forest_wolf', 'enemy_mossling'].includes(id)) continue;
      const duration = await page.evaluate(() => (window as any).auditStage.duration());
      for (const [action, count, interval] of [['idle', 12, duration / 12], ['attack', 12, 50], ['hurt', 8, 50]] as const) {
        for (let i = 0; i < count; i++) {
          const data = await page.evaluate(([action, t]) => (window as any).auditStage.frame(action, t, false), [action, i * interval]);
          save(`${id}_${action}_${name(i)}`, data);
        }
      }
    }
    await page.evaluate(() => (window as any).auditStage.walkSetup());
    for (let i = 0; i < 12; i++) save(`classic_so_walk_${name(i)}`, await page.evaluate(() => (window as any).auditStage.walkFrame()));
  }
} catch (error) {
  logs.push(String(error));
  await page.screenshot({ path: `${output}/${mode}_diagnostic_01.png` }).catch(() => {});
  console.error(error);
  process.exitCode = 1;
} finally {
  writeFileSync(`${output}/${mode}_capture.json`, JSON.stringify({ gpu, logs }, null, 2));
  await browser.close();
  await server.close();
}
