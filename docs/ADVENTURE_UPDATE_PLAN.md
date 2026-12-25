# Sobi Adventure: kế hoạch update gộp (map, quái, nền trận, truyện, gameplay)

**Ngày:** 2026-11-27 · **Trạng thái:** lộ trình hiện hành là **mục 8** (duyệt 2026-11-28, thay mục 4), các ô còn lại ở mục 7 chờ duyệt. Chưa phải decision.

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

> **Đã được thay bằng mục 8** (2026-11-28). Giữ để tham chiếu nội dung từng đợt.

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
| Decision về nét quái và nền trận mới (thay phần liên quan của 082, 086): `docs/decisions/089-quai-tha-hoa-va-san-tran-moi.md`, bản thảo chờ duyệt | CL soạn, CD duyệt |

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

> Bảng dưới đã xong. Việc hiện tại: bước A ở mục 8.2.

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

## 8. Lộ trình gộp với quy chuẩn bậc quái (đã duyệt 2026-11-28)

Nguồn: `docs/ENEMY_RANK_PROPOSAL.md` (mục 8 của file đó đã chốt, không hỏi lại). **Mục này thay mục 4.**
Art và nền trận đã vào game giữ nguyên.

### 8.1 Chỗ đụng nhau

| # | Dữ kiện | Hệ quả |
|---|---|---|
| Y1 | Cả 18 map đang vẽ bằng tranh liền (`scene`). Phòng bí mật, kho phong ấn cần đổi bố cục | Dời quái trên map cũ phải sửa tranh rồi lại làm lại ở đợt 2D. **Phần không gian đi cùng đợt map 2D** |
| Y2 | Bờ Biển chỉ vào từ Đầm Sương; mọi đường tới Đầm Sương đi qua Thác Rêu. Cả hai là vùng phụ | Phong ấn cửa hai vùng này buộc hạ Trùm Phụ mới tới được Biển (khu có mảnh Nước), trái quy tắc "đường chính không bắt buộc hạ Trùm Phụ" |
| Y3 | Cỡ theo bậc thay `battleScale`, `mapScale` chỉnh tay (gồm số của decision 089 bản thảo và cỡ trùm Núi) | Chỉ đổi dữ liệu cỡ, không đổi ảnh. **Cổng 1A thôi duyệt cỡ**; cỡ duyệt một lần ở bước B |
| Y4 | Thang combat đề xuất: Thường 1,00 · Tinh Anh 1,25 · Trùm 2,10. Brief vẽ: mạnh 1,5 · trùm 2,5–3; chủ dự án từng yêu cầu phóng to Sói Đêm | Thang này chưa được duyệt riêng. So hai phương án bằng ảnh ở bước B |
| Y5 | Giới hạn rộng ≤ 1,25 lần cỡ bậc đụng test lệch ±5%: Rồng Dung Nham (ảnh map tỷ lệ 1,75) ở cỡ 4,4 rộng khoảng 5,8 ô, quá 5,5 | Test phải coi con bị giới hạn là trường hợp riêng, hoặc nới giới hạn |
| Y6 | Ảnh map quái thường cao tối đa 192 px; làm Kỳ Dị sẽ vẽ 4,4 ô | Cần kiểm độ nét; công cụ nhập xuất được ảnh to hơn cho quái đã có art mới |
| Y7 | Rương theo bậc canh: 7 Trùm Phụ × 3 + 13 Kỳ Dị × 2 + 4 Trùm × 5 = 67 rương (17 Cổ Đại), so với 73 rương đang có. Mục 5.1 chưa nói rương cũ được tính lại hay thêm mới | Cân bằng cùng lúc với mảnh nguyên tố: một decision, một lần mô phỏng, một lần nâng cấp save |
| Y8 | Phong ấn một vùng chỉ đúng khi trong đó đã có rương theo bậc | Số thưởng phải chốt **trước** khi bật phong ấn |

### 8.2 Thứ tự

| Bước | Nội dung | Cổng duyệt | Phụ thuộc |
|---|---|---|---|
| **A** | Chơi thử Rừng và Núi: duyệt **nét quái và nền trận** (không duyệt cỡ). Chốt decision 089 | CD | không |
| **B** | Chuẩn cỡ 6 bậc cho map và combat: đo phần nhìn thấy, tính tự động, quái đi kèm cỡ Thường, test. Tính lại vùng chạm. Decision mới thay phần cỡ của 086 và 089 | Ảnh so sánh 6 bậc, gồm hai thang combat (Y4); sân có Trùm + 3 quái, màn lớn và nhỏ | A |
| **A2** | Chạy song song: CX vẽ Biển rồi Tàn Tích (đi trước tối đa một khu), CL nhập theo chuẩn B. Art không phụ thuộc cỡ | Mỗi khu một cổng | A |
| **C** | Trên giấy: sơ đồ canh giữ 18 map (và quy tắc cho 23 map mới) + bảng quy cách map 2D (X1, X3). Gồm chỗ đứng 4,4 ô, kho, phòng bí mật, đường tới Biển, loài thay Trùm Phụ Thác Rêu | CD duyệt sơ đồ | B |
| **D** | Thử map 2D ở Rừng Sâu, thêm vào góc thử: một phong ấn, một quái cỡ 4,4 ô, một kho nhìn thấy rương sau rào. Map này hiện không có quái bậc cao, quái ở góc thử chỉ để đo | Cổng thử của đợt 2 | C |
| **E** | Một decision "thưởng và tiến trình": rương Cổ Đại, bảng độ hiếm, danh sách vật phẩm từng vùng, mảnh nguyên tố, món trấn phái; một lần mô phỏng kinh tế và cấp | Bảng số | C |
| **F** | Code luật canh giữ và phong ấn, không phụ thuộc bộ vẽ: giữ id, save cũ tự mở lối, không nhốt người chơi, sweep bỏ vùng phụ. **Bật theo từng khu khi khu đó sang map 2D** | Chơi thử mỗi khu | D đạt, E |
| **G** | Ý tưởng 3, 5, 6 (thử thách lần đầu, sổ bảo khố, manh mối). Ý tưởng 1 và 4 đi cùng F | Chơi thử | F |
| **H** | Quái mới khu cũ, 4 khu mới: theo chuẩn B, C, E ngay từ đầu | Mỗi khu | F |
| **I** | Hồi cuối; Bí Kíp và chiêu riêng Trùm Phụ làm cùng đợt animation cuối | Từng skill | H |

Skill Cộng Hưởng của mảnh giữ vị trí cũ (cùng bước E, F cho 4 khu cũ).

> **Cổng đã qua (2026-11-28):** A (decision 089), C (decision 093), phần rương của E (decision 092). Còn của E: mảnh
> nguyên tố, danh sách vật phẩm. Bước D chờ tranh chuẩn và bộ ảnh thử.

### 8.3 Chủ dự án đã duyệt (2026-11-28)
> 2026-11-28: bước B đã vào game (`docs/decisions/090-co-quai-theo-bac.md`), chờ duyệt trong game.
> Chủ dự án hoãn chơi thử và cho làm tiếp, sẽ phản hồi một lượt. Bước C: bản thảo `docs/ADVENTURE_GUARD_BLUEPRINT.md`. Bước E (phần rương): số nháp `docs/ADVENTURE_REWARD_DRAFT.md`. Cả hai chờ duyệt. Bước D, F chưa bắt đầu.

- [x] Phần không gian (dời quái, kho, phong ấn) làm cùng map 2D. Không phong ấn tạm trên map cũ.
- [x] Đường tới Biển (Y2): Thác Rêu và Đầm Sương giữ lối xuyên qua mở, Trùm Phụ ở đó canh kho ngay trong map như Rạn San Hô (Q4). Đây là ngoại lệ của yêu cầu "Trùm Phụ canh lối vào vùng phụ" (`docs/ENEMY_RANK_PROPOSAL.md` mục 1.2).
- [x] Thứ tự ở 8.2.

**Thang cỡ trong trận, chốt 2026-11-28** (thay bảng combat ở `docs/ENEMY_RANK_PROPOSAL.md` mục 3, đóng Y4). Cỡ = √(rộng × cao) phần nhìn thấy, so với heo đồng đội, mốc là Cổ Thụ đang thấy trong trận:

| Thường | Tinh Anh | Biến Dị | Trùm Phụ | Trùm, Kỳ Dị |
|---:|---:|---:|---:|---:|
| 1,1 | 1,4 | 1,8 | 2,3 | 3,0 |

Số đo cũ (Trùm 2,10; map 4,4 ô) ước từ khung ảnh, không khớp cách game vẽ: trận vẽ theo ô rig, bộ 3D cắt viền trống của ảnh map, bộ 2D cổ điển thì không.

**Thang cỡ trên map, chốt 2026-11-28 (phương án C, chọn từ ảnh chụp trong game)** (thay bảng map ở `docs/ENEMY_RANK_PROPOSAL.md` mục 3 và "khung 6 ô" của Q1). Cỡ = √(rộng × cao) phần nhìn thấy, tính bằng ô:

| Thường | Tinh Anh | Biến Dị | Trùm Phụ | Trùm, Kỳ Dị |
|---:|---:|---:|---:|---:|
| 2,2 | 2,85 | 3,65 | 4,75 | 7,5 (đúng cỡ Cổ Thụ hiện tại) |

- Ảnh so sánh chụp ở bộ 3D của Rừng, ban ngày, mỗi bậc một loài; chưa thấy: Kỳ Dị, lối hẹp, ban đêm, map 2D. Bộ 2D cổ điển phải cắt viền trống như bộ 3D để ra cùng cỡ.
- Thang map không theo tỷ lệ thang trận (hai góc nhìn khác nhau, chỉnh bằng mắt).
- Chỗ đứng của cỡ 7,5 (13 nhóm Kỳ Dị) kiểm ở bước C.

**Cỡ đội trên map, chốt 2026-11-28: ×1,25** (đi cùng phương án C). Nhân vật dẫn đầu 1,95 → **2,45 ô**, heo đi theo 1,25 → **1,55 ô**. Bước B nới khoảng cách đi theo (phóng to thì heo che một phần nhân vật) và áp cùng tỷ lệ cho bộ 2D cổ điển. Chưa kiểm: lúc đang đi, lối hẹp, sau vật che, đội nhiều heo, map 2D.

Chưa duyệt: giới hạn bề ngang (Y5, đề xuất ≤ 1,35 lần cỡ bậc, bước B), số rương và rương cũ tính lại hay thêm mới (Y7, bước E).
