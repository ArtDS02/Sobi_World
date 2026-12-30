// maps.json is the one source of where things stand: an object that can be moved without painting the ground again (a chest, a resource
// spot, a spring…) is drawn on its tile there, whatever spot the pack was baked with. Gates, ways out, the portal and props are part of
// the painted ground and the walk grid around them, so they keep the pack's own spot. Pure.
import type { AreaMap } from '../config/content';
import { thingsOf, type ThingKind } from '../maps';
import { objectKey } from './bind';
import type { Pack } from './pack';

/** The things that stand on the ground by themselves. */
export const LOOSE_KINDS: ReadonlySet<ThingKind> = new Set<ThingKind>(['chest', 'node', 'puzzle', 'spring', 'npc', 'lore', 'shrine']);

/** The point under the middle of the bottom edge of a thing's tiles, px. */
export const footOf = (tile: number, t: { x: number; y: number; w: number; h: number }): [number, number] => [(t.x + t.w / 2) * tile, (t.y + t.h) * tile];

/** The pack with its loose objects where `map` has them; the same pack when they all are. */
export function placeObjects(pack: Pack, map: AreaMap): Pack {
  const feet = new Map(thingsOf(map).filter((t) => LOOSE_KINDS.has(t.kind)).map((t) => [objectKey(t.kind, t.id), footOf(map.tile, t)]));
  let moved = false;
  const objects = pack.objects?.map((o) => {
    const chan = feet.get(objectKey(o.kind, o.id));
    if (!chan || (chan[0] === o.chan[0] && chan[1] === o.chan[1])) return o;
    moved = true;
    return { ...o, chan };
  });
  return moved ? { ...pack, objects } : pack;
}
