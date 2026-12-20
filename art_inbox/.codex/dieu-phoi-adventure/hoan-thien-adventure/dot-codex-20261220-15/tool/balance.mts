// Run with node --import tsx <path>/balance.mts [samples]. Uses disposable data only.
import { writeFileSync } from 'node:fs';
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
const seen=new Set(), rows=[], groups=[], rifts=[];
let battles=0;
function deploy(level,gear,bonus,name=names[0]){
  assert(level<=AB.levels.maxLevel);
  return withSynergies(TEAMS[name].map((m,i)=>simMember(m,i,level,GEAR[gear],[],bonus)));
}
function fight(team,seed,foes,allies=team.map(m=>allyInit(m))){
  const {state}=autoBattle(seed,[...allies,...foes]);
  assert(state.outcome);
  battles++;
  for(const m of team){
    const u=state.combatants.find(c=>c.id===m.key)!;
    m.hp=u.hp; m.mp=u.mp; m.rage=u.rage;
  }
  return {win:state.outcome==='win',round:state.round};
}
function rest(team,k){
  for(const m of team)for(const p of ['hp','mp'])m[p]=Math.min(m.stats[p],m[p]+Math.round(k*m.stats[p]));
}
const hp=team=>team.reduce((s,m)=>s+m.hp,0)/team.reduce((s,m)=>s+m.stats.hp,0);
const zones=Object.values(ZONES);
assert.equal(zones.length,8);
assert.equal(count(MAPS),41);
for (const [i,z] of zones.entries()){
  const gear=['common','uncommon','rare','rare','epic','epic','epic','epic'][i];
  const lo=z.levels[0],hi=Math.min(AB.levels.maxLevel,z.levels[1]),mid=Math.round((lo+hi)/2);
  const prior=new Set();
  for(let p=z.requiresCleared;p;p=ZONES[p].requiresCleared){assert(!prior.has(p));prior.add(p)}
  const sp=AB.sp.bossFirstClear*prior.size;
  const trial=(level,mode,tier=gear,name=names[0])=>{
    let won=0,reached=0,rounds=0,fights=0,exp=0,coins=0,loot=0,left=0;
    const failures={};
    for(let s=0;s<N;s++){
      const seed=hashSeed('balance15',s)>>>1,team=deploy(level,tier,sp,name);
      let ok=true,k=0;
      trip:for(const mapId of z.maps){
        const map=MAPS[mapId];
        let spring=map.springs.length>0;
        for(const g of map.groups.filter(g=>mode==='guards'?isGuardian(g):mode==='repeat'?!staysBeaten(g):!optionalFoe(g)).sort((a,b)=>foeOrder(a.kind)-foeOrder(b.kind))){
          if(g.kind==='boss')reached++;
          if(spring&&(hp(team)<0.55||g.kind!=='normal')){rest(team,AB.explore.springPct);spring=false}
          const a=groupAffix(seed,mapId,g),ids=groupEnemies(seed,mapId,g),key=groupKey(mapId,g.id);
          const row=groupNow(g,mode==='repeat');
          const f=fight(team,hashSeed('battle',seed,key,++k),withAffix(withClass(enemyInits(ids),row),a));
          rounds+=f.round;fights++;
          if(!f.win){ok=false;failures[key]=(failures[key]??0)+1;break trip}
          const cls=foeReward(row), foes=ids.map(id=>ENEMIES[id]);
          exp+=round(foes.reduce((t,e)=>t+e.exp,0)*cls.reward*(a?.exp??a?.reward??1));
          coins+=Math.round(foes.reduce((t,e)=>t+e.coins,0)*cls.reward*(a?.coins??a?.reward??1));
          for(const e of foes)for(const d of e.drops)loot+=Math.min(1,d.chance*cls.drops*(a?.reward??1))*(d.min+d.max)/2;
        }
      }
      if(ok){won++;left+=hp(team)}
    }
    assert.equal(won+Object.values(failures).reduce((n:number,f:number)=>n+f,0),N);
    rows.push({zone:z.id,level,tier,name,sp,mode,won,win:round(100*won/N),reached,rounds:round(rounds/fights),fights:round(fights/N),
      hp:won?round(100*left/won):null,exp:round(exp/N),coins:round(coins/N),loot:round(loot/N),need:level<AB.levels.maxLevel?expToNext(level,LEVEL_RULES):null,failures});
  };
  for(const level of [lo,mid,hi]){trial(level,'main');trial(level,'guards')}
  for(const name of names.slice(1))trial(mid,'main',gear,name);
  trial(mid,'repeat');trial(mid,'main','none');trial(mid,'main',gear==='epic'?'rare':'epic');
  for(const id of [...z.maps,...(z.branches??[])]){
    const map=MAPS[id];
    for(const g of map.groups){
      for(const alt of g.pool){
        const ids=alt.enemies;
        ids.forEach(id=>seen.add(id));
        let wins=0,rounds=0,h=0;
        for(let s=0;s<N;s++){
          const team=deploy(mid,gear,sp),seed=hashSeed('balance15',s)>>>1;
          const f=fight(team,hashSeed('battle',seed,groupKey(id,g.id),1),withAffix(withClass(enemyInits(ids),g),groupAffix(seed,id,g)));
          rounds+=f.round;h+=hp(team);if(f.win)wins++;
        }
        groups.push({map:id,zone:z.id,key:g.id,kind:g.kind,ids,wins,win:round(100*wins/N),rounds:round(rounds/N),hp:round(100*h/N)});
      }
    }
  }
  console.log(z.id,battles);
}
for(const level of [20,25,30]){
  for(let day=0;day<N;day++){
    const rule=ruleOfDay(day),seed=riftDaySeed(day),team=deploy(level,level===20?'rare':'epic',AB.sp.bossFirstClear*3);
    let floor=0,coins=0,exp=0;
    while(floor<50){
      const i=floor+1;
      const f=fight(team,hashSeed('rift-battle',seed,i),riftEnemies(seed,i,rule),team.map(m=>riftAlly(m,rule)));
      if(!f.win)break;
      const pay=floorReward(i);coins+=pay.coins;exp+=pay.exp;
      floor++;rest(team,RIFT.restPct);
    }
    rifts.push({level,day,rule:rule.id,floor,coins,exp});
  }
}
assert.equal(new Set(groups.map(g=>g.map)).size,41);
const result={N,battles,coverage:seen.size,absent:Object.keys(ENEMIES).filter(id=>!seen.has(id)),rows,groups,rifts};
writeFileSync(new URL('../balance-'+N+'.json',import.meta.url),JSON.stringify(result));
console.log(N,battles,seen.size);

