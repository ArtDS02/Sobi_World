// Admin "Bản đồ › Adventure" on the dev API: where the things of one painted area stand. The draft holds positions only; the page also
// sends the walk grid cut again for them (it has the pictures). Nothing is written unless the base is what the disk has, only movable
// things moved and every rule holds (tools/admin/adventureRules.ts); then the area's row in maps.json and its
// grid in walk.json change together. The version before goes to `.admin-backups/adventure__layout__<map>.json/`.
import { createHash, randomUUID } from 'node:crypto';
import { existsSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import type * as Ground from '../../tools/admin/adventureGround';
import type * as Rules from '../../tools/admin/adventureRules';
import type * as S from '../../tools/admin/adventureSpots';
import type { AreaMap } from '../../src/areas/adventure/logic/config/content';
import type { AreaGrid } from '../../src/areas/adventure/logic/ground';
import type { Pack } from '../../src/areas/adventure/logic/map2d/pack';
import { contentJson } from '../content/format';
import { backupBeforeWrite, listContentBackups, readContentBackup } from './contentBackup';
import { schemaProblems } from './contentFiles';
import type { SaveDeps } from './contentSave';

type Result = { status: number; body: unknown };
const MAPS = 'content/adventure/maps.json';
const WALK = 'content/adventure/walk.json';
const MAP_ID = /^map_[a-z0-9_]+$/;

export interface AdventureLayoutBody {
  map?: string;
  base?: unknown;
  value?: unknown;
  /** The rows of the grid cut for `value`. */
  ground?: unknown;
}

/** One kept version: the area's row, its grid and the pack that grid was cut from. */
interface Version { map: S.RawMap; ground: AreaGrid; pack: string }

const refuse = (error: string, status = 400): Result => ({ status, body: { error } });
export const layoutBackupFile = (mapId: string) => `adventure/layout/${mapId}.json`;
const packPath = (mapId: string) => `public/assets/maps2d/${mapId}/scene.json`;

/** Written beside the file, then put in its place: a reader never sees half of it. */
export function replaceFile(path: string, text: string) {
  const temporary = `${path}.${randomUUID()}.tmp`;
  try {
    writeFileSync(temporary, text, { flag: 'wx' });
    renameSync(temporary, path);
  } finally {
    rmSync(temporary, { force: true });
  }
}

/** An older version with exactly these positions gives its own grid back, so a restore is the file it was. */
function keptGround(file: string, row: S.RawMap, pack: string): AreaGrid | null {
  for (const { name } of listContentBackups(file)) {
    const old = JSON.parse(readContentBackup(file, name)) as Version;
    if (old.pack === pack && isDeepStrictEqual(old.map, row)) return old.ground;
  }
  return null;
}

export async function applyAdventureLayout(body: AdventureLayoutBody, { load, invalidate }: SaveDeps): Promise<Result> {
  const id = body.map ?? '';
  const spots = (await load('/tools/admin/adventureSpots.ts')) as unknown as typeof S;
  if (!MAP_ID.test(id) || !existsSync(packPath(id))) return refuse('Map này không có tranh nhiều lớp.');
  if (!spots.isSpots(body.base) || !spots.isSpots(body.value) || !Array.isArray(body.ground)) return refuse('Thiếu bố cục gốc, bản nháp hoặc lưới đi.');
  const walkBefore = readFileSync(WALK, 'utf8');
  const file = JSON.parse(readFileSync(MAPS, 'utf8')) as { maps: S.RawMap[] };
  const walk = JSON.parse(walkBefore) as { cell: number; maps: Record<string, AreaGrid> };
  const row = file.maps.find((m) => m.id === id);
  const grid = walk.maps[id];
  if (!row || !grid) return refuse('Không có map này trong game.');
  const now = spots.spotsOf(row);
  if (!spots.sameThings(now, body.value)) return refuse('Bản nháp có vật mà map không có, hoặc thiếu vật của map.');
  if (isDeepStrictEqual(now, body.value)) return { status: 200, body: { ok: true } };
  if (!isDeepStrictEqual(now, body.base)) return refuse('Bố cục trên đĩa đã đổi. Bản nháp vẫn được giữ. Tải lại Admin để xem và xử lý xung đột.', 409);

  const nextRow = spots.withSpots(row, body.value);
  const maps = file.maps.map((m) => (m === row ? nextRow : m));
  const schemas = (await load('/content/schemas/adventure/maps.ts')) as { mapsFileSchema: { parse: (v: unknown) => { maps: AreaMap[] } } };
  const wrong = schemaProblems(schemas.mapsFileSchema, { maps });
  if (wrong.length) return refuse(wrong.join('\n'));
  const packText = readFileSync(packPath(id), 'utf8');
  const pack = JSON.parse(packText) as Pack;
  const packHash = createHash('sha256').update(packText).digest('hex');
  const all = schemas.mapsFileSchema.parse(file).maps;
  const before = all.find((m) => m.id === id)!;
  const after = schemas.mapsFileSchema.parse({ maps }).maps.find((m) => m.id === id)!;
  const rules = (await load('/tools/admin/adventureRules.ts')) as unknown as typeof Rules;
  const locked = spots.movedKeys(now, body.value).flatMap((k) => {
    const why = spots.lockOf(before, pack, k);
    return why ? [`${rules.spotName(before, k)}: ${why}`] : [];
  });
  if (locked.length) return refuse(locked.join('\n'));

  const backup = layoutBackupFile(id);
  const cut = { rows: body.ground as string[], seams: grid.seams };
  const badWalk = schemaProblems((await load('/content/schemas/adventure/walk.ts')).walkFileSchema, { cell: walk.cell, maps: { [id]: cut } });
  if (badWalk.length) return refuse(badWalk.join('\n'));
  const ground = (await load('/tools/admin/adventureGround.ts')) as unknown as typeof Ground;
  const kept = keptGround(backup, nextRow, packHash);
  const next = kept ?? cut;
  const problems = [...rules.spotProblems(before, after, all), ...(kept ? [] : ground.cutProblems(before, after, grid, cut))];
  if (!problems.length) problems.push(...rules.groundProblems(before, grid, after, next, all));
  if (problems.length) return refuse(problems.join('\n'));

  // Positions only, both files checked by their schemas and the rules: they go in one after the other, or not at all.
  backupBeforeWrite(backup, contentJson({ map: row, ground: grid, pack: packHash } satisfies Version), Date.now());
  replaceFile(WALK, contentJson({ ...walk, maps: { ...walk.maps, [id]: next } }));
  try {
    replaceFile(MAPS, contentJson({ ...file, maps }));
  } catch (e) {
    replaceFile(WALK, walkBefore);
    throw e;
  }
  invalidate();
  return { status: 200, body: { ok: true } };
}

/** The positions of an earlier version, to open as a draft. */
export async function adventureLayoutVersion(mapId: string, name: string, load: SaveDeps['load']): Promise<Result> {
  if (!MAP_ID.test(mapId)) return refuse('Id map không hợp lệ');
  const spots = (await load('/tools/admin/adventureSpots.ts')) as unknown as typeof S;
  try {
    return { status: 200, body: { value: spots.spotsOf((JSON.parse(readContentBackup(layoutBackupFile(mapId), name)) as Version).map) } };
  } catch {
    return refuse('Không đọc được phiên bản đã chọn.', 404);
  }
}
