// The shared draft → trial → apply flow of the admin's map tabs (tools/admin/layoutWorkshop.ts), and what each step rests on.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import plazaFile from '../../content/plaza/layout.json';
import { plazaPlacementSchema } from '../../content/schemas/plaza/layout';
import { layoutIssues, spotReferenceProblems } from '../../scripts/admin/rules';
import { layoutPreview } from '../../src/app/devLayoutPreview';
import { layoutPreviewWorld } from '../../src/app/devMemoryPlatform';
import { parseWorldSave } from '../../src/app/saveCodec';
import { aquariumOf } from '../../src/areas/aquarium/logic/save/lens';
import { PLAZA_LAYOUT } from '../../src/areas/plaza/logic/config/content';
import { AQUARIUM_LAYOUT, CLOUD_LAYOUT } from '../../src/core/config/areaLayout';
import { changedView, moveSpot, withMenuTop } from '../../tools/admin/areaLayoutModel';
import { plazaDrawOrder } from '../../tools/admin/layoutModel';
import { PLAZA_PORTALS, properties } from '../../tools/admin/layoutProps';
import { layoutDraft, type LayoutOf } from '../../tools/admin/layoutWorkshop';

function memoryStorage(): Storage {
  const items = new Map<string, string>();
  return {
    get length() { return items.size; },
    clear: () => items.clear(),
    getItem: (k) => items.get(k) ?? null,
    key: (i) => [...items.keys()][i] ?? null,
    removeItem: (k) => void items.delete(k),
    setItem: (k, v) => void items.set(k, v),
  };
}
beforeEach(() => {
  vi.stubGlobal('localStorage', memoryStorage());
  vi.stubGlobal('sessionStorage', memoryStorage());
});
afterEach(() => vi.unstubAllGlobals());

const PLAZA_FILE = plazaFile as unknown as LayoutOf<'plaza'>;
const key = (area: string) => `sobi-admin:layout-draft:${area}:v1`;

describe('a stored draft', () => {
  const moved = moveSpot(AQUARIUM_LAYOUT, 2, 'rod', 1400, 300);
  it('comes back after a reload, for its own Area only', () => {
    localStorage.setItem(key('aquarium'), JSON.stringify({ base: AQUARIUM_LAYOUT, value: moved }));
    const draft = layoutDraft('aquarium', AQUARIUM_LAYOUT);
    expect(draft.value).toEqual(moved);
    expect([draft.changed, draft.unsaved, draft.conflict]).toEqual([true, false, false]);
    expect(layoutDraft('cloud', CLOUD_LAYOUT).changed).toBe(false);
  });
  it('is a conflict when the published layout changed underneath', () => {
    localStorage.setItem(key('aquarium'), JSON.stringify({ base: AQUARIUM_LAYOUT, value: moved }));
    expect(layoutDraft('aquarium', withMenuTop(AQUARIUM_LAYOUT, 40)).conflict).toBe(true);
  });
  it('is dropped once it is what the game uses, and refused with a message when broken', () => {
    localStorage.setItem(key('aquarium'), JSON.stringify({ base: AQUARIUM_LAYOUT, value: moved }));
    expect(layoutDraft('aquarium', moved).changed).toBe(false);
    localStorage.setItem(key('plaza'), JSON.stringify({ base: PLAZA_FILE, value: { placements: [] } }));
    const plaza = layoutDraft('plaza', PLAZA_FILE);
    expect(plaza.error).not.toBe('');
    expect(plaza.value).toEqual(PLAZA_FILE);
  });
  it('keeps the colours as the file writes them (the schema reads them as numbers)', () => {
    const next = { ...PLAZA_FILE, portalReach: 150 };
    localStorage.setItem(key('plaza'), JSON.stringify({ base: PLAZA_FILE, value: next }));
    const draft = layoutDraft('plaza', PLAZA_FILE);
    expect([draft.error, draft.changed, draft.conflict]).toEqual(['', true, false]);
    expect(draft.value.palette).toEqual(plazaFile.palette);
  });
});

describe('references checked before applying', () => {
  it('a spot layout keeps the frame, the views and the spots of the file', () => {
    expect(spotReferenceProblems(AQUARIUM_LAYOUT, moveSpot(AQUARIUM_LAYOUT, 0, 'shop', 1200, 700))).toEqual([]);
    const lost = structuredClone(AQUARIUM_LAYOUT);
    delete lost.views[1]!.spots.rod; // optional for the schema, needed by the level's scene
    expect(spotReferenceProblems(AQUARIUM_LAYOUT, lost).join()).toMatch(/level_2: thiếu rod/);
    expect(spotReferenceProblems(AQUARIUM_LAYOUT, { ...AQUARIUM_LAYOUT, views: AQUARIUM_LAYOUT.views.slice(0, 4) })).toHaveLength(1);
    expect(spotReferenceProblems(CLOUD_LAYOUT, { ...CLOUD_LAYOUT, designSize: { width: 1000, height: 900 } })).toHaveLength(1);
  });
  it('the form of every plaza door offers that door, so an edit never cuts it off', () => {
    const doors = PLAZA_FILE.placements.flatMap((p, i) => (p.portal ? [[p.portal, i] as const] : []));
    expect(doors).toHaveLength(5);
    for (const [portal, i] of doors) {
      expect(properties(PLAZA_FILE.placements, i, PLAZA_FILE.designSize, PLAZA_PORTALS)).toContain(`<option value="${portal}" selected>`);
    }
  });
  it('a plaza signpost names a door that exists', () => {
    const portals = PLAZA_LAYOUT.placements.flatMap((p) => p.portal ?? []);
    const assetIds = new Set(PLAZA_LAYOUT.placements.flatMap((p) => [p.id, p.fallback ?? p.id]));
    const errors = (rows: typeof PLAZA_LAYOUT.placements) => layoutIssues(rows, { assetIds, troughId: '', plaza: { portals } }).filter((i) => i.level === 'error').map((i) => i.text);
    expect(errors(PLAZA_LAYOUT.placements)).toEqual([]);
    const lost = PLAZA_LAYOUT.placements.map((p) => (p.sign === 'sky_tree' ? { ...p, sign: 'no_door' } : p));
    expect(errors(lost).join()).toMatch(/no_door/);
  });
});

describe('the trial', () => {
  it('reads the draft of every Area with a map tab, and nothing else', () => {
    const token = '0a1b2c3d-0000-4000-8000-000000000000';
    const put = (area: string) => sessionStorage.setItem(`sobi-admin:layout-preview:${token}`, JSON.stringify({ area, value: { a: 1 }, view: 2 }));
    for (const [area, place] of [['plaza', 'plaza'], ['farm', 'sobi_farm'], ['garden', 'sobi_garden'], ['aquarium', 'sobi_aquarium'], ['cloud', 'sobi_cloud']] as const) {
      put(area);
      const got = layoutPreview(`?draft=${token}`);
      expect([got.area, got.view, Object.keys(got.files)]).toEqual([place, 2, [`${area}/layout.json`]]);
      expect(got.files[`${area}/layout.json`]!({})).toEqual({ a: 1 });
    }
    put('constructor');
    expect(() => layoutPreview(`?draft=${token}`)).toThrow();
    expect(() => layoutPreview('')).toThrow();
  });
  it('plays a valid temporary world: every Area open, the tank at the level being edited', () => {
    for (const view of [0, 4]) {
      const world = layoutPreviewWorld(1_800_000_000_000, view);
      expect(world.world.unlockedAreas).toEqual(expect.arrayContaining(['sobi_garden', 'sobi_aquarium', 'sobi_cloud', 'sobi_adventure']));
      expect(aquariumOf(world).tank.level).toBe(view + 1);
      expect(parseWorldSave(JSON.stringify(world)).ok).toBe(true);
    }
  });
});

describe('editor helpers', () => {
  it('an undo step names the screen it changed', () => {
    expect(changedView(AQUARIUM_LAYOUT, moveSpot(AQUARIUM_LAYOUT, 3, 'eggs', 700, 700))).toBe(3);
    expect(changedView(AQUARIUM_LAYOUT, withMenuTop(AQUARIUM_LAYOUT, 50))).toBeNull();
  });
  it('the plaza draws by foot, a signpost over its door', () => {
    const rows = [
      { id: 'sign', layer: 4, x: 0, y: 0.3, sign: 'gate' },
      { id: 'gate', layer: 4, x: 0, y: 0.5, portal: 'gate' },
      { id: 'tree', layer: 0, x: 0, y: 0.6 },
    ];
    expect(plazaDrawOrder(rows).map((i) => rows[i]!.id)).toEqual(['gate', 'sign', 'tree']);
    expect(plazaPlacementSchema.safeParse(rows[0]).success).toBe(true);
  });
});
