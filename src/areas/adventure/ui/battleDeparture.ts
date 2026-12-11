import { combatCutout } from '../../../ui/cutout/assets';
import type { BattleStageState } from '../scene/battle/BattleScene';
import { FLEE_MS, playingStep } from './battleFxView';

/** Keep the current field visible during the retreat after the store has resolved flee. */
export function battleDeparture() {
  let units: BattleStageState['units'] = [];
  let at = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const clear = () => {
    clearTimeout(timer);
    timer = undefined;
    units = [];
  };
  return {
    start(field: BattleStageState['units'], dispatch: () => Promise<unknown>) {
      if (units.length) return;
      if (field.some((u) => u.side === 'ally' && !u.down && combatCutout(u.art))) units = field;
      void dispatch().then(() => { if (timer === undefined) clear(); });
    },
    hold(render: () => void) {
      if (!units.length) return false;
      if (timer === undefined) {
        at = performance.now();
        timer = setTimeout(() => { clear(); render(); }, FLEE_MS);
      }
      return true;
    },
    stage(): BattleStageState | null {
      return timer === undefined ? null : { active: true, units, step: playingStep(), reduce: false, departAt: at };
    },
    clear,
  };
}
