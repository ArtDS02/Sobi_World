// Review one range on a single warmed Battle Lab stage. Run with tsx scripts/animation/v6Shots.ts 1 133.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { V6_TRACKS } from '../../content/schemas/adventure/v6';
import { startServer } from '../anim-review/lib/server';
import { evalIn, openBrowser, openLab } from '../anim-review/lib/session';

const first = Number(process.argv[2] ?? 1);
const last = Number(process.argv[3] ?? 133);
const only = process.argv
  .find((x) => x.startsWith('--only='))
  ?.slice(7)
  .split(',')
  .map(Number);
const all = process.argv.includes('--branches');
const out = 'art_inbox/.codex/v6-review/r3';
mkdirSync(out, { recursive: true });
const srv = await startServer('v6-shots-' + first, 5210 + first);
const { browser } = await openBrowser(true);
try {
  const lab = await openLab(browser, srv.base, 'v6-review');
  const { page } = lab;
  await page.addStyleTag({
    content:
      '[data-stage]{border:0!important;position:fixed!important;inset:0!important;width:1600px!important;height:900px!important;max-width:none!important;max-height:none!important;z-index:99999!important}',
  });
  for (const enemy of [false, true]) {
    const tracks = [...V6_TRACKS.values()].filter(
      (t) => t.n >= first && t.n <= last && ((t.n >= 51 && t.n <= 122) || !!t.card.original?.startsWith('skill_e_')) === enemy,
    );
    if (!tracks.length) continue;
    const config = {
      allies: 3,
      foes: 3,
      fromEnemy: enemy,
      attacker: enemy ? 'enemy_forest_wolf' : 'pig_knight',
      target: enemy ? 'pig_knight' : 'enemy_forest_wolf',
    };
    await evalIn(page, `window.__animLab.configure(${JSON.stringify(config)})`);
    await page.waitForFunction('window.__animLab.ready()');
    await evalIn(page, 'window.__animLab.play()');
    await page.waitForTimeout(1600);
    for (const t of tracks) {
      if ((!all && t.mode !== 'cast') || (only && !only.includes(t.n))) continue;
      await evalIn(page, `window.__animLab.configure({v6:"${t.fx}"});window.__animLab.play()`);
      const hits = t.hits;
      const times = [
        Math.round(t.release * 0.6),
        t.release,
        Math.round((t.release + t.impact) / 2),
        ...hits.map((x) => x + 24),
        t.impact + 160,
        t.settle + Math.round((t.end - t.settle) * 0.17),
        t.settle + Math.round((t.end - t.settle) * 0.68),
      ];
      if (times.length === 7) times.push(t.impact - 45);
      // Keep every authored hit. Drop supplementary aftermath samples first.
      while (times.length > 8) times.splice(3 + hits.length, 1);
      times.sort((a, b) => a - b);
      // Copy synchronously after the requested frame, before WebGL discards the drawing buffer.
      const data = await evalIn<string>(
        page,
        `(() => {
        const stage = window.labGame.canvas;
        const w = stage.width, h = stage.height;
        if (w !== 1600 || h !== 900) throw new Error('Unexpected stage size ' + w + ' x ' + h);
        const sheet = document.createElement('canvas');
        sheet.width = w*4; sheet.height = (h+48)*2;
        const ctx = sheet.getContext('2d');
        ctx.fillStyle = '#132232';
        ctx.fillRect(0,0,sheet.width,sheet.height);
        ctx.font = '26px sans-serif';
        ctx.fillStyle = '#ffe2a8';
        ${JSON.stringify(times)}.forEach((ms,i) => {
          window.__animLab.sample(ms);
          const x = (i % 4)*w, y = Math.floor(i/4)*(h+48);
          ctx.fillText('${t.fx}    ' + ms + ' ms',x+20,y+33);
          ctx.drawImage(stage,x,y+48);
        });
        return sheet.toDataURL('image/jpeg',.84).split(',')[1];
      })()`,
      );
      const bytes = Buffer.from(data, 'base64');
      if (bytes.length < 150000) throw new Error('Blank capture ' + t.fx);
      writeFileSync(join(out, t.fx + '_sheet.jpg'), bytes);
      if (lab.errors.length) throw new Error(lab.errors.join('\\n'));
      console.log(t.fx, times.length);
    }
  }
  await lab.context.close();
} finally {
  await browser.close();
  await srv.close();
}
