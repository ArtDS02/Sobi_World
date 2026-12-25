import {startBattle,act} from '/src/systems/combat/index.ts';
import {enemyInits} from '/src/areas/adventure/logic/encounter.ts';
import {allyInit} from '/src/areas/adventure/logic/fighters.ts';
import {MAPS,SKILLS,ENEMIES,COMBAT_CONTEXT as ctx} from '/src/areas/adventure/logic/config/content.ts';
const next=()=>new Promise(r=>requestAnimationFrame(r));
const sleep=t=>new Promise(r=>setTimeout(r,t));
async function until(f,ms=12000){
 const at=performance.now();while(!f()){if(performance.now()-at>ms)throw Error('timeout '+f+' '+JSON.stringify(window.last));await next()}
}
const base=structuredClone(window.fresh());
const scene=window.stage,game=scene.game;
const area=()=>window.temp.areas.sobi_adventure;
const run=()=>area().run;
const rank=['normal','elite','special','boss'];
const targets={};let serial=10000;
for(const map of Object.values(MAPS))for(const g of map.groups)for(const p of g.pool??[]){
 const id=p.enemies[0];if(!targets[id]||rank.indexOf(g.kind)>rank.indexOf(targets[id].kind))targets[id]={kind:g.kind,map:map.id,g:g.id};
}
let enemy,foe,ally,watch=false,hold='',samples=[],seen,fromAt,track,flashes,fx,reading;
function turn(id,move){
 const state=structuredClone(run().battle);
 state.order=[id,...state.order.filter(k=>k!==id)];
 const r=act(state,move,ctx);
 if(!r.ok)throw Error(JSON.stringify([move,r.error]));
 run().battle=r.state;run().log=r.events;window.refresh();
 return r.events;
}
function resume(){if(window.asleep){game.resume();window.asleep=false}}
function snapshot(){
 const u=scene.deps.read()?.units.find(x=>x.side==='enemy');
 if(!u)return;
 const im=scene.units.picture(u.id);
 if(!im)return;
 const source=scene.units.emission(u.id);
 return {id:u.id,key:im.texture.key,art:u.art,box:[u.width,u.height],feet:u.feet,flip:im.flipX,visible:im.visible,xy:[im.x,im.y],scale:[im.scaleX,im.scaleY],origin:[im.displayOriginX,im.displayOriginY],size:[im.width,im.height],rot:im.rotation,source};
}
const fire=scene.fx.play.bind(scene.fx);
scene.fx.play=(c,anchors)=>{
 if(watch&&fx)fx.push([c.at,c.kind,c.cue?.act?.do,anchors.get(foe)?.emission??null]);
 return fire(c,anchors)
};
game.events.on('postrender',()=>{
 if(!watch)return;
 const x=snapshot();if(!x)return;
 const t=performance.now();window.last=x;
 if(!x.visible||!x.key.startsWith('adv_enemy_'))flashes.push([t,x.key,x.visible]);
 if(seen!==x.key){seen=x.key;track.push([Math.round(t-fromAt),x.key])}
 if(reading)samples.push(t);
 if(hold&&x.visible&&((hold==='cast'&&(/_attack_3$/.test(x.key)||(/_(cast|ultimate)_2$/.test(x.key)&&t-fromAt>550)))||(hold==='hurt'&&/_hurt_3$/.test(x.key))||(hold==='idle'&&/_idle_/.test(x.key)))){
   window.frozen=x;hold='';window.asleep=true;game.pause();
 }
});
window.begin=async(id,phase=1,old=false)=>{
 resume();watch=false;window.oldFrames=old;
 window.temp=structuredClone(base);window.refresh();await until(()=>!scene.load.isLoading()&&!scene.resident.size);
 const t=targets[id]??{map:'map_'+(id.split('_').at(-1))+'_edge',kind:'normal'};
 const map=MAPS[t.map]??Object.values(MAPS).find(x=>x.id.includes(id.split('_').at(-1)))??MAPS.map_forest_edge;
 const r=run();r.mapId=map.id;r.zoneId=map.zoneId;r.fighting=t.g?map.id+'/'+t.g:null;r.phase='battle';r.log=[];
 const hero=allyInit(r.team[0],r.blessings),[init]=enemyInits([id]);
 hero.stats={...hero.stats,hp:9999,acc:1000,atk:50};hero.hp=9999;
 init.stats={...init.stats,hp:9999,mp:9999,acc:1000,eva:0};
 enemy=ENEMIES[id];foe=init.id;ally=hero.id;
 r.battle=startBattle(++serial,[hero,init],ctx).state;
 const unit=r.battle.combatants.find(x=>x.id===foe);if(phase>1)unit.phase=phase-1;
 const start=performance.now();
 window.refresh();await next();
 await until(()=>snapshot()?.id===foe&&(old||snapshot()?.key.startsWith('adv_'+enemy.art+'_')));
 const first=performance.now()-start;await until(()=>!scene.load.isLoading());await next();await next();
 window.last=snapshot();
 window.projection=[];samples=[];flashes=[];track=[];fx=[];seen=null;fromAt=performance.now();watch=!old;reading=false;
 return {id,phase,t,first,ready:performance.now()-start,unit:window.last,skills:enemy.skills,stage:[innerWidth,innerHeight],effects:scene.deps.read().effects};
};
window.shoot=async(type,skill=0)=>{
 resume();window.frozen=null;hold=type;reading=type==='cast';if(reading)samples=[];
 if(type==='cast'){
    const sid=enemy.skills.find(k=>SKILLS[k].category==='magical')??enemy.skills.find(k=>SKILLS[k].category==='support')??enemy.skills[skill];
    const target=SKILLS[sid].category==='support'?foe:ally;
    turn(foe,{kind:'skill',skillId:sid,target});
 }
 if(type==='hurt')turn(ally,{kind:'attack',target:foe});
 const motion=scene.deps.read().step.motion;
 await until(()=>window.frozen,7800);
 reading=false;return {glyphs:scene.children.list.filter(o=>o.texture?.key?.startsWith('adv_spell_')&&o.visible&&o.alpha>.1).map(o=>o.texture.key),frame:window.frozen,beat:motion.beats[0],reactions:motion.reactions,fx:[...fx]};
}
window.finish=async()=>{
 resume();watch=false;
 const dx=samples.slice(1).map((t,i)=>t-samples[i]).filter(dt=>dt>=0);
 return {projection:window.projection.length,error:Math.max(0,...window.projection),fps:dx.length?1000*dx.length/dx.reduce((a,b)=>a+b,0):0,n:samples.length,dt:dx,track,flashes,fx};
}
window.play=async(ms=650)=>{resume();reading=false;await sleep(ms);reading=false};
window.free=()=>{hold='';resume()};
window.diag=()=>({track,flashes,fx,step:scene.deps.read()?.step.motion});
window.ready6=true;