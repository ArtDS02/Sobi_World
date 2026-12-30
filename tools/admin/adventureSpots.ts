// Admin "Bản đồ › Adventure": where the things of one painted area stand, as a small table the draft keeps ("chests:chest_f1_a" →
// tile), and what may move. Only X / Y change: ids, kinds, tables and rules stay (docs/maps/MAP_2D_STANDARD.md). What is part of the painted
// ground or shapes the walk grid (gates, ways out, the portal, props, covers, guards) is shown but stays put. Pure.
import type { AreaMap } from '../../src/areas/adventure/logic/config/content';
import { thingsOf, type ThingKind } from '../../src/areas/adventure/logic/maps';
import type { Pack } from '../../src/areas/adventure/logic/map2d/pack';
import { footOf } from '../../src/areas/adventure/logic/map2d/placeObjects';

export const SPOT_LISTS = ['chests', 'nodes', 'springs', 'npcs', 'lore', 'puzzles', 'shrine', 'groups'] as const;
export type SpotList = (typeof SPOT_LISTS)[number];
/** "<list>:<id>" → [x, y], the top left tile. */
export type Spots = Record<string, [number, number]>;

type Row = { id: string; x: number; y: number };
/** An area as its file writes it: only the rows this page touches are read. */
export type RawMap = { id: string } & Partial<Record<Exclude<SpotList, 'shrine'>, Row[]>> & { shrine?: Row };

const THING: Record<Exclude<SpotList, 'groups'>, ThingKind> = { chests: 'chest', nodes: 'node', springs: 'spring', npcs: 'npc', lore: 'lore', puzzles: 'puzzle', shrine: 'shrine' };

export const splitKey = (key: string): [SpotList, string] => [key.slice(0, key.indexOf(':')) as SpotList, key.slice(key.indexOf(':') + 1)];
export const kindOf = (list: SpotList): ThingKind | 'group' => (list === 'groups' ? 'group' : THING[list]);

const rowsOf = (map: RawMap, list: SpotList): readonly Row[] => (list === 'shrine' ? (map.shrine ? [map.shrine] : []) : (map[list] ?? []));

export const spotsOf = (map: RawMap): Spots =>
  Object.fromEntries(SPOT_LISTS.flatMap((list) => rowsOf(map, list).map((r): [string, [number, number]] => [`${list}:${r.id}`, [r.x, r.y]])));

/** The same area with its things on `spots`; everything else, the order of the fields included, as it was. */
export function withSpots<M extends RawMap>(map: M, spots: Spots): M {
  const put = (list: SpotList) => <R extends Row>(r: R): R => {
    const at = spots[`${list}:${r.id}`];
    return at && (at[0] !== r.x || at[1] !== r.y) ? { ...r, x: at[0], y: at[1] } : r;
  };
  const out = { ...map };
  for (const list of SPOT_LISTS) {
    if (list === 'shrine') {
      if (out.shrine) out.shrine = put(list)(out.shrine);
    } else if (out[list]) out[list] = out[list]!.map(put(list));
  }
  return out;
}

export const movedKeys = (before: Spots, after: Spots): string[] =>
  Object.keys(after).filter((k) => !before[k] || before[k][0] !== after[k]![0] || before[k][1] !== after[k]![1]);

/** What a stored draft must look like (its keys are compared with the area's own by the page and the API). */
export const isSpots = (value: unknown): value is Spots =>
  value !== null && typeof value === 'object' && !Array.isArray(value) &&
  Object.entries(value).every(([k, v]) => SPOT_LISTS.includes(splitKey(k)[0]) && Array.isArray(v) && v.length === 2 && v.every((n) => Number.isInteger(n) && n >= 0));

/** The same things, none added or lost. */
export const sameThings = (a: Spots, b: Spots): boolean => {
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((k) => Object.hasOwn(b, k));
};

/** A light source of the pack stands on the middle of its own object, this far over its foot at most (px). */
const LIGHT_OVER = 90;
const LIGHT_UNDER = 40;

/** Why a thing stays put, in the owner's words; null = it may move. */
export function lockOf(map: AreaMap, pack: Pick<Pack, 'glows'>, key: string): string | null {
  const [list, id] = splitKey(key);
  if (list === 'groups') {
    const g = map.groups.find((x) => x.id === id);
    if (g?.guard) return 'Quái này canh lối. Dãy ô nó chặn nằm trong lưới đi, đổi bằng Map Editor.';
    if (g?.kind === 'boss' || g?.kind === 'elite') return 'Trùm và kẻ canh khu gắn với cổng của map, đổi bằng Map Editor.';
    return null;
  }
  if (list === 'chests') return null;
  const t = thingsOf(map).find((x) => x.kind === THING[list] && x.id === id);
  if (!t) return null;
  const [x, y] = footOf(map.tile, t);
  const lit = (pack.glows ?? []).some((g) => g.x === x && g.y >= y - LIGHT_OVER && g.y <= y + LIGHT_UNDER);
  return lit ? 'Quầng sáng của vật này đã vẽ liền vào nền map. Dời vật thì phải vẽ lại nền.' : null;
}
