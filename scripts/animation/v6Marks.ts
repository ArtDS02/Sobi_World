// Prints the standard capture marks for V6 keys (docs/animation/V6_R4_STANDARD.md §6): two charge frames, one cast frame, every
// strike (each struck unit, v6Gap apart, up to three), the burst peak, two fade frames. Usage:
//   npx tsx scripts/animation/v6Marks.ts v6_043[,v6_043_plus…] [--out art_inbox/agent-loop/v6-r4/L3/v1] [--port 5401]
// It prints one ready-to-run shots.ts command per key; it captures nothing itself.
import { V6_TRACKS, type V6Id } from '../../content/schemas/adventure/v6';
import { v6Gap, v6Tier } from '../../content/schemas/adventure/v6Stage';

const arg = (name: string, fallback: string) => {
  const i = process.argv.indexOf('--' + name);
  return i > 0 ? process.argv[i + 1]! : fallback;
};
const ids = (process.argv[2] ?? '').split(',').filter(Boolean);
if (ids.length === 0) {
  console.error('usage: npx tsx scripts/animation/v6Marks.ts <v6 key[,key…]> [--out dir] [--port n]');
  process.exit(1);
}
const out = arg('out', 'art_inbox/agent-loop/v6-r4/<lô>/v<k>');
const port = arg('port', '5401');
const many = ['row', 'cycle', 'pair', 'team'];

for (const id of ids) {
  const t = V6_TRACKS.get(id as V6Id);
  if (!t) {
    console.error(`unknown V6 key: ${id}`);
    process.exitCode = 1;
    continue;
  }
  const support = ['self', 'ally', 'team'].includes(t.card.aim);
  const tier = v6Tier(t, support);
  const gap = v6Gap(t);
  // A tell only warns (no strike); a proc lands on the one unit that triggered it.
  const units = many.includes(t.card.aim) && t.mode !== 'proc' && t.mode !== 'tell' ? 3 : 1;
  // A T4 cut-in covers 0–400 ms, so the first charge frame waits for it.
  const charge0 = tier === 'T4' || tier === 'T4s' ? Math.max(500, Math.round(t.release * 0.55)) : Math.round(t.release * 0.45);
  const strikes = t.hits.flatMap((h) => Array.from({ length: units }, (_, i) => h + i * gap));
  const last = Math.max(...strikes);
  const marks = [
    charge0,
    Math.round(t.release * 0.9),
    Math.round((t.release + t.impact) / 2),
    ...strikes,
    Math.min(t.settle, last + 150),
    Math.round((t.settle + t.end) / 2),
    t.end - 120,
  ];
  const abs = [...new Set(marks.map((m) => Math.max(0, Math.round(m / 10) * 10)))].sort((a, b) => a - b);
  console.log(
    `# ${id}  ${tier}  release ${t.release} · impact ${t.impact} · settle ${t.settle} · end ${t.end} · gap ${gap} ms · strikes ${strikes.join(', ')}`,
  );
  console.log(`npx tsx scripts/animation/shots.ts ${id} --gpu --port ${port} --out ${out} --abs ${abs.join(',')}`);
}
