// `map2dDeep.ts --cdp <port>`: the steps of the Deep Forest run on the window of `npm run dev:desktop -- --m2d
// --remote-debugging-port=<port>` instead of a browser of their own. The steps open and close "contexts" (a page loaded
// again is how a save edit takes effect); here the window's one page stands in for every context, and closing one leaves
// the game for a JSON file of the dev server (the game's own flush runs on that unload, then the save may be edited).
import { chromium, type Browser, type Page } from '@playwright/test';
import { requireTempDir } from './gameForestSteps';

export interface Electron { browser: Browser; page: Page; fake: Browser; real: Browser }

/** Connects to the window and returns a stand-in `Browser` for `Env.browser`. `blank` = a dev-server URL that is not the game. */
export async function connectElectron(port: string, userData: string, blank: string): Promise<Electron> {
  requireTempDir(userData);
  const real = await chromium.connectOverCDP(`http://127.0.0.1:${port}`);
  const context = real.contexts()[0];
  const page = context?.pages().find((p) => p.url().startsWith('http://localhost:'));
  if (!context || !page) throw new Error(`port ${port}: no game window (is dev:desktop running with --remote-debugging-port=${port}?)`);
  const shared = new Proxy(context, {
    get(target, key) {
      if (key === 'newPage') return async () => page;
      if (key === 'close') return async () => void (await page.goto(blank).catch(() => undefined));
      const value = Reflect.get(target, key, target) as unknown;
      return typeof value === 'function' ? value.bind(target) : value;
    },
  });
  const fake = { newContext: async () => shared, close: async () => undefined } as unknown as Browser;
  return { browser: real, page, fake, real };
}
