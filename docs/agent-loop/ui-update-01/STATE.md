# STATE — ui-update-01 (đợt 1 + 2: thanh chức năng đóng/mở, sửa cảnh Cloud/Aquarium/Adventure, màn mây đổi tầng, Garden 10 khu)
Nhánh: ui-popup-standard   Commit xanh gần nhất: ebd59dbd (trước việc)
Mốc hiện tại: U3 — Cloud cảnh   Vòng: 1/3   Model coder: sonnet
Đang làm: coder U3 v2 (dời công trình vào tâm ô) (bắt đầu 11:28)
Brief đang chạy: C U3 (design §A+§B3 + U2 #7, R=…/U3/v1, ảnh tag u3v1)
Ngưỡng: UI = mọi kiểm design.md ✅; logic = test xanh (design.md §C)   Pilot: U1 8.0

## Đơn vị
| # | Đơn vị | Trạng thái | Vòng | Điểm | Commit |
|---|---|---|---|---|---|
| U1 | Pilot: khung thanh chức năng đóng/mở dùng chung + Garden | ✅ | 1 | 8.0 | ce7debb2 |
| U2 | Thanh đóng/mở cho Cloud, Aquarium, Farm + chấm báo + phím H + hướng dẫn tự mở + e2e | ✅ | 2 | 8.0 | 13ccd12a |
| U3 | Cloud: bỏ bảng chữ Suối mây/Vạc nấu (bong bóng tên khi rê), đặt lại vị trí khớp ô mọi skin, bóng đổ + thanh tên tầng trượt lên khi dock mở (U2 #7) | 🔧 | 1 | — | — |
| U4 | Aquarium: bảng tên đầm xuống góc dưới phải (5 cấp bể), mờ khi thanh mở; Adventure: bỏ nút Chín First Guardians | ⏳ | 0 | — | — |
| U5 | Cloud: màn mây đổi tầng; Garden: sương mỏng hai mép khi đổi khu | ⏳ | 0 | — | — |
| U6 | Garden 10 khu (decision mới, content, i18n vi/en, vòi tưới cấp 6–7, admin, sim:week) | 🔧 gộp, còn chụp pill Khu 10 (làm cùng U4) | 1 | — | 3b47c35a + merge aeba3b15 |

## Nhật ký (một dòng mỗi báo cáo, mới nhất dưới cùng)
- 09:38 Chỉ đạo P: lập kế hoạch 6 đơn vị; chủ dự án đã duyệt số Garden khu 5–10 và icon nút mở riêng mỗi khu (2026-11-27)
- 09:42 checker K0: XANH, 206 file / 2627 test (13k, 3′)
- 09:42 Explore R: research.md 60 dòng (131k, 2′)
- 09:46 designer D: design.md 83 dòng; giá vòi tưới cấp 6–7 do agent đề xuất (80k/200k + vật liệu), ghi chờ duyệt trong 088 (85k, 3′)
- 10:12 coder U1 v1: 9/9 PHẢI THẤY dựng, tự kiểm xanh; thiếu so ảnh TRƯỚC cho pill (#3) (report dán lại)
- 10:16 checker K U1 v1: XANH 207 file / 2637 test, build OK, e2e garden 1 passed
- 10:17 reviewer V U1 v1: ĐẠT, 9/9 ✅, thẩm mỹ 8.0; nhỏ: glyph tab ⌄ mờ (chuyển U2 sửa), chấm lấn 1px
- 10:24 coder U6 v1 (worktree): commit 3b47c35a, test 2637 xanh, sim:week ghi trong 088; còn chụp pill Khu 10 sau khi gộp (66k, 6′)
- 10:42 coder U2 v1: 6/7 ✅; #7 Cloud 1024 dock che thanh tên tầng → chuyển U3 (thanh trượt lên khi dock mở); thiếu phím H Garden → F1
- 10:44 coder U2 v2: phím H Garden xong, test 38 xanh (203k tổng U2, 24′)
- 10:50 checker K U2 v2: check xanh 208/2652, build OK, e2e 4/5 spec qua; species:103 schemaVersion 11≠13 = đỏ sẵn (dòng không đổi); species:52 is-fresh kẹt khi giảm chuyển động = lỗi thật → Chỉ đạo sửa dockToggle.ts (setTimeout settle)
- 10:51 reviewer V U2: ĐẠT §B2 (trừ #7 → U3), thẩm mỹ 8.0; nhỏ: Cloud 1600 dock đè 32px đáy bảng tầng (→U3), badge Aquarium lòi 3px
- 10:55 checker K U2 v3: XANH 208/2652, build OK, e2e species:111/garden/aquarium qua (species:79 đỏ sẵn)
- 11:28 coder U3 v1: U3-X 5/5 ✅, bỏ bảng chữ ✅; #3 chưa dời công trình (chân lệch tâm ô cỏ: cauldron -32,+55; spring -10,+8) → F vòng 2

Đỏ sẵn (baseline): unit rỗng; e2e tests/e2e/species.spec.ts:103 mong schemaVersion 11, save là 13 (cũ, không thuộc việc này)
Lỗi đang mở: U2 #7 → U3: thanh tên tầng Cloud trượt lên khi dock mở để không bị che ở 1024×640
Chờ chủ dự án: duyệt giá vòi tưới cấp 6–7 (báo cuối việc, không chặn)
Ghi chú: cây sạch lúc bắt đầu (chủ dự án đã commit e2e ở ebd59dbd). Codex vẽ ảnh song song CHỈ trong art_inbox/.codex/ui-update-01/ (gitignored) — không đụng thư mục đó. Art id nút mở: ui_dock_open_{garden,cloud,aquarium,farm} (chưa có ảnh → icon tạm).
