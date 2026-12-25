import { readFileSync,writeFileSync,copyFileSync,existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { contentJson } from '../../../../../../scripts/content/format';
import { planPublish,blockingChecks } from '../../../../../../tools/admin/mapPublish';
import { mapsFileSchema } from '../../../../../../content/schemas/adventure/maps';
import { zonesFileSchema } from '../../../../../../content/schemas/adventure/zones';
import { enemiesFileSchema } from '../../../../../../content/schemas/adventure/enemies';
import { mapIssues } from '../../../../../../src/areas/adventure/logic/maps';
import { deepStrictEqual } from 'node:assert';
const dir=fileURLToPath(new URL('../',import.meta.url));
const phase='cells';
const json=(p:string)=>JSON.parse(readFileSync(p,'utf8'));
const files={'content/adventure/maps.json':json(join(dir,'draft/maps.json')),'content/adventure/zones.json':json('content/adventure/zones.json'),'content/adventure/enemies.json':json('content/adventure/enemies.json'),'content/i18n/en.json':json('content/i18n/en.json')};
const f='content/adventure/maps.json',z='content/adventure/zones.json';
const maps=mapsFileSchema.parse(files[f]).maps;
const zones=zonesFileSchema.parse(files[z]).zones;
enemiesFileSchema.parse(files['content/adventure/enemies.json']);
const base=mapsFileSchema.parse(JSON.parse(readFileSync(f,'utf8'))).maps;
const drafts=Object.fromEntries(maps.map(map=>[map.id,{map,road:zones.find(z=>z.id===map.zoneId)!.maps.includes(map.id)?'main':'branch'}]));
const byZone=zones.map(t=>({...t,maps:t.maps.filter(k=>base.some(m=>m.id===k)),branches:t.branches?.filter(k=>base.some(m=>m.id===k))}));
const en=files['content/i18n/en.json']['adventure/maps.json'];
const plan=planPublish({drafts,published:base,zones:byZone,meta:{}},maps.map(m=>m.id),en);
const bad=blockingChecks(plan,en);
const issues=maps.flatMap(m=>mapIssues(m,maps).map(q=>[m.id,q.text]));
if(bad.length||issues.length||plan.moved.length){console.log(bad.length,issues.length,bad.slice(0,7),issues.slice(0,8),plan.moved);process.exit(1)}
deepStrictEqual(plan.maps,maps);
for(const [i,row] of zones.entries()){
 deepStrictEqual(plan.zones[i]!.maps,row.maps);deepStrictEqual(plan.zones[i]!.branches??[],row.branches??[]);
}
console.log('Builder',phase,maps.length,plan.checks.length);
