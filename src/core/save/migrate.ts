// Save loading (spec §9.2, ARCHITECTURE §9): version check, migration chain, then validation of the
// world fields and of every Area slice. Pure; what is game-specific comes in through the SaveCodec.
import type { z } from 'zod';
import type { ErrorCode } from '../config/errors';
import type { ActionContext } from '../types';
import { initialGoals, initialWeekly } from '../goals/state';
import { initialLive } from '../live/state';
import { newPlayer } from '../player/player';
import { storyOfOldSave } from '../story/state';
import { renameRetiredIds } from './retiredIds';
import { WORLD_SAVE_VERSION, worldSaveSchema, type WorldSave } from './world';

export type Raw = Record<string, unknown>;
/** `SAVE_CODE_ERROR`: an unexpected exception in OUR code (not a data problem): the file must be left alone. */
export type SaveError = Extract<ErrorCode, 'SAVE_CORRUPT' | 'SAVE_TOO_NEW' | 'SAVE_CODE_ERROR'>;

export type MigrateResult =
  | {
      ok: true;
      save: WorldSave;
      /** Version read from the input (< current = it was migrated). */
      fromVersion: number;
      /** Areas whose slice failed validation and was recreated empty (A3); the original file must be kept. */
      repairedAreas?: string[];
    }
  | { ok: false; error: SaveError };

export type LegacyResult = { ok: true; raw: Raw } | { ok: false; error: SaveError };

/** What one Area contributes to the save: its slice schema and its own slice migrations. */
export interface AreaSaveSpec {
  /** Validates (and may normalise) `areas[id]`. */
  schema: z.ZodType;
  /** MIGRATIONS[n] upgrades the slice from its version n to n + 1 (`version` field of the slice). */
  migrations?: Record<number, (slice: Raw) => Raw>;
  version?: number;
}

export interface SaveCodec {
  /** Upgrades a save written before the world format (Sobi Farm v1–v7) to a world document (v8 or later; later steps follow). */
  legacy(input: Raw): LegacyResult;
  areas: Record<string, AreaSaveSpec>;
  /** A brand-new slice of one Area (its `init()` on an empty world), used to repair a damaged slice; null when unknown. */
  freshSlice?(areaId: string, now: number): unknown;
  /** A fresh world (first launch, "play again"). */
  newWorld(ctx: ActionContext, opts?: { reduceMotion?: boolean }): WorldSave;
}

/** WORLD_MIGRATIONS[n] upgrades a world document from version n to n + 1 (n >= 8). */
const WORLD_MIGRATIONS: Record<number, (raw: Raw) => Raw> = {
  // v9: the character. Everyone starts in the plaza at its entrance (GĐ3).
  8: (raw) => ({ ...raw, schemaVersion: 9, player: raw.player ?? newPlayer() }),
  // v10 (GĐ6): the Order Board, the daily goals and the Codex milestones. Counters the achievements now read from
  // progression.stats (slots and decorations owned) are seeded from the farm, so no earned achievement is lost.
  9: (raw) => {
    const meta = isObject(raw.meta) ? raw.meta : {};
    const since = typeof meta.lastSavedAt === 'number' ? meta.lastSavedAt : typeof meta.updatedAt === 'number' ? meta.updatedAt : 0;
    const areas = isObject(raw.areas) ? raw.areas : {};
    const farm = isObject(areas.sobi_farm) ? areas.sobi_farm : {};
    const progression = isObject(raw.progression) ? raw.progression : {};
    const stats = isObject(progression.stats) ? progression.stats : {};
    const collection = isObject(raw.collection) ? raw.collection : {};
    return {
      ...raw,
      schemaVersion: 10,
      progression: {
        ...progression,
        stats: {
          ...stats,
          slotsOwned: typeof farm.unlockedSlots === 'number' ? farm.unlockedSlots : 0,
          decorOwned: Array.isArray(farm.decor) ? farm.decor.length : 0,
        },
      },
      collection: { ...collection, claimed: [] },
      goals: raw.goals ?? initialGoals(since),
    };
  },
  // v11 (GĐ12): the living world (festival bookkeeping, the merchant's orders, the Admin's switches). Nothing earned is touched.
  10: (raw) => ({ ...raw, schemaVersion: 11, live: raw.live ?? initialLive() }),
  // v12 (D2): the weekly cross-Area goals. An empty block: this week's goals are drawn on the first tick. Nothing earned is touched.
  11: (raw) => {
    const goals = isObject(raw.goals) ? raw.goals : {};
    return { ...raw, schemaVersion: 12, goals: { ...goals, weekly: goals.weekly ?? initialWeekly() } };
  },
  // v13 (decision 056): World Level 100 and plot skins. Levels were capped at 20 until now, so level 20 is the last reward already
  // settled; the first run of the new version pays the rewards of every level above 20 the XP already reaches, once.
  12: (raw) => {
    const progression = isObject(raw.progression) ? raw.progression : {};
    const cosmetics = isObject(raw.cosmetics) ? raw.cosmetics : {};
    return {
      ...raw,
      schemaVersion: 13,
      settings: withEffects(raw.settings),
      progression: { ...progression, levelRewardsPaid: typeof progression.levelRewardsPaid === 'number' ? progression.levelRewardsPaid : 20 },
      // Plot skins (decision 056): none forged yet.
      cosmetics: { ...cosmetics, plotSkins: Array.isArray(cosmetics.plotSkins) ? cosmetics.plotSkins : [] },
    };
  },
  // v14 (decision 108): the story films. What this player already lived through is written down as past, so nothing plays in a row.
  13: (raw) => {
    const meta = isObject(raw.meta) ? raw.meta : {};
    const at = typeof meta.lastSavedAt === 'number' ? meta.lastSavedAt : typeof meta.updatedAt === 'number' ? meta.updatedAt : 0;
    return { ...raw, schemaVersion: 14, story: storyOfOldSave(isObject(raw.areas) ? raw.areas : {}, at) };
  },
};

const isObject = (v: unknown): v is Raw => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Effects intensity (decision 057, B8): kept when valid, else the full look, or the gentle one for a save that already asks for less motion. */
function withEffects(value: unknown): Raw {
  const settings = isObject(value) ? value : {};
  const effects = settings.effects === 'off' || settings.effects === 'light' || settings.effects === 'full' ? settings.effects : settings.reduceMotion === true ? 'light' : 'full';
  return { ...settings, effects };
}

/**
 * v13 is not released yet and gained fields while in development (decision 057). A v13 save written by an earlier development
 * build is completed here instead of being refused as corrupt; nothing it holds is changed.
 */
function completeUnreleased(raw: Raw): Raw {
  return isObject(raw.settings) && raw.settings.effects === undefined ? { ...raw, settings: withEffects(raw.settings) } : raw;
}

function migrateArea(slice: unknown, spec: AreaSaveSpec): unknown {
  if (!isObject(slice) || !spec.version) return slice;
  let raw = slice;
  let v = typeof raw.version === 'number' ? raw.version : 1;
  while (v < spec.version) {
    const step = spec.migrations?.[v];
    if (!step) break;
    raw = { ...step(raw), version: v + 1 };
    v += 1;
  }
  return raw;
}

/** Data problems are `SAVE_CORRUPT`; anything thrown from inside the steps below is a bug in the game. */
export function migrate(input: unknown, codec: SaveCodec): MigrateResult {
  try {
    return migrateUnsafe(input, codec);
  } catch {
    return { ok: false, error: 'SAVE_CODE_ERROR' };
  }
}

function migrateUnsafe(input: unknown, codec: SaveCodec): MigrateResult {
  if (!isObject(input)) return { ok: false, error: 'SAVE_CORRUPT' };
  const fromVersion = input.schemaVersion;
  if (typeof fromVersion !== 'number' || !Number.isInteger(fromVersion) || fromVersion < 1) {
    return { ok: false, error: 'SAVE_CORRUPT' };
  }
  if (fromVersion > WORLD_SAVE_VERSION) return { ok: false, error: 'SAVE_TOO_NEW' };

  let raw: Raw = renameRetiredIds(input);
  let version = fromVersion;
  if (version < WORLD_SAVE_VERSION) {
    const up = fromVersion < 8 ? codec.legacy(raw) : null;
    if (up && !up.ok) return up;
    if (up) {
      raw = renameRetiredIds(up.raw);
      version = 8;
    }
    while (version < WORLD_SAVE_VERSION) {
      const step = WORLD_MIGRATIONS[version];
      if (!step) return { ok: false, error: 'SAVE_CORRUPT' };
      raw = step(raw);
      version += 1;
    }
  }

  const world = worldSaveSchema.safeParse(isObject(raw) ? completeUnreleased(raw) : raw);
  if (!world.success) return { ok: false, error: 'SAVE_CORRUPT' };
  const areas: Raw = { ...world.data.areas };
  const repairedAreas: string[] = [];
  for (const [id, spec] of Object.entries(codec.areas)) {
    if (!(id in areas)) continue; // an Area not started yet: its init() creates it
    const parsed = spec.schema.safeParse(migrateArea(areas[id], spec));
    if (parsed.success) {
      areas[id] = parsed.data;
      continue;
    }
    // A3: one damaged Area slice does not cost the whole save (wallet, bag, other Areas stay). Only Area slices.
    const fresh = codec.freshSlice?.(id, world.data.meta.lastSavedAt ?? world.data.meta.updatedAt);
    const again = fresh === undefined || fresh === null ? null : spec.schema.safeParse(fresh);
    if (!again?.success) return { ok: false, error: 'SAVE_CORRUPT' };
    areas[id] = again.data;
    repairedAreas.push(id);
  }
  const save = { ...(world.data as WorldSave), areas };
  return repairedAreas.length > 0 ? { ok: true, save, fromVersion, repairedAreas } : { ok: true, save, fromVersion };
}

/** Parse a JSON string and migrate it. */
export function parseSave(json: string, codec: SaveCodec): MigrateResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    return { ok: false, error: 'SAVE_CORRUPT' }; // not even JSON: damaged data
  }
  return migrate(parsed, codec);
}
