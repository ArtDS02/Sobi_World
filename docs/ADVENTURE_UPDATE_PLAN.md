# Sobi Adventure: kế hoạch update gộp (map, quái, nền trận, truyện, gameplay)

**Ngày:** 2026-11-27 · **Trạng thái:** lộ trình (mục 4) đã duyệt 2026-11-27, các ô còn lại ở mục 7 chờ duyệt. Chưa phải decision.

Gộp hai mạch việc:
- **Map và cốt truyện:** `docs/ADVENTURE_STORY_MAP_PROPOSAL.md` (Q1–Q6 đã chốt, các phần khác chờ duyệt).
- **Quái và nền trận:** `art_inbox/.codex/monsters/` (`PROMPT.md`, `PROMPT-NEN-TRAN.md`, `danh-sach.csv`), commit `52a583e9`.

Nội dung chi tiết vẫn nằm ở các file trên. File này chỉ quy định **thứ tự, phụ thuộc và cổng duyệt**.

## 1. Nguyên tắc gộp

1. **Chiến đấu trước, map sau.** Thay quái cũ và nền trận trên map 2.5D hiện tại, rồi mới làm map 2D.
2. **Chỉ vẽ thứ sắp đưa được vào game.** Khu chưa có gameplay và map thì chưa vẽ hàng loạt.
3. **Rừng là khu mẫu.** Cách làm và công cụ được chốt ở Rừng, sau đó các khu cũ mới chạy gối đầu.
4. **Hình đi trước, luật chơi mới đi sau.** Thay hình quái cũ giữ nguyên id và gameplay. Quái mới, mảnh nguyên tố,
   khu mới phải có decision (gameplay đang đóng băng, decision 021).
5. Trong lúc thử map 2D, **giữ bản 2.5D**.
6. Không đổi id đang được save tham chiếu. Thử trên bản sao save.

## 2. Hiện trạng

| Hạng mục | Tổng | Hiện có |
|---|---|---|
| Quái đủ ảnh, đã vào game | 81 | 2 (Sói Đêm, Cổ Thụ), đánh dấu `TRIAL` |
| Quái mới chỉ có ảnh chính | | Rêu Con, Mầm Gai, Heo Rừng Gai, Nanh Gai |
| Quái cần thiết kế gameplay | 48 | chưa có chỉ số, skill |
| Nền trận | 18 | 2 nền Rừng đã vào game (2026-11-27); Sói Đêm và Sói Đầu Đàn đã chỉnh cỡ trong trận |
| Map | 41 | 18 map; cần làm lại theo 2D nếu bài thử đạt, và thêm 23 map |
| Map 2D nhiều lớp | | chưa có số quy cách asset; chưa thấy ghi nhận đã làm bài thử |
| Tranh truyện gói 01–14 | 86 | Codex tạm chọn đủ, **chờ duyệt**; F07 cần xem lại |
| Mảnh nguyên tố, hồi cuối | | mới có đề xuất |

Ghi chú nền Rừng (`nen/bao-cao/A.md`): sân trùm có mép sân ở y 440–445, thấp hơn yêu cầu y 380–430. Sói Đêm là
nhân vật khó tách khỏi nền nhất.

### Dùng lại ảnh gói A (đề xuất, chờ duyệt)

| Ảnh trong `nen/` | Dùng làm |
|---|---|
| `chon/nen_forest_thuong.png` | sân thường Rừng |
| `chon/nen_forest_trum.png` | sân trùm Rừng, thử trong game rồi mới quyết có sửa không |
| `goc/nen_forest_thuong-2.png` | sân thường biến thể cho map Rừng gần nước (Đầm Sương, Thác Rêu); cần cắt 1600×900 và ghép thử |
| 3 ảnh gốc còn lại | chỉ lưu tham khảo |

- Biến thể không tính vào 18 nền. Chọn sân theo map, map không khai riêng thì dùng sân thường của khu.
- Nền trận nhìn ngang, **không cắt làm asset map 2D**. Hai ảnh được duyệt chỉ làm mốc bảng màu (X3).

Số map theo khu (đang có → đích):

| Khu | Hiện có | Đích | Làm mới |
|---|---|---|---|
| Rừng (gồm Đầm Sương) | 6 | 6 | 0 |
| Núi | 5 | 5 | 0 |
| Tàn Tích | 4 | 5 | 1 |
| Biển | 3 | 5 | 2 |
| 4 khu mới | 0 | 20 | 20 |
| **Tổng** | **18** | **41** | **23** |

## 3. Chỗ hai mạch việc đụng nhau

| # | Vấn đề | Cách xử lý đề xuất |
|---|---|---|
| X1 | Quái, heo, cây trên map 2D phải cùng góc nhìn và tỷ lệ | Một **bảng quy cách chung**: góc 3/4, hướng sáng, px mỗi ô, cỡ theo hạng quái so với heo và cây |
| X2 | Cổ Thụ đã to hơn trên map, vùng va chạm chưa đổi, heo đè lên rễ | Sửa vùng va chạm ở đợt 1; ghi điểm chân và vùng chiếm vào sổ cỡ quái để map 2D dùng lại |
| X3 | Nền trận mới u tối, map chưa có bảng màu tương ứng | Mỗi khu một **bảng màu chung** cho map, nền trận; nền Rừng đã duyệt làm mốc |
| X4 | Tha hóa có ở ảnh quái, lớp phủ game (đá tím, vết nứt) và map | Chủ dự án đã chọn giữ lớp phủ trên quái. Map dùng lớp tha hóa động, không vẽ chết vào nền |
| X5 | Tranh truyện có thể còn vẽ trùm theo thiết kế cũ | Rà 86 tranh theo thiết kế trùm tha hóa **trước khi** duyệt tranh có trùm. Chưa rà |
| X6 | Gói quái có con mới nằm lẫn con cũ (Rừng: Nấm Rình Mồi) | Con cũ vào game trước. Con mới vẽ được, chỉ vào game sau decision |
| X7 | Chimera ghép từ nhiều loài, chưa chốt chỗ xuất hiện | Vẽ sau khi MASTER loài gốc được duyệt; chốt chỗ xuất hiện trong decision gameplay |
| X8 | `art_inbox/` không được git theo dõi | Chủ dự án sao lưu thư mục này sau mỗi cổng duyệt |

## 4. Lộ trình

Ký hiệu: **CD** = chủ dự án, **CL** = Claude, **CX** = Codex.

### Đợt 1 · Chiến đấu ở 4 khu cũ: 33 quái, 8 nền

| Khu | Quái cũ và rương giả | Đã vào game | Nền |
|---|---:|---:|---:|
| Rừng | 10 | 2 | 2 |
| Núi | 8 | 0 | 2 |
| Biển | 8 | 0 | 2 |
| Tàn Tích | 7 | 0 | 2 |
| **Tổng** | **33** | **2** | **8** |

Rương giả của khu nào làm cùng khu đó (lấy từ gói 11). Chưa vẽ tiếp quái mới của khu cũ và chimera;
ảnh đã vẽ thì giữ lại.

**1A · Rừng (khu mẫu)**
| Việc | Ai |
|---|---|
| Đưa 2 nền Rừng vào game: sân thường, sân trùm, chọn được sân theo map | CL |
| Vẽ quái cũ còn lại: thanh tẩy và MASTER → duyệt → tư thế | CX, CD duyệt |
| Công cụ nhập quái hàng loạt, bỏ đánh dấu `TRIAL` | CL |
| Sổ cỡ quái: cỡ so với heo, điểm chân, vùng chiếm chỗ (dùng lại khi làm map 2D) | CL |
| Sửa vùng va chạm Cổ Thụ trên map (X2) | CL |
| Decision về nét quái và nền trận mới (thay phần liên quan của 082, 086) | CL soạn, CD duyệt |

**Cổng 1A:** CD chơi trận thường và trận trùm Rừng, duyệt cả nét quái, nền, cỡ và animation.

**1B–1D · Núi → Biển → Tàn Tích.** Sau cổng 1A chạy gối đầu: CX vẽ khu kế tiếp trong lúc CL đưa khu hiện tại
vào game. CX chỉ đi trước tối đa một khu. Mỗi khu có cổng duyệt trong game.

### Đợt 2 · Map 2D
1. Bảng quy cách chung (X1, X3), dựa trên sổ cỡ quái và nền đã duyệt.
2. Thử một góc Rừng Sâu: sông và cầu, cụm cây đi trước / sau, cổng vòm, quái sau vật che, khu ẩn có rương.
3. **Cổng thử:** CD so với bản 2.5D và tranh chuẩn. Chưa đạt thì đổi cách làm, không làm tiếp bước 4.
4. Đạt: decision thay phần liên quan của 064 / 065; làm trọn Rừng Sâu, đo hiệu năng, độ lặp, công dựng.
5. Hoàn thiện công cụ dựng map, làm lại 18 map đang có theo từng khu. Ước lượng công phần còn lại tại đây.

### Đợt 3 · Mảnh nguyên tố và quái mới của khu cũ
1. Decision gameplay và thiết kế số: mảnh, skill Cộng Hưởng, lợi ích đội, quái mới, chỗ của chimera.
2. Cập nhật `docs/lore/LORE_TO_GAMEPLAY.md` theo Q6.
3. Mảnh, buff, skill cho 4 khu cũ; nâng cấp save, người đã hạ trùm được nhận mảnh; đổi điều kiện mở Biển.
4. Animation 9 skill theo `docs/SKILL_ANIMATION_STANDARD.md`; mô phỏng cân bằng.
5. 4 quái mới của khu cũ (gồm Nấm Rình Mồi).
6. Cảnh truyện cho 4 khu cũ (tranh đã duyệt).
7. 3 map làm mới của Biển và Tàn Tích.

Phần giấy tờ soạn sớm được, miễn không chen vào cổng duyệt của đợt 1 và 2.

### Đợt 4 · Bốn khu mới
Mỗi khu một đợt trọn gói: thiết kế gameplay → quái (05–08) và nền (E) → 5 map → mảnh và trùm → cảnh truyện
→ CD duyệt. Thứ tự: Đảo Mai Rùa, Đỉnh Giông Trôi, Thung Lũng Không Ngủ, Thành Đèn Tắt.

### Đợt 5 · Hồi cuối
Chimera (09), Hư Không, cận vệ và trùm cuối (10), nền F, Khoảng Lặng, The Hollow, cổng, tranh gói 10–12.
Cổng chỉ mở khi nội dung đã đủ.

## 5. Điều kiện xong của mỗi khu
- `npm run check` xanh.
- Save cũ (bản sao) tải được, tiến trình giữ nguyên.
- Ảnh chụp trong game và chơi thử, CD duyệt. Điểm tự chấm không thay cho duyệt.
- Rà bản quyền (decision 048).
- Đo FPS trên map và trong trận; kiểm màn thấp và bản desktop.
- Ghi `docs/PROGRESS.md`.

## 6. Việc ngay bây giờ

| Thứ tự | Việc | Ai |
|---|---|---|
| 1 | Đưa 2 nền Rừng vào game, chụp cho CD duyệt | CL |
| 2 | Vẽ quái cũ còn lại của Rừng (cuộc trò chuyện Codex riêng, chạy cùng lúc) | CX |
| 3 | Làm công cụ nhập quái hàng loạt | CL |

## 7. Duyệt
- [ ] Nguyên tắc gộp (mục 1)
- [ ] Cách xử lý chỗ đụng nhau (mục 3)
- [x] Thứ tự và cổng duyệt (mục 4), duyệt 2026-11-27
- [ ] Điều kiện xong mỗi khu (mục 5)

Chưa ước lượng thời gian hay công sức. Ước lượng đầu tiên làm sau bài thử map 2D (đợt 2).
