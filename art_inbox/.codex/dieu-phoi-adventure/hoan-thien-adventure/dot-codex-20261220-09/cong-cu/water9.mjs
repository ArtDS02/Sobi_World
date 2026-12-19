import { createServer, normalizePath } from 'vite';
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
import { join,relative,resolve } from 'node:path';
import { readFileSync,writeFileSync } from 'node:fs';

const dir=fileURLToPath(new URL('../',import.meta.url));
const read=p=>JSON.parse(readFileSync(join(dir,p),'utf8'));
const mod=normalizePath(resolve('water-probe.ts'));
const server=await createServer({configFile:false,envDir:false,cacheDir:join(dir,'kiem/water-cache'),server:{host:'127.0.0.1',port:5189,strictPort:true,watch:null,hmr:false},plugins:[{
 name:'water-probe',
 configureServer(s){s.middlewares.use((req,res,next)=>{
   if(req.url==='/probe'){res.setHeader('Content-Type','text/html');return res.end('<script type="module" src="/water-probe.ts"></script>')}
   next();
 })},
 resolveId(id){if(id==='/water-probe.ts')return mod},
 load(id){if(id===mod)return "import * as Phaser from 'phaser';import {WaterLayer} from '/src/areas/adventure/scene/map2d/waterLayer.ts';import {flowAt} from '/src/areas/adventure/logic/map2d/water.ts';window.lib={Phaser,WaterLayer,flowAt};"}
}]});
await server.listen();
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--use-angle=d3d11','--enable-gpu','--force_low_power_gpu']});
const result={};
try{
 const page=await browser.newPage();
 page.on('pageerror',e=>console.error(e.message));
 await page.goto('http://127.0.0.1:5189/probe');
 await page.waitForFunction(()=>!!window.lib);
 for(const {id} of read('geometry.json')){
  const base=id+'/web/',pack=read(base+'scene.json'),water=pack.water;
  if(!water)continue;
  const url='/'+normalizePath(relative(process.cwd(),join(dir,base,pack.files[water.file])));
  result[id]=await page.evaluate(async({water:w,url})=>{
    const {Phaser,WaterLayer,flowAt}=window.lib,side=384;
    const bitmap=new Image();bitmap.src=url;await bitmap.decode();
    const canvas=document.createElement('canvas');canvas.width=w.w;canvas.height=w.h;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(bitmap,0,0);
    const pixels=ctx.getImageData(0,0,w.w,w.h).data;
    const alpha=(x,y)=>x<0||y<0||x>=w.w||y>=w.h?0:pixels[(y*w.w+x)*4+3];
    let best=-1,cx=0,cy=0;
    for(const n of w.cells){
      const x=n%w.cols*w.cell+w.cell/2,y=Math.floor(n/w.cols)*w.cell+w.cell/2;
      let a=0;
      for(let i=-48;i<48;i+=4)for(let j=-48;j<48;j+=4)a+=alpha(x+i,y+j)>=200?1:0;
      const v=flowAt(w,x,y);const quality=a*(Math.hypot(v.x,v.y)>.75?1.35:1);
      if(quality>best){best=quality;cx=x;cy=y;}
    }
    let layer,done;const ready=new Promise(r=>done=r);
    class Probe extends Phaser.Scene{
      preload(){this.load.image('water',url)}
      create(){layer=new WaterLayer(this,'water',{...w,x:side/2-cx,y:side/2-cy});done()}
      update(){layer?.frame(0,false)}
    }
    const game=new Phaser.Game({type:Phaser.WEBGL,width:side,height:side,banner:false,backgroundColor:'#443848',scene:Probe,render:{preserveDrawingBuffer:true},audio:{noAudio:true}});
    await Promise.race([ready,new Promise((_,reject)=>setTimeout(()=>reject(Error('Không nạp được lớp nước')),9000))]);
    const sample=document.createElement('canvas');sample.width=sample.height=side;
    const c=sample.getContext('2d',{willReadFrequently:true});
    async function frame(ms){
      layer.setMode(ms);
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
      c.drawImage(game.canvas,0,0);return c.getImageData(0,0,side,side).data;
    }
    const a=await frame(0),b=await frame(250);
    let core=0,outer=0,total=0,rim=0,n=0;
    const cells=new Float64Array(64),hits=new Uint32Array(64);
    function delta(a,b,i){return (Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]))/765}
    for(let y=0;y<side;y++)for(let x=0;x<side;x++){
      const i=(y*side+x)*4,k=Math.floor(x/48)+Math.floor(y/48)*8;
      const px=x+cx-side/2,py=y+cy-side/2,al=alpha(px,py),d=delta(a,b,i);
      if(al>=200){core+=d;total++;cells[k]+=d;hits[k]++}
      else if(al===0){
        let near=false;
        for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++)if(alpha(px+u,py+v)>8)near=true;
        if(!near)outer+=Number(d>0);else {n++;rim+=d}
      }
    }
    const diff=Math.max(...cells.map((m,i)=>hits[i]>=96?m/hits[i]:0));
    const series=[];let prev=await frame(7700);const frames=[prev];
    for(let i=1;i<=12;i++){
      const next=await frame(7700+i*50);let d=0;
      for(let j=0;j<next.length;j+=16)d+=delta(next,prev,j);
      frames.push(next);series.push(+d.toFixed(3));prev=next;
    }
    const start=await frame(8000);
    const loop=a.every((v,i)=>start[i]===v);
    const v=flowAt(w,cx,cy);
    // Use temporal residuals to exclude the fixed bank. Pool correlations over all twelve 50 ms intervals.
    const shades=frames.map(buf=>{
      const out=new Float32Array(side*side);
      for(let i=0;i<out.length;i++)out[i]=.2126*buf[4*i]+.7152*buf[4*i+1]+.0722*buf[4*i+2];
      return out;
    });
    const mean=new Float32Array(side*side);
    for(const l of shades)for(let i=0;i<l.length;i++)mean[i]+=l[i]/shades.length;
    for(const l of shades)for(let i=0;i<l.length;i++)l[i]-=mean[i];
    const samples=[];let ex=0,ey=0;
    for(let y=120;y<264;y+=4)for(let x=120;x<264;x+=4){
      const u=x+cx-side/2,t=y+cy-side/2;
      if(alpha(u,t)<200)continue;
      const f=flowAt(w,u,t);ex+=f.x;ey+=f.y;samples.push(y*side+x);
    }
    const grid=new Float64Array(19*19);let score=-1,dx=0,dy=0;
    for(let i=-9;i<=9;i++)for(let j=-9;j<=9;j++){
      const offset=i+j*side;let ab=0,aa=0,bb=0;
      for(let k=0;k+1<shades.length;k++){
        const p=shades[k],q=shades[k+1];
        for(let n=0;n<samples.length;n++){
          const l=samples[n],x=p[l],y=q[l+offset];ab+=x*y;aa+=x*x;bb+=y*y;
        }
      }
      const match=ab/Math.sqrt(aa*bb);
      grid[19*(j+9)+i+9]=match;
      if(match>score){score=match;dx=i;dy=j}
    }
    const cos=(ex*dx+ey*dy)/(Math.hypot(ex,ey)*Math.hypot(dx,dy));
    // An integer offset of one pixel loses most of the direction information. Retain the raw result as well.
    const peak=19*(dy+9)+dx+9;
    function interpolate(step){
      const left=grid[peak-step],right=grid[peak+step],curvature=2*score-left-right;
      return curvature>0?(right-left)/(2*curvature):0;
    }
    const fx=dx+(Math.abs(dx)<9?interpolate(1):0),fy=dy+(Math.abs(dy)<9?interpolate(19):0);
    const subpixel=(ex*fx+ey*fy)/(Math.hypot(ex,ey)*Math.hypot(fx,fy));
    game.destroy(true);
    return {cx,cy,v,dx,dy,cos,fx,fy,subpixel,score,samples:samples.length,diff:+diff.toFixed(5),corePixels:total,outer,rimShare:n&&core?rim*total/(n*core):null,loop,series};
  },{water,url});
  const r=result[id];console.log(id,r.diff,r.outer,r.loop);
  writeFileSync(join(dir,'kiem/water-motion.json'),JSON.stringify(result,null,1));
 }
}finally{await browser.close();await server.close()}
