// content/story/cutscenes.json — the story films (decision 108): when each one is due, where it plays, its pictures and music
// (manifest ids of the `story`, `pigs`, `props`, `ui` sections) and its subtitles by time. The words are in the string table
// (vi.story.scenes.<id>.lines, by index); the moving pictures are code (src/ui/story/).
import { z } from 'zod';

const seconds = z.number().finite().min(0);
const lineNo = z.number().int().min(0);

export const STORY_PLACES = ['plaza', 'sobi_farm', 'sobi_garden', 'sobi_aquarium', 'sobi_cloud', 'sobi_adventure'] as const;
/** Who says a line (vi.story.who). */
export const STORY_SPEAKERS = ['dau', 'mo', 'vit', 'ga', 'cu', 'knight'] as const;

const sceneSchema = z.strictObject({
  id: z.string().regex(/^[A-I]\d\d$/),
  /** The film waits until the player is here. */
  place: z.enum(STORY_PLACES),
  /**
   * What makes it due: a new game, arriving at its place, one of the game's own events, or how far the Adventure has got:
   * `enterZone` = a trip stands in the zone and its boss is not beaten yet (`waitFor`: not before the party is east of column `fromCol`
   * of `map`, or stands on one of the `orOn` maps); `zoneCleared` = the zone's boss is beaten; `campAfter` = back at the camp with that
   * many zones freed, the `zones` among them when named; `lore` = one of the stones `loreIds` read and the zone's boss beaten, in any order.
   */
  when: z.discriminatedUnion('kind', [
    z.strictObject({ kind: z.literal('newWorld') }),
    z.strictObject({ kind: z.literal('arrive') }),
    z.strictObject({ kind: z.literal('event'), types: z.array(z.string().min(1)).min(1) }),
    z.strictObject({
      kind: z.literal('enterZone'),
      zone: z.string().min(1),
      waitFor: z.strictObject({ map: z.string().min(1), fromCol: z.number().int().min(0), orOn: z.array(z.string().min(1)).min(1) }).optional(),
    }),
    z.strictObject({ kind: z.literal('zoneCleared'), zone: z.string().min(1) }),
    z.strictObject({ kind: z.literal('campAfter'), cleared: z.number().int().min(1), zones: z.array(z.string().min(1)).min(1).optional() }),
    z.strictObject({ kind: z.literal('lore'), zone: z.string().min(1), loreIds: z.array(z.string().min(1)).min(1) }),
  ]),
  seconds: z.number().positive(),
  music: z.string().min(1),
  /** Where "next picture" goes, in seconds; the first is 0. */
  shots: z.array(seconds).min(1),
  /** The painter's name of a picture -> manifest id, or `id:state` for another file of the row. */
  art: z.record(z.string(), z.string().regex(/^[a-z][a-z0-9_]*(:[a-z0-9_]+)?$/)),
  /** The dark band behind the subtitles. */
  band: z.tuple([seconds, seconds]),
  cues: z.array(z.strictObject({ from: seconds, to: seconds, line: lineNo, who: z.enum(STORY_SPEAKERS).optional() })),
  /** The film's name over the last picture. */
  titleAt: seconds.optional(),
  /** The same film told differently once another one has been: cue index -> line (that line has no speaker). */
  variants: z.array(z.strictObject({ id: z.string().min(1), after: z.string(), lines: z.record(z.string().regex(/^\d+$/), lineNo), who: z.enum(STORY_SPEAKERS).optional() })).optional(),
});

export const cutscenesFileSchema = z.strictObject({ scenes: z.array(sceneSchema).min(1) }).superRefine((f, ctx) => {
  const issue = (message: string) => ctx.addIssue({ code: 'custom', message });
  const ids = new Set(f.scenes.map((s) => s.id));
  if (ids.size !== f.scenes.length) issue('scene ids must be unique');
  for (const s of f.scenes) {
    if (s.shots[0] !== 0 || s.shots.some((at, i) => at >= s.seconds || (i > 0 && at <= s.shots[i - 1]!))) issue(`${s.id}: shots start at 0, ascend and stay inside the film`);
    if (s.cues.some((c, i) => c.to <= c.from || c.to > s.seconds || (i > 0 && c.from < s.cues[i - 1]!.to))) issue(`${s.id}: cues must not overlap or run past the end`);
    if (s.band[1] <= s.band[0] || s.band[1] > s.seconds) issue(`${s.id}: bad band`);
    for (const v of s.variants ?? []) {
      if (!ids.has(v.after)) issue(`${s.id}: variant ${v.id} follows an unknown scene`);
      if (Object.keys(v.lines).some((i) => !s.cues[Number(i)])) issue(`${s.id}: variant ${v.id} names an unknown cue`);
    }
  }
});

export type Cutscene = z.output<typeof sceneSchema>;
