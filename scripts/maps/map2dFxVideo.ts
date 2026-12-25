// `ANIM_GPU=high npx tsx scripts/maps/map2dFxVideo.ts --review --base "http://localhost:<port>/?dev&m2d" --out <dir> --maps a,b`
// Films a layered 2D map as it plays, 1600x900 in real time (the browser's own screen cast, joined by ffmpeg into an mp4):
// <map>_di.mp4 = the party walks to and fro over the middle of the map; <map>_canh.mp4 = it stands by the map's own piece of
// magic (a gate, else a shrine, else the spring; the storm's clouds) with the portal lit. 4.5 s each. Needs ffmpeg on the path.
import './reviewFlag';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Page } from '@playwright/test';
import { MAPS } from '../../src/areas/adventure/logic/config/content';
import { openBrowser } from '../anim-review/lib/session';
import { placeAt, standNear } from './map2dDeepKit';
import { closeTips } from './map2dFxTips';
import { hold, waitInPage } from './map2dPilotKit';

const arg = (name: string) => process.argv[process.argv.indexOf(`--${name}`) + 1]!;
const OUT = arg('out');

/** Records the page while `act` runs and writes it as `file`. */
async function film(page: Page, file: string, act: () => Promise<void>) {
  const dir = mkdtempSync(join(tmpdir(), 'm2d-film-'));
  const cdp = await page.context().newCDPSession(page);
  const shots: { name: string; at: number }[] = [];
  let over = false;
  cdp.on('Page.screencastFrame', (f) => {
    if (over) return;
    const name = `${String(shots.length).padStart(5, '0')}.jpg`;
    writeFileSync(join(dir, name), Buffer.from(f.data, 'base64'));
    shots.push({ name, at: f.metadata.timestamp ?? 0 });
    void cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => undefined);
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: 1600, maxHeight: 900, everyNthFrame: 1 });
  await act();
  over = true;
  await cdp.send('Page.stopScreencast');
  const list = shots.map((s, i) => `file '${s.name}'\nduration ${Math.max(0.001, (shots[i + 1]?.at ?? s.at + 0.03) - s.at).toFixed(4)}`).join('\n');
  writeFileSync(join(dir, 'list.txt'), list);
  const run = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-i', 'list.txt', '-vf', 'fps=30', '-c:v', 'libx264', '-crf', '20', '-pix_fmt', 'yuv420p', file], { cwd: dir, encoding: 'utf8' });
  rmSync(dir, { recursive: true, force: true });
  if (run.status !== 0) throw new Error(`ffmpeg: ${run.stderr}`);
  const long = shots.length > 1 ? shots.at(-1)!.at - shots[0]!.at : 0;
  console.log(`${file} ${shots.length} hinh / ${long.toFixed(1)} s`);
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const { browser, gpu } = await openBrowser(true);
  console.log(`gpu ${gpu}`);
  try {
    for (const id of arg('maps').split(',')) {
      const map = MAPS[id]!;
      const page = await (await browser.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 })).newPage();
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(`${arg('base')}&adventureReview=${id}`, { timeout: 90_000 });
      if ((await waitInPage(page, 'window.map2dGame && window.map2dGame.state().active', 120_000)) === null) throw new Error(`${id} not drawn`);
      await closeTips(page);
      await page.addStyleTag({ content: '.adventure-explore, .notices, .hud, .explore-bubble, [class*=bubble] { visibility: hidden !important; }' });
      await page.evaluate('window.map2dGame.force({ portalLit: true })');
      const things = (await page.evaluate('window.map2dGame.things()')) as { kind: string; id: string; x: number; y: number; w: number }[];
      const middle = standNear(map, { x: (map.cols * map.tile) / 2 - 120, y: (map.rows * map.tile) / 2 });
      await placeAt(page, middle, 'right');
      await page.waitForTimeout(2500);
      await film(page, join(process.cwd(), OUT, `${id}_di.mp4`), async () => {
        await hold(page, ['ArrowRight'], 2100);
        await hold(page, ['ArrowLeft'], 1100);
        await hold(page, ['ArrowDown'], 1100);
      });
      const magic = ['gate', 'shrine', 'spring', 'portal'].map((k) => things.find((t) => t.kind === k && !map.gates.some((g) => g.id === t.id && g.look === 'crack'))).find(Boolean);
      if (magic) {
        await placeAt(page, standNear(map, { x: magic.x + magic.w / 2 + 60, y: magic.y + 170 }), 'left');
        await page.waitForTimeout(1500);
        await film(page, join(process.cwd(), OUT, `${id}_canh.mp4`), () => page.waitForTimeout(4500));
      }
      if (errors.length) {
        console.log(`FAIL ${id}`, errors.slice(0, 3));
        process.exitCode = 1;
      }
      await page.context().close();
    }
  } finally {
    await browser.close();
  }
}

void main();
