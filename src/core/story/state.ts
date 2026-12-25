// The story films in the world save (v14, decision 108): what is due and not played yet, and what the player has been told.
import { z } from 'zod';

/** `past`: it happened before the films existed; it is never played by itself, only from the list of films. */
export const SCENE_ENDS = ['seen', 'skipped', 'past'] as const;
export type SceneEnd = (typeof SCENE_ENDS)[number];

export interface StoryState {
  /** Due, oldest first. A film leaves this list only when it ended, so a reload in the middle plays it again. */
  due: string[];
  told: Record<string, { at: number; end: SceneEnd }>;
}

// Ids are free text: a save from a build with more films stays readable.
export const storySchema = z.object({
  due: z.array(z.string().min(1)),
  told: z.record(z.string(), z.object({ at: z.number().finite(), end: z.enum(SCENE_ENDS) })),
});

export const emptyStory = (): StoryState => ({ due: [], told: {} });

/**
 * A save from before the films (v13 or older): nothing is played in a row at the next launch. The opening and the first meal are behind
 * every such player; the Adventure's opening only behind one who already has a fighter there.
 */
export function storyOfOldSave(areas: Record<string, unknown>, at: number): StoryState {
  const adventure = areas.sobi_adventure as { fighters?: unknown } | undefined;
  const fighters = adventure && typeof adventure === 'object' ? adventure.fighters : undefined;
  const played = typeof fighters === 'object' && fighters !== null && Object.keys(fighters).length > 0;
  const past = { at, end: 'past' as const };
  return { due: [], told: { A01: past, B01: past, ...(played ? { C01: past } : {}) } };
}
