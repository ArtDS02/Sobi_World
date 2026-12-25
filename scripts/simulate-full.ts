// npm run sim:full: the bot plays from a new save until all 8 Adventure regions are cleared, for several player kinds and seeds, and
// reports where a player would stall or grow too rich. Usage:
//   npm run sim:full -- [--hours 1,3] (default 1) [--seeds 1,2,3] [--kinds careful,average,careless] [--days 150] [--patch file.json]
//                       [--out report.md] [--json runs.json]
// Each run is its own process, at most 3 at a time. --patch tries a balance change in memory only (scripts/economy/full/patch.ts).
import { execFile } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { applyPatch } from './economy/full/patch';
import { report } from './economy/full/report';
import { playFull, type RunResult } from './economy/full/run';
import type { StyleId } from './economy/styles';

const AT_A_TIME = 3;
const args = process.argv.slice(2);
const option = (name: string, fallback: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1]! : fallback;
};
const list = (name: string, fallback: string) => option(name, fallback).split(',');
const patch = option('patch', '');

function child(kind: string, seed: string, hours: string, days: string): Promise<RunResult> {
  const argv = ['--import', 'tsx', fileURLToPath(import.meta.url), '--one', '--kinds', kind, '--seeds', seed, '--hours', hours, '--days', days, ...(patch ? ['--patch', patch] : [])];
  return new Promise((resolve, reject) => {
    execFile(process.execPath, argv, { maxBuffer: 64 * 1024 * 1024 }, (error, stdout) => (error ? reject(error) : resolve(JSON.parse(stdout) as RunResult)));
  });
}

async function main() {
  if (patch) applyPatch(patch);
  const days = option('days', '150');
  if (args.includes('--one')) {
    process.stdout.write(JSON.stringify(playFull(option('kinds', 'average') as StyleId, Number(option('seeds', '1')), Number(option('hours', '1')), Number(days))));
    return;
  }
  const jobs = list('hours', '1').flatMap((hours) => list('kinds', 'careful,average,careless').flatMap((kind) => list('seeds', '1,2,3').map((seed) => ({ kind, seed, hours }))));
  const runs: RunResult[] = new Array(jobs.length);
  let next = 0;
  const worker = async () => {
    while (next < jobs.length) {
      const i = next;
      next += 1;
      const j = jobs[i]!;
      runs[i] = await child(j.kind, j.seed, j.hours, days);
    }
  };
  const began = performance.now();
  await Promise.all(Array.from({ length: AT_A_TIME }, worker));
  const text = report(runs);
  const out = option('out', '');
  if (out) writeFileSync(out, text);
  else console.log(text);
  if (option('json', '')) writeFileSync(option('json', ''), JSON.stringify(runs));
  console.error(`${jobs.length} runs in ${Math.round((performance.now() - began) / 1000)} s${patch ? ` (patch ${patch})` : ''}`);
}

void main();
