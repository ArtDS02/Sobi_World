// `npx tsx scripts/maps/gateLook.ts --review --base "http://localhost:<port>/?dev&m2d" --out <dir> [--maps a,b]`
// The gates and ways out of the layered 2D maps in both states, as the running game draws them: <map>_khoa.png (everything shut) and
// <map>_mo.png (everything open), one screen px per game px, the party away in a corner. <map>.json lists where each one lies.
import './reviewFlag';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Browser } from '@playwright/test';
import { MAP_LIST, type AreaMap } from '../../src/areas/adventure/logic/config/content';
import { openBrowser } from '../anim-review/lib/session';
import { overview, placeAt } from './map2dDeepKit';
import { closeTips } from './map2dFxTips';
import { waitInPage } from './map2dPilotKit';

const arg = (name: string) => (process.argv.includes(`--${name}`) ? process.argv[process.argv.indexOf(`--${name}`) + 1] : undefined);
const OUT = arg('out')!;

async function look(browser: Browser, map: AreaMap) {
  const size = { width: map.cols * map.tile, height: map.rows * map.tile + 60 };
  const page = await (await browser.newContext({ viewport: size, deviceScaleFactor: 1 })).newPage();
  page.setDefaultTimeout(60_000);
  const said: string[] = [];
  page.on('console', (m) => m.text().startsWith('map2d') && said.push(m.text()));
  page.on('requestfailed', (r) => said.push(r.url().slice(-90)));
  try {
    await page.goto(`${arg('base')}&adventureReview=${map.id}`, { timeout: 90_000 });
    if ((await waitInPage(page, 'window.map2dGame && window.map2dGame.state().active', 90_000)) === null) throw new Error(`${map.id} not drawn ${said.join(' | ')}`);
    await closeTips(page);
    await page.addStyleTag({ content: '.adventure-explore, .notices, .hud, [class*=bubble] { visibility: hidden !important; }' });
    await placeAt(page, { x: 20, y: map.rows * map.tile - 10 });
    await overview(page, true);
    for (const open of [false, true]) {
      const force = { openedGates: open ? map.gates.map((g) => g.id) : [], exits: map.exits.map((e) => ({ id: e.id, open, lock: open ? null : 'zone', forward: true })) };
      await page.evaluate(`window.map2dGame.force(${JSON.stringify(force)})`);
      await page.waitForTimeout(500);
      await page.screenshot({ path: join(OUT, `${map.id}_${open ? 'mo' : 'khoa'}.png`) });
    }
    const things = (await page.evaluate('window.map2dGame.things()')) as { kind: string; id: string; left: number; top: number; w: number; h: number }[];
    const view = await page.evaluate('window.map2dGame.state().view');
    const tiles = Object.fromEntries([...map.gates, ...map.exits].map((g) => [g.id, [g.x, g.y, g.w, g.h].map((v) => v * map.tile)]));
    writeFileSync(join(OUT, `${map.id}.json`), JSON.stringify({ view, tiles, things: things.filter((t) => t.kind === 'gate' || t.kind === 'exit') }));
    console.log(`ok ${map.id}`);
  } finally {
    await page.context().close();
  }
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const only = arg('maps')?.split(',');
  const maps = MAP_LIST.filter((m) => !only || only.includes(m.id));
  const { browser } = await openBrowser(true);
  try {
    await Promise.all(Array.from({ length: 2 }, async () => {
      for (let m = maps.shift(); m; m = maps.shift()) await look(browser, m).catch((e: Error) => {
        process.exitCode = 1;
        console.log(`FAIL ${e.message}`);
      });
    }));
  } finally {
    await browser.close();
  }
}

void main();
