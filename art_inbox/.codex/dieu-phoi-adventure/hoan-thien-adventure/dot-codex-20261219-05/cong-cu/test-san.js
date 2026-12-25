import * as Phaser from 'phaser';
import {BattleScene,manifestImages} from '/src/areas/adventure/scene/battle/BattleScene.ts';
import {createAssetRegistry} from '/src/core/assets/registry.ts';
const manifest=await fetch('/assets/manifest/assets.json').then(r=>r.json());
const image=manifestImages(createAssetRegistry(manifest));
let state=null;
const stage=new BattleScene({read:()=>state,image});
const next=()=>new Promise(r=>requestAnimationFrame(r));
const wait=async f=>{const start=performance.now();while(!f()){if(performance.now()-start>25000)throw Error('timeout '+f);await next()}};
const game=new Phaser.Game({type:Phaser.WEBGL,width:1280,height:720,backgroundColor:'#304053',banner:false,audio:{noAudio:true},scene:[stage]});
await wait(()=>stage.units);
const unit={id:'test',side:'enemy',mirrored:false,width:244,height:244,down:false,aimable:false,statuses:[],corruption:0,feet:{x:512,y:256}};
const motion={beats:[],reactions:[],marks:[],eventAt:[],total:0,speed:1};
const step={key:'audit',at:0,fx:{floaters:[],banner:null,shake:false,shakeAt:0},motion,enter:false,shown:0};
window.audit=async()=>{
 const f='enemy_forest_wolf';
 const who={...unit,art:f,feet:{x:992,y:509}};
 const pig={...unit,id:'pig',side:'ally',art:'pig_knight',feet:{x:275,y:509},mirrored:false};
 const wood={...unit,id:'tree',art:'enemy_old_treant',width:344,height:344,feet:{x:836,y:387}};
 stage.want('bg_battle_forest');
 await wait(()=>stage.textures.exists('bg_battle_forest'));
 stage.add.image(640,360,'bg_battle_forest').setDisplaySize(1280,720).setDepth(-1000);
 state={active:true,units:[pig,wood,who],step:{...step,key:'test1',at:performance.now()},reduce:false,effects:'off'};
 await wait(()=>stage.units.picture(who.id)?.texture.key.startsWith('adv_enemy_')&&stage.units.picture(wood.id)?.texture.key.startsWith('adv_enemy_')&&!stage.load.isLoading());
 const keys=new Set(),trace=[],freq=[];
 const beat={actor:'test',targets:['pig'],pose:'attack',delivery:'melee',element:null,skillId:null,circle:false,thinkAt:0,thinkMs:500,start:500,cast:500,release:1030,impact:1030,end:1580};
 for (const [n,pose] of ['attack','cast'].entries()){
   const b=pose==='attack'?beat:{...beat,pose,delivery:'projectile',release:1380,impact:1700,end:2060};
   const at=performance.now();
   state.step={...step,key:'test'+(2+n),at,motion:{...motion,total:2400,beats:[b],reactions:[{kind:'hit',unit:'pig',at:b.impact}]}};
   let last='',ticks=[];
   while(performance.now()<at+2710){
    await next();ticks.push(performance.now());
    const key=stage.units.picture(who.id)?.texture.key;
    if(last!==key){trace.push([key,Math.round(performance.now()-at)]);last=key;}
    keys.add(key);
   }
   freq.push((ticks.length-1)*1000/(ticks.at(-1)-ticks[0]));
 }
 const resident=[...stage.resident];
 for(const a of ['attack','cast'])for(let i=1;i<=4;i++)if(!keys.has('adv_'+f+'_'+a+'_'+i))throw Error(JSON.stringify(trace));
 if(resident.some(x=>!x.startsWith('adv_'+f+'_')&&!x.startsWith('adv_enemy_old_treant_')))throw Error('unexpected preload');
 return {trace,freq,resident};
};
window.finish=async()=>{const ids=[...stage.resident];state=null;await wait(()=>!stage.resident.size);return ids.every(id=>!stage.textures.exists(id))};