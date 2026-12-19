// Four drawings per action. Timing comes from the same battle beat as the whole-body pose.
import frames from './battleDrawings.json';
import type { Want } from '../../../systems/animation';

type Cell = [string] | [string, number, number];
type Profile = { foot: [number, number]; clips: Record<string, Cell[]> };
const profiles = frames as unknown as Record<string, Profile>;

const aliases: Record<string, string> = {
  hurt_heavy: 'hurt', hurt_crit: 'hurt', stunned: 'stun', support: 'cast', charge: 'cast', enter: 'intro',
};
const lengths: Record<string, number> = {
  attack: 620, cast: 1310, ultimate: 2060, dodge: 620, guard: 810, hurt: 660,
  ko: 900, victory: 1170, sacrifice: 1010, intro: 1100, transform: 900,
};

// A beat's third drawing is its contact (melee) or release (spell).
export function frameIndex(action: string, elapsed: number, timing?: Want['timing']): number {
  const t = Math.max(0, timing?.t ?? elapsed);
  if (action === 'idle') return Math.floor(t / 400) % 4;
  if (action === 'stun') {
    if (timing?.marks?.end && t >= timing.marks.end - 180) return 3;
    return t < 240 ? 0 : 1 + Math.floor((t - 240) / 240) % 2;
  }
  const end = Math.max(1, timing?.marks?.end ?? lengths[action] ?? 900);
  const marks = timing?.marks;
  const at = action === 'attack' ? marks?.contact : marks?.release;
  const peak = Math.min(end, Math.max(1, at ?? end / 2));
  if (t < peak) return t < peak / 2 ? 0 : 1;
  return t < (peak + end) / 2 ? 2 : 3;
}

export const hasFrames = (art: string) => !!profiles[art];

export function drawing(art: string, want: Want, elapsed: number) {
  const profile = profiles[art];
  if (!profile) return null;
  const act = want.key?.endsWith(':transform') ? 'transform' : want.alt?.includes('ultimate') ? 'ultimate' : aliases[want.action] ?? want.action;
  const action = profile.clips[act] ? act : 'idle';
  const clip = profile.clips[action]!;
  const index = frameIndex(action, elapsed, want.timing);
  return { clip, cell: clip[index]!, foot: profile.foot };
}
