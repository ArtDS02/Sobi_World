# STATE — map-2d (đưa map 2D nhiều lớp vào dự án, Rừng Sâu trước)
Nhánh: ui-popup-standard   Commit xanh gần nhất: 6914de22 (trước việc này; cây làm việc chưa commit)
Mốc hiện tại: U4 — sơ đồ và prompt xong (viết lúc 21:34), chờ chủ dự án chạy vẽ nền; tiếp theo U2, U3   Vòng: 0/3   Model coder: sonnet
Đang làm: chưa giao agent nào (U4 do chỉ đạo làm trực tiếp)
Brief đang chạy: —
Ngưỡng: màn hình thấy được: `docs/maps/MAP_SCENE_STANDARD.md` §8 (> 7,5; tiêu chí 2 ≥ 1,5), điểm chủ dự án là cuối   Pilot: U3

## Đọc khi tiếp tục
- `docs/maps/MAP_2D_LESSONS.md` (bắt buộc), `docs/decisions/094-map-2d-nhieu-lop.md`, `tools/map2d/README.md`.
- Công cụ thử (ngoài git): `art_inbox/.codex/map-2d/nen-lien/ghep-thu/` — ghep.py, khoi.py, bong.py, anh-sang.py, xep_cho.py, xuat-game.py. Gói thử: `map-2d/game-thu/`.

## Đơn vị
| # | Đơn vị | Trạng thái | Vòng | Điểm | Commit |
|---|---|---|---|---|---|
| U1 | Decision 094 | ✅ | 0 | — | — |
| U2 | Công cụ vào `scripts/art/map2d/`: tông, tô khối, bóng, ánh sáng, xuất gói; đọc hồ sơ asset + hồ sơ cảnh, không viết cứng tên / tọa độ. Kiểm: gói xuất lại khớp gói thử (so ảnh), kiểm đường đi chạy được | ⏳ | 0 | — | — |
| U3 | Bộ vẽ 2D nhiều lớp trong game (pilot), sau cờ chỉ dev, đọc gói; không đổi maps.json, save; test phần thuần | ⏳ | 0 | — | — |
| G1 | Cổng chủ dự án: xem U3 trong game | ⏳ | — | — | — |
| U4 | Rừng Sâu trọn 64×36: sơ đồ chỉ địa hình + prompt nền (chủ dự án chạy Codex) | 🧪 chờ ảnh Codex | 0 | — | — |
| U5 | Ghép Rừng Sâu: vật, vùng đi được, đặt lại đối tượng (giữ id), test save bản sao, đo FPS Electron | ⏳ | 0 | — | — |

## Nhật ký (một dòng mỗi báo cáo, mới nhất dưới cùng)
- 21:29 chỉ đạo P: đọc 064, 065, 094; map_forest_deep 64×36 có 12 nhóm, 3 rương, 2 cổng, 3 lối ra, 1 lớp che.
- 21:30 chủ dự án: chọn làm trọn Rừng Sâu; chưa nói về commit.
- 21:33 chỉ đạo: viết `art_inbox/.codex/map-2d/PROMPT-QUAI-RUNG-2.md` (6 loài còn lại của Rừng Sâu, 2 lượt); chủ dự án chạy Codex song song, kết quả ở `map-2d/quai-map-2/`. Codex chỉ ghi vào thư mục đó.
- 21:34 chỉ đạo U4: `scripts/art/map2d/forest_deep_blockout.py` (giữ vị trí đối tượng và lối ra của maps.json), qua 34 đích; 3 phép thử bố cục hỏng đều bị bắt. Sơ đồ `tham-chieu/so-do-rung-sau.png`. Độ nét còn mở: nguồn ~1672 px cho 64 ô là ~26 px/ô, phóng ~2,45 lần.
- 21:46 chủ dự án cho commit; `npm run check` xanh (213 file / 2683 test, cây có cả file cá bơi). Commit phần map 2D, không gồm file cá bơi.

Đỏ sẵn (baseline): rỗng (npm run check xanh 2026-11-28, 213 file / 2683 test, gồm cả file cá bơi chưa commit)
Lỗi đang mở: —
Chờ chủ dự án: (1) chạy `art_inbox/.codex/map-2d/PROMPT-NEN-RUNG-SAU.md` trên Codex, kết quả ở `map-2d/nen-rung-sau/` (lượt quái `PROMPT-QUAI-RUNG-2.md` chạy song song được).
Ghi chú: KHÔNG commit, KHÔNG sửa: src/areas/aquarium/**, tools/admin/** (nơi khác đang làm).
