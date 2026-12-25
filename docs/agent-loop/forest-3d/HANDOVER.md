# HANDOVER — forest-3d (viết 2026-11-25 11:12, đổi tài khoản giữa chừng)

Đọc file này trước, rồi `STATE.md` (cùng thư mục) theo `docs/AGENT_LOOP.md` §5. Không làm lại bước đã xong.

## 1. Loop đang ở đâu
- Nhánh `map-forest-3d`, HEAD `e39a4605` (C1b v2 Worley làm nền). Commit xanh gần nhất ghi trong STATE.
- Mốc: Giai đoạn 2 / **C1b-3a** — tán "cục chồng" theo ảnh mẫu lookdev (design5-lookdev.md): oak, grove, canopy, sapling, bush, bushL + viền trong + 5 tông màu đo + chấm nắng O4 + kit_refs sang crop lookdev. Pine / đêm / giờ vàng là C1b-3b (chưa làm).
- **Vòng 2/3** của C1b-3a: coder opus MỚI chạy theo **"Brief F C1b-3a v2"** (cuối STATE.md), giao lúc 10:40.
  - Vòng 1 (10:39): reviewer hướng Khối 1,25 · Giống mẫu 1,0 · Bóng chồng 1,25 (ngưỡng 1,5). Báo cáo: `art_inbox/agent-loop/forest-3d/C1b/v3a/{report.md, review_direction.md}`.
- Lúc 11:12 coder vòng 2 **vẫn đang chạy**: file code sửa lần cuối 11:10:59 (instances.ts, kit/tree.ts, kit/roots.ts mới, puffShader.ts), đã chụp một lượt vào `art_inbox/agent-loop/forest-3d/C1b/v3a2/` (11:01–11:09) nhưng **chưa có `report.md`**.

## 2. Số đo vòng 2 đã có trên đĩa (chụp 11:01–11:09, TRƯỚC lần sửa cuối 11:10)
| Mục | Số | Trần / ngưỡng |
|---|---|---|
| Đẹp khung A (46,24) | 617,7k tam giác, 1038 draw call | ≤ 700k ✅ |
| Nhẹ khung A | 257,9k tam giác, 520 draw call | ≤ 270k ✅ (vòng 1: 271,2k ❌) |
| ms GPU (vsync tắt) | hiện tại 3,07 ms (cổng 5175) ↔ 3,50 ms (cổng 5176, chắc là bản so sánh) | ≤ +0,5 ms so v2 — cần coder xác nhận cổng nào là v2 |
| Che khuất | min 96,3 %, 0 ô < 85 % | ≥ 85 % ✅ |
| geo=0 | diff ảnh không dùng được (chính nó chụp 2 lần đã lệch 4–8 % do gió/hạt); đổi sang chứng minh bằng import/gọi hàm: mọi lời gọi vào code đã sửa đều sau cờ `o.geo` (`v3a2/geo0_diff.txt`) | đạt theo cách 2 của brief |
| compare đêm | `compare_C1_night.json` đã sinh được | ✅ chạy được |
Chưa biết: mục 1–5 Brief F (cục mềm súp lơ, số/cỡ cục, viền trong vòng kín, thân 2 tông + rễ loe, T1 chỉ đốm đỉnh, bóng đất 0,62–0,74) — xem `v3a2/compare_C1*.json` + ảnh sheet / compare khi coder báo, hoặc tự đánh giá nếu coder chết.

## 3. Thay đổi chưa commit (code vòng 1 + vòng 2 trộn lẫn, KHÔNG được mất)
- Sửa: `geo/{instances,toon}.ts`, `geo/kit/{bush,crown,crownTones,shape,tree,variants}.ts`, `scripts/maps/kitSheet.ts`, `tools/admin/diorama/kitSheet.ts`, `scripts/art/forest3d/kit_compare.py`, `tests/unit/geoTrees.test.ts`, `docs/agent-loop/forest-3d/{STATE.md,kit_refs.json}`.
- Mới: `geo/puffShader.ts`, `geo/kit/{puffs,young,roots}.ts`, `scripts/maps/dioramaGpuMs.ts`, `scripts/art/forest3d/puff_metrics.py`, `tests/unit/geoCrownPuffs.test.ts`.
- Xóa (theo design5): `geo/kit/cells.ts`, `tests/unit/geoCrownCells.test.ts`.
- (`geo/` = `src/areas/adventure/scene/diorama/geo/`.) Đừng `git checkout`/`reset`/`stash` các file này.

## 4. Tài khoản mới: làm tiếp thế nào
1. Gõ `/agent-loop tiếp tục việc còn đang dang dở` (hoặc "tiếp tục việc còn đang dang dở"). Chỉ đạo đọc HANDOVER + STATE + `git status`.
2. Coder cũ có thể đã chết khi hết limit. Kiểm:
   - Có `art_inbox/agent-loop/forest-3d/C1b/v3a2/report.md` → coder đã xong: ghi dòng nhật ký vào STATE, rồi đi tiếp bước 3.
   - Không có → coder chết giữa chừng. Xem ảnh / json trong `v3a2/` có mới hơn lần sửa code cuối không (`stat` thời gian). Giao **coder opus MỚI** với "Brief F C1b-3a v2" kèm 1 dòng đầu: "Vòng 2 dở: code trên đĩa đã sửa một phần (roots.ts, tree.ts, instances.ts, puffShader.ts lúc 11:10), chỉ làm nốt mục còn thiếu, chụp lại đủ bộ design5 §A8 vào `C1b/v3a3`, viết report". Không tính thêm vòng (vẫn vòng 2).
3. Sau báo cáo vòng 2: checker (`npm run check`, hoặc tối thiểu tsc + eslint + guard + `vitest tests/unit/geo*`) ∥ reviewer MỚI xem hướng (như vòng 1, ghi `v3a2/review_direction.md`).
   - Đạt (Khối ≥ 1,5 · Giống mẫu ≥ 1,5 · Bóng chồng ≥ 1,5, không còn 4 lỗi: bóng bay / vảy-đá cuội / bóng nhựa / thân cụt) → commit C1b-3a + STATE → C1b-3b (thông, đêm / giờ vàng, phối hợp; design5 §B C1b-3b).
   - Không đạt → vòng 3/3, coder **opus**; vẫn không đạt → dừng, báo chủ dự án.
4. Sau C1b: U4a–U4d → U5 (Bìa Rừng hoàn chỉnh) → **G2 cổng chủ dự án** (bảng Giai đoạn 2 trong STATE).

## 5. Lưu ý
- Lab `npm run admin` cổng 5175 (và có thể 5176) có thể còn chạy từ tài khoản cũ: dùng lại hoặc tắt trước khi mở lại.
- `git worktree list` lúc 11:12 chỉ còn worktree chính (worktree e39a4605 để chụp geo=0 đã dọn hoặc chưa từng giữ). Nếu thấy thư mục worktree thừa, xem rồi `git worktree remove`.
- Máy agent là RTX 3050, không phải RTX 2060; FPS 2060 / iGPU chờ chủ dự án đo.
- Không commit `package-lock.json` / `studio/`; không junction / symlink `node_modules`.
