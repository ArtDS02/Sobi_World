import {readFileSync,writeFileSync} from 'node:fs';
import {clampCentre,rampAlpha,maxJump} from '../../../../../../src/areas/adventure/logic/map2d/edge';
import {fadeStep,revealStep,LEADER_TALL} from '../../../../../../src/areas/adventure/logic/map2d/layers';
import {keptFeet} from '../../../../../../src/areas/adventure/logic/walkMotion';
import {groupPosition,reachableTiles,tileCenter} from '../../../../../../src/areas/adventure/logic/maps';
import type {AreaMap} from '../../../../../../src/areas/adventure/logic/config/content';
import {parsePack} from '../../../../../../src/areas/adventure/logic/map2d/pack';
import {bindPack} from '../../../../../../src/areas/adventure/logic/map2d/bind';
import assert from 'node:assert/strict';
const file=(p:string)=>new URL('../'+p,import.meta.url);
const read=(p:string)=>JSON.parse(readFileSync(file(p),'utf8'));
const rows=[];
for(const {id} of read('world.json').maps){
 const m:AreaMap=read(id+'/web/map.json');
 const result=parsePack(read(id+'/web/scene.json'));
 if(!result.ok)throw Error(result.reason);
 const p=result.pack;
 const bound=bindPack(p,m);
 if(!bound.ok)throw Error(bound.reason);
 const feet=m.groups.map(g=>{
  const pos=groupPosition(m,g);
  const q=p.pieces.find(t=>t.monster===g.id)!;
  return Math.hypot(q.x-pos.x,q.y-pos.y)/m.tile;
 });
 const reach=[...reachableTiles(m,m.spawn,new Set(m.gates.map(g=>g.id)))];
 let gap=0,top=0,side=0;
 for(const i of reach){
  const {x,y}=tileCenter(m,i%m.cols,Math.floor(i/m.cols));
  const cx=clampCentre(x,1600,p.width),cy=clampCentre(y,900,p.height);
  gap=Math.max(gap,800-cx,450-cy,cx+800-p.width,cy+450-p.height);
  const height=Math.round(LEADER_TALL/.97);top=Math.max(top,height-keptFeet(y+6,height,0));
  side=Math.max(side,14-x,x+14-p.width);
 }
 const overhang=Math.max(0,3200-p.width);
 const ramp=Array.from({length:65},(_,x)=>rampAlpha(x)*255);
 const fades=[1],reveals=[0];
 for(let i=0;i<32;i++){
   fades.push(fadeStep(fades.at(-1)!,i<16,40));
   reveals.push(revealStep(reveals.at(-1)!,i<16,40));
   assert(i<16?fades[i+1]!<=fades[i]!:fades[i+1]!>=fades[i]!);
   assert(i<16?reveals[i+1]!>=reveals[i]!:reveals[i+1]!<=reveals[i]!);
 }
 const distance=Math.max(0,...feet);
 assert(distance<=.5 && p.monsters.length===m.groups.length,id);
 const path=[...reachableTiles(m,m.spawn,new Set())].map(i=>tileCenter(m,i%m.cols,Math.floor(i/m.cols)));
 const views=read(id+'/web/points.json').map((pt:any,index:number)=>{
  if(!pt.whole&&pt.name!=='Xuất phát'&&pt.name!=='Cầu chính')return null;
  const dist=(a:any)=>Math.hypot(a.x-pt.x,a.y-pt.y);
  const near=path.reduce((a,b)=>dist(a)<=dist(b)?a:b);
  const zoom=pt.whole?Math.min(1600/p.width,900/p.height):1;
  return {index,zoom,x:pt.whole?p.width/2:clampCentre(near.x,1600,p.width),y:pt.whole?p.height/2:clampCentre(near.y,900,p.height)};
 }).filter(Boolean);
 rows.push({id,views,distance,gap,top,side,reach:reach.length,overhang,jump:maxJump(ramp),fades,reveals});
}
console.log(rows.length,rows.filter(v=>v.gap||v.side||v.top).map(v=>[v.id,v.gap,v.top,v.side]));
writeFileSync(file('geometry.json'),JSON.stringify(rows,null,1));
