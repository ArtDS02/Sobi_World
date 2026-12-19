import {readFileSync,writeFileSync} from 'node:fs';
import {MAPS,type AreaMap} from '../../../../../../src/areas/adventure/logic/config/content';
import {mapIssues,walkableOf,reachableTiles,tileAt,tileCenter} from '../../../../../../src/areas/adventure/logic/maps';
import {canStand} from '../../../../../../src/systems/character';
import {settleWalker} from '../../../../../../src/areas/adventure/logic/simulate';
import {bindPack} from '../../../../../../src/areas/adventure/logic/map2d/bind';
import {parsePack} from '../../../../../../src/areas/adventure/logic/map2d/pack';
const file=(path:string)=>new URL('../'+path,import.meta.url);
const read=(p:string)=>JSON.parse(readFileSync(file(p),'utf8'));
const maps:AreaMap[]=read('candidate.json').maps;
const old:AreaMap[]=read('original.json').maps;
const drafts:AreaMap[]=read('world.json').maps;
const next=drafts.map(v=>MAPS[v.id]?v:maps.find(m=>m.id===v.id)!);
for(const id of process.argv.slice(2)){
 const m=maps.find(a=>a.id===id)!;
 const from=old.find(a=>a.id===id)!;
 const pack=parsePack(read(id+'/pack/scene.json'));
 if(!pack.ok)throw Error(id+' '+pack.reason);
 const bind=bindPack(pack.pack,m);
 if(!bind.ok)throw Error(bind.reason);
 const original=MAPS[id];
 const all=original?maps.filter(x=>MAPS[x.id]):next;
 const issues=mapIssues(m,all);
 const stats=[];
 const index=(p:{x:number,y:number})=>p.y*m.cols+p.x;
 try{
  MAPS[id]=m;
  for(const openedGates of [[],m.gates.map(g=>g.id)]){
   const gates=new Set(openedGates),walk=walkableOf(m,gates),reach=reachableTiles(m,m.spawn,gates);
   let n=0,moved=0,fail=0;
   for(const source of [from,drafts.find(x=>x.id===m.id)!]){
    if(!original && source!==from)continue;
    for(const cell of reachableTiles(source,source.spawn,gates)){
     const p=tileCenter(source,cell%m.cols,Math.floor(cell/m.cols));
     const run={mapId:id,phase:'walk',...p};
     const res=settleWalker({run,openedGates} as any).run!;
     n++;
     if(p.x!==res.x||p.y!==res.y)moved++;
     if(!canStand(res,walk)||!reach.has(index(tileAt(m,res))))fail++;
    }
   }
   stats.push({n,moved,fail,open:!!openedGates.length});
  }
 }finally{if(original)MAPS[id]=original;else delete MAPS[id]}
 const missing=m.groups.filter(g=>!pack.pack.monsters.some(t=>t.id===g.id));
 const result={issues,stats,missing};
 writeFileSync(file(id+'/walk.json'),JSON.stringify(result,null,1));
 console.log(id,issues.length,issues[0]?.text??'',stats.map(s=>s.n+'/'+s.fail),missing.length);
 if(issues.length||missing.length||stats.some(s=>s.fail))process.exitCode=1;
}