import {_electron as electron} from 'playwright';
import {createServer} from 'vite';
import {readFileSync,writeFileSync,existsSync,mkdirSync,mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,relative} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=process.cwd(),dir=fileURLToPath(new URL('../',import.meta.url)),out=join(dir,'tran',process.argv[2]||'thu');
mkdirSync(out,{recursive:true});
const entry='/'+relative(root,join(dir,'cong-cu/game.js')).replaceAll('\\','/');
const data=mkdtempSync(join(tmpdir(),'sobi-adv-06-'));
const plan=JSON.parse(readFileSync(join(dir,'tran/bo4/plan.json')));
const files=new Map(plan.files.map(([s,t])=>['/'+t.slice(7),s]));
const registry=JSON.parse(readFileSync('public/assets/manifest/assets.json'));
for(const path of files.keys())if(!registry.props.some(e=>e.asset===path.slice(8)))registry.props.push({id:path.split('/').at(-1).slice(0,-4),status:'production',asset:path.slice(8)});
const server=await createServer({configFile:false,envDir:false,cacheDir:join(dir,'kiem/vite'),server:{host:'127.0.0.1',port:5199,strictPort:true,hmr:false,watch:null},plugins:[{name:'dry-q4',enforce:'pre',configureServer(server){server.middlewares.use((req,res,next)=>{
 const path=req.url.split('?')[0];
 if(path==='/assets/manifest/assets.json'){res.setHeader('Content-Type','application/json');res.end(JSON.stringify(registry));return}
 if(files.has(path)){res.setHeader('Content-Type','image/png');res.end(readFileSync(files.get(path)));return}next();
})},load(id){if(id.endsWith('/battleDrawings.json'))return JSON.stringify({...JSON.parse(readFileSync(id)),...plan.profiles})}},{name:'read-combat',enforce:'pre',transform(src,id){
 if(id.endsWith('/adventure/ui/adventureUi.ts'))return src.replace('const world = (): WorldSave | null =>','const world = (): WorldSave | null => (window as any).temp ??').replace('const off = d.world.subscribe(render);','Object.assign(window,{fresh:world,refresh:render});const off = d.world.subscribe(render);');
 if(id.endsWith('/vfx3d/stage3d.ts'))return src.replace('unproject(this.cam);','unproject(this.cam); const check=emission.clone().project(this.cam); (window as any).projection?.push(Math.hypot((check.x+1)*width/2-spot.x,(1-check.y)*height/2-spot.y));');
 if(id.endsWith('/battle/BattleScene.ts'))return src.replace('ensureFxTextures(this);','(window as any).stage=this;ensureFxTextures(this);');
 if(id.endsWith('/ui/battleFrames.ts'))return src.replace('if (!profile', 'if ((window as any).oldFrames || !profile');
}}]});
const save=join(data,'saves','save.json');let app,page;
async function launch(dev){
 const env={...process.env,UNIN_USER_DATA:data};delete env.UNIN_DEV_URL;delete env.UNIN_DEV_QUERY;
 if(dev)env.UNIN_DEV_URL=server.resolvedUrls.local[0];
 app=await electron.launch({args:[root,'--force-device-scale-factor=1','--disable-background-timer-throttling','--disable-renderer-backgrounding'],cwd:root,env,timeout:60000});
 page=await app.firstWindow({timeout:60000});page.setDefaultTimeout(50000);
 page.on('pageerror',e=>console.error('page',e.stack?.slice(0,650)));page.on('console',m=>{if(m.type()==='error')console.log('error',m.text().slice(0,210))});
 if(dev)await page.setViewportSize({width:1920,height:1080});
 await page.locator('.plazabar__dock').waitFor();console.log('ready',dev);
}
const shot=name=>page.screenshot({path:join(out,name+'.jpg'),type:'jpeg',quality:95,timeout:10000});
const ids=JSON.parse(readFileSync('content/adventure/enemies.json')).enemies.filter(e=>e.art!=='enemy_shadow_priest').flatMap(e=>e.boss?[e.id,e.id+'_p2']:[e.id]);
try{
 await server.listen();await launch(false);await app.close();app=null;
 const seeded=JSON.parse(readFileSync(save));seeded.progression.areas.sobi_farm={xp:100000};seeded.wallet.coins=20000;seeded.settings.tutorialDone=true;writeFileSync(save,JSON.stringify(seeded));
 await launch(true);
 const box=await page.locator('.app__stage canvas').first().boundingBox(),zoom=Math.min(box.width/1932,box.height/900);
 await page.mouse.click(box.x+box.width/2-666*zoom,box.y+box.height/2-70*zoom);
 await page.getByRole('button',{name:'Nhận heo phiêu lưu đầu tiên'}).click();
 await page.locator('.adventure-ui__fighter-pick').first().click();
 await page.getByRole('button',{name:/Lên đường/}).click();
 await page.locator('.adventure-explore').waitFor();
 await page.waitForFunction(()=>window.fresh&&window.stage);
 await page.evaluate(async url=>{await import(url)},entry);
 console.log('bắt đầu');
 for(const label of (process.argv.slice(3).length?process.argv.slice(3):ids)){
  const id=label.replace(/_p2$/,''),phase=label.endsWith('_p2')?2:1;if(existsSync(join(out,label+'.json')))continue;
  try{
   let item={};item.old=await page.evaluate(([id,p])=>begin(id,p,true),[id,phase]);
   await page.waitForTimeout(230);await shot(label+'-old');
   item.now=await page.evaluate(([id,p])=>begin(id,p),[id,phase]);
   console.log(id,item.now.unit.key,item.now.unit.box,item.now.skills);
   await page.evaluate(()=>play());
   for(const k of ['idle','cast','hurt']){
    item[k]=await page.evaluate(t=>shoot(t),k);await shot(label+'-'+k);
    await page.evaluate(()=>free());if(k==='cast')await page.evaluate(()=>play(720));
   }
   item.check=await page.evaluate(()=>finish());
   writeFileSync(join(out,label+'.json'),JSON.stringify(item,null,2));
   console.log('ok',id,item.cast.frame.key,item.check.fps,item.check.flashes.length);
  }catch(e){console.error('problem',id,e.message.slice(0,420));console.log(JSON.stringify(await page.evaluate(()=>diag())).slice(0,1020));await shot(label+'-error');await page.evaluate(()=>free());if(process.argv[2]==='thu')throw e}
 }
} catch(e){console.error(e.stack?.slice(0,1050));if(page&&!page.isClosed())await shot('error').catch(()=>{});process.exitCode=1}
finally{await app?.close();await server.close()}