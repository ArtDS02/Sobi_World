// Run with node --import tsx <path>/rosters.mts. Uses disposable data only.
import { writeFileSync } from 'node:fs';
import { selectTrial } from '../../../../../../src/areas/adventure/logic/config/reviewScope.ts';
import { hashSeed } from '../../../../../../src/core/rng.ts';
selectTrial('map_forest_edge');
const { identityOf, ADVENTURE_CONTENT, MAPS } = await import('../../../../../../src/areas/adventure/logic/config/content.ts');
const { GEAR }=await import('../../../../../../src/areas/adventure/logic/battleSim.ts');
const { allyInit, memberOf, newFighter }=await import('../../../../../../src/areas/adventure/logic/fighters.ts');
const { withSynergies }=await import('../../../../../../src/areas/adventure/logic/bonds.ts');
const { groupEnemies,groupKey }=await import('../../../../../../src/areas/adventure/logic/actions/trip.ts');
const { enemyInits }=await import('../../../../../../src/areas/adventure/logic/encounter.ts');
const { autoBattle }=await import('../../../../../../src/areas/adventure/logic/variants.ts');
const { withClass }=await import('../../../../../../src/areas/adventure/logic/foes.ts');

import { readFileSync,existsSync } from 'node:fs';
const map=MAPS.map_ruins_sanctum,g=map.groups.find(x=>x.kind==='boss');
const base=['knight','sunflower','hedgehog'];
const roster=JSON.parse(readFileSync('content/farm/species.json','utf8')).species;
function make(name){
 const speciesId=('pig_'+name).toUpperCase();
 const entry={key:'sobi_farm:'+name,name,id:name,kind:'pig',areaId:'sobi_farm',speciesId,family:roster.find(x=>x.id===speciesId).family,artId:'pig_'+name,rarity:'COMMON',hearts:0};
 return memberOf(entry.key,{...newFighter(0),level:17,loadout:GEAR.uncommon},entry,identityOf(entry));
}
const options=[base];
for(const id in ADVENTURE_CONTENT.lineages.species){
 const n=id.slice(4).toLowerCase();
 if(base.includes(n)||!existsSync('content/anim/rigs/pig_'+n+'.json'))continue;
 const i=({support:1,tanker:2,mage:0,striker:0})[make(n).classId];
 options.push(base.map((v,j)=>j===i?n:v));
}
const results=[];
for(const names of options){
 const team=withSynergies(names.map(make));
 let win=0,check=0,rounds=0;
 for(let i=0;i<240;i++){
  const seed=hashSeed('balance15',i)>>>1;
  const foes=withClass(enemyInits(groupEnemies(seed,map.id,g)),g);
  const {state}=autoBattle(hashSeed('battle',seed,groupKey(map.id,g.id),1),[...team.map(m=>allyInit(m)),...foes]);
  rounds+=state.round;
  if(state.outcome==='win'){if(i<80)win++;else check++}
 }
 results.push({names,win,check,rounds:rounds/240});
}
console.table(results);
writeFileSync(new URL('../rosters.json',import.meta.url),JSON.stringify(results,null,2));
