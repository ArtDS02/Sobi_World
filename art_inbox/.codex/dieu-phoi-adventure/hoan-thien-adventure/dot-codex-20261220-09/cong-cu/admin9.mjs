import {createServer} from 'vite';
import {chromium} from 'playwright';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
const dir=fileURLToPath(new URL('../',import.meta.url));
const server=await createServer({configFile:'vite.admin.config.ts',envDir:false,server:{open:false,strictPort:true,watch:null,port:5175}});
await server.listen();
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']});
const base='http://localhost:5175/admin.html#/adventure-review/';
const page=await browser.newPage({viewport:{width:1680,height:1080},acceptDownloads:true});
const issues=[];
page.setDefaultTimeout(80000);
page.on('pageerror',e=>issues.push(e.message.slice(0,160)));
page.on('response',r=>{if(r.status()>=400&&!r.url().includes('favicon'))issues.push(r.status()+' '+r.url().slice(-90))});
await page.route('**/__admin/saves**',r=>r.abort());
const votes={};
await page.route('**/__admin/adventure/review',route=>{
 const req=route.request();
 if(req.method()==='POST'){
  const input=req.postDataJSON();votes[input.key]=input.value;
 }
 return route.fulfill({json:votes});
});
try{
 await page.goto(base+'maps/map_forest_edge');
 await page.waitForSelector('.ar-stage[data-ready]');
 const count=()=>page.locator('.ar-list a').count();
 assert.equal(await count(),41);
 await page.keyboard.down('d');await page.waitForTimeout(830);await page.keyboard.up('d');
 const board=page.locator('.ar-stage');
 const pos=await board.getAttribute('data-walk');
 assert(pos&&pos!==await board.getAttribute('data-spawn'));
 await page.screenshot({path:join(dir,'maps-ui.jpg'),quality:92});
 await page.locator('.ar-points').selectOption('4');
 assert.equal(await board.getAttribute('data-point'),'4');
 await page.locator('.ar-layers input').first().check();
 await page.locator('.ar-feedback textarea').fill('Kiểm phiếu thử');
 await page.locator('.ar-vote button').first().click();
 await page.waitForFunction(()=>document.querySelector('.ar-saved')?.textContent==='Đã lưu');
 await page.reload();
 await page.waitForSelector('.ar-stage[data-ready]');
 assert.equal(await page.locator('.ar-feedback textarea').inputValue(),'Kiểm phiếu thử');
 await page.locator('.ar nav a').last().click();await page.waitForSelector('.ar-stage[data-ready*="enemy_"]');
 assert.equal(await count(),81);
 await page.locator('select[aria-label="Gameplay"]').selectOption('Chưa có gameplay');
 assert.equal(await count(),48);
 await page.locator('select[aria-label="Gameplay"]').selectOption('');
 await page.locator('.ar-act').selectOption('enemy_mossling/ultimate');
 await page.waitForSelector('.ar-stage[data-ready="enemy_mossling/ultimate"]');
 await page.locator('select[aria-label="Tốc độ"]').selectOption('0.25');
 await page.locator('.ar-controls button').getByText('Ô 2').click();
 await page.locator('select[aria-label="Nền trận"]').selectOption({index:9});await page.waitForTimeout(900);
 await page.screenshot({path:join(dir,'actions-ui.jpg'),quality:92});
 await page.locator('.ar-vote button').last().click();
 await page.waitForTimeout(400);
 assert.equal(votes['enemy_mossling/ultimate'].status,'fix');
 const dl=page.waitForEvent('download');await page.locator('.ar-export').click();assert.equal((await dl).suggestedFilename(),'feedback.json');
 await page.goto(base+'species/enemy_old_treant/enemy_old_treant_p2/cast');
 await page.waitForSelector('.ar-stage[data-ready="enemy_old_treant_p2/cast"]');
 console.log('OK',pos,Object.keys(votes),issues);
 writeFileSync(join(dir,'admin-test.json'),JSON.stringify({votes,issues,pos}));
}catch(e){console.error(e.message,issues,await page.locator('body').innerText().then(s=>s.slice(-300)));await page.screenshot({path:join(dir,'admin-error.jpg')});process.exitCode=1}
finally{await browser.close();await server.close()}
