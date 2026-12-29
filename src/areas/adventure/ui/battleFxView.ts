// The clock of a battle step's presentation (decision 039 §1, GĐ14 motion): the step's motion (battleMotion.ts: who moves when) and
// what it says (battleFloaters.ts: numbers, one banner, the shake) are worked out once, when the step first shows, and timed from that
// moment so a redraw in the middle resumes them where they were. Also the DOM of the numbers and the banner.
import { art } from '../../../ui/components/icon';
import { el } from '../../../ui/dom';
import type { BattleEvent } from '../../../systems/combat/types';
import { healthTimeline, type HealthTimeline } from './battleHp';
import type { UnitVm } from './battleVm';
import { stepFx, type BannerVm, type FloaterVm, type StepFx } from './battleFloaters';
import { stepMotion, type StepMotion } from './battleMotion';
import { iconOf } from './viewKit';

/** How long the numbers and the banner stay after the last beat (ms); the shake is shorter. */
export const FX_MS = 1600;
export const SHAKE_MS = 420;
/** A battle that has just begun first brings its fighters in (the teleport light, battleStage.ts), then plays its first step. */
export const ENTER_MS = 1100;

export interface PlayingStep {
  key: string;
  /** When the step's clock starts (performance.now ms); later than now while the fighters are still coming in. */
  at: number;
  fx: StepFx;
  motion: StepMotion;
  health?: HealthTimeline;
  /** The step opens a battle (its fighters come in first). */
  enter: boolean;
  /** How far into the step it was when it first showed (ms): the numbers and the banner are timed from it, so their markup stays the
   * same through the redraws of the step and they are not rebuilt (and restarted) every second. */
  shown: number;
  /** The stage starts clean for this step: what earlier steps left (effects still playing, statuses and their loops) goes away without
   * playing its ending. Admin's battle lab sets it on every replay; the game never does (its statuses carry over between steps). */
  fresh?: boolean;
}

/** The step whose effects are playing and when it began (a redraw resumes them where they were). */
const playing: PlayingStep = { key: '', at: 0, fx: { floaters: [], banner: null, shake: false, shakeAt: 0 }, motion: stepMotion(null, []), enter: false, shown: 0 };

/** The step on screen now (the battle stage reads it every frame). */
export const playingStep = (): Readonly<PlayingStep> => playing;

/** A battle opened behind the mist (fightMist.ts) waits with its first step, however long its pictures take. */
const FAR_MS = 3_600_000;
let held = false;
export const holdEntrance = (on: boolean) => void (held = on);
/** The mist begins to clear: the fighters come in now. */
export function startEntrance() {
  held = false;
  if (!playing.enter) return;
  playing.at = clock() + ENTER_MS;
  playing.shown = -ENTER_MS;
}

const clock = () => (typeof performance !== 'undefined' ? performance.now() : 0);

/** The effects of the step that produced `run.log`; `fast` (the battle's x2) is read when the step first shows. */
export function stepEffects(
  run: { battle: { seed: number; counter: number } | null; log: readonly { type: string }[] },
  battle: Parameters<typeof stepFx>[0],
  fast = false,
): { fx: StepFx; motion: StepMotion; elapsed: number; shown: number } {
  const key = run.battle ? `${run.battle.seed}:${run.battle.counter}:${run.log.length}` : '';
  const now = clock();
  if (key !== playing.key) {
    const first = run.log[0] as { type: string; round?: number } | undefined;
    playing.key = key;
    playing.enter = !!run.battle && first?.type === 'round' && first.round === 1;
    playing.at = now + (playing.enter ? ENTER_MS + (held ? FAR_MS : 0) : 0);
    playing.motion = stepMotion(battle, run.log, fast);
    playing.health = healthTimeline(battle, run.log as readonly BattleEvent[], playing.motion);
    playing.fx = stepFx(battle, run.log, playing.motion.eventAt);
    playing.shown = Math.round(now - playing.at);
  }
  return { fx: playing.fx, motion: playing.motion, elapsed: now - playing.at, shown: playing.shown };
}

/** Ms until the beats of the step on screen are over (0 when nothing plays): Auto waits for it so each action can be read. */
export function stepRemaining(): number {
  return playing.key ? Math.max(0, playing.motion.total - (clock() - playing.at)) : 0;
}

export const floaterEl = (f: FloaterVm, elapsed: number) =>
  el('span', { class: `adventure-ui__float is-${f.tone}`, text: f.text, attrs: { style: `--fx-delay:${Math.round(f.at + f.index * 140 - elapsed)}ms;--fx-drift:${f.tone === 'heal' ? 0 : (f.index % 2 === 0 ? 1 : -1) * (10 + f.index * 6)}px`, 'aria-hidden': 'true' } });

export function bannerEl(b: BannerVm, unit: Pick<UnitVm, 'art' | 'name' | 'side'> | undefined, elapsed: number): HTMLElement {
  const name = unit?.side === 'enemy' ? unit.name : '';
  const sub = name && b.sub?.startsWith(name)
    ? el('small', {}, el('span', { class: 'foe-name', text: name }), b.sub.slice(name.length))
    : b.sub ? el('small', { text: b.sub }) : null;
  return el(
    'div',
    { class: `adventure-ui__fxbanner is-${b.kind}`, attrs: { style: `--fx-delay:${Math.round(b.at - elapsed)}ms`, role: 'status' } },
    b.kind === 'ultimate' && unit?.art ? art(unit.art, 'adventure-ui__fxbanner-portrait', b.sub ?? '') : iconOf(b.art, b.title, 'adventure-ui__fxbanner-icon'),
    el('span', { class: 'adventure-ui__fxbanner-text' }, el('b', { text: b.title }), sub),
  );
}
