// `npm run dev:desktop`: Vite dev server + Electron pointed at it (spec §13.3). The only place a
// dev port exists; the shipped app loads app://game/index.html.
import { spawn } from 'node:child_process';
import electronPath from 'electron';
import { build, createServer } from 'vite';

// `--map2d` (the layered 2D map pilot, F8 on a trip) opens the game's page with ?dev&map2d; the query goes apart from
// UNIN_DEV_URL, which stays the prefix electron/main.ts allows requests by. Without the flag the query is empty.
const args = process.argv.slice(2);
const map2d = args.includes('--map2d');

await build({ configFile: 'vite.electron.config.ts', logLevel: 'warn' });
// build() leaves NODE_ENV=production in this process, and a server created after it serves import.meta.env.DEV = false,
// which leaves every dev-only tool out of the game. The pilot is one, so its flag puts the server in development mode.
if (map2d) process.env.NODE_ENV = 'development';
const server = await createServer({ server: { port: 5174, strictPort: true } });
await server.listen();
const url = server.resolvedUrls?.local[0];
if (!url) throw new Error('Vite dev server has no local URL');

// Every other CLI arg goes to Electron, e.g. `npm run dev:desktop -- --remote-debugging-port=9333`.
const child = spawn(String(electronPath), ['.', ...args.filter((a) => a !== '--map2d')], {
  stdio: 'inherit',
  env: { ...process.env, UNIN_DEV_URL: url, UNIN_DEV_QUERY: map2d ? 'dev&map2d' : '' },
});
child.on('exit', async (code) => {
  await server.close();
  process.exit(code ?? 0);
});
