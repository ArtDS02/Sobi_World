// The seasons' own small lives on the farm (DECISIONS MU-2; model and admin tuning: seasonFx.ts). What the air does (petals, leaves,
// snow, mist, sun shafts, fireflies, wind) comes from the environment kit (ui/world/env) for every place alike, so only the
// butterflies are left here. TUNABLE.
import type { DayPhase } from '../../../../core/config/dayNight';
import type { SeasonId } from '../../../../core/config/seasons';
import type { FxEmitter } from './seasonFx';

const DAYTIME: readonly DayPhase[] = ['dawn', 'morning', 'day', 'afternoon', 'sunset'];
const SPRING_TREES = ['prop_red_tree', 'prop_bush', 'prop_sunflower'];

const BUTTERFLIES: FxEmitter = {
  id: 'spring_butterflies',
  labelVi: 'Bướm quanh cây xuân',
  art: 'fx_env_butterflies',
  flap: { size: 2, fps: 7 },
  spawnIntervalMs: [1000, 1600],
  burst: [1, 1],
  lifetimeMs: [9000, 15000],
  maxActive: 4,
  density: 0.7,
  speed: [10, 20],
  direction: 0,
  directionJitter: 180,
  sway: { amp: [10, 22], hz: [0.3, 0.7] },
  spin: [0, 0],
  angle: [-12, 12],
  size: [26, 34],
  opacity: [0.9, 1],
  fadeMs: 1200,
  area: 'anchors',
  anchors: SPRING_TREES,
  anchorSpread: 0.8,
  layer: 'ground',
  phases: DAYTIME,
};

export const SEASON_FX: Readonly<Record<SeasonId, readonly FxEmitter[]>> = {
  spring: [BUTTERFLIES],
  summer: [{ ...BUTTERFLIES, id: 'summer_butterflies', labelVi: 'Bướm quanh hoa hè', maxActive: 3 }],
  autumn: [],
  winter: [],
};
