import type { Element } from '../../../systems/combat/types';

export const CAST = { circle: 256, charge: 256, release: 950, impact: 1235, end: 1310 };
export const ULTIMATE = { circle: 510, charge: 1190, release: 1700, impact: 1920, end: 2060 };
export const spellClock = (big: boolean) => big ? ULTIMATE : CAST;

export const spellGlyph = (element: Element | null) =>
  'adv_spell_' + (element === 'LIGHTNING' ? 'thunder' : (element ?? 'VOID').toLowerCase());

/** All positions are on the ground plane. The projection stays fixed as the arcs turn. */
export function ringAt(progress: number, big: boolean) {
  const clock = spellClock(big);
  const t = Math.min(1, Math.max(0, progress));
  const arc = Math.min(1, t * clock.release / clock.circle);
  const power = Math.max(0, (t * clock.release - clock.charge) / (clock.release - clock.charge));
  const collapse = Math.min(1, Math.max(0, (t - .82) / .18)) ** 2;
  return {
    arc, power, angle: (big ? 5 : 3.4) * t + power * power,
    radius: (big ? 1.05 : .8) * (.6 + .4 * arc) * (1 - collapse),
    alpha: Math.min(1, arc * 4) * (1 - collapse),
  };
}
