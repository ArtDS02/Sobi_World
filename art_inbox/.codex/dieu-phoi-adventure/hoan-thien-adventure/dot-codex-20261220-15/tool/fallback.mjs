import {chromium} from 'playwright';
import {writeFileSync} from 'node:fs';
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--force_high_performance_gpu','--enable-gpu','--use-angle=d3d11','--ignore-gpu-blocklist']});
const cases=[];
try{
 const page=await browser.newPage({viewport:{width:1600,height:900}});
 page.on('pageerror',e=>{throw e});
 await page.goto('http://127.0.0.1:5193/index.html?dev&m2d&adventureReview=map_forest_edge');
 await page.waitForFunction(()=>window.map2dGame?.state()?.active,null,{timeout:60000});
 const id='map_coast_whirl';
 for(const fault of ['missing','slow','normal']){
   let unblock;
   const gate=new Promise(r=>unblock=r);
   const route='**/'+id+'/web/scene*.json';
   await page.route(route,async r=>{
     if(fault==='missing')return r.fulfill({status:404,body:'{}'});
     if(fault==='slow')await gate;
     return r.continue();
   });
   await page.evaluate(id=>window.qa.jump(id).then(()=>null),id);
   const check=async kind=>page.waitForFunction(({kind,id})=>{
     const a=window.qa.scene().mapRenderer;
     return a.map?.id===id&&a.ready()&&(kind==='classic'?a.active===a.classic:window.map2dGame.state().mapId===id&&window.map2dGame.state().active);
   },{kind,id},{timeout:12000});
   if(fault!=='normal')await check('classic');
   unblock();
   if(fault!=='missing')await check('layered');
   const result=await page.evaluate(()=>{
     const h=document.querySelector('.adventure-explore__where');
     const quick=()=>h.parentElement.querySelector('button[aria-pressed]');
     const before=quick().ariaPressed;
     const root=h.parentElement;
     quick().click();
     if(root.querySelector('button[aria-pressed]').ariaPressed===before)throw Error('quick');
     root.querySelector('button[aria-pressed]').click();
     if(root.querySelector('button[aria-pressed]').ariaPressed!==before)throw Error('restore');
     const a=window.qa.scene().mapRenderer;
     return {classic:a.active===a.classic,ready:a.ready(),quick:true};
   });
   cases.push({fault,...result});
   await page.unroute(route);
   await page.evaluate(()=>window.qa.jump('map_forest_edge').then(()=>null));
   await page.waitForFunction(()=>window.map2dGame.state().mapId==='map_forest_edge'&&window.map2dGame.state().active);
 }
 console.log(cases);
 writeFileSync(new URL('../fallback.json',import.meta.url),JSON.stringify(cases));
}finally{await browser.close()}
