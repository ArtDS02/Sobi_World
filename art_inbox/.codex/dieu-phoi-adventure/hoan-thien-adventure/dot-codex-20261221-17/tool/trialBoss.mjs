import {chromium} from 'playwright';
import {writeFileSync} from 'node:fs';
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--force_high_performance_gpu','--enable-gpu','--use-angle=d3d11','--ignore-gpu-blocklist']});
try{
 const page=await browser.newPage({viewport:{width:1600,height:900}});
 page.on('pageerror',e=>{throw e});
 await page.goto('http://127.0.0.1:5193/index.html?dev&m2d&adventureReview=map_forest_edge');
 await page.waitForFunction(()=>window.map2dGame?.state()?.active,null,{timeout:60000});
 const result=await page.evaluate(async ()=>{
   const {trialWorld}=await import('/src/app/devAdventureTrial.ts');
   const root='/src/areas/adventure/logic/';
   const {adventureOf}=await import(root+'save/lens.ts');
   const {ZONES,MAPS}=await import(root+'config/content.ts');
   const {allyInit}=await import(root+'fighters.ts');
   const {groupEnemies,groupKey}=await import(root+'actions/trip.ts');
   const {enemyInits}=await import(root+'encounter.ts');
   const {autoBattle}=await import(root+'variants.ts');
   const {withClass}=await import(root+'foes.ts');
   const {hashSeed}=await import('/src/core/rng.ts');
   return Object.values(ZONES).map(z=>{
     const map=MAPS[z.maps.at(-1)],g=map.groups.find(g=>g.kind==='boss');
     const w=trialWorld(map.id,20000*86400000),a=adventureOf(w),team=a.run.team;
     let initial,win=0,timeout=0,rounds=0;
     for(let i=-1;i<80;i++){
        const seed=i===-1?a.run.seed:hashSeed('balance15',i)>>>1;
        const foes=withClass(enemyInits(groupEnemies(seed,map.id,g)),g);
        const {state}=autoBattle(hashSeed('battle',seed,groupKey(map.id,g.id),1),[...team.map(m=>allyInit(m)),...foes]);
        if(i===-1){initial={seed,outcome:state.outcome,round:state.round};continue}
        rounds+=state.round;
        if(state.outcome==='win')win++;
        else if(state.round===40&&state.combatants.some(c=>c.side==='ally'&&c.hp>0))timeout++;
     }
     return {initial,zone:z.id,map:map.id,level:a.fighters[team[0].key].level,win,timeout,rounds:rounds/80,
       team:team.map(m=>[m.lineage,m.classId,m.skills.length])};
   });
 });
 if(result.length!==8)throw Error('scope');
 console.log(result.map(q=>[q.zone,q.win]));
 writeFileSync(new URL('../trialBoss.json',import.meta.url),JSON.stringify(result));
}finally{await browser.close()}
