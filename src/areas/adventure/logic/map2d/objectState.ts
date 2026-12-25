// Which state of its picture an object of a layered 2D map shows, from the game's own state (the classic map reads the same
// lists: thingArt / refreshThings in scene/mapView.ts). Pure; which states a pack pictures: bind.ts.
import type { ObjectKind } from './pack';

/** What of the scene state the pictures follow. */
export interface ObjectStateInput {
  openedChests: readonly string[];
  openedGates: readonly string[];
  litPuzzles: readonly string[];
  usedSpots: readonly string[];
  springUsed: boolean;
  portalLit: boolean;
  exits: readonly { id: string; open: boolean; lock: 'guardian' | 'shortcut' | 'zone' | null }[];
}

/** The state name (one of REQUIRED_STATES) object `id` of `kind` shows now. */
export function objectState(kind: ObjectKind, id: string, s: ObjectStateInput): string {
  switch (kind) {
    case 'chest':
      return s.openedChests.includes(id) ? 'open' : 'closed';
    case 'gate':
      return s.openedGates.includes(id) ? 'open' : 'closed';
    case 'exit':
      return s.exits.find((e) => e.id === id)?.open ? 'open' : 'locked';
    case 'portal':
      return s.portalLit ? 'on' : 'off';
    case 'puzzle':
      return s.litPuzzles.includes(id) ? 'on' : 'off';
    default:
      return 'default';
  }
}

/** A spent traveller, spot, shrine or spring is drawn dimmer, as the classic map does. */
export function objectSpent(kind: ObjectKind, id: string, s: ObjectStateInput): boolean {
  if (kind === 'spring') return s.springUsed;
  return (kind === 'node' || kind === 'npc' || kind === 'shrine') && s.usedSpots.includes(id);
}

/** A thing's picture keeps this far (px) inside the picture's left and right edges, where the camera stops (an exit on the map's
 * edge would be cut by the screen's side). Only the picture moves: the tiles the game uses stay where maps.json has them. */
export const SIDE_ROOM = 40;

/** Where the picture of an object starts (px): its own spot (`chan` − `ax`), moved in from the sides of a `width` px picture. */
export function objectLeft(o: { chan: readonly number[]; ax: number; w: number }, width: number): number {
  return Math.min(Math.max(o.chan[0]! - o.ax, SIDE_ROOM), Math.max(SIDE_ROOM, width - SIDE_ROOM - o.w));
}
