import {chromium} from 'playwright';
import {fileURLToPath} from 'node:url';
import {readFileSync,writeFileSync} from 'node:fs';
const dir=fileURLToPath(new URL('../',import.meta.url));
const all=JSON.parse(readFileSync(dir+'../dot-codex-20261220-11/cross.json')).map(x=>x.id);
const ids=all;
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

  if(i)await page.evaluate(async id=>{await window.qa.jump(id)},id);
  await page.waitForFunction(id=>window.map2dGame?.state()?.mapId===id&&window.map2dGame.state().active,id,{timeout:35000});
  await page.waitForFunction(()=>window.map2dGame.state().warmLeft===0);
  const row=await page.evaluate(async id=>{
    const {MINI_COLOUR}=await import('/src/areas/adventure/ui/exploreView.ts');
    const {minimapVm}=await import('/src/areas/adventure/ui/exploreVm.ts');
    const {minimapRects}=await import('/src/areas/adventure/ui/minimapRects.ts');
    const {adventureOf}=await import('/src/areas/adventure/logic/save/lens.ts');
    const check=count=>{
      const w=window.qa.world.getSnapshot().save,run=adventureOf(w).run;
      if(run.mapId!==id)throw Error(id);
      const m=minimapVm(w,run);
      const nodes=document.querySelectorAll('.adventure-mini');
      if(nodes.length!==count)throw Error('wrong number of maps '+nodes.length+' on '+id);
      const rects=minimapRects(m.tiles);
      for(const node of nodes){
        const children=[...node.children],me=children.pop();
        if(!me.classList.contains('adventure-mini__me')||me.style.gridColumnStart!=m.player.x+1||me.style.gridRowStart!=m.player.y+1)throw Error('marker '+id);
        if(children.length!==rects.length)throw Error('cells '+id);
        for(const [i,c] of rects.entries()){
          const expected='grid-column:'+(c.x+1)+'/span '+c.w+';grid-row:'+(c.y+1)+'/span '+c.h+';background:'+(MINI_COLOUR[c.tile]??'#000');
          if(children[i].getAttribute('style')!==expected)throw Error('style '+id);
        }
      }
      return rects.length;
    };
    const n=check(1);
    const old=document.querySelector('.adventure-mini');
    document.querySelector('.adventure-explore__mini').click();
    check(2);
    document.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyM',bubbles:true}));
    check(1);
    if(old!==document.querySelector('.adventure-mini'))throw Error('detached '+id);
    return {id,n};
  },id);
  rows.push(row);writeFileSync(dir+'hud-parity.json',JSON.stringify(rows));
 }
 console.log(rows.length,'maps');
}finally{await browser.close()}
