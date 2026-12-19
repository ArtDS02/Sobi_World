import * as Phaser from 'phaser';
import {BattleScene,manifestImages} from '/src/areas/adventure/scene/battle/BattleScene.ts';
import {createAssetRegistry} from '/src/core/assets/registry.ts';
const manifest=await fetch('/assets/manifest/assets.json').then(r=>r.json());
const image=manifestImages(createAssetRegistry(manifest));
let state=null;
const stage=new BattleScene({read:()=>state,image});
const next=()=>new Promise(r=>requestAnimationFrame(r));
const wait=async f=>{const start=performance.now();while(!f()){if(performance.now()-start>25000)throw Error('timeout '+f);await next()}};
const game=new Phaser.Game({type:Phaser.WEBGL,width:1030,height:2870,backgroundColor:'#304053',banner:false,audio:{noAudio:true},scene:[stage]});
await wait(()=>stage.units);
const unit={id:'test',side:'enemy',mirrored:false,width:244,height:244,down:false,aimable:false,statuses:[],corruption:0,feet:{x:512,y:256}};
const motion={beats:[],reactions:[],marks:[],eventAt:[],total:0,speed:1};
const step={key:'audit',at:0,fx:{floaters:[],banner:null,shake:false,shakeAt:0},motion,enter:false,shown:0};
const neutral={dx:0,dy:0,rot:0,sx:1,sy:1,bright:1,gray:0,opacity:1,glow:null,tint:null,posture:'idle',air:0};
let labels=[];
window.audit=async(art,profile)=>{
 const sceneTick=BattleScene.prototype.update.bind(stage);
 stage.sys.sceneUpdate=sceneTick;
 state=null;await next();await wait(()=>!stage.load.isLoading()&&!stage.resident.size);
 labels.forEach(o=>o.destroy());labels=[];
 const who={...unit,art};
 state={active:true,units:[who],step:{...step,key:art,at:performance.now()},reduce:false,effects:'off'};
 await wait(()=>stage.units.picture(who.id)?.texture.key.startsWith('adv_enemy_'));
 const ticks=[];for(let i=0;i<14;i++){await next();ticks.push(performance.now())}
 const fps=game.loop.actualFps;
 const real=stage.units.picture(who.id);
 if(!real.visible||!real.flipX||!profile.clips.idle.some(c=>c[0]===real.texture.key))throw Error('idle '+art);
 const realKey=real.texture.key;
 state.reduce=true;await wait(()=>real.texture.key===profile.clips.idle[0][0]);
 stage.sys.sceneUpdate=()=>{};
 const list=Object.entries(profile.clips).flatMap(([action,cells],j)=>cells.map(([id,x,y],i)=>({action,id,x,y,i,j})));
 for(const c of list)stage.want(c.id);
 await wait(()=>list.every(c=>stage.textures.exists(c.id)));
 const units=list.map(c=>({...who,id:c.id,feet:{x:137+252*c.i,y:251+260*c.j}}));
 stage.units.sync(units);
 const data={art,realKey,frames:[],points:0,maxError:0,fps,ms:ticks.slice(1).map((x,i)=>x-ticks[i])};
 for(const [idx,c] of list.entries()){
  const u=units[idx];
  const time=c.action==='idle'?c.i*400:c.action==='stun'?[0,241,481,1150][c.i]:[0,300,605,925][c.i];
  const want={action:c.action,timing:{t:time,marks:{end:1200}}};
  for(const pose of [{...neutral,rot:-11,sx:.89,sy:1.03,dx:7,dy:-4},neutral]){
   stage.units.apply(u,pose,performance.now(),null,want);
   const img=stage.units.picture(u.id),pt=stage.units.emission(u.id);
   if(!img.visible||img.texture.key!==c.id||!img.flipX||img.displayOriginY!==profile.foot[1]||img.displayOriginX!==profile.foot[0])throw Error(c.id+' '+img.texture.key);
   if(!!pt!==(c.x!==undefined))throw Error('point '+c.id);
   if(pt){
    const angle=pose.rot*Math.PI/180,dx=(profile.foot[0]-c.x)*244/img.width*pose.sx,dy=(c.y-profile.foot[1])*244/img.height*pose.sy;
    const err=Math.hypot(pt.x-u.feet.x-pose.dx-dx*Math.cos(angle)+dy*Math.sin(angle),pt.y-u.feet.y-pose.dy-dx*Math.sin(angle)-dy*Math.cos(angle));
    data.maxError=Math.max(data.maxError,err);if(err>.001)throw Error('xy '+err);
   }
   if(pose===neutral){
    if(pt){data.points++;labels.push(stage.add.circle(pt.x,pt.y,4,0xffffff,.65).setStrokeStyle(2,0x00f3f5).setDepth(9000))}
    data.frames.push({id:c.id,pt,feet:u.feet});
    if(!c.i)labels.push(stage.add.text(3,u.feet.y-250,c.action,{fontSize:'15px',color:'#ffffff'}).setDepth(9000));
   }
  }
 }
 await next();await next();
 if(!stage.units.picture(list.at(-1).id)?.visible) throw Error('lost grid');
 return data;
};
