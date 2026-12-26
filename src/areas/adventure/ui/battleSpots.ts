// Where each fighter of a battle stands (its feet, % of the field): ours on the left, theirs on the right, the first one in front. The
// places depend on how many stand on a side, so that no name plate lies over a neighbour and nobody stands under the command dock (the
// field ends where the dock begins). A giant boss has the front to itself: its escorts stand past its far side.
import { towers } from '../logic/foeSizes';
import type { UnitVm } from './battleVm';

export interface Spot {
  x: number;
  y: number;
}

const s = (x: number, y: number): Spot => ({ x, y });

const ALLIES: readonly (readonly Spot[])[] = [
  [s(28, 88)],
  [s(35, 92), s(16, 68)],
  [s(37, 80), s(14, 58), s(20, 100)],
];
const ENEMIES: readonly (readonly Spot[])[] = [
  [s(71, 90)],
  [s(63, 94), s(86, 68)],
  [s(62, 80), s(87, 58), s(83, 100)],
  [s(57, 74), s(79, 58), s(71, 100), s(92, 84)],
];
const GIANT: Spot = s(69, 97);
const ESCORTS: readonly Spot[] = [s(92, 100), s(92, 60), s(50, 100)];

/** The place of every unit of one side, in the order of `units`. */
export function sideSpots(side: UnitVm['side'], units: readonly Pick<UnitVm, 'rank'>[]): Spot[] {
  if (side === 'enemy' && units.length > 1 && units.some((u) => towers(u.rank))) {
    let escort = 0;
    return units.map((u) => (towers(u.rank) ? GIANT : ESCORTS[escort++ % ESCORTS.length]!));
  }
  const table = side === 'ally' ? ALLIES : ENEMIES;
  const spots = table[Math.min(units.length, table.length) - 1] ?? [];
  return units.map((_, i) => spots[i % spots.length]!);
}
