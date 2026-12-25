// Compare the same image in the same render pass. The second emission is Phaser's
// built-in one, rewound to the beginning of the six vertices under test.
import {chromium} from 'playwright';
import {writeFileSync,readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const dir=fileURLToPath(new URL('../',import.meta.url));
const resultsDir=process.env.M2D_FINAL==='1'?dir+'final/':dir;
const ids=JSON.parse(readFileSync(dir+'../dot-codex-20261220-11/cross.json')).map(x=>x.id);
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-gpu','--use-angle=d3d11','--force_high_performance_gpu','--disable-background-timer-throttling']});
try{
 const page=await browser.newPage({viewport:{width:1600,height:900}});
 await page.goto('http://127.0.0.1:5193/index.html?dev&m2d&adventureReview='+ids[0],{waitUntil:'domcontentloaded'});
 const results=[];
 for(const [n,id] of ids.entries()){
   if(n)await page.evaluate(id=>window.qa.jump(id),id);
   await page.waitForFunction(id=>{const s=window.map2dGame?.state();return s?.mapId===id&&s.active&&!s.warmLeft},id,{timeout:60000});
   const result=await page.evaluate(async id=>{
     const scene=window.qa.scene(),g=window.map2dGame;
     const rows=scene.children.list.filter(o=>o.constructor.name==='PackImage');
     const stats={id,images:rows.length,quads:0,mismatches:0,water:0,tinted:0,faded:0,rotated:0};
     const step=()=>new Promise(done=>scene.game.events.once('postrender',done));
     const buf=new Uint32Array(42);
     for(const image of rows){
       const original=image.renderWebGL;
       image.renderWebGL=function(renderer,src,camera,parent){
         original.call(this,renderer,src,camera,parent);
         const p=src.pipeline,end=p.vertexCount*7;
         if(end<42)throw Error('underflow');
         const a=p.vertexViewU32;
         for(let j=0;j<42;j++)buf[j]=a[end-42+j];
         p.vertexCount-=6;
         p.currentBatch.count-=6;
         p.batchSprite(src,camera,parent);
         stats.quads++;
         if(src.alpha<1)stats.faded++;
         if(src.rotation)stats.rotated++;
         if(src.tintTopLeft!==0xffffff)stats.tinted++;
         if(p.name==='M2dWater')stats.water++;
         for(let j=0;j<42;j++)if(buf[j]!==a[end-42+j]){
           stats.mismatches++;
           stats.first??={texture:src.texture.key,j,actual:buf[j],expected:a[end-42+j]};
           break;
         }
       };
     }
     try{
       await step();g.overview(true);await step();await step();
       const cam=scene.cameras.main,alpha=cam.alpha;
       cam.setAlpha(0.61);await step();cam.setAlpha(alpha);
       g.overview(false);await step();
     }finally{for(const img of rows)delete img.renderWebGL}
     return stats;
   },id);
   console.log(id,result.images,result.quads,result.mismatches);
   results.push(result);writeFileSync(resultsDir+'parity.json',JSON.stringify(results,null,1));
   if(!result.images||!result.quads||result.mismatches)throw Error(JSON.stringify(result));
 }
}finally{await browser.close()}
