// zod schema for public/assets/manifest/assets.json, manifest v2 (art standard §7.2, DECISIONS R00-7).
// A change to the shape bumps `version` here and in the file in the same commit.
import { z } from 'zod';
import { ANCHOR_NAMES } from '../config/assetIds';
import { SEASON_IDS } from '../config/seasons';

export const MANIFEST_VERSION = 4;

export const assetIdSchema = z
  .string()
  .regex(/^[a-z][a-z0-9_]*$/, 'id must be lowercase snake_case');
/** Relative to public/assets/, forward slashes, no `..`; `*.anchors.json` per art standard §7.2. */
const assetPath = z
  .string()
  .regex(
    /^[a-z0-9_]+(\/[a-z0-9_]+)*(\.anchors(?=\.json$))?\.(png|ogg|mp3|json)$/,
    'path must be relative snake_case',
  );
/** Seasonal files of a building / prop (DECISIONS SE-1); a missing season uses the default file. */
const seasonFiles = z.partialRecord(z.enum(SEASON_IDS), assetPath).optional();

const base = {
  id: assetIdSchema,
  status: z.enum(['placeholder', 'production', 'final']),
  credit: z.string().min(1).optional(),
  license: z.string().min(1).optional(),
};

export const pigRowSchema = z.object({
  ...base,
  nameVi: z.string().min(1),
  collection: z.string().min(1),
  asset: assetPath,
  sleepAsset: assetPath.nullable().optional(),
  /** Half-open eyes: falling asleep / waking up (DECISIONS PS-1); missing → idle frame. */
  wakeAsset: assetPath.nullable().optional(),
  anchors: assetPath.optional(),
  tags: z.array(z.string()).default([]),
});

const frames = z.object({
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  count: z.number().int().min(2),
  fps: z.number().positive(),
});

export const fxRowSchema = z.object({
  ...base,
  asset: assetPath,
  anchor: z.enum(ANCHOR_NAMES).optional(),
  frames: frames.optional(),
  particle: z.boolean().optional(),
});

// Adventure battle frames are the only props delivered as WebP. Other paths keep the standard extensions.
const battleFramePath = z.string().regex(/^props\/combat\/adventure\/[a-z0-9_]+\/adv_enemy_[a-z0-9_]+_[1-4]\.webp$/);

export const propRowSchema = z
  .object({
    ...base,
    asset: z.union([assetPath, battleFramePath]).optional(),
    states: z.record(assetIdSchema, assetPath).optional(),
    seasons: seasonFiles,
  })
  .refine((r) => (r.asset === undefined) !== (r.states === undefined), {
    message: 'a prop has either `asset` or `states`',
  })
  .refine((r) => !r.asset?.endsWith('.webp') || r.asset.endsWith(`/${r.id}.webp`), {
    message: 'the battle frame filename must match its id',
  });

export const buildingRowSchema = z.object({
  ...base,
  asset: assetPath,
  shadow: assetPath.optional(),
  seasons: seasonFiles,
});

export const environmentRowSchema = z.object({
  ...base,
  asset: z.union([assetPath, z.string().regex(/^environment\/bg_battle_[a-z0-9_]+\.webp$/)]),
  tile: z.boolean().optional(),
}).refine((r) => !r.asset.endsWith('.webp') || r.asset.endsWith('/' + r.id + '.webp'));

export const uiRowSchema = z.object({ ...base, asset: assetPath });

export const audioRowSchema = z.object({
  ...base,
  asset: assetPath,
  kind: z.enum(['music', 'sfx']),
  loop: z.boolean().optional(),
  volume: z.number().min(0).max(1).optional(),
});

/** The story films' own pictures (WebP, drawn to a canvas) and music (decision 108). Loaded when a film plays, never at start. */
export const storyRowSchema = z
  .object({ ...base, asset: z.string().regex(/^story\/story_[a-z0-9_]+\.(webp|mp3)$/), kind: z.enum(['picture', 'music']) })
  .refine((r) => r.asset === `story/${r.id}.${r.kind === 'music' ? 'mp3' : 'webp'}`, { message: 'the file name must match the id and the kind' });

export const manifestSchema = z.object({
  version: z.literal(MANIFEST_VERSION),
  pigs: z.array(pigRowSchema),
  fx: z.array(fxRowSchema),
  props: z.array(propRowSchema),
  buildings: z.array(buildingRowSchema),
  environment: z.array(environmentRowSchema),
  ui: z.array(uiRowSchema),
  audio: z.array(audioRowSchema),
  story: z.array(storyRowSchema),
});

export type AssetManifest = z.infer<typeof manifestSchema>;
export type PigRow = z.infer<typeof pigRowSchema>;
export type FxRow = z.infer<typeof fxRowSchema>;
export type PropRow = z.infer<typeof propRowSchema>;
export type AudioRow = z.infer<typeof audioRowSchema>;
export type AssetStatus = PigRow['status'];
export type ManifestSection = Exclude<keyof AssetManifest, 'version'>;
export const MANIFEST_SECTIONS: ManifestSection[] = [
  'pigs',
  'fx',
  'props',
  'buildings',
  'environment',
  'ui',
  'audio',
  'story',
];

export type ManifestParse = { ok: true; manifest: AssetManifest } | { ok: false; message: string };

/** Validates a parsed JSON value; the message lists every issue with its path. */
export function parseManifest(raw: unknown): ManifestParse {
  const r = manifestSchema.safeParse(raw);
  if (r.success) return { ok: true, manifest: r.data };
  const message = r.error.issues
    .map((i) => `${i.path.join('.') || '(root)'}: ${i.message}`)
    .join('\n');
  return { ok: false, message };
}
