import {chromium} from 'playwright';
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const dir=fileURLToPath(new URL('../',import.meta.url));
const previous=JSON.parse(readFileSync(dir+'../dot-codex-20261220-12/summary.json'));
const ids=[...previous.remaining,...previous.new];
const points=JSON.parse(readFileSync(dir+'frames-browser-high-1.json')).rows;
if(ids.length!==16||!['before','after','final'].includes(process.argv[2]))throw Error('invalid phase');
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-gpu','--disable-gpu-vsync','--disable-frame-rate-limit','--use-angle=d3d11','--force_high_performance_gpu']});
try{
 const page=await browser.newPage({viewport:{width:1600,height:900}});
 await page.goto('http://127.0.0.1:5193/index.html?dev&m2d&adventureReview='+ids[0],{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.map2dGame?.state().active && !window.map2dGame.state().warmLeft,null,{timeout:60000});
 const cdp=await page.context().newCDPSession(page);
 await cdp.send('HeapProfiler.enable');
 const profiles=[];
 const adapter=await page.evaluate(()=>{const gl=document.createElement('canvas').getContext('webgl');return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)});
 if(!adapter.includes('RTX 3050'))throw Error('unexpected adapter');
 for(const id of ids){
  if(profiles.length)await page.evaluate(id=>window.qa.jump(id),id);
  await page.waitForFunction(id=>{const s=window.map2dGame?.state();return s.active&&s.mapId===id&&!s.warmLeft},id);
  const pos=points.find(x=>x.id===id).tests.find(p=>!p.whole);
  const fast=await page.evaluate(p=>{
    window.map2dGame.place(p.x,p.y);
    return window.qa.scene().children.list.some(x=>x.constructor.name==='PackImage');
  },pos);
  if(fast!==(process.argv[2]!=='before'))throw Error('unexpected renderer');
  await page.waitForTimeout(1200);
  await cdp.send('HeapProfiler.startSampling',{samplingInterval:16384,includeObjectsCollectedByMajorGC:true,includeObjectsCollectedByMinorGC:true});
  const {frames,maxMove,turns}=await page.evaluate(async p=>{
    const scene=window.qa.scene(),g=scene.game,input=scene.deps.input,held=input.held;
    let frames=0,maxMove=0,forward=true,turns=0;
    const back={moveLeft:'moveRight',moveRight:'moveLeft',moveUp:'moveDown',moveDown:'moveUp'};
    const go=new Set([p.action]),reverse=new Set([back[p.action]]);
    const note=()=>{
      frames++;
      const at=scene.walker.position;
      const d=Math.hypot(at.x-p.x,at.y-p.y);
      maxMove=Math.max(d,maxMove);
      if(forward && d>=24){forward=false;turns++}
      if(!forward && d<=4)forward=true;
    };
    g.events.on('postrender',note);
    input.held=()=>forward?go:reverse;
    try{await new Promise(done=>setTimeout(done,7000))}
    finally{g.events.off('postrender',note);input.held=held}
    return {frames,maxMove,turns};
  },pos);
  if(turns<2)throw Error('insufficient movement: '+id);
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
  profiles.push({id,frames,adapter,pos,maxMove,turns,bytes:Object.values(top).reduce((a,b)=>a+b,0),top:rank(top),app:rank(app)});
  writeFileSync(dir+'walk-'+process.argv[2]+'.json',JSON.stringify(profiles,null,1));
  console.log(id,frames,profiles.at(-1).bytes);
 }
}finally{await browser.close()}
