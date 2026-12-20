import { readFileSync,writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { mapsFileSchema } from '../../../../../../content/schemas/adventure/maps';
import { blockedTiles, reachableTiles, mapIssues, thingsOf } from '../../../../../../src/areas/adventure/logic/maps';
const maps=mapsFileSchema.parse(JSON.parse(readFileSync(process.argv[3]??'content/adventure/maps.json','utf8'))).maps;
const masks=Object.fromEntries(maps.map(m=>{
 const problems=mapIssues(m,maps);
 if(problems.length)console.log(m.id,problems.slice(0,2));
 const gates=m.gates.map(g=>g.id);
 const layers=Array.from({length:2**gates.length},(_,i)=>{
 const open=new Set(gates.filter((_,n)=>i&(1<<n)));
 return {blocked:blockedTiles(m,open),reach:[...reachableTiles(m,m.spawn,open)]};
 });
 return [m.id,{layers,things:thingsOf(m)}];
}));
writeFileSync(join(process.argv[2],process.argv[3]?'after.json':'before.json'),JSON.stringify(masks));
