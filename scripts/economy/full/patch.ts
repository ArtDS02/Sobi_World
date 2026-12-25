// Tries a balance change without touching a file: a JSON object of "root.path.to.field": value is written into the loaded content of
// this process only. Roots: zones (by id), balance, workshop, tomes (experience of a book), tech / enemies / areas (by id), breeds, levels. A path that does not
// exist is an error, so a typo cannot pass as a tried change.
import { readFileSync } from 'node:fs';
import { AREAS } from '../../../src/app/areas';
import { AB, ENEMIES, TOMES, WORKSHOP, ZONES } from '../../../src/areas/adventure/logic/config/content';
import { BREEDS } from '../../../src/areas/farm/logic/config/breeds';
import { WORLD_LEVELS } from '../../../src/core/config/progression';
import { TECH_LIST } from '../../../src/core/config/tech';

export function applyPatch(file: string) {
  const roots: Record<string, unknown> = {
    zones: ZONES,
    balance: AB,
    workshop: WORKSHOP,
    tomes: TOMES,
    tech: Object.fromEntries(TECH_LIST.map((t) => [t.id, t])),
    enemies: ENEMIES,
    areas: Object.fromEntries(['sobi_garden', 'sobi_aquarium', 'sobi_cloud', 'sobi_adventure'].map((id) => [id, AREAS.get(id)!.manifest])),
    breeds: BREEDS,
    levels: WORLD_LEVELS,
  };
  const patch = JSON.parse(readFileSync(file, 'utf8')) as Record<string, unknown>;
  for (const [path, value] of Object.entries(patch)) {
    const keys = path.split('.');
    let at: unknown = roots;
    for (const key of keys.slice(0, -1)) at = (at as Record<string, unknown> | undefined)?.[key];
    const last = keys[keys.length - 1]!;
    if (typeof at !== 'object' || at === null || !(last in at)) throw new Error(`patch: no such field "${path}"`);
    (at as Record<string, unknown>)[last] = value;
  }
}
