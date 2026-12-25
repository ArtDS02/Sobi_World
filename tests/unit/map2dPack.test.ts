import { describe, expect, it } from 'vitest';
import { FRAME_PICTURES, packFiles, parsePack, type Pack } from '../../src/areas/adventure/logic/map2d/pack';

/** A 40 × 30 pack: one tree, a seal with its broken picture, one creature with its shadow. */
const good = (): Pack => ({
  width: 40,
  height: 30,
  cell: 10,
  walk: ['1111', '1101', '1111'],
  walkOpen: ['1111', '1111', '1111'],
  brokenSeal: 2,
  hiddenArea: [[0, 0], [20, 0], [20, 20]],
  start: [5, 5],
  pieces: [
    { key: 'v000', x: 10, y: 20, ax: 4, ay: 8, w: 8, h: 8, layer: 2, order: 0, file: 'tree.png', group: null, hiddenCover: false, onlyOpen: false },
    { key: 'v001-vo', x: 20, y: 20, ax: 4, ay: 8, w: 8, h: 8, layer: 2, variantOf: 'v001' },
    { key: 'v001', x: 20, y: 20, ax: 4, ay: 8, w: 8, h: 8, layer: 2, file: 'seal.png', group: 'seal', seal: 2 },
    { key: 'quai-wolf', x: 30, y: 25, ax: 4, ay: 8, w: 8, h: 8, layer: 2, monster: 'wolf' },
  ],
  monsters: [{ id: 'wolf', key: 'quai-wolf', shadow: 'bong-wolf', sx: 26, sy: 23 }],
  files: {
    ...Object.fromEntries(FRAME_PICTURES.map((n) => [n, `${n}.png`])),
    ...Object.fromEntries(['v000', 'v001-vo', 'v001', 'quai-wolf', 'bong-wolf'].map((n) => [n, `vat/${n}.png`])),
  },
});

const refused = (change: (pack: Pack) => void) => {
  const pack = good();
  change(pack);
  const result = parsePack(pack);
  return result.ok ? '' : result.reason;
};

describe('parsePack', () => {
  it('accepts a pack of the right shape', () => {
    expect(parsePack(good())).toEqual({ ok: true, pack: good() });
  });

  it('refuses what the dev server sends for a missing file, and other non-packs', () => {
    for (const raw of ['<!doctype html><html></html>', null, undefined, [], {}]) {
      const result = parsePack(raw);
      expect(result.ok).toBe(false);
      expect(result.ok ? '' : result.reason).not.toBe('');
    }
  });

  it('refuses a grid with the wrong number of rows', () => {
    expect(refused((p) => p.walk.pop())).toMatch(/^walk: 2 rows/);
    expect(refused((p) => p.walk.push('1111'))).toMatch(/^walk: 4 rows/);
  });

  it('refuses a row of the wrong length or with another character', () => {
    expect(refused((p) => (p.walk[1] = '110'))).toMatch(/^walk: row 1/);
    expect(refused((p) => (p.walk[2] = '11111'))).toMatch(/^walk: row 2/);
    expect(refused((p) => (p.walk[1] = '11x1'))).toMatch(/^walk: row 1/);
  });

  it('refuses an open grid of another size', () => {
    expect(refused((p) => p.walkOpen.pop())).toMatch(/^walkOpen/);
    expect(refused((p) => (p.walkOpen[0] = '111'))).toMatch(/^walkOpen/);
  });

  it('refuses a size that is not whole cells', () => {
    expect(refused((p) => (p.width = 45))).toMatch(/^cell/);
  });

  it('refuses a variant of a piece that is not there', () => {
    expect(refused((p) => (p.pieces[1]!.variantOf = 'v999'))).toMatch(/variantOf 'v999'/);
  });

  it('lets several pieces wear one picture, loaded once', () => {
    const pack = good();
    const bush = { x: 12, y: 12, ax: 4, ay: 8, w: 8, h: 8, layer: 2, pic: 'k000' };
    pack.pieces.push({ ...bush, key: 'v002' }, { ...bush, key: 'v003', x: 22 });
    expect(parsePack(pack)).toMatchObject({ ok: false, reason: "files: no entry for picture 'k000'" });
    pack.files.k000 = 'k000.webp';
    expect(parsePack(pack)).toEqual({ ok: true, pack });
    expect(packFiles(pack, '/p').filter((f) => /k000|v002|v003/.test(f.url))).toEqual([{ key: 'm2d:k000', url: '/p/k000.webp' }]);
    pack.pieces.at(-1)!.key = 'v002';
    expect(parsePack(pack)).toMatchObject({ ok: false, reason: "piece key 'v002' is used twice" });
  });

  it('refuses a creature whose picture is not a piece', () => {
    expect(refused((p) => (p.monsters[0]!.key = 'quai-none'))).toMatch(/quai-none/);
  });

  it('refuses a broken seal without its broken picture', () => {
    expect(refused((p) => p.pieces.splice(1, 1))).toMatch(/v001-vo/);
  });

  it('refuses a start on a blocked cell or outside the pack', () => {
    expect(refused((p) => (p.start = [25, 15]))).toMatch(/^start/);
    expect(refused((p) => (p.start = [400, 5]))).toMatch(/^start/);
  });

  it('refuses a file table that misses a picture the game needs', () => {
    for (const picture of [...FRAME_PICTURES, 'v000', 'v001-vo', 'quai-wolf', 'bong-wolf'])
      expect(refused((p) => delete p.files[picture])).toBe(`files: no entry for picture '${picture}'`);
    expect(refused((p) => delete (p as Partial<Pack>).files)).toMatch(/^files/);
  });

  it.each(['', '/etc/a.png', '//host/a.png', '../a.png', 'vat/../../a.png', 'https://host/a.png', 'c:/a.png', 'vat\\a.png'])(
    'refuses a path that could leave the base (%j)',
    (bad) => {
      expect(refused((p) => (p.files.v000 = bad))).toMatch(/^files\.v000/);
    },
  );

  it('refuses a key used twice or one that is not a plain name', () => {
    expect(refused((p) => (p.pieces[0]!.key = 'nen'))).toMatch(/twice/);
    expect(refused((p) => (p.monsters[0]!.shadow = 'v000'))).toMatch(/twice/);
    expect(refused((p) => (p.pieces[0]!.key = '../v000'))).toMatch(/^pieces\.0\.key/);
  });
});

describe('parsePack with a map and state objects', () => {
  const chest = (state: string, file: string) => ({ kind: 'chest' as const, id: 'chest_a', state, file, chan: [20, 20] as [number, number], ax: 4, ay: 8, w: 8, h: 8, lop: 2 });
  /** The corner pack as a map's pack: no seal to name, a chest in two states and a prop that is the tree piece. */
  const mapped = (): Pack => {
    const pack = good();
    delete pack.brokenSeal;
    pack.mapId = 'map_a';
    pack.objects = [chest('closed', 'obj-closed'), chest('open', 'obj-open'), { ...chest('default', 'v000'), kind: 'prop', id: 'prop_a@1,1' }];
    pack.files['obj-closed'] = 'vat/obj-closed.png';
    pack.files['obj-open'] = 'vat/obj-open.png';
    return pack;
  };
  const refusedMapped = (change: (pack: Pack) => void) => {
    const pack = mapped();
    change(pack);
    const result = parsePack(pack);
    return result.ok ? '' : result.reason;
  };

  it('accepts it, without a brokenSeal, and keeps the map id and the objects', () => {
    expect(parsePack(mapped())).toEqual({ ok: true, pack: mapped() });
  });

  it('still reads a pack from before, which names no map', () => {
    for (const brokenSeal of [2, null]) {
      const result = parsePack({ ...good(), brokenSeal });
      expect(result.ok && result.pack.mapId === undefined && result.pack.objects === undefined).toBe(true);
    }
  });

  it('lists every object picture once, a piece it shares with an object included', () => {
    const urls = packFiles(mapped(), '/p').map((f) => f.url);
    expect(urls).toContain('/p/vat/obj-open.png');
    expect(urls.filter((u) => u === '/p/vat/v000.png')).toHaveLength(1);
    expect(new Set(urls).size).toBe(urls.length);
  });

  it('refuses objects without a map id', () => {
    expect(refusedMapped((p) => delete p.mapId)).toMatch(/^mapId/);
  });

  it('refuses a state listed twice and a picture shown by two entries', () => {
    expect(refusedMapped((p) => (p.objects![1]!.state = 'closed'))).toMatch(/state 'closed' is listed twice/);
    expect(refusedMapped((p) => (p.objects![1]!.file = 'obj-closed'))).toMatch(/'obj-closed' is used twice/);
  });

  it('refuses an object picture that is missing from the file table, or takes a frame, creature or variant picture', () => {
    expect(refusedMapped((p) => delete p.files['obj-open'])).toBe("files: no entry for picture 'obj-open'");
    expect(refusedMapped((p) => (p.objects![0]!.file = 'nen'))).toMatch(/'nen' is used twice/);
    expect(refusedMapped((p) => (p.objects![0]!.file = 'quai-wolf'))).toMatch(/takes a creature or a variant/);
    expect(refusedMapped((p) => (p.objects![0]!.file = 'v001-vo'))).toMatch(/takes a creature or a variant/);
  });

  it('refuses a kind it does not know', () => {
    expect(refusedMapped((p) => ((p.objects![0] as { kind: string }).kind = 'monster'))).toMatch(/^objects\.0\.kind/);
  });
});

describe('packFiles', () => {
  const files = packFiles(good(), '/packs/corner/');
  const urlOf = (key: string) => files.find((f) => f.key === key)?.url;

  it('takes every path from the file table, and only for the pictures the game needs', () => {
    const pack = good();
    pack.files.nen = 'ground/base.webp';
    pack.files.extra = 'extra.png';
    const listed = packFiles(pack, '/p');
    expect(listed.find((f) => f.key === 'm2d:nen')?.url).toBe('/p/ground/base.webp');
    expect(listed.some((f) => f.key === 'm2d:extra')).toBe(false);
  });

  it('lists the five frame pictures at the root of the pack', () => {
    expect(FRAME_PICTURES).toHaveLength(5);
    for (const name of FRAME_PICTURES) expect(urlOf(`m2d:${name}`)).toBe(`/packs/corner/${name}.png`);
  });

  it('lists every piece, the broken one included, and the creature shadows under vat/', () => {
    for (const name of [...good().pieces.map((p) => p.key), 'bong-wolf']) expect(urlOf(`m2d:${name}`)).toBe(`/packs/corner/vat/${name}.png`);
    expect(files).toHaveLength(FRAME_PICTURES.length + good().pieces.length + 1);
  });

  it('gives unique prefixed keys and urls under the base', () => {
    expect(new Set(files.map((f) => f.key)).size).toBe(files.length);
    expect(files.every((f) => f.key.startsWith('m2d:') && f.url.startsWith('/packs/corner/') && !f.url.includes('//'))).toBe(true);
  });
});
