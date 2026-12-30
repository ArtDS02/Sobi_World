// "Mô phỏng" of the balance page: the project's bot plays the first month with the game's numbers and with the draft's
// (scripts/admin/tuningApi.ts), and the two are set side by side.
import type { TuningRun } from '../../scripts/economy/tuningRun';
import { esc } from './labels';
import { openModal } from './modal';
import { post } from './store';
import type { Numbers } from './tuningFields';

interface Sim { days: number; now: TuningRun[]; draft: TuningRun[] }
const mean = (list: number[]) => list.reduce((a, b) => a + b, 0) / list.length;
const text = (n: number, digits = 0) => n.toLocaleString('vi-VN', { maximumFractionDigits: digits });

/** Day a place opened, averaged over the runs that got there. */
function day(runs: readonly TuningRun[], mark: string): string {
  const days = runs.flatMap((r) => (r.marks[mark] === undefined ? [] : [r.marks[mark]]));
  if (!days.length) return 'chưa tới';
  return `ngày ${text(mean(days), 1)}${days.length < runs.length ? ` (${days.length}/${runs.length} lượt)` : ''}`;
}

export async function simulate(base: Numbers, value: Numbers, nameOf: (id: string) => string): Promise<void> {
  const sim = (await post('/__admin/tuning/simulate', { base, value })) as Sim;
  const marks = [...new Set([...sim.now, ...sim.draft].flatMap((r) => Object.keys(r.marks)))].filter((m) => !m.startsWith('guard:'));
  const first = (m: string) => Math.min(...[...sim.now, ...sim.draft].map((r) => r.marks[m] ?? Infinity));
  const label = (m: string) => {
    const [kind, id = ''] = m.split(':');
    return `${kind === 'clear' ? 'Dọn xong' : 'Mở'} ${nameOf(id)}`;
  };
  const row = (name: string, a: string, b: string) => `<tr><td>${esc(name)}</td><td>${esc(a)}</td><td class="${a === b ? '' : 'is-changed'}">${esc(b)}</td></tr>`;
  const total = (name: string, pick: (r: TuningRun) => number, digits = 0) => row(name, text(mean(sim.now.map(pick)), digits), text(mean(sim.draft.map(pick)), digits));
  openModal({
    title: `Mô phỏng ${sim.days} ngày đầu`,
    wide: true,
    submit: 'Đóng',
    body: `<div class="tuning"><p class="muted">Bot chơi 1 giờ mỗi ngày từ save mới, trung bình ${sim.now.length} lượt mỗi bên. Chênh nhỏ có thể chỉ do may rủi.</p>
      <table data-sim><thead><tr><th>Kết quả</th><th>Hiện tại</th><th>Bản nháp</th></tr></thead><tbody>
        ${total('Cấp Sobi World cuối kỳ', (r) => r.worldLevel, 1)}${total('Xu còn lại', (r) => r.coins)}${total('Ngọc còn lại', (r) => r.gems)}
        ${marks.sort((a, b) => first(a) - first(b)).map((m) => row(label(m), day(sim.now, m), day(sim.draft, m))).join('')}
      </tbody></table></div>`,
    onSubmit: () => {},
  });
}
