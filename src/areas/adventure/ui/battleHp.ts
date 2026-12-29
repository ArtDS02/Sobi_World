// Combat resolves a whole step at once. Rewind its HP changes, then reveal them on the stage clock.
import { formatInt } from '../../../i18n/format';
import { vi } from '../../../i18n/vi';
import type { BattleEvent, BattleState } from '../../../systems/combat/types';
import type { PlayingStep } from './battleFxView';
import type { StepMotion } from './battleMotion';

export const HIT_HP_DELAY_MS = 110;
interface HpPoint { at: number; hp: number }
interface UnitHealth { max: number; before: number; changes: HpPoint[] }
export type HealthTimeline = ReadonlyMap<string, UnitHealth>;

function changeOf(event: BattleEvent, max: number): number {
  switch (event.type) {
    case 'damage': return -(event.hpLost ?? Math.max(0, event.amount - event.absorbed));
    case 'heal':
    case 'revive': return event.amount;
    case 'tick':
      if (event.status === 'regen') return event.amount;
      return -(event.hpLost ?? (event.status === 'doom' ? (event.amount <= 0 ? max : 0) : event.amount));
    default: return 0;
  }
}

export function healthTimeline(battle: BattleState | null, log: readonly BattleEvent[], motion: StepMotion): HealthTimeline {
  const final = new Map(battle?.combatants.map((unit) => [unit.id, unit]));
  const rows = new Map<string, UnitHealth>();
  for (let i = log.length - 1; i >= 0; i--) {
    const event = log[i]!;
    const unit = 'target' in event ? final.get(event.target) : undefined;
    if (!unit) continue;
    const max = unit.stats.hp;
    const delta = changeOf(event, max);
    if (delta === 0) continue;
    const row = rows.get(unit.id) ?? { max, before: unit.hp, changes: [] };
    const delay = event.type === 'damage' ? HIT_HP_DELAY_MS * motion.speed : 0;
    row.changes.push({ at: (motion.eventAt[i] ?? 0) + delay, hp: row.before });
    row.before = Math.max(0, Math.min(max, row.before - delta));
    rows.set(unit.id, row);
  }
  for (const row of rows.values()) {
    row.changes.reverse();
    let last = -Infinity;
    for (const point of row.changes) {
      // An immediate revive or follow-up must never overtake the hit that caused it.
      point.at = last = Math.max(last, point.at);
    }
  }
  return rows;
}

function hpAt(row: UnitHealth, elapsed: number): number {
  let hp = row.before;
  for (const point of row.changes) {
    if (point.at > elapsed) break;
    hp = point.hp;
  }
  return hp;
}

export function visuallyLow(timeline: HealthTimeline | undefined, id: string, elapsed: number, fallback: boolean): boolean {
  const row = timeline?.get(id);
  return row ? Math.round(hpAt(row, elapsed) / row.max * 100) < 25 : fallback;
}

/** Update only the existing meters; rebuilding the HUD here would restart the battle's numbers and animations. */
export function battleHealthDisplay(root: HTMLElement) {
  let key = '';
  let previous = -Infinity;
  let next = -Infinity;
  let version = -1;
  return (step: Readonly<PlayingStep>, rendered: number, elapsed?: number) => {
    const changed = key !== step.key;
    const at = elapsed ?? (changed ? -Infinity : previous);
    if (!changed && rendered === version && at < next) { previous = at; return; }
    key = step.key;
    previous = at;
    version = rendered;
    next = Infinity;
    if (!step.health?.size) return;
    for (const row of step.health.values()) next = Math.min(next, row.changes.find((point) => point.at > at)?.at ?? Infinity);
    for (const meter of root.querySelectorAll<HTMLElement>('[data-battle-hp]')) {
      const row = step.health.get(meter.dataset.battleHp!);
      if (!row) continue;
      const hp = hpAt(row, at);
      const percent = Math.round(hp / row.max * 100);
      const label = `${formatInt(hp)}/${formatInt(row.max)}`;
      const bar = meter.querySelector<HTMLElement>('[role="progressbar"]')!;
      bar.setAttribute('aria-valuenow', String(percent));
      bar.setAttribute('aria-label', label);
      bar.querySelector<HTMLElement>('.c-bar__fill')!.style.width = `${percent}%`;
      const party = meter.closest('.adventure-ui__teamrow');
      party?.classList.toggle('is-down', hp === 0);
      meter.querySelector('small')!.textContent = party && hp === 0 ? vi.adventure.explore.down : label;
      const unit = meter.closest<HTMLElement>('[data-unit]');
      if (unit) unit.setAttribute('aria-label', `${meter.dataset.unitName} ${label}`);
    }
  };
}
