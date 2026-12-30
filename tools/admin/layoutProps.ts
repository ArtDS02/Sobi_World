// Property panel of the layout editor (DECISIONS AD-1): position, size, layer, transform, state,
// asset and interaction of the selected placement, and the form → placement patch.
import { FARM_ACTIONS } from '../../src/areas/farm/scene/config/layout';
import { vi } from '../../src/i18n/vi';
import { esc } from './labels';
import type { Design, Placement } from './layoutModel';
import adventure from '../../content/adventure/area.json';
import aquarium from '../../content/aquarium/area.json';
import cloud from '../../content/cloud/area.json';
import farm from '../../content/farm/area.json';
import garden from '../../content/garden/area.json';
import { sizeOf } from './layoutStage';
import { artUrl as urlOf, state } from './store';
import { pickButton } from './picker';

export const LAYER_LABEL = ['0 · Trời / mây', '1 · Hậu cảnh xa', '2 · Mặt đất', '3 · Trang trí nền', '4 · Cùng lớp heo (xếp theo Y)', '5 · Trên cùng'];
const ACTION_LABEL: Record<string, string> = { ...vi.farm };
const SCENE_LABEL: Record<string, string> = {
  prop_pig_house: 'Chuồng heo',
  prop_hay_shed: 'Nhà kho',
  prop_order_board: 'Bảng đơn hàng',
  prop_shop_stall: 'Cửa hàng',
  prop_water_well: 'Giếng nước',
  prop_feed_trough: 'Máng ăn',
  prop_windmill: 'Cối xay gió',
  prop_mud_puddle: 'Vũng bùn',
  prop_bush: 'Bụi cây',
  prop_red_tree: 'Cây lá đỏ',
  prop_food_sack: 'Bao thức ăn',
  prop_water_bowl: 'Chậu nước',
  prop_apple_crate: 'Thùng táo',
  prop_sunflower: 'Hoa hướng dương',
  prop_rock: 'Tảng đá',
  prop_main_house: 'Nhà chính',
  prop_fountain: 'Đài phun nước',
  prop_plaza_lamp: 'Cột đèn',
  prop_plaza_bench: 'Ghế',
  prop_plaza_planter: 'Bồn cây',
  prop_plaza_tree_round: 'Cây tròn',
  prop_plaza_tree_pine: 'Cây thông',
  prop_plaza_bush: 'Bụi cây',
  prop_plaza_flowerbed: 'Luống hoa',
  prop_plaza_rock: 'Tảng đá',
  prop_animal_sheep: 'Cừu',
  prop_boat: 'Thuyền',
  prop_coral_purple: 'San hô',
  prop_star_orange: 'Sao biển',
  prop_seashell_red: 'Vỏ sò',
};
/** `portals`: the plaza's doors, so a door and its signpost carry the name of their Area. */
export const placementLabel = (p: Placement, portals?: PortalChoices): string => {
  const door = portals?.find(([id]) => id === (p.portal ?? p.sign));
  return door ? `${p.portal ? 'Cổng' : 'Biển tên'} ${door[1]}` : plainLabel(p);
};
const plainLabel = (p: Placement) => p.label || state.art.find((a) => a.id === p.id)?.nameVi || SCENE_LABEL[p.id] || p.id;

const field = (label: string, name: string, value: unknown, type = 'number', attrs = '') =>
  `<label class="field"><span>${label}</span><input type="${type}" name="${name}" value="${esc(value ?? '')}" ${attrs} /></label>`;

/** The plaza's doors the property panel offers: portal id → name of its Area. */
export type PortalChoices = readonly (readonly [string, string])[];
/** A door missing here would lose its `portal` on the first edit of its form: every Area that has one is listed. */
export const PLAZA_PORTALS: PortalChoices = [farm, garden, aquarium, cloud, adventure].map((m) => [m.portalInPlaza, `${m.name.vi} (${m.portalInPlaza})`] as const);

export function properties(list: readonly Placement[], i: number | null, design: Design, portals?: PortalChoices): string {
  const p = i === null ? null : list[i];
  if (!p || i === null) return '<p class="muted">Chọn một vật trên khung để sửa. Kéo asset từ thư viện bên trái vào khung để thêm.</p>';
  const nat = sizeOf(urlOf(p.id));
  const opt = (values: readonly string[], cur: string | undefined, none: string) =>
    [`<option value="">${none}</option>`, ...values.map((v) => `<option value="${v}"${v === cur ? ' selected' : ''}>${esc(ACTION_LABEL[v] ?? v)}</option>`)].join('');
  return `<form class="props" data-props>
    <div class="props__head">${urlOf(p.id) ? `<img class="thumb" src="${esc(urlOf(p.id)!)}" alt="" />` : ''}<div><b>${esc(placementLabel(p, portals))}</b><small class="mono">#${i + 1} · ${esc(p.id)} · ảnh gốc ${nat.w}×${nat.h}</small></div></div>
    <h4>Vị trí (px, điểm neo = ${Math.round((p.originX ?? 0.5) * 100)}% ngang, ${Math.round((p.originY ?? 1) * 100)}% dọc)</h4>
    <div class="form-grid">${field('X', 'x', Math.round(p.x * design.width))}${field('Y', 'y', Math.round(p.y * design.height))}</div>
    <h4>Kích thước (trống = theo ảnh gốc / giữ tỷ lệ)</h4>
    <div class="form-grid">${field('Rộng', 'width', p.width, 'number', 'min="1"')}${field('Cao', 'height', p.height, 'number', 'min="1"')}</div>
    <div class="dn__buttons"><button type="button" class="btn btn-small" data-quick="native">↺ Cỡ gốc</button><button type="button" class="btn btn-small" data-quick="ratio">⛓ Giữ tỷ lệ (bỏ Cao)</button>
      <button type="button" class="btn btn-small" data-quick="centerX">↔ Căn giữa ngang</button></div>
    ${portals ? `<input type="hidden" name="layer" value="${p.layer}">${doorNote(list, p)}` : `<h4>Lớp</h4>
    <div class="form-grid"><label class="field span-2"><span>Layer / z-index</span><select name="layer">${LAYER_LABEL.map((l, k) => `<option value="${k}"${k === p.layer ? ' selected' : ''}>${l}</option>`).join('')}</select></label></div>
    <div class="dn__buttons"><button type="button" class="btn btn-small" data-order="back">⇊ Dưới cùng</button><button type="button" class="btn btn-small" data-order="down">↓ Xuống</button>
      <button type="button" class="btn btn-small" data-order="up">↑ Lên</button><button type="button" class="btn btn-small" data-order="front">⇈ Trên cùng</button></div>`}
    <h4>Biến đổi</h4>
    <div class="form-grid">${field('Xoay (°)', 'rotation', p.rotation ?? 0, 'number', 'min="-360" max="360" step="1"')}
      <label class="field"><span>Phóng to (× rộng/cao)</span><span class="dn__buttons"><button type="button" class="btn btn-small" data-scale="0.9">−10%</button><button type="button" class="btn btn-small" data-scale="1.1">+10%</button></span></label>
      <label class="check"><input type="checkbox" name="flipX" ${p.flipX ? 'checked' : ''} /> Lật ngang</label></div>
    <h4>Trạng thái</h4>
    <div class="form-grid"><label class="check"><input type="checkbox" name="visible" ${p.visible === false ? '' : 'checked'} /> Hiển thị</label>
      <label class="check"><input type="checkbox" name="locked" ${p.locked ? 'checked' : ''} /> Khoá (không kéo được)</label></div>
    <h4>Asset & tương tác</h4>
    <div class="form-grid">
      ${field('Tên trong editor', 'label', p.label ?? '', 'text', 'maxlength="40"')}
      <div class="field span-2"><span>Asset hiện tại → thay</span>${pickButton('id', p.id, urlOf(p.id), p.id)}</div>
      ${portals
        ? `<label class="field"><span>Cổng dẫn tới</span><select name="portal"><option value="">— không phải cổng —</option>${portals.map(([id, name]) => `<option value="${id}"${id === p.portal ? ' selected' : ''}>${esc(name)}</option>`).join('')}</select></label>
      <label class="check"><input type="checkbox" name="solid" ${p.solid ? 'checked' : ''} /> Chặn đường (Sảnh hiện chưa có nhân vật đi lại)</label>`
        : `<label class="field"><span>Bấm vào mở</span><select name="action">${opt(FARM_ACTIONS, p.action, '— không —')}</select></label>
      <label class="check"><input type="checkbox" name="signed" ${p.signed ? 'checked' : ''} /> Ảnh có sẵn biển tên</label>`}
    </div>
    <p class="muted">${p.role ? `Vai trò: <b>${esc(p.role)}</b> (duy nhất, giữ nguyên). ` : ''}${portals ? 'Vật có chân thấp hơn được vẽ phía trước.' : 'Lớp 4 được game xếp theo Y cùng heo.'}</p>
    <div class="dn__buttons"><button type="button" class="btn btn-small" data-dup>⧉ Nhân bản</button><button type="button" class="btn btn-small btn-danger" data-del>🗑 Xoá khỏi layout</button></div>
  </form>`;
}

/** What the player clicks for a door: the drawn pixels of the building and of its signpost, so the hit area moves with them. */
function doorNote(list: readonly Placement[], p: Placement): string {
  if (p.station) return '<p class="muted">Vùng bấm: đúng phần hình của vật này. Bấm vào mở bảng trong game.</p>';
  const door = p.portal ?? p.sign;
  if (!door) return '';
  const other = list.findIndex((o) => (p.portal ? o.sign === door : o.portal === door));
  return `<h4>Vùng bấm của cổng</h4><p class="muted">Người chơi bấm vào phần hình của cổng hoặc biển tên (khung vàng nét đứt). Vùng bấm đi theo hình khi di chuyển. Cổng và biển tên kéo riêng.</p>
    ${other < 0 ? '' : `<button type="button" class="btn btn-small" data-goto="${other}">Chọn ${p.portal ? 'biển tên' : 'cổng'}</button>`}`;
}

export function readProps(f: HTMLFormElement, design: Design, plaza = false): Partial<Placement> {
  const d = new FormData(f);
  const n = (k: string) => (String(d.get(k) ?? '').trim() === '' ? undefined : Number(d.get(k)));
  const s = (k: string) => String(d.get(k) ?? '').trim() || undefined;
  return {
    x: (n('x') ?? 0) / design.width, y: (n('y') ?? 0) / design.height, width: n('width'), height: n('height'),
    layer: Number(d.get('layer')), rotation: n('rotation') ?? 0, flipX: d.get('flipX') === 'on', visible: d.get('visible') === 'on',
    locked: d.get('locked') === 'on', label: s('label'), id: String(d.get('id')),
    ...(plaza ? { portal: s('portal'), solid: d.get('solid') === 'on' } : { action: s('action') as Placement['action'], signed: d.get('signed') === 'on' }),
  };
}

