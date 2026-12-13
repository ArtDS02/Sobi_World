// Runs the game's own map checks (mapIssues) on the draft world atlas in memory: content/adventure/maps.json, then the old maps
// reshaped by docs/maps/atlas/maps_draft.json (terrain, exits, spawns), then the new maps of docs/maps/atlas/maps_new.json. The
// merged set must pass `mapsFileSchema`; a new map must have no issue at all, an old map no issue it did not already have.
// Run: npx tsx scripts/maps/atlasCheck.ts   (exit code 1 when anything fails)
import { existsSync, readFileSync } from 'node:fs';
import { mapsFileSchema } from '../../content/schemas/adventure/maps';
import { MAPS, type AreaMap } from '../../src/areas/adventure/logic/config/content';
import { mapIssues } from '../../src/areas/adventure/logic/maps';

type Draft = Pick<AreaMap, 'terrain' | 'exits' | 'spawns'> & Partial<Pick<AreaMap, 'gates'>>;
const draft = JSON.parse(readFileSync('docs/maps/atlas/maps_draft.json', 'utf8')) as Record<string, Draft>;
const newFile = 'docs/maps/atlas/maps_new.json';
const added = (existsSync(newFile) ? (JSON.parse(readFileSync(newFile, 'utf8')) as { maps: AreaMap[] }).maps : []) as AreaMap[];
const newIds = new Set(added.map((m) => m.id));
const old: AreaMap[] = Object.values(MAPS).map((m) => {
  const d = draft[m.id];
  return d ? ({ ...m, terrain: d.terrain, exits: d.exits, spawns: d.spawns, gates: d.gates ?? m.gates } as AreaMap) : m;
});
const all: AreaMap[] = [...old, ...added];
let bad = 0;
// Schema issues the old draft already had (before any new map) are not new ones.
const schemaTexts = (maps: AreaMap[]) => {
  const r = mapsFileSchema.safeParse({ maps });
  return r.success ? [] : r.error.issues.map((i) => `${i.path.join('.')} ${i.message}`);
};
const knownSchema = new Set(schemaTexts(old));
for (const t of schemaTexts(all)) {
  if (knownSchema.has(t)) continue;
  bad += 1;
  console.log(`schema: ${t}`);
}
for (const m of all) {
  const before = MAPS[m.id] ? mapIssues(MAPS[m.id]!).map((i) => i.text) : [];
  for (const i of mapIssues(m, all)) {
    if (!newIds.has(m.id) && before.includes(i.text)) continue;
    bad += 1;
    console.log(`${m.id}: ${i.code} ${i.text}`);
  }
}
console.log(bad ? `${bad} new problems` : 'no new problems');
process.exit(bad ? 1 : 0);
