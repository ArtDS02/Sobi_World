import {chromium,_electron} from 'playwright';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const dir=fileURLToPath(new URL('../',import.meta.url));
const resultsDir=dir;
const result=[];
for (const run of ['electron','browser','electron']){
const gpu='high';
const args=['--enable-gpu','--ignore-gpu-blocklist','--force-device-scale-factor=1','--use-angle=d3d11','--disable-background-timer-throttling','--disable-gpu-vsync','--disable-frame-rate-limit',gpu==='high'?'--force_high_performance_gpu':'--force_low_power_gpu'];
const userData=join(tmpdir(),'sobi-adventure-runtime-23');mkdirSync(userData,{recursive:true});
const electron=run==='electron';
const app=electron?await _electron.launch({args:['--user-data-dir='+userData,...args,dir+'tool/timer-electron.cjs']}):await chromium.launch({channel:'msedge',headless:true,args});
try{
 const page=electron?await app.firstWindow():await app.newPage({viewport:{width:1600,height:900}});
 await page.goto('about:blank');
 const intervals=await page.evaluate(async ()=>{
   const points=[];let last=performance.now();
   await new Promise(resolve=>{
     const tick=()=>{
       if(points.length<480)window.setTimeout(tick,1000/165);
       const now=performance.now();points.push(now-last);last=now;
       if(points.length===481)resolve();
     };
     tick();
   });
   return points.slice(1);
 });
 const fps=[];
 for(let i=0;i<intervals.length;i+=12)fps.push(Math.round(12000/intervals.slice(i,i+12).reduce((a,b)=>a+b,0)));
 console.log(run,Math.min(...fps),Math.max(...fps),Math.round(480000/intervals.reduce((a,b)=>a+b,0)));
 result.push({run,intervals,fps});
}finally{await app.close()}
}
writeFileSync(dir+'timer.json',JSON.stringify(result));
