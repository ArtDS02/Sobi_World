import {chromium} from 'playwright';
import {writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const dir=fileURLToPath(new URL('../',import.meta.url));
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-gpu','--use-angle=d3d11','--force_high_performance_gpu']});
try{
 const page=await browser.newPage({viewport:{width:1600,height:900}});
 await page.goto('http://127.0.0.1:5193/index.html?dev&m2d&adventureReview=map_forest_hollow',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>window.map2dGame?.state().active && !window.map2dGame.state().warmLeft,null,{timeout:60000});
 const result=await page.evaluate(async()=>{
   const s=window.qa.scene(), game=s.game, cam=s.cameras.main;
   const groups=s.children.list.filter(o=>o.list?.some(c=>c.texture?.key?.includes('label-glass')));
   if(!groups.length)throw Error('no labels');
   const box=groups.find(o=>o.list.filter(c=>c.texture?.key?.includes('label-glass')).length===2)||groups[0];
   game.loop.sleep();
   const cx=game.canvas.width>>1,cy=game.canvas.height>>1;
   const w=440,h=140;
   const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h*2;
   const ctx=canvas.getContext('2d',{willReadFrequently:true});
   box.setVisible(true).setPosition(cam.worldView.centerX,cam.worldView.centerY);
   function draw(row){
     game.renderer.preRender();game.scene.render(game.renderer);game.renderer.postRender();
     ctx.drawImage(game.canvas,cx-w/2,cy-100,w,h,0,row*h,w,h);
   }
   draw(1);
   const images=box.list.filter(c=>c.texture?.key?.includes('label-glass'));
   const keys=[];
   for(const img of images){
     const i=box.getIndex(img),w=img.displayWidth-2,h=img.displayHeight-2,r=h===20?9:10;
     keys.push(img.texture.key);
     const g=s.make.graphics({},false).fillStyle(0x1c1624,0.78).lineStyle(1,0xffecc8,0.22);
     g.fillRoundedRect(img.x+1,img.y+1,w,h,r).strokeRoundedRect(img.x+1,img.y+1,w,h,r);
     img.setVisible(false);box.addAt(g,i);
   }
   draw(0);
   const a=ctx.getImageData(0,0,w,h).data,b=ctx.getImageData(0,h,w,h).data;
   let changed=0,peak=0;
   for(let i=0;i<a.length;i+=4){
     const d=Math.max(...[0,1,2].map(j=>Math.abs(a[i+j]-b[i+j])));
     if(d>5)changed++;peak=Math.max(peak,d);
   }
   return {keys,changed,peak,zoom:cam.zoom,png:canvas.toDataURL().split(',')[1]};
 });
 const {png,...numbers}=result;console.log(numbers);
 writeFileSync(dir+'label.png',Buffer.from(png,'base64'));
 writeFileSync(dir+'label.json',JSON.stringify(numbers,null,2));
}finally{await browser.close()}
