import {pathToFileURL} from 'node:url';
import {createServer} from 'vite';
import {readFileSync,existsSync} from 'node:fs';
import {resolve,relative,join} from 'node:path';
const v=process.argv[2];
const {adventurePack}=await import(pathToFileURL(join(v,'scripts/dev/adventurePack.ts')));
const server=await createServer({configFile:false,envDir:false,cacheDir:join(process.env.TEMP,'sobi-adv23-dev-a1cfe15a/.qa3-cache'),server:{open:false,watch:null,hmr:false,port:5193,strictPort:true,host:'127.0.0.1'},plugins:[adventurePack(),{name:'adv',enforce:'pre',
 resolveId(id,importer){if(id==='./devAdventureTrial'&&importer?.endsWith('/src/app/start.ts'))return resolve('src/app/devAdventureTrial.ts').replaceAll('\\','/')},
 load(id){
 const k=relative(process.cwd(),id).replaceAll('\\','/');
 if(!/^(src\/app\/|src\/areas\/adventure\/|content\/adventure\/|tools\/admin\/adventureReview\/|content\/i18n\/)/.test(k)||!existsSync(join(v,k)))return;
 let s=readFileSync(join(v,k),'utf8');
 if(k==='src/app/start.ts')s=s.replace('launched = (await store.init(), true);',`launched = (await store.init(), true);
  window.qa={world,flow,platform,scene:()=>farmView.game().scene.getScene('adventure'),
  jump:id=>world.dispatch((_,ctx)=>({ok:true,state:trial.trialWorld(id,ctx.now),events:[]}))};`);
 return s;
 },
}]});await server.listen();console.log('ready')
