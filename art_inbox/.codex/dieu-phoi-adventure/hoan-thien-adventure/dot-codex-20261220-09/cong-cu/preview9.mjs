import {createServer,normalizePath} from 'vite';
import {resolve,relative,join} from 'node:path';
import {existsSync, readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const d=fileURLToPath(new URL('../',import.meta.url)),draft=join(d,'draft'),root=process.cwd();
function staged(id){
 if(existsSync(id))return;
 if(!id||!id.startsWith(normalizePath(root)+'/'))return;
 const key=relative(root,id);
 return ['C','D'].map(x=>join(draft,x,key)).find(x=>existsSync(x));
}
const server=await createServer({configFile:false,envDir:false,cacheDir:join(d,'temp/review'),server:{host:'127.0.0.1',port:5196,strictPort:true,hmr:false,watch:null},plugins:[{
 name:'preview',enforce:'pre',
 configureServer(s){
  s.middlewares.use((req,res,next)=>{
   const u=req.url?.split('?')[0];
   if(u==='/__admin/adventure/review'){res.setHeader('Content-Type','application/json');return res.end('{}')}
   if(u==='/proof'){res.setHeader('Content-Type','text/html;charset=UTF-8');return res.end('<html><head><meta charset="utf-8"></head><body><main style="max-width:1450px;margin:auto"></main><script type="module" src="/trial.ts"></script></body></html>')}
   if(/^\/assets\/props\/combat\/adventure\/spells\/adv_spell_[a-z]+\.png$/.test(u)){
    res.setHeader('Content-Type','image/png');return res.end(readFileSync(join(root,'public',u)))
   }
   next()
  })
 },
 resolveId(source,importer){
  if(source==='/trial.ts')return normalizePath(resolve('trial.ts'));
  if(!source.startsWith('.')&&!source.startsWith('/tools/admin/'))return;
  const file=normalizePath(source.startsWith('.')&&importer?resolve(importer,'..',source):resolve(source.slice(1)));
  for(const k of [file,file+'.ts'])if(staged(k))return k;
 },
 load(id){
  if(id===normalizePath(resolve('trial.ts')))return "import {review} from '/tools/admin/adventureReview/review.ts';review(document.querySelector('main'))";
  const disk=staged(id);if(disk&&/\.(ts|json|css)$/.test(disk))return readFileSync(disk,'utf8')
 }
}]});
await server.listen(); console.log('ready');
export default server;
