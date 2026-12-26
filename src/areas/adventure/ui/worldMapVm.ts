// The large map a lit portal opens (owner, 1.1): every region with its areas, the ones walked in with their name and picture, the
// others only dark shapes; which portals are lit (one may go there), asleep, and where the party is. Pure.
import type { WorldSave } from '../../../core/save/world';
import { portalLit } from '../logic/actions/trip';
import { MAPS, MAP_LIST, ZONE_LIST } from '../logic/config/content';
import { adventureOf } from '../logic/save/lens';
import type { Run } from '../logic/state';

export interface WorldAreaVm {
  id: string;
  /** null: never walked in, so nothing of it is told. */
  name: string | null;
  /** Its cell in the sheet of area pictures (`ui_adv_world_areas`, in the order of maps.json), null when unknown or without one. */
  shot: number | null;
  here: boolean;
  /** `none`: the area has no portal (or is unknown). */
  portal: 'lit' | 'asleep' | 'none';
}

export interface WorldRegionVm {
  id: string;
  name: string | null;
  backdrop: string;
  road: WorldAreaVm[];
  sides: WorldAreaVm[];
}

/** The sheet of area pictures: columns and rows (cells of 200 × 150; a new area is painted into the next free one). */
export const SHOTS = { cols: 8, rows: 6 };

export function worldMapVm(world: WorldSave, run: Run): { regions: WorldRegionVm[]; others: number } {
  const a = adventureOf(world);
  const area = (id: string): WorldAreaVm => {
    const lit = portalLit(world, a, id);
    const here = run.mapId === id;
    const known = here || lit || !!a.explored[id];
    const cell = MAP_LIST.findIndex((m) => m.id === id);
    return { id, name: known ? MAPS[id]!.nameVi : null, shot: known && cell < SHOTS.cols * SHOTS.rows ? cell : null, here, portal: !known || !MAPS[id]!.portal ? 'none' : lit ? 'lit' : 'asleep' };
  };
  const regions = ZONE_LIST.map((z) => {
    const [road, sides] = [z.maps.map(area), (z.branches ?? []).map(area)];
    return { id: z.id, name: [...road, ...sides].some((x) => x.name !== null) ? z.nameVi : null, backdrop: z.backdrop, road, sides };
  });
  return { regions, others: regions.flatMap((r) => [...r.road, ...r.sides]).filter((x) => x.portal === 'lit' && !x.here).length };
}
