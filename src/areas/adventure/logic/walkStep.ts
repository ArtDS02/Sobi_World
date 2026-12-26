// One frame of the party's walk: the shared step (systems/character) and, when something round or a jagged edge stops it although there
// is a way right beside, a sidestep along it, so nobody hangs on a corner. Dead in front of a thing the party stops. Pure.
import { canStand, stepCharacter, type CharacterState, type Vec, type Walkable } from '../../../systems/character';

/** How far (px) to either side a way past is looked for, and how far ahead it must lead. */
const ASIDE = [6, 12, 18, 24] as const;
const AHEAD = 10;
/** The sidestep is a little slower than the walk. */
const PACE = 0.8;
/** Below this share of the way asked for, the walk counts as stopped. */
const STOPPED = 0.3;

export function walkStep(state: CharacterState, dir: Vec, dtMs: number, speed: number, walk: Walkable): CharacterState {
  const next = stepCharacter(state, dir, dtMs, speed, walk);
  const asked = (speed * Math.min(dtMs, 100)) / 1000;
  const len = Math.hypot(dir.x, dir.y);
  if (len === 0 || asked <= 0 || Math.hypot(next.x - state.x, next.y - state.y) >= asked * STOPPED) return next;
  const ahead = { x: dir.x / len, y: dir.y / len };
  for (const off of ASIDE)
    for (const side of [1, -1]) {
      const way = { x: -ahead.y * side, y: ahead.x * side };
      const at = (k: number) => ({ x: next.x + way.x * k, y: next.y + way.y * k });
      if (!canStand(at(off), walk) || !canStand(at(off / 2), walk) || !canStand({ x: at(off).x + ahead.x * AHEAD, y: at(off).y + ahead.y * AHEAD }, walk)) continue;
      const past = stepCharacter({ ...next }, way, Math.min(dtMs, (off / (speed * PACE)) * 1000 + 1), speed * PACE, walk);
      return { ...past, facing: next.facing };
    }
  return next;
}
