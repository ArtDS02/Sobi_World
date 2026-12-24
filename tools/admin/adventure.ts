// Admin "Mô phỏng trận" (decision 037): a party of Guardian lines and classes at a level and a tier of gear walks a zone N times — the
// groups of its three areas while it is fit, the springs, the guardians and the boss — through the game's own battle rules with the AI choosing. The
// page reads the win rate, how far the trips get, the battles' length, the skills used and the reactions. Nothing is saved; the numbers
// are edited under "Nội dung game" (content/adventure/*.json) and tried here right after.
import { FIT, simulateRuns, GEAR_TIERS, type GearTier, type SimResult } from '../../src/areas/adventure/logic/battleSim';
import { CLASS_LIST, LINEAGE_LIST, MAPS, PREP_ITEMS, REACTIONS, SKILLS, ZONE_LIST, ZONES, type ClassId, type LineageId } from '../../src/areas/adventure/logic/config/content';
import type { ItemId } from '../../src/core/config/ids';
import { RARITY_VALUES } from '../../src/core/config/rarity';
import { vi } from '../../src/i18n/vi';
import { RARITY_LABEL, esc } from './labels';
import { imageOf } from './mapThumb';
import { optionHtml, type Visual } from './richSelect';
import { pageIntro, panel } from './worldUi';
import { GUARDIAN_ART } from '../../src/areas/adventure/logic/art';

interface Form {
  zoneId: string;
  level: number;
  gear: GearTier;
  prep: string[];
  team: { lineage: LineageId; classId: ClassId; rarity: string; hearts: number }[];
  samples: number;
  seed: number;
}

const form: Form = {
  zoneId: ZONE_LIST[0]!.id,
  level: 5,
  gear: 'common',
  prep: [],
  team: [
    { lineage: 'thiet_giap', classId: 'tanker', rarity: 'COMMON', hearts: 0 },
    { lineage: 'hoa_giai', classId: 'striker', rarity: 'COMMON', hearts: 0 },
    { lineage: 'nam_hai', classId: 'support', rarity: 'COMMON', hearts: 0 },
  ],
  samples: 60,
  seed: 2024,
};

/** A picture for each gear tier (a sword of that tier) and each rarity's colour, for the dropdowns. */
const GEAR_ART: Record<GearTier, string | null> = { none: null, common: 'ui_item_equip_wood_sword', uncommon: 'ui_item_equip_iron_sword', rare: 'ui_item_equip_flame_blade', epic: 'ui_item_equip_rune_blade' };
const RARITY_COLOUR: Record<string, string> = { COMMON: '#8f9a96', UNCOMMON: '#4fa96c', RARE: '#4686db', EPIC: '#9b5cdb', LEGENDARY: '#df9b16' };
const GEAR_LABEL: Record<GearTier, string> = { none: 'Không trang bị', common: 'Trang bị thường', uncommon: 'Trang bị khá', rare: 'Trang bị hiếm', epic: 'Trang bị sử thi (Tàn Tích)' };
const pct = (n: number) => `${n.toLocaleString('vi-VN')}%`;

function resultHtml(r: SimResult): string {
  const zone = ZONES[form.zoneId]!;
  const top = Object.entries(r.skillUse).sort((a, b) => b[1] - a[1]).slice(0, 12);
  return `<div class="stat-row">
      <div><b>${pct(r.winPercent)}</b><span class="muted"> hạ trùm vùng trong ${r.samples} chuyến</span></div>
      <div><b>${r.averageRounds.toLocaleString('vi-VN')}</b><span class="muted"> vòng mỗi trận (mục tiêu 4–7)</span></div>
      <div><b>${r.averageBattles.toLocaleString('vi-VN')}</b><span class="muted"> trận mỗi chuyến</span></div>
      <div><b>${pct(r.averageHpLeft)}</b><span class="muted"> máu còn lại khi thắng</span></div>
    </div>
    <h4>Đi tới khu</h4>
    <ul class="odds">${zone.maps
      .map((m, i) => `<li><span>${i + 1}. ${esc(MAPS[m]!.nameVi)}</span><span class="odds__bar"><i style="width:${Math.min(100, r.reachedPercent[i] ?? 0)}%"></i></span><b>${pct(r.reachedPercent[i] ?? 0)}</b></li>`)
      .join('')}<li><span>Trùm</span><span class="odds__bar"><i style="width:${Math.min(100, r.bossPercent)}%"></i></span><b>${pct(r.bossPercent)}</b></li></ul>
    <h4>Kỹ năng dùng nhiều nhất (lần / chuyến)</h4>
    <p>${top.map(([id, n]) => `${esc(SKILLS[id]?.nameVi ?? id)}: ${n}`).join(' · ') || '—'}</p>
    <h4>Phản ứng nguyên tố (lần / chuyến)</h4>
    <p>${Object.entries(r.reactions).map(([id, n]) => `${esc(REACTIONS[id]?.nameVi ?? id)}: ${n}`).join(' · ') || '—'}</p>`;
}

const run = () => resultHtml(simulateRuns({ zoneId: form.zoneId, level: form.level, team: form.team, gear: form.gear, prep: form.prep, samples: form.samples, seed: form.seed, fit: FIT }));

export function renderAdventure(root: HTMLElement) {
  const options = <T extends string>(list: readonly { id: T; nameVi: string }[], cur: string, visual: (id: T) => Visual = () => ({})) => list.map((x) => optionHtml(x.id, x.nameVi, x.id === cur, visual(x.id))).join('');
  const rarityOptions = (cur: string) => RARITY_VALUES.map((r) => optionHtml(r, RARITY_LABEL[r] ?? r, r === cur, { swatch: RARITY_COLOUR[r] ?? '#999' })).join('');
  const zoneVisual = (id: string): Visual => ({ img: imageOf(ZONES[id]!.backdrop), sub: `Cấp đội gợi ý ${ZONES[id]!.levels.join('–')}` });
  const zone = ZONES[form.zoneId]!;
  const config = `<div class="form-grid">
      <label class="field"><span>Vùng</span><select data-zone data-rich>${options(ZONE_LIST, form.zoneId, zoneVisual)}</select></label>
      <label class="field"><span>Cấp của cả đội (gợi ý ${zone.levels.join('–')})</span><input type="number" min="1" max="30" data-level value="${form.level}" /></label>
      <label class="field"><span>Trang bị</span><select data-gear data-rich>${GEAR_TIERS.map((g) => optionHtml(g, GEAR_LABEL[g], g === form.gear, GEAR_ART[g] ? { img: imageOf(GEAR_ART[g]) } : { icon: '🚫' })).join('')}</select></label>
      <label class="field"><span>Số chuyến</span><input type="number" min="1" max="2000" data-samples value="${form.samples}" /></label>
      <label class="field"><span>Random seed</span><input type="number" data-seed value="${form.seed}" /></label>
    </div>
    <div class="wflags">${Object.values(PREP_ITEMS).map((p) => `<label class="check"><input type="checkbox" data-prep="${p.itemId}"${form.prep.includes(p.itemId) ? ' checked' : ''} /> Mang ${esc(vi.shop[p.itemId as ItemId] ?? p.itemId)}</label>`).join('')}</div>`;
  const team = `<div class="wteam">${form.team
    .map((m, i) => `<div class="wteam__card"><h4>Bạn ${i + 1}</h4>
        <label class="field"><span>Dòng</span><select data-line="${i}" data-rich>${options(LINEAGE_LIST, m.lineage, (id) => ({ img: imageOf(GUARDIAN_ART[id]) }))}</select></label>
        <label class="field"><span>Class</span><select data-class="${i}" data-rich>${options(CLASS_LIST, m.classId, (id) => ({ img: imageOf(`ui_icon_class_${id}`) }))}</select></label>
        <label class="field"><span>Độ hiếm</span><select data-rarity="${i}" data-rich>${rarityOptions(m.rarity)}</select></label>
        <label class="field"><span>Tim (0–5)</span><input type="number" min="0" max="5" data-hearts="${i}" value="${m.hearts}" /></label></div>`)
    .join('')}</div>`;
  root.innerHTML = `${pageIntro(`Một đội đi trọn ba khu của một vùng nhiều lần bằng đúng luật đánh của game (đánh các nhóm khi đội còn từ ${FIT * 100}% máu, yếu hơn thì đi ngang qua, uống suối khi yếu, hạ kẻ canh khu rồi trùm); cùng seed cho cùng kết quả. Cây kỹ năng tự mở theo SP của cấp. Không lưu gì.`)}
    ${panel('Cấu hình chuyến đi', config, { icon: '⚙️', fold: true })}
    ${panel('Đội hình', team, { icon: '🛡️', fold: true })}
    ${panel('Kết quả mô phỏng', '<div data-result></div>', { icon: '📊', note: `${form.samples} chuyến · seed ${form.seed}` })}`;
  root.querySelector('[data-result]')!.innerHTML = run();
  const redo = () => {
    root.querySelector('[data-result]')!.innerHTML = run();
  };
  const num = (sel: string, min: number, max: number, set: (n: number) => void) =>
    root.querySelector<HTMLInputElement>(sel)!.addEventListener('change', (e) => {
      set(Math.max(min, Math.min(max, Number((e.target as HTMLInputElement).value) || 0)));
      redo();
    });
  const pick = (sel: string, set: (v: string) => void) =>
    root.querySelector<HTMLSelectElement>(sel)!.addEventListener('change', (e) => {
      set((e.target as HTMLSelectElement).value);
      redo();
    });
  // The suggested level in the label follows the zone, so the panel is drawn again.
  root.querySelector<HTMLSelectElement>('[data-zone]')!.addEventListener('change', (e) => {
    form.zoneId = (e.target as HTMLSelectElement).value;
    renderAdventure(root);
  });
  pick('[data-gear]', (v) => (form.gear = v as GearTier));
  root.querySelectorAll<HTMLInputElement>('[data-prep]').forEach((box) =>
    box.addEventListener('change', () => {
      form.prep = [...root.querySelectorAll<HTMLInputElement>('[data-prep]')].filter((b) => b.checked).map((b) => b.dataset.prep!);
      redo();
    }),
  );
  num('[data-level]', 1, 30, (n) => (form.level = n));
  num('[data-samples]', 1, 2000, (n) => (form.samples = n));
  num('[data-seed]', 0, 2 ** 31, (n) => (form.seed = n));
  form.team.forEach((m, i) => {
    pick(`[data-line="${i}"]`, (v) => (m.lineage = v as LineageId));
    pick(`[data-class="${i}"]`, (v) => (m.classId = v as ClassId));
    pick(`[data-rarity="${i}"]`, (v) => (m.rarity = v));
    num(`[data-hearts="${i}"]`, 0, 5, (n) => (m.hearts = n));
  });
}
