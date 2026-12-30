// One run of the full-game bot on changed content, for the admin's "Mô phỏng" (scripts/admin/tuningApi.ts):
//   node --import tsx scripts/economy/tuningRun.ts <seed> <days>   (stdin: {"<content file>": value}, stdout: JSON)
// The files replace what the game reads in this process only; the bot is loaded after they are in place.
import { setContentLocalizer } from '../../src/core/content/load';

export interface TuningRun {
  worldLevel: number;
  coins: number;
  gems: number;
  /** Day each Area or region opened or was cleared. */
  marks: Record<string, number>;
}

async function main() {
  let text = '';
  for await (const part of process.stdin) text += String(part);
  const files = JSON.parse(text) as Record<string, unknown>;
  setContentLocalizer((file, raw) => files[file] ?? raw);
  const { playFull } = await import('./full/run');
  const r = playFull('average', Number(process.argv[2]), 1, Number(process.argv[3]));
  const out: TuningRun = { worldLevel: r.worldLevel, coins: r.coins, gems: r.gems, marks: Object.fromEntries(Object.entries(r.marks).map(([k, m]) => [k, m.day])) };
  process.stdout.write(JSON.stringify(out));
}
void main();
