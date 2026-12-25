// Writes build/THIRD_PARTY_LICENSES.txt: the licence text of every package that ends up in the game (runtime dependencies, direct and
// indirect). electron-builder puts it beside the game; Electron and Chromium bring their own files there.
// Usage: npx tsx scripts/build/licences.ts
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

interface Pack { name: string; version: string; license?: string; dependencies?: Record<string, string> }
/** Licences a closed, sold game may ship with, given their notice. */
const FREE = /^(MIT|ISC|OFL-1\.1|BSD-[23]-Clause|Apache-2\.0|0BSD|Zlib)$/;
const read = (dir: string) => JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')) as Pack;

const found = new Map<string, string>();
const problems: string[] = [];
function visit(name: string, from: string) {
  const dir = [join(from, 'node_modules', name), join('node_modules', name)].find((d) => existsSync(d));
  if (!dir) return void problems.push(`${name}: not installed`);
  const p = read(dir);
  const id = `${p.name} ${p.version}`;
  if (found.has(id)) return;
  const file = readdirSync(dir).find((f) => /^licen[cs]e/i.test(f));
  if (!file) problems.push(`${id}: no licence file`);
  if (!FREE.test(p.license ?? '')) problems.push(`${id}: licence "${p.license ?? 'none'}" needs a look`);
  found.set(id, `${id} — ${p.license ?? '?'}\n\n${file ? readFileSync(join(dir, file), 'utf8').trim() : ''}`);
  for (const d of Object.keys(p.dependencies ?? {})) visit(d, dir);
}
for (const d of Object.keys(read('.').dependencies ?? {})) visit(d, '.');
if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exit(1);
}
const line = '='.repeat(80);
const head = 'Sobi World uses the following open source packages. Electron and Chromium: see LICENSE.electron.txt and LICENSES.chromium.html.';
writeFileSync('build/THIRD_PARTY_LICENSES.txt', `${[head, ...[...found.keys()].sort().map((k) => found.get(k)!)].join(`\n\n${line}\n`).replace(/\r\n/g, '\n')}\n`);
console.log(`licences OK: ${[...found.keys()].sort().join(', ')}`);
