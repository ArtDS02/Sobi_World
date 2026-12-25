import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { selectTrial } from '../../../../../../src/areas/adventure/logic/config/reviewScope';
import scope from '../../../../../../src/areas/adventure/logic/config/reviewScope.json';
const home=process.argv[2]!,base=join(home,'../dot-codex-20261220-09');
const json=(p:string)=>JSON.parse(readFileSync(p,'utf8'));
const preview=process.argv[3]==='dev';
if(preview)selectTrial('map_darklamp_clock');
const now=1797740000000;
const baseline=(key:string)=>JSON.parse(execFileSync('git',['show','a1cfe15a:content/adventure/'+key+'.json'],{encoding:'utf8',maxBuffer:4*1024*1024}));
async function main(){
 const {mapsFileSchema}=await import('../../../../../../content/schemas/adventure/maps');
 const review=mapsFileSchema.parse(json("content/adventure/maps.json")).maps;
 const original=mapsFileSchema.parse(baseline('maps')).maps;
 const {MAP_LIST,ZONE_LIST,ENEMY_LIST,ADVENTURE_CONTENT,contentProblems}=await import('../../../../../../src/areas/adventure/logic/config/content');
 const {mapGraphProblems}=await import('../../../../../../src/areas/adventure/logic/mapGraph');
 const {mapIssues,groupPosition,reachableTiles,thingsOf,tileCenter}=await import('../../../../../../src/areas/adventure/logic/maps');
 const {adventureOf,withAdventure}=await import('../../../../../../src/areas/adventure/logic/save/lens');
 const {engage}=await import('../../../../../../src/areas/adventure/logic/actions/explore');
 const {trialWorld}=await import('../../../../../../src/app/devAdventureTrial');
 const {parseWorldSave}=await import('../../../../../../src/app/saveCodec');
 const {mulberry32}=await import('../../../../../../src/core/rng');
 const {bindPack,mapObjects}=await import('../../../../../../src/areas/adventure/logic/map2d/bind');
 const {parsePack,packFiles}=await import('../../../../../../src/areas/adventure/logic/map2d/pack');
 const {settleWalker}=await import('../../../../../../src/areas/adventure/logic/simulate');
 console.log('maps/zones/enemies',MAP_LIST.length,ZONE_LIST.length,ENEMY_LIST.length);
 assert.equal(MAP_LIST.length,preview?41:18);
 assert.deepEqual(contentProblems(),[]);assert.deepEqual(mapGraphProblems(),[]);
 if(!preview){
  const {battleFxFileSchema}=await import('../../../../../../content/schemas/adventure/battleFx');
  assert.deepEqual(JSON.parse(JSON.stringify(ADVENTURE_CONTENT.battleFx)),battleFxFileSchema.parse(baseline('battle_fx')));
  for(const key of ['maps','enemies','zones','engagement'] as const){
   const mod=await import('../../../../../../content/schemas/adventure/'+key+'.ts');
   const old=mod[key+'FileSchema'].parse(baseline(key));
   assert.deepEqual(JSON.parse(JSON.stringify(ADVENTURE_CONTENT[key])),old,key+' shipping');
  }
 }
 const results=[];
 let n=0;
 for(const [i,map] of MAP_LIST.entries()){
  const id=map.id;
  const world=trialWorld(id,now),a=adventureOf(world);
  const parse=parseWorldSave(JSON.stringify(world));assert(parse.ok&&!parse.repairedAreas,id+' parse');
  assert.equal(adventureOf(parse.save).run?.mapId,id);
  assert.deepEqual(mapIssues(map,MAP_LIST),[],id);
  const folder=join(base,id,'web');
  const result=parsePack(json(join(folder,preview&&Object.hasOwn(scope.connections,id)?'scene-review.json':'scene.json')));
  if(!result.ok)throw Error(id+' '+result.reason);
  const binding=bindPack(result.pack,map);
  if(!binding.ok)throw Error(id+' '+binding.reason);
  assert.equal(binding.objects.size,mapObjects(map).length);
  const open=reachableTiles(map,map.spawn,new Set(map.gates.map(g=>g.id)));
  const reach=reachableTiles(map,map.spawn);
  const groups=map.groups.filter(g=>reach.has(g.y*map.cols+g.x)&&g.kind!=='mimic');
  const seen=map.groups.filter(g=>open.has(g.y*map.cols+g.x));
  assert.equal(seen.length,map.groups.length,id+' group');
  let battle='';
  for(const g of groups){
   const r=engage(world,{groupId:g.id,...groupPosition(map,g),quick:false},{now:now+5000,rng:mulberry32(13)});
   if(r.ok&&adventureOf(r.state).run?.phase==='battle'){battle=g.id;break}
  }
  assert(battle,id+' battle');
  let saves=0,moved=0;
  if(i<18){
   for(const unlocked of [false,true]){
    const old=original.find(m=>m.id===id)!;
    const current=unlocked?open:reach;
    const cells=[...reachableTiles(old,old.spawn,new Set(unlocked?old.gates.map(g=>g.id):[]))];
    const test=review.find(m=>m.id===id)!;
    const trial=reachableTiles(test,test.spawn,new Set(unlocked?test.gates.map(g=>g.id):[]));
    const changed=cells.filter(t=>!trial.has(t));
    const candidates=cells.filter(t=>trial.has(t));
    const total=unlocked?114:115;
    assert(changed.length<=total);
    const samples=changed.concat(Array.from({length:total-changed.length},(_,j)=>candidates[Math.floor(j*candidates.length/(total-changed.length))]!));
    assert.equal(new Set(samples).size,total);
    for(const tile of samples){
     const p=tileCenter(map,tile%map.cols,Math.floor(tile/map.cols));
     const state=withAdventure(world,{...a,openedGates:unlocked?map.gates.map(g=>g.id):[],run:{...a.run!,...p}});
     const check=parseWorldSave(JSON.stringify(state));
     assert(check.ok&&!check.repairedAreas,id);
     const load=settleWalker(adventureOf(check.save));
     const next=load.run!;
     if(next.x!==p.x||next.y!==p.y){assert(preview&&!current.has(tile));moved++}
     assert.equal(settleWalker(load),load);
     assert(current.has(Math.floor(next.y/map.tile)*map.cols+Math.floor(next.x/map.tile)));
     saves++;n++;
    }
   }
  }
  results.push({id,saves,moved,battle,objects:binding.objects.size,groups:seen.length,things:thingsOf(map).length,reach:reach.size,open:open.size,pictures:packFiles(result.pack,folder).length});
 }
 assert.equal(n,4122);
 console.log(results.length,n);
 writeFileSync(join(home,preview?'cross.json':'base.json'),JSON.stringify(results,null,1));
}
main().catch(e=>{console.error(e.stack.slice(0,1150));process.exitCode=1});
