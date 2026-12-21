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
  const points=JSON.parse(readFileSync(dir+'../dot-codex-20261220-13/final/frames-browser-high-1.json')).rows.find(x=>x.id===id).tests;
  const row=await page.evaluate(async({id,points})=>{
    const scene=window.qa.scene(),game=scene.game,renderer=game.renderer,gl=renderer.gl,cam=scene.cameras.main;
    const images=scene.children.list.filter(c=>c.constructor.name==='PackImage');
    const proto=Object.getPrototypeOf(images[0]),fast=proto.renderWebGL,standard=Object.getPrototypeOf(proto).renderWebGL,normal=Object.getPrototypeOf(proto).willRender,cull=proto.willRender;
    if(!Object.hasOwn(proto,'willRender'))throw Error('unchanged');
    const water=scene.children.list.find(c=>c.constructor.name==='WaterBatch');
    const fastWater=water?.renderWebGL;
    const refs=[];
    if(water){
      const {waterCells}=await import('/src/areas/adventure/logic/map2d/water.ts');
      const cells=waterCells(scene.mapRenderer.active.pack.water);
      if(cells.length!==water.tiles.length)throw Error('water count');
      for(const c of cells){
        const frame='ref'+c.index;
        water.texture.add(frame,0,c.fx,c.fy,c.w,c.h);
        refs.push(scene.make.image({x:c.x,y:c.y,key:water.texture.key,frame,add:false}).setOrigin(0).setPipeline(water.pipeline.name).setTint(...c.tints));
      }
    }
    function reference(renderer,src,cam){
      for(const img of refs)standard.call(img,renderer,img,cam);
    }
    const buf=()=>new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4);
    const a=buf(),b=buf(),control=buf(),v=new Uint32Array(a.buffer),w=new Uint32Array(b.buffer);
    const draw=target=>{
      renderer.preRender();game.scene.render(renderer);renderer.postRender();
      gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,target);
    };
    const results=[];
    const masks=scene.mapRenderer.active.view.alphas.masks;
    const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true});
    let pixels=0,checked=0;
    for(const [key,mask] of masks){
      if(!mask)continue;
      canvas.width=mask.w;canvas.height=mask.h;
      ctx.drawImage(scene.textures.get(key).getSourceImage(),0,0);
      const rgba=ctx.getImageData(0,0,mask.w,mask.h).data;
      if(mask.a.length*4!==rgba.length)throw Error('mask size');
      for(let i=0;i<mask.a.length;i++)if(mask.a[i]!==rgba[i*4+3])throw Error('wrong alpha '+id+' '+key);
      checked++;pixels+=mask.a.length;
    }
    canvas.width=0;

    const xs=points.filter(p=>!p.whole).sort((a,b)=>a.x+a.y-b.x-b.y);
    for(const p of [xs[0],xs[xs.length>>1],xs.at(-1),{...xs[0],whole:true}]){
      window.map2dGame.overview(!!p.whole);window.map2dGame.place(p.x,p.y);
      await new Promise(done=>game.events.once('postrender',done));
      try{
        proto.willRender=normal;proto.renderWebGL=standard;
        if(water)water.renderWebGL=reference;draw(control);draw(a);
        proto.willRender=cull;proto.renderWebGL=fast;
        if(water)water.renderWebGL=fastWater;draw(b);
        let different=0,skipped=0,controlDiff=0,max=0,controlMax=0;
        for(let k=0;k<a.length;k++){
          if(a[k]!==control[k]){controlDiff++;controlMax=Math.max(controlMax,Math.abs(a[k]-control[k]))}
          if(a[k]!==b[k])max=Math.max(max,Math.abs(a[k]-b[k]));
        }
        for(let i=0;i<v.length;i++)if(v[i]!==w[i])different++;
        for(const img of images)if(normal.call(img,cam)&&!cull.call(img,cam)){
          const bounds=img.getBounds(),m=cam.matrix;
          const left=m.getX(bounds.x-cam.scrollX,bounds.y-cam.scrollY);
          const top=m.getY(bounds.x-cam.scrollX,bounds.y-cam.scrollY);
          const right=m.getX(bounds.right-cam.scrollX,bounds.bottom-cam.scrollY);
          const bottom=m.getY(bounds.right-cam.scrollX,bounds.bottom-cam.scrollY);
          if(right>=cam.x&&bottom>=cam.y&&left<=cam.x+cam.width&&top<=cam.y+cam.height)throw Error('visible '+id);
          skipped++;
        }
        const colors=new Set();for(let i=0;i<v.length;i+=353)colors.add(v[i]);
        if(colors.size<30)throw Error('blank '+id+' '+colors.size);
        results.push({x:p.x,y:p.y,overview:!!p.whole,skipped,different,max,controlDiff,controlMax,pixels:v.length});
      }finally{if(water)water.renderWebGL=fastWater;proto.willRender=cull;proto.renderWebGL=fast}
    }
    window.map2dGame.overview(false);
    for(const img of refs)img.destroy();return {id,water:refs.length,images:images.length,checked,pixels,results};
  },{id,points});
  rows.push(row);writeFileSync(dir+'control.json',JSON.stringify(rows));
  if(row.results.some(r=>r.max>2))console.log('diff',row);
 }
 console.log('done',rows.length);
}finally{await browser.close()}
