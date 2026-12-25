// World save document v13 (ARCHITECTURE §9, AUDIT_AND_PLAN §d): world-level state shared by every Area,
// plus one opaque slice per Area under `areas` that the Area's own schema validates.
import { z } from 'zod';
import { CONTENT } from '../config/content';
import { goalsSchema, initialGoals, type GoalsState } from '../goals/state';
import { initialLive, liveSchema, type LiveState } from '../live/state';
import { newPlayer, playerSchema, type PlayerSave } from '../player/player';
import { emptyStory, storySchema, type StoryState } from '../story/state';

export const WORLD_SAVE_VERSION = 14;

export const CURRENCY_VALUES = ['coins', 'gems', 'eventTokens'] as const;
export type Currency = (typeof CURRENCY_VALUES)[number];

export interface WorldTransaction {
  id: string;
  at: number;
  currency: Currency;
  /** Why the balance moved; each Area defines its own types (PIG_SELL, TROUGH_FILL…). */
  type: string;
  amount: number; // signed delta
  refId?: string;
  note?: string;
}

/** How much light and how many particles the scenes show (decision 057, B8): for slow machines and light-sensitive players. */
export const EFFECTS_MODES = ['off', 'light', 'full'] as const;
export type EffectsMode = (typeof EFFECTS_MODES)[number];

export interface WorldSettings {
  musicOn: boolean;
  sfxOn: boolean;
  reduceMotion: boolean;
  /** Independent of reduceMotion (that one stops movement; this one is the amount of light and particles). */
  effects: EffectsMode;
  tutorialDone: boolean;
  lastExportAt: number | null;
}

export interface WorldSave {
  schemaVersion: typeof WORLD_SAVE_VERSION;
  meta: {
    createdAt: number;
    updatedAt: number;
    /** Last successful write: the start of the next offline catch-up (ARCHITECTURE §9). */
    lastSavedAt: number | null;
  };
  world: { currentArea: string; unlockedAreas: string[] };
  /** Where the character stands (v9; the spot is kept, the game still opens in the plaza). */
  player: PlayerSave;
  wallet: Record<Currency, number>;
  /** One shared bag; keys are item ids from content (an unknown id never breaks a save). */
  inventory: { items: Record<string, number> };
  transactions: WorldTransaction[]; // newest first, capped by SAVE.TRANSACTIONS_MAX
  progression: {
    areas: Record<string, { xp: number }>;
    stats: Record<string, number>; // stat id -> count, absent = 0
    claimed: Record<string, number>; // achievement id -> claimed at
    daily: { lastDay: number | null; streak: number };
    /** Highest world level whose reward (content progression.worldLevel.rewards) was already paid (v13, decision 056). */
    levelRewardsPaid: number;
  };
  /** Discovered ids per kind (`breed`, `crop`, `item`, later `fish`…) and the Codex milestones already claimed (v10). */
  collection: { discovered: Record<string, string[]>; claimed: string[] };
  /** The Order Board and the daily goals (v10). */
  goals: GoalsState;
  /** The festival, the merchant and the test switches (v11). */
  live: LiveState;
  /** Cosmetic unlocks that belong to the player, not to an Area (v13, decision 056): the plot skins forged so far. */
  cosmetics: { plotSkins: string[] };
  /** The story films waiting to play and already told (v14, decision 108). */
  story: StoryState;
  settings: WorldSettings;
  /** Area id -> that Area's state; validated by the Area's save spec. */
  areas: Record<string, unknown>;
}

const time = z.number().finite();
const nonNeg = z.number().finite().min(0);

export const worldSaveSchema = z.object({
  schemaVersion: z.literal(WORLD_SAVE_VERSION),
  meta: z.object({ createdAt: time, updatedAt: time, lastSavedAt: time.nullable() }),
  world: z.object({ currentArea: z.string().min(1), unlockedAreas: z.array(z.string().min(1)) }),
  player: playerSchema,
  wallet: z.object({ coins: nonNeg, gems: nonNeg, eventTokens: nonNeg }),
  inventory: z.object({ items: z.record(z.string(), nonNeg) }),
  transactions: z.array(
    z.object({
      id: z.string(),
      at: time,
      currency: z.enum(CURRENCY_VALUES),
      type: z.string().min(1),
      amount: z.number().finite(),
      refId: z.string().optional(),
      note: z.string().optional(),
    }),
  ),
  progression: z.object({
    areas: z.record(z.string(), z.object({ xp: nonNeg })),
    stats: z.record(z.string(), nonNeg),
    claimed: z.record(z.string(), time),
    daily: z.object({ lastDay: z.number().int().nullable(), streak: z.number().int().min(0) }),
    levelRewardsPaid: z.number().int().min(1),
  }),
  collection: z.object({ discovered: z.record(z.string(), z.array(z.string())), claimed: z.array(z.string()) }),
  goals: goalsSchema,
  live: liveSchema,
  cosmetics: z.object({ plotSkins: z.array(z.string().min(1)) }),
  story: storySchema,
  settings: z.object({
    musicOn: z.boolean(),
    sfxOn: z.boolean(),
    reduceMotion: z.boolean(),
    effects: z.enum(EFFECTS_MODES),
    tutorialDone: z.boolean(),
    lastExportAt: time.nullable(),
  }),
  areas: z.record(z.string(), z.unknown()),
});

/** A world with no Area state yet: each Area's init fills its slice and starter items. */
export function emptyWorld(now: number, settings: WorldSettings, firstArea: string): WorldSave {
  return {
    schemaVersion: WORLD_SAVE_VERSION,
    meta: { createdAt: now, updatedAt: now, lastSavedAt: null },
    world: { currentArea: firstArea, unlockedAreas: [firstArea] },
    player: newPlayer(),
    wallet: { coins: 0, gems: 0, eventTokens: 0 },
    inventory: { items: {} },
    transactions: [],
    progression: { areas: {}, stats: {}, claimed: {}, daily: { lastDay: null, streak: 0 }, levelRewardsPaid: 1 },
    collection: { discovered: {}, claimed: [] },
    goals: initialGoals(now),
    live: initialLive(),
    cosmetics: { plotSkins: [] },
    story: emptyStory(),
    settings,
    areas: {},
  };
}

/** Settings of a new world (sound off until the player turns it on; existing saves keep their own values);  `reduceMotion` = the OS preference at first launch (spec §11.3). */
export const defaultSettings = (opts: { reduceMotion?: boolean } = {}): WorldSettings => ({
  musicOn: CONTENT.defaults.newSave.musicOn,
  sfxOn: CONTENT.defaults.newSave.sfxOn,
  reduceMotion: opts.reduceMotion ?? false,
  // A player whose system asks for less motion starts on the gentle level; everyone else on the full look.
  effects: opts.reduceMotion ? 'light' : 'full',
  tutorialDone: false,
  lastExportAt: null,
});
