// Where the battle stage draws each fighter (decision 042): the DOM lays the field out (spots, nameplates, target markers) and keeps an
// empty box for each body; the stage draws the fighter in that box. The boxes are measured only when the battle was redrawn, the
// window resized or a second has passed, never every frame.
import type { WorldSave } from '../../../core/save/world';
import { adventureOf } from '../logic/save/lens';
import type { StageUnit } from '../scene/battle/battleUnits';
import { sceneVm } from './sceneVm';

export interface StageCache {
  drawn: number;
  size: string;
  at: number;
  units: readonly StageUnit[];
}

/** The fighters on the field under `root` (page px), from the cache while nothing changed. */
export function measureStage(root: HTMLElement, cache: StageCache, drawn: number, host: HTMLElement): readonly StageUnit[] {
  const now = performance.now();
  const size = `${host.clientWidth}x${host.clientHeight}`;
  if (cache.drawn === drawn && cache.size === size && now - cache.at < 1000) return cache.units;
  const units: StageUnit[] = [];
  for (const unit of root.querySelectorAll<HTMLElement>('.adventure-ui__battle [data-unit]')) {
    const body = unit.querySelector<HTMLElement>('[data-body]');
    if (!body) continue;
    const r = body.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) continue;
    units.push({
      id: unit.dataset.unit!,
      side: unit.dataset.side === 'enemy' ? 'enemy' : 'ally',
      art: unit.dataset.art ?? '',
      mirrored: unit.classList.contains('is-mirrored'),
      feet: { x: r.left + r.width / 2, y: r.bottom },
      width: r.width,
      height: r.height,
      down: unit.classList.contains('is-down'),
      aimable: unit.classList.contains('is-aimable'),
      active: unit.classList.contains('is-active'),
      turnCeiling: unit.dataset.side === 'enemy' ? unit.querySelector('.adventure-ui__plate')?.getBoundingClientRect().top : undefined,
      statuses: unit.dataset.statuses ? unit.dataset.statuses.split(',') : [],
      corruption: Number(unit.dataset.corruption ?? 0) || 0,
      low: unit.dataset.low === '1',
      boss: unit.dataset.boss === '1',
    });
  }
  cache.drawn = drawn;
  cache.size = size;
  cache.at = now;
  cache.units = units;
  return units;
}

export interface StageNeeds {
  /** The painting behind the fight (manifest id). */
  backdrop: string;
  /** Every skill the fighters may use: their pictures are fetched before the first one is cast. */
  skills: readonly string[];
}

let needs: { seed: number; mapId: string; value: StageNeeds } | null = null;
/** What the fight of `w` will draw, worked out once per fight. */
export function stageNeeds(w: WorldSave | null, now: number): StageNeeds | null {
  const run = w ? adventureOf(w).run : null;
  if (!run?.battle) return null;
  const { seed, combatants } = run.battle;
  if (needs?.seed !== seed || needs.mapId !== run.mapId) {
    const skills = new Set(combatants.flatMap((c) => [...c.skills.map((s) => s.id), ...(c.ultimate ? [c.ultimate] : []), ...c.phases.flatMap((p) => p.addSkills ?? [])]));
    needs = { seed, mapId: run.mapId, value: { backdrop: sceneVm(w, now, false, run.zoneId)?.backdrop ?? '', skills: [...skills] } };
  }
  return needs.value;
}
