# STATE — ui-update-01 (đợt 1 + 2: thanh chức năng đóng/mở, sửa cảnh Cloud/Aquarium/Adventure, màn mây đổi tầng, Garden 10 khu)
Nhánh: ui-popup-standard   Commit xanh gần nhất: ebd59dbd (trước việc)
Mốc hiện tại: U1 — pilot dock + Garden   Vòng: 1/3   Model coder: sonnet
Đang làm: reviewer — V U1 v1 (bắt đầu 10:16)
Brief đang chạy: C (U1, design §A + §B1, R=art_inbox/agent-loop/ui-update-01/U1/v1)
Ngưỡng: UI = mọi kiểm design.md ✅; logic = test xanh (design.md §C)   Pilot: U1 8.0

## Đơn vị
| # | Đơn vị | Trạng thái | Vòng | Điểm | Commit |
|---|---|---|---|---|---|
| U1 | Pilot: khung thanh chức năng đóng/mở dùng chung + Garden | ✅ | 1 | 8.0 | (commit này) |
| U2 | Thanh đóng/mở cho Cloud, Aquarium, Farm + chấm báo + phím H + hướng dẫn tự mở + e2e | ⏳ | 0 | — | — |
| U3 | Cloud: bỏ bảng chữ Suối mây/Vạc nấu (bong bóng tên khi rê), đặt lại vị trí khớp ô mọi skin, bóng đổ | ⏳ | 0 | — | — |
| U4 | Aquarium: bảng tên đầm xuống góc dưới phải (5 cấp bể), mờ khi thanh mở; Adventure: bỏ nút Chín First Guardians | ⏳ | 0 | — | — |
| U5 | Cloud: màn mây đổi tầng; Garden: sương mỏng hai mép khi đổi khu | ⏳ | 0 | — | — |
| U6 | Garden 10 khu (decision mới, content, i18n vi/en, vòi tưới cấp 6–7, admin, sim:week) | ⏳ | 0 | — | — |

## Nhật ký (một dòng mỗi báo cáo, mới nhất dưới cùng)
- 09:38 Chỉ đạo P: lập kế hoạch 6 đơn vị; chủ dự án đã duyệt số Garden khu 5–10 và icon nút mở riêng mỗi khu (2026-11-27)
- 09:42 checker K0: XANH, 206 file / 2627 test (13k, 3′)
- 09:42 Explore R: research.md 60 dòng (131k, 2′)
- 09:46 designer D: design.md 83 dòng; giá vòi tưới cấp 6–7 do agent đề xuất (80k/200k + vật liệu), ghi chờ duyệt trong 088 (85k, 3′)
- 10:12 coder U1 v1: 9/9 PHẢI THẤY dựng, tự kiểm xanh; thiếu so ảnh TRƯỚC cho pill (#3) (report dán lại)
- 10:16 checker K U1 v1: XANH 207 file / 2637 test, build OK, e2e garden 1 passed
- 10:17 reviewer V U1 v1: ĐẠT, 9/9 ✅, thẩm mỹ 8.0; nhỏ: glyph tab ⌄ mờ (chuyển U2 sửa), chấm lấn 1px

Đỏ sẵn (baseline): rỗng — check xanh 206 file, 2627 test
Lỗi đang mở: glyph tab ⌄ mờ, chấm báo lấn 1px (sửa trong U2, CSS chung)
Chờ chủ dự án: duyệt giá vòi tưới cấp 6–7 (báo cuối việc, không chặn)
Ghi chú: cây sạch lúc bắt đầu (chủ dự án đã commit e2e ở ebd59dbd). Codex vẽ ảnh song song CHỈ trong art_inbox/.codex/ui-update-01/ (gitignored) — không đụng thư mục đó. Art id nút mở: ui_dock_open_{garden,cloud,aquarium,farm} (chưa có ảnh → icon tạm).
