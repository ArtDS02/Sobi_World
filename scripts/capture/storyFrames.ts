// Compares the films' frames drawn by the game's code with the approved v2 videos (decision 108). Headless; no window opens.
//   npx tsx scripts/capture/storyFrames.ts <out dir> [B01 ...]        (STORY_PORT picks the server's port)
// Writes <scene>.png (left: video, right: game) and prints the mean difference of each moment (0..255).
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { chromium } from '@playwright/test';
import { createServer } from 'vite';
import { CUTSCENES } from '../../src/core/story/content';

const VIDEOS = 'art_inbox/.codex/ban-giao-v2/cutscene';
const [outArg = 'art_inbox/_story_frames', ...only] = process.argv.slice(2);
const out = resolve(outArg);
mkdirSync(out, { recursive: true });

const videoOf = (id: string): string => {
  const file = readdirSync(VIDEOS, { recursive: true, encoding: 'utf8' }).find((f) => f.includes(id) && f.endsWith('-khong-chu.mp4'));
  if (!file) throw new Error(`no video of ${id} in ${VIDEOS}`);
  return join(VIDEOS, file);
};

const server = await createServer({ cacheDir: 'node_modules/.vite-story', server: { port: Number(process.env.STORY_PORT ?? 0), strictPort: true, host: '127.0.0.1', hmr: false, watch: null }, logLevel: 'error' });
await server.listen();
const base = server.resolvedUrls!.local[0]!;
const browser = await chromium.launch({ channel: process.env.ANIM_BROWSER ?? 'chrome', headless: true });
try {
  const page = await browser.newPage();
  // A page of the server without the game on it.
  await page.route('**/blank.html', (r) => r.fulfill({ contentType: 'text/html', body: '<!doctype html><canvas width=1600 height=900></canvas>' }));
  await page.goto(`${base}blank.html`);
  for (const scene of CUTSCENES.filter((s) => only.length === 0 || only.includes(s.id))) {
    // Two moments a picture and the middle of each crossfade.
    const times = [...new Set(scene.shots.flatMap((at, i) => {
      const end = scene.shots[i + 1] ?? scene.seconds - 1.5;
      return [at + 0.1, at + (end - at) * 0.45, at + (end - at) * 0.85];
    }).map((t) => Math.round(t * 30) / 30))];
    const spent = (await page.evaluate(`(async () => {
      const { FILMS } = await import('/src/ui/story/films.ts');
      const raw = await (await fetch('/assets/manifest/assets.json')).json();
      const rows = Object.values(raw).filter(Array.isArray).flat();
      const fileOf = (ref) => { const [id, key] = ref.split(':'); const r = rows.find((x) => x.id === id); return key === 'wake' ? r.wakeAsset : key === 'sleep' ? r.sleepAsset : key ? r.states[key] : r.asset; };
      const art = {};
      for (const [name, ref] of Object.entries(${JSON.stringify(scene.art)})) { const im = new Image(); im.src = '/assets/' + fileOf(ref); await im.decode(); art[name] = im; }
      const ctx = document.querySelector('canvas').getContext('2d');
      const paint = FILMS['${scene.id}']({ ctx, art, seconds: ${scene.seconds}, variant: null });
      window.__draw = (t) => { ctx.setTransform(1, 0, 0, 1, 0, 0); paint(t, false); };
      const from = performance.now();
      for (let i = 0; i < 40; i++) window.__draw(${scene.seconds} * i / 40);
      ctx.getImageData(0, 0, 1, 1);
      return (performance.now() - from) / 40;
    })()`)) as number;
    const names: string[] = [];
    for (const [i, t] of times.entries()) {
      const url = (await page.evaluate(`(window.__draw(${t}), document.querySelector('canvas').toDataURL('image/png'))`)) as string;
      const game = join(out, `${scene.id}-${i}-game.png`);
      const video = join(out, `${scene.id}-${i}-video.png`);
      writeFileSync(game, Buffer.from(url.slice(url.indexOf(',') + 1), 'base64'));
      execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(t), '-i', videoOf(scene.id), '-frames:v', '1', video]);
      names.push(`${t.toFixed(2)}s`);
    }
    execFileSync('python', ['scripts/art/cutscene/compare.py', out, scene.id, ...names], { stdio: 'inherit' });
    console.log(`${scene.id}: ${spent.toFixed(1)} ms a frame (software canvas)`);
  }
} finally {
  await browser.close();
  await server.close();
}
