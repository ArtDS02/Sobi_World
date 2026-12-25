// Writes only the work sounds and weather loops (scripts/art/sfx.ts) into public/assets/audio/.
// Usage: npx tsx scripts/art/musicSfx.ts
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { sfxMp3, WORK_SFX_IDS } from './sfx';

const OUT = join('public', 'assets', 'audio');
for (const id of WORK_SFX_IDS) writeFileSync(join(OUT, `${id}.mp3`), sfxMp3(id));
console.log(`musicSfx — ${WORK_SFX_IDS.length} sounds in ${OUT}/`);
