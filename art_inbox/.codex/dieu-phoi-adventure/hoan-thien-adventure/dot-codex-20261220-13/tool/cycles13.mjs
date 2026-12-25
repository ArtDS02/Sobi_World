import {chromium} from 'playwright';
import {fileURLToPath} from 'node:url';
import {readFileSync,writeFileSync} from 'node:fs';
const dir=fileURLToPath(new URL('../',import.meta.url));
const all=JSON.parse(readFileSync(dir+'../dot-codex-20261220-11/cross.json')).map(x=>x.id);
const ids=process.argv.slice(2);if(!ids.length)ids.push(...all);

const log='final/cycles';
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--force_high_performance_gpu','--enable-gpu','--use-angle=d3d11','--ignore-gpu-blocklist','--disable-gpu-vsync','--disable-frame-rate-limit','--disable-background-timer-throttling']});
const page=await browser.newPage({viewport:{width:1600,height:900}});
page.on('pageerror',e=>console.error(e.stack.slice(0,700)));
page.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.text().slice(0,210))});
page.on('response',r=>{if(r.status()>=400&&!r.url().includes('favicon'))console.log('http',r.status(),r.url().slice(-90))});
const rows=[];
try{
 await page.addInitScript(()=>{window.costs={};window.timePart=(k,fn)=>{const t=performance.now();const value=fn();window.costs[k]=Math.round(performance.now()-t);return value}});
 await page.goto('http://127.0.0.1:5193/index.html?dev&m2d&adventureReview='+ids[0],{waitUntil:'domcontentloaded'});
 const adapter=await page.evaluate(()=>{const gl=document.createElement('canvas').getContext('webgl');return gl?.getParameter(gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL)});console.log(adapter);if(!adapter?.includes('RTX 3050'))throw Error('GPU');
 for(const [i,id] of ids.entries()){
  const start=Date.now();
  if(i)await page.evaluate(async id=>{await window.qa.jump(id)},id);
  await page.waitForFunction(id=>window.map2dGame?.state()?.mapId===id&&window.map2dGame.state().active,id,{timeout:35000});
  const elapsed=Date.now()-start;
  await page.waitForTimeout(420);
  const row=await page.evaluate(async id=>{
   const g=window.map2dGame,s=g.state(),m=window.qa.scene().map;
   const bp={...window.costs};
   // Stay at spawn. Edge probes can open an exit while a new pack is loading.
   const pos=[{p:{x:s.x,y:s.y},out:[],visible:s.active}];
   return {id,load:s.loadMs,build:s.buildMs,textures:s.m2dTextures,parts:s.loadParts,bp,followers:s.followers,pos,count:g.things().length,foes:g.objects().foes.length,any:g.objects().foes.filter(x=>!x.packed).map(x=>x.art),name:m.nameVi}
  },id);
  row.elapsed=elapsed;row.adapter=adapter;
  row.cycles=await page.evaluate(async rowId=>{
   const scene=window.qa.scene(),g=window.map2dGame,out=[];
   for(let j=0;j<6;j++){
    const glass=()=>scene.textures.getTextureKeys().filter(key=>key.includes('m2d:label-glass-')).length;
    const before=glass();
    const start=performance.now();const unloaded=scene.mapRenderer.suspend();scene.map=null;
    const left=g.state().m2dTextures,after=glass();
    do{await new Promise(done=>requestAnimationFrame(done))}while(!g.state().active&&performance.now()-start<5000);
    const state=g.state();
    out.push({before,after,unloaded,left,id:state.mapId,ok:state.active&&state.mapId===rowId,ms:Math.round(performance.now()-start),load:state.loadMs,build:state.buildMs});
    if(!state.active)break;
   }
   return out;
  },id);rows.push(row);console.log(id,elapsed,row.load,row.build,Math.max(...row.cycles.map(x=>x.ms)),row.cycles.length, row.cycles.at(-1).id);
  writeFileSync(dir+log+'.json',JSON.stringify(rows));
 }
}catch(e){console.error(e.stack?.slice(0,640));console.log((await page.locator('body').innerText()).slice(0,440));await page.screenshot({path:dir+'final/failure.jpg'});process.exitCode=1}
finally{await browser.close()}
