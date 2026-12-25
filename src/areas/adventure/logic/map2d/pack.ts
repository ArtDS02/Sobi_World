// A layered 2D map pack (written by scripts/art/map2d/export.py; docs/maps/MAP_2D_LESSONS.md): its shape, the check of
// a loaded scene.json, and the pictures it needs. The pack comes from outside the build, so nothing in it is trusted. Pure.
import { z } from 'zod';
import type { ThingKind } from '../maps';
import { waterProblem, waterSchema } from './water';

/** What a state object can be: the usable things of a content map (logic/maps.ts) and its props. */
export const OBJECT_KINDS = ['chest', 'node', 'gate', 'puzzle', 'spring', 'npc', 'lore', 'shrine', 'portal', 'exit', 'prop'] as const satisfies readonly (ThingKind | 'prop')[];

/** Full-frame pictures of every pack, back to front. */
export const FRAME_PICTURES = ['nen', 'bong-phong-an', 'tha-hoa', 'sang', 'toi-ria'] as const;

const KEY_PREFIX = 'm2d:';

/** A picture's name in the pack: the key of its entry in the pack's file table. */
const name = z.string().regex(/^[\w-]+$/);
/** A path of the file table must stay under the pack's base: relative, no way up, no scheme, forward slashes only. */
const path = z.string().refine((p) => p !== '' && !p.startsWith('/') && !/\.\.|:|\\/.test(p), 'not a path inside the pack');
const point = z.tuple([z.number(), z.number()]);
const size = z.number().int().positive();

const pieceSchema = z.object({
  key: name,
  /** The picture it wears when several pieces share one; its own key otherwise. */
  pic: name.optional(),
  x: z.number(),
  y: z.number(),
  ax: z.number(),
  ay: z.number(),
  w: size,
  h: size,
  layer: z.number().int().min(1).max(4),
  order: z.number().optional(),
  file: z.string().optional(),
  group: z.string().nullish(),
  hiddenCover: z.boolean().optional(),
  onlyOpen: z.boolean().optional(),
  seal: z.number().optional(),
  variantOf: name.optional(),
  monster: z.string().optional(),
});

const byte = z.number().min(0).max(255);
const rgb = z.tuple([byte, byte, byte]);
/** A source of light the pack names (game px), for the game to breathe on (design map2d-song-dong). */
const glowSchema = z.object({ x: z.number(), y: z.number(), r: z.number().positive(), rgb, kind: z.enum(['lamp', 'crystal', 'fire', 'lava', 'portal']) });

/** One picture of a content map's object in one of its states. Which objects and states must be there: bind.ts. */
const objectSchema = z.object({
  kind: z.enum(OBJECT_KINDS),
  id: z.string().min(1),
  state: name,
  /** A picture name of the file table; a prop that already stands in the scene names its piece. */
  file: name,
  /** The point that stands on the middle of the object's bottom edge, and the picture's anchor and size. */
  chan: point,
  ax: z.number(),
  ay: z.number(),
  w: size,
  h: size,
  lop: z.number().int().min(1).max(4),
});

const packSchema = z.object({
  width: size,
  height: size,
  cell: size,
  walk: z.array(z.string()),
  walkOpen: z.array(z.string()),
  /** The one seal of a corner pack that can be broken; a pack with state objects has none. */
  brokenSeal: z.number().nullish(),
  hiddenArea: z.array(point),
  start: point,
  pieces: z.array(pieceSchema),
  /** The baked creature of a group (for viewing); `species` is the enemy it shows, so the game can use it when that enemy is the one drawn. */
  monsters: z.array(z.object({ id: z.string(), key: name, shadow: name, sx: z.number(), sy: z.number(), species: z.string().optional() })),
  /** The content map the pack draws, and the pictures of its objects. Absent in a pack that stands for no map. */
  mapId: z.string().min(1).optional(),
  objects: z.array(objectSchema).optional(),
  /** Optional: the colour of the zone's shadows (drawn with multiply) and its sources of light. */
  shadowTint: rgb.optional(),
  glows: z.array(glowSchema).optional(),
  /** The stream's picture and flow field (water.ts); absent in a pack with no moving water. */
  water: waterSchema.optional(),
  /** The pack's own manifest: picture name to path under the pack's base. */
  files: z.record(z.string(), path),
});

export type Pack = z.infer<typeof packSchema>;
export type Piece = z.infer<typeof pieceSchema>;
export type PackMonster = Pack['monsters'][number];
export type PackObject = z.infer<typeof objectSchema>;
export type PackGlow = z.infer<typeof glowSchema>;
export type ObjectKind = PackObject['kind'];

export type PackResult = { ok: true; pack: Pack } | { ok: false; reason: string };

export interface PackFile {
  key: string;
  url: string;
}

/** The texture key of a pack picture; the prefix lets the view remove every one of them when it closes. */
export const textureKey = (picture: string): string => KEY_PREFIX + picture;

/** The picture of a piece: scattered growth shares one between many pieces. */
export const pictureOf = (p: Piece): string => p.pic ?? p.key;

/** The objects' own pictures: those that are not a piece of the scene. */
function objectPictures(pack: Pack): string[] {
  const pieces = new Set(pack.pieces.map((p) => p.key));
  return (pack.objects ?? []).map((o) => o.file).filter((f) => !pieces.has(f));
}

const pictureNames = (pack: Pack): string[] => [...FRAME_PICTURES, ...(pack.water ? [pack.water.file] : []), ...pack.pieces.filter((p) => p.pic === undefined).map((p) => p.key), ...new Set(pack.pieces.flatMap((p) => p.pic ?? [])), ...pack.monsters.map((m) => m.shadow), ...objectPictures(pack)];

const firstTwice = (list: readonly string[]): string | undefined => list.find((n, i) => list.indexOf(n) !== i);

function objectProblem(pack: Pack): string | null {
  const objects = pack.objects ?? [];
  if (objects.length > 0 && pack.mapId === undefined) return 'mapId: a pack with objects must name its map';
  const state = firstTwice(objects.map((o) => `${o.kind} '${o.id}' state '${o.state}'`));
  if (state !== undefined) return `objects: ${state} is listed twice`;
  const shared = firstTwice(objects.map((o) => o.file));
  if (shared !== undefined) return `objects: picture '${shared}' is used twice`;
  const taken = objects.find((o) => pack.pieces.some((p) => p.key === o.file && (p.monster !== undefined || p.variantOf !== undefined)));
  return taken ? `objects: '${taken.id}' takes a creature or a variant picture ('${taken.file}')` : null;
}

function gridProblem(pack: Pack, field: 'walk' | 'walkOpen'): string | null {
  const cols = pack.width / pack.cell;
  const rows = pack.height / pack.cell;
  const grid = pack[field];
  if (grid.length !== rows) return `${field}: ${grid.length} rows, expected ${rows}`;
  const bad = grid.findIndex((row) => row.length !== cols || !/^[01]*$/.test(row));
  return bad < 0 ? null : `${field}: row ${bad} is not ${cols} cells of 0 / 1`;
}

/** What the shape alone does not say: grid sizes, references between entries, a start one can stand on. */
function packProblem(pack: Pack): string | null {
  if (pack.width % pack.cell !== 0 || pack.height % pack.cell !== 0) return 'cell: width and height must be whole numbers of cells';
  const grids = gridProblem(pack, 'walk') ?? gridProblem(pack, 'walkOpen');
  if (grids) return grids;
  const objects = objectProblem(pack) ?? (pack.water ? waterProblem(pack.water) : null);
  if (objects) return objects;
  const names = pictureNames(pack);
  const twice = firstTwice(names);
  if (twice !== undefined) return `picture key '${twice}' is used twice`;
  const unlisted = names.find((n) => !Object.hasOwn(pack.files, n));
  if (unlisted !== undefined) return `files: no entry for picture '${unlisted}'`;
  const keys = new Set(pack.pieces.map((p) => p.key));
  const same = firstTwice(pack.pieces.map((p) => p.key));
  if (same !== undefined) return `piece key '${same}' is used twice`;
  for (const p of pack.pieces) {
    if (p.variantOf !== undefined && !keys.has(p.variantOf)) return `piece '${p.key}': variantOf '${p.variantOf}' is not a piece`;
    if (p.seal !== undefined && p.seal === pack.brokenSeal && !pack.pieces.some((v) => v.key === `${p.key}-vo` && v.variantOf === p.key))
      return `piece '${p.key}': the broken seal has no '${p.key}-vo' picture`;
  }
  const lost = pack.monsters.find((m) => !keys.has(m.key));
  if (lost) return `monster '${lost.id}': key '${lost.key}' is not a piece`;
  const [sx, sy] = pack.start;
  if (pack.walk[Math.floor(sy / pack.cell)]?.[Math.floor(sx / pack.cell)] !== '1') return 'start: not on a walkable cell';
  return null;
}

/** Checks a loaded scene.json. A missing file comes back from the dev server as an HTML page, so any value may arrive. */
export function parsePack(raw: unknown): PackResult {
  const parsed = packSchema.safeParse(raw);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { ok: false, reason: `${issue?.path.join('.') || 'scene.json'}: ${issue?.message ?? 'wrong shape'}` };
  }
  const problem = packProblem(parsed.data);
  return problem ? { ok: false, reason: problem } : { ok: true, pack: parsed.data };
}

/** Every picture the game needs of a checked pack, at the path the pack's own file table gives it. */
export function packFiles(pack: Pack, base: string): PackFile[] {
  const root = base.replace(/\/+$/, '');
  return pictureNames(pack).map((n) => ({ key: textureKey(n), url: `${root}/${pack.files[n]!}` }));
}
