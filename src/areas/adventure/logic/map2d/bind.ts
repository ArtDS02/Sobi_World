// Binds a checked map pack to the content map it draws: which picture stands for which object { kind, id } in which
// state, both ways. A pack of another map, with an object the map does not have, or without a picture for every state of
// every object (enemy groups are drawn from the game's state, not from the pack) is refused. Pure.
import type { AreaMap } from '../config/content';
import { thingsOf } from '../maps';
import type { ObjectKind, Pack, PackObject } from './pack';

/** The states a pack pictures, by kind; it must have every one of them, but for an exit: a path that only goes on off the edge has no
 * picture, one with a barrier across it has that (`locked`). Same table as STATES in scripts/art/map2d/objects.py. */
export const REQUIRED_STATES = {
  chest: ['closed', 'open'],
  gate: ['closed', 'open'],
  exit: ['locked', 'open'],
  portal: ['off', 'on'],
  puzzle: ['off', 'on'],
  spring: ['default'],
  npc: ['default'],
  lore: ['default'],
  node: ['default'],
  shrine: ['default'],
  prop: ['default'],
} as const satisfies Record<ObjectKind, readonly string[]>;

export type ObjectState = (typeof REQUIRED_STATES)[ObjectKind][number];

export interface MapObjectRef {
  kind: ObjectKind;
  id: string;
}

export const objectKey = (kind: ObjectKind, id: string): string => `${kind}:${id}`;

/** Every object of a content map a pack has to picture: its usable things (portal id = the map id) and its props, named
 *  `<prop>@x,y` as `mapIssues` names them. */
export const mapObjects = (map: AreaMap): MapObjectRef[] => [
  ...thingsOf(map).map((t): MapObjectRef => ({ kind: t.kind, id: t.id })),
  ...map.props.map((p): MapObjectRef => ({ kind: 'prop', id: `${p.prop}@${p.x},${p.y}` })),
];

export interface PackBinding {
  /** `objectKey` -> state -> its picture. */
  objects: ReadonlyMap<string, ReadonlyMap<string, PackObject>>;
  /** Picture name -> what it shows. A scene piece listed here is that object: it is not scenery. */
  pictures: ReadonlyMap<string, MapObjectRef & { state: string }>;
}

export type BindResult = ({ ok: true } & PackBinding) | { ok: false; reason: string };

const refuse = (reason: string): BindResult => ({ ok: false, reason });

export function bindPack(pack: Pack, map: AreaMap): BindResult {
  if (pack.mapId !== map.id) return refuse(pack.mapId === undefined ? 'mapId: the pack names no map' : `mapId: the pack draws '${pack.mapId}', not '${map.id}'`);
  const wanted = mapObjects(map);
  const known = new Set(wanted.map((o) => objectKey(o.kind, o.id)));
  const objects = new Map<string, Map<string, PackObject>>();
  const pictures = new Map<string, MapObjectRef & { state: string }>();
  for (const o of pack.objects ?? []) {
    const key = objectKey(o.kind, o.id);
    if (!known.has(key)) return refuse(`objects: ${o.kind} '${o.id}' is not an object of '${map.id}'`);
    if (!(REQUIRED_STATES[o.kind] as readonly string[]).includes(o.state)) return refuse(`objects: ${o.kind} '${o.id}' has no state '${o.state}'`);
    let states = objects.get(key);
    if (!states) objects.set(key, (states = new Map()));
    states.set(o.state, o);
    pictures.set(o.file, { kind: o.kind, id: o.id, state: o.state });
  }
  for (const o of wanted) {
    if (o.kind === 'exit') continue;
    const missing = REQUIRED_STATES[o.kind].find((s) => !objects.get(objectKey(o.kind, o.id))?.has(s));
    if (missing !== undefined) return refuse(`objects: ${o.kind} '${o.id}' misses the state '${missing}'`);
  }
  return { ok: true, objects, pictures };
}
