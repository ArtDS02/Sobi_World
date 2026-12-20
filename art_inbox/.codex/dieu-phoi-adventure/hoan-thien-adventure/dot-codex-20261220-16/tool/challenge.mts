// Run with node --import tsx <path>/balance.mts [samples]. Uses disposable data only.
import { writeFileSync,readFileSync } from 'node:fs';
import { strict as assert } from 'node:assert';
import { selectTrial } from '../../../../../../src/areas/adventure/logic/config/reviewScope.ts';
import { hashSeed } from '../../../../../../src/core/rng.ts';
import { expToNext } from '../../../../../../src/systems/combat/stats.ts';
import type { LineageId,ClassId } from '../../../../../../src/areas/adventure/logic/config/content.ts';
import type { SimMember } from '../../../../../../src/areas/adventure/logic/battleSim.ts';
selectTrial('map_forest_edge');
const { AB, MAPS, ENEMIES, ZONES, RIFT, LEVEL_RULES } = await import('../../../../../../src/areas/adventure/logic/config/content.ts');
const { GEAR,simMember }=await import('../../../../../../src/areas/adventure/logic/battleSim.ts');
const { allyInit }=await import('../../../../../../src/areas/adventure/logic/fighters.ts');
const { withSynergies }=await import('../../../../../../src/areas/adventure/logic/bonds.ts');
const { groupEnemies,groupKey }=await import('../../../../../../src/areas/adventure/logic/actions/trip.ts');
const { enemyInits }=await import('../../../../../../src/areas/adventure/logic/encounter.ts');
const { autoBattle,groupAffix,withAffix }=await import('../../../../../../src/areas/adventure/logic/variants.ts');
const { withClass,foeOrder,foeReward,optionalFoe,isGuardian,groupNow,staysBeaten }=await import('../../../../../../src/areas/adventure/logic/foes.ts');
const { riftDaySeed,riftEnemies,riftAlly,ruleOfDay,floorReward }=await import('../../../../../../src/areas/adventure/logic/rift.ts');
const m = (lineage: LineageId, classId: ClassId): SimMember => ({ lineage, classId });

const TEAMS: Record<string, SimMember[]> = {
  'tank+dps+support': [m('thiet_giap', 'tanker'), m('hoa_giai', 'striker'), m('nam_hai', 'support')],
  'starter trio': [m('thiet_giap', 'striker'), m('moc_mau', 'tanker'), m('quang_tru', 'support')],
  'mage trio': [m('loi_duong', 'mage'), m('hoa_giai', 'mage'), m('nam_hai', 'mage')],
  'water+thunder': [m('nam_hai', 'mage'), m('loi_duong', 'striker'), m('quy_son', 'tanker')],
  'void trio': [m('hu_khong', 'mage'), m('hu_khong', 'striker'), m('hu_khong', 'support')],
  'dark+light': [m('da_mac', 'mage'), m('quang_tru', 'support'), m('thiet_giap', 'tanker')],
  'all strikers': [m('thiet_giap', 'striker'), m('loi_duong', 'striker'), m('hoa_giai', 'striker')],
  'nature poison': [m('moc_mau', 'mage'), m('hoa_giai', 'striker'), m('moc_mau', 'support')],
};


const names=Object.keys(TEAMS), N=Number(process.argv[2]??80);
const round=(n:number)=>Math.round(n*10)/10;
const count=(items:any)=>Object.keys(items).length;
// Recheck all outliers plus each boss. A loss on round 40 with allies still alive is a timeout.
const {quickWinnable}=await import('../../../../../../src/areas/adventure/logic/variants.ts');
const previous=JSON.parse(readFileSync(new URL('../balance-'+N+'.json',import.meta.url),'utf8'));
const baseline=JSON.parse(readFileSync(new URL('../../dot-codex-20261220-15/balance-80.json',import.meta.url),'utf8'));
assert.equal(baseline.groups.length,previous.groups.length);
const sweep=[],outliers=[];
for(const z of Object.values(ZONES)){
  let coins=0,exp=0,loot=0;
  for(let s=0;s<N;s++){
    let xp=0,gold=0;
    const seed=hashSeed('balance15',s)>>>1;
    for(const id of z.maps){
      for(const g of MAPS[id].groups){
        if(staysBeaten(g))continue;
        const cls=foeReward(groupNow(g,true));
        for(const foe of groupEnemies(seed,id,g)){
          const e=ENEMIES[foe];
          xp+=e.exp*AB.sweep.share*cls.reward;
          gold+=e.coins*AB.sweep.share*cls.reward;
          for(const d of e.drops)loot+=Math.min(1,d.chance*AB.sweep.share*cls.drops)*(d.min+d.max)/2;
        }
      }
    }
    coins+=Math.round(gold);exp+=Math.round(xp);
  }
  const base=previous.rows.filter(q=>q.zone===z.id)[2];
  const id=z.maps[0],g=MAPS[id].groups.find(g=>g.kind==='normal');
  const best=withSynergies(TEAMS[names[0]].map((m,i)=>simMember(m,i,30,GEAR.epic,[],base.sp)));
  sweep.push({id:z.id,coins:round(coins/N),exp:round(exp/N),loot:round(loot/N),
    quickAtCap:quickWinnable(best,30,z.levels[1],g.pool[0].enemies,g,null)});
  for(const item of previous.groups.filter((q,i)=>q.zone===z.id&&(q.kind==='boss'||q.win<50||baseline.groups[i].win<50))){
    const g=MAPS[item.map].groups.find(g=>g.id===item.key);
    const results=[];
    const high=Math.min(LEVEL_RULES.maxLevel,z.levels[1]);
    for(const [name,level,gear,rarity,hearts] of [
      [names[0],base.level,base.tier,'COMMON',0],[names[0],high,base.tier,'COMMON',0],
      [names[0],high,base.tier,'RARE',3],[names[0],high,'epic','COMMON',0],
      [names[1],base.level,base.tier,'COMMON',0],[names[7],base.level,base.tier,'COMMON',0]]){
      let wins=0,timeout=0,rounds=0,enemyHp=0;
      for(let s=0;s<N;s++){
        const team=withSynergies(TEAMS[name].map((m,i)=>simMember({...m,rarity,hearts},i,level,GEAR[gear],[],base.sp)));
        const seed=hashSeed('balance15',s)>>>1;
        const foes=withAffix(withClass(enemyInits(item.ids),g),groupAffix(seed,item.map,g));
        const {state}=autoBattle(hashSeed('battle',seed,groupKey(item.map,g.id),1),[...team.map(m=>allyInit(m)),...foes]);
        if(state.outcome==='win')wins++;
        else if(state.round===AB.combat.maxRounds&&state.combatants.some(c=>c.side==='ally'&&c.hp>0))timeout++;
        rounds+=state.round;
        enemyHp+=state.combatants.filter(c=>c.side==='enemy').reduce((n,c)=>n+c.hp,0);
      }
      results.push({name,level,gear,rarity,hearts,wins,timeout,rounds:round(rounds/N),enemyHp:round(enemyHp/N)});
    }
    assert.equal(results[0].wins,item.wins);
    outliers.push({id:item.key,map:item.map,zone:z.id,ids:item.ids,results});
  }
}
writeFileSync(new URL('../challenge.json',import.meta.url),JSON.stringify({sweep,outliers}));
console.log(outliers.length,sweep.length);
