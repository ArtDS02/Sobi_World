// Runs the game's own map checks (mapIssues) on the draft world atlas (docs/maps/atlas/maps_draft.json) applied over
// content/adventure/maps.json in memory: exits, arrivals, spawns, guardians, covers. Prints problems; exit code 1 if any.
// Run: npx tsx scripts/maps/atlasCheck.ts
import { readFileSync } from 'node:fs';
import { MAPS, type AreaMap } from '../../src/areas/adventure/logic/config/content';
import { mapIssues } from '../../src/areas/adventure/logic/maps';

const draft = JSON.parse(readFileSync('docs/maps/atlas/maps_draft.json', 'utf8')) as Record<string, Pick<AreaMap, 'terrain' | 'exits' | 'spawns'>>;
const all: AreaMap[] = Object.values(MAPS).map((m) => {
  const d = draft[m.id];
  if (!d) return m;
  return { ...m, terrain: d.terrain, exits: d.exits, spawns: d.spawns } as AreaMap;
});
let bad = 0;
for (const m of all) {
  const before = mapIssues(MAPS[m.id]!).map((i) => i.text);
  for (const i of mapIssues(m, all)) {
    if (before.includes(i.text)) continue;
    bad += 1;
    console.log(`${m.id}: ${i.code} ${i.text}`);
  }
}
console.log(bad ? `${bad} new problems` : 'no new problems');
process.exit(bad ? 1 : 0);
