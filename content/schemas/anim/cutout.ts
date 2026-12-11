import { z } from 'zod';
import { CHANNEL_VALUES, EASE_VALUES } from './rig';

const id = z.string().regex(/^[a-z][a-z0-9_]*$/);
const point = z.tuple([z.number(), z.number()]);
const range = z.tuple([z.number().min(-180), z.number().max(180)]);
const unit = z.number().min(0).max(1);
const ease = z.enum(EASE_VALUES.filter((value) => value !== 'linear'));
const key = z.tuple([z.number().min(0), z.number(), ease]);
const part = z.strictObject({
  file: id,
  pivot: point,
  parent: id.nullable(),
  at: point,
  z: z.number().int(),
  rotation: range,
  spring: z.strictObject({ stiff: z.number().positive(), damp: z.number().positive(), max: z.number().min(0).max(90), gain: point }).optional(),
  foot: z.strictObject({ offset: point, phase: unit }).optional(),
});
const gait = z.strictObject({
  stride: z.number().positive(), duty: z.number().gt(0).lt(1), lift: z.number().min(0),
  rotation: z.number().min(0).max(90), lean: z.number(), bounce: z.number().min(0),
});
const clip = z.strictObject({
  len: z.number().positive(),
  holdLast: z.boolean().optional(),
  tracks: z.record(id, z.partialRecord(z.enum(CHANNEL_VALUES), z.array(key).min(1))),
  variants: z.record(id, z.array(z.tuple([z.number().min(0), id])).min(1)).optional(),
  marks: z.strictObject({ release: z.number().positive().optional(), impact: z.number().positive().optional(), end: z.number().positive() }),
  strides: z.array(z.strictObject({ from: z.number().min(0), to: z.number().positive(), fade: z.number().positive(), gait: z.enum(['walk', 'run']) })).optional(),
});
export const cutoutSchema = z.strictObject({
  version: z.literal(1),
  id,
  resolution: z.number().positive(),
  torso: id,
  head: id,
  tail: id,
  parts: z.record(id, part),
  variants: z.record(id, z.record(id, id)),
  feel: z.strictObject({
    weight: z.number().positive(), bounciness: unit, tempo: z.number().positive(), hold: z.number().min(0),
    blend: z.number().min(120).max(180),
    idle: z.strictObject({ period: z.number().positive(), sx: unit, sy: unit, nod: z.number().min(0), tail: z.number().min(0), tailPeriod: z.number().positive() }),
    blink: z.strictObject({ interval: point, duration: z.number().positive(), double: unit }),
    fidget: z.strictObject({ interval: point, clips: z.array(id).min(1) }),
    walk: gait,
    run: gait,
  }),
  clips: z.record(id, clip),
}).superRefine((rig, ctx) => {
  const issue = (path: string[], message: string) => ctx.addIssue({ code: 'custom', path, message });
  for (const id of [rig.torso, rig.head, rig.tail]) if (!rig.parts[id]) issue(['parts', id], 'Missing required joint');
  for (const [id, p] of Object.entries(rig.parts)) {
    if (p.rotation[0] > 0 || p.rotation[1] < 0) issue(['parts', id, 'rotation'], 'Rotation limits must contain rest (0)');
    const seen = new Set([id]);
    for (let parent = p.parent; parent !== null;) {
      if (seen.has(parent) || !Object.hasOwn(rig.parts, parent)) {
        issue(['parts', id, 'parent'], 'Unknown or cyclic parent');
        break;
      }
      seen.add(parent);
      parent = rig.parts[parent]!.parent;
    }
  }
  for (const [id, choices] of Object.entries(rig.variants)) {
    if (!rig.parts[id] || !Object.values(choices).includes(rig.parts[id].file)) issue(['variants', id], 'Missing joint or rest image');
  }
  for (const interval of [rig.feel.blink.interval, rig.feel.fidget.interval]) {
    if (interval[0] <= 0 || interval[1] < interval[0]) issue(['feel'], 'Invalid interval');
  }
  for (const id of rig.feel.fidget.clips) if (!rig.clips[id]) issue(['feel', 'fidget'], 'Unknown fidget clip');
  for (const [id, c] of Object.entries(rig.clips)) {
    const { release, impact, end } = c.marks;
    if (end !== c.len || (impact ?? release ?? 0) >= end || (release !== undefined && impact !== undefined && release >= impact)) {
      issue(['clips', id, 'marks'], 'Markers must be ordered and end must match duration');
    }
    for (const [joint, tracks] of Object.entries(c.tracks)) {
      if (joint !== 'root' && !rig.parts[joint]) issue(['clips', id, 'tracks', joint], 'Unknown joint');
      for (const [channel, keys] of Object.entries(tracks)) {
        if (keys.some(([at, value], i) => at > c.len || (i > 0 && at <= keys[i - 1]![0]) || ((channel === 'sx' || channel === 'sy') && value <= 0))) {
          issue(['clips', id, 'tracks', joint, channel], 'Keys must be ordered, within duration and use positive scales');
        }
      }
    }
    for (const [joint, keys] of Object.entries(c.variants ?? {})) {
      if (keys.some(([at, value], i) => !rig.variants[joint]?.[value] || at > c.len || (i > 0 && at <= keys[i - 1]![0]))) {
        issue(['clips', id, 'variants', joint], 'Unknown variant or invalid key time');
      }
    }
    let previousEnd = 0;
    for (const stride of c.strides ?? []) {
      if (stride.from < previousEnd || stride.from >= stride.to || stride.to > c.len || stride.fade * 2 > stride.to - stride.from) {
        issue(['clips', id, 'strides'], 'Invalid or overlapping stride interval');
      }
      previousEnd = stride.to;
    }
  }
});

export type CutoutRig = z.infer<typeof cutoutSchema>;
export type CutoutClip = z.infer<typeof clip>;
export type CutoutPart = z.infer<typeof part>;
