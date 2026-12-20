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
   const {GEAR,autoTree}=await import(root+'battleSim.ts');
   const {identityOf}=await import(root+'config/content.ts');
   const {memberOf}=await import(root+'fighters.ts');
   const {withSynergies}=await import(root+'bonds.ts');
   return Object.values(ZONES).filter(z=>z.id==='zone_ruins').flatMap(z=>['uncommon','rare'].flatMap(gear=>['enemy_ember_idol','enemy_stone_sentinel','enemy_tide_wraith','enemy_rune_wisp','enemy_shadow_priest'].map(escort=>{const tree=false;
     const map=MAPS[z.maps.at(-1)],g=map.groups.find(g=>g.kind==='boss');
     const w=trialWorld(map.id,20000*86400000),a=adventureOf(w),team=withSynergies(a.run.team.map(m=>{
       const id=m.name,entry={key:m.key,speciesId:('pig_'+id).toUpperCase(),areaId:'sobi_farm',id,artId:m.art,name:id,kind:'pig',family:{knight:'ADVENTURE',sunflower:'MEADOW',hedgehog:'WILD'}[id],rarity:'COMMON',hearts:0};
       const fighter=a.fighters[m.key];
       const f={...fighter,loadout:GEAR[gear],...(tree?autoTree(m.classId,38):{})};
       return memberOf(m.key,f,entry,identityOf(entry));
     }));
     let win=0,timeout=0,rounds=0;
     for(let i=0;i<80;i++){
        const seed=hashSeed('balance15',i)>>>1;
        const foes=withClass(enemyInits(['enemy_ancient_guardian',escort]),g);
        const {state}=autoBattle(hashSeed('battle',seed,groupKey(map.id,g.id),1),[...team.map(m=>allyInit(m)),...foes]);
        rounds+=state.round;
        if(state.outcome==='win')win++;
        else if(state.round===40&&state.combatants.some(c=>c.side==='ally'&&c.hp>0))timeout++;
     }
     return {gear,escort,zone:z.id,map:map.id,level:a.fighters[team[0].key].level,win,timeout,rounds:rounds/80,
       team:team.map(m=>[m.lineage,m.classId,m.skills.length])};
   })));
 });
 if(result.length!==10)throw Error('scope');
 console.log(result.map(q=>[q.gear,q.escort,q.win]));
 writeFileSync(new URL('../escorts.json',import.meta.url),JSON.stringify(result));
}finally{await browser.close()}
