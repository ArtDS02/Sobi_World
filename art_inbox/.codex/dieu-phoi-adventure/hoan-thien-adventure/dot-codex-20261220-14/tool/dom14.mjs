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
const log=()=>writeFileSync(resultsDir+'frames-'+run+'-'+gpu+'-'+process.argv[3]+'.json',JSON.stringify(out));
const started=Date.now();
execFileSync(process.execPath,['-e','let s=0;for(let i=0;i<5e8;i++)s+=i%7;']);
out.loop=(Date.now()-started)/1000;
out.power=execFileSync('powershell',['-NoProfile','-Command','Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.SystemInformation]::PowerStatus.PowerLineStatus']).toString().trim();
console.log(out.loop,out.power);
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
 const cdp=await page.context().newCDPSession(page);
 await page.evaluate(()=>{
   const byTag={},byStack={};
   const wrap=(obj,k)=>{
     const orig=obj[k];
     if(!orig)return;
     obj[k]=function(...args){
       const tag=k==='createElement'?args[0]:k;
       const count=byTag[tag]=(byTag[tag]||0)+1;
       if(count===1||count%100===0){
         const stack=tag+' '+new Error().stack.split('\n').slice(2,8).map(l=>l.replace(/.*at /,'').replace(/http.*[\/]/,'').split('?')[0]).join(' ');
         byStack[stack]=(byStack[stack]||0)+1;
       }
       return Reflect.apply(orig,this,args);
     };
   };
   for(const m of ['createElement','createElementNS','createDocumentFragment','createTextNode'])wrap(Document.prototype,m);
   for(const m of ['appendChild','cloneNode','replaceChild'])wrap(Node.prototype,m);
   for(const m of ['createBuffer','createTexture','getParameter','texImage2D','drawArrays','getUniformLocation'])wrap(WebGLRenderingContext.prototype,m);
   wrap(window,'getComputedStyle');
   wrap(CanvasRenderingContext2D.prototype,'getImageData');
   window.counts=()=>({byTag,byStack:Object.entries(byStack).sort((a,b)=>b[1]-a[1]).slice(0,24)});
 });
 const sample=async(tag)=>{
   const heap=await cdp.send('Runtime.getHeapUsage'),dom=await cdp.send('Memory.getDOMCounters');
   const {byTag,byStack}=await page.evaluate(()=>window.counts());
   out.rows.push({tag,heap,dom,byTag,byStack});writeFileSync(dir+process.argv[3]+'.json',JSON.stringify(out,null,1));
 };
 for(const [i,id] of ids.slice(0,4).entries()){
  if(i)await page.evaluate(id=>window.qa.jump(id),id);
  await page.waitForFunction(id=>{const s=window.map2dGame?.state();return s?.mapId===id&&s.active&&s.warmLeft===0},id);
  await sample(id);await page.waitForTimeout(3000);await sample('still');
  await page.evaluate(()=>window.map2dGame.place(900,800));await page.waitForTimeout(3000);await sample('placed');
 }
}finally{await app.close()}
