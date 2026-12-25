// Stand at each missed location, then walk in both directions there. Trace Phaser
// postrender instead of assuming every browser rAF drew a new game frame.
import {chromium,_electron} from 'playwright';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {readFileSync,writeFileSync} from 'node:fs';
const dir=fileURLToPath(new URL('../',import.meta.url));
const resultsDir=dir;
if (process.env.M2D_TRACE!=='1') throw Error('set M2D_TRACE=1');
const mode=process.argv[2];
const electron=mode==='electron';
const interrupted=process.argv[3]==='interrupted';
const missed=new Map();
for(let n=interrupted?4:1;n<=(interrupted?4:5);n++){
  const source=JSON.parse(readFileSync(interrupted?dir+'interrupted-edge-4.json':resultsDir+'frames-'+mode+'-high-'+n+'.json'));
  if(source.rows.length!==(interrupted?25:41))throw Error('short run');
  for(const row of source.rows){
    row.rows[0].forEach((v,i)=>{
      if(Math.max(v[1],v[3])<=25 && Math.min(v[0],v[2])>=60)return;
      const key=row.id+'/'+i;
      if(!missed.has(key))missed.set(key,{id:row.id,p:row.tests[i],indices:[]});
      missed.get(key).indices.push(n);
    });
  }
}
const rows=[];
const save=()=>writeFileSync(resultsDir+'trace-'+(interrupted?'interrupted':mode)+'.json',JSON.stringify(rows,null,1));
save();
if(!missed.size)process.exit(0);
const args=['--enable-gpu','--ignore-gpu-blocklist','--force-device-scale-factor=1','--use-angle=d3d11','--disable-background-timer-throttling','--disable-gpu-vsync','--disable-frame-rate-limit','--force_high_performance_gpu'];
const app=electron?await _electron.launch({args:['--user-data-dir='+join(tmpdir(),'sobi-adventure-runtime-23'),...args,dir+'tool/trial-electron.cjs']}):await chromium.launch({channel:'msedge',headless:true,args});
try {
  const page=electron?await app.firstWindow():await app.newPage({viewport:{width:1600,height:900}});
  if(!electron)await page.goto('http://127.0.0.1:5193/index.html?dev&m2d&adventureReview=map_forest_edge',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.map2dGame?.state()?.active,null,{timeout:55000});
  const adapter=await page.evaluate(()=>{const gl=document.createElement('canvas').getContext('webgl');return gl?.getParameter(gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL)});
  if(!adapter?.includes('RTX 3050'))throw Error('wrong adapter');
  console.log(adapter);
  const cdp=await page.context().newCDPSession(page);
  let current='map_forest_edge';
  for(const test of [...missed.values()].sort((a,b)=>a.id.localeCompare(b.id))){
    const {id,p}=test;
    if(id!==current)await page.evaluate(id=>window.qa.jump(id),id);
    current=id;
    await page.waitForFunction(id=>{const s=window.map2dGame?.state();return s?.mapId===id&&s.active&&s.warmLeft===0},id,{timeout:30000});
    await page.evaluate(p=>{const g=window.map2dGame;g.overview(p.whole);g.place(p.x,p.y)},p);
    await page.waitForTimeout(1200);
    const events=[];
    const capture=({value})=>{
      for(const e of value){
        if(e.name==='adv-frame' || e.ph==='X'&&e.dur>1000 && /GC|TimerFire|FunctionCall|Layout|Paint|UpdateLayerTree|GPUTask|RasterTask/.test(e.name)){
          events.push([e.ts,e.name,e.dur||0,e.tid,e.pid]);
        }
      }
    };
    cdp.on('Tracing.dataCollected',capture);
    await cdp.send('Tracing.start',{transferMode:'ReportEvents',categories:'blink.user_timing,devtools.timeline,v8,gpu'});
    const result=await page.evaluate(async p=>{
      const scene=window.qa.scene(), g=window.map2dGame, key=scene.deps.input.held;
      const held=key(), back={moveLeft:'moveRight',moveRight:'moveLeft',moveUp:'moveDown',moveDown:'moveUp'};
      const go=new Set([...held,p.action]),reverse=new Set([...held,back[p.action]]);
      const samples=[];
      const step=()=>new Promise(done=>scene.game.events.once('postrender',()=>{
        performance.mark('adv-frame');done(performance.now());
      }));
      const distance=()=>Math.hypot(scene.walker.position.x-p.x,scene.walker.position.y-p.y);
      try{
        let t=await step();
        for(const moving of [false,true]){
          const start=t,frames=[];
          let maxMove=0,forward=true;
          if(moving)scene.deps.input.held=()=>forward?go:reverse;
          while(t-start<(moving?2000:3000)){
            const now=await step(),delta=now-t;
            frames.push(+delta.toFixed(2));t=now;
            const d=distance();maxMove=Math.max(maxMove,d);
            if(d>=25)forward=false;
            if(d<=4)forward=true;
          }
          samples.push({moving,fps:Math.round(frames.length*1000/(t-start)),peak:Math.max(...frames),over25:frames.filter(t=>t>25).length,maxMove:+maxMove.toFixed(2),frames});
        }
        return {map:g.state().mapId,samples};
      }finally{scene.deps.input.held=key;g.overview(false);performance.clearMarks('adv-frame')}
    },p);
    const done=new Promise(resolve=>cdp.once('Tracing.tracingComplete',resolve));
    await cdp.send('Tracing.end');await done;
    cdp.off('Tracing.dataCollected',capture);
    const ticks=events.filter(e=>e[1]==='adv-frame').sort((a,b)=>a[0]-b[0]);
    const slow=[];
    for(let i=1;i<ticks.length;i++){
      const a=ticks[i-1][0],b=ticks[i][0];
      if(b-a<=25000)continue;
      slow.push({frame:i,ms:(b-a)/1000,tasks:events.filter(e=>e[0]<b&&e[0]+e[2]>a&&e[2]>1000)
        .map(e=>[e[1],(Math.min(b,e[0]+e[2])-Math.max(a,e[0]))/1000,e[3]===ticks[i][3]&&e[4]===ticks[i][4]?'main':'other'])
        .sort((a,b)=>b[1]-a[1]).slice(0,10)});
    }
    if(id!==result.map||!result.samples[1].maxMove||!ticks.length)throw Error('incomplete trace at '+id+' '+p.name);
    rows.push({...test,...result,traceFrames:ticks.length,slow});save();
    console.log(id,p.name,ticks.length,result.samples.map(s=>s.peak).join('/'));
  }
  await cdp.detach();
}finally{await app.close()}
