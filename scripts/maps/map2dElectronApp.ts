// The real Electron window of `npm run dev:desktop`, for map2dElectron.ts: started through scripts/dev-desktop.mjs on a
// throw-away save folder, driven over --remote-debugging-port, and closed as a player closes it (WM_CLOSE).
import { execFileSync, spawn, type ChildProcess } from 'node:child_process';
import { mkdirSync, realpathSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve, sep } from 'node:path';
import { chromium, type Browser, type BrowserContext, type Page } from '@playwright/test';
import { devUserDataDir } from '../../electron/dataDir';
import { sleep } from './gameForestSteps';

const same = (a: string, b: string) => realpathSync.native(a).toLowerCase() === realpathSync.native(b).toLowerCase();

/**
 * The userData Electron will take for `user` (the very function electron/main.ts calls when not packaged). Throws unless
 * it is a folder inside the system's temp folder: this check must never run on a player's or the dev farm's save.
 */
export function tempUserData(user: string): string {
  const dir = resolve(devUserDataDir(process.env.APPDATA ?? '', user));
  const inTemp = (path: string, temp: string) => path.toLowerCase().startsWith(`${temp.toLowerCase()}${sep}`);
  if (!user || !inTemp(dir, resolve(tmpdir()))) throw new Error(`refusing "${dir}": the save folder must be inside ${tmpdir()}`);
  mkdirSync(dir, { recursive: true });
  // After links and short names are resolved it still has to be in temp.
  if (!inTemp(realpathSync.native(dir), realpathSync.native(tmpdir()))) throw new Error(`refusing "${dir}": it leads outside ${tmpdir()}`);
  return dir;
}

export interface App {
  context: BrowserContext;
  page: Page;
  /** The address main.ts loaded, as the window had it before anything else touched it. */
  loaded: string;
  /** The window still shows that first load: nothing has navigated it since. */
  untouched: boolean;
  /** Pilot files the page asked for since the window was connected, before the game's first module ran. */
  pilotRequests: string[];
  requests: () => number;
  /** The userData the running main process printed. */
  userData: string;
  /** Closes the window with WM_CLOSE (what its X button sends) and waits for dev:desktop to end. */
  close: () => Promise<{ ok: boolean; detail: Record<string, unknown> }>;
}

const answers = (url: string) => fetch(url).then(() => true, () => false);
const modified = (path: string) => {
  try {
    return statSync(path).mtimeMs;
  } catch {
    return 0;
  }
};

const powershell = (command: string) => execFileSync('powershell', ['-NoProfile', '-Command', command], { encoding: 'utf8', timeout: 30_000 }).trim();

function killTree(child: ChildProcess) {
  if (child.exitCode !== null || !child.pid) return;
  try {
    execFileSync('taskkill', ['/PID', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
  } catch {
    // Already gone.
  }
}

let running: ChildProcess | null = null;
/** The dev build in Electron loads slowly: about 2.5 minutes from a start to the plaza (compile, then every asset). */
export const LOAD_MS = 420_000;

/** For a failed run: leaves no window and no dev server behind. */
export const killApp = () => {
  if (running) killTree(running);
};

export async function launchApp(options: { user: string; map2d: boolean; port: number; errors: string[]; flag?: string }): Promise<App> {
  const { user, map2d, port } = options;
  const dir = tempUserData(user);
  const debug = `http://127.0.0.1:${port}`;
  // Something already listening there would be driven instead of our own window.
  if (await answers(`${debug}/json/version`)) throw new Error(`port ${port} is already in use`);
  const env: NodeJS.ProcessEnv = { ...process.env, UNIN_USER_DATA: dir };
  delete env.UNIN_DEV_URL;
  delete env.UNIN_DEV_QUERY;
  // One CSS pixel per screen pixel and no pause for a covered window; ANIM_GPU picks the adapter, as in the browser runs.
  const args = ['scripts/dev-desktop.mjs', ...(map2d ? [options.flag ?? '--map2d'] : []), `--remote-debugging-port=${port}`, '--force-device-scale-factor=1', '--disable-features=CalculateNativeWinOcclusion'];
  if (process.env.ANIM_GPU === 'high') args.push('--force_high_performance_gpu');
  if (process.env.ANIM_GPU === 'low') args.push('--force_low_power_gpu');
  const started = Date.now();
  const child = spawn(process.execPath, args, { env, stdio: ['ignore', 'pipe', 'pipe'] });
  running = child;
  let log = '';
  child.stdout.on('data', (c: Buffer) => (log += c.toString()));
  child.stderr.on('data', (c: Buffer) => (log += c.toString()));
  const exited = new Promise<number | null>((done) => child.on('exit', done));
  const waitFor = async <T>(what: string, get: () => T | Promise<T>, ms = 60_000): Promise<NonNullable<T>> => {
    for (const end = Date.now() + ms; Date.now() < end; await sleep(200)) {
      const value = await get();
      if (value) return value;
      if (child.exitCode !== null) break;
    }
    killTree(child);
    throw new Error(`Electron: no ${what}. Output:\n${log.slice(-2000)}`);
  };

  const userData = await waitFor('userData line', () => /^userData: (.+?)\r?$/m.exec(log)?.[1] ?? '');
  console.log(`Electron userData: ${userData}`);
  if (!same(userData, dir)) {
    killTree(child);
    throw new Error(`Electron runs on "${userData}", not on the throw-away "${dir}": stopped`);
  }
  await waitFor('debugging port', () => answers(`${debug}/json/version`));
  const browser: Browser = await chromium.connectOverCDP(debug);
  const context = browser.contexts()[0]!;
  const page = await waitFor('game window', () => context.pages().find((p) => p.url().startsWith('http://localhost:')));
  page.on('pageerror', (e) => options.errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error') options.errors.push(`console: ${m.text()}`);
  });
  page.on('crash', () => options.errors.push('the renderer crashed'));
  const pilotRequests: string[] = [];
  let requests = 0;
  page.on('request', (r) => {
    requests += 1;
    if (/devMap2d|map2d\/(pilotScene|packView)|scene\.json/.test(r.url())) pilotRequests.push(r.url());
  });
  const loaded = page.url();
  await page.locator('.plazabar__dock').waitFor({ timeout: LOAD_MS });
  await page.waitForTimeout(2500);
  console.log(`plaza ready ${Math.round((Date.now() - started) / 1000)} s after the start (${requests} requests seen)`);

  const close: App['close'] = async () => {
    const asked = Date.now();
    const sent = powershell(
      `$p = Get-CimInstance Win32_Process -Filter "Name='electron.exe'" | Where-Object { $_.CommandLine -like '*--remote-debugging-port=${port}*' -and $_.CommandLine -notlike '*--type=*' } | Select-Object -First 1; if ($p) { (Get-Process -Id $p.ProcessId).CloseMainWindow() }`,
    );
    const code = await Promise.race([exited, sleep(20_000).then(() => 'timeout' as const)]);
    if (code === 'timeout') killTree(child);
    await browser.close().catch(() => undefined);
    // window-state.json is written only by main's 'close' handler, beside the flush it asks the page for.
    const closeHandlerRan = modified(join(dir, 'window-state.json')) >= asked - 50;
    const savedOnClose = modified(join(dir, 'saves', 'save.json')) >= asked - 50;
    return { ok: sent === 'True' && code === 0 && closeHandlerRan && savedOnClose, detail: { wmCloseSent: sent, exitCode: code, closeHandlerRan, saveWrittenAfterCloseAsked: savedOnClose } };
  };
  return { context, page, loaded, untouched: true, pilotRequests, requests: () => requests, userData, close };
}
