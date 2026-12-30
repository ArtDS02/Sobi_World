// What "Cân bằng & tiến trình" shows: five tabs of small tables over the content files, each cell a number of the game (tuningFields.ts)
// or something worked out from them (profit an hour, the real chance of a drop) so the effect of an edit is seen beside it. Pure: the
// page draws it and the dev API reads the same list of fields.
import { vi } from '../../src/i18n/vi';
import { buyPlaces, keyOf, linked, read, xpStepKey, type Files, type Numbers } from './tuningFields';

export const TABS = [
  ['tien-trinh', 'Tiến trình'], ['gia', 'Giá'], ['thuong', 'Phần thưởng'], ['roi-do', 'Tỉ lệ rơi'], ['cong-thuc', 'Công thức'],
] as const;
export type Tab = (typeof TABS)[number][0];

/** The numbers shown now, by key. */
export type At = (key: string) => number;
export interface NumberCell {
  key: string;
  /** Whole numbers only unless said otherwise. */
  real?: boolean;
  /** Kept as a share 0..1, typed as a percentage. */
  share?: boolean;
}
export interface WorkedCell { work: (at: At) => number | null; unit?: string; digits?: number }
export type Cell = NumberCell | WorkedCell | null;
export interface Row { id: string; name: string; note?: string; cells: Cell[]; head?: boolean }
export interface Group { id: string; tab: Tab; title: string; note?: string; cols: string[]; rows: Row[]; /** Rows are levels: a bulk change takes a range of them. */ levels?: boolean }

export const isNumber = (c: Cell): c is NumberCell => c !== null && 'key' in c;
export type NameOf = (id: string) => string;

const AREA: Record<string, string> = { sobi_farm: 'Farm', sobi_garden: 'Garden', sobi_aquarium: 'Aquarium', sobi_cloud: 'Cloud', sobi_adventure: 'Adventure' };
const ACTION: Record<string, string> = {
  FEED: 'Cho heo ăn', CLEAN: 'Tắm heo', MANURE: 'Dọn phân', SELL: 'Xuất chuồng', BREED: 'Phối giống', ORDER: 'Giao đơn của trại', DISCOVERY: 'Khám phá giống mới', PET: 'Vuốt ve',
  plant: 'Gieo trồng', water: 'Tưới', harvest: 'Thu hoạch', craft: 'Chế biến', fertilize: 'Bón phân', feed: 'Cho ăn', clean: 'Thay nước', catch: 'Câu được cá', release: 'Thả cá', pet: 'Vuốt ve',
  sell: 'Bán cá', breed: 'Cho đẻ trứng', treat: 'Chữa bệnh', collect: 'Nhặt vảy', upgrade: 'Nâng bể', battleWin: 'Thắng trận', zoneClear: 'Dọn xong vùng',
};
const TABLE: Record<string, string> = {
  treasure: 'Kho báu', boss: 'Trùm', chest_wood: 'Rương gỗ', chest_gold: 'Rương vàng', herbs: 'Bụi thảo mộc', ore_vein: 'Mạch quặng', cache_ancient: 'Kho cổ',
};
const PLACE: Record<string, string> = { forest: 'Rừng', mountain: 'Núi', ruins: 'Tàn Tích', coast: 'Bờ Biển', rift: 'Vết Nứt' };
export function tableName(id: string): string {
  const [, kind, place] = /^(.*)_(forest|mountain|ruins|coast|rift)$/.exec(id) ?? [];
  return kind ? `${TABLE[kind] ?? kind} · ${PLACE[place!]}` : (TABLE[id] ?? id);
}

type Item = { id: string; area: string; priceGold: number; sellGold?: number };
type Counts = Record<string, number>;
type Plant = { id: string; nameVi: string; seedItem: string; produceItem: string; growHours: number; yield: number };
type Loot = { rolls: number; coins: number[]; gemChance: number; gems: number[]; entries: { itemId: string; weight: number; min: number; max: number }[] };
type Recipe = { id: string; nameVi?: string; building?: string; inputs: Counts; outputs: Counts; durationMin?: number };

const n = (file: string, ...path: (string | number)[]): NumberCell => ({ key: keyOf(file, ...path) });
const real = (c: NumberCell): NumberCell => ({ ...c, real: true });
const share = (c: NumberCell): NumberCell => ({ ...c, real: true, share: true });
const ITEMS = 'shared/items.json';

export function groupsOf(files: Files, nameOf: NameOf): Group[] {
  const f = <T>(file: string) => files[file] as T;
  /** The cell, or nothing when the game has no such number. */
  const has = (c: NumberCell): Cell => (read(files, c.key) === null ? null : c);
  const sellKey = (id: string) => keyOf(ITEMS, 'items', `@${id}`, 'sellGold');
  const items = f<{ items: Item[] }>(ITEMS).items;
  const itemOf = new Map(items.map((i) => [i.id, i]));
  const buyKey = new Map(items.map((i) => [i.id, buyPlaces(files, i.id)[0]?.key]));
  const sell = (id: string) => (at: At) => (itemOf.get(id)?.sellGold === undefined ? 0 : at(sellKey(id)));
  const buy = (id: string) => (at: At) => (buyKey.get(id) ? at(buyKey.get(id)!) : 0);
  /** What one is worth to the player: what it sells for, else what it costs. */
  const worth = (id: string) => (at: At) => sell(id)(at) || buy(id)(at);
  const groups: Group[] = [];
  const add = (tab: Tab, id: string, title: string, cols: string[], rows: Row[], more: Partial<Group> = {}) => {
    if (rows.length) groups.push({ id, tab, title, cols, rows, ...more });
  };

  // ---- Tiến trình
  add('tien-trinh', 'mo-khu', 'Mở khu', ['Cấp Sobi World', 'Phát triển thế giới'], ['garden', 'aquarium', 'cloud', 'adventure'].map((a) => ({
    id: a, name: AREA[`sobi_${a}`]!, cells: [has(n(`${a}/area.json`, 'unlock', 'worldLevel')), has(n(`${a}/area.json`, 'unlock', 'worldDevelopment'))],
  })), { note: 'Khu mở khi đủ cả hai điều kiện. Khu đã mở trong save cũ thì vẫn mở.' });
  const zones = f<{ zones: { id: string; nameVi: string; requiresCleared?: string; levels: number[] }[]; tables: Record<string, Loot> }>('adventure/zones.json');
  add('tien-trinh', 'vung', 'Mở vùng phiêu lưu', ['Cấp Sobi World'], zones.zones.map((z) => ({
    id: z.id, name: z.nameVi, note: `${z.requiresCleared ? `Sau khi xong ${zones.zones.find((o) => o.id === z.requiresCleared)?.nameVi ?? ''} · ` : ''}đội cấp ${z.levels.join('–')}`,
    cells: [n('adventure/zones.json', 'zones', `@${z.id}`, 'fromWorldLevel')],
  })));
  const world = f<{ worldLevel: { xp: number[]; rewards: { level: number }[] } }>('shared/progression.json').worldLevel;
  add('tien-trinh', 'cap', 'Cấp Sobi World', ['KN để lên cấp', 'Tổng KN', 'Thưởng xu', 'Thưởng Ngọc'], world.xp.slice(1).map((_, i) => {
    const level = i + 2;
    const r = world.rewards.findIndex((x) => x.level === level);
    return {
      id: String(level), name: `Cấp ${level}`, cells: [
        n('shared/progression.json', 'worldLevel', 'xpStep', level), { work: (at: At) => { let t = 0; for (let l = 2; l <= level; l += 1) t += at(xpStepKey(l)); return t; } },
        ...(r < 0 ? [null, null] : [n('shared/progression.json', 'worldLevel', 'rewards', r, 'coins'), n('shared/progression.json', 'worldLevel', 'rewards', r, 'gems')]),
      ],
    };
  }), { levels: true, note: 'Tăng KN làm save đang chơi tụt cấp hiển thị; giảm KN làm save lên cấp ngay.' });
  add('tien-trinh', 'phat-trien', 'Điểm phát triển thế giới', ['Giá trị'], [['perWorldLevel', 'Điểm mỗi cấp Sobi World'], ['codexEntriesPerPoint', 'Số mục Codex cho 1 điểm'], ['perBuildingLv3', 'Điểm mỗi công trình cấp 3']].map(([k, name]) => ({
    id: k!, name: name!, cells: [n('shared/progression.json', 'worldDevelopment', k!)],
  })));
  const slots = f<{ balance: { SLOT_UNLOCKS: Counts } }>('farm/balance.json').balance.SLOT_UNLOCKS;
  add('tien-trinh', 'o-chuong', 'Ô chuồng Farm', ['Giá xu', 'Cấp cần'], Object.keys(slots).map((s) => ({ id: s, name: `Ô số ${s}`, cells: [n('farm/balance.json', 'balance', 'SLOT_UNLOCKS', s, 'cost'), n('farm/balance.json', 'balance', 'SLOT_UNLOCKS', s, 'level')] })));
  for (const [area, unit, tiers] of [['garden', 'ô đất', 'zones'], ['cloud', 'ô hoa', 'tiers']] as const) {
    const file = `${area}/balance.json`;
    const b = f<{ plotExpansions: { plots: number }[] }>(file);
    add('tien-trinh', `mo-o-${area}`, `Mở rộng ${AREA[`sobi_${area}`]}`, ['Giá xu', 'Cấp cần'], b.plotExpansions.map((e, i) => ({ id: String(e.plots), name: `${e.plots} ${unit}`, cells: [n(file, 'plotExpansions', i, 'price'), has(n(file, 'plotExpansions', i, 'level'))] })));
    const t = `${area}/${tiers}.json`;
    add('tien-trinh', `bac-${area}`, `Nâng bậc ${AREA[`sobi_${area}`]}`, ['Cấp cần', 'Giá gốc', 'Bội thu %'], f<{ steps: unknown[] }>(t).steps.map((_, i) => ({ id: String(i), name: `Lên bậc ${i + 2}`, cells: [n(t, 'steps', i, 'worldLevel'), n(t, 'steps', i, 'baseCoins'), real(n(t, 'steps', i, 'bonusPct'))] })));
  }
  const tank = f<{ tank: { levels: unknown[] } }>('aquarium/balance.json').tank.levels;
  add('tien-trinh', 'be-ca', 'Nâng bể Aquarium', ['Giá xu', 'Sức chứa'], tank.slice(1).map((_, i) => ({ id: String(i + 2), name: `Bể cấp ${i + 2}`, cells: [n('aquarium/balance.json', 'tank', 'levels', i + 1, 'price'), n('aquarium/balance.json', 'tank', 'levels', i + 1, 'capacity')] })));
  add('tien-trinh', 'cong-nghe', 'Công nghệ', ['Giá xu', 'Hiệu quả'], f<{ techs: { id: string; nameVi: string; levels: unknown[] }[] }>('shared/tech.json').techs.flatMap((t) => t.levels.map((_, i) => ({ id: `${t.id}-${i}`, name: `${t.nameVi} ${i + 1}`, cells: [n('shared/tech.json', 'techs', `@${t.id}`, 'levels', i, 'coins'), real(n('shared/tech.json', 'techs', `@${t.id}`, 'levels', i, 'value'))] }))));
  const works: Row[] = [
    ...f<{ sprinkler: { plots: number }[] }>('garden/balance.json').sprinkler.map((s, i) => ({ id: `tuoi-${i}`, name: `Vòi tưới ${s.plots} ô`, cells: [n('garden/balance.json', 'sprinkler', i, 'price')] })),
    { id: 'mill', name: 'Máy xay', cells: [n('garden/balance.json', 'buildings', 'mill', 'price')] }, { id: 'composter', name: 'Thùng ủ', cells: [n('garden/balance.json', 'buildings', 'composter', 'price')] },
    { id: 'cauldron', name: 'Vạc nấu', cells: [n('cloud/balance.json', 'cauldron', 'price')] },
    ...f<{ spring: { levels: unknown[] } }>('cloud/balance.json').spring.levels.slice(1).map((_, i) => ({ id: `suoi-${i}`, name: `Suối mây cấp ${i + 2}`, cells: [n('cloud/balance.json', 'spring', 'levels', i + 1, 'price')] })),
  ];
  add('tien-trinh', 'cong-trinh', 'Công trình', ['Giá xu'], works);

  // ---- Giá
  for (const [area, label] of Object.entries(AREA)) {
    add('gia', `vat-pham-${area.slice(5)}`, `Vật phẩm ${label}`, ['Giá mua', 'Giá bán', 'Bán lại được'], items.filter((i) => i.area === area).flatMap((i) => {
      const places = buyPlaces(files, i.id);
      const first = places[0];
      // A shop that asks another price than the item's own is a price of its own.
      const others = places.filter((p) => p.price !== first!.price).filter((p, at, all) => all.findIndex((o) => o.price === p.price) === at);
      const sold = has(n(ITEMS, 'items', `@${i.id}`, 'sellGold'));
      if (!first && !sold) return [];
      return [
        { id: i.id, name: nameOf(i.id), cells: [first ? { key: first.key } : null, sold, first && sold ? { work: (at: At) => (at(first.key) ? (at(sellKey(i.id)) / at(first.key)) * 100 : null), unit: '%' } : null] },
        ...others.map((p, at) => ({ id: `${i.id}-${at}`, name: nameOf(i.id), note: 'Giá ở cửa hàng khác', cells: [{ key: p.key }, null, null] })),
      ];
    }), { note: 'Giá mua đổi cùng lúc ở mọi cửa hàng đang bán cùng giá. Gói nhiều món chỉnh ở trang Cửa hàng Farm.' });
  }
  for (const [file, list, title] of [['garden/crops.json', 'crops', 'Cây trồng'], ['cloud/flowers.json', 'flowers', 'Hoa']] as const) {
    add('gia', list === 'crops' ? 'cay-trong' : 'hoa', `Hiệu quả ${title}`, ['Giờ lớn', 'Sản lượng', 'Giá hạt', 'Giá bán', 'Lời / ô / giờ'], f<Record<string, Plant[]>>(file)[list]!.map((c) => {
      const [grow, out] = [real(n(file, list, `@${c.id}`, 'growHours')), n(file, list, `@${c.id}`, 'yield')];
      return { id: c.id, name: c.nameVi, cells: [grow, out, { work: buy(c.seedItem) }, { work: sell(c.produceItem) }, { work: (at) => (at(out.key) * sell(c.produceItem)(at) - buy(c.seedItem)(at)) / at(grow.key), unit: 'xu', digits: 1 }] };
    }), { note: 'Lời tính khi tưới đủ, không bón phân, không tính bậc đất.' });
  }
  const fish = 'aquarium/fish.json';
  add('gia', 'ca', 'Loài cá', ['Giá trong bể', 'Giờ lớn', 'Độ hay cắn câu', 'Giờ ra vảy', 'Giá bể / giờ'], f<{ fish: { id: string; nameVi: string }[] }>(fish).fish.map((x) => {
    const c = (k: string) => n(fish, 'fish', `@${x.id}`, k);
    return { id: x.id, name: x.nameVi, cells: [has(c('tankGold')), has(real(c('growHours'))), has(real(c('catchWeight'))), has(real(c('scaleHours'))), { work: (at) => at(c('tankGold').key) / at(c('growHours').key), unit: 'xu', digits: 1 }] };
  }));
  add('gia', 'trang-tri', 'Trang trí Farm', ['Giá mua', 'Cấp cần', 'Vui vẻ'], f<{ decor: { id: string }[] }>('farm/decor.json').decor.map((d) => ({ id: d.id, name: nameOf(d.id), cells: ['priceGold', 'unlockLevel', 'happyBonus'].map((k) => has(real(n('farm/decor.json', 'decor', `@${d.id}`, k)))) })));
  add('gia', 'he-so', 'Hệ số giá', ['Hệ số'], [
    ...([['GOOD', 'Tốt'], ['GREAT', 'Rất tốt'], ['EXCELLENT', 'Xuất sắc'], ['PERFECT', 'Hoàn hảo']] as const).map(([k, name]) => ({ id: k, name: `Chất lượng ${name}`, cells: [real(n('shared/quality.json', 'priceFactor', k))] })),
    { id: 'up', name: 'Chợ: nhóm đang chuộng', cells: [real(n('shared/valuation.json', 'market', 'up', 'factor'))] }, { id: 'down', name: 'Chợ: nhóm đang ế', cells: [real(n('shared/valuation.json', 'market', 'down', 'factor'))] },
    { id: 'merchant', name: 'Thương nhân: cộng thêm khi thu mua', cells: [real(n('shared/merchant.json', 'demandBonus'))] },
  ]);

  // ---- Phần thưởng
  const xpFiles: [string, string, (string | number)[]][] = [['Farm', 'farm/balance.json', ['balance', 'XP']], ...['garden', 'aquarium', 'cloud', 'adventure'].map((a): [string, string, string[]] => [AREA[`sobi_${a}`]!, `${a}/balance.json`, ['xp']])];
  add('thuong', 'kn-hanh-dong', 'KN mỗi hành động', ['KN'], xpFiles.flatMap(([label, file, path]) => {
    const table = path.reduce<unknown>((o, k) => (o as Record<string, unknown>)[k], files[file]) as Counts;
    // cloud xp.spring is in the file, but no action of the game reads it.
    return Object.keys(table).filter((k) => !(file.startsWith('cloud/') && k === 'spring')).map((k) => ({ id: `${file}-${k}`, name: ACTION[k] ?? k, note: label, cells: [real(n(file, ...path, k))] }));
  }));
  const orders = 'shared/orders.json';
  add('thuong', 'don-hang', 'Đơn hàng', ['Giá trị'], [
    { id: 'mult', name: 'Bảng đơn: hệ số so với giá bán', cells: [real(n(orders, 'rewardMultiplier'))] }, { id: 'min', name: 'Bảng đơn: KN thấp nhất', cells: [n(orders, 'xp', 'min')] }, { id: 'max', name: 'Bảng đơn: KN cao nhất', cells: [n(orders, 'xp', 'max')] },
    { id: 'per', name: 'Bảng đơn: số xu cho 1 KN', cells: [real(n(orders, 'xp', 'coinsPerXp'))] }, { id: 'reroll', name: 'Bảng đơn: Ngọc để đổi đơn', cells: [n(orders, 'rerollGems')] },
    { id: 'merchant', name: 'Thương nhân: hệ số thưởng', cells: [real(n('shared/merchant.json', 'offers', 'rewardMultiplier'))] }, { id: 'tokens', name: 'Thương nhân: Vé Lễ Hội mỗi đơn', cells: [n('shared/merchant.json', 'offers', 'tokens')] },
  ]);
  const goals = f<Record<'daily' | 'weekly', { templates: { id: string }[] }>>('shared/goals.json');
  for (const [kind, title] of [['daily', 'Mục tiêu ngày'], ['weekly', 'Nhiệm vụ tuần']] as const) {
    const names = vi.goals[kind].templates as Record<string, string>;
    const g = (...p: (string | number)[]) => n('shared/goals.json', kind, ...p);
    add('thuong', kind === 'daily' ? 'muc-tieu-ngay' : 'nhiem-vu-tuan', title, ['Số ít nhất', 'Số nhiều nhất', 'Xu thấp', 'Xu cao', ...(kind === 'weekly' ? ['Ngọc thấp', 'Ngọc cao'] : [])], [
      ...goals[kind].templates.map((t) => ({ id: t.id, name: (names[t.id] ?? t.id).replace(' {n}', ''), cells: [g('templates', `@${t.id}`, 'min'), g('templates', `@${t.id}`, 'max'), g('templates', `@${t.id}`, 'coins', 0), g('templates', `@${t.id}`, 'coins', 1), ...(kind === 'weekly' ? [g('templates', `@${t.id}`, 'gems', 0), g('templates', `@${t.id}`, 'gems', 1)] : [])] })),
    ]);
    add('thuong', `xong-${kind}`, `Xong hết ${title.toLowerCase()}`, ['Thưởng'], [['coins', 'Xu'], ['xp', 'KN'], ['gems', 'Ngọc'], ['eventTokens', 'Vé Lễ Hội']].flatMap(([k, name]) => (has(g('bonus', k!)) ? [{ id: k!, name: name!, cells: [g('bonus', k!)] }] : [])));
  }
  add('thuong', 'dang-nhap', 'Quà đăng nhập', ['Xu', 'Thức ăn', 'Thuốc'], f<{ REWARDS: unknown[] }>('shared/daily.json').REWARDS.map((_, i) => ({ id: String(i), name: `Ngày ${i + 1}`, cells: ['gold', 'food', 'medicine'].map((k) => n('shared/daily.json', 'REWARDS', i, k)) })));
  add('thuong', 'thanh-tuu', 'Thành tựu', ['Đích', 'Ngọc', 'KN'], f<{ achievements: { id: string }[] }>('shared/achievements.json').achievements.map((a) => ({ id: a.id, name: nameOf(a.id), cells: ['target', 'gems', 'xp'].map((k) => has(n('shared/achievements.json', 'achievements', `@${a.id}`, k))) })));
  const kinds: Record<string, string> = { crop: 'Cây trồng', item: 'Vật phẩm', fish: 'Cá', flower: 'Hoa' };
  add('thuong', 'codex', 'Codex', ['Số mục', 'Xu', 'KN', 'Ngọc'], [
    ...Object.keys(f<{ discovery: object }>('shared/codex.json').discovery).map((k) => ({ id: k, name: `Khám phá: ${kinds[k] ?? k}`, cells: [null, n('shared/codex.json', 'discovery', k, 'coins'), n('shared/codex.json', 'discovery', k, 'xp'), null] })),
    ...f<{ milestones: { id: string; entries: number }[] }>('shared/codex.json').milestones.map((m) => ({ id: m.id, name: `Mốc ${m.entries} mục`, cells: ['entries', 'coins', 'xp', 'gems'].map((k) => n('shared/codex.json', 'milestones', `@${m.id}`, k)) })),
  ]);

  // ---- Tỉ lệ rơi
  const z = 'adventure/zones.json';
  const worthOf = (id: string, t: Loot) => (at: At) => {
    const k = (i: number, x: string) => at(keyOf(z, 'tables', id, 'entries', i, x));
    const total = t.entries.reduce((s, _, i) => s + k(i, 'weight'), 0);
    const one = t.entries.reduce((s, e, i) => s + k(i, 'weight') * ((k(i, 'min') + k(i, 'max')) / 2) * worth(e.itemId)(at), 0);
    return (total ? (one / total) * at(keyOf(z, 'tables', id, 'rolls')) : 0) + (at(keyOf(z, 'tables', id, 'coins', 0)) + at(keyOf(z, 'tables', id, 'coins', 1))) / 2;
  };
  const tables = Object.entries(zones.tables);
  add('roi-do', 'bang-roi', 'Tổng quan bảng rơi', ['Số lượt rút', 'Xu thấp', 'Xu cao', 'Có Ngọc', 'Ngọc thấp', 'Ngọc cao', 'Đáng giá'], tables.map(([id, t]) => ({
    id, name: tableName(id), cells: [n(z, 'tables', id, 'rolls'), n(z, 'tables', id, 'coins', 0), n(z, 'tables', id, 'coins', 1), share(n(z, 'tables', id, 'gemChance')), n(z, 'tables', id, 'gems', 0), n(z, 'tables', id, 'gems', 1), { work: worthOf(id, t), unit: 'xu' }],
  })), { note: 'Đáng giá là trung bình một lần mở: xu cộng giá bán của đồ rơi.' });
  for (const [id, t] of tables) {
    const w = (i: number) => n(z, 'tables', id, 'entries', i, 'weight');
    const p = (i: number, at: At) => at(w(i).key) / t.entries.reduce((s, _, j) => s + at(w(j).key), 0);
    add('roi-do', `bang-${id}`, tableName(id), ['Trọng số', 'Ít nhất', 'Nhiều nhất', 'Mỗi lượt', 'Mỗi lần mở'], t.entries.map((e, i) => ({
      id: String(i), name: nameOf(e.itemId), cells: [w(i), n(z, 'tables', id, 'entries', i, 'min'), n(z, 'tables', id, 'entries', i, 'max'),
        { work: (at) => p(i, at) * 100, unit: '%', digits: 1 }, { work: (at) => (1 - (1 - p(i, at)) ** at(keyOf(z, 'tables', id, 'rolls'))) * 100, unit: '%', digits: 1 }],
    })), { note: 'Mỗi lần mở là cơ hội gặp món đó ít nhất một lần.' });
  }
  const e = 'adventure/enemies.json';
  const enemies = f<{ enemies: { id: string; nameVi: string; drops: { itemId: string }[] }[] }>(e).enemies;
  add('roi-do', 'quai-thuong', 'Quái: KN và xu', ['KN', 'Xu'], enemies.map((x) => ({ id: x.id, name: x.nameVi, cells: [real(n(e, 'enemies', `@${x.id}`, 'exp')), real(n(e, 'enemies', `@${x.id}`, 'coins'))] })), { note: 'Số gốc của một con, chưa nhân hạng quái.' });
  add('roi-do', 'quai-roi', 'Quái: đồ rơi', ['Tỉ lệ', 'Ít nhất', 'Nhiều nhất'], enemies.flatMap((x) => x.drops.map((d, i) => {
    const c = (k: string) => n(e, 'enemies', `@${x.id}`, 'drops', i, k);
    return { id: `${x.id}-${i}`, name: x.nameVi, note: nameOf(d.itemId), cells: [share(c('chance')), c('min'), c('max')] };
  })), { note: 'Tỉ lệ gốc của một con, chưa nhân hạng quái.' });
  add('roi-do', 'hang-quai', 'Hệ số theo hạng quái', ['KN và xu', 'Đồ rơi'], Object.entries(f<{ foes: { classes: Record<string, { nameVi: string }> } }>('adventure/balance.json').foes.classes).map(([k, c]) => ({ id: k, name: c.nameVi, cells: [real(n('adventure/balance.json', 'foes', 'classes', k, 'reward')), real(n('adventure/balance.json', 'foes', 'classes', k, 'drops'))] })));

  // ---- Công thức
  const cooked = (file: string, r: Recipe, name: string): Row[] => {
    const c = (...p: string[]) => n(file, 'recipes', `@${r.id}`, ...p);
    const total = (side: 'inputs' | 'outputs') => (at: At) => Object.keys(r[side]).reduce((s, id) => s + at(c(side, id).key) * worth(id)(at), 0);
    const gain = (at: At) => total('outputs')(at) - total('inputs')(at);
    const time = r.durationMin === undefined ? null : real(c('durationMin'));
    return [
      { id: r.id, name, head: true, cells: [null, time, { work: total('inputs'), unit: 'xu' }, { work: total('outputs'), unit: 'xu' }, { work: time ? (at) => (gain(at) / at(time.key)) * 60 : gain, unit: 'xu' }] },
      ...(['inputs', 'outputs'] as const).flatMap((side) => Object.keys(r[side]).map((id) => ({ id: `${r.id}-${side}-${id}`, name: nameOf(id), note: side === 'inputs' ? 'Nguyên liệu' : 'Thành phẩm', cells: [c(side, id), null, { work: (at: At) => (side === 'inputs' ? at(c(side, id).key) * worth(id)(at) : null), unit: 'xu' }, { work: (at: At) => (side === 'outputs' ? at(c(side, id).key) * worth(id)(at) : null), unit: 'xu' }, null] }))),
    ];
  };
  const recipes = f<{ recipes: Recipe[] }>('shared/recipes.json').recipes;
  const buildings: Record<string, string> = { mill: 'Máy xay', composter: 'Thùng ủ', cauldron: 'Vạc nấu' };
  for (const b of [...new Set(recipes.map((r) => r.building!))]) {
    add('cong-thuc', `che-bien-${b}`, buildings[b] ?? b, ['Số lượng', 'Phút', 'Giá trị vào', 'Giá trị ra', 'Lời / giờ'], recipes.filter((r) => r.building === b).flatMap((r) => cooked('shared/recipes.json', r, r.nameVi!)), { note: 'Giá trị lấy theo giá bán, món không bán được thì theo giá mua.' });
  }
  add('cong-thuc', 'lo-ren', 'Lò Rèn Adventure', ['Số lượng', 'Phút', 'Giá trị vào', 'Giá trị ra', 'Lời / lần'], f<{ recipes: Recipe[] }>('adventure/workshop.json').recipes.flatMap((r) => cooked('adventure/workshop.json', r, Object.keys(r.outputs).map(nameOf).join(', '))));
  add('cong-thuc', 'sach-kn', 'Sách KN Adventure', ['KN'], f<{ tomes: { itemId: string }[] }>('adventure/workshop.json').tomes.map((t, i) => ({ id: t.itemId, name: nameOf(t.itemId), cells: [n('adventure/workshop.json', 'tomes', i, 'exp')] })));
  for (const [area, title] of [['garden', 'Lai cây'], ['cloud', 'Lai hoa'], ['aquarium', 'Lai cá']] as const) {
    const file = `${area}/hybrids.json`;
    const h = f<{ recipes: { id: string; parents: string[]; result: string }[] }>(file);
    const own = ([['Số lần trượt trước khi được trợ giúp', 'pityAfter'], ['Tỉ lệ cộng thêm mỗi lần trượt sau đó', 'pityStep'], ['Phí mỗi lần lai', 'lab/cost'], ['Số hạt nhận được', 'lab/seeds'], ['KN mỗi lần lai', 'lab/xp']] as const)
      .flatMap(([name, k]) => (has(n(file, k)) ? [{ id: k, name, cells: [n(file, k)] }] : []));
    add('cong-thuc', `lai-${area}`, title, ['Tỉ lệ %'], h.recipes.map((r) => ({ id: r.id, name: nameOf(r.result), note: r.parents.map(nameOf).join(' + '), cells: [real(n(file, 'recipes', `@${r.id}`, 'percent'))] })));
    add('cong-thuc', `luat-${area}`, `${title}: luật chung`, ['Giá trị'], own);
  }
  return groups;
}

/** Every number the page can change, as the game has it now. */
export function numbersOf(files: Files, groups: readonly Group[]): Numbers {
  const out: Numbers = {};
  for (const g of groups) for (const r of g.rows) for (const c of r.cells) if (isNumber(c)) {
    const v = read(files, c.key);
    if (v === null) throw new Error(`Không có số ở ${c.key}`);
    out[c.key] = v;
  }
  return out;
}

/** "Rương gỗ · Rừng › Thuốc Hồi Phục › Trọng số" of every field. */
export function labelsOf(groups: readonly Group[]): Map<string, { text: string; cell: NumberCell; group: Group }> {
  const out = new Map<string, { text: string; cell: NumberCell; group: Group }>();
  for (const g of groups) for (const r of g.rows) r.cells.forEach((c, i) => {
    if (isNumber(c) && !out.has(c.key)) out.set(c.key, { text: `${r.name}${r.note ? ` (${r.note})` : ''} › ${g.cols[i]}`, cell: c, group: g });
  });
  return out;
}
export { linked };
