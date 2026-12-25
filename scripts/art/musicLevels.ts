// Evens out the loudness of every sound: measures each file of public/assets/audio with ffmpeg (needed on the PATH) and writes the
// manifest's `volume` (adding the rows of new keys). Only the manifest's `audio` block is rewritten, the rest of the file is kept.
// Usage: npx tsx scripts/art/musicLevels.ts [--dry]
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { AUDIO_KEYS } from '../../src/core/config/assetIds';
import { WORK_SFX_IDS } from './sfx';

const MANIFEST = join('public', 'assets', 'manifest', 'assets.json');
const AUDIO = join('public', 'assets', 'audio');

/** Music sits where the farm track always sat: its integrated loudness at volume 0.35. */
const MUSIC_REFERENCE = { id: 'music_farm', volume: 0.35 };
/** Effects: loudness of their loudest 400 ms after the volume (dBFS). */
const EFFECT_TARGET = -21;
const TARGETS: Readonly<Record<string, number>> = {
  ui_click: -29, ui_error: -22, adv_miss: -25, amb_rain: -34, amb_wind: -34,
  birth_fanfare: -19, level_up: -19, adv_victory: -19, adv_ult_cutin: -19, adv_roar: -19, adv_whale_song: -19, sfx_festival: -19,
};

/** EBU R128 integrated loudness (LUFS). */
function integrated(file: string): number {
  const r = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', file, '-af', 'ebur128', '-f', 'null', '-'], { encoding: 'utf8' });
  return Number(/I:\s+(-?[\d.]+) LUFS/.exec(r.stderr.split('Summary:')[1] ?? '')?.[1]);
}

/** RMS of the loudest 400 ms (a shorter sound counts over the whole window: short sounds are heard as softer). */
function loudest(file: string): number {
  const raw = execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-f', 'f32le', '-ac', '2', '-ar', '44100', '-'], { maxBuffer: 1 << 28 });
  const x = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
  const window = 2 * 17640;
  let best = 0;
  for (let s = 0; s === 0 || s + window <= x.length; s += 2 * 2205) {
    let power = 0;
    for (let i = s; i < Math.min(x.length, s + window); i++) power += x[i]! ** 2;
    best = Math.max(best, power / window);
  }
  return 10 * Math.log10(best);
}

const text = readFileSync(MANIFEST, 'utf8');
const manifest = JSON.parse(text) as { audio: Record<string, unknown>[] };
const known = new Map(manifest.audio.map((row) => [row.id as string, row]));
const music = integrated(join(AUDIO, `${MUSIC_REFERENCE.id}.mp3`)) + 20 * Math.log10(MUSIC_REFERENCE.volume);

const rows = AUDIO_KEYS.map((id) => {
  const file = join(AUDIO, `${id}.mp3`);
  const isMusic = id.startsWith('music_');
  const level = isMusic ? integrated(file) : loudest(file);
  const target = isMusic ? music : (TARGETS[id] ?? EFFECT_TARGET);
  const volume = id === MUSIC_REFERENCE.id ? MUSIC_REFERENCE.volume : Math.round(Math.min(1, 10 ** ((target - level) / 20)) * 100) / 100;
  console.log(`${id.padEnd(22)} ${level.toFixed(1).padStart(6)} → volume ${volume} (${(level + 20 * Math.log10(volume)).toFixed(1)})`);
  const row = known.get(id) ?? {
    id,
    status: 'production',
    asset: `audio/${id}.mp3`,
    kind: isMusic ? 'music' : 'sfx',
    ...(isMusic || id.startsWith('amb_') ? { loop: true } : {}),
    volume,
    credit: isMusic ? 'Sobi Farm — composed and synthesised in scripts/art/music.ts' : `Sobi Farm — synthesised in scripts/art/sfx.ts`,
    license: 'Original work, project-owned',
  };
  if (!isMusic && !known.has(id) && !WORK_SFX_IDS.includes(id)) throw new Error(`${id}: no row and no source`);
  return { ...row, volume };
});

if (!process.argv.includes('--dry')) {
  // The audio block only: from its opening line to the first line that closes an array at the same depth.
  const start = text.indexOf('\n  "audio": [');
  const end = text.indexOf('\n  ]', start) + '\n  ]'.length;
  if (start < 0 || end < start) throw new Error('audio block not found');
  const block = `\n  "audio": ${JSON.stringify(rows, null, 2).replace(/\n/g, '\n  ')}`;
  writeFileSync(MANIFEST, text.slice(0, start) + block + text.slice(end));
}
