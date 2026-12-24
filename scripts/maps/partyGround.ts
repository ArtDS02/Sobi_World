// `npx tsx scripts/maps/partyGround.ts --review --base "http://localhost:<port>/?dev&m2d" [--maps a,b] [--shots <dir>]`
// The companions stay on the way (decision 105): puts the party down at every entrance of each map, walks it about, and reads every
// frame where the companions stand in the running game. Fails when one stands on ground the party cannot walk on.
import './reviewFlag';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import type { Browser } from '@playwright/test';
import { MAP_LIST, type AreaMap } from '../../src/areas/adventure/logic/config/content';
import { walkableOf } from '../../src/areas/adventure/logic/maps';
import { canStand } from '../../src/systems/character';
import { openBrowser } from '../anim-review/lib/session';
import { placeAt } from './map2dDeepKit';
import { closeTips } from './map2dFxTips';
import { hold, waitInPage } from './map2dPilotKit';

const arg = (name: string) => (process.argv.includes(`--${name}`) ? process.argv[process.argv.indexOf(`--${name}`) + 1] : undefined);
const SHOTS = arg('shots');
const WALKS = [['ArrowRight'], ['ArrowDown'], ['ArrowLeft'], ['ArrowUp'], ['ArrowRight', 'ArrowDown'], ['ArrowLeft', 'ArrowUp']];
/** A companion is drawn this far (px) under the point it stands on (walker.ts). */
const DRAWN_LOWER = 4;
const OUT = { up: 'ArrowDown', down: 'ArrowUp', left: 'ArrowRight', right: 'ArrowLeft' } as const;

async function judge(browser: Browser, map: AreaMap): Promise<string> {
  const page = await (await browser.newContext({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 })).newPage();
  page.setDefaultTimeout(60_000);
  const said: string[] = [];
  page.on('console', (m) => m.text().startsWith('map2d') && said.push(m.text()));
  page.on('requestfailed', (r) => said.push(r.url().slice(-90)));
  try {
    await page.goto(`${arg('base')}&adventureReview=${map.id}`, { timeout: 90_000 });
    if ((await waitInPage(page, 'window.map2dGame && window.map2dGame.state().active', 90_000)) === null) return `FAIL ${map.id}: not drawn ${said.join(' | ')}`;
    await closeTips(page);
    await page.evaluate(`(() => { window.__party = []; const f = () => { const s = window.map2dGame.state(); if (s.mapId === '${map.id}') for (const p of s.followers) window.__party.push([p.x, p.y]); requestAnimationFrame(f); }; f(); })()`);
    const t = map.tile;
    let n = 0;
    for (const s of map.spawns ?? []) {
      await placeAt(page, { x: (s.x + 0.5) * t, y: (s.y + 0.5) * t }, s.facing);
      await page.waitForTimeout(250);
      if (SHOTS) await page.screenshot({ path: join(SHOTS, `${map.id}_${(n += 1)}.png`) });
      // Never back out through the way in: that leaves the map.
      const out = OUT[s.facing ?? 'down'];
      for (const keys of WALKS) if (!keys.includes(out)) await hold(page, keys, 260);
    }
    const seen = (await page.evaluate('window.__party')) as [number, number][];
    // Two px: positions are rounded to whole screen pixels. Picture spots are read, so the feet box is one of them.
    const w = { ...walkableOf(map), halfW: 4, halfH: 2 };
    const off = seen.filter(([x, y]) => !canStand({ x, y: y - DRAWN_LOWER }, w));
    return `${off.length ? 'FAIL' : 'ok'} ${map.id}: ${seen.length} spots, ${off.length} off the way ${off.slice(0, 3).map((p) => p.map(Math.round).join(',')).join(' ')}`;
  } finally {
    await page.context().close();
  }
}

async function main() {
  if (SHOTS) mkdirSync(SHOTS, { recursive: true });
  const only = arg('maps')?.split(',');
  const maps = MAP_LIST.filter((m) => !only || only.includes(m.id));
  const { browser } = await openBrowser(true);
  try {
    await Promise.all(
      Array.from({ length: 2 }, async () => {
        for (let m = maps.shift(); m; m = maps.shift()) {
          const line = await judge(browser, m);
          console.log(line);
          if (line.startsWith('FAIL')) process.exitCode = 1;
        }
      }),
    );
  } finally {
    await browser.close();
  }
}

void main();
