# Tổng kết ý tưởng: quy chuẩn bậc quái Sobi Adventure

## 0. Cách đọc tài liệu này

- **Trạng thái (2026-11-27):** đây là giai đoạn **xây dựng ý tưởng**. Chưa sửa code hay dữ liệu game. Việc triển khai làm ở phiên khác.
- Tài liệu viết để đọc độc lập, không cần lịch sử trò chuyện.
- Chủ dự án đã chốt 10 câu hỏi mở ngày 2026-11-28. Kết quả ở **mục 8**.
- Các loại nội dung có độ chắc chắn khác nhau:
  - **[ĐÃ CHỐT]**: chủ dự án đã quyết khi trả lời câu hỏi. Phải giữ.
  - **[YÊU CẦU]**: chủ dự án đã nêu. Phải giữ.
  - **[ĐỀ XUẤT]**: agent đề xuất để lấp chỗ trống. **Chủ dự án chưa duyệt.**
  - **[HIỆN TRẠNG]**: đọc từ repo ngày 2026-11-27, nhánh `ui-popup-standard`, gồm cả thay đổi chưa commit. Cần kiểm lại trước khi dùng.
- Phần còn gắn **[ĐỀ XUẤT]** mà mục 8 không nhắc tới thì chưa được duyệt riêng. Việc còn để ngỏ ở **mục 9**.
- Tài liệu này chưa phải nguồn sự thật của dự án. Khi được duyệt: ghi decision mới trong `docs/decisions/` và cập nhật `docs/GAME_BALANCE.md`.

## 1. Yêu cầu của chủ dự án [YÊU CẦU]

### 1.1 Kích thước (cả map và combat)

| Bậc | Kích thước |
|---|---|
| Thường | Bằng thú combat (đồng đội) |
| Tinh Anh | Lớn hơn thú combat |
| Biến Dị | Lớn hơn Tinh Anh |
| Trùm Phụ | Lớn hơn Biến Dị |
| Trùm | Lớn hơn Trùm Phụ |
| Kỳ Dị | **Bằng** Trùm |

Mức chênh do agent quyết, nhưng phải **đồng bộ cho mọi quái cùng bậc**.

### 1.2 Vị trí canh giữ trên map

- Trùm Phụ, Trùm, Kỳ Dị **luôn** canh giữ vị trí quan trọng:
  - Trùm: cổng dịch chuyển sang vùng chính tiếp theo.
  - Trùm Phụ: lối dẫn vào vùng phụ.
  - Kỳ Dị: rương đặc biệt hoặc lối đi ẩn (có thể nằm trong vùng ẩn).
- Thường, Tinh Anh, Biến Dị nằm rải rác ở vị trí phù hợp, có thể canh rương thường hoặc rương tinh anh.

### 1.3 Phần thưởng

- Quái càng khó thì số rương và bậc rương ở khu bị nó chặn càng cao, đủ xứng đáng để đánh.
- Quái bậc cao **phải** chặn một không gian đặc biệt, và trong đó **phải có rương**.
- Rương có thể chứa: Sobi Coin, kinh nghiệm, kỹ năng đặc biệt, vật phẩm hiếm, v.v.
- Phải có **bảng đánh giá độ hiếm** của vật phẩm.
- Chủ dự án cũng yêu cầu agent đề xuất thêm để ý tưởng hay và thu hút hơn (mục 6).

## 2. Hiện trạng [HIỆN TRẠNG]

### 2.1 Phân loại

Có hai lớp độc lập:
- **Loài** (`content/adventure/enemies.json`, 33 loài): 19 thường; 10 mang tag `elite` (gồm 4 Rương Giả, mỗi vùng 1); 4 trùm (`boss: true`: Cổ Thụ Giận Dữ, Rồng Dung Nham, Hộ Pháp Cổ Đại, Bạch Tuộc Vực Thẳm).
- **Bậc nhóm trên map** (`content/adventure/maps.json`, 6 bậc `normal, elite, mutant, subboss, boss, special`; decision 045; hệ số ở `content/adventure/balance.json` → `foes.classes`). Một loài có thể xuất hiện ở nhiều bậc.

| Bậc | Hệ số chỉ số | Thưởng / đồ rơi | Độ nhiễm | Hạ rồi có hồi sinh |
|---|---|---|---|---|
| Thường | ×1 | ×0,45 / ×0,45 | 1 | Có |
| Tinh Anh | ×1 | ×1 / ×1 | 2 | Không |
| Biến Dị | HP ×1,3, công ×1,15 | ×1,6 / ×1,5 | 3 | Có |
| Trùm Phụ | HP ×2,6, công ×1,3, thủ ×1,2 | ×3 / ×2 | 3 | Không |
| Trùm | ×1 | ×1 / ×1 | 4 | Không |
| Kỳ Dị | HP ×2,2, công ×1,25, thủ ×1,15, tốc ×1,1 | ×3 / ×2,5 | 4 | Không |

Ngoài ra `engagement.json` có 6 tiền tố ngẫu nhiên (20%) và 3 trùm Ác Mộng trong Khe Nứt (tầng 10, 20, 30; Khe Nứt mở sau khi dọn Tàn Tích).

### 2.2 Số lượng và vị trí nhóm bậc cao

| Bậc | Số nhóm | Ở đâu | Đang đứng thế nào |
|---|---|---|---|
| Trùm | 4 | `map_forest_heart`, `map_mountain_peak`, `map_ruins_sanctum`, `map_coast_cove` | Lõi Rừng và Đỉnh Dung Nham: cách cổng sang vùng sau khoảng 6 ô |
| Trùm Phụ | 7 | `map_forest_hollow`, `_falls`, `_marsh`, `map_mountain_pass`, `_tunnels`, `map_ruins_crypt`, `map_coast_reef` | Sát rương vàng (1–4 ô), cách lối đi gần nhất 16–40 ô |
| Kỳ Dị | 13 | 7 vùng trên (Thác Rêu 1, các vùng khác 2) | 7 nhóm chỉ hiện khi mưa hoặc ban đêm; 6 là Rương Giả |

Kết luận: phần lớn nhóm bậc cao cần dời chỗ.

Cấu trúc vùng (`zones.json`): Rừng → Núi → Tàn Tích trên đường chính. Bờ Biển mở sau Núi, đi vào từ `map_forest_marsh`, là nhánh cụt. Vùng phụ: Rừng 3, Núi 2, Tàn Tích 1. Rạn San Hô thuộc khu chính của Bờ Biển, nên Trùm Phụ ở đó không có "vùng phụ" tương ứng.

Cổng khu trên đường chính hiện khoá `lock: 'guardian'` (hạ Tinh Anh hoặc Trùm của khu mới mở).

Rương hiện có 4 loại (`CHEST_TYPES`): `wood`, `silver`, `gold`, `hidden`. Bảng rơi ở `zones.json` → `tables`.

Vật phẩm (`content/shared/items.json`) đã có 5 độ hiếm: COMMON, UNCOMMON, RARE, EPIC, LEGENDARY. Về kỹ năng, rương hiện chỉ có Cuộn Kỹ Năng `item_skill_scroll` (cộng SP).

### 2.3 Kích thước hiện tại

| Chỗ | Cách tính | Lệch so với yêu cầu | Code |
|---|---|---|---|
| Map | Chiều cao (ô) theo bậc: Thường 2 · Tinh Anh 2,6 · Biến Dị 2,4 · Trùm Phụ 3,2 · Trùm 4 · Kỳ Dị 3; nhân `mapScale` (Cổ Thụ, Rồng Dung Nham 1,6). Đồng đội đi theo 1,25 ô; nhân vật dẫn đầu 1,95 | Biến Dị < Tinh Anh; Kỳ Dị < Trùm; Thường lớn hơn đồng đội 1,6 lần | `logic/foes.ts` (`foeSize`), `scene/mapView.ts`, `scene/diorama/party.ts`, `scene/diorama/foes.ts` |
| Chạm quái | Tầm chạm tính từ `foeSize × mapScale × mapReach` | Đổi cỡ sẽ đổi tầm chạm | `logic/touch.ts` |
| Combat | Khung theo **loài**: thường 10rem · tag `elite` 12rem · trùm 15,5rem · `giant` 24rem (màn nhỏ: 6,5 / 7,5 / 9,5 / 15rem); nhân `battleScale` (1–1,45) | Biến Dị, Trùm Phụ, Kỳ Dị không có cỡ riêng | `ui/battleField.ts`, `ui/battleVm.ts`, `src/styles/features/_adventure.scss`, `battle_fx.json` → `creatures` |

(Đường dẫn code không ghi đầy đủ đều nằm trong `src/areas/adventure/`.)

Phần hình nhìn thấy chiếm 39%–98% chiều cao ảnh, nên cùng khung vẫn to nhỏ khác nhau. Ước tính trong combat so với heo đồng đội = 1,0: Sói Đêm khoảng 1,2; Thầy Tế Bóng Tối (tag `elite`) khoảng 0,96. Đây là ước tính từ vùng không trong suốt của ảnh `cb_*_idle.png`, chưa đo trong game. 7 loài Bờ Biển (và Rương Giả bờ biển) chưa thấy ảnh combat riêng.

Cổ Thụ trên map hiện có khung 4 × 1,6 = 6,4 ô khi là Trùm, và 3,2 × 1,6 ≈ 5,1 ô khi là Trùm Phụ (decision 086).

## 3. Quy chuẩn kích thước

**Cách đo [ĐỀ XUẤT]:** cỡ = √(rộng × cao) của phần hình nhìn thấy, không đo khung ảnh. Mốc 1,0 trong combat là cỡ trung bình của thú combat. Cách đo này giúp quái dẹt (Kỳ Nhông) và quái cao (Tượng Lửa) nhìn cân nhau.

| Bậc | Combat (× thú combat) [ĐỀ XUẤT] | Map: cỡ nhìn thấy (ô) |
|---|---|---|
| Thường | 1,00 | bằng đồng đội đi theo (tạm tính 1,25) |
| Tinh Anh | 1,25 | 1,70 [ĐỀ XUẤT] |
| Biến Dị | 1,50 | 2,35 [ĐỀ XUẤT] |
| Trùm Phụ | 1,75 | 3,20 [ĐỀ XUẤT] |
| Trùm | 2,10 | **4,40** [ĐÃ CHỐT: khung khoảng 6 ô] |
| Kỳ Dị | 2,10 | **4,40** [ĐÃ CHỐT] |

- **[ĐÃ CHỐT] Trùm và Kỳ Dị trên map: khung khoảng 6 ô, không ngoại lệ cho loài nào.**
  - "Khung 6 ô" lấy theo cách nói trong câu hỏi: so với khung hiện tại khoảng 6,4 ô của Cổ Thụ.
  - Agent quy đổi sang cỡ nhìn thấy bằng ảnh map của Cổ Thụ: khung 6 ô cho hình rộng khoảng 5,2 ô, cao 3,7 ô, tức √ ≈ 4,4 ô. Mọi Trùm và Kỳ Dị đạt cỡ 4,4 này. Quy đổi chưa kiểm trong cảnh 3D, cần ảnh so sánh để chủ dự án xác nhận.
- Ba bậc giữa chia đều theo cấp số nhân (mỗi bậc khoảng ×1,37) từ 1,25 đến 4,4. Cỡ nhìn thấy thật của sprite đồng đội **chưa đo** (1,25 là chiều cao khung). Đo xong thì tính lại ba bậc giữa theo cùng công thức.
- Thang map dốc hơn thang combat vì camera xa, chênh nhỏ khó nhận ra.
- Quái rộng hơn 5 ô cần kiểm lại chỗ đứng, lối đi, che khuất và tầm chạm (`logic/touch.ts`) ở mọi vị trí canh giữ.
- Cỡ lấy theo **bậc nhóm**, không theo loài. Sói Đêm làm Tinh Anh thì to bằng mọi Tinh Anh.
- **[ĐÃ CHỐT]** Chỉ **con đầu đàn** mang cỡ của bậc, quái đi kèm lấy cỡ Thường.
- Giới hạn [ĐỀ XUẤT]: chiều rộng và chiều cao không quá 1,25 lần cỡ của bậc, để quái không tràn sân.
- Rương Giả khi còn nguỵ trang giữ cỡ rương, khi lộ mặt mới lên cỡ Kỳ Dị.
- Bỏ `battleScale` và `mapScale` chỉnh tay của quái. Hệ số tính từ ảnh, có test chặn lệch quá ±5%. Ngoại lệ khổng lồ của decision 086 không còn: mọi Trùm và Kỳ Dị dùng chung một cỡ.
- Phải thử sân có Trùm hoặc Kỳ Dị và 3 quái đi kèm, ở màn hình lớn và nhỏ.

## 4. Quy tắc canh giữ [chi tiết hoá yêu cầu 1.2]

| Bậc | Canh giữ | Chặn cứng |
|---|---|---|
| Trùm | Cổng sang vùng chính kế tiếp, kèm Bảo Khố | Có |
| Trùm Phụ | Lối vào vùng phụ | Có |
| Kỳ Dị | Phòng bí mật, lối ẩn, rương đặc biệt | Có |
| Tinh Anh | Cổng khu trên đường chính (giữ như hiện tại), rương bạc | Cổng khu |
| Biến Dị, Thường | Rải rác, đứng cạnh rương gỗ hoặc bạc | Không |

Xử lý các điểm vướng:
1. **[ĐÃ CHỐT] Trùm Tàn Tích** canh cổng Khe Nứt.
2. **[ĐÃ CHỐT] Trùm Bờ Biển** canh Bảo Khố Tàu Đắm.
3. **[ĐÃ CHỐT] Trùm Phụ ở Rạn San Hô** canh một hốc kho phong ấn có rương, ngay trong map đó. Không làm vùng phụ mới.
4. **[ĐÃ CHỐT] Vùng phụ nhiều cửa** (Đường Hầm Cổ nối 3 khu): một Trùm Phụ và một phong ấn chung. Hạ nó thì mọi cửa mở. Cửa chỉ khoá từ phía ngoài, không nhốt người chơi. Trùm Phụ đứng ở cửa nào thì chọn khi vẽ sơ đồ Đợt 2.
5. **Kỳ Dị theo thời tiết hoặc giờ:** khi quái vắng, lối vẫn phong kín. Nếu không, người chơi chỉ cần đợi là lấy được rương.
6. **Biến Dị hồi sinh:** không đặt chắn lối hẹp.
7. **Đường chính** không bao giờ bắt buộc hạ Trùm Phụ hay Kỳ Dị. Sweep và bot hiện bỏ qua vùng phụ, phải giữ đúng.
8. **Save cũ:** giữ id nhóm và id rương. Đã hạ hoặc đã mở thì giữ nguyên, lối tương ứng tự mở. Người đang đứng trong vùng bị khoá vẫn ra được.

## 5. Rương thưởng và độ hiếm [khung ĐÃ CHỐT, số cuối chờ mô phỏng]

### 5.1 Rương trong không gian được canh

| Quái | Rương |
|---|---|
| Tinh Anh | 1 Bạc |
| Biến Dị | 1 Gỗ hoặc Bạc (chỉ đặt cạnh, không chặn) |
| Trùm Phụ | 1 Vàng + 2 Bạc + điểm tài nguyên |
| Kỳ Dị | 1 Cổ Đại + 1 Vàng |
| Trùm | 1 Cổ Đại + 2 Vàng + 2 Bạc |

- **Cổ Đại** là loại rương mới.
- **Điều chỉnh theo độ khó:** nhóm có độ nhiễm cao hơn mặc định của bậc, hoặc cấp quái cao hơn khu, thì nâng 1 rương lên 1 bậc (tối đa Cổ Đại). Nâng bậc thay vì thêm rương để map gọn.
- **[ĐÃ CHỐT]** `hidden` chỉ là **cách giấu**. Mỗi rương giấu vẫn có 1 trong 4 bậc Gỗ, Bạc, Vàng, Cổ Đại.

### 5.2 Bảng độ hiếm (mỗi lượt quay)

| Rương | Phổ thông | Không phổ biến | Hiếm | Sử thi | Huyền thoại | Số lượt | Sobi Coin (× rương gỗ cùng vùng) |
|---|---|---|---|---|---|---|---|
| Gỗ | 75% | 22% | 3% | 0% | 0% | 1 | ×1 |
| Bạc | 45% | 38% | 15% | 2% | 0% | 2 | ×2 |
| Vàng | 15% | 35% | 38% | 11% | 1% | 3 | ×4 |
| Cổ Đại | 0% | 20% | 45% | 30% | 5% | 4 | ×8 |

- Mọi rương đều có Sobi Coin. Từ Bạc trở lên có thêm vật phẩm kinh nghiệm.
- Rương Cổ Đại chắc chắn có ít nhất 1 món Sử thi trở lên.
- Mỗi vùng cần danh sách vật phẩm cho từng mức hiếm, kiểm tra mức nào còn thiếu đồ. **Việc này chưa làm.**
- Rương đặt tay chỉ mở một lần nên không cày được. Số rương tăng nên phải chạy mô phỏng kinh tế và cấp độ trước khi chốt số. **Mọi con số ở mục 5 chưa được mô phỏng.**

### 5.3 Kỹ năng đặc biệt [ĐÃ CHỐT: làm, ở đợt cuối]
- Vật phẩm mới **Bí Kíp**: mở một kỹ năng riêng, chỉ lấy được từ rương Cổ Đại.
- Đợt đầu 4 Bí Kíp, mỗi vùng 1.
- Mỗi kỹ năng mới phải đi đủ `docs/SKILL_ANIMATION_STANDARD.md` và là thiết kế gốc. Tốn công nhất, nên làm đợt riêng.

## 6. Ý tưởng tăng sức hút

Số thứ tự giữ nguyên như lúc đề xuất.

**[ĐÃ CHỐT] Làm ở Đợt 4**

1. **Thấy kho báu trước:** rào chắn nhìn xuyên được, thấy rương sau lưng quái, màu sáng theo bậc rương.
3. **Thử thách lần đầu:** ví dụ không ai gục, thắng trong 10 vòng, hoặc kích 1 phản ứng nguyên tố. Đạt thì 1 rương nâng 1 bậc. Trượt không mất gì.
4. **Món trấn phái:** mỗi Trùm Phụ và Trùm giữ 1 món riêng, chắc chắn nhận được, hiện bóng mờ trước trận (có thể dùng bảng quà đang có, trường `gift`).
5. **Sổ bảo khố:** mỗi vùng đếm rương và phong ấn đã mở. Đủ 100% được danh hiệu hoặc skin ô đất.
6. **Manh mối Kỳ Dị:** NPC và bia đá gợi ý giờ, nơi xuất hiện. Sổ ghi lại sau khi đã nghe.

**[ĐÃ CHỐT] Làm ở đợt cuối**

7. **Chiêu riêng cho từng Trùm Phụ:** ví dụ gọi viện binh, hoặc khiên phải phá bằng đúng hệ, để không chỉ là quái nhiều máu.

**[ĐÃ CHỐT] Không làm:** 2 (Bảng đối đầu), 8 (Chìa khoá ghép mảnh), 9 (Bảo hiểm vận may).

**[ĐÃ CHỐT] Đổi Trùm Phụ ở Thác Rêu:** hiện dùng lại Cổ Thụ Giận Dữ, là Trùm của chính vùng Rừng. Thay bằng loài khác hoặc biến thể có tên và hình riêng (thiết kế gốc).

**Phụ thuộc art:** hào quang và vòng nền theo bậc, màn giới thiệu tên trùm, rào phong ấn vỡ, hoạt cảnh mở rương theo độ hiếm thuộc GĐ14 (decision 017). Trước đó dùng placeholder và ghi `docs/ASSET_TODO.md`.

## 7. Thứ tự triển khai gợi ý [ĐỀ XUẤT]

| Đợt | Nội dung | Cổng duyệt của chủ dự án |
|---|---|---|
| 1 | Chuẩn kích thước map + combat, đo tự động, test | Ảnh so sánh 6 bậc |
| 2 | Dời quái, phong ấn lối đi, tương thích save | Sơ đồ 18 map trước khi dời |
| 3 | Rương Cổ Đại, bảng vật phẩm theo độ hiếm, cân bằng bằng mô phỏng | Bảng số thưởng |
| 4 | Ý tưởng 1, 3, 4, 5, 6 | Chơi thử |
| 5 | Bí Kíp, ý tưởng 7 | Duyệt từng kỹ năng |

Việc đổi Trùm Phụ ở Thác Rêu nên đi cùng Đợt 2.

Ràng buộc khi triển khai (xem `CLAUDE.md`): `src/core/` thuần, rng và thời gian inject; tiền đổi qua helper ghi Transaction; chuỗi hiển thị ở `src/i18n/`; không làm mất save; `npm run check` xanh trước khi commit.

## 8. Kết quả chốt (2026-11-28) [ĐÃ CHỐT]

| Mã | Câu hỏi | Chủ dự án chốt |
|---|---|---|
| Q1 | Cỡ Trùm và Kỳ Dị trên map | Khung khoảng 6 ô, không ngoại lệ |
| Q2 | Cỡ quái đi kèm | Chỉ con đầu đàn mang cỡ của bậc |
| Q3 | Trùm Tàn Tích và Trùm Bờ Biển canh gì | Cổng Khe Nứt; Bảo Khố Tàu Đắm |
| Q4 | Trùm Phụ ở Rạn San Hô | Canh hốc kho phong ấn trong map |
| Q5 | Vùng phụ nhiều cửa | Một Trùm Phụ, phong ấn chung |
| Q6 | Rương `hidden` | Chỉ là cách giấu, vẫn thuộc 1 trong 4 bậc |
| Q7 | Bảng rương và độ hiếm | Duyệt khung, số cuối chốt sau mô phỏng |
| Q8 | Bí Kíp | Làm, ở đợt cuối |
| Q9 | Ý tưởng mục 6 | Lấy 1, 3, 4, 5, 6 và 7; bỏ 2, 8, 9 |
| Q10 | Trùm Phụ ở Thác Rêu | Đổi |

## 9. Việc còn để ngỏ cho phiên triển khai

- Đo cỡ nhìn thấy của sprite đồng đội trên map, tính lại ba bậc giữa, dựng ảnh so sánh 6 bậc (map và combat) cho chủ dự án duyệt. Ảnh này cũng xác nhận quy đổi "khung 6 ô".
- Thang kích thước combat (mục 3) và bảng số rương mỗi bậc quái (mục 5.1) là đề xuất của agent, chưa hỏi riêng. Duyệt tại cổng của Đợt 1 và Đợt 3.
- Lập danh sách vật phẩm theo độ hiếm cho từng vùng; chạy mô phỏng kinh tế và cấp độ.
- Vẽ sơ đồ 18 map: vị trí canh giữ, hốc kho Rạn San Hô, cửa đặt Trùm Phụ ở vùng nhiều cửa.
- Đề xuất Trùm Phụ thay thế ở Thác Rêu để chủ dự án chọn.
- Soạn danh sách thử thách lần đầu, món trấn phái, danh hiệu hoặc skin của Sổ bảo khố, nội dung manh mối.
