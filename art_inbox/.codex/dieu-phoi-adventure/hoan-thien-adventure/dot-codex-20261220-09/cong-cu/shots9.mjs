import {chromium} from 'playwright';
import {readFileSync,existsSync,writeFileSync,mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
const dir=fileURLToPath(new URL('../',import.meta.url)),args=process.argv.slice(2),official=args.includes('official');
const catalog=JSON.parse(readFileSync(join(dir,'catalog.json'),'utf8'));
const server=official?null:(await import('./preview9.mjs')).default;
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--disable-background-timer-throttling','--enable-unsafe-swiftshader']});
let page;
try{
 for(const id of (args.includes('all')?catalog.maps.map(x=>x.id):args.filter(x=>x!=='official'))){
  const subject=id.startsWith('enemy_'),folder=join(dir,id,'web/captures');
  if(!subject)mkdirSync(folder,{recursive:true});
  page=await browser.newPage({viewport:{width:1700,height:1100}});
  page.on('pageerror',e=>console.log('page',e.message.slice(0,290)));
  page.on('response',r=>{if(r.status()>=400&&!r.url().includes('/captures/'))console.log('http',r.status(),r.url().slice(-100))});
  page.on('console',m=>{if(m.type()==='error'&&!m.text().includes('404'))console.log(m.text().slice(0,180))});
  const base=official?'http://localhost:5175/admin.html':'http://127.0.0.1:5196/proof';
  await page.goto(base+'#/adventure-review/'+(subject?'species/':'maps/')+id);
  await page.waitForSelector('.ar-stage[data-ready]',{timeout:45000});
  await page.waitForTimeout(600);
  if(subject){
   await page.evaluate(()=>{const s=document.querySelector('.ar-act');s.value=s.options[0].value.split('/')[0]+'/cast';s.dispatchEvent(new Event('change'));});
   await page.waitForTimeout(650);
   await page.screenshot({path:join(dir,'species.jpg'),quality:88});await page.close();continue;
  }
  const n=await page.locator('.ar-points option').count();
  const move=await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>r(document.querySelector('.ar-line')?.textContent))));
  console.log(id,n,move);
  if(!args.includes('all')&&args.length===1)await page.screenshot({path:join(dir,'preview.jpg'),quality:88});
  for(let i=0;i<n;i++){
    const path=join(folder,i+'.webp');
    if(existsSync(path)&&!process.env.SOBI_RELIGHT)continue;
    const data=await page.evaluate(async i=>{
      const s=document.querySelector('.ar-points');
      s.selectedIndex=i;s.dispatchEvent(new Event('change'));
      const start=performance.now();
      for(let pass=0;pass<2||performance.now()-start<(s.options[i].text.includes("cover_")?580:70);pass++)await new Promise(requestAnimationFrame);
      return document.querySelector('.ar-stage canvas').toDataURL('image/webp',.9).split(',')[1]
    },i);
    const bytes=Buffer.from(data,'base64');
    if(bytes.length<2500)throw Error('empty '+i);
    writeFileSync(path,bytes);
  }
  await page.close();
 }
} catch(e){console.log(e.message,await page?.locator('body').innerText().then(s=>s.slice(-470)));process.exitCode=1}
finally{await browser.close();await server?.close()}
