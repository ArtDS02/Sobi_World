// The C1-C12 table of map2dDeep.ts (design map-2d U5 §C): which steps of a run answer which item, and what each one said.
import type { Step } from './gameForestSteps';

/** Item -> the steps (by name) that must all PASS for it. Items about files, the build and the checks are in map2dStatic.ts. */
export const ITEMS: [string, string[]][] = [
  ['C2 đếm đối tượng', ['U5h_C2_count']],
  ['C3 save khớp vị trí đội', ['C3_save_matches_the_party']],
  ['C4 classic cùng trạng thái', ['U5h_C4_classic_same_state']],
  ['C5 không cờ: classic, không Map2dRenderer', ['noflag_classic']],
  ['C7 FPS trình duyệt', ['C7_fps_browser']],
  ['C8 FPS Electron', ['C8_fps_electron']],
  ['C9 dải ≥ 12 khung P1→P3 + vào khu che', ['C9_walk_strip_p1_p3', 'P4_strip_fade_in']],
  ['C10 8 chỗ rậm', ['C10_dense_spots']],
  ['C11 ảnh xám P1/P12/P13', ['C11_gray_p1', 'C11_gray_p12', 'C11_gray_p13']],
  ['C12 dựng map + vào/ra 6 lần', ['C12_build_time_and_leave']],
];

/** One line per item: PASS, FAIL, SKIP (the run said it skipped) or NOT RUN (a step was not part of this run). */
export function table(steps: Step[]): string[] {
  return ITEMS.map(([name, needs]) => {
    const found = needs.map((n) => steps.find((s) => s.step === n));
    const state = found.some((s) => !s) ? 'NOT RUN' : found.some((s) => !s!.pass) ? 'FAIL' : found.some((s) => 'skipped' in s!.detail) ? 'SKIP' : 'PASS';
    return `${state.padEnd(7)} ${name}`;
  });
}
