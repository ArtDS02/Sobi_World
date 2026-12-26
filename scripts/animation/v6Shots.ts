// Contact sheets of many skills on one warmed Battle Lab stage, played frame by frame on the page's own clock (nothing is jumped over).
//   npx tsx scripts/animation/v6Shots.ts <id,id,…> [--out=dir] [--port=5210] [--foes=3] [--marks=ms,ms,…]
// An id is a V6 key (`v6_043_plus`) or a skill of the game (`skill_v6_043`, `skill_ld_chain`). One JPG per id: eight frames, 800 × 450 each.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { V6_TRACKS, type V6Id } from '../../content/schemas/adventure/v6';
import { startServer } from '../anim-review/lib/server';
import { evalIn, openBrowser, openLab, type LabInfo } from '../anim-review/lib/session';

const arg = (n: string) => process.argv.find((x) => x.startsWith(`--${n}=`))?.slice(n.length + 3);
const ids = (process.argv[2] ?? '').split(',').filter(Boolean);
const out = arg('out') ?? 'art_inbox/v6/sheets';
const port = Number(arg('port') ?? 5210);
const foes = Number(arg('foes') ?? 3);
const skills = new Map((JSON.parse(readFileSync('content/adventure/skills.json', 'utf8')) as { skills: { id: string; type: string }[] }).skills.map((s) => [s.id, s]));
mkdirSync(out, { recursive: true });

const GRAB = `(() => {
  const hold = document.createElement('canvas');
  hold.width = 3200; hold.height = 960;
  const ctx = hold.getContext('2d');
  ctx.font = '22px sans-serif';
  let want = null;
  const seen = new WeakSet();
  const shoot = () => {
    if (!want) return;
    const x = (want.i % 4) * 800, y = Math.floor(want.i / 4) * 480;
    ctx.fillStyle = '#132232'; ctx.fillRect(x, y, 800, 30);
    ctx.fillStyle = '#ffe2a8'; ctx.fillText(want.label, x + 8, y + 22);
    ctx.drawImage(window.labGame.canvas, x, y + 30, 800, 450);
    want = null;
  };
  window.__grab = (i, label) => {
    // The lab makes a new game when the sides change.
    if (!seen.has(window.labGame)) { seen.add(window.labGame); window.labGame.events.on('postrender', shoot); }
    want = { i, label };
  };
  window.__blank = () => { want = null; ctx.clearRect(0, 0, hold.width, hold.height); };
  window.__sheet = () => hold.toDataURL('image/jpeg', .85).split(',')[1];
})()`;

const srv = await startServer(`v6-shots-${port}`, port);
const { browser } = await openBrowser(true);
try {
  const lab = await openLab(browser, srv.base, 'v6-review');
  const { page } = lab;
  await page.addStyleTag({
    content:
      '[data-stage]{border:0!important;position:fixed!important;inset:0!important;width:1600px!important;height:900px!important;max-width:none!important;max-height:none!important;z-index:99999!important}',
  });
  let hooked = false;
  for (const id of ids) {
    const track = V6_TRACKS.get(id as V6Id);
    const sk = skills.get(id);
    if (!track && !sk) throw new Error(`unknown id ${id}`);
    const enemy = track ? (track.n >= 51 && track.n <= 122) || !!track.card.original?.startsWith('skill_e_') : sk!.type === 'enemy';
    const config = {
      ...(track ? { skill: '', v6: id } : { skill: id, v6: '' }), allies: 3, foes, fromEnemy: enemy, crit: false, ko: false, fast: false, reduce: false,
      attacker: enemy ? 'enemy_forest_wolf' : 'pig_knight', target: enemy ? 'pig_knight' : 'enemy_forest_wolf',
    };
    await evalIn(page, `window.__animLab.configure(${JSON.stringify(config)})`);
    await page.waitForFunction('window.__animLab.ready()');
    if (!hooked) {
      await evalIn(page, 'window.__animLab.play()');
      await page.waitForTimeout(3000);
      await evalIn(page, GRAB);
      hooked = true;
    }
    // Pictures its acts name are asked for by a first play, then loaded on the running clock.
    await evalIn(page, 'window.__animLab.play()');
    await page.waitForTimeout(250);
    await page.waitForFunction('window.__animLab.settled()');
    await evalIn(page, 'window.__blank()');
    await evalIn(page, 'window.__animLab.play()');
    const info = await evalIn<LabInfo>(page, 'window.__animLab.info()');
    const b = info.beats[0]!;
    const r = b.release - b.start, h = b.impact - b.start, e = b.end - b.start;
    const own = arg('marks')?.split(',').map(Number);
    const times = (own ?? [r * 0.6, r, (r + h) / 2, h + 30, h + 130, h + 300, h + (e - h) * 0.5, h + (e - h) * 0.78]).map((t) => Math.round(b.start + t)).sort((x, y) => x - y);
    let at = 0;
    for (const [i, t] of times.entries()) {
      await page.clock.runFor(Math.max(1, t - at - 20));
      await evalIn(page, `window.__grab(${i}, '${id}  ${t} ms (impact ${b.impact})')`);
      await page.clock.runFor(20);
      at = Math.max(at + 21, t);
    }
    const data = await evalIn<string>(page, 'window.__sheet()');
    writeFileSync(join(out, `${id}.jpg`), Buffer.from(data, 'base64'));
    if (lab.errors.length) throw new Error(lab.errors.join('\n'));
    console.log(id, times.join(' '));
    await page.clock.runFor(Math.max(1, b.end - at + 400));
  }
  await lab.context.close();
} finally {
  await browser.close();
  await srv.close();
}
