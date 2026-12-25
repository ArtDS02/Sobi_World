import {chromium,_electron} from 'playwright';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const dir=fileURLToPath(new URL('../',import.meta.url));
const ids=JSON.parse(readFileSync(dir+'../dot-codex-20261220-11/cross.json')).map(x=>x.id).filter(id=>!process.argv[4]||process.argv.slice(4).includes(id));
const run='electron',gpu=process.env.ANIM_GPU||'high';
const out={run,gpu,rows:[]};
const log=()=>writeFileSync(dir+'cadence.json',JSON.stringify(out,null,2));
const started=Date.now();
execFileSync(process.execPath,['-e','let s=0;for(let i=0;i<5e8;i++)s+=i%7;']);
out.loop=(Date.now()-started)/1000;
out.power=execFileSync('powershell',['-NoProfile','-Command','Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.SystemInformation]::PowerStatus.PowerLineStatus']).toString().trim();
console.log(out.loop,out.power);log();
if(out.loop>3||out.power!=='Online')process.exit(2);
const args=['--enable-gpu','--ignore-gpu-blocklist','--force-device-scale-factor=1','--use-angle=d3d11','--disable-background-timer-throttling','--disable-gpu-vsync','--disable-frame-rate-limit',gpu==='high'?'--force_high_performance_gpu':'--force_low_power_gpu'];
const userData=join(tmpdir(),'sobi-adventure-runtime-23');mkdirSync(userData,{recursive:true});
const electron=run==='electron';
const app=electron?await _electron.launch({args:['--user-data-dir='+userData,...args,dir+'tool/trial-electron.cjs']}):await chromium.launch({channel:'msedge',headless:true,args});
try{
 const page=electron?await app.firstWindow():await app.newPage({viewport:{width:1600,height:900}});
 if(!electron)await page.goto('http://127.0.0.1:5193/index.html?dev&m2d&adventureReview='+ids[0],{waitUntil:'domcontentloaded'});
 page.on('pageerror',e=>console.log(e.message.slice(0,100)));
 await page.waitForFunction(()=>window.map2dGame?.state()?.active,null,{timeout:55000});
 out.adapter=await page.evaluate(()=>{const gl=document.createElement('canvas').getContext('webgl');return gl?.getParameter(gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL)});
 console.log(out.adapter);if(!out.adapter?.includes(process.env.ANIM_EXPECT_GPU||"RTX 3050"))throw Error("verify adapter");
 const result=await page.evaluate(async()=>{
   const scene=window.qa.scene(),loop=scene.game.loop;
   const results=[];
   const test=async(name,ms)=>{
     const t=performance.now();
     let start=0,n=0,frames=[],nRaf=0;
     let done=false;
     const raf=()=>{if(!done){nRaf++;requestAnimationFrame(raf)}};
     if(name!=='normal')requestAnimationFrame(raf);
     const tick=()=>{const now=performance.now();if(n++)frames.push(now-start);start=now};
     scene.game.events.on('postrender',tick);
     await new Promise(resolve=>setTimeout(resolve,ms));
     done=true;
     scene.game.events.off('postrender',tick);
     const elapsed=performance.now()-t;
     frames.sort((a,b)=>a-b);
     results.push({name,elapsed,raf:Math.round(nRaf*1000/elapsed),fps:Math.round(n*1000/elapsed),
       p50:frames[Math.floor(n*.5)],p95:frames[Math.floor(n*.95)],p99:frames[Math.floor(n*.99)],max:frames.at(-1)});
   };
   await test('normal',5000);
   await test('timer and raf',5000);
   for(const [timer,requested,cap] of [[false,165,165],[false,120,120],[true,251,0],[true,200,0],[true,165,0]]){
     loop.sleep();
     loop.forceSetTimeOut=timer;
     loop.hasFpsLimit=!!cap;
     loop._limitRate=cap?1000/cap:0;
     loop._target=1000/requested;
     loop.smoothStep=timer;
     loop.wake();
     await new Promise(r=>setTimeout(r,800));
     await test((timer?'timer':'raf')+requested,8000);
   }
   return {visibility:document.visibilityState,results};
 });
 out.rows=result;log();console.log(JSON.stringify(result));
}finally{await app.close()}
