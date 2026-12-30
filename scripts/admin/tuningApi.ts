// Admin "Cân bằng & tiến trình" on the dev API: one draft over many content files goes in whole or not at all. The body is the flat table of
// numbers (tools/admin/tuningFields.ts): the base must be what the disk has, only fields the page shows can change, every rule and schema
// holds, and every content module of the game loads with the new files BEFORE anything is written. The numbers before go to
// `.admin-backups/tuning__numbers.json/` (one version = the whole table), each file also to its own history.
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import type * as Fields from '../../tools/admin/tuningFields';
import type * as Groups from '../../tools/admin/tuningGroups';
import type * as Rules from '../../tools/admin/tuningRules';
import type { setContentLocalizer } from '../../src/core/content/load';
import { contentJson } from '../content/format';
import { replaceFile } from './adventureLayoutApi';
import { backupBeforeWrite, readContentBackup } from './contentBackup';
import { EDITABLE_FILES } from './contentCatalog';
import { readContent } from './contentFiles';
import { CONTENT_MODULES, type SaveDeps } from './contentSave';

type Result = { status: number; body: unknown };
export const TUNING_BACKUP = 'tuning/numbers.json';
const refuse = (error: string, status = 400): Result => ({ status, body: { error } });
const same = (a: Fields.Numbers, b: Fields.Numbers) => Object.keys(a).length === Object.keys(b).length && Object.keys(a).every((k) => a[k] === b[k]);

async function current(load: SaveDeps['load']) {
  const fields = (await load('/tools/admin/tuningFields.ts')) as unknown as typeof Fields;
  const { groupsOf, numbersOf } = (await load('/tools/admin/tuningGroups.ts')) as unknown as typeof Groups;
  const files: Fields.Files = Object.fromEntries(fields.TUNING_FILES.map((f) => [f, readContent(f)]));
  const groups = groupsOf(files, (id) => id);
  return { fields, files, groups, now: numbersOf(files, groups) };
}

/** The files a draft would write, or why the game cannot take it. Writes nothing. */
async function checked(body: { base?: unknown; value?: unknown }, { load, invalidate }: SaveDeps): Promise<{ no: Result } | { files: Map<string, unknown>; now: Fields.Numbers }> {
  const { fields, files, groups, now } = await current(load);
  const { base, value } = body;
  if (!fields.isNumbers(base) || !fields.isNumbers(value)) return { no: refuse('Thiếu số gốc hoặc bản nháp.') };
  if (!same(base, now)) return { no: refuse('Số trên đĩa đã đổi. Bản nháp vẫn được giữ. Tải lại Admin để xem và xử lý xung đột.', 409) };
  if (Object.keys(value).length !== Object.keys(now).length || Object.keys(value).some((k) => !Object.hasOwn(now, k))) return { no: refuse('Bản nháp có số mà trang này không chỉnh, hoặc thiếu số.') };
  const schemas = new Map<string, unknown>();
  for (const file of new Set(fields.changedKeys(now, value).map(fields.fileOf))) {
    const def = EDITABLE_FILES.find((f) => f.file === file);
    const [path, name] = def ? [def.schemaPath!, def.exportName!] : ['/content/schemas/shared/shop.ts', 'shopFileSchema'];
    schemas.set(file, (await load(path))[name]);
  }
  const { judge } = (await load('/tools/admin/tuningRules.ts')) as unknown as typeof Rules;
  const { errors } = judge(files, groups, now, value, (file) => (schemas.get(file) as ReturnType<Parameters<typeof judge>[4]>) ?? null, (id) => id);
  if (errors.length) return { no: refuse(errors.join('\n')) };
  const next = fields.withNumbers(files, now, value);
  const moved = new Map(Object.keys(files).filter((f) => next[f] !== files[f]).map((f) => [f, next[f]]));
  if (moved.size) {
    // The game's own cross-check, on the files as they would be.
    try {
      invalidate();
      const loader = (await load('/src/core/content/load.ts')) as { setContentLocalizer: typeof setContentLocalizer };
      loader.setContentLocalizer((file, raw) => moved.get(file) ?? raw);
      for (const mod of CONTENT_MODULES) await load(mod);
    } catch (e) {
      return { no: refuse(`Game không nạp được số mới: ${e instanceof Error ? e.message : String(e)}`) };
    } finally {
      invalidate();
    }
  }
  return { files: moved, now };
}

export async function applyTuning(body: { base?: unknown; value?: unknown }, deps: SaveDeps): Promise<Result> {
  const r = await checked(body, deps);
  if ('no' in r) return r.no;
  if (!r.files.size) return { status: 200, body: { ok: true, files: [] } };
  const before = new Map([...r.files.keys()].map((f) => [f, readFileSync(`content/${f}`, 'utf8')]));
  const at = Date.now();
  for (const [file, text] of before) backupBeforeWrite(file, text, at);
  backupBeforeWrite(TUNING_BACKUP, contentJson(r.now), at);
  const written: string[] = [];
  try {
    for (const [file, value] of r.files) {
      replaceFile(`content/${file}`, contentJson(value));
      written.push(file);
    }
  } catch (e) {
    for (const file of written) replaceFile(`content/${file}`, before.get(file)!);
    throw e;
  } finally {
    deps.invalidate();
  }
  return { status: 200, body: { ok: true, files: written } };
}

export function tuningVersion(name: string): Result {
  try {
    return { status: 200, body: { value: JSON.parse(readContentBackup(TUNING_BACKUP, name)) } };
  } catch {
    return refuse('Không đọc được phiên bản đã chọn.', 404);
  }
}

// ---- What the numbers do to a player: the project's own bot (npm run sim:full) plays the game as it is and with the draft.
const SEEDS = [1, 2, 3];
const DAYS = 30;
const AT_A_TIME = 3;
let simulating = false;

function play(seed: number, files: Record<string, unknown>): Promise<unknown> {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ['--import', 'tsx', 'scripts/economy/tuningRun.ts', String(seed), String(DAYS)], { windowsHide: true, timeout: 120_000 });
    let out = '';
    let err = '';
    child.stdout.on('data', (d) => { out += String(d); });
    child.stderr.on('data', (d) => { err += String(d); });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code !== 0) return reject(new Error(`Mô phỏng dừng giữa chừng: ${err.slice(-400) || `mã ${code}`}`));
      resolve(JSON.parse(out));
    });
    child.stdin.end(JSON.stringify(files));
  });
}

export async function simulateTuning(body: { base?: unknown; value?: unknown }, deps: SaveDeps, serially: (fn: () => ReturnType<typeof checked>) => ReturnType<typeof checked>): Promise<Result> {
  if (simulating) return refuse('Đang có một lượt mô phỏng khác.', 409);
  simulating = true;
  try {
    const r = await serially(() => checked(body, deps));
    if ('no' in r) return r.no;
    const draft = Object.fromEntries(r.files);
    const jobs = [{}, draft].flatMap((files) => SEEDS.map((seed) => ({ files, seed })));
    const runs: unknown[] = [];
    let next = 0;
    await Promise.all(Array.from({ length: AT_A_TIME }, async () => {
      while (next < jobs.length) {
        const i = next++;
        runs[i] = await play(jobs[i]!.seed, jobs[i]!.files);
      }
    }));
    return { status: 200, body: { days: DAYS, now: runs.slice(0, SEEDS.length), draft: runs.slice(SEEDS.length) } };
  } finally {
    simulating = false;
  }
}
