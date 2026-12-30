// Renders the original scores deterministically. Replaced tracks go to asset/music/synthesized/.
// Usage: npx tsx scripts/art/music.ts [track id …]   (no id = every track)
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { loopMp3 } from './musicMp3';
import { barCount, render, seconds } from './musicScore';
import { ADVENTURE_SCORES } from './musicScoresAdventure';
import { HOME_SCORES } from './musicScoresHome';

const ASSETS = join('public', 'assets');
const ARCHIVE = join('asset', 'music', 'synthesized');
const manifest = JSON.parse(readFileSync(join(ASSETS, 'manifest', 'assets.json'), 'utf8')) as { audio: { id: string; asset: string }[] };
const paths = new Map(manifest.audio.map(({ id, asset }) => [id, asset]));
const only = process.argv.slice(2);
for (const score of [...HOME_SCORES, ...ADVENTURE_SCORES]) {
  if (only.length && !only.includes(score.id)) continue;
  const track = render(score);
  const mp3 = loopMp3([track.l, track.r]);
  const name = `${score.id}.mp3`;
  const out = paths.get(score.id) === `audio/${name}` ? join(ASSETS, 'audio') : ARCHIVE;
  mkdirSync(out, { recursive: true });
  writeFileSync(join(out, name), mp3);
  console.log(`${score.id}: ${score.keyName}, ${score.bpm} bpm, ${barCount(score)} bars, ${seconds(score).toFixed(1)} s, ${(mp3.length / 1e6).toFixed(2)} MB`);
}
