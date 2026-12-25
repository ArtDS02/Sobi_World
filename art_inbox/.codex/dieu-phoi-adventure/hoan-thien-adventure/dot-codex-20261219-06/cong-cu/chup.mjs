import { chromium } from 'playwright';
import { createServer } from 'vite';
import { readFileSync,writeFileSync,existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join,relative } from 'node:path';
const base=fileURLToPath(new URL('../', import.meta.url));
const out=join(base,'tran',process.argv[2]);
const profiles=JSON.parse(readFileSync(join(out,'plan.json'))).profiles;
const entry='/'+relative(process.cwd(),join(base,'cong-cu/san.js')).replaceAll('\\','/');
const server=await createServer({configFile:false,envDir:false,appType:'custom',cacheDir:join(base,'kiem/.vite'),server:{host:'127.0.0.1',port:5198,strictPort:true,hmr:false,watch:null},optimizeDeps:{noDiscovery:true,include:['phaser','three','zod','zod/v4','three/examples/jsm/utils/BufferGeometryUtils.js']}});
server.middlewares.use((req,res,next)=>{
 if(req.url!=='/')return next();
 res.setHeader('Content-Type','text/html');
 res.end('<!doctype html><style>body{margin:0;background:#26333f}</style><script type="module" src="'+entry+'"></script>');
});
let browser;
try{
 await server.listen();
 browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-unsafe-swiftshader']});
 const page=await browser.newPage({viewport:{width:1030,height:2870}});
 page.on('pageerror', e=>console.error('page',e));
 page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,240))});
 page.on('response',r=>{if(r.status()>=400)console.log(r.status(),r.url().slice(0,220))});
 await page.goto(server.resolvedUrls.local[0]);
 await page.waitForFunction(()=>window.audit,{},{timeout:30000});
 for(const [art,profile] of Object.entries(profiles)){
  if(process.argv.includes('--resume')&&existsSync(join(out,art+'.json')))continue;
  const data=await page.evaluate(([a,p])=>window.audit(a,p),[art,profile]);
  const bin=await page.locator('canvas').first().screenshot({type:'jpeg',quality:93});
  writeFileSync(join(out,art+'.jpg'),bin);
  writeFileSync(join(out,art+'.json'),JSON.stringify(data,null,2));
  console.log(art,data.frames.length,data.points,data.maxError,data.fps);
 }
}finally{await browser?.close();await server.close()}
