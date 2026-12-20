import {chromium} from 'playwright';import fs from 'node:fs';
const j=process.argv[2],b=j.slice(0,-2)+'10',w=j.slice(0,-2)+'09';
const r=f=>JSON.parse(fs.readFileSync(f));
const maps=r(b+'/catalog.json').maps,order=[];
for(const m of maps)for(const [x,y,c] of m.cells)if(!c)order.push([m.id,x,y]);
fs.writeFileSync(j+'/order.json',JSON.stringify(order));
const br=await chromium.launch({channel:'msedge',headless:true});const p=await br.newPage();
await p.evaluate(()=>{window.c=Array.from({length:4},()=>{const e=document.createElement('canvas');e.width=1240;e.height=1125;return e.getContext('2d')})});
for(const m of r('content/adventure/maps.json').maps){
 if(!order.some(a=>a[0]===m.id))continue;
 await p.evaluate(async({m,order,url})=>{let img=new Image();img.src=url;await img.decode();
 const a=img.width/m.cols,b=img.height/m.rows;
 order.forEach(([k,x,y],i)=>{if(k!==m.id)return;const ctx=c[Math.floor(i/300)],l=(i%20)*62,t=Math.floor(i%300/20)*75;
 ctx.drawImage(img,(x-.25)*a,(y-.25)*b,a*1.5,b*1.5,l,t,60,60);ctx.strokeStyle='#ff78dfbb';ctx.strokeRect(l+9.5,t+9.5,41,41);ctx.font='12px Arial';ctx.fillStyle='white';ctx.fillText(i,l+16,t+72)})},{m,order,url:'data:image/webp;base64,'+fs.readFileSync(w+'/'+m.id+'/web/nen.webp').toString('base64')});
}
for(let i=0;i<4;i++)fs.writeFileSync(j+'/cells'+i+'.jpg',Buffer.from(await p.evaluate(i=>c[i].canvas.toDataURL('image/jpeg',.94).split(',')[1],i),'base64'));await br.close()
