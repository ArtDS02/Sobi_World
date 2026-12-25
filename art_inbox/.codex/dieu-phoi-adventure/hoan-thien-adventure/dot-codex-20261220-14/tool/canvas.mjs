import {chromium} from 'playwright';
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const dir=fileURLToPath(new URL('../',import.meta.url));
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-gpu','--disable-gpu-vsync','--disable-frame-rate-limit','--use-angle=d3d11','--force_high_performance_gpu']});
try{
 const page=await browser.newPage({viewport:{width:1600,height:900}});
 await page.goto('http://127.0.0.1:5193/index.html?dev&m2d&adventureReview=map_mountain_foot',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.map2dGame?.state().active && !window.map2dGame.state().warmLeft,null,{timeout:60000});
 const list=await page.evaluate(()=>Object.values(window.qa.scene().textures.list).filter(t=>t.buffer?.byteLength).map(t=>[t.key,t.buffer.byteLength]).sort((a,b)=>b[1]-a[1]));
 if(process.argv[2]==='farm'){
   const baseline=JSON.parse(readFileSync(dir+'canvas-before.json')).filter(([k])=>k.startsWith('fallback_pig_')).sort();
   const read=()=>page.evaluate(()=>Object.values(window.qa.scene().textures.list).filter(t=>t.key.startsWith('fallback_pig_')).map(t=>[t.key,t.buffer.byteLength]).sort());
   const start=await read();
   const farm=async()=>{
     if(!await page.evaluate(()=>window.qa.flow.go('sobi_farm')))throw Error('cannot enter farm');
     await page.waitForFunction(()=>window.qa.flow.current()==='sobi_farm'&&Object.keys(window.qa.scene().textures.list).some(k=>k.startsWith('fallback_pig_')));
     await page.waitForTimeout(600);
     return await read();
   };
   const first=await farm();
   await page.evaluate(()=>window.qa.flow.go('plaza'));
   await page.waitForTimeout(600);
   if(await page.evaluate(()=>window.qa.flow.current()==='sobi_farm'))await page.evaluate(()=>window.qa.flow.go('sobi_adventure'));
   await page.waitForTimeout(600);
   const second=await farm();
   console.log({start:start.length,first:first.length,second:second.length});
   if(start.length || !baseline.length || [first,second].some(x=>JSON.stringify(baseline)!==JSON.stringify(x)))throw Error('unexpected fallback set');
   writeFileSync(dir+'fallback.json',JSON.stringify({start,first,second}));
 }
 writeFileSync(dir+process.argv[2]+'.json',JSON.stringify(list));
}finally{await browser.close()}
