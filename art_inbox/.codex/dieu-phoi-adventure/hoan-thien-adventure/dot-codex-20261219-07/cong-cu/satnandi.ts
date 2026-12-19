import {readFileSync,writeFileSync} from 'node:fs';
import {MAPS} from '../../../../../../src/areas/adventure/logic/config/content';
import {reachableTiles,walkableOf,tileCenter,tileAt,mapIssues} from '../../../../../../src/areas/adventure/logic/maps';
import {canStand} from '../../../../../../src/systems/character';
import {settleWalker} from '../../../../../../src/areas/adventure/logic/simulate';
import {mapsFileSchema} from '../../../../../../content/schemas/adventure/maps';
const read=(x:string)=>JSON.parse(readFileSync(new URL('../map/'+process.argv[2]+'/U9-'+process.argv[3]+'/sat/'+x+'.json',import.meta.url),'utf8'));
const before=read('atlas-maps').maps,after=read('thu').maps,m=read('thu-m1'),old=MAPS[m.id],atlas=before.find(x=>x.id===m.id);
const issues=(all:any[])=>{
 const z=mapsFileSchema.safeParse({maps:all});
 const errors=z.success?[]:z.error.issues.map(i=>i.path.join('.')+' '+i.message);
 return [...errors,...all.flatMap(x=>mapIssues(x,all).map(i=>x.id+' '+i.code+' '+i.text))];
};
const base=issues(before),delta=issues(after).filter(s=>!base.includes(s));
const live=Object.values(MAPS).map(v=>v.id===m.id?{...v,terrain:m.terrain}:v);
const deltaLive=issues(live).filter(s=>!issues(Object.values(MAPS)).includes(s));
const results:any={delta,deltaLive,tests:[]};
const id=(p:any)=>p.y*m.cols+p.x;
// Temporary map lookup for the existing settleWalker. This process has no persistence or player data.
try{
 MAPS[m.id]=m;
 for(const openedGates of [[],m.gates.map(g=>g.id)]){
 const opened=new Set<string>(openedGates),reach=reachableTiles(m,m.spawn,opened),walk=walkableOf(m,opened);
 const paths=new Map([[id(m.spawn),[id(m.spawn)]]]);
 for(const [spot,path] of paths)for(const n of [spot-m.cols,spot+m.cols,spot-1,spot+1]){
 if(Math.abs(n%m.cols-spot%m.cols)>1||!reach.has(n)||paths.has(n)||!canStand(tileCenter(m,n%m.cols,Math.floor(n/m.cols)),walk))continue;
 paths.set(n,[...path,n]);
 }
 const route:any={};
 for(const key of ['exits','gates','chests','nodes','groups','spawns','npcs','springs','lore','props','portal']){
 for(const p of key==='portal'?[m.portal]:m[key]){
 let found:number[]|undefined;
 for(let y=p.y;y<p.y+(p.h??1);y++)for(let x=p.x;x<p.x+(p.w??1);x++){
 for(const j of (key==='exits'||key==='spawns'||key==='groups'?[0]:[1,-1,m.cols,-m.cols]))found??=paths.get(y*m.cols+x+j)}
 route[p.id??p.prop??key]=found??null;
 }}
 const oldSims=[];
 for(const src of [old,atlas]){
 const original=reachableTiles(src,src.spawn,opened);let moved=0,fail=0,spawn=0,max=0;
 for(const index of original){
 const from=tileCenter(src,index%src.cols,Math.floor(index/src.cols));
 const run={phase:'walk',mapId:m.id,...from};
 const res=settleWalker({run,openedGates} as any).run!;
 const dst=tileAt(m,res);const d=Math.hypot(res.x-from.x,res.y-from.y)/40;
 if(d>0){moved++;if(id(dst)===id(m.spawn))spawn++;max=Math.max(max,d)}
 if(!canStand(res,walk)||!reach.has(id(dst)))fail++;
 }
 oldSims.push({source:src===old?'game':'atlas',n:original.size,moved,fail,spawn,max})
 }
 const missing=Object.keys(route).filter(t=>!route[t]);results.tests.push({openedGates,route,missing,oldSims,reach:reach.size});console.log(openedGates,missing,oldSims);
 }
}finally{MAPS[m.id]=old}
console.log(delta.length,deltaLive.length,delta.slice(0,2));
writeFileSync(new URL('../map/'+process.argv[2]+'/U9-'+process.argv[3]+'/sat/di.json',import.meta.url),JSON.stringify(results,null,1));