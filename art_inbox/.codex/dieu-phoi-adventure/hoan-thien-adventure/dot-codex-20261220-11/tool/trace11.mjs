// Run separately from the five timing runs. CDP tracing adds its own cost.
import { chromium } from 'playwright';
import { startTrace } from '../../../../../../scripts/maps/map2dTrace.ts';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const dir = fileURLToPath(new URL('../',import.meta.url));
if (process.env.M2D_TRACE !== '1') throw Error('Set M2D_TRACE=1 for this diagnostic only');
const data = new Map();
for (let i=1;i<=5;++i) {
  const {rows} = JSON.parse(readFileSync(dir+'points-browser-high-'+i+'.json'));
  for (const row of rows) {
    for(const [idx,test] of row.tests.entries()) {
      const values = row.rows[0][idx], peak = Math.max(values[1],values[3]);
      if (peak <= 25) continue;
      const key = row.id + '/' + idx;
      const prev = data.get(key) || {id:row.id,idx,test,count:0,peak:0};
      data.set(key,{...prev,count:prev.count+1,peak:Math.max(peak,prev.peak)});
    }
  }
}
const ranked = [...data.values()].sort((a,b)=>b.count-a.count || b.peak-a.peak);
const targets = [...new Set(['map_forest_deep',...ranked.map(d=>d.id)])].slice(0,6);
const browser = await chromium.launch({channel:'msedge',headless:true,args:['--force_high_performance_gpu','--force-device-scale-factor=1','--enable-gpu','--use-angle=d3d11','--ignore-gpu-blocklist','--disable-background-timer-throttling','--disable-gpu-vsync','--disable-frame-rate-limit']});
const report = [];
try {
  const page = await browser.newPage({viewport:{width:1600,height:900}});
  await page.goto('http://127.0.0.1:5193/index.html?dev&m2d&adventureReview='+targets[0],{waitUntil:'domcontentloaded'});
  for(const [i,id] of targets.entries()) {
    if(i) await page.evaluate(id=>window.qa.jump(id),id);
    await page.waitForFunction(id=>{
      const s=window.map2dGame?.state();
      return s?.mapId===id && s.active && !s.warmLeft;
    },id,{timeout:50000});
    await page.waitForTimeout(200);
    const sample = JSON.parse(readFileSync(dir+'points-browser-high-1.json')).rows.find(r=>r.id===id);
    const test = ranked.find(v=>v.id===id)?.test ?? sample.tests[1];
    const tracer = await startTrace(page);
    await page.evaluate(async ({test,points})=>{
      const g=window.map2dGame, scene=window.qa.scene(), step=()=>new Promise(done=>requestAnimationFrame(done));
      const key=scene.deps.input.held, held=key();
      for(const p of [test,...points]){
        g.overview(p.whole);g.place(p.x,p.y);
        await step();await step();
        try {
          for(const moving of [false,true]){
            const label='m2d|'+p.name+(moving?' (đi)':' (đứng)');
            const down=new Set([...held,p.action]);
            if(moving)scene.deps.input.held=()=>down;
            performance.mark(label+'|open');
            for(let j=0;j<16;j++) await step();
            performance.mark(label+'|close');
          }
        } finally { scene.deps.input.held=key; }
      }
      g.overview(false);
    },{test,points:sample.tests});
    const frames=await tracer.stop();
    const slow=frames.map(({around,...f})=>f);
    console.log(id,slow.length,Math.max(0,...slow.map(s=>s.ms)));
    // Separate longer windows without the profiler, close to the most frequent stall.
    const follow = await page.evaluate(async p => {
      const g=window.map2dGame, scene=window.qa.scene();
      const step=()=>new Promise(done=>requestAnimationFrame(done));
      const key=scene.deps.input.held, held=key();
      const back={moveLeft:'moveRight',moveRight:'moveLeft',moveUp:'moveDown',moveDown:'moveUp'};
      const go=new Set([...held,p.action]), reverse=new Set([...held,back[p.action]]);
      g.overview(p.whole);g.place(p.x,p.y);
      const distance=()=>Math.hypot(scene.walker.position.x-p.x,scene.walker.position.y-p.y);
      const windows=[];
      try {
        await new Promise(resolve=>setTimeout(resolve,1200));
        for(const walking of [false,true]){
          let frames=0, peak=0, maxMove=0, worst=0, forward=true;
          if(walking)scene.deps.input.held=()=>forward?go:reverse;
          const start=await step();let prev=start;
          while(prev-start<(walking?2000:3000)){
            const t=await step();
            const delta=t-prev;
            peak=Math.max(peak,delta);if(delta>25)worst++;
            prev=t;frames++;
            const d=distance();maxMove=Math.max(maxMove,d);
            if(d>=30)forward=false;
            if(d<=5)forward=true;
          }
          windows.push({walking,fps:Math.round(frames*1000/(prev-start)),peak:+peak.toFixed(1),over25:worst,maxMove:+maxMove.toFixed(1)});
        }
      } finally { scene.deps.input.held=key;g.overview(false); }
      return windows;
    },test);
    console.log('walk',follow[1].fps,follow[1].peak,follow[1].maxMove);
    report.push({id,test,slow,follow});
    writeFileSync(dir+'trace.json',JSON.stringify(report,null,1));
  }
} finally { await browser.close(); }
