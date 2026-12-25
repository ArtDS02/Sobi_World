import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {MAPS,type AreaMap} from '../../../../../../src/areas/adventure/logic/config/content';
import {mapIssues,walkableOf,reachableTiles,tileAt,tileCenter} from '../../../../../../src/areas/adventure/logic/maps';
import {canStand} from '../../../../../../src/systems/character';
import {settleWalker} from '../../../../../../src/areas/adventure/logic/simulate';
import {bindPack} from '../../../../../../src/areas/adventure/logic/map2d/bind';
import {parsePack} from '../../../../../../src/areas/adventure/logic/map2d/pack';
const file=(path:string)=>new URL('../'+path,import.meta.url);
const read=(p:string)=>JSON.parse(readFileSync(file(p),'utf8'));
const old:AreaMap[]=read('original.json').maps;
const drafts:AreaMap[]=read('world.json').maps;
const available=old.filter(x=>{try{return read(x.id+'/web/map.json').id===x.id}catch{return false}});
const next=available.map(x=>read(x.id+'/web/map.json') as AreaMap);
const live=new Set(Object.keys(MAPS)), entries=[];
const {maps:baseline}=read('original.json');
let total=0,moved=0;
for(const [n,m] of next.entries()){
 const source=available[n]!;
 const pack=parsePack(read(m.id+'/web/scene.json'));
 if(!pack.ok)throw Error(m.id+' '+pack.reason);
 const ok=bindPack(pack.pack,m);
 if(!ok.ok)throw Error(ok.reason);
 if(live.has(m.id)){
   const {terrain, ...before}=baseline.find((x:AreaMap)=>x.id===m.id);
   const {terrain:current,...after}=MAPS[m.id]!;
   assert.deepEqual(before, after);
   assert.deepEqual(m.terrain,current);
 }
 const others=live.has(m.id)?Object.values(MAPS):drafts.map(x=>!live.has(x.id)?next.find(v=>v.id===x.id)??x:x);
 assert.deepEqual(mapIssues(m,others),[],m.id);
 MAPS[m.id]=m;
 const count=Math.floor(4122/next.length)+(n<4122%next.length?1:0);
 const stats={id:m.id,n:0,moved:0,furthest:0};
 for(const open of [false,true]){
  const openedGates=open?m.gates.map(g=>g.id):[], gates=new Set(openedGates);
  const previous=walkableOf(source,gates),walk=walkableOf(m,gates),reach=reachableTiles(m,m.spawn,gates);
  const cells=[...reachableTiles(source,source.spawn,gates)];
  const valid=(p:{x:number;y:number})=>{const t=tileAt(m,p);return canStand(p,walk)&&reach.has(t.y*m.cols+t.x)};
  const eligible=cells.filter(cell=>!valid(tileCenter(source,cell%m.cols,Math.floor(cell/m.cols))));
  for(let j=Number(open);j<count;j+=2){
   const pool=j%4<2&&eligible.length?eligible:cells;
   const id=pool[(Math.floor(j/2)*193+n*17)%pool.length]!;
   const pos=tileCenter(source,id%source.cols,Math.floor(id/source.cols));
   const off={x:pos.x+(j*13%25)-12,y:pos.y+(j*17%25)-12};
   const p=canStand(off,previous)?off:pos;
   assert(canStand(p,previous));
   const run={mapId:m.id,phase:j%3?'walk':'battle',...p};
   const a=settleWalker({run,openedGates} as any);
   const result=a.run!;
   assert(valid(result),m.id);
   assert.equal(a,settleWalker(a));
   const dist=Math.hypot(p.x-result.x,p.y-result.y);
   if(valid(p))assert.equal(dist,0);
   if(dist>0){stats.moved++;moved++;stats.furthest=Math.max(stats.furthest,dist)}
   stats.n++;total++;
  }
 }
 entries.push(stats);
 if(!live.has(m.id))delete MAPS[m.id];
}
assert.equal(total,4122);
console.log(next.length,total,moved);
writeFileSync(file('save-'+next.length+'.json'),JSON.stringify({total,moved,entries},null,1));
