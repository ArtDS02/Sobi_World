// How big a monster is drawn (docs/decisions/090). The size comes from the rank of its group, never from its kind: the square root of
// the drawn width x height, in tiles on the map and against a party pig in battle. How much of each picture is drawn is measured
// (content/adventure/art_extents.json); a very long or tall drawing is scaled down to the side limit. Pure.
import { AB, ADVENTURE_CONTENT, BATTLE_FX, type MapGroup } from './config/content';

export type FoeRank = MapGroup['kind'];

const EXTENTS = ADVENTURE_CONTENT.artExtents;

/** Ranks that tower over the field in battle: their escorts stand aside. */
const TOWERING: readonly FoeRank[] = ['boss', 'special'];

/** The party on the world map, tiles of drawn height: the leader and each companion. */
export const PARTY_TILES = { leader: 2.45, follower: 1.55 } as const;

/**
 * The size rank of an enemy in battle. A boss species is always a boss. Otherwise only the leader of a group wears the group's rank and
 * its escorts stand as normal foes. A fight with no group on a map (a Rift floor) ranks its leader by its species.
 */
export function unitRank(foe: { boss: boolean; elite: boolean }, leader: boolean, group: FoeRank | null): FoeRank {
  if (foe.boss) return 'boss';
  if (!leader) return 'normal';
  return group ?? (foe.elite ? 'elite' : 'normal');
}

export const towers = (rank: FoeRank | null | undefined): boolean => !!rank && TOWERING.includes(rank);

/** The factor that keeps both sides of a drawing of this shape (width / height) within the side limit of its rank. */
export const sideFit = (shape: number): number => Math.min(1, AB.foes.sizeLimit / Math.sqrt(shape), AB.foes.sizeLimit * Math.sqrt(shape));

/** The art a later phase belongs to: a boss keeps one body scale through its phases. */
const phaseBase = new Map<string, string>();
for (const [id, creature] of Object.entries(BATTLE_FX.creatures)) {
  for (const phase of creature.phases ?? []) if (!phaseBase.has(phase)) phaseBase.set(phase, id);
}
export const baseArt = (art: string): string => phaseBase.get(art) ?? art;

export interface MapDrawing {
  /** The drawn width and height, tiles. */
  w: number;
  h: number;
  /** The height of the whole picture (the empty margins included), tiles, and the share of it under the drawing's feet. */
  frameH: number;
  foot: number;
}

/** The map picture of `art` at the rank's size. An art that was not measured is drawn as a square of that size. */
export function mapDrawing(art: string, rank: FoeRank): MapDrawing {
  const size = AB.foes.classes[rank].size;
  const m = EXTENTS.arts[baseArt(art)]?.map;
  if (!m) return { w: size, h: size, frameH: size, foot: 0 };
  const [, imageH, drawnW, drawnH, under] = m;
  const shape = drawnW / drawnH;
  const k = sideFit(shape);
  const h = (size * k) / Math.sqrt(shape);
  return { w: size * k * Math.sqrt(shape), h, frameH: (h * imageH) / drawnH, foot: under / imageH };
}

export interface BattleLook {
  /** The unit's box over a party member's box. */
  scale: number;
  /** The empty height between the box's top and the drawing's top, in party boxes (negative when the drawing rises above the box). */
  air: number;
}

/** Rig units across a unit's box (the stage draws a rig at box / this). */
const BOX_UNITS = 512;

/** The battle box that makes the drawing of `art` as big as its rank, or null for an art that was not measured (a party pig's art). */
export function battleLook(art: string, rank: FoeRank): BattleLook | null {
  const b = EXTENTS.arts[baseArt(art)]?.battle;
  if (!b) return null;
  const [w, h] = b;
  const scale = ((AB.foes.classes[rank].battle * EXTENTS.pig) / Math.sqrt(w * h)) * sideFit(w / h);
  // The body scale is the boss's; how high it reaches is the drawing of the phase on the field.
  const top = (EXTENTS.arts[art]?.battle ?? b)[2];
  return { scale, air: scale * (1 - top / BOX_UNITS) };
}
