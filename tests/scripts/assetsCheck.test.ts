import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PNG } from 'pngjs';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { checkAssets } from '../../scripts/assets/check';
import { makePlaceholders, silentMp3 } from '../../scripts/make-placeholders';
import { parseManifest } from '../../src/core/assets/manifestSchema';

let root: string;
const manifestPath = () => join(root, 'manifest', 'assets.json');
type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
const readManifest = (): Json => JSON.parse(readFileSync(manifestPath(), 'utf8'));
const writeManifest = (m: Json) => writeFileSync(manifestPath(), JSON.stringify(m));
const blankPng = (w: number, h: number) => PNG.sync.write(new PNG({ width: w, height: h }));

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), 'unin-assets-'));
  // Only the manifest is copied (public/assets is hundreds of MB); each test writes the few files it touches.
  cpSync('public/assets/manifest', join(root, 'manifest'), { recursive: true });
  for (const dir of ['ui', 'fx', 'audio', join('pigs', 'base')]) mkdirSync(join(root, dir), { recursive: true });
});
afterEach(() => rmSync(root, { recursive: true, force: true }));

describe('assets:check (art standard §7.4)', () => {
  // Reads every PNG on disk: slower than a unit test once the whole suite runs in parallel.
  // Reads every shipped PNG (decision 044 added ~380 battle pictures).
  it('the shipped assets pass', { timeout: 180_000 }, () => {
    expect(checkAssets('public/assets')).toEqual([]);
  });

  // Draws every placeholder picture of the manifest: minutes on a busy machine.
  it('placeholders regenerate exactly the files the manifest lists', { timeout: 300_000 }, () => {
    // Back to wave 0: every row placeholder, so the generator owns every pig file again.
    const m = readManifest();
    for (const v of Object.values(m))
      if (Array.isArray(v)) for (const row of v) row.status = 'placeholder';
    const parsed = parseManifest(m);
    if (!parsed.ok) throw new Error(parsed.message);
    writeManifest(m);
    rmSync(join(root, 'pigs'), { recursive: true, force: true });
    // The generator does not draw the season variants of props and buildings: copy just those files.
    const seasonal = (src: string) => !src.endsWith('.png') || /_(spring|summer|autumn|winter).png$/.test(src);
    for (const dir of ['props', 'buildings']) cpSync(join('public/assets', dir), join(root, dir), { recursive: true, filter: seasonal });
    // Like the combat frames above, WebP battle arenas and film pictures have no generated PNG placeholder.
    for (const { asset } of [...parsed.manifest.environment, ...parsed.manifest.story]) {
      if (asset.endsWith('.webp')) cpSync(join('public/assets', asset), join(root, asset));
    }
    makePlaceholders(parsed.manifest, root);
    expect(checkAssets(root)).toEqual([]);
  });

  it('schema failure is reported with its path', () => {
    const m = readManifest();
    m.fx[0].id = 'FX Sick';
    writeManifest(m);
    expect(checkAssets(root).join('\n')).toMatch(/schema: fx\.0\.id/);
  });

  it('missing required ids: breed default, audio key, trough state, layout id', () => {
    const m = readManifest();
    m.pigs = m.pigs.filter((p: Json) => p.id !== 'pig_hero');
    m.audio = m.audio.filter((a: Json) => a.id !== 'notify');
    delete m.props[0].states.half;
    writeManifest(m);
    const layout = JSON.parse(readFileSync('content/farm/layout.json', 'utf8')) as Json;
    layout.placements.push({ id: 'env_rainbow', layer: 0, x: 0.5, y: 0.1 });
    const layoutPath = join(root, 'layout.json');
    writeFileSync(layoutPath, JSON.stringify(layout));
    const errors = checkAssets(root, layoutPath).join('\n');
    expect(errors).toContain('pig_hero: missing pigs row');
    expect(errors).toContain('notify: missing audio row');
    expect(errors).toContain('prop_feed_trough: missing state "half"');
    expect(errors).toContain('layout: placement "env_rainbow" has no manifest row');
  });

  it('duplicate id, missing file and orphan file', () => {
    const m = readManifest();
    m.ui.push({ ...m.ui[0] });
    writeManifest(m);
    rmSync(join(root, 'fx', 'fx_coin.png'), { force: true });
    writeFileSync(join(root, 'ui', 'ui_icon_unused.png'), blankPng(128, 128));
    const errors = checkAssets(root).join('\n');
    expect(errors).toContain('ui_icon_hunger: duplicate id');
    expect(errors).toContain('fx_coin: missing file fx/fx_coin.png');
    expect(errors).toContain('orphan file: ui/ui_icon_unused.png');
  });

  it('wrong canvas size and pig feet line', () => {
    writeFileSync(join(root, 'ui', 'ui_icon_gold.png'), blankPng(100, 128));
    const tall = new PNG({ width: 512, height: 512 });
    for (let y = 0; y < 300; y++)
      for (let x = 100; x < 200; x++) tall.data[(y * 512 + x) * 4 + 3] = 255;
    writeFileSync(join(root, 'pigs', 'base', 'pig_classic.png'), PNG.sync.write(tall));
    const errors = checkAssets(root).join('\n');
    expect(errors).toContain('ui_icon_gold: ui/ui_icon_gold.png is 100x128, expected 128x128');
    expect(errors).toMatch(/pig_classic: .* feet line at 59%/);
  });

  it('fx sheet size follows frames; particles are 64 px', () => {
    writeFileSync(join(root, 'fx', 'fx_zzz.png'), blankPng(256, 256));
    writeFileSync(join(root, 'fx', 'fx_heart.png'), blankPng(256, 256));
    const errors = checkAssets(root).join('\n');
    expect(errors).toContain('fx_zzz: fx/fx_zzz.png is 256x256, expected 768x256');
    expect(errors).toContain('fx_heart: fx/fx_heart.png is 256x256, expected 64x64');
  });

  it('production rows: audio needs credit + license, pig corners transparent', () => {
    const m = readManifest();
    m.audio[0].status = 'production';
    delete m.audio[0].credit;
    delete m.audio[0].license;
    m.pigs[0].status = 'production';
    writeManifest(m);
    const solid = new PNG({ width: 512, height: 512 });
    solid.data.fill(255, 0, 512 * 420 * 4); // opaque down to the feet line, corners painted
    writeFileSync(join(root, 'pigs', 'base', 'pig_classic.png'), PNG.sync.write(solid));
    writeFileSync(join(root, 'audio', 'music_farm.mp3'), silentMp3());
    const errors = checkAssets(root).join('\n');
    expect(errors).toContain('music_farm: production audio needs credit and license');
    expect(errors).toContain('pig_classic: pigs/base/pig_classic.png corners are not transparent');
  });

  it('file names must be lowercase snake_case', () => {
    const m = readManifest();
    m.ui[0].asset = 'ui/UI-Icon.png';
    writeManifest(m);
    expect(checkAssets(root).join('\n')).toMatch(/schema: ui\.0\.asset/);
  });
});
