// npm run sim:adventure (decision 037 balance check): walks a zone on the game's own combat rules for many parties, so a balance edit
// shows its effect on the win curve and on how varied the winning teams are. Usage: npm run sim:adventure [-- <samples> <seed> <zone> <gear>]
// Two tables: a party that beats every group on the map, then a sensible one (scripts/economy/tripSim.ts) that always beats the guardians
// and the others only while it is fit. Since decision 091 nobody has to beat every group, and since decision 103 an area shows as many
// creatures as its ground has room for, so the first table also falls when an area merely gets fuller.
// ADVENTURE_MAPS=<maps.json> reads the areas from a copy, to compare before and after an edit.
// (any zone id, gear none | common | uncommon | rare | epic; the default is the Forest in common gear).
import { readFileSync } from 'node:fs';
import { mapsFileSchema } from '../content/schemas/adventure/maps';
import { CLASS_LIST, LEVEL_RULES, LINEAGE_LIST, ZONES, type ClassId, type LineageId } from '../src/areas/adventure/logic/config/content';
import { FIT, simulateRuns, type GearTier, type SimMember } from '../src/areas/adventure/logic/battleSim';
import { simulateTrips, type Policy } from './economy/tripSim';

const samples = Number(process.argv[2] ?? 80);
const seed = Number(process.argv[3] ?? 11);
const zone = process.argv[4] ?? 'zone_forest';
const gearTier = (process.argv[5] ?? 'common') as GearTier;
const [low, high] = ZONES[zone]!.levels;
/** From the first level of the zone to a little past its last, never over the cap. */
const LEVELS = [...new Set([0, 0.2, 0.4, 0.6, 0.8, 1.2].map((k) => Math.min(LEVEL_RULES.maxLevel, Math.round(low + (high - low) * k))))];
const copy = process.env.ADVENTURE_MAPS;
const maps = copy ? Object.fromEntries(mapsFileSchema.parse(JSON.parse(readFileSync(copy, 'utf8'))).maps.map((x) => [x.id, x])) : undefined;
const walk = (kind: 'all' | 'sensible', at: number, team: SimMember[], n = samples) => {
  const policy: Policy = { kind };
  return simulateTrips({ zoneId: zone, level: at, team, gear: gearTier, samples: n, seed, policy, ...(maps ? { maps } : {}) });
};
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

for (const [kind, title] of [['all', 'every group on the map'], ['sensible', `the guardians, and the others while the party has ${FIT * 100}% of its health`]] as const) {
  console.log(`\nWin % of a whole trip of ${zone} by team level (${title}; gear: ${gearTier}, ${samples} trips each)`);
  console.log('team'.padEnd(20), LEVELS.map((l) => `L${l}`.padStart(7)).join(''), '  rounds  battles     exp   coins');
  for (const [name, team] of Object.entries(TEAMS)) {
    const rows = LEVELS.map((at) => walk(kind, at, team));
    const mid = rows[Math.floor(rows.length / 2)]!;
    const tail = [mid.averageRounds, mid.averageBattles, mid.averageExp, mid.averageCoins];
    console.log(name.padEnd(20), rows.map((r) => String(r.winPercent).padStart(7)).join(''), tail.map((v) => String(v).padStart(8)).join(''));
  }
}

const level = LEVELS[Math.min(3, LEVELS.length - 1)]!;
console.log(`\nEvery line × class alone in a mixed team at level ${level} (with a Thiết Giáp tanker and a Nam Hải support):`);
for (const l of LINEAGE_LIST) {
  const cells = CLASS_LIST.map((c) => walk('all', level, [m('thiet_giap', 'tanker'), m(l.id, c.id), m('nam_hai', 'support')], Math.max(20, samples / 2)).winPercent);
  console.log(`  ${l.id.padEnd(11)}`, CLASS_LIST.map((c, i) => `${c.id}:${String(cells[i]).padStart(5)}`).join('  '));
}
const r = simulateRuns({ zoneId: zone, level, team: TEAMS['water+thunder']!, gear: gearTier, samples, seed });
console.log('\nReactions per trip against every group (water+thunder):', r.reactions);
console.log('Skill uses per trip (water+thunder):', Object.entries(r.skillUse).sort((a, b) => b[1] - a[1]).slice(0, 12));
