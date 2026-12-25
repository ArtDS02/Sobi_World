import {chromium,_electron} from 'playwright';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const dir=fileURLToPath(new URL('../',import.meta.url));
const resultsDir=dir;
const ids=['map_ruins_crypt'];
const run=process.argv[2],gpu=process.env.ANIM_GPU||'high';
const lean=process.argv[5]==='lean';
const out={run,gpu,rows:[],lean};
const log=()=>writeFileSync(resultsDir+(lean?'lean-':'hold-')+run+'-'+process.argv[3]+'.json',JSON.stringify(out));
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
 await page.evaluate(id=>window.qa.jump(id),ids[0]);
 await page.waitForFunction(id=>{const s=window.map2dGame?.state();return s?.mapId===id&&s.active&&s.warmLeft===0},ids[0],{timeout:30000});
 const tracing=true;
 const cdp=tracing?await page.context().newCDPSession(page):null;
 const gc=[],markers=[],renders=[];
 if(cdp){
   cdp.on('Tracing.dataCollected',({value})=>{
     for(const e of value){
       if(e.name==='render17')renders.push(e.ts);
       if(e.name.startsWith('map14:'))markers.push({id:e.name.slice(6),ts:e.ts,pid:e.pid,tid:e.tid});
       if(e.ph==='X'&&(/GC|MemoryPressure|MemoryReducer|LowMemory/.test(e.name)||e.dur>=5000)&&e.dur>=500)gc.push({name:e.name,pid:e.pid,tid:e.tid,ts:e.ts,dur:e.dur,reason:e.args?.reason||e.args?.data?.reason,used:e.args?.usedHeapSizeAfter});
     }
   });
   await cdp.send('Tracing.start',{transferMode:'ReportEvents',categories:lean?'-*,blink.user_timing,v8,disabled-by-default-v8.gc':'-*,blink.user_timing,disabled-by-default-v8.gc'});
 }
 const row=await page.evaluate(async({id,limit,gate,lean})=>{
  const game=window.qa.scene().game,api=window.map2dGame;
  api.place(gate?660:1460,gate?1340:740);
  await new Promise(done=>game.events.once('postrender',done));
  const scene=window.qa.scene(),old=scene.deps.input.held;
  const left=new Set([gate?'moveUp':'moveLeft']),right=new Set([gate?'moveDown':'moveRight']);
  const axis=gate?'y':'x';
  const ref=scene.walker.position[axis];
  let n=0,peak=0,around=0,prev=performance.now(),start=prev,xmin=ref,xmax=ref,forward=true;
  const spans=[],observed=[];
  const tick=()=>{
    const now=performance.now();
    if(!lean)performance.mark('render17');
    n++;
    const dt=now-prev;
    const x=scene.walker.position[axis];xmin=Math.min(x,xmin);xmax=Math.max(x,xmax);
    if(x>ref+24)forward=false;else if(x<ref+4)forward=true;

    peak=Math.max(peak,dt);
    if(now>=107000&&now<116000)around=Math.max(around,dt);
    if(dt>25)spans.push([prev,now,dt,performance.memory?.usedJSHeapSize]);
    if(n%150===0)observed.push([Math.round(now),performance.memory?.usedJSHeapSize]);
    prev=now;
  };
  const begin=performance.mark('map14:play:'+id);
  try {
    scene.deps.input.held=()=>forward?right:left;
    game.events.on('postrender',tick);
    await new Promise(resolve=>setTimeout(resolve,limit-performance.now()));
  } finally {
    game.events.off('postrender',tick);scene.deps.input.held=old;
  }
  performance.mark('map14:leave:'+id);
  if(api.state().mapId!==id||!api.state().active||xmin===xmax)throw Error('not moving');
  return {visibility:document.visibilityState,dom:document.getElementsByTagName('*').length,id,n,peak,around,start,mark:begin.startTime,end:performance.now(),xmin,xmax,spans,observed};
 },{id:ids[0],lean,limit:Number(process.argv[4]||125000),gate:process.argv[3]==='gate'});
 out.rows.push(row);log();
 if(cdp){
   const done=new Promise(resolve=>cdp.once('Tracing.tracingComplete',resolve));
   await cdp.send('Tracing.end');out.status=await done;
   const [main]=markers;
   out.gc=gc.filter(e=>e.tid===main.tid&&e.pid===main.pid).sort((a,b)=>a.ts-b.ts);out.marks=markers.sort((a,b)=>a.ts-b.ts);
   renders.sort((a,b)=>a-b);out.frames=renders.length;
   out.spikes=[];out.heapByMap=[];
   for(let i=1;i<renders.length;i++){
     const a=renders[i-1],b=renders[i];
     if(b-a<=25000)continue;
     const m=out.marks.filter(m=>m.ts<=a).at(-1);
     if(!m?.id.startsWith('play:')||out.marks.some(m=>m.ts>a&&m.ts<=b))continue;
     out.spikes.push({id:m.id.slice(5),us:b-a,at:a,gc:out.gc.filter(e=>e.ts<b&&e.ts+e.dur>a)});
   }
   out.origin=main.ts-row.mark*1000;
   if(lean){
     // Anchor wall-clock samples to the only start mark. No per-frame entries in the performance buffer.
     for(const [prev,now] of row.spans){
       const a=out.origin+prev*1000,b=out.origin+now*1000;
       out.spikes.push({id:row.id,us:Math.round(b-a),at:a,gc:out.gc.filter(e=>e.ts<b&&e.ts+e.dur>a)});
     }
   }
   out.spikes.forEach(g=>g.s=(g.at-out.origin)/1e6);
   log();await cdp.detach();
   console.log(out.status,row.n,out.gc.length,out.spikes.map(g=>[g.id,g.us,g.gc.length]));
   if(out.status.dataLossOccurred||out.frames!==(lean?0:row.n))throw Error('trace lost');
 }
}finally{await app.close()}
