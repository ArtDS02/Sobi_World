// Read-only previews, separate from the content editor. Only the lab's runtime look table sees these keys.
import { V6_CARDS, V6_TRACKS, type V6Id } from '../../content/schemas/adventure/v6';
import type { z } from 'zod';
import { scriptSchema } from '../../content/schemas/adventure/battleScript';
import { stageV6 } from '../../content/schemas/adventure/v6Stage';
import { BATTLE_FX, ELEMENT_LIST } from '../../src/areas/adventure/logic/config/content';
import type { StepMotion } from '../../src/areas/adventure/ui/battleMotion';
import { esc } from './labels';

export function minimumPreviewUnits(key: string) {
  const t = lookup(key);
  if (!t) return { mine: 1, foes: 1 };
  const mine = t.card.aim === 'ally' || t.card.aim === 'team' || (t.n >= 43 && t.n <= 50);
  const foes = t.card.aim === 'pair' || t.card.aim === 'cycle' || t.card.aim === 'row';
  return { mine: mine ? 2 : 1, foes: foes ? 2 : 1 };
}

const condition: Record<number, string> = {
  2: 'Hút máu',
  3: 'Địch còn ≤ 35% máu',
  8: 'Hồi cả máu và MP',
  12: 'Gỡ thành công',
  18: 'Nảy sang ô khô',
  19: 'Gỡ ba tầng độc',
  37: 'Đã có khiên',
  41: 'Thu than',
  43: 'Tiêu Ướt ở ô đầu',
  44: 'Có độc',
  47: 'Hồi dư',
  49: 'Hết rễ hoặc hết hạn',
  50: 'Nhánh hồi sinh',
  51: 'Có đích thứ hai',
  55: 'Có đồng bọn',
  69: 'Đã đóng ba cửa',
  70: 'Đã phá vỏ',
  71: 'Đã ngắt hết nụ',
  72: 'Đối thủ hết MP',
  73: 'Ít tăng ích',
  74: 'Đã ghép đôi',
  76: 'Có khiên',
  79: 'Tiêu Bỏng',
  85: 'Lan bào tử',
  90: 'Đích bị Chậm',
  91: 'Đích đầy máu',
  107: 'Đổi khiên',
  113: 'Có đèn phụ',
  117: 'Không có khiên',
  118: 'Không có Bỏng',
  119: 'Rễ đã đứt',
  120: 'Đã phá hai chốt',
  121: 'Đã tắt nến',
  122: 'Bản sao đã vỡ',
  123: 'Đã Khiêu khích',
  127: 'Tiêu khiên',
  131: 'Chuyển Bỏng',
  133: 'Lăn tiếp',
};
const lookup = (key: string) => V6_TRACKS.get(key as V6Id);
export function previewControls(key: string) {
  const track = lookup(key);
  const group = (i: number) =>
    i <= 24 ? 'Chung' : i <= 36 ? 'Nghề' : i <= 42 ? 'Tuyệt kỹ' : i <= 50 ? 'Phối hợp' : i <= 74 ? 'Quái' : i <= 122 ? 'Tha hóa' : 'Thay thế';
  const choices = V6_CARDS.map(
    (card, i) =>
      `<option value="${card.id}"${track?.card.id === card.id ? ' selected' : ''}>${card.id.slice(3)} · ${group(i + 1)} · ${esc(card.name)}</option>`,
  ).join('');
  const options = [...V6_TRACKS.values()]
    .filter((t) => t.card === track?.card)
    .map((t) => {
      const label = { cast: t.card.tell ? 'Xả' : 'Thi triển', plus: condition[t.n] ?? 'Đủ điều kiện', proc: 'Phát tác', tell: 'Báo trước' };
      return `<option value="${t.fx}"${key === t.fx ? ' selected' : ''}>${label[t.mode]}</option>`;
    })
    .join('');
  return `<div class="blab__bar"><label>VFX V6 <select data-v6 style="max-width:255px"><option value="">Dùng kỹ năng đã chọn</option>${choices}</select></label>
  <select aria-label="Nhánh V6" data-v6-mode ${track ? '' : 'hidden'}>${options}</select>
  ${track ? `<small>Tụ 0 · Xả ${track.release} · Đỉnh ${track.impact} · Tan ${track.settle}–${track.end} ms</small>` : ''}</div>`;
}

function plan(key: string, mine: string[], foes: string[], elementFilter: string) {
  const track = lookup(key);
  if (!track) return;
  const { fx, mode, card, n, release, impact, end } = track;
  const actor = mine[0]!;
  const ally = mine[1] ?? actor;
  const aim =
    mode === 'plus' && n === 50
      ? 'ally'
      : mode === 'proc' && [1, 4, 7, 9, 14, 17, 26, 63, 82, 116].includes(n)
        ? 'one'
        : mode === 'proc' && [36, 45, 49, 94, 102].includes(n)
          ? 'ally'
          : card.aim;
  const targets = { self: [actor], ally: [ally], team: mine, one: foes.slice(0, 1), pair: foes.slice(0, 2), row: foes, cycle: foes }[aim];
  const element =
    card.element === 'SELF' ? (ELEMENT_LIST.find((e) => e.id === elementFilter)?.id ?? 'WATER') : card.element === 'SUPPORT' ? null : card.element;
  const sound = element === 'LIGHTNING' ? 'thunder' : element?.toLowerCase();
  const support = ['self', 'ally', 'team'].includes(aim);
  const omit = mode === 'plus' && [70, 71, 72, 74, 121].includes(n);
  const noBounce = [51, 96, 113, 133].includes(n) && (targets.length < 2 || (n !== 96 && mode !== 'plus'));
  const hits = omit ? [] : mode === 'tell' || mode === 'proc' || noBounce ? [impact] : n === 87 ? track.hits.slice(1) : track.hits;
  const skillId = 'lab_' + fx;
  const source = card.original ? BATTLE_FX.skills[card.original] : undefined;
  const original = source?.timing && source.script ? { timing: source.timing, script: source.script } : undefined;
  const input: z.input<typeof scriptSchema> = [
    { do: 'vfx3d', fx, at: 0, dur: end, who: support ? 'allyside' : 'foeside', color: '$color' },
    { do: 'sound', who: 'actor', at: release, sound: sound ? 'adv_' + sound + '_cast' : 'adv_cast' },
    ...hits.map((at) => ({
      do: 'sound' as const,
      who: 'target' as const,
      at,
      sound: mode === 'tell' ? 'adv_bell' : support ? 'adv_buff' : sound ? 'adv_' + sound + '_hit' : 'adv_pow',
    })),
    ...stageV6(track, { support, hits, targets: targets.length, ...(original ? { original } : {}) }),
  ];
  return { track, actor, targets, element, skillId, input };
}

/** The script of a preview key in the schema's input form (colours as "#rrggbb" / `$color`): drawing first, then sounds and staging. */
export const v6ScriptInput = (key: string, mine: string[], foes: string[], elementFilter = '') => plan(key, mine, foes, elementFilter)?.input;

export function previewMotion(key: string, mine: string[], foes: string[], fast: boolean, elementFilter = ''): StepMotion | undefined {
  const p = plan(key, mine, foes, elementFilter);
  if (!p) return;
  const { track, actor, targets, element, skillId, input } = p;
  const { release, impact, end } = track;
  const speed = fast ? BATTLE_FX.pacing.fast : 1;
  BATTLE_FX.skills[skillId] = { timing: { release, impact, end }, circle: false, script: scriptSchema.parse(input) };
  return {
    speed,
    reactions: [],
    marks: [],
    eventAt: [],
    total: end * speed,
    beats: [
      {
        actor,
        skillId,
        pose: null,
        delivery: 'burst',
        element,
        targets,
        circle: false,
        thinkAt: 0,
        thinkMs: 0,
        start: 0,
        cast: 0,
        release: release * speed,
        impact: impact * speed,
        end: end * speed,
      },
    ],
  };
}
