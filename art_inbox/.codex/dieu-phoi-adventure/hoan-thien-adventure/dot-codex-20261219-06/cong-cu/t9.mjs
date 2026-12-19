import { chromium } from 'playwright';
import {readFileSync,writeFileSync,readdirSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
const dir=fileURLToPath(new URL('../tran/sua4/',import.meta.url)),groups=[];
for(const k of readdirSync(dir).filter(x=>existsSync(join(dir,x,'do.json')))){
 const data=JSON.parse(readFileSync(join(dir,k,'do.json')));
 for(let j=0;j<data.length;j+=4){
 const cells=data.slice(j,j+4);groups.push({k,action:cells[0].hanh_dong,images:cells.map(e=>'data:image/png;base64,'+readFileSync(join(e.sau?join(dir,k):'art_inbox/.codex/sobi-monsters/ket-qua/'+(k.startsWith('guard')?'10':'04')+'/'+k,'cat',e.tep)).toString('base64'))})
 }}
const browser=await chromium.launch({channel:'msedge',headless:true});
try{
 const page=await browser.newPage({viewport:{width:1100,height:450}});
 await page.setContent('<body style="margin:0"><canvas width=1100 height=450></canvas>');
 const runs=await page.evaluate(async gs=>{
 const c=document.querySelector('canvas'),g=c.getContext('2d',{willReadFrequently:true}),log=[];
 for(const e of gs)e.imgs=await Promise.all(e.images.map(async src=>{const i=new Image;i.src=src;await i.decode();return i}));
 for(const fps of [8,4]){
 let start=performance.now(),frames=[];
 for(let i=0;i<12;i++){
 while(performance.now()<start+i*1000/fps)await new Promise(requestAnimationFrame);
 let checks=[];
 gs.forEach((e,j)=>{
 const im=e.imgs[i%4],s=im.width,x=220*j,y=s===512?492:960;
 for(let b=0;b<2;b++){
 const top=225*b;g.fillStyle=b?'#fff7df':'#8f1730';g.fillRect(x,top,220,225);
 g.drawImage(im,x,top,220,220);g.fillStyle='#22a995';g.fillRect(x,top+Math.round(220*y/s),220,1);
 g.fillStyle=b?'#111':'#fff';g.fillText(e.k+' '+e.action+' '+fps+' Hz',x+3,top+10);
 }
 const a=g.getImageData(x,0,220,450).data;let h=0;
 for(let t=0;t<a.length;t+=4)h=(Math.imul(h,31)+a[t]+257*a[t+1]+66049*a[t+2])|0;
 checks.push(h);
 });
 await new Promise(requestAnimationFrame);
 frames.push({i:i%4+1,t:performance.now()-start,checks,img:i<4?c.toDataURL('image/jpeg',.95):null});
 }
 await new Promise(r=>setTimeout(r,1000/fps));log.push({fps,frames})
 }return log
 },groups)
 for(const run of runs)for(const [i,f] of run.frames.entries()){
 if(f.img)writeFileSync(join(dir,run.fps+'-'+f.i+'.jpg'),Buffer.from(f.img.split(',')[1],'base64'));delete f.img;
 if(String(f.checks)!==String(run.frames[i%4].checks))throw Error('flicker');
 }
 writeFileSync(join(dir,'t9.json'),JSON.stringify({actions:groups.map(g=>g.k+'/'+g.action),runs},null,2));
}finally{await browser.close()}