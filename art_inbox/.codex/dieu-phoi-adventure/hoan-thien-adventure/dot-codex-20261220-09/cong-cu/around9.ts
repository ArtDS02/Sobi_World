import {readFileSync} from 'node:fs';
import {AB,ENEMIES,MAP_LIST,type AreaMap} from '../../../../../../src/areas/adventure/logic/config/content';
const load=(file:string)=>JSON.parse(readFileSync(new URL('../'+file,import.meta.url),'utf8')).maps;
const orig=load('original.json'),cand=load('candidate.json');
import { blockedTiles, groupDistance, groupPosition, mapProblems, reachableTiles, thingsOf, tileCenter, walkableOf, WALK_TILES } from '../../../../../../src/areas/adventure/logic/maps';
import { groupReach, inTouch } from '../../../../../../src/areas/adventure/logic/touch';

/** The things and other groups of an area that cannot be walked up to while going round the zone `inside` of group `g`. */
function cutOff(map: AreaMap, g: { id: string }, inside: (p: { x: number; y: number }) => boolean): string[] {
  const blocked = blockedTiles(map, new Set(map.gates.map((x) => x.id)));
  const seen = new Set([map.spawn.y * map.cols + map.spawn.x]);
  for (const i of seen)
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as const) {
      const x = (i % map.cols) + dx;
      const y = Math.floor(i / map.cols) + dy;
      if (x >= 0 && y >= 0 && x < map.cols && y < map.rows && !blocked[y * map.cols + x] && !inside(tileCenter(map, x, y))) seen.add(y * map.cols + x);
    }
  const beside = (t: { x: number; y: number; w: number; h: number }) =>
    [...seen].some((i) => {
      const dx = Math.max(t.x - (i % map.cols), 0, (i % map.cols) - (t.x + t.w - 1));
      const dy = Math.max(t.y - Math.floor(i / map.cols), 0, Math.floor(i / map.cols) - (t.y + t.h - 1));
      return dx + dy <= 1;
    });
  return [...thingsOf(map).filter((t) => !beside(t)).map((t) => t.id), ...map.groups.filter((o) => o.id !== g.id && !seen.has(o.y * map.cols + o.x)).map((o) => o.id)];
}


for(const a of MAP_LIST){
 const m=cand.find((x:any)=>x.id===a.id);
 const old=orig.find((x:any)=>x.id===a.id);
 const test=(map:AreaMap)=>{
 const err=[];
 for(const g of map.groups){
  const art=ENEMIES[g.pool[0]!.enemies[0]!]!.art;
  if(groupReach(map,g,art).x<=AB.explore.touch)continue;
  const at=groupPosition(map,g);
  const free=cutOff(map,g,(p)=>inTouch(map,g,art,p,false));
  const plain=cutOff(map,g,p=>Math.hypot(p.x-at.x,p.y-at.y)<AB.explore.touch);
  const lost=free.filter(id=>!plain.includes(id));
  if(lost.length)err.push([g.id,g.x,g.y,lost]);
 }
 return err;
 };
 const err=test(m);
 if(err.length){
  console.log(m.id,err);
  const edits=[];
  old.terrain.forEach((r:string,y:number)=>[...r].forEach((t,x)=>{
    if(WALK_TILES.has(t)===WALK_TILES.has(m.terrain[y][x]))return;
    const modified=structuredClone(m);
    const row=m.terrain[y];modified.terrain[y]=row.slice(0,x)+t+row.slice(x+1);
    if(!test(modified).length)edits.push([x,y]);
  }));
  console.log('restore',edits)
 }
}
