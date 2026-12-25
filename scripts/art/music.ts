// Renders the game's own music into public/assets/audio/ (deterministic: the same score gives the same bytes).
// Usage: npx tsx scripts/art/music.ts [track id …]   (no id = every track)
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { loopMp3 } from './musicMp3';
import { barCount, render, seconds } from './musicScore';
import { ADVENTURE_SCORES } from './musicScoresAdventure';
import { HOME_SCORES } from './musicScoresHome';

const OUT = join('public', 'assets', 'audio');
const only = process.argv.slice(2);
for (const score of [...HOME_SCORES, ...ADVENTURE_SCORES]) {
  if (only.length && !only.includes(score.id)) continue;
  const track = render(score);
  const mp3 = loopMp3([track.l, track.r]);
  writeFileSync(join(OUT, `${score.id}.mp3`), mp3);
  console.log(`${score.id}: ${score.keyName}, ${score.bpm} bpm, ${barCount(score)} bars, ${seconds(score).toFixed(1)} s, ${(mp3.length / 1e6).toFixed(2)} MB`);
}
