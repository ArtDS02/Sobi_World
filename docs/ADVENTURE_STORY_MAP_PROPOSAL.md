# Sobi Adventure: mảnh nguyên tố, khu vực và map 2D nhiều lớp

**Ngày:** 2026-11-26 · **Trạng thái:** Q1–Q6 đã chốt (2026-11-26), các phần 🟡 còn lại chờ chủ dự án duyệt. Chưa phải decision, chưa đổi code, content
hay save.

Tiếp theo (2026-12-09): các arc theo đại bản đồ, nhịp kể trong khu, plot twist, cơ chế suy luận, chơi chữ, easter egg:
`docs/ADVENTURE_STORY_ARCS_MYSTERY.md` (đề xuất).

Cách đọc nhãn:
- ✅ **Đã chốt:** chủ dự án đã nêu hoặc đã đồng ý.
- 🟡 **Đề xuất:** tư vấn đã bàn nhưng chưa được đồng ý rõ.
- Q1–Q6: các câu đã quyết, gom ở mục 10.

---

## 1. Tóm tắt

Người chơi đi qua 8 khu vực nguyên tố, thanh tẩy trùm từng khu để lấy mảnh nguyên tố. Mảnh làm animal cùng hệ mạnh
hơn và mở skill. Cuối game, người chơi ghép mảnh vào cánh cổng, vào không gian biến dị, vượt các cận vệ rồi đối đầu
trùm cuối. Map được làm bằng 2D nhiều lớp, ghép từ các asset rời.

## 2. Cốt truyện

### 2.1. Nền hiện có (`docs/lore/Lore_Sobi_World.md`)
Lumina giúp sự sống lớn lên. Umbra rơi xuống, tạo ra The Hollow và Umbraflux. First Guardians đứng lên chống lại,
thế giới bị Great Fracture chia cắt, các Guardian hy sinh để phong ấn Umbra. Nhiều đời sau phong ấn yếu đi, một sinh
vật ở vùng xa biến mất, dị biến trở lại. Umbra chưa từng bị đánh bại.

Theo các tài liệu đã xem, game chưa có hồi kết chơi được.

### 2.2. Phần bổ sung
| Nội dung | Trạng thái |
|---|---|
| Muốn đánh bại hoặc phong ấn trùm cuối phải thu thập mảnh nguyên tố | ✅ |
| Đi tới cuối khu và thắng trùm khu mới lấy được mảnh | ✅ |
| Cổng cuối: ghép mảnh vào mới vào được không gian biến dị | ✅ |
| Trong đó gặp các cận vệ mạnh rồi mới tới trùm cuối | ✅ |
| Mảnh là sức mạnh một Guardian để lại và là một khóa của phong ấn; thắng trùm khu là thanh tẩy | 🟡 |
| Phong ấn Umbra, không tiêu diệt: tách vỏ chứa ra rồi dùng mảnh phong ấn Umbra | ✅ theo Q1 |
| Vỏ chứa của Umbra là người bạn nhỏ mất tích ở đầu truyện; trận cuối thành cuộc giải cứu | ✅ Q1 |

### 2.3. Cách kể và cutscene
> **20/12/2026:** cutscene là tranh nhiều lớp có chuyển động bằng code, kể toàn bộ truyện Sobi World và Adventure. Xem
> [decision 100](decisions/100-cutscene-tranh-chuyen-dong.md).

✅ Có tranh cho: cốt truyện, cutscene khi vào khu mới, khi thắng trùm và giải thoát sinh vật, và các phần truyện ẩn
trong map mở dần khi lấy mảnh nguyên tố.

🟡 Cách tổ chức: vì người chơi được chọn thứ tự một số khu, truyện ẩn chia làm hai tuyến.

| Tuyến | Kích hoạt | Nội dung |
|---|---|---|
| Mở đầu | mở Adventure lần đầu | Đậu mất tích, rừng đổi màu, mảnh đá đen |
| Vào khu | lần đầu vào khu | giới thiệu khu |
| Giải thoát | thắng trùm khu | giải thoát sinh vật, khu hồi sinh |
| **Ký ức Guardian** | có mảnh của khu, tìm trong chính khu đó | ngày thường và lúc hy sinh; không phụ thuộc thứ tự |
| **Sự thật lớn** | theo **số mảnh** đã có (1 đến 8) | cổng, thức tỉnh, First War, Great Fracture (mảnh 4), phong ấn, cái giá, Umbra còn đó, tiếng gọi |
| Bí mật | Khoảng Lặng | mảnh Hư Không |
| Hồi cuối | cổng trở đi | cận vệ, vỏ chứa, giải cứu Đậu, hai kết thúc |

Tên "Đậu", thiết kế 4 trùm mới và 3 cận vệ (Giáp Rỗng, Đàn Một Giọng, Gương Méo) là 🟡 bản nháp, được duyệt qua
gói thiết kế `00`. Kịch bản từng tranh: `art_inbox/.codex/story/kich-ban/` (thư mục không được git theo dõi).
Ý nghĩa ký ức và điều kiện kích hoạt chưa có trong game; cần đưa vào decision gameplay.

## 3. Mảnh nguyên tố

### 3.1. Luật chính
| Nội dung | Trạng thái |
|---|---|
| Mỗi mảnh tăng sức tấn công cho animal đúng hệ | ✅ |
| Mỗi mảnh mở skill đặc biệt cho hệ đó | ✅ |
| 9 mảnh theo 9 hệ có sẵn: 8 mảnh ở 8 khu chính, mảnh Hư Không giấu qua khu phụ | ✅ Q2 |
| Mức tăng khởi điểm 8–10% công vật lý và phép | 🟡 cần mô phỏng |
| Mỗi hệ một skill Cộng Hưởng chung (9 skill) | ✅ Q3 |
| Skill Cộng Hưởng có ô riêng, mỗi trận một lần hoặc phải tích năng lượng | 🟡 |
| Mỗi mảnh thêm một lợi ích nhỏ cho cả đội, để mảnh nào cũng đáng lấy | ✅ Q4 |
| Không bắt buộc có mảnh khắc chế mới thắng được trùm khác | 🟡 |

### 3.2. Bảng skill và lợi ích 🟡
Việc mỗi mảnh có skill và lợi ích cả đội đã chốt; tên, hiệu ứng và lợi ích cụ thể là bản nháp. Cần kiểm tra hệ skill và giao diện hiện tại có chứa được không, rồi mô phỏng và chơi thử.

| Mảnh | Skill Cộng Hưởng | Lợi ích cả đội |
|---|---|---|
| Thiên nhiên | Rừng Trỗi Dậy: gai trói địch, hồi máu dần cho đội | hồi thêm ít máu sau trận |
| Lửa | Lò Rèn Cổ: đánh mạnh cả hàng địch, gây bỏng | tăng nhẹ sát thương chí mạng |
| Nước | Khúc Ca Triều: hồi máu, xóa trạng thái xấu | tăng nhẹ năng lượng đầu trận |
| Kim loại | Tường Đồng: hút đòn, phản một phần sát thương | tăng nhẹ phòng thủ |
| Đất | Mai Núi: khiên cho cả đội | khiên nhỏ đầu trận |
| Sấm | Hiệu Lệnh Sấm: cả đội tăng tốc, đánh lan | tăng nhẹ tốc độ |
| Bóng tối | Lưới Đêm: làm địch chậm hoặc ngủ | giảm thời gian bị trạng thái xấu |
| Ánh sáng | Tia Đầu Tiên: phá lớp tha hóa và hiệu ứng có lợi của địch | giảm sát thương từ địch tha hóa |
| Hư Không | Khoảng Lặng: xóa hiệu ứng trên cả hai phe | mở kết thúc trọn vẹn |

Trùm cần có sức kháng riêng với ngủ và làm chậm.

## 4. Khu vực

### 4.1. Đã chốt ✅
- Có khu chính theo nguyên tố và khu phụ là môi trường liên quan tới khu chính.
- Thêm 4 khu mới: Đảo Mai Rùa, Đỉnh Giông Trôi, Thung Lũng Không Ngủ, Thành Đèn Tắt.
- **8 khu, mỗi khu 3 map chính và 2 map phụ.**

### 4.2. Khu chính
Tên 4 khu mới đã chốt. Tên trùm mới, Guardian gắn với mảnh và thứ tự đi là 🟡.

| Thứ tự | Khu | Mảnh | Trùm khu | Guardian |
|---|---|---|---|---|
| 1 | Rừng Thì Thầm (có sẵn) | Thiên nhiên | Cổ Thụ Giận Dữ | Mộc Mẫu |
| 2 | Núi Đá Vọng (có sẵn) | Lửa | Rồng Dung Nham | Hỏa Giải |
| 2 | Bờ Biển Muối (có sẵn) | Nước | Bạch Tuộc Vực Thẳm | Cá Ông Nam Hải |
| 3 | Tàn Tích Cổ (có sẵn) | Kim loại | Hộ Pháp Cổ Đại | Thiết Giáp |
| 4 | Đảo Mai Rùa (mới) | Đất | Cự Thạch Mọc Rễ | Quy Sơn |
| 4 | Đỉnh Giông Trôi (mới) | Sấm | Chim Bão Mù | Lôi Dương |
| 5 | Thung Lũng Không Ngủ (mới) | Bóng tối | Bướm Đêm Mất Ngủ | Dạ Mặc |
| 5 | Thành Đèn Tắt (mới) | Ánh sáng | Kẻ Nuốt Đèn | Quang Trư |

Khu cùng số thứ tự được đi theo thứ tự tùy chọn (cần cân bằng cấp quái cho cả hai chiều). Game hiện mở Biển và
Tàn Tích đều sau trùm Núi, nên đưa Biển lên cùng bậc với Núi là **đổi điều kiện mở khu**.

Câu chuyện khu mới 🟡:
- **Đảo Mai Rùa:** cả đảo là lưng Quy Sơn, đá tha hóa bám rễ làm đảo nứt dần.
- **Đỉnh Giông Trôi:** các mảnh núi bay lên sau Great Fracture, bão không dứt.
- **Thung Lũng Không Ngủ:** lưới đêm đứt, sinh vật không ngủ được nên cáu bẳn. Bóng tối là sự nghỉ ngơi, không phải cái ác.
- **Thành Đèn Tắt:** thành phố mất đèn, sinh vật lạc đường, người chơi thắp dần để mở đường.

### 4.3. Khu phụ 🟡
Mỗi khu có một **khu bí mật** (câu đố, lời kể, manh mối Hư Không) và một **khu thử thách** (quái mạnh hơn, thưởng
nâng cấp skill của mảnh). Đường chính không bắt dọn hết khu phụ.

| Khu | Khu bí mật | Khu thử thách |
|---|---|---|
| Rừng | Thung Nấm (có sẵn): theo dấu nấm phát sáng | Thác Rêu (có sẵn): hang sau thác |
| Núi | Đường Hầm Cổ (có sẵn): lò rèn bỏ hoang | Đèo Gió (có sẵn): đấu trong gió mạnh |
| Biển | Thành Chìm (mới): vào khi triều rút | Hang Xoáy Nước (mới): dòng chảy đổi vị trí chiến đấu |
| Tàn Tích | Hầm Mộ Rune (có sẵn): đọc bia đúng thứ tự | Xưởng Tượng (mới): đấu liên tiếp với lính đá |
| Đảo Mai Rùa | Hốc Hóa Thạch: dấu tích cuộc chiến đầu tiên | Vực Sạt Lở: đường sập dần |
| Đỉnh Giông | Tổ Mây: đàn heo mây nhớ tiếng sấm gọi đàn | Cột Thu Lôi: né sét theo nhịp |
| Thung Lũng | Làng Mộng: ký ức của sinh vật đang ngủ | Rừng Bóng: đấu trong tầm nhìn hẹp |
| Thành Đèn | Thư Viện Chìm: tranh khắc kể sự thật về phong ấn | Tháp Hải Đăng: leo nhiều tầng, giữ đèn sáng |

- **Khoảng Lặng** (mảnh Hư Không): mỗi khu bí mật cho một manh mối, đủ khoảng 5 trên 8 thì mở. Không có trùm,
  là một thử thách.
- Cơ chế riêng (đổi vị trí, đường sập, né sét, tầm nhìn hẹp) là việc làm mới. Đợt đầu có thể chỉ tăng độ khó quái.
- Băng tuyết có thể làm biến thể phụ cho hệ Nước, sa mạc cho hệ Đất, nếu muốn thêm về sau.

### 4.4. Số lượng map (đã sửa so với lúc bàn)
Game hiện có 18 map. **Đầm Sương** là map Rừng thứ sáu, đang là lối từ Rừng sang Biển. ✅ Q5: giữ nó làm đường nối,
nằm ngoài công thức 3 + 2:

| Loại | Số map |
|---|---|
| 8 khu × (3 chính + 2 phụ) | 40 |
| Đầm Sương (đường nối) | 1 |
| **Tổng** | **41** |
| Đang có | 18 |
| **Phải làm mới** | **23** |

Số này chưa gồm Khoảng Lặng và The Hollow. Con số "làm thêm 22 map" nói lúc bàn là thiếu vì chưa tính Đầm Sương
riêng.

Cần rà thêm: map Thác Rêu đang dùng lại trùm Cổ Thụ, trong khi nó được xếp làm khu thử thách.

## 5. Hồi cuối

| Nội dung | Trạng thái |
|---|---|
| Cổng, không gian biến dị, cận vệ, trùm cuối | ✅ |
| Cho thấy cổng 9 ô ngay sau trùm đầu tiên | 🟡 |
| Đủ 8 mảnh mở cổng; có mảnh Hư Không thì phong ấn vĩnh viễn (kết thúc trọn vẹn), thiếu thì phong ấn tạm, được đánh lại sau | ✅ Q2 |
| 3 cận vệ, mỗi tên một lối đánh, trộn 2–3 hệ | 🟡 |
| Dùng 2–3 đội hình, có điểm lưu sau mỗi cận vệ, thua không mất mảnh | 🟡 |
| Trùm cuối pha 1: đổi hệ liên tục | 🟡 |
| Pha 2: chiếm quyền một đồng đội trong thời gian ngắn, có báo trước và cách giải | 🟡 |
| Pha 3: lần lượt kích hoạt mảnh để khóa phong ấn | 🟡 |
| Sau phá đảo: đấu lại ở mức khó cao, giữ nguyên tiến độ | 🟡 |
| 100% sổ tra cứu và nâng hết công trình không chặn đường tới trùm cuối | 🟡 |

✅ Q6: mảnh nguyên tố là đường chính tới cái kết; Sobi Essence và Đài Phong Ấn chỉ dùng cho phần thưởng phụ.
`docs/lore/LORE_TO_GAMEPLAY.md` §6 còn mô tả cái kết bằng Đài Phong Ấn, phải cập nhật khi viết decision.

## 6. Map: 2D nhiều lớp ✅

> Khi làm map, đọc `docs/maps/MAP_2D_LESSONS.md` trước. Từ 2026-11-28: **mặt đất là một tranh liền**, không ghép từ
> ô ảnh đất; quy tắc ở file đó thắng §6.6–6.7 khi khác nhau.

Chủ dự án đề xuất cách ghép nhiều lớp và đồng ý với các chỉnh sửa dưới đây.

### 6.1. Các lớp
| Index | Lớp | Gồm | So với nhân vật |
|---|---|---|---|
| 0 | Nền | đất, nước, cỏ và sỏi nhỏ, sông / vách chia địa hình, gồm cả môi trường dưới lớp phủ khu ẩn | luôn dưới |
| 1 | Sát đất | nước chuyển động, hoa thấp, sỏi, lá sen, mặt cầu, bóng chân | luôn dưới |
| 2 | Vật đứng | cây, đá, nhà, rào, quái, rương, đội | **sắp theo vị trí chân** |
| 3 | Trên đầu | tán lá vươn cao, dây leo rủ, mái vòm | luôn trên, mờ khi che đội |
| 4 | Lớp phủ khu ẩn | tán rừng, mái hang, màn sương | luôn trên, biến mất khi đội vào |
| 5 | Không khí và ánh sáng | nắng, đêm, mưa, sương, hạt bay | phủ nhẹ |

Giao diện nằm riêng trên cùng. Index chia theo cách vẽ. Trước / sau giữa cây, quái và đội do **vị trí chân** trong
index 2 quyết định: chân thấp hơn trên màn hình thì vẽ đè. Đi sau vật thì bị che, đi trước thì che vật.

### 6.2. Va chạm
- Lớp va chạm không nhìn thấy, gồm cả địa hình và vật đứng.
- Mỗi asset khai số ô phần chân chiếm, công cụ tự chặn khi đặt. Cây chỉ chặn gốc.
- Chỗ trông bị chặn phải bị chặn thật, và ngược lại.

### 6.3. Vật lớn tách mảnh
| Vật | Cách tách |
|---|---|
| Cổng vòm | hai cột ở index 2, vòm ở index 3 |
| Rào, vách dài | nhiều đoạn ngắn, mỗi đoạn một điểm chân |
| Cầu | mặt cầu ở index 1, lan can trước / sau ở index 2 |
| Cây rất lớn | gốc, thân ở index 2; tán vươn xa ở index 3 nếu đội không thể đứng trước nó |

### 6.4. Che khuất
- Vật đang che đội mờ một phần; nhân vật bị che còn viền bóng.
- Hạn chế vật cao ngay trước lối hẹp.
- Quái bị che vẫn có dấu hiệu, không để vào trận bất ngờ.

### 6.5. Khu ẩn
- Mỗi khu ẩn một lớp phủ riêng, che kín cả đỉnh vật cao bên trong (hoặc vật chỉ hiện khi khu mở).
- Cây, quái, rương, ánh sáng, tiếng động, hạt bay và bản đồ nhỏ không được làm lộ bí mật ngoài ý muốn.
- Tính theo chân đội trưởng, có vùng đệm ở mép, mờ dần khoảng 0,4–0,6 giây. Đi ra thì phủ hiện lại.
- Lối vào có gợi ý nhỏ (lá lay, tia sáng lọt ra).

### 6.6. Làm đẹp
- Mặt nạ bo mềm cho ranh giới địa hình, viền bọt ở bờ nước, đá và cỏ che đường nối. Sông, vách uốn tự nhiên.
- Nước, dung nham, tha hóa có chuyển động; cây lay theo gió; bóng chân; ánh sáng theo giờ và thời tiết.
- Mỗi khu một bộ asset dùng chung cho 5 map, mỗi map thêm 1–2 công trình mốc riêng.
- 🟡 Nền xa trôi chậm hơn ở mép vực và khoảng trời (nằm dưới index 0).

### 6.7. Công cụ và hiệu năng
- Xem lại và mở rộng công cụ dựng map trong Admin: kéo thả asset, xem va chạm, bật tắt lớp phủ, đi thử, báo lỗi
  lối bị bít hoặc rương không tới được.
- Gộp nền đứng yên thành mảng lớn, chỉ vẽ động phần cần chuyển động. Phải đo trên map thử.

## 7. Cơ chế trong map 🟡

Nên làm trước, dùng chung cho mọi khu:
1. Đường tắt: hạ cầu, mở cổng để lần sau đi nhanh.
2. Dùng skill ngoài trận: Lửa đốt bụi gai, Nước làm đầy hồ, Đất tạo bậc. Mảnh mới mở lối ở khu cũ.
3. Thanh tẩy thấy được: hạ trùm xong map đổi màu, cây nở lại, sinh vật quay về.
4. Rà hành vi quái hiện có (đứng canh, đi tuần, ngủ, đuổi theo) trước khi thêm.

Sau đó mỗi khu chỉ một cơ chế chính: map đầu giới thiệu, map sau khó hơn, khu phụ biến tấu.

## 8. Quy tắc vẽ asset

- Cùng một góc nhìn, một tỷ lệ, một hướng sáng. ✅
- Nền trong suốt, không vẽ liền đế đất hay bóng đổ; bóng do game tạo. ✅
- Tách thân và tán nếu tán cần đung đưa hoặc nằm khác lớp. ✅
- Mỗi asset có hồ sơ: điểm chân, số ô chiếm, nhóm chiều cao, kiểu bóng, có lay không. ✅
- Biến thể bị tha hóa / đã thanh tẩy, và 2–3 dáng cho cây, đá hay dùng. ✅
- Không nhờ AI vẽ cả map rồi cắt lớp: vẽ một tranh tổng thể làm chuẩn, sau đó vẽ riêng từng thành phần. ✅
- Duyệt asset khi đã đặt vào cảnh. ✅
- Mọi thiết kế phải gốc, không dính bản quyền bên thứ ba (decision 048). ✅ (luật dự án)

**Chưa có số cụ thể** cho góc nhìn, tỷ lệ pixel mỗi ô, hướng sáng, kích thước từng nhóm asset. Bài thử ở mục 9 phải
chốt các số này **trước khi** cho AI vẽ hàng loạt.

## 9. Thứ tự triển khai

### 9.1. Map
1. Viết bảng quy cách asset cho bài thử (số cụ thể của mục 8).
2. Làm thử **một góc Rừng Sâu rộng khoảng một màn hình**, có: bờ sông và cầu; cụm cây đi được trước và sau; một cổng
   vòm; một quái đứng sau vật che; một khu ẩn có rương. Có chuyển động và nhân vật đi được.
3. Chủ dự án so với bản 2.5D và tranh chuẩn. Đánh giá của chủ dự án là quyết định, không dựa vào điểm tự động.
4. Đạt thì làm trọn Rừng Sâu, đo hiệu năng, độ lặp và công sức dựng.
5. Sau đó mới vẽ bộ asset cho các khu khác.

Trong lúc thử, giữ nguyên bản 2.5D. Quyết định chuyển hẳn sang 2D phải ghi thành decision thay phần liên quan của
decision 064 / 065.

### 9.2. Gameplay (sau khi duyệt tài liệu này)
1. Viết decision mới (gameplay đang đóng băng, decision 021) và thiết kế số.
2. Mảnh, buff, skill cho 4 khu có sẵn, kèm nâng cấp save: người đã hạ trùm cũ được nhận mảnh tương ứng, id cũ giữ nguyên.
3. Thêm từng khu mới.
4. Cuối cùng cổng và The Hollow. Cổng chỉ mở khi nội dung đã đủ.

Quy mô còn gồm quái mới, trùm mới, hiệu ứng 9 skill theo `docs/SKILL_ANIMATION_STANDARD.md` và tranh truyện. Chưa ước
lượng công sức.

### 9.3. Tạo ảnh

Prompt chung `art_inbox/.codex/story/PROMPT.md`, mỗi gói một cuộc trò chuyện. Tổng **98 ảnh, 15 gói**.

| Gói | Nội dung | Ảnh | Cần trước |
|---|---|---|---|
| 00 | thiết kế nhân vật, vật thể mới | 12 | không |
| 01 | khởi nguồn và mở đầu | 10 | D01, D12 (P01–P04 không cần) |
| 02–09 | 8 khu: vào khu, giải thoát, hồi sinh, 2 ký ức | 40 | D11; khu mới cần D03–D06 |
| 10 | sự thật theo số mảnh | 8 | D01, D02, D10–D12 |
| 11 | Khoảng Lặng | 3 | D11 |
| 12 | hồi cuối | 13 | D01, D02, D07–D11 |
| 13 | chân dung Guardians | 9 | không |
| 14 | quảng bá | 3 | không |

- Làm ngay được: gói 00, 13, 14 và P01–P04.
- Duyệt lời dẫn trong kịch bản trước khi vẽ gói đó.
- Hình 4 trùm có sẵn lấy từ game; nếu vẽ lại Adventure đổi thiết kế thì tranh có trùm có thể phải làm lại.
- Bộ asset map vẫn chờ quy cách của bài thử (mục 9.1).

## 10. Quyết định Q1–Q6 ✅

Chủ dự án nhận cả 6 đề xuất ngày 2026-11-26.

| Mã | Quyết định |
|---|---|
| Q1 | Trùm cuối là vỏ chứa của Umbra: chính người bạn nhỏ mất tích ở đầu truyện. |
| Q2 | 8 mảnh là vào được cổng. Mảnh Hư Không mở kết thúc trọn vẹn. |
| Q3 | Mỗi hệ một skill Cộng Hưởng chung. |
| Q4 | Mỗi mảnh có thêm một lợi ích cho cả đội. |
| Q5 | Đầm Sương giữ làm đường nối. Tổng 41 map. |
| Q6 | Sobi Essence và Đài Phong Ấn chỉ dùng cho phần thưởng phụ. |

## 11. Duyệt

- [ ] Cốt truyện và cách kể (mục 2)
- [ ] Luật mảnh, skill, lợi ích (mục 3)
- [ ] Tên trùm mới, thứ tự khu, khu phụ (mục 4)
- [ ] Hồi cuối (mục 5)
- [ ] Map 2D nhiều lớp (mục 6) và quy tắc vẽ (mục 8)
- [ ] Cơ chế trong map (mục 7)
- [ ] Thứ tự triển khai (mục 9)
- [x] Q1–Q6 (2026-11-26)
