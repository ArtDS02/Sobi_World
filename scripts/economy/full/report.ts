// The long run's report: one table per player kind (median of the seeds) with when each area and region opens and is cleared, coins
// an hour by source, every stall, what piles up, and which prices never matter or are never reached. Pure text; imports only src/.
import { slotUnlock } from '../../../src/areas/farm/logic/config/levels';
import { BREEDS, BREED_IDS } from '../../../src/areas/farm/logic/config/breeds';
import { WORKSHOP, AB } from '../../../src/areas/adventure/logic/config/content';
import { TECH_LIST } from '../../../src/core/config/tech';
import { itemUses } from '../../audit/itemUses';
import { orderedZones } from '../adventurePlan';
import { STYLES, TIME_COST } from '../styles';
import { STUCK_HOURS, type Mark, type RunResult, type Stall } from './run';

const median = (values: number[]): number => {
  const s = [...values].sort((x, y) => x - y);
  return s.length === 0 ? 0 : s.length % 2 ? s[(s.length - 1) / 2]! : (s[s.length / 2 - 1]! + s[s.length / 2]!) / 2;
};
const n0 = (v: number) => Math.round(v).toLocaleString('en-US');
const f1 = (v: number) => (Math.round(v * 10) / 10).toString();
const table = (head: string[], rows: string[][]) => [`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`, ...rows.map((r) => `| ${r.join(' | ')} |`)].join('\n');

function markRows(runs: RunResult[]): string[][] {
  const keys = [
    ...['sobi_garden', 'sobi_aquarium', 'sobi_cloud', 'sobi_adventure'].map((id) => `area:${id}`),
    ...orderedZones().flatMap((z) => [`open:${z.id}`, `clear:${z.id}`]),
  ];
  return keys.map((key) => {
    const hit = runs.flatMap((r) => (r.marks[key] ? [r.marks[key]!] : []));
    const at = (pick: (m: Mark) => number) => (hit.length ? f1(median(hit.map(pick))) : '-');
    const range = hit.length ? `${f1(Math.min(...hit.map((m) => m.played)))}-${f1(Math.max(...hit.map((m) => m.played)))}` : '-';
    const zone = key.startsWith('clear:') ? key.slice(6) : null;
    const fights = zone ? runs.flatMap((r) => (r.stats.battles[zone] ? [r.stats.battles[zone]!] : [])) : [];
    const won = fights.reduce((n, t) => n + t.won, 0);
    const all = won + fights.reduce((n, t) => n + t.lost, 0);
    const tries = zone ? runs.flatMap((r) => (r.marks[key] ? [r.stats.bossTries[zone] ?? 0] : [])) : [];
    return [key, `${hit.length}/${runs.length}`, at((m) => m.day), at((m) => m.played), range, at((m) => m.worldLevel), at((m) => m.team), hit.length ? n0(median(hit.map((m) => m.coins))) : '-', all ? `${Math.round((won / all) * 100)}% (${all})` : '', tries.length ? f1(median(tries)) : ''];
  });
}

/** Ledger labels gathered into the places coins come from and go to. */
function group(label: string): string {
  if (/^sold (forest_herb|beast_fang|mountain_ore|ancient_|pure_water|skill_|adv_|equip_)/.test(label)) return 'adventure loot sold';
  if (label.startsWith('sold ')) return 'other loot sold';
  return label;
}

function money(runs: RunResult[]): string {
  const total = new Map<string, number>();
  for (const r of runs) for (const [label, v] of Object.entries(r.ledger)) total.set(group(label), (total.get(group(label)) ?? 0) + v);
  const played = runs.reduce((n, r) => n + r.played, 0);
  const rows = [...total.entries()].filter(([, v]) => Math.abs(v / played) >= 20).sort((a, b) => b[1] - a[1]);
  return table(['source (+) / sink (-)', 'coins per played hour'], rows.map(([k, v]) => [k, n0(v / played)]));
}

function stalls(runs: RunResult[]): string {
  const by = new Map<string, (Stall & { seed: number })[]>();
  for (const r of runs) for (const s of r.stalls) by.set(s.why, [...(by.get(s.why) ?? []), { ...s, seed: r.seed }]);
  const rows = [...by.entries()]
    .map(([why, list]) => ({ why, list, worst: list.reduce((a, b) => (a.hours > b.hours ? a : b)), sum: list.reduce((n, s) => n + s.hours, 0) }))
    .sort((a, b) => b.sum - a.sum)
    .map((x) => [x.why, `${new Set(x.list.map((s) => s.seed)).size}/${runs.length}`, String(x.list.length), f1(median(x.list.map((s) => s.hours))), `${f1(x.worst.hours)} (seed ${x.worst.seed}, from hour ${f1(x.worst.from)})`]);
  return rows.length ? table(['what held the player', 'seeds', 'times', 'median hours', 'longest'], rows) : 'No stretch over the limit.';
}

function piles(runs: RunResult[]): string {
  const uses = itemUses();
  const ids = new Set(runs.flatMap((r) => Object.keys(r.bag)));
  const rows = [...ids]
    .map((id) => ({ id, n: median(runs.map((r) => r.bag[id] ?? 0)) }))
    .filter((x) => x.n >= 30)
    .sort((a, b) => b.n - a.n)
    .map((x) => [x.id, n0(x.n), (uses[x.id as keyof typeof uses] ?? []).join(', ') || 'none']);
  const end = (pick: (r: RunResult) => number) => n0(median(runs.map(pick)));
  return `Currencies at the end (median): coins ${end((r) => r.coins)}, gems ${end((r) => r.gems)}, festival tokens ${end((r) => r.tokens)}.\n\n${table(['item (30 or more at the end)', 'held', 'uses in content'], rows)}`;
}

/** Prices a player meets, to set against what it earns. */
function prices(): [string, number][] {
  const slots: [string, number][] = [];
  for (const n of [5, 8, 10, 12, 16, 20, 24]) {
    const u = slotUnlock(n);
    if (u) slots.push([`pen slot ${n}`, u.cost]);
  }
  return [
    ...slots,
    ...BREED_IDS.filter((id) => BREEDS[id].fighter && BREEDS[id].buyGold !== null).map((id): [string, number] => [`fighter ${id}`, BREEDS[id].buyGold!]),
    ...TECH_LIST.flatMap((t) => t.levels.map((l, i): [string, number] => [`${t.id} level ${i + 1}`, l.coins])),
    ...WORKSHOP.shop.map((l): [string, number] => [`shop ${l.itemId}`, l.price]),
    ['temple class change at level 30', AB.temple.classChangePerLevel * 30],
  ];
}

function affordability(runs: RunResult[]): string {
  const hourly = median(runs.map((r) => Object.values(r.ledger).reduce((n, v) => n + Math.max(0, v), 0) / r.played));
  const most = median(runs.map((r) => r.maxCoins));
  const rows = prices()
    .map(([name, coins]) => ({ name, coins, hours: coins / hourly, verdict: coins > most ? 'never reached: more than ever held at once' : coins < hourly * 0.1 ? 'trivial (under 6 min of income)' : '' }))
    .filter((x) => x.verdict !== '')
    .map((x) => [x.name, n0(x.coins), x.hours.toFixed(2), x.verdict]);
  return `Income ${n0(hourly)} coins per played hour (all sources, whole run); most coins ever held ${n0(most)} (medians; the bot spends as it earns and does not save for one price).\n\n${rows.length ? table(['price', 'coins', 'hours of income', ''], rows) : 'Every listed price is between 6 minutes of income and the most ever held.'}`;
}

export function report(runs: RunResult[]): string {
  const out = [
    '# Long run of the balance bot',
    `Time model (bot assumptions, seconds): ${JSON.stringify(TIME_COST)}; three sessions a day, rounds of 20 minutes.`,
    `Stall = more than ${STUCK_HOURS} played hours with no new area, region or guardian.`,
  ];
  for (const hours of [...new Set(runs.map((r) => r.hoursPerDay))]) {
    for (const kind of [...new Set(runs.map((r) => r.kind))]) {
      const set = runs.filter((r) => r.kind === kind && r.hoursPerDay === hours);
      const done = set.filter((r) => r.finished);
      out.push(
        `\n## ${kind}, ${hours} h a day (seeds ${set.map((r) => r.seed).join(', ')})`,
        `Player: ${JSON.stringify(STYLES[kind])}`,
        `All 8 regions cleared: ${done.length}/${set.length}${done.length ? `, median day ${f1(median(done.map((r) => r.days)))}, ${f1(median(done.map((r) => r.played)))} played hours` : ''} (limit ${set[0]!.dayLimit} days). Trips won / lost (median): ${median(set.map((r) => r.stats.wins))} / ${median(set.map((r) => r.stats.losses))}; sweeps ${median(set.map((r) => r.stats.sweeps))}; experience per fighter from trips ${n0(median(set.map((r) => r.stats.tripExp)))}; from books read by the team ${n0(median(set.map((r) => r.stats.tomeExp)))} (forged ${n0(median(set.map((r) => r.stats.forgedExp)))}, bought ${n0(median(set.map((r) => r.stats.boughtExp)))}); pens ${median(set.map((r) => r.slots))}; technologies ${median(set.map((r) => r.techs))}/12; plot upgrades ${median(set.map((r) => r.tierUpgrades))}.`,
        table(['event', 'seeds', 'day', 'played h', 'range h', 'world lv', 'team lv', 'coins', 'battles won (n)', 'boss fights'], markRows(set)),
        '\n### Coins',
        money(set),
        '\n### Stalls',
        stalls(set),
        '\n### Piling up',
        piles(set),
        '\n### Prices',
        affordability(set),
      );
    }
  }
  return `${out.join('\n')}\n`;
}
