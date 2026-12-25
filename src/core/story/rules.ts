// Which film is due, which one plays next, and the two actions that write it down (decision 108). Pure: the app says what
// happened and where the player is; a reward or progress never depends on a film.
import type { WorldSave } from '../save/world';
import type { ActionContext, ActionResultOf } from '../types';
import type { Cutscene } from './content';
import type { SceneEnd, StoryState } from './state';

export type StoryTrigger = { kind: 'newWorld' } | { kind: 'arrive'; place: string } | { kind: 'event'; type: string };

export type StoryEvent =
  | { type: 'STORY_DUE'; scenes: string[] }
  | { type: 'STORY_TOLD'; sceneId: string; end: SceneEnd };

const matches = (s: Cutscene, t: StoryTrigger): boolean =>
  s.when.kind === 'event' ? t.kind === 'event' && s.when.types.includes(t.type) : s.when.kind === 'arrive' ? t.kind === 'arrive' && t.place === s.place : t.kind === 'newWorld';

/** The films `trigger` makes due that are neither waiting nor told. */
export const newlyDue = (story: StoryState, scenes: readonly Cutscene[], trigger: StoryTrigger): string[] =>
  scenes.filter((s) => matches(s, trigger) && !story.due.includes(s.id) && !(s.id in story.told)).map((s) => s.id);

export function makeDue(world: WorldSave, args: { scenes: readonly Cutscene[]; trigger: StoryTrigger }, _ctx: ActionContext): ActionResultOf<WorldSave, StoryEvent> {
  const ids = newlyDue(world.story, args.scenes, args.trigger);
  if (ids.length === 0) return { ok: true, state: world, events: [] };
  return { ok: true, state: { ...world, story: { ...world.story, due: [...world.story.due, ...ids] } }, events: [{ type: 'STORY_DUE', scenes: ids }] };
}

/** The oldest waiting film of this place. */
export const nextFilm = (story: StoryState, scenes: readonly Cutscene[], place: string): Cutscene | null => {
  for (const id of story.due) {
    const scene = scenes.find((s) => s.id === id && s.place === place);
    if (scene) return scene;
  }
  return null;
};

/** How a film is told now: the variant whose earlier film the player already knows, or null for the plain telling. */
export const variantNow = (story: StoryState, scene: Cutscene): string | null => scene.variants?.find((v) => v.after in story.told)?.id ?? null;

/** The film ended (watched, or passed over): it never comes back by itself. */
export function tellScene(world: WorldSave, args: { sceneId: string; end: SceneEnd }, ctx: ActionContext): ActionResultOf<WorldSave, StoryEvent> {
  const { due, told } = world.story;
  if (!due.includes(args.sceneId)) return { ok: false, error: 'INVALID_REQUEST' };
  return {
    ok: true,
    state: { ...world, story: { due: due.filter((id) => id !== args.sceneId), told: { ...told, [args.sceneId]: { at: ctx.now, end: args.end } } } },
    events: [{ type: 'STORY_TOLD', sceneId: args.sceneId, end: args.end }],
  };
}
