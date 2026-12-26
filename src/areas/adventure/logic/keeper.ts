// The boss that keeps an area's portal: the zone boss, or the subboss of a side area. The portal sleeps until it falls, and a save
// needs nothing more than its list of beaten groups to say so. And which way a path leaves an area. Pure.
import type { AreaMap, MapGroup } from './config/content';
import type { AdventureState } from './state';

export type Side = 'left' | 'right' | 'up' | 'down';

/** The side of the area a way out leads off to: the edge its tiles lie nearest to. */
export function exitSide(map: { cols: number; rows: number }, e: { x: number; y: number; w: number; h: number }): Side {
  const gaps: [Side, number][] = [['left', e.x], ['right', map.cols - e.x - e.w], ['up', e.y], ['down', map.rows - e.y - e.h]];
  return gaps.reduce((a, b) => (b[1] < a[1] ? b : a))[0];
}

export const keeperOf = (map: Pick<AreaMap, 'groups'>): MapGroup | undefined => map.groups.find((g) => g.kind === 'boss') ?? map.groups.find((g) => g.kind === 'subboss');

/** The area has a portal and its keeper has been beaten in this save. */
export function portalAwake(a: Pick<AdventureState, 'beaten'>, map: Pick<AreaMap, 'id' | 'groups' | 'portal'>): boolean {
  const keeper = map.portal && keeperOf(map);
  return !!keeper && a.beaten.includes(`${map.id}/${keeper.id}`);
}

/** The tiles in front of the portal and beside it, the first ones first: where a traveller steps out (whoever asks takes the first free one). */
export const portalSteps = (p: { x: number; y: number }): { x: number; y: number }[] => [
  { x: p.x, y: p.y + 2 }, { x: p.x + 1, y: p.y + 2 }, { x: p.x - 1, y: p.y + 1 }, { x: p.x + 2, y: p.y + 1 }, { x: p.x - 1, y: p.y }, { x: p.x + 2, y: p.y },
];
