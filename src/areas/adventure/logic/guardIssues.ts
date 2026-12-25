// The checks of a creature on guard (decision 103), part of `mapIssues`: the tiles it holds can be walked on, what it keeps is on the
// area, and it is always there and awake. Pure.
import mapsRaw from '../../../../content/adventure/maps.json';
import type { AreaMap } from './config/content';
import scope from './config/reviewScope.json';
import type { MapIssue } from './maps';

/** The exits the released world leaves out because they lead to an area it does not have yet (decision 101): a guard may still name one. */
const unreleasedExits = (mapId: string, areas: readonly AreaMap[]): string[] =>
  (mapsRaw.maps.find((m) => m.id === mapId)?.exits ?? []).filter((e) => !areas.some((m) => m.id === e.to)).map((e) => e.id);

/** Tiles that are ground in one world only (decision 101): one guard holds the way in both, so it may keep a tile that is wall in the other. */
const eitherWorld = (mapId: string, x: number, y: number): boolean =>
  ((scope.connections as Record<string, { restore: (number | string)[][] } | undefined>)[mapId]?.restore ?? []).some((r) => r[0] === x && r[1] === y);

/** `walk` = can the party stand on the tile with every element gate open; `ids` = the things of the area one may use, `areas` = the areas
 * of this world. */
export function guardIssues(map: AreaMap, walk: (p: { x: number; y: number }) => boolean, ids: ReadonlySet<string>, areas: readonly AreaMap[]): MapIssue[] {
  const out: MapIssue[] = [];
  let unreleased: string[] | undefined;
  for (const g of map.groups) {
    if (!g.guard) continue;
    const subject = { kind: 'group', id: g.id } as const;
    for (const [x, y] of g.guard.cells) if (!walk({ x, y }) && !eitherWorld(map.id, x, y)) out.push({ code: 'guardOffGround', subject, x, y, text: `group ${g.id} guards a tile nobody can walk (${x},${y})` });
    const lost = g.guard.of.filter((id) => !ids.has(id) && !(unreleased ??= unreleasedExits(map.id, areas)).includes(id));
    if (lost.length) out.push({ code: 'guardOfNothing', subject, x: g.x, y: g.y, text: `group ${g.id} guards ${lost.join(', ')}, not on this area` });
    if (g.sleep || g.when || g.disguise) out.push({ code: 'guardAway', subject, x: g.x, y: g.y, text: `group ${g.id} stands guard but sleeps, hides or shows only at times` });
  }
  return out;
}
