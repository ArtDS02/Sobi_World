import {_electron as electron} from 'playwright';
import {createServer} from 'vite';
import {readFileSync,writeFileSync,existsSync,mkdirSync,mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join,relative} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=process.cwd(),dir=fileURLToPath(new URL('../',import.meta.url)),out=join(dir,'nen',process.argv[2]||'thu');
mkdirSync(out,{recursive:true});
const entry='/'+relative(root,join(dir,'cong-cu/game.js')).replaceAll('\\','/');
const data=mkdtempSync(join(tmpdir(),'sobi-adv-06-'));
const sample=JSON.parse(readFileSync(join(dir,'nen/mau.json')));
const byKey=new Map(sample.map(x=>[x.tep.slice(0,-4),x]));
const seen=[];
const plug={name:'test-encodings',enforce:'pre',configureServer(v){
 v.middlewares.use((req,res,next)=>{
 const match=req.url.match(/^\/bench\/([oabc])\/(\d+)\/(adv_enemy_\w+)\.(png|webp)$/);
 if(!match)return next();
 const [,tag,index,key,ext]=match,meta=byKey.get(key);
 if(!meta)return next();
 const p=tag==='o'?join(root,'public/assets/props/combat/adventure',meta.k,meta.tep):join(dir,'nen',tag,key+'.'+ext);
 const data=readFileSync(p);
 seen.push([tag,index,key,ext,data.length]);res.setHeader('Content-Type','image/'+ext);res.setHeader('Cache-Control','no-store');res.end(data);
 });
},transform(src,id){
 if(id.endsWith('/battle/BattleScene.ts'))return src.replace('const url = registry.url(id);',`const tag=(window as any).encoding;
 const url = tag && id.startsWith('adv_enemy_')?'/bench/'+tag+'/'+(window as any).pass+'/'+id+(tag==='c'?'.webp':'.png'):registry.url(id);`);
 if(id.endsWith('/battle/battleUnits.ts'))return src.replace('const ready = b.loaded;',`const original=b.loaded;
 const ready=original && (window as any).encoding==='b' ? {...original,foot:original.foot.map(x=>x*(window as any).ratio),cell:original.cell.map((v,i)=>i?Number(v)*(window as any).ratio:v)} : original;`).replace('const p = pose ??','const p = (ready && (window as any).stationary ? null : pose) ??');
 if(id.endsWith('/ui/battleFrames.ts'))return src.replace("if (action === 'idle') return Math.floor", "if ((window as any).stationary && action === 'idle') return 0; if (action === 'idle') return Math.floor");
}};
const server=await createServer({configFile:false,envDir:false,cacheDir:join(dir,'kiem/vite'),server:{host:'127.0.0.1',port:5199,strictPort:true,hmr:false,watch:null},plugins:[plug,{name:'read-combat',enforce:'pre',transform(src,id){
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
const ids=JSON.parse(readFileSync('content/adventure/enemies.json')).enemies.flatMap(e=>e.boss?[e.id,e.id+'_p2']:[e.id]);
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
 const order=['oabc','acob','cbao','boca'];
 const log=[];const names=['mossling','forest_wolf','old_treant'];
 const run=async(k,tag,pass,photo)=>{
 const {side,limit}=sample.find(x=>x.k===k),id='enemy_'+k;
 const at=seen.length;
 await page.evaluate(([encoding,pass,ratio,stationary])=>Object.assign(window,{encoding,pass,ratio,stationary})&&true,[tag,pass,limit/side,photo]);
 const started=await page.evaluate(id=>begin(id,1),id);
 const current=started.unit;
 if(current.size[0]!== (tag==='b'?limit:side)||!seen.slice(at).some(x=>x[2]===current.key&&x[0]===tag))throw Error(JSON.stringify({current,seen:seen.slice(at,at+4)}));
 const item={k,tag,pass,ms:started.ready,first:started.first,box:current.box,files:seen.slice(at)};
 if(photo){
  await page.evaluate(()=>play(550));
  const frame=await page.evaluate(()=>shoot('idle'));item.pose=frame.frame;
  if(!item.pose.key.endsWith('idle_1'))throw Error('idle');
  await page.screenshot({path:join(out,k+'-'+tag+'.png')});
  await page.evaluate(()=>free());
 }
 console.log(k,tag,pass,started.ready,item.files.length);return item;
 };
 for(const k of names)for(const tag of 'oabc')log.push(await run(k,tag,0,true));
 writeFileSync(join(out,'shots.json'),JSON.stringify(log,null,1));
 if(!process.argv.includes('pilot')){
 for(let i=0;i<order.length;i++)for(const k of names)for(const tag of order[i])log.push(await run(k,tag,i+1,false));
 const verified=await page.evaluate(async keys=>{
  window.encoding='c';window.pass=8;
  const s=window.stage;
  for(const key of keys)s.want(key);
  const start=performance.now();
  while(!keys.every(x=>s.textures.exists(x))){if(performance.now()-start>45000)throw Error('textures '+keys.filter(x=>!s.textures.exists(x)).slice(0,3));await new Promise(requestAnimationFrame)}
  return keys.map(name=>[name,s.textures.get(name).getSourceImage().width]);
 },[...byKey.keys()]);
 writeFileSync(join(out,'timing.json'),JSON.stringify({log,verified,seen},null,1));
 }
} catch(e){console.error(e.stack?.slice(0,1050));if(page&&!page.isClosed())await shot('error').catch(()=>{});process.exitCode=1}
finally{await app?.close();await server.close()}