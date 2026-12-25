// The checks of a creature on guard (decision 103), part of `mapIssues`: the tiles it holds can be walked on, what it keeps is on the
// area, and it is always there and awake. Pure.
import type { AreaMap } from './config/content';
import type { MapIssue } from './maps';

/** `walk` = can the party stand on the tile with every element gate open; `ids` = the things of the area one may use. */
export function guardIssues(map: AreaMap, walk: (p: { x: number; y: number }) => boolean, ids: ReadonlySet<string>): MapIssue[] {
  const out: MapIssue[] = [];
  for (const g of map.groups) {
    if (!g.guard) continue;
    const subject = { kind: 'group', id: g.id } as const;
    for (const [x, y] of g.guard.cells) if (!walk({ x, y })) out.push({ code: 'guardOffGround', subject, x, y, text: `group ${g.id} guards a tile nobody can walk (${x},${y})` });
    const lost = g.guard.of.filter((id) => !ids.has(id));
    if (lost.length) out.push({ code: 'guardOfNothing', subject, x: g.x, y: g.y, text: `group ${g.id} guards ${lost.join(', ')}, not on this area` });
    if (g.sleep || g.when || g.disguise) out.push({ code: 'guardAway', subject, x: g.x, y: g.y, text: `group ${g.id} stands guard but sleeps, hides or shows only at times` });
  }
  return out;
}
