// Four drawings per action. Timing comes from the same battle beat as the whole-body pose.
import { spellClock } from './spellClock';
import frames from './battleDrawings.json';
import type { Want } from '../../../systems/animation';

type Cell = [string] | [string, number, number];
type Profile = { foot: [number, number]; clips: Record<string, Cell[]> };
const profiles = frames as unknown as Record<string, Profile>;

// Match the geometric mean of the old rig's painted extents to the first idle frame.
// Use one ratio through the whole encounter, including boss phase changes.
const rigScale: Record<string, number> = {
  enemy_old_treant: 1.3852585584575838,
  enemy_magma_drake: 1.4728447849854422,
  enemy_ancient_guardian: 1.4864150987220144,
  enemy_abyss_kraken: 1.4354038737262609,
  enemy_dew_frog: 0.8667999184371321,
  enemy_thunder_ram: 1.079390417108823,
};

// Highest painted pixel in the four idle poses relative to the foot, in body boxes.
// Only adjust labels that would otherwise cross the silhouette.
const idleRise: Record<string, number> = {
  enemy_old_treant_p2: 901 / 1024,
  enemy_cliff_hawk: 816 / 1024,
  enemy_magma_drake: 889 / 1024,
  enemy_magma_drake_p2: 869 / 1024,
  enemy_stone_sentinel: 468 / 1024,
  enemy_ember_idol: 570 / 1024,
  enemy_ancient_guardian: 808 / 1024,
  enemy_ancient_guardian_p2: 1093 / 1024,
  enemy_salt_gull: 940 / 1024,
  enemy_shell_knight: 626 / 1024,
  enemy_shadow_priest: 395 / 512,
  enemy_mimic_mountain: 696 / 1024,
  enemy_mimic_ruins: 562 / 1024,
  enemy_mimic_coast: 698 / 1024,
};

export function frameAir(art: string, look: { scale: number; air: number }): number {
  const rise = idleRise[art];
  return rise === undefined ? look.air : Math.min(look.air, look.scale * (1 - rise));
}

const aliases: Record<string, string> = {
  hurt_heavy: 'hurt', hurt_crit: 'hurt', stunned: 'stun', support: 'cast', charge: 'cast', enter: 'intro',
};
export const lengths: Record<string, number> = {
  idle: 1600, stun: 1380, attack: 620, cast: 1310, ultimate: 2060, dodge: 620, guard: 810, hurt: 660,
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
  if (action === 'cast' || action === 'ultimate') {
    const clock = spellClock(action === 'ultimate');
    const release = marks?.release ?? clock.release;
    if (t < release) return t < release * clock.circle / clock.release ? 0 : 1;
    return t < (marks?.contact ?? clock.impact) ? 2 : 3;
  }
  if (action === 'hurt') return t < end * 105 / 660 ? 0 : t < end * .49 ? 1 : t < end * .77 ? 2 : 3;
  const contact = { attack: 330 / 620, guard: 360 / 810, sacrifice: 650 / 1010 }[action];
  const at = action === 'attack' && marks?.contact ? marks.contact : end * (contact ?? .5);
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
  return { clip, cell: clip[index]!, foot: profile.foot, scale: rigScale[art.replace(/_p\d+$/, '')] ?? 1 };
}
