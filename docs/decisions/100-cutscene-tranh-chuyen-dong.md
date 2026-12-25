# 100 · Cutscene kể chuyện bằng tranh nhiều lớp có chuyển động · 20/12/2026

**Trạng thái:** chủ dự án đã chọn hướng (✅). Các chi tiết đánh dấu 🟡 là đề xuất, chờ duyệt. Decision này chưa đổi code, content hay save.

Nhãn: ✅ đã chốt · 🟡 đề xuất.

## 1. Bối cảnh

- Tài liệu truyện đã định dùng **tranh** cho cutscene ([ADVENTURE_STORY_MAP_PROPOSAL §2.3](../ADVENTURE_STORY_MAP_PROPOSAL.md), [ADVENTURE_STORY_ARCS_MYSTERY](../ADVENTURE_STORY_ARCS_MYSTERY.md)). Kịch bản từng cảnh chưa viết.
- Lore nền nằm ở [Lore_Sobi_World.md](../lore/Lore_Sobi_World.md): Lumina, Sobi Essence, Umbra, The Hollow, Umbraflux, First Guardians, First War, Great Fracture, phong ấn, thời bình, sự trở lại.
- Game chưa có hệ cutscene: chưa có trình phát, chưa có dữ liệu cảnh, save chưa ghi cảnh nào đã xem.
- Chủ dự án đã cân nhắc dùng video AI (Kling) và **chọn tranh**. Lý do: giữ style chắc chắn, không tốn thêm tiền dịch vụ, nhẹ bản cài, dễ sửa khi truyện còn đổi, không thêm giấy phép bên thứ ba.

## 2. Quyết định

### 2.1. Hướng chung ✅
- Kể **toàn bộ câu chuyện** Sobi World và Sobi Adventure bằng **nhiều cutscene ngắn**. Mỗi cutscene gồm vài **tranh**, mỗi tranh tách thành nhiều lớp và **chuyển động bằng code** trong Phaser.
- Tranh vẽ bằng quy trình Gemini hiện có, theo style Sobi Farm. Chủ dự án tạo ảnh. Agent viết kịch bản và prompt, cắt lớp, kiểm, dựng chuyển động và nối vào game.
- Không dùng video AI. Nếu sau này muốn dùng video cho vài cảnh đỉnh điểm thì cần decision riêng.

### 2.2. Nguyên tắc kể 🟡
1. **Không lộ trước.** Theo lore, Umbra không xuất hiện trọn vẹn từ đầu. Cảnh mở đầu chỉ kể ánh sáng, sự sống và thời bình. Lịch sử chiến tranh, Great Fracture và phong ấn nằm ở tuyến "Sự thật lớn", mở dần theo số mảnh.
2. **Không chặn chơi.** Cutscene luôn bỏ qua được. Bỏ qua thì hiện thẻ tóm tắt một hai câu để người chơi không mất mạch truyện. Không cutscene nào là điều kiện để đi tiếp.
3. **Xem lại được.** Cảnh đã xem nằm trong mục "Phim kể chuyện" (chỗ đặt: sổ tay Adventure hoặc Sảnh, chốt khi thiết kế UI).
4. **Ngắn.** Mỗi tranh hiện 4–8 giây, đủ đọc phụ đề. Cutscene thường 10–30 giây. Chỉ mở đầu và hai kết thúc được dài 40–90 giây.

### 2.3. Danh mục cutscene (nháp) 🟡

| Tuyến | Số cảnh | Kích hoạt | Nội dung | Tranh mỗi cảnh |
|---|---|---|---|---|
| A. Mở đầu Sobi World | 1 | lần đầu mở game | tia sáng đầu tiên rơi xuống, Lumina lan ra, sự sống lớn lên, thời bình: làng, trang trại, một chú heo nhỏ | 5–6 |
| B. Các khu | 4 | lần đầu mở Farm, Garden, Aquarium, Cloud | mỗi khu gắn với một dòng Essence. Aquarium có thành phố chìm, Cloud có đảo bay: gợi Great Fracture nhưng không gọi tên | 2 |
| C. Mở đầu Adventure | 1 | lần đầu vào Adventure | Đậu mất tích, rừng đổi màu, mảnh đá đen | 5 |
| D. Vào khu | 9 | lần đầu vào 8 khu và Khoảng Lặng | giới thiệu khu, chủ đề kể của arc | 2 |
| E. Giải thoát | 8 | thắng trùm khu | sinh vật được giải thoát, khu hồi sinh, nhận mảnh | 3 |
| F. Ký ức Guardian | 8 | tìm trong khu bí mật | ngày thường và lúc hy sinh của Guardian | 3 |
| G. Sự thật lớn | 8 | theo số mảnh (1–8) | 1 cổng 9 ô · 2 Umbra rơi, Umbraflux, Guardian thức tỉnh · 3 First War · 4 Great Fracture · 5 phong ấn · 6 cái giá · 7 Umbra còn đó · 8 tiếng gọi | 3–4 |
| H. Twist | 3 | lộ T3, T4, T1 | ánh sáng lấy trộm bóng đêm · tiếng gọi là Umbra · hệ thứ 9 bị xóa | 3 |
| I. Hồi cuối | 8 | cổng trở đi | cổng mở · 3 cận vệ · lộ Đậu là vỏ chứa (T2) · giải cứu · kết thúc trọn vẹn · kết thúc phong ấn tạm | 2–6 |

Tổng khoảng **50 cutscene, 150 tranh, 18 phút**. Danh mục bám theo các tài liệu truyện. Arc, twist hay tên nhân vật (Đậu, cận vệ 🟡) đổi ở đó thì danh mục đổi theo.

### 2.4. Cấu trúc một tranh 🟡
- **Lớp:** 3–5 lớp gồm nền xa, cảnh giữa, nhân vật hoặc sinh vật, tiền cảnh, và lớp sáng (tùy chọn). Lớp trên có alpha.
- **Cỡ:** vẽ ở 1920×1080 cho khung thiết kế 1600×900, chừa chỗ để lia và zoom tới 1,2 lần. Lớp xa có thể rộng hơn nếu tranh lia ngang dài.
- **Định dạng:** WebP chất lượng 90, giống khung trận (decision 099). PNG gốc giữ ở `art_inbox/.codex/cutscene/<id>/`.
- **Không có chữ trong tranh.** Lời dẫn và phụ đề là lớp phủ, chuỗi lấy từ `src/i18n/`.
- **Dung lượng:** khoảng 0,5–0,8 MB mỗi tranh, tổng khoảng 75–120 MB. **Trần 120 MB**, đo lại ở cảnh thử.

### 2.5. Bộ chuyển động bằng code 🟡
Mỗi tranh chọn từ một bộ preset có sẵn, khai báo trong content, không viết riêng cho từng cảnh:

| Nhóm | Preset |
|---|---|
| Máy quay | lia ngang hoặc dọc, zoom chậm vào hoặc ra, trôi thị sai (lớp gần đi nhanh hơn lớp xa), rung nhẹ |
| Hạt | đom đóm, lá bay, bụi sáng, mưa, tuyết, bọt nước, tro, Umbraflux tím loang |
| Ánh sáng | tia nắng, hào quang, chớp sáng khi nhận mảnh, tối dần |
| Màu | chuyển tông (rừng xanh sang tím và ngược lại), phủ màu ký ức (ngả sepia) |
| Nhân vật | puppet rig đã có (decision 050): thở, chớp mắt, nghiêng đầu, cử chỉ ngắn. Sinh vật chưa có rig thì dùng nhịp thở bằng co giãn nhẹ |
| Chuyển tranh | mờ dần, quét ngang, lóe sáng, cắt thẳng |

- Tốc độ máy quay chậm, có ease vào và ra. Không lia quá nhanh gây chóng mặt.
- An toàn cảm quang: không nháy sáng mạnh quá 3 lần mỗi giây, không chớp đỏ toàn màn hình.
- Bật "giảm chuyển động": tắt máy quay, rung và hạt, chỉ giữ tranh, chuyển tranh mờ dần và phụ đề.
- Hiệu ứng đi qua FeedbackDirector như mọi animation, VFX và âm thanh khác.

### 2.6. Quy trình làm một cutscene 🟡
1. **Kịch bản.** Viết danh sách tranh vào `docs/story/cutscenes/<id>.md`. Mỗi tranh ghi bố cục, lớp, chuyển động, phụ đề tiếng Việt, nhạc và thời lượng.
2. **Bảng nhân vật khóa.** Trước khi vẽ, chốt bảng nhận diện cho Đậu, đội người chơi, 8 Guardian, các trùm và cận vệ. Có art game đã duyệt thì dùng lại (ví dụ chân dung Thủ hộ, `bg_first_guardians`). Thiết kế phải gốc (decision 048).
3. **Vẽ tranh tổng** bằng Gemini để chốt bố cục và tông.
4. **Vẽ lớp:** nền sạch (không nhân vật) và các lớp nhân vật, tiền cảnh trên nền phẳng để cắt, theo cách tách asset hiện có. Lớp phải khớp tông và ánh sáng với tranh tổng.
5. **Kiểm** theo §2.7.
6. **Dựng** trong content: lớp, preset chuyển động, phụ đề, nhạc.
7. **Duyệt.** Trước loạt, làm **một cảnh thử** (tuyến C) đi hết đường ống để chốt cỡ tranh, dung lượng, bộ preset và trình phát. Cảnh thử không phải cổng duyệt art. Sau đó làm đủ từng tuyến rồi chủ dự án duyệt một lần.

### 2.7. Bảng kiểm mỗi tranh 🟡
- Nhân vật khớp bảng nhận diện: hình, màu, số chân, tai, đuôi.
- Các lớp khớp tông, ánh sáng và hướng bóng. Khi lia hết biên độ không lộ mép lớp, không lộ chỗ trống sau nhân vật.
- Không có chữ, logo, watermark. Không giống IP bên thứ ba. Rà theo [IP_AUDIT_PROMPT.md](../IP_AUDIT_PROMPT.md) cho từng tuyến trước khi ship.
- Tranh trong cùng cutscene liền mạch về bối cảnh và thời điểm trong ngày.

### 2.8. Phần code (làm sau, có thiết kế riêng) 🟡
- **Content:** `content/story/cutscenes.json` có schema. Mỗi cảnh gồm id, điều kiện kích hoạt, danh sách tranh (id asset từng lớp và độ sâu, preset máy quay, hạt, ánh sáng, chuyển tranh, thời lượng, phụ đề theo mốc thời gian là khóa i18n), nhạc, thẻ tóm tắt.
- **Asset:** tranh là ảnh thường, đi qua id và manifest như mọi asset khác. Không cần loại asset mới. `assets:check` kiểm cỡ lớp và tổng dung lượng so với trần.
- **Save:** thêm danh sách cảnh đã xem, có migration và test với save thật (AGENT_RULES §2).
- **Luồng:** logic phát GameEvent khi điều kiện đạt. FeedbackDirector mở scene cutscene (Phaser, phủ lên area). `src/core/` không đổi.
- **Trình phát:** bỏ qua, chạm hoặc nhấn để sang tranh, tạm dừng khi cửa sổ mất focus, phụ đề. Thiếu asset thì ghi log và hiện thẻ tóm tắt, không nuốt lỗi, không treo game.
- **Admin** (chỉ bản dev): liệt kê, phát bất kỳ cảnh nào, chỉnh thông số máy quay và thời lượng, xóa trạng thái đã xem.

## 3. Lý do
- Tranh đi đúng quy trình Gemini và style Farm đang dùng, nên giữ được nhận diện nhân vật giữa khoảng 150 tranh. Video AI dễ làm trôi thiết kế, nhất là với sinh vật không phải người.
- Không tốn thêm tiền dịch vụ. Ước tính video Kling cho cùng danh mục là khoảng 400–1.000 USD.
- Bản cài nhẹ hơn: khoảng 75–120 MB, so với 165–275 MB nếu là video.
- Truyện còn nhiều chỗ 🟡. Đổi kịch bản thì vẽ lại một tranh hoặc chỉnh content, không phải tạo lại chuỗi shot.
- Chuyển động bằng code (thị sai, hạt, ánh sáng, rig) cho phần lớn cảm giác "phim", dùng lại kỹ thuật map 2D nhiều lớp và rig đã có.
- Tách chữ và nhạc khỏi tranh để dịch được, sửa lời được, giữ đúng luật string table và FeedbackDirector.

## 4. Hệ quả và rủi ro
- **Phạm vi:** khoảng 150 tranh, mỗi tranh 3–5 lớp. Phần tốn công nhất là vẽ lớp khớp tông với tranh tổng.
- **Bộ preset** phải xong trước khi dựng loạt, để mọi cảnh dùng chung, không viết code riêng từng cảnh.
- **Dung lượng** bản cài tăng khoảng 75–120 MB.
- [ADVENTURE_STORY_MAP_PROPOSAL §2.3](../ADVENTURE_STORY_MAP_PROPOSAL.md) trỏ về decision này. Nhu cầu art ghi ở [ASSET_TODO.md](../ASSET_TODO.md).
- Thuộc GĐ14 (art). Phần code (§2.8) là tích hợp art, cần thiết kế riêng trước khi làm.

## 5. Cần chủ dự án duyệt
- [ ] Danh mục và số cảnh (§2.3), nhất là tuyến B (các khu) và việc không lộ Umbra ở mở đầu.
- [ ] Cỡ tranh 1920×1080, WebP 90, trần 120 MB (§2.4).
- [ ] Bộ preset chuyển động (§2.5).
- [ ] Không chữ trong tranh, chưa lồng tiếng (§2.4).
- [ ] Chỗ đặt mục "Phim kể chuyện" (§2.2).
