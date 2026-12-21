import {chromium,_electron} from 'playwright';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const dir=fileURLToPath(new URL('../',import.meta.url));
const resultsDir=dir;
const ids=JSON.parse(readFileSync(dir+'../dot-codex-20261220-11/cross.json')).map(x=>x.id).filter(id=>!process.argv[4]||process.argv.slice(4).includes(id));
const run=process.argv[2],gpu=process.env.ANIM_GPU||'high';
const out={run,gpu,rows:[]};
const log=()=>writeFileSync(resultsDir+'profile-'+run+'-'+gpu+'-'+process.argv[3]+'.json',JSON.stringify(out));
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
 out.driver=await page.evaluate(()=>{
    const raf=window.qa.scene().game.loop.raf;
    return {scheduler:raf.start.toString().includes('postTask'),delay:raf.delay};
 });
 if(process.argv[3]==='after'&&!out.driver.scheduler)throw Error('timer inactive');
 const tracing=true;
 const cdp=tracing?await page.context().newCDPSession(page):null;
 const names={},marks=[],events=[],frames=[],blocks=[];
 const start=async()=>cdp.send('Tracing.start',{transferMode:'ReportEvents',categories:electron?'-*,__metadata,blink.user_timing,devtools.timeline,disabled-by-default-v8.gc,gpu':'-*,__metadata,blink.user_timing,v8,disabled-by-default-v8.gc,devtools.timeline,gpu,toplevel'});
 const finish=async()=>{
   const done=new Promise(resolve=>cdp.once('Tracing.tracingComplete',resolve));
   await cdp.send('Tracing.end');const status=await done;
   const main=marks[0].tid,gpu=Object.keys(names).filter(i=>/CrGpuMain|VizCompositor|GpuMain/.test(names[i])).map(Number);
   frames.sort((a,b)=>a-b);
   const group=tid=>events.filter(e=>e[2]===tid).sort((a,b)=>a[0]-b[0]);
   const summary=tid=>{
     const tasks=group(tid),top=[...tasks].sort((a,b)=>b[1]-a[1]).slice(0,5);
     return {tid,name:names[tid],top,count:tasks.length,over10:tasks.filter(t=>t[1]>10000).length}
   };
   const gaps=[];
   for(let i=1;i<frames.length;i++){
     const a=frames[i-1],b=frames[i];if(b-a<19000)continue;
     const loc=marks.filter(m=>m.ts<=a).at(-1);
     if(!loc?.id.startsWith('play:'))continue;
     const overlap=events.filter(t=>t[0]<b&&t[0]+t[1]>a&&(t[2]===main||gpu.includes(t[2])));
     gaps.push({id:loc.id.slice(5),at:a,us:b-a,tasks:overlap.sort((x,y)=>y[1]-x[1]).slice(0,24)});
   }
   blocks.push({status,marks:marks.slice(),count:frames.length,threads:[main,...gpu].map(summary),gaps});
   out.blocks=blocks;log();if(status.dataLossOccurred||frames.length!==out.rows.slice(-marks.length/3).reduce((n,q)=>n+26*q.tests.length,0)) throw Error("lost trace data");frames.length=events.length=marks.length=0;
 };
 if(cdp){
   cdp.on('Tracing.dataCollected',({value})=>{
     for(const e of value){
       if(e.name==='thread_name')names[e.tid]=e.args.name;
       if(e.name==='render17')frames.push(e.ts);
       if(e.name.startsWith('map14:'))marks.push({id:e.name.slice(6),ts:e.ts,pid:e.pid,tid:e.tid});
       if(e.ph==='X'&&e.dur>=500)events.push([e.ts,e.dur,e.tid,e.name,e.tdur]);
     }
   });
   await start();
 }
 for(const [i,id] of ids.entries()){
  if(cdp)await page.evaluate(id=>performance.mark('map14:enter:'+id),id);
  if(i||electron&&id!=='map_forest_edge')await page.evaluate(async id=>{await window.qa.jump(id)},id);
  await page.waitForFunction(id=>{const s=window.map2dGame?.state();return s?.mapId===id&&s.active&&s.warmLeft===0},id,{timeout:30000});
  await page.waitForTimeout(145);
  if(cdp)await page.evaluate(id=>performance.mark('map14:play:'+id),id);
  const points=JSON.parse(readFileSync(join(dir,'../dot-codex-20261220-09',id,'web/points.json')));const row=await page.evaluate(async ({id,points,recheck})=>{
   const g=window.map2dGame,s=g.state(),rows=[],scene=window.qa.scene();
   // Phaser may skip a browser callback at high refresh rates. Count only finished renders.
   const step=()=>new Promise(done=>scene.game.events.once('postrender',()=>{performance.mark('render17');done(performance.now())}));
   const fpsLimit=scene.game.loop.targetFps;
   if(fpsLimit!==165||!scene.game.loop.forceSetTimeOut)throw Error('game frame configuration: '+fpsLimit);
   const key=scene.deps.input.held,held=key();
   const m=scene.map; const {reachableTiles}=await import('/src/areas/adventure/logic/maps.ts');
   const cells=reachableTiles(m,m.spawn);const candidates=[];
   for(const n of cells){
    const x=n%m.cols,y=Math.floor(n/m.cols);if(x===0||y===0||x===m.cols-1||y===m.rows-1||m.exits.some(e=>x>=e.x&&x<e.x+e.w&&y>=e.y&&y<e.y+e.h))continue;
    for(const [d,action] of [[1,'moveRight'],[-1,'moveLeft'],[m.cols,'moveDown'],[-m.cols,'moveUp']]){
     if(recheck && m.exits.some(e=>(n+d)%m.cols>=e.x&&(n+d)%m.cols<e.x+e.w&&Math.floor((n+d)/m.cols)>=e.y&&Math.floor((n+d)/m.cols)<e.y+e.h))continue;
     if(cells.has(n+d)&&Math.abs((n+d)%m.cols-x)<=1){candidates.push({x:x*40+20,y:y*40+20,action});break}
    }
   }
   const tests=points.map(p=>{const dist=t=>(t.x-p.x)**2+(t.y-p.y)**2;return {...candidates.reduce((a,b)=>dist(a)<dist(b)?a:b),name:p.name,whole:!!p.whole}});
   const spikes=[],tasks=[],markers=[],longFrames=[];
   const loaf = new PerformanceObserver(list=>{for(const x of list.getEntries())longFrames.push({
     at:Math.round(x.startTime),ms:Math.round(x.duration),paint:Math.round(x.renderStart),layout:Math.round(x.styleAndLayoutStart),
     scripts:x.scripts.map(y=>[y.invoker,y.sourceURL.split('/').at(-1).split('?')[0],y.sourceFunctionName,Math.round(y.duration),Math.round(y.forcedStyleAndLayoutDuration)])})});
   loaf.observe({type:'long-animation-frame'});
   const observer = new PerformanceObserver(list=>{for(const x of list.getEntries())tasks.push([Math.round(x.startTime),Math.round(x.duration)])});
   observer.observe({type:'longtask'});
   const measure=async(start)=>{let t=start,max=0;
    for(let i=0;i<12;i++){const now=await step();max=Math.max(max,now-t);t=now}
    return [Math.round(12000/(t-start)),+max.toFixed(2)]};
   for(let j=0;j<1;j++){
    const r=[];
    for(const p of tests){
     g.overview(p.whole);g.place(p.x,p.y);await step();await step();
     const input=new Set([...held,p.action]);const t=performance.now();const still=await measure(t);scene.deps.input.held=()=>input;
     const walking=await measure(performance.now());scene.deps.input.held=key;
     if(Math.max(still[1],walking[1])>25)spikes.push({name:p.name,top:g.profile(t-1).sort((a,b)=>b.dt-a.dt).slice(0,2)});
     markers.push([Math.round(t),Math.round(performance.now())]);
     const end=scene.walker.position;r.push([...still,...walking,+Math.hypot(end.x-p.x,end.y-p.y).toFixed(3)]);
    }
    rows.push(r);
   }
   g.overview(false);observer.disconnect();loaf.disconnect();
   if(g.state().mapId!==id||!g.state().active)throw Error('unexpected map change '+id);
   return {id,fpsLimit,longFrames,markers,tasks,mini:document.querySelector('.adventure-mini')?.childElementCount,ms:s.loadMs+s.buildMs,parts:s.loadParts,tests,rows,spikes,view:[innerWidth,innerHeight],diorama:!!scene.mapRenderer.diorama};
  },{id,points,recheck:true});
  if(cdp){
   await page.evaluate(id=>performance.mark('map14:leave:'+id),id);
   row.wall=Date.now();row.heap=await cdp.send('Runtime.getHeapUsage');
  }
  out.rows.push(row);log();console.log(id,row.ms,row.rows.flat().filter(e=>!e[4]).length,Math.max(...row.rows.flat().map(t=>Math.max(t[1],t[3]))));
  if((i+1)%(electron?1:4)===0||i+1===ids.length){await finish();if(i+1<ids.length)await start()}
 }
 await cdp.detach();
}finally{await app.close()}
