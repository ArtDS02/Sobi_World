# STATE — map-2d (đưa map 2D nhiều lớp vào dự án, Rừng Sâu trước)
Nhánh: ui-popup-standard   Commit xanh gần nhất: 6914de22 (trước việc này; cây làm việc chưa commit)
Mốc hiện tại: U2 xong, commit (viết lúc 22:22); tiếp theo U3 (pilot)   Vòng: 0/3   Model coder: sonnet
Đang làm: chưa giao agent nào
Brief đang chạy: —
Ngưỡng: màn hình thấy được: `docs/maps/MAP_SCENE_STANDARD.md` §8 (> 7,5; tiêu chí 2 ≥ 1,5), điểm chủ dự án là cuối   Pilot: U3

## Đọc khi tiếp tục
- `docs/maps/MAP_2D_LESSONS.md` (bắt buộc), `docs/decisions/094-map-2d-nhieu-lop.md`, `tools/map2d/README.md`.
- Công cụ ghép / xuất gói: `scripts/art/map2d/README.md`. Gói thử đối chiếu (ngoài git): `art_inbox/.codex/map-2d/game-thu/`.

## Đơn vị
| # | Đơn vị | Trạng thái | Vòng | Điểm | Commit |
|---|---|---|---|---|---|
| U1 | Decision 094 | ✅ | 0 | — | — |
| U2 | Công cụ vào `scripts/art/map2d/`: tông, tô khối, bóng, ánh sáng, xuất gói; đọc hồ sơ asset + hồ sơ cảnh, không viết cứng tên / tọa độ. Kiểm: gói xuất lại khớp gói thử (so ảnh), kiểm đường đi chạy được | ✅ | 1 | 161/161 PNG khớp | commit này |
| U3 | Bộ vẽ 2D nhiều lớp trong game (pilot), sau cờ chỉ dev, đọc gói; không đổi maps.json, save; test phần thuần | ⏳ | 0 | — | — |
| G1 | Cổng chủ dự án: xem U3 trong game | ⏳ | — | — | — |
| U4 | Rừng Sâu trọn 64×36: sơ đồ chỉ địa hình + prompt nền (chủ dự án chạy Codex) | 🧪 có ảnh nền (lượt 3), chờ chủ dự án duyệt | 0 | — | — |
| U5 | Ghép Rừng Sâu: vật, vùng đi được, đặt lại đối tượng (giữ id), test save bản sao, đo FPS Electron | ⏳ | 0 | — | — |

## Nhật ký (một dòng mỗi báo cáo, mới nhất dưới cùng)
- 21:29 chỉ đạo P: đọc 064, 065, 094; map_forest_deep 64×36 có 12 nhóm, 3 rương, 2 cổng, 3 lối ra, 1 lớp che.
- 21:30 chủ dự án: chọn làm trọn Rừng Sâu; chưa nói về commit.
- 21:33 chỉ đạo: viết `art_inbox/.codex/map-2d/PROMPT-QUAI-RUNG-2.md` (6 loài còn lại của Rừng Sâu, 2 lượt); chủ dự án chạy Codex song song, kết quả ở `map-2d/quai-map-2/`. Codex chỉ ghi vào thư mục đó.
- 21:34 chỉ đạo U4: `scripts/art/map2d/forest_deep_blockout.py` (giữ vị trí đối tượng và lối ra của maps.json), qua 34 đích; 3 phép thử bố cục hỏng đều bị bắt. Sơ đồ `tham-chieu/so-do-rung-sau.png`. Độ nét còn mở: nguồn ~1672 px cho 64 ô là ~26 px/ô, phóng ~2,45 lần.
- 21:46 chủ dự án cho commit; `npm run check` xanh (213 file / 2683 test, cây có cả file cá bơi). Commit phần map 2D, không gồm file cá bơi.
- 21:54 chỉ đạo soát `map-2d/nen-rung-sau/` (3 lượt, chọn 3, nguồn 1672 × 941): bám sơ đồ, đề xuất nhận. Đường bắc 3,4–3,9 ô (số của Codex). Ảnh đúng cỡ chơi: `kiem/man-choi-dung-co.png` (40 × 22,5 ô).
- 21:57 gộp phiên "2D map implementation review" vào phiên này (một phiên ghi). Từ phiên đó: quái lượt 1 (`quai-map-2/`: Sói Đầu Đàn, Mầm Gai, Rêu Con) đã soát, đề xuất nhận cả ba, chưa đưa vào trang đi thử; dung sai tông nới 5%.
- 22:00 chủ dự án cho chạy Codex quái lượt 2 (coi như nhận 3 quái lượt 1), bảo commit rồi triển khai song song. Nền Rừng Sâu chưa nói nhận.
- 22:15 coder U2 v1 (139k token, 10 phút): xong, báo 161/161 PNG khác 0 pixel, scene.json trùng; #1–#7 ✅. Báo cáo `art_inbox/agent-loop/map-2d/U2/v1/report.md`. Giao checker.
- 22:22 checker U2 v1: XANH (check, export 70 s, compare + đối chứng Pillow riêng 161 PNG khác 0, lỗi thiếu hồ sơ mã 2). Commit U2.

Đỏ sẵn (baseline): rỗng. Test đo giờ `a 30-day catch-up finishes quickly` thỉnh thoảng quá 3 s khi máy bận; chạy lại riêng thì đạt.
Lỗi đang mở: —
Chờ chủ dự án: (1) duyệt nền Rừng Sâu `map-2d/nen-rung-sau/chon/nen-4096.png`; (2) gửi kết quả quái lượt 2 (`map-2d/quai-map-2/`).
Ghi chú: KHÔNG commit, KHÔNG sửa: src/areas/aquarium/**, tools/admin/** (nơi khác đang làm).
