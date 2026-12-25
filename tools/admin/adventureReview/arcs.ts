// The story arc, region colour and running number of every map on the review page. The arcs are those of
// docs/ADVENTURE_STORY_ARCS_MYSTERY.md §2, the maps of a region those of content/adventure/zones.json (its main road, then the side maps).
import zonesFile from '../../../content/adventure/zones.json';
import atlasFile from '../../../docs/maps/atlas/world_atlas.json';

export interface Region { arc: number; zone: string; name: string; color: string; entry: string; theme: string; maps: string[] }
export interface Spot { id: string; x: number; y: number; cols: number; rows: number; under: boolean }

const ORDER: Omit<Region, 'name' | 'maps'>[] = [
  { arc: 1, zone: 'zone_forest', color: '#2f8447', entry: 'Khởi đầu · mở đầu truyện ở Rừng Sâu', theme: 'Mất mát, lên đường' },
  { arc: 2, zone: 'zone_mountain', color: '#c0392f', entry: 'Lõi Rừng → Chân Núi', theme: 'Cơn giận, lò rèn' },
  { arc: 2, zone: 'zone_coast', color: '#14849a', entry: 'Đầm Sương → Bãi Vỏ Sò', theme: 'Ký ức chìm' },
  { arc: 3, zone: 'zone_ruins', color: '#7b6555', entry: 'Đỉnh Dung Nham → Cổng Tàn Tích', theme: 'Người canh phong ấn đã bỏ đi' },
  { arc: 4, zone: 'zone_turtle', color: '#cf6412', entry: 'Vịnh Đắm Tàu → Bờ Mai Nứt', theme: 'Lưng Quy Sơn đang nứt' },
  { arc: 4, zone: 'zone_storm', color: '#4663cf', entry: 'Đèo Gió → Bến Gió Lên', theme: 'Núi bay từ Great Fracture' },
  { arc: 5, zone: 'zone_sleepless', color: '#8445b8', entry: 'Điện Phong Ấn → Cửa Thung Mộng', theme: 'Bóng tối là nghỉ ngơi' },
  { arc: 5, zone: 'zone_darklamp', color: '#927300', entry: 'Ngọn Cây Mai → Phố Đồng Hồ Tắt', theme: 'Thắp lại đèn' },
];

export const regions: Region[] = ORDER.map((r) => {
  const zone = zonesFile.zones.find((z) => z.id === r.zone);
  if (!zone) throw new Error('Thiếu vùng ' + r.zone);
  return { ...r, name: zone.nameVi, maps: [...zone.maps, ...(zone.branches ?? [])] };
});
export const arcs = [...new Set(regions.map((r) => r.arc))];
export const mapOrder = regions.flatMap((r) => r.maps);
export const numberOf = (id: string) => mapOrder.indexOf(id) + 1;
export const regionOf = (id: string) => regions.find((r) => r.maps.includes(id));

/** A creature lists its region by a short name ("Rừng", "Núi", "Tàn Tích"…), the last act by its own. */
export const regionNamed = (name: string) => regions.find((r) => r.name === name || r.name.startsWith(name + ' ') || r.name.includes(' ' + name + ' '));

/** The four maps below ground have no place on the shared grid: they stand in a row under it. */
const UNDER: Spot[] = [
  { id: 'map_mountain_mine', x: 0, y: 200, cols: 64, rows: 36, under: true },
  { id: 'map_mountain_tunnels', x: 68, y: 200, cols: 72, rows: 40, under: true },
  { id: 'map_ruins_crypt', x: 144, y: 200, cols: 72, rows: 40, under: true },
  { id: 'map_coast_whirl', x: 220, y: 200, cols: 72, rows: 40, under: true },
];
export const spots: Spot[] = [
  ...Object.entries(atlasFile.maps).map(([id, m]) => ({ id, x: m.x, y: m.y, cols: m.cols, rows: m.rows, under: false })),
  ...UNDER,
];
/** Where two neighbours meet, in tiles of the shared grid. */
export const joints = atlasFile.links.map((l) => {
  const a = spots.find((s) => s.id === l.a)!, along = l.world_start + l.w / 2;
  const flat = l.side_a === 'N' || l.side_a === 'S';
  return flat ? { x: along, y: a.y + (l.side_a === 'S' ? a.rows : 0) } : { x: a.x + (l.side_a === 'E' ? a.cols : 0), y: along };
});
