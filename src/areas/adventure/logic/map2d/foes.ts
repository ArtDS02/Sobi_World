// The creatures of a map pack in the game. The pack bakes one creature per group "for viewing only"; the game draws each group
// from its own state, so those baked pictures are hidden. A group whose drawn enemy is the very species baked at its place may
// still wear the pack's toned picture; any other enemy is drawn from the game's own art. Pure.
import type { Pack, PackMonster, Piece } from './pack';

/** The art id of an enemy species (content/adventure/enemies.json: `enemy_<species>`). */
export const speciesArt = (species: string): string => `enemy_${species}`;

export interface PackFoe {
  monster: PackMonster;
  piece: Piece;
}

/** The pack's picture of group `groupId` when it shows the enemy whose art is `art`; null: draw the game's own art. */
export function packFoeFor(pack: Pack, groupId: string, art: string): PackFoe | null {
  const monster = pack.monsters.find((m) => m.id === groupId && m.species !== undefined && speciesArt(m.species) === art);
  const piece = monster ? pack.pieces.find((p) => p.key === monster.key) : undefined;
  return monster && piece ? { monster, piece } : null;
}
