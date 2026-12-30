import { PLAZA_ID } from '../core/player/player';

const PLACES: Record<string, string> = { plaza: PLAZA_ID, farm: 'sobi_farm', garden: 'sobi_garden', aquarium: 'sobi_aquarium', cloud: 'sobi_cloud' };

export interface LayoutPreview {
  /** The place the trial opens on. */
  area: string;
  /** The content files as the draft has them: given the file's own value, the value the game reads. */
  files: Record<string, (raw: unknown) => unknown>;
  /** The screen of the Area that was being edited (the Aquarium has one per tank level). */
  view: number;
  /** An Adventure area: which, and the point (px) of the thing that was being moved. */
  map?: { id: string; near: [number, number] | null };
  /** A balance trial: the Sobi World level and coins the temporary save starts with; only what they open is open. */
  start?: { level: number; coins: number };
}

/** The changed content files of a balance draft, whole. */
interface TuningDraft { files: Record<string, unknown>; level: number; coins: number }

interface AdventureDraft { map: { id: string }; ground: unknown; near: [number, number] | null }

/** One area of the Adventure and its walk grid; every other one stays as it is. */
function adventureFiles({ map, ground }: AdventureDraft): LayoutPreview['files'] {
  return {
    'adventure/maps.json': (raw) => ({ ...(raw as object), maps: (raw as { maps: { id: string }[] }).maps.map((m) => (m.id === map.id ? map : m)) }),
    'adventure/walk.json': (raw) => ({ ...(raw as object), maps: { ...(raw as { maps: object }).maps, [map.id]: ground } }),
  };
}

// The normal game content loader checks the corresponding schema after receiving this override.
export function layoutPreview(search: string): LayoutPreview {
  const token = new URLSearchParams(search).get('draft');
  if (!token || !/^[a-f0-9-]{36}$/.test(token)) throw new Error('Missing layout preview token. Open the preview from Admin.');
  const key = 'sobi-admin:layout-preview:' + token;
  const text = sessionStorage.getItem(key);
  if (!text) throw new Error('Layout draft unavailable. Open the preview from Admin.');
  const record = JSON.parse(text) as { area: string; value: unknown; view?: number };
  if (record.area === 'adventure') {
    const draft = record.value as AdventureDraft;
    return { area: 'sobi_adventure', files: adventureFiles(draft), view: 0, map: { id: draft.map.id, near: draft.near } };
  }
  if (record.area.startsWith('tuning:')) {
    const draft = record.value as TuningDraft;
    const files = Object.fromEntries(Object.entries(draft.files).map(([file, value]) => [file, () => value]));
    return { area: PLACES[record.area.slice(7)] ?? PLAZA_ID, files, view: 0, start: { level: draft.level, coins: draft.coins } };
  }
  const area = Object.hasOwn(PLACES, record.area) ? PLACES[record.area] : undefined;
  if (!area) throw new Error('Layout preview is unavailable for this area.');
  return { area, files: { [`${record.area}/layout.json`]: () => record.value }, view: record.view ?? 0 };
}
