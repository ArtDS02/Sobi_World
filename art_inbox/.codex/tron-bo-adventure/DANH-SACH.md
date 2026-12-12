# Danh sách trọn bộ art Adventure

Đọc `PROMPT.md` (cách chạy) và `CHUAN-CHUNG.md` (cách vẽ) trước. Bảng này là mục lục: cái gì, ở file nào, bao nhiêu.

| Giai đoạn | Hạng mục | Số lượng | File mô tả | Lưu ở |
|---|---|---|---|---|
| 1 | Tranh nền 14 map mặt đất (Rừng Sâu đã chốt, giữ nguyên) | 14 | `A-map/<map>.md`, `A-map/so-do/`, `A-map/atlas.png` | `ket-qua/map/<map>/` |
| 1 | Tranh nền 3 map dưới đất (Mỏ Quặng, Đường Hầm Cổ, Hầm Mộ Rune) | 3 | như trên | như trên |
| 2 | Bộ cảnh quan 4 khu cũ (vật rời, 17 vật mốc, lớp phủ khu ẩn) | 4 bộ | `B-canh-quan/RUNG.md`, `NUI.md`, `TAN-TICH.md`, `BIEN.md` | `ket-qua/canh-quan/<khu>/` |
| 2 | Vật nhiều trạng thái dùng chung (rương, cổng, lối ra, vật đố, điểm hái) | khoảng 110 ảnh | `B-canh-quan/CHUNG.md` | `ket-qua/canh-quan/chung/` |
| 3 | Dáng map quái khu cũ đã có MASTER | 25 | `C-quai/QUAI.md` §2 | `ket-qua/quai/` |
| 4 | Bộ trận còn thiếu (thanh tẩy, MASTER, 11 hành động) | 47 con | `C-quai/QUAI.md` §1a, `C-quai/CHUAN-CHUYEN-DONG.md` | `sobi-monsters/ket-qua/` |
| 4 | Bổ sung khung 11 hành động cho con đã có 8 tư thế | 34 con | `C-quai/QUAI.md` §1b, `C-quai/CHUAN-CHUYEN-DONG.md` | `sobi-monsters/ket-qua/` |
| 5 | Tranh khóa phong cách 4 khu mới + 3 map mới khu cũ | 7 | `D-khu-moi/KHU-MOI.md` §1, `D-khu-moi/so-do/` | `ket-qua/khu-moi/<khu>/` |
| 5 | Bộ cảnh quan 4 khu mới + 3 map mới khu cũ | 7 bộ | `D-khu-moi/KHU-MOI.md` §2 | `ket-qua/canh-quan/<khu>/` |
| 5 | Nền trận gói E (4 khu mới × thường, trùm) | 8 | `D-khu-moi/KHU-MOI.md` §3 | `sobi-monsters/nen/` |
| 5–6 | Dáng map các con còn lại (sau khi MASTER đạt) | 47 | `C-quai/QUAI.md` §2 | `ket-qua/quai/` |
| 6 | Tranh nền 23 map mới (bố cục nháp, sau tranh khóa của khu) | 23 | `A-map/<map>.md`, `A-map/so-do/`, `A-map/atlas.png` | `ket-qua/map/<map>/` |
| 7 | Tranh khóa Khoảng Lặng, The Hollow; nền trận gói F | 2 + 2 | `D-khu-moi/KHU-MOI.md` | như trên |

Tổng quái: 81 con (`C-quai/quai.csv`): 9 con đã có dáng map (mẫu trong `tham-chieu/quai-map-mau/`), 34 con có bộ trận
8 tư thế, 1 con có MASTER (Nanh Gai), 46 con chưa có gì.

## Chưa làm trong bộ này

- **Heo chiến (combat animal)**: không thuộc bộ này. Khi làm, áp cùng chuẩn `C-quai/CHUAN-CHUYEN-DONG.md`.
- NPC, nhân vật chính, hiệu ứng (vòng phép, tia, lửa bay, sương): game vẽ hoặc làm riêng.
- Lô quái cũ N01–N12 (không còn trong danh sách 81 con), tranh truyện (`art_inbox/.codex/story/`).
