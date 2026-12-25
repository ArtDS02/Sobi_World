import {chromium} from 'playwright';
import {writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const dir=fileURLToPath(new URL('../',import.meta.url));
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-gpu','--disable-gpu-vsync','--disable-frame-rate-limit','--use-angle=d3d11','--force_high_performance_gpu']});
try{
 const page=await browser.newPage({viewport:{width:1600,height:900}});
 await page.goto('http://127.0.0.1:5193/index.html?dev&m2d&adventureReview=map_mountain_foot',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.map2dGame?.state().active && !window.map2dGame.state().warmLeft,null,{timeout:60000});
 const cdp=await page.context().newCDPSession(page);
 await cdp.send('HeapProfiler.enable');
 const profiles=[];
 for(const id of ['map_mountain_foot','map_coast_cove','map_forest_deep','map_sleepless_village']){
  if(profiles.length)await page.evaluate(id=>window.qa.jump(id),id);
  await page.waitForFunction(id=>{const s=window.map2dGame?.state();return s.active&&s.mapId===id&&!s.warmLeft},id);
  await page.waitForTimeout(1200);
  await cdp.send('HeapProfiler.startSampling',{samplingInterval:16384,includeObjectsCollectedByMajorGC:true,includeObjectsCollectedByMinorGC:true});
  const frames=await page.evaluate(async()=>{
    const g=window.qa.scene().game;
    let n=0;const note=()=>n++;
    g.events.on('postrender',note);
    await new Promise(done=>setTimeout(done,7000));
    g.events.off('postrender',note);
    return n;
  });
  const {profile}=await cdp.send('HeapProfiler.stopSampling');
  const top={},app={};
  const key=f=>f.functionName+'@'+f.url.split('/').at(-1).split('?')[0]+':'+(f.lineNumber+1);
  function visit(node,parent){
    const label=key(node.callFrame),source=node.callFrame.url.includes('/src/')?label:parent;
    top[label]=(top[label]||0)+node.selfSize;
    app[source]=(app[source]||0)+node.selfSize;
    for(const c of node.children||[])visit(c,source);
  }
  visit(profile.head,'other');
  const rank=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,16);
  profiles.push({id,frames,bytes:Object.values(top).reduce((a,b)=>a+b,0),top:rank(top),app:rank(app)});
  writeFileSync(dir+process.argv[2]+'.json',JSON.stringify(profiles,null,1));
  console.log(id,frames,profiles.at(-1).bytes);
 }
}finally{await browser.close()}
