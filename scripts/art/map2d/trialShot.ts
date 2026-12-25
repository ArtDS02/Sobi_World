// Screenshots of a pack on the dev trial page (tools/map2d), 1600x900, with the party placed at the given spots.
//   ANIM_GPU=high npx tsx scripts/art/map2d/trialShot.ts --pack <repo path> --out <folder> --at p11=620,230 [--at ...]
//     [--base http://localhost:5197] [--strip walk=820,860,1,0 --frames 16 --frameMs 125]
// --strip <name>=x,y,dx,dy: the party starts at game px (x, y) and walks toward (dx, dy); after a short run-up the page's
// clock is stepped by exactly --frameMs between --frames numbered shots in <out>/strip_<name>/ (Playwright fake clock,
// so the spacing is game time, not the time a screenshot takes). Only motion the trial page already has.
// Needs the dev server of the repo running. Prints the GPU adapter, and for every spot where the pieces of
// --landmark <asset file> sit in the frame (visible height as a share of the frame). Exit code 1 on a page error.
import { mkdirSync, writeFileSync } from 'node:fs';
import { openBrowser } from '../../anim-review/lib/session';

const argv = process.argv.slice(2);
const all = (name: string) => argv.flatMap((a, i) => (a === `--${name}` ? [argv[i + 1]!] : []));
const one = (name: string, fallback: string) => all(name)[0] ?? fallback;

const base = one('base', 'http://localhost:5197');
const pack = one('pack', 'art_inbox/.codex/map-2d/rung-sau-goi').replace(/^\/+/, '');
const out = one('out', 'art_inbox/agent-loop/map-2d/U5a/v1');
const landmark = one('landmark', '');
const strips = all('strip').map((s) => {
  const [label, v] = s.split('=') as [string, string];
  const [x, y, dx, dy] = v.split(',').map(Number) as [number, number, number, number];
  return { label, x, y, dx, dy };
});
const frames = Number(one('frames', '16'));
const frameMs = Number(one('frameMs', '125'));
const spots = all('at').map((s) => {
  const [label, xy] = s.split('=') as [string, string];
  const [x, y] = xy.split(',').map(Number) as [number, number];
  return { label, x, y };
});

mkdirSync(out, { recursive: true });
const { browser, gpu } = await openBrowser(true);
const errors: string[] = [];
try {
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  if (strips.length) await page.clock.install();
  await page.goto(`${base}/tools/map2d/trial.html?pack=/${pack}`);
  await page.waitForFunction(() => 'trial' in window, undefined, { timeout: 120_000 });
  const adapter = await page.evaluate(() => {
    const gl = document.createElement('canvas').getContext('webgl');
    const info = gl?.getExtension('WEBGL_debug_renderer_info');
    return info ? String(gl!.getParameter(info.UNMASKED_RENDERER_WEBGL)) : 'unknown';
  });
  console.log(`browser ${gpu}; adapter: ${adapter}; ANIM_GPU=${process.env.ANIM_GPU ?? '(unset)'}`);
  for (const spot of spots) {
    await page.evaluate(({ x, y }) => (window as unknown as { trial: { place(x: number, y: number): void } }).trial.place(x, y), spot);
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${out}/trial-${spot.label}.png` });
    console.log(`trial-${spot.label}.png: party at game px (${spot.x}, ${spot.y})`);
    if (!landmark) continue;
    // Same camera rule as the trial page at 1600x900 (zoom 1, follows the leader 60 px up, clamped to the pack).
    const seen = await page.evaluate(
      async ({ url, file, x, y }) => {
        const scene = await (await fetch(`/${url}/scene.json`)).json();
        const piece = scene.pieces.find((p: { file?: string }) => p.file === file);
        if (!piece) return null;
        const img = new Image();
        img.src = `/${url}/${scene.files[piece.key]}`;
        await img.decode();
        const canvas = new OffscreenCanvas(img.width, img.height);
        const pen = canvas.getContext('2d')!;
        pen.drawImage(img, 0, 0);
        const data = pen.getImageData(0, 0, img.width, img.height).data;
        let top = img.height;
        let bottom = 0;
        for (let i = 3; i < data.length; i += 4) {
          if (data[i]! <= 100) continue;
          const row = Math.floor(i / 4 / img.width);
          top = Math.min(top, row);
          bottom = Math.max(bottom, row + 1);
        }
        const camTop = Math.min(scene.height - 450, Math.max(450, y - 60)) - 450;
        const camLeft = Math.min(scene.width - 800, Math.max(800, x)) - 800;
        const y0 = piece.y - piece.ay + top - camTop;
        const y1 = piece.y - piece.ay + bottom - camTop;
        const x0 = piece.x - piece.ax - camLeft;
        return { height: y1 - y0, share: (Math.min(900, y1) - Math.max(0, y0)) / 900, box: [x0, y0, x0 + piece.w, y1].map(Math.round) };
      },
      { url: pack, file: landmark, x: spot.x, y: spot.y },
    );
    console.log(
      seen
        ? `  landmark: ${seen.height.toFixed(0)} px tall, in frame ${(seen.share * 100).toFixed(1)} % of 900 (1/8 = 12.5 %), box ${seen.box.join(',')}`
        : '  landmark: not in the pack',
    );
  }
  type Trial = { place(x: number, y: number): void; walk(x: number, y: number): void; state(): { x: number; y: number } };
  for (const strip of strips) {
    const dir = `${out}/strip_${strip.label}`;
    mkdirSync(dir, { recursive: true });
    await page.evaluate(({ x, y }) => (window as unknown as { trial: Trial }).trial.place(x, y), strip);
    await page.waitForTimeout(800);
    const now = await page.evaluate(() => Date.now());
    await page.clock.pauseAt(now + 100);
    await page.evaluate(({ dx, dy }) => (window as unknown as { trial: Trial }).trial.walk(dx, dy), strip);
    await page.clock.runFor(900); // run-up: the followers line up behind the leader
    const log: string[] = [];
    for (let i = 0; i < frames; i += 1) {
      const name = `${String(i + 1).padStart(2, '0')}.png`;
      await page.screenshot({ path: `${dir}/${name}` });
      const at = await page.evaluate(() => (window as unknown as { trial: Trial }).trial.state());
      log.push(`${name}  t=${i * frameMs} ms  leader (${at.x}, ${at.y})`);
      await page.clock.runFor(frameMs);
    }
    await page.evaluate(() => (window as unknown as { trial: Trial }).trial.walk(0, 0));
    await page.clock.resume();
    log.unshift(`strip ${strip.label}: ${frames} frames, ${frameMs} ms of page time between frames, 1600x900; ${gpu}`);
    writeFileSync(`${dir}/frames.txt`, `${log.join('\n')}\n`);
    console.log(log.join('\n'));
  }
} finally {
  await browser.close();
}
if (errors.length) console.log(`page errors:\n${errors.join('\n')}`);
process.exit(errors.length ? 1 : 0);
