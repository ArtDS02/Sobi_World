import { describe, expect, it } from 'vitest';
import scene from '../../scripts/art/map2d/scenes/forest_deep.json';
import { MAPS } from '../../src/areas/adventure/logic/config/content';
import { bindPack, mapObjects, objectKey, REQUIRED_STATES } from '../../src/areas/adventure/logic/map2d/bind';
import { FRAME_PICTURES, parsePack, type Pack, type PackObject } from '../../src/areas/adventure/logic/map2d/pack';

const map = MAPS.map_forest_deep!;
const LANDMARK = 'prop_adv_lm_f2@10,3';

const object = (kind: PackObject['kind'], id: string, state: string, file: string): PackObject => ({
  kind, id, state, file, chan: [20, 20], ax: 4, ay: 8, w: 8, h: 8, lop: 2,
});

/** A pack of Deep Forest with every object in every state; the landmark is a scene piece. */
const deep = (): Pack => {
  const objects = mapObjects(map).flatMap((o) =>
    o.kind === 'prop' ? [object(o.kind, o.id, 'default', 'v000')] : REQUIRED_STATES[o.kind].map((state) => object(o.kind, o.id, state, `obj-${o.id}-${state}`)),
  );
  const names = [...FRAME_PICTURES, ...new Set(['v000', ...objects.map((o) => o.file)])];
  return {
    width: 40, height: 30, cell: 10, walk: ['1111', '1111', '1111'], walkOpen: ['1111', '1111', '1111'], hiddenArea: [], start: [5, 5],
    pieces: [{ key: 'v000', x: 20, y: 20, ax: 4, ay: 8, w: 8, h: 8, layer: 2 }],
    monsters: [], mapId: map.id, objects,
    files: Object.fromEntries(names.map((n) => [n, `${n}.png`])),
  };
};

const refused = (change: (pack: Pack) => void) => {
  const pack = deep();
  change(pack);
  const result = bindPack(pack, map);
  return result.ok ? '' : result.reason;
};

describe('mapObjects', () => {
  it('lists every object of Deep Forest but its enemy groups', () => {
    const kinds = mapObjects(map).map((o) => o.kind);
    const count = (kind: string) => kinds.filter((k) => k === kind).length;
    expect(['chest', 'gate', 'exit', 'portal', 'spring', 'npc', 'lore', 'prop'].map(count)).toEqual([3, 2, 3, 0, 1, 1, 1, 1]);
    expect(kinds).toHaveLength(12);
    expect(mapObjects(map)).toContainEqual({ kind: 'prop', id: LANDMARK });
  });
});

describe('bindPack', () => {
  it('accepts a pack with every state of every object and binds it both ways', () => {
    expect(parsePack(deep()).ok).toBe(true);
    const bound = bindPack(deep(), map);
    expect(bound.ok).toBe(true);
    if (!bound.ok) return;
    expect(bound.objects.size).toBe(12);
    expect(bound.objects.get(objectKey('chest', 'chest_f2_vines'))?.get('open')?.file).toBe('obj-chest_f2_vines-open');
    expect([...bound.objects.get(objectKey('exit', 'exit_f2_east'))!.keys()]).toEqual(['locked', 'open']);
    expect(bound.pictures.get('obj-gate_f2_boulder-closed')).toEqual({ kind: 'gate', id: 'gate_f2_boulder', state: 'closed' });
    expect(bound.pictures.get('v000')).toEqual({ kind: 'prop', id: LANDMARK, state: 'default' });
  });

  it('refuses a pack of another map, or of none', () => {
    expect(refused((p) => (p.mapId = 'map_forest_edge'))).toMatch(/^mapId.*map_forest_edge/);
    expect(refused((p) => delete p.mapId)).toMatch(/^mapId/);
    // The mapId alone decides: the same objects under the right name pass.
    expect(refused(() => {})).toBe('');
  });

  it('refuses an id the content map does not have, also one of another kind', () => {
    expect(refused((p) => p.objects!.push(object('chest', 'chest_f9_none', 'closed', 'extra')))).toMatch(/'chest_f9_none' is not an object/);
    expect(refused((p) => (p.objects!.find((o) => o.id === 'chest_f2_vines')!.kind = 'gate'))).toMatch(/gate 'chest_f2_vines' is not an object/);
  });

  it.each([
    ['chest_f2_hidden', 'open'], ['gate_f2_vines', 'closed'],
    ['spring_f2', 'default'], ['npc_f2_shrine', 'default'], ['lore_f2_pond', 'default'], [LANDMARK, 'default'],
  ])('refuses a pack that misses %s %s', (id, state) => {
    expect(refused((p) => (p.objects = p.objects!.filter((o) => !(o.id === id && o.state === state))))).toContain(`'${id}' misses the state '${state}'`);
  });

  it('takes an exit without a picture: its path only goes on off the edge', () => {
    expect(refused((p) => (p.objects = p.objects!.filter((o) => o.kind !== 'exit')))).toBe('');
  });

  it('refuses a state the kind does not have', () => {
    expect(refused((p) => (p.objects![0]!.state = 'burnt'))).toMatch(/no state 'burnt'/);
  });
});

describe("the Deep Forest scene profile's objects", () => {
  const spec = scene.objects as {
    map: string;
    looks: Record<string, { states: Record<string, unknown[]> }>;
    use: Record<string, string | { piece: string }>;
  };

  it('gives every object of the content map a picture for every state the binding asks for', () => {
    expect(spec.map).toBe(map.id);
    // The painted scene still knows the portal it once had (1.1: scripts/maps/trimPack.ts takes it out).
    expect(Object.keys(spec.use).sort()).toEqual([...mapObjects(map).map((o) => o.id), map.id].sort());
    for (const o of mapObjects(map)) {
      const use = spec.use[o.id]!;
      const states = typeof use === 'string' ? Object.keys(spec.looks[use]!.states) : ['default'];
      expect(states.sort(), o.id).toEqual([...REQUIRED_STATES[o.kind]].sort());
    }
  });
});
