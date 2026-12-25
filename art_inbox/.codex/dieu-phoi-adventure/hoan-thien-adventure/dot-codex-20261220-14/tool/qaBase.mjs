import {pathToFileURL} from 'node:url';
import {createServer} from 'vite';
import {execFileSync} from 'node:child_process';
import {resolve,relative,join} from 'node:path';
// Supply only the modified modules from the original commit. No checkout or worktree edits.
const v=process.cwd();
const baseline=new Map(["src/app/areaOverlays.ts", "src/app/start.ts", "src/areas/adventure/scene/map2d/alphaMasks.ts", "src/areas/adventure/scene/map2d/packImage.ts", "src/areas/adventure/ui/adventureUi.ts", "src/areas/adventure/ui/exploreView.ts", "src/areas/farm/scene/farmView.ts", "src/areas/farm/scene/scenes/BootScene.ts", "src/areas/farm/scene/scenes/MainFarmScene.ts"].map(name=>[name,execFileSync('git',['show','553c2151:'+name],{encoding:'utf8'})]));
const {adventurePack}=await import(pathToFileURL(join(v,'scripts/dev/adventurePack.ts')));
const server=await createServer({configFile:false,envDir:false,cacheDir:join(process.env.TEMP,'sobi-adv23-dev-a1cfe15a/.qa3-cache'),server:{open:false,watch:null,hmr:false,port:5193,strictPort:true,host:'127.0.0.1'},plugins:[adventurePack(),{name:'adv',enforce:'pre',
 resolveId(id,importer){if(id==='./devAdventureTrial'&&importer?.endsWith('/src/app/start.ts'))return resolve('src/app/devAdventureTrial.ts').replaceAll('\\','/')},
 load(id){
 const k=relative(process.cwd(),id).replaceAll('\\','/');
 if(!baseline.has(k))return;
 let s=baseline.get(k);
 if(k==='src/app/start.ts')s=s.replace('launched = (await store.init(), true);',`launched = (await store.init(), true);
  window.qa={world,flow,platform,scene:()=>farmView.game().scene.getScene('adventure'),
  jump:id=>world.dispatch((_,ctx)=>({ok:true,state:trial.trialWorld(id,ctx.now),events:[]}))};`);
 return s;
 },
}]});await server.listen();console.log('ready')
