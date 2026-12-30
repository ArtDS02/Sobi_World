# PROGRESS — Sobi World

## Trạng thái hiện tại
**Sobi World 1.1.1** Bản cập nhật Adventure gom HP, MP và Nộ vào HUD ngang, giữ sáu lệnh ở vị trí cố định. Hai đội nhún nhẹ khi chờ, máu trừ sau khi chiêu chạm, bóng bám chân và mũi tên chỉ lượt vàng mờ. Bản này cũng có font mới từ nhánh chính.

**Adventure · Rêu Con** Đòn đánh thường dùng tám khung, dài 620 ms và chạm ở 330 ms bằng hình gốc. Bốn tư thế chuyển tiếp đã được cắt và đưa vào manifest.

**Adventure · 19/12/2026** Đã chuyển 3.848 khung của 81 bộ sang WebP 90, lưu PNG gốc trong art_inbox. Giữ 33 địch đang dùng và 48 bộ dự phòng. Ba ca map hết lượt, cả ba trượt lưới B3b. Giữ nguyên map trong game. Xem [quyết định 099](decisions/099-adventure-webp-va-luoi.md).

**Đợt đồng bộ nét Garden (decision 066, nhánh `ui-popup-standard`)** đã kiểm Garden và Cloud trong sandbox, Aquarium qua năm cấp bể và Sảnh qua năm cổng. Farm đã đồng bộ công trình, đạo cụ và 87 giống heo chơi được. Adventure đã kiểm Cá Betta, đạo cụ và khách lữ hành, bước đi của So/Bi, cùng quái Rừng, Núi, Tàn Tích, bốn thủ lĩnh, tám quái Bờ Biển Muối, 19 heo có rig chiến đấu, Cá Nóc và chín chân dung Thủ hộ. Đã đồng bộ biển, bảng Trại, khung tranh Thủ hộ và thay 21 hình giữ chỗ của vật phẩm Adventure. Đã đồng bộ ba lõi trùm và Cuộn Kỹ Năng trong Kho. Đã đồng bộ nền sân trận Núi, Tàn Tích và Bờ Biển Muối. Đã đồng bộ cổng dịch chuyển, bia cổ và điểm hái đào trong bản đồ 2D. Các mẫu ở decision 067–087 do Codex tạm chọn, chờ chủ dự án duyệt. Mục cảnh Garden/Cloud theo bậc đang tắt. Tiến độ từng đợt và ảnh đối chiếu ở `art_inbox/.codex/redo/TIEN-DO.md`.

**Giai đoạn:** GĐ14 đang làm — art, animation, VFX, âm thanh. Chuỗi nhánh: `phase-14-art` (tách từ `main`) → `phase-14-unity-studio` → `overnight-hardening` (đang làm, decision 052). **Toàn bộ GĐ14 chưa merge `main`** (`main` dừng ở GĐ13, 2026-10-11; `overnight-hardening` hơn `main` 205 commit, 2026-11-09). GĐ13 đã merge `main` (gameplay freeze, decision 021); phiên bản 0.13.0.
**Chiến lược (decision 017, 022):** gameplay trước, art sau; phong cách chuẩn Sobi Farm, chủ dự án tạo ảnh Gemini theo batch (`asset/batches/`), agent cắt và nối vào game. GĐ15 phát hành.
**Tiến độ GĐ14:** Manifest đã hết hình giữ chỗ, `assets:release` đạt. Xong (chờ duyệt): **Cloud** (cloud-01..04, 10 tầng mây: decision 023), **Sảnh** (world-01-scene, bỏ nhân vật ở Sảnh: decision 024, 025), **Garden** (garden-01..03 + cảnh theo ảnh mẫu: decision 027; 4 khu trồng, drone bón phân: decision 028). **Aquarium** (12 cá, icon, vật phẩm; cảnh 5 nơi theo cấp bể, HUD theo ảnh mẫu: decision 030). **Adventure** (giao diện theo ảnh mẫu, 212 asset batch adventure-03..10, 2026-10-23, chờ duyệt; còn tạo lại sheet K5, CP2; animation trận bằng code + pipeline / prompt AI: decision 040, 2026-10-24, chờ duyệt). **Farm** đã thay năm ảnh giữ chỗ giống lai, chờ duyệt (decision 077). Ngoài manifest: NPC, icon thời tiết / công nghệ / tính trạng, lễ hội, VFX, nhạc nền từng Area + Sảnh, SFX, icon app. Còn e2e và build ở cuối giai đoạn.
**Chờ chủ dự án:** duyệt HUD dùng chung (cả Farm) + cửa hàng mới (decision 031); duyệt Cloud, Sảnh, Garden, cảnh Aquarium (decision 030); duyệt giá / cấp khu Garden 2–4 và vòi tưới cấp 4–5 (decision 028) và giá cửa hàng (decision 029);  duyệt số cấp bể 5; chốt `asset/FIRST_GUARDIANS_ART_PLAN.md` (đề xuất 9 nguyên tố: ngoài Spec V2, cần decision riêng).
**Save format:** v11 (Cloud save v2 từ decision 023; Adventure slice v9: `metFoes` cho sổ tay khám phá, 2026-11-26).
**Sobi Studio (decision 051) — ĐÃ BỎ (decision 058, 2026-11-11):** Unity không còn trong quy trình; animation / VFX mới làm bằng code Phaser qua FeedbackDirector, bắt đầu bằng rà từng skill đối chiếu mô tả. Art Gemini đã duyệt và 22 / 23 sheet VFX trận có chuyển động (8 khung @24 fps, `docs/studio/vfx/`) giữ nguyên trong game. `studio/` đã gỡ (2026-11-16, còn ở nhánh `phase-14-unity-studio`).
**Animation trận — VFX 3D (decision 059, 060):** cả **134 skill** (112 cũ + 22 mới) có hiệu ứng 3D riêng, dựng theo `docs/SKILL_ANIMATION_STANDARD.md`; **chủ dự án duyệt cả 134 (2026-11-15)** ở mức điểm trong `docs/animation/vfx3d/SCORES.md`. Kịch bản trận ở `content/adventure/battle_fx.json` (26 hành động chung, 25 trạng thái, 6 phản ứng nguyên tố giữ như cũ). Chưa đo FPS trong Electron (Chrome headless RTX 3050: 60 fps).
**Animation sinh vật (decision 050):** puppet rig (`docs/animation/rig/`), 44 rig: 21 chiến binh + 22 quái chạy **pose to pose** trên 6 key pose đã duyệt (bổ sung (5), 2026-11-06; bản skin một ảnh (3)/(4) đã bị bác), 25 clip / con gồm 10 cử chỉ skill + tuyệt kỹ; Bạch Tuộc giữ skin một ảnh (chưa có key pose). Tranh vẽ thêm: lấy đà (`windup`) cho Hộ Pháp Cổ Đại, Heo Thiên Long; khung bay / bơi cho Ưng Vách Đá, Cá Betta (cả Aquarium). Sheet bơi Aquarium (`rig-05`) đánh giá không khả thi cho cá (lệch nhận diện giữa các khung), chờ chủ dự án chọn hướng; Chim Sẻ Sấm (S1) dùng được, chưa cắt. Farm / Garden / Cloud / Sảnh chưa dùng rig (roadmap R5). Chờ chủ dự án chấm ACCEPTANCE A10–A13, B8.
**Map Adventure Diorama 2.5D (decision 064, nhánh `map-diorama-forest`, chưa merge):** 6 map vùng Rừng chạy diorama trong game (điểm 8,0–9,0), mặc định Diorama, đổi về 2D cổ điển trong Cài đặt; vùng khác vẫn 2D. Chờ chủ dự án chơi thử.
**Bước tiếp theo:** bản đồ v2 (decision 045): code và art đã vào game (2026-11-01: batch 15, bộ ghép vẽ lại đủ 36 sheet + CE + I1, 151 asset kit đang dùng). Còn: kit chưa có chỗ dùng (đạo cụ nhỏ, cầu, lớp che dạng dải: cần bố cục đặt đạo cụ), mép chuyển tiếp mềm bằng code, key pose quái biển / rương giả (`docs/ASSET_TODO.md`). Chủ dự án chơi thử trận mới (Phaser, decision 042), xem ảnh key pose theo `docs/animation/COMBAT_ART_GUIDE.md` và hai sheet K5, CP2.

## Nhật ký

### 2026-12-30 — Admin: trang Cân bằng & tiến trình (nhánh `update-1-1`, chưa commit)
- ✅ Trang `#/tuning` gom 2.371 số từ 34 file content thành năm tab: Tiến trình, Giá, Phần thưởng, Tỉ lệ rơi, Công thức. Hệ quả (lời mỗi giờ, tỉ lệ thật, lộ trình mở khóa) đổi ngay theo nháp.
- ✅ Cùng luồng với Bản đồ: lưu nháp, xem trong game theo cấp và số xu chọn trước, áp dụng nhiều file cùng lúc, lịch sử. Thêm Mô phỏng 30 ngày bằng bot của `sim:full`.
- 🧪 Nghiệm thu Chrome ngầm trên bản sao: `art_inbox/.codex/admin-redesign/check-tuning.mjs`. Số trong `content/` chưa đổi.
- ✅ Chủ dự án đã duyệt trang (2026-12-31). Khi áp dụng số mới thì cập nhật `docs/GAME_BALANCE.md`.

### 2026-12-30 — Admin: tab Adventure trên map 2D nhiều lớp (nhánh `update-1-1`, chưa commit)
- ✅ 41 map mở ngay trong tab Bản đồ bằng đúng tranh của game. Dời rương, tài nguyên, suối, lữ khách, bia, câu đố, đền, quái tự do theo ô; cùng luồng nháp, xem trong game, áp dụng, lịch sử.
- ✅ Game vẽ vật theo `maps.json` thay vì chỗ ghi sẵn trong gói tranh (`placeObjects.ts`). Dời vật thì `walk.json` được cắt lại quanh vật, không để lại tường vô hình.
- 🧪 Nghiệm thu Chrome ngầm trên bản sao: `art_inbox/.codex/admin-redesign/check-adventure.mjs` (rương, suối, quái, bia ở bốn map).
- ⚠️ `walkGrid.py`, `walkAudit.py` chưa chạy lại được trên máy này (thiếu numpy). Lưới cắt lại viết bằng TypeScript theo `walkPack.py`.
- ✅ Chủ dự án đã duyệt tab Adventure (2026-12-30).

### 2026-12-30 — Admin: năm khu chỉnh trong tab Bản đồ (nhánh `update-1-1`, chưa commit)
- ✅ Sảnh, Aquarium, Cloud chỉnh ngay trong tab Bản đồ như Farm, Garden. Cùng luồng: lưu nháp, xem trong game với hồ sơ tạm, áp dụng có kiểm tra và sao lưu, mở bản cũ thành nháp.
- ✅ Sửa lỗi cũ: chỉnh một cổng Sảnh (trừ Farm) làm mất đường vào khu; tab Farm, Sảnh nạp 878 MB ảnh, mở mất 11 giây, nay 6–8 MB và dưới 2 giây.
- 🧪 `typecheck`, `guard`, `assets:check` xanh; 3.322 test. Nghiệm thu Chrome ngầm trên bản sao dự án cho cả năm khu: `art_inbox/.codex/admin-redesign/check-areas.mjs`.
- ⚠️ `lint` còn 2 lỗi có sẵn trong tệp tạm `scripts/maps/_tmpShip.ts`.
- ✅ Chủ dự án đã duyệt cả năm tab (2026-12-30).

### 2026-12-26 — Bản cập nhật 1.1.0 theo góp ý của chủ dự án (nhánh `update-1-1`)
- ✅ Adventure: phim chỉ chiếu theo việc vừa làm, mở và tan bằng sương; lưới đi 10 px khớp nét vẽ 41 map; quái chặn đường; cổng chỉ ở khu có trùm; chuyển khu bằng màn đen trượt; trận đấu, trại làm lại.
- ✅ 122 kỹ năng mới từ `v6-r4` (decision 111). Menu, mọi bảng theo khung chung, 4 thanh âm lượng. Bộ ánh sáng và thời tiết chung `src/ui/world/env/` cho 5 khu.
- ✅ Hai vòng chơi thử sửa 32 lỗi; nặng nhất: vắng hơn 30 ngày thì thú chết ngay khi mở. Máy ngủ khi game mở nay tính là đi vắng.
- 🧪 `typecheck`, `lint`, `guard`, `assets:check` xanh, 3.299 test (chưa tính `assetsCheck`, chạy riêng).
- ⚠️ Đội thiên đỡ đòn yếu hơn trước ở vài vùng cuối (mô phỏng). Biển hiệu vẽ sẵn vẫn là chữ Việt trong bản tiếng Anh. Chưa nghe tiếng, chưa thử máy yếu.
- 👉 Chủ dự án thử bản cài 1.1.0. Báo cáo từng phần: `art_inbox/agent-loop/update-1-1/*/report.md`.

### 2026-12-26 — Đóng bản Sobi World 1.0.0 (tag `sobi-world-v1.0.0`)
- ✅ Bản cài `release/SobiWorld-Setup-1.0.0.exe` (553 MB, cài xong 828 MB). Giới thiệu: `docs/RELEASE_NOTES_1.0.0.md`.
- 🧪 Trên bản đóng gói: mở, lưu, không gọi mạng; e2e 14/14 (2 bài cũ sửa vì còn chờ save v11); cài và gỡ thử sạch, không đụng save. Chạy 9 phút, vào ra các khu 90 lần: không sập, 144 hình/giây (RTX 3050). Bộ nhớ khoảng 1,4 GB ở Sảnh lúc mở, 2,0–2,25 GB sau khi vào mọi khu; phần trang tăng chậm khoảng 1 MB mỗi lần đổi khu.
- ⚠️ Bản cài chưa ký số. Chưa thử máy khác, máy yếu. Chưa ai nghe nhạc. Tên "Sobi World" chưa tra nhãn hiệu.
- 👉 Chủ dự án: cài thử theo `docs/TEST_MAY_SACH.md`. Không tự đăng bán ở đâu.

### 2026-12-26 — Phát hành 1.0: đủ 39 phim, khu sống lại (decision 104, 108, 109)
- ✅ 39 phim có phụ đề Việt, Anh; bảng "Phim kể chuyện" trong Menu. Quái gục thì vệt tím tan; hạ trùm thì khu sáng lên 10–18 %, FPS không đổi.
- ✅ Thế giới mới bật sẵn nhạc và tiếng. Rà bản quyền phần mới đã sửa xong. Bản đóng gói bỏ quái chưa ra mắt.
- 🧪 `npm run check` xanh (3.155 test). Trong game thật (Chrome ngầm): C01, D05, E01, F01, G01, G05, H01 và save cũ; phim còn lại so khung và test luật.
- ⚠️ Chưa ai nghe nhạc. Chưa thử máy yếu. Tên "Sobi World" chưa tra nhãn hiệu.

### 2026-12-25 — Phát hành 1.0: cân bằng theo bot, giấy phép (decision 110)
- ✅ Bot chơi từ save mới qua đủ 8 khu (`npm run sim:full`, 3 kiểu người chơi). Mở Adventure và 4 khu cuối sớm hơn vì trước đó phải đứng chờ cấp: chơi 1 giờ mỗi ngày thì xong 8 khu sau 32–35 ngày, trước là 55–59.
- ✅ Nhạc nông trại chưa rõ quyền đã thay bằng bài tự soạn. Bản cài kèm file giấy phép thư viện (`scripts/build/licences.ts`).
- ⚠️ Bot đánh tự động, chưa có người thật chơi thử. Chưa ai nghe nhạc.

### 2026-12-25 — Phát hành 1.0: làm nhẹ, nhạc, phim đợt 2 (decision 109)
- ✅ Bản game 976 → 497 MB: ảnh nén lúc đóng gói, ảnh gốc giữ nguyên. `assets:release` và `verify:build` xanh.
- ✅ Không nạp hết ảnh từ đầu: bộ nhớ đồ họa ở Sảnh 1.773 → khoảng 930–1.100 MB.
- ✅ 10 bài nhạc, 9 tiếng mới; 7 phim B02–B04, D01–D04 cùng luật chiếu theo khu, theo trùm.
- 🧪 Chrome ngầm: đủ 5 khu, đi map, vào trận; bản đóng gói mở được. Phim chiếu trong game, khớp video gốc.
- ⚠️ Chưa ai nghe nhạc. Chưa kiểm Electron. Tranh 2 của phim D04 hỏng từ nguồn, sửa ở đợt sau.
- 👉 `docs/agent-loop/release-1-0/STATE.md`.

### 2026-12-25 — Phim kể chuyện đợt 1 (decision 108)
- ✅ Trình phát phim trong game và ba phim đầu: A01 (thế giới mới, ở Sảnh), B01 (lần đầu cho heo ăn, ở Farm), C01 (lần đầu vào Adventure). Phụ đề Việt và Anh; tạm dừng, tranh sau, bật tắt tiếng, bỏ qua có tóm tắt.
- ✅ Save v14 (`story`): phim chưa xem hết thì mở game lại chiếu lại; save cũ không bị chiếu dồn.
- 🧪 Chrome ngầm, save tạm: cả ba phim tự chiếu đúng lúc và trả lại game; khung hình khớp video v2 (lệch 1,4–3,4/255); tranh lỗi thì hiện tóm tắt rồi vào chơi.
- ⚠️ Chưa kiểm: Electron, máy yếu, e2e (cần mở cửa sổ game). Thế giới mới mặc định tắt nhạc nên phim mở đầu im lặng tới khi bấm "Bật tiếng".
- ➡️ Đợt 2 và 3: `docs/CUTSCENE_PLAN.md` §5.

### 2026-12-25 — Mở đủ 8 khu Adventure cho bản 1.0 (decision 107)
- ✅ 41 bản đồ, 8 khu, 69 loài trong game thật: thêm Thành Đèn Tắt, Thung Lũng Không Ngủ, Đỉnh Giông Trôi, Đảo Mai Rùa và ba nhánh phụ. Bỏ bộ lọc nội dung thử; khu mới luôn vẽ bằng tranh. Gói tranh 108 MB.
- ✅ Tàn Tích dễ hơn bản cũ (quái yếu hơn, nhóm nhỏ hơn). Save cũ nạp nguyên vẹn, đội đứng ở ô nay là tường được đưa ra chỗ đứng được.
- ✅ Hết khựng 1,5–3 giây khi mở map Đỉnh Giông (vẽ tia sét). Thẻ khu ở trại ghi cấp đội, không còn tràn chữ khi có nhiều khu. `npm run sim:rift` chạy lại được.
- 🧪 Mô phỏng: khu nào cũng có ít nhất hai đội cân bằng qua được, Vết Nứt không đổi. Chrome ngầm: 23 map mới và 5 map cũ có lối nối mới đều đủ vật thể, không lỗi trang; bốn trùm cuối vào trận đúng nền; trại hiện đủ 8 khu tiếng Việt và tiếng Anh.
- ⚠️ Chưa kiểm: cảm giác chơi thật, máy có card đồ họa yếu, bản cài Electron. Lỗi sập vẫn chưa rõ, thêm manh mối thiếu bộ nhớ (`docs/maps/LOI_SAP_MAP_2D.md`).
- 👉 Tìm lỗi sập rồi mới đóng bản phát hành.

### 2026-12-25 — Map 2D nhiều lớp vào game thật (decision 106)
- ✅ 18 map đã phát hành vẽ bằng tranh 2D nhiều lớp, là mặc định; Cài đặt → Kiểu bản đồ đổi về mô hình nổi (Rừng) hoặc 2D cổ điển. Gói ở `public/assets/maps2d/` (~57 MB), tạo bằng `scripts/maps/shipMap2d.ts`.
- ✅ Hết khựng 2,3–5,8 giây khi vào map lần đầu: shader biên dịch trước ở nền từ Sảnh.
- 🧪 Chrome ngầm: 18/18 map đủ vật thể, không lỗi trang; đổi ba kiểu bản đồ ngay trong map; qua lại hai map 24 lượt, bộ nhớ không tăng.
- ⚠️ Chưa kiểm: máy có card đồ họa yếu, bản cài Electron. 23 map của khu mới vẫn ẩn (decision 101).
- ⚠️ **Lỗi sập chưa rõ nguyên nhân** khi thử bằng Chrome ngầm (5 lần): `docs/maps/LOI_SAP_MAP_2D.md`. Chưa đóng bản phát hành trước khi rõ.
- 👉 Chủ dự án quyết có mở 23 map khu mới không (đã mở, decision 107).

### 2026-12-25 — Đưa các hình còn thiếu vào game (batch missing-01)
- ✅ Nối đủ hình ở mục 2, 3 của `ASSET_TODO.md`: icon kỹ năng, NPC, thương nhân, thời tiết, lễ hội, biến thể quái, tính trạng, công nghệ, drone Aquarium, vòi tưới cấp 6–7, công trình Tinh Tú, chuông, cài đặt, con trỏ hái, nền Vết Nứt (bản tối chủ dự án chọn thêm). Viền dày được làm mảnh trước khi nhập.
- 🧪 Chụp Chrome ngầm: Sảnh, Garden, Aquarium, Cloud, Farm, trại Adventure, Vết Nứt và các bảng.
- ⚠️ 10 cảnh trang trí Garden chưa hiện vì `RANK_SPRITES_ON` tắt. Chưa xem tận mắt mũi tiêm, con trỏ hái, huy hiệu biến thể lúc chơi, bản Electron.

### 2026-12-25 — Map 2D: bố cục bản trước, cảnh vật rõ, đội thú đi trên mặt đất (decision 105)
- ✅ 30 map ở Núi, Tàn Tích, Bờ Biển, Thành Đèn Tắt, Thung Lũng Không Ngủ, Đỉnh Giông Trời trở về bố cục trước decision 103; Rừng và Mai Rùa ghim bố cục đang có (`scripts/art/map2d/layouts/`). Cảnh vật cả 41 map bỏ sương phủ, đủ màu và tương phản.
- ✅ Bỏ vệt gió, cát; thêm bóng mây trôi, sét phân nhánh ở Đỉnh Giông Trời. Quái chỉ hiện tên, hiện dần.
- ✅ Nhân vật không nghiêng khi đi; đội thú chạm đất, nhún nhẹ, chỉ đứng trên ô đi được (`partyGround.ts`: 41/41 map).
- ✅ Soát 33 cổng, 96 lối ra lúc khóa và mở (`gateLook.ts`): sửa quầng đèn bị cắt cạnh ở khu Núi, đá che cột đèn ở Đèo Núi.
- ✅ Công cụ chép gói map không còn bỏ dở khi Git đang đọc file (`repack.py`).
- ✅ Sửa thêm 3 lỗi hình: quầng sáng sau quái trùng màu nền ở Thung Lũng Không Ngủ, Tàn Tích (`foeHalo.ts`, `foeContrast.ts`); bỏ khúc gỗ giữa lối nam Rừng Sâu; mặt cầu đá Thành Đèn Tắt cùng tông nền gạch.
- ⚠️ Chưa đo trên card đồ họa tích hợp và bản cài Electron.
- 👉 Chờ chủ dự án duyệt trang `art_inbox/agent-loop/map2d-song-dong/duyet/trang-duyet.html`.

### 2026-12-24 — Soát 126 vật bản đồ 2D "chưa đạt", sửa bằng code
- ✅ Đo lại đúng cỡ, nền và màu mà map đang dùng: phần lệch ô và lệch tông trong hồ sơ đã được bộ ghép xử lý, không ảnh nào phải vẽ lại để chơi được.
- ✅ Sửa 5 ảnh trong `dot-codex-20261219-08/xuat/kho` (bản cũ ở `kho-truoc-sua-20261224`), đưa vào gói 6 map: cổng sét dài Tổ Mây còn hai trụ (mô tả cũ ghi ba, trụ giữa chắn lối lúc mở); chắn mai, chắn bến không nhảy trụ khi mở; miếu lá dịu hơn.
- ✅ Sống Lưng Rùa: dời mỏ quặng `ore_t2_b` từ (61, 23) xuống (62, 25) để không che trụ lối ra; vẫn nằm sau hàng quái canh.
- ✅ `atlasCheck.ts` báo giả 2 lỗi (Đường Hầm Cổ, Hầm Mộ Rune) vì đè bản nháp 13/12 lên map thật. Giờ kiểm thẳng 41 map trong `maps.json`: 0 lỗi; bản nháp chỉ kiểm khi thêm `--draft`.
- ✅ Đã chụp trong game (chế độ duyệt, ép trạng thái hình): 6 map vẽ đúng, không lỗi trang. Ảnh: `art_inbox/agent-loop/map-2d/sua-vat-20261224/`.

### 2026-12-24 — Dọn ASSET_TODO
- ✅ Đối chiếu từng mục với manifest, content, code. Viết lại [ASSET_TODO](ASSET_TODO.md): bỏ mục đã xong, xếp theo ưu tiên, ghi lý do từng nhóm đã bỏ.
- 👉 Chờ chủ dự án: 71 ảnh đang mượn hoặc dùng tạm, chọn cảnh E01–E08 hay cảnh ngắn của decision 104.

### 2026-12-24 — Chốt cách hiển thị thanh tẩy (decision 104)
- ✅ Kiểm ảnh 81 sinh vật: đủ khung trận và dáng map. 27 con khu cũ thiếu 3 dáng thanh tẩy (81 ảnh), chủ dự án chốt không vẽ, gác prompt.
- 👉 Chưa làm code: hiệu ứng tan vệt tím khi quái gục, cảnh ngắn sau trận cho 8 trùm khu, khu sáng màu lại.

### 2026-12-24 — 41 map 2D Adventure: bóng, ánh sáng, hiệu ứng, quái canh (decision 103, agent-loop `map2d-song-dong`)
- ✅ Sáu điểm chủ dự án góp ý đã làm cho 41 map: bóng ôm chân theo màu nền; sáng tối theo khu và trước / sau; hiệu ứng cổng, suối, bệ, vòng phép, sương, mây; quái và rương quay theo vị trí; quái canh chặn kín lối (578 → 663 nhóm, nhóm mới 1 con tha hóa thấp nhất); nhún nhẹ, tắt khi giảm chuyển động.
- ✅ Chấm trong game: hiệu ứng 9,0, hình 8,3. 41/41 map ≥ 142 fps, khung chậm nhất 21 ms (RTX 3050). typecheck, lint, guard, assets, 2.976 test xanh. Sửa Map Builder: sao chép map giữ quái canh trỏ đúng rương bản sao.
- 🧪 Chưa đo GPU tích hợp và bản Electron. Vẫn sau cờ dev `m2d`.
- ✅ Chủ dự án cho nới địa hình (cùng ngày): ngách sau cổng ở `map_forest_heart`, `map_mountain_mine` sâu thêm 2 ô; `map_mountain_tunnels` thêm lối quanh Trùm Phụ; `map_ruins_workshop` thêm 1 ô; dời cổng dịch chuyển ở `map_storm_landing`, `map_ruins_sanctum`. Tổng 20 ô. Vật bị che nhiều nhất 17 %, test không còn ngoại lệ.
- ⚠️ 36 rương dời so với bản gốc. Đội đánh đúng số trận cũ ở Tàn Tích dễ hơn 12–18 điểm %. Bot kinh tế chưa đổi chính sách. Bến Gió Lên có lần gặp một khung 63 ms, đo lại hai lần còn 14 và 28 ms.
- 👉 Chủ dự án duyệt một lần trên `art_inbox/agent-loop/map2d-song-dong/duyet/trang-duyet.html` (tạo lại: `duyet/tao.py`).

### 2026-12-23 — Dọn hình 40 map 2D Adventure (chủ dự án giao Claude sửa)
- Hết ô chữ nhật đen dưới trùm: map 2D tự tạo texture quầng tối. Có test `map2dBlob`.
- Thay tấm đá chữ nhật che khu ẩn ở Neo Xích, Mai Rùa, Rạn San Hô bằng cụm đá, cây có sẵn. Thay gạch vuông bằng đất lấy từ chính tranh nền.
- Lát lại cầu, sàn ở Rạn San Hô, Bìa Rừng, các map Núi và Thung Lũng Không Ngủ.
- Thêm cây, đá, bụi cho 40 map: trung bình từ 98 lên 386 vật mỗi map. Không thêm ảnh vẽ mới.
- Công cụ mới `scripts/art/map2d/enrich.py`, `repack.py`, thiết lập `styles/enrich.json`. Địa hình, đối tượng, content và save không đổi. Vẫn sau cờ dev.
- Trang duyệt có thêm tab Bản đồ lớn (41 map đánh số 1–41, màu theo khu, chia arc 1–5) và khung ghi chú dạng bong bóng đóng/mở trên từng map, mọi nút nằm ở thanh công cụ dính bên phải. Phiếu và khung lưu ở `tools/admin/data/adventure-review/feedback.json`, tọa độ theo px của map (40 px mỗi ô).
- Chủ dự án khoanh 7 chỗ hỏng ở Bìa Rừng. Đổi quy trình: duyệt mẫu hoàn thiện trước rồi mới tách vật rời (decision 102, chuẩn map 2D 1.3). Bộ hướng dẫn và prompt cho Codex ở `art_inbox/.codex/dieu-phoi-adventure/hoan-thien-adventure/mau-hoan-thien/map_forest_edge/`.
- Trang duyệt: sửa lỗi mất phiếu sau khoảng 50 lần lưu, thêm phím mũi tên, nhân vật quay và bước theo luật của game.
- Chủ dự án duyệt **mẫu 2** Bìa Rừng, thêm hoa và nấm theo mẫu 1. Đã tách `danh-sach-vat.json` (28 ảnh mới, còn lại dùng kho có sẵn) và viết `PROMPT-VAT.md` (8 tờ) cùng thư mục. Kiểm trên `maps.json`: vật chắn phủ hết ô đi được ở hai lối, tán che kín khu ẩn, không sót đối tượng.
- Lối bắc sang Thung Nấm không có khóa trong game nên luôn hiện trạng thái mở; chỉ lối đông khóa tới khi hạ Tinh Anh. Không tự đổi luật.
- Đưa hai việc rương vào `maps.json` (dời `chest_f1_meadow` sang (50, 8), thêm `chest_f1_elite` ở (57, 22)). `mapIssues` = 0, 2.930 test qua. Gói 2D cũ của Bìa Rừng thiếu ảnh rương mới nên chế độ dev `m2d` tạm lùi về bản cổ điển cho tới khi dựng lại gói; hồ sơ cảnh đã khai sẵn.
- Codex giao đủ 28 vật rời. Đã ghép lại Bìa Rừng theo mẫu 2: công cụ mới `scripts/art/map2d/follow_mock.py` đọc `mocks/map_forest_edge.json` (chỉ cần Pillow), quái đúng cỡ trong `balance.json`, hai vật chắn kín bề ngang lối, khu ẩn che kín. 28/28 điểm kiểm đường đi đạt. `light.py` có thêm `color`, `contrast` tùy chọn trong `grade`; `objects.py` có `cut` (vật ở mép giữ chỗ, cắt phần thừa) và bóng riêng cho từng trụ.
- Bản xuất và ảnh so sánh ở `mau-hoan-thien/map_forest_edge/ghep/` (`so-voi-mau.png`). Chủ dự án **duyệt** 2026-12-23.
- Đã đưa vào gói web (`repack.py --apply --whole`, gói cũ sao lưu ở `web-truoc-mau-2/` cùng thư mục mẫu). Chạy thử trong game thật bằng `scripts/maps/map2dMapLook.ts` (save tạm, Chrome, GPU rời): vẽ bằng gói mới, đủ vật có trạng thái, 9 điểm đều khoảng 140 fps, khung chậm nhất 28 ms, không lỗi trang. Ảnh ở `trong-game/`. Map tăng từ 466 lên 953 vật. Chưa chạy trong Electron.
- Chủ dự án chọn làm mẫu cho **cả bộ** trước. Đã xuất ảnh hướng dẫn, đề bài cho 39 map (trừ Bìa Rừng đã duyệt và Rừng Sâu là map chuẩn), bảng vật có sẵn 8 khu và `PROMPT-TOAN-BO.md` trong `mau-hoan-thien/`. Công cụ mới `mock_brief.py`, ý tưởng từng map ở `mocks/ideas.json`. Chưa vẽ map nào.
- 2026-12-24: đủ 39/39 mẫu. Đã đối chiếu 39 map (tám khu) với kho, ra `mau-hoan-thien/_vat/DANH-SACH.md` (đạt / chưa đạt / vẽ mới) và `PROMPT-VAT-TOAN-BO.md` (246 ảnh, 62 tờ, sổ `TIEN-DO-VAT.md`). Mọi chắn lối, cổng, khu ẩn, câu đố, cầu, người của 39 map đều có vật tương ứng. Chưa vẽ vật nào.
- 2026-12-24: Codex giao đủ 246 ảnh vật. Đã **ghép cả 39 map theo mẫu** và đưa vào gói web (`repack.py --apply --whole`). Cỡ quái theo `balance.json`. Địa hình, content, save không đổi; vẫn sau cờ dev.
  - Công cụ: `mock_region.py` (điền phần chung theo khu), `mocks/regions.json`, `mocks/base.json`, 39 danh sách `mocks/<map>.json`, `mock_sheet.py` (trang tổng), `scripts/maps/map2dPackCheck.ts` (đọc gói đúng như game), `map2dMapLook.ts --review` (chạy cả map ẩn, save trong bộ nhớ).
  - Năm map nối sang map ẩn có hai hồ sơ: `scene.json` (bản phát hành) bỏ lối sang map ẩn, `scene-review.json` giữ. `repack.py` tự tách.
  - Kiểm: 41/41 gói game nhận; 39/39 map vẽ bằng gói mới trong game, đủ vật, không lỗi trang. Bốn map nặng nhất 127–145 fps (Chrome, RTX 3050); có khung chậm lẻ 70–118 ms khi đi ở Thác Rêu và Hầm Mộ Rune. Chưa đo Electron, GPU tích hợp.
- **Bước tiếp:** chủ dự án duyệt một lần ở `mau-hoan-thien/tong-duyet/index.html` hoặc tab Bản đồ lớn của trang duyệt.

### 2026-12-20 — Hướng cutscene bằng tranh có chuyển động (decision 100)
- Chủ dự án cân nhắc video Kling 4.5 (ước tính 400–1.000 USD, 165–275 MB) rồi chọn tranh. Ghi [decision 100](decisions/100-cutscene-tranh-chuyen-dong.md): kể toàn bộ truyện Sobi World và Adventure bằng khoảng 50 cutscene, 150 tranh nhiều lớp chuyển động bằng code (thị sai, hạt, ánh sáng, rig), WebP 90 1920×1080 trần 120 MB, không lộ truyện trước, bỏ qua và xem lại được, phần code làm sau.
- Chỉ đổi tài liệu, chưa đổi code, content hay save. Chờ chủ dự án duyệt các mục §5.

### 2026-12-13 — Sơ đồ Adventure U7 trên ui-popup-standard
- Khi làm mềm sơ đồ, ba ô cầu (39,6–8) của Chân Núi và (24,17) của Đỉnh Dung Nham bị đất lấp. Kiểm tâm ô trên cả hai bản xuất. Nếu thiếu cầu hoặc nước chạm mép, giảm bán kính làm mềm lớp nước và cầu, kiểm lại rồi mới giao.
- Tập hiện hữu gồm 18 map cũ và 23 map nháp. Giữ terrain Rừng Sâu, Bìa Rừng, Đầm Sương, Cổng Tàn Tích. Sửa 37 sơ đồ còn lại, không thêm map. Đã sinh lại A-map và 40 brief ngoài Rừng Sâu.
- Đo cả cổng, giữ khả năng tiếp cận khi đóng/mở. Dịch miệng Thác Rêu–Lõi Rừng và Bãi Vỏ Sò–Rạn San Hô một ô. Hai bờ chung khớp cả chỗ có lối ngầm. Riêng nước phía bắc Rừng Sâu đối chiếu theo tranh ở cột 38–40.
- C1–C19, atlasCheck, probe, 2.899 test qua. Tự chấm 8,0/10 cho sơ đồ. Có 48 cầu chính và một cầu phụ. Xem `art_inbox/agent-loop/new-map-layouts/U7/v1/report.md`. Chưa đưa địa hình vào game, không đổi content hay save. Chủ dự án còn duyệt bố cục và tranh.
- 14 nền BỊ CHẶN được ba lượt mới theo U7. Giữ ba nền ĐẠT. Tiến độ trên máy đã qua Rồng Dung Nham, Cừu Sừng Sấm, Chuột Chũi Sỏi, Thằn Lằn Phiến. Xem `art_inbox/.codex/tron-bo-adventure/TIEN-DO.md`.

### 2026-12-12 — Bàn giao art Adventure sang máy khác (Codex hết hạn mức giữa lượt)
✅ Kiểm `TIEN-DO.md` của Codex: tranh nền map cũ ĐẠT 3/17 (Bìa Rừng, Đầm Sương, Cổng Tàn Tích) + Rừng Sâu; 14 map BỊ CHẶN, 9 trong số đó vì cổ đường trên sơ đồ hẹp hơn 4–4,5 ô. Bộ trận đủ 20 con; Rồng Dung Nham, Cừu Sừng Sấm đang dở. Giai đoạn 5–7 chưa làm.
✅ Đưa phần cần mang theo của `art_inbox/.codex` (brief, sơ đồ, tham chiếu, ảnh ĐẠT, file chữ; 2.930 file, 619 MB) vào git bằng `scripts/art/save_art_inbox.sh` (bỏ ảnh thử `goc/`, ảnh kiểm `kiem/`). `art_inbox/` vẫn gitignore.
📄 Bàn giao + prompt máy mới: `docs/BAN_GIAO_ART_ADVENTURE.md`. Bước tiếp: U7 nới cổ đường trên sơ đồ (agent-loop `new-map-layouts`), rồi Codex vẽ lại 14 map.

### 2026-12-08 — Bố cục nháp 23 map mới Adventure + sơ đồ vẽ được cho mọi map (agent-loop `new-map-layouts`, U1–U6)
✅ 23 map mới trên đại bản đồ chung: Đảo Mai Rùa, Đỉnh Giông Trôi, Thung Lũng Không Ngủ, Thành Đèn Tắt (mỗi khu 5 map), Thành Chìm, Hang Xoáy Nước (tầng dưới đất, miệng ở Vịnh Đắm Tàu), Xưởng Tượng; đầu vào `docs/maps/atlas/plans/*.json`, công cụ `scripts/art/map2d/newmaps*.py`. U6: mọi map trừ Rừng Sâu (cả map cũ và 3 map dưới đất) nở thành sơ đồ vẽ được: miệng lối ra ≥ 5 ô, đường ≥ 4–5 ô, cầu ≥ 4, nước hai map kề trùng ở mép chung (`widen.py`, `widen_water.py`, `seams.py`, kiểm C12–C14). Điểm reviewer 8,0 · 7,5 · 8,0 · 7,5 · 8,0 · 8,0 · 8,0. Bộ Codex (`art_inbox/.codex/tron-bo-adventure/`): `A-map/` sinh lại cho 39 map, PROMPT có giai đoạn 6 tranh nền map mới và mục làm lại ảnh BỊ CHẶN.
⚠️ `content/adventure/maps.json` chưa đổi: bản nháp áp từng map khi dựng 2D. Tên map, zone id mới, điều kiện mở khu là tạm (design.md §F). Lỗi nhỏ còn: Chân Núi chỗ nối dung nham hẹp, Rạn San Hô vài bãi ván 6–8 ô.
👉 Chủ dự án xem `art_inbox/.codex/tron-bo-adventure/A-map/atlas.png`, rồi chạy lại Codex bằng PROMPT.md. Sổ: `docs/agent-loop/new-map-layouts/STATE.md`.

### 2026-12-06 — HUD màn khám phá Adventure gọn ở 3 góc (decision 096, U1–U5)
✅ Theo `docs/ui-hud/EXPLORE_HUD_PROPOSAL.md` chủ dự án đã duyệt. Trên trái: vòng Cấp + 3 chân dung tròn (viền là máu). Trên phải: bản đồ nhỏ luôn hiện, tên khu, %, cột 3 nút (Thắng nhanh, Về Trại, Menu gộp Vật phẩm / Ra Sảnh / Cài đặt). Dưới trái: NPC thu thành nút tròn. Nền kính tối; xu ẩn, nhận xu hiện chip 3 s. Dải phím 8 s lần đầu mỗi map, thẻ sự kiện tự ẩn 6 s, thanh dev gập. Bong bóng "phím + việc" nổi trên vật / quái ở cả 3 kiểu map. HUD mờ 45% khi đi, ô bị đội trưởng chạm còn 20%; phím H ẩn HUD (chỉ trong phiên); cỡ HUD 80/100/120% (settings.json). HUD đứng yên che 4,95% (trước 11,5%), giữa màn trống. Điểm reviewer 8,0 · 8,0 · 9,0 · 8,5 · 9,0. `npm run check` 235 / 2899, e2e Adventure 3 × 2/2, smoke 1/1. Save và content/ không đổi.
⚠️ Mục Cài đặt trong Menu dùng tạm icon Menu (`docs/ASSET_TODO.md`). E2E `.plazabar` đôi khi đỏ khi máy tải nặng; chạy riêng thì xanh.
👉 Chủ dự án chơi thử màn khám phá. Sổ: `docs/agent-loop/explore-hud-minimal/STATE.md`.

### 2026-12-05 — Đại bản đồ Adventure (nháp) và trọn bộ mô tả art cho Codex
✅ 14 map mặt đất xếp trên một lưới chung, lối ra hai map kề nhau trùng ô, sông và dung nham chạy tiếp; Rừng Sâu giữ nguyên, map dưới đất là tầng riêng (`docs/maps/atlas/`, `scripts/art/map2d/atlas.py`, `atlas_carve.py`, `blockout.py`; `scripts/maps/atlasCheck.ts`: không có lỗi mới). `MAP_2D_STANDARD` 1.2 thêm luật 12, LESSONS §6 thêm bài học lối đi lệch. Thư mục `art_inbox/.codex/tron-bo-adventure/` (ngoài git): chuẩn chung, 17 mô tả map + sơ đồ + `atlas.png`, bộ cảnh quan 4 khu cũ và vật dùng chung, 81 quái (bộ trận theo chuẩn 11 hành động của demo `combat-clip-demo`, dáng map), khu mới (tranh khóa phong cách, bộ cảnh quan, nền trận E/F), `PROMPT.md` chạy một lượt.
👉 `content/adventure/maps.json` chưa đổi: bản nháp áp theo từng map khi dựng 2D. 23 map mới chưa có bố cục.

### 2026-12-05 — Chuẩn map 2D Adventure (mẫu Rừng Sâu)
✅ Gom luật cứng, hợp đồng map, nghiệm thu N1–N16 có số, quy trình, cách đo và danh sách soát vào `docs/maps/MAP_2D_STANDARD.md`; nối vào `CLAUDE.md`, `MAP_2D_LESSONS.md`, skill agent-loop, `docs/agent-loop/LESSONS.md` §12.
👉 Map 2D sau phải đạt đủ N1–N16 rồi mới chấm điểm; không kém Rừng Sâu.

### 2026-12-02 — Map 2D U7: tóc đội trưởng, HUD khám phá vẽ lại từng mảnh (reviewer 8,5)
✅ Chủ dự án cho mở file ngoài phạm vi 2D. Hình đội trưởng giữ dưới mép trên map (`walker.ts`, chỉ bản 2D); HUD khám phá chỉ vẽ lại mảnh đổi (`src/ui/dom.ts` `data-parts`, `exploreView.ts`; dùng cho mọi map Adventure). C7 trình duyệt chạy riêng 7/7 đạt, 13,6–20,9 ms (trước 27,6–34,8). Electron high cắm sạc C8 đạt, chậm nhất 13,8 ms. `npm run check` 227 / 2831, e2e Adventure 2/2.
⚠️ C7 trong lượt chạy đủ bộ vẫn FAIL: một khung 48,5 ms ở P10 (nghi dọn bộ nhớ, chưa trace); chấm hiệu năng đúng chữ thì tổng 7,0. Ở góc trên trái heo che đội trưởng; nhãn cổng đè lên heo ở mép phải.
👉 Chủ dự án chấp nhận khung 48,5 ms (2026-12-05): U7 đạt. Bước kế: áp chuẩn Rừng Sâu 2D cho map Adventure tiếp theo.

### 2026-12-02 — Map 2D U6: camera trong phạm vi map, thác chảy (7,5 CHƯA ĐẠT)
✅ Theo góp ý chủ dự án: camera dừng khi khung chạm mép map, bỏ cảnh rìa kéo dãn (khung rộng hơn map thì nền tối, chuyển mềm); thác chảy xuống, có bọt ở chân; thùy tây ao có sóng; nhiều tán chồng nhau mờ thêm để thấy đội; nhãn cổng nguyên chữ ở mép. Electron high cắm sạc 144 fps, chậm nhất 8,0 ms (C8 đạt). `npm run check` 226 / 2826.
⚠️ C7 trình duyệt 27,6–34,8 ms (ngưỡng 25) ở 5/5 lượt riêng, do HUD vẽ lại khi bắt đầu đi (`adventureUi.ts`), U6 không nặng hơn U5i. Tóc đội trưởng bị cắt 5 px ở hàng đi được cao nhất. Nhãn cổng đè lên heo ở mép phải. Rừng Sâu 2D là chuẩn cho mọi map Adventure (`docs/maps/MAP_2D_LESSONS.md` §1).
👉 Chủ dự án xem lại trong game; quyết có mở `walker.ts` / `maps.json` và `adventureUi.ts` để sửa hai lỗi đầu không.

### 2026-12-01 — Map 2D: Rừng Sâu chơi trọn trong game sau cờ dev (U5f–U5i, G3 tạm đạt)
✅ `?dev&m2d` (trình duyệt) và `npm run dev:desktop -- --m2d` (Electron) vẽ Rừng Sâu bằng gói 2D nhiều lớp: quái / nhãn / gợi ý từ trạng thái game (U5g), nước suối chảy bằng code (U5g2, 8,0), rương / cổng / lối ra / portal / khu ẩn theo game (U5h, 8,0), tải gói sớm khi mở khu Adventure (vào map 0,34–0,42 s). `npm run check` 224 / 2808. Save, content/, bản đóng gói không đổi.
⚠️ U5i 7,5 CHƯA ĐẠT: khung chậm nhất khi bắt đầu đi 27,8 ms (RTX, ngưỡng 25; chuỗi việc game dồn một khung); FPS Electron GPU rời bị khóa 30 fps vì máy chạy pin. Viền dư kéo dãn lộ vệt ở mép; thùy tây ao đứng yên; art tạm (ASSET_TODO).
👉 Chủ dự án đi thử, chấm G3 và quái lượt 2; đo lại FPS Electron khi cắm sạc. Sổ: `docs/agent-loop/map-2d/STATE.md`.

### 2026-11-29 — Map 2D: G1 đạt, U5 đã thiết kế (decision 095)
✅ Chủ dự án đạt G1. Chốt: sửa maps.json theo tranh, art thiếu dùng tạm ảnh cũ, chỉ cờ dev, quái lượt 2 tạm dùng. Thiết kế `docs/agent-loop/map-2d/design-u5.md` (U5a–U5i; G2 trước khi sửa maps.json, G3 cuối). Chưa đổi code / content.
👉 Còn 4 câu ở design-u5.md §F; còn nợ số FPS Electron. ➡️ Phiên mới: `/agent-loop tiếp tục` → U5a.

### 2026-11-29 — Map 2D U3c: màn thử chạy trong Electron; tới cổng G1
✅ `npm run dev:desktop -- --map2d` mở Electron dev có màn thử (F8). `npm run check` 2738/2738; trình duyệt 24/24; Electron mở / save / không cờ 8/8; mtime save thật không đổi.
⚠️ Hai lượt kiểm đỏ trước đó là do CPU máy kẹt ở 14% hiệu năng; chủ dự án xả nguồn thì hết. **Chưa có số FPS Electron dùng được** (số cũ đo lúc máy hạ tốc, sau đó máy chạy pin). Màn thử vẫn là góc rừng 48×27, chưa phải Rừng Sâu 64×36. `verify:build` đỏ sẵn (2 URL FXAAShader). `npm run dev:desktop` không cờ đang tắt công cụ `?dev` (lỗi có sẵn).
👉 G1: chủ dự án xem màn thử. ➡️ Sau G1: U5 (ghép trọn Rừng Sâu).

### 2026-11-29 — Map 2D U3: màn đi thử trong game (chủ dự án nhận U3b)
✅ U3a (đọc gói, lưới đi được, lớp vẽ, test) đã commit `2ee093ee`. U3b: F8 trong chuyến mở màn thử (cờ `?dev&map2d`), các kiểm không ghi save đạt, `npm run check` 2735/2735.
⚠️ U3b chấm 7,0/10 sau 3 vòng (cần > 7,5), chủ dự án nhận và đã commit; reviewer v3 lỗi 2–7 để lại. Bước kiểm khu ẩn báo đạt sai đã sửa (tán mờ dần thật). `verify:build` đỏ sẵn do 2 URL trong FXAAShader (bộ vẽ 2.5D). Chưa chạy trong Electron (U3c).
➡️ U3c: chạy trong cửa sổ Electron, rồi cổng G1.

### 2026-11-28 — Map 2D: chủ dự án nhận nền Rừng Sâu
✅ Nền lượt 3 (`art_inbox/.codex/map-2d/nen-rung-sau/chon/nen-4096.png`, ngoài git) được nhận; không làm lượt vẽ nét.
⚠️ Vùng đi được chưa vẽ theo tranh, vật chưa đặt, chưa thử trong game (U5). Đường bắc hẹp 3,4–3,9 ô ở vài đoạn.
⏭️ U3 (bộ vẽ trong game) ở phiên mới; soát quái lượt 2 khi có.

### 2026-11-28 — Map 2D U2: công cụ dựng gói map vào dự án
✅ `scripts/art/map2d/` xuất gói bằng một lệnh từ hồ sơ cảnh và hồ sơ asset. Checker: `npm run check` xanh; gói xuất lại khớp gói thử (161 PNG khác 0 pixel, `scene.json` bằng nhau).
⚠️ Mới chạy trên góc thử; thêm map mới chưa thử trên map thứ hai; ảnh nguồn ngoài git; kiểm đường đi theo ô; chưa chuyển ảnh ghép tĩnh và script soát. Gói mới chưa mở trên trang đi thử.
⏭️ U3: bộ vẽ 2D trong game (pilot).

### 2026-11-28 — Bước D: soát dáng map lượt 1 (Sói Đầu Đàn, Mầm Gai, Rêu Con)
✅ Claude xem ảnh nhận dạng, ảnh cùng bộ, ảnh cạnh bụi và đặt lại trên cảnh đã chiếu sáng (`ghep-thu/soat-quai-2.py`): cả ba cùng phong cách, giữ nhận dạng và vẻ dữ. Đề xuất nhận cả ba; Rêu Con vượt ngưỡng sáng 1 điểm, script chỉnh được. Đã nới dung sai 5% trong prompt trước lượt 2.
⚠️ Mầm Gai đứng trên dải cỏ thì thân chìm; trên đất đọc tốt. Hai loài xanh đã trầm màu hơn ảnh trận nhiều. Bản quyền mới soát bằng mắt.
⏭️ Chờ chủ dự án duyệt; rồi chạy lượt 2.

### 2026-11-28 — Bước D: prompt dáng map cho 6 loài còn lại của Rừng Sâu
✅ `art_inbox/.codex/map-2d/PROMPT-QUAI-RUNG-2.md`: lượt 1 Sói Đầu Đàn, Mầm Gai, Rêu Con; lượt 2 Cáo Lửa, Chim Sẻ Sấm, Ếch Sương. Tất cả quay phải; có ảnh kiểm cạnh bụi cây vì hai loài xanh lá dễ lẫn; tự đo bằng `tone.py`. Chạy song song được với `/agent-loop tiếp tục` (Codex chỉ ghi `quai-map-2/`).
⏭️ Chủ dự án chạy lượt 1 rồi gửi kết quả.

### 2026-11-28 — Bước D đạt: decision 094, lập kế hoạch đưa map 2D vào dự án
✅ Chủ dự án đi thử, trả lời "đủ tốt, làm tiếp", rồi chọn **làm trọn Rừng Sâu**. Viết `docs/decisions/094-map-2d-nhieu-lop.md` (2D nhiều lớp, Rừng Sâu trước, giữ 2.5D tới khi từng map được chấp nhận) và `docs/agent-loop/map-2d/STATE.md` (U4 sơ đồ + prompt nền làm trước, rồi U2 công cụ, U3 bộ vẽ trong game, U5 ghép).
⚠️ Chưa viết code cho các đơn vị này, chưa giao agent, chưa commit. (Mục này ghi bổ sung: lần ghi đầu thất bại mà script vẫn báo thành công.)
👉 Mở phiên mới, gõ `/agent-loop tiếp tục`.

### 2026-11-28 — Bước D: dựng thử góc map 2D trong Phaser
✅ Chủ dự án nhận Cổ Thụ bản 2 (Sói, Heo Rừng Gai bản 1). Trang thử chỉ dev `tools/map2d/trial.html` (dùng `stepCharacter` của game; không đụng content, manifest, save, bản build); gói thử `art_inbox/.codex/map-2d/game-thu/` do `ghep-thu/xuat-game.py` xuất. Có: sắp theo chân, vật che đội trưởng mờ theo pixel, khu ẩn, phá phong ấn, bật/tắt tha hóa, ánh sáng, vùng chặn, toàn cảnh, hạt bay, quái thở.
🧪 Kiểm đường đi: khu ẩn, lùm cây, sân tới được; kho chỉ tới được khi phong ấn vỡ. Chụp 9 ca bằng Chrome ngầm, 0 lỗi; sửa rương khu ẩn bị thiếu. FPS 144 (trần màn hình) ở 1600×900 và 1920×1080, AMD Radeon tích hợp.
⚠️ Chưa phải map trong game: chưa gặp quái vào trận, rương chưa mở được, chưa nối `maps.json`, chưa đo trong Electron / bản đóng gói; nước đứng yên, cây không lay, người đi sau bị che không có viền bóng; heo và nhân vật còn lệch phong cách. Gói thử và script xuất ngoài git. Chưa viết decision chuyển sang 2D.
⏭️ Chủ dự án đi thử và đánh giá.

### 2026-11-28 — Bước D: soát Cổ Thụ dáng map bản 2
✅ `map-2d/quai-map/co-thu-v2/` (3 lần, chọn lần 3, 1024 × 864). Claude đặt bản 1 và 2 trên cùng cảnh (`ghep-thu/soat-co-thu.py`, `co-thu-so-sanh.png`): bản 2 dữ hơn, mặt nằm trên nhánh, khe nứt và lõi đọc được ở cỡ nửa màn; đo tông của Codex đạt không cần chỉnh (0,81 / 0,89 lần nền). Claude đề xuất nhận bản 2.
⚠️ Lõi là viên ngọc cắt mặt đều (do prompt không tả hình); mắt xa gần như mất ở cỡ nhỏ; bản đen trắng mặt khó đọc hơn bản 1. Bản quyền mới soát bằng mắt.
⏭️ Chờ chủ dự án duyệt; sau đó dựng thử trong game.

### 2026-11-28 — Bước D: prompt vẽ lại Cổ Thụ dáng map
✅ Chủ dự án chọn **vẽ lại Cổ Thụ** (Sói và Heo giữ bản 1). Viết `art_inbox/.codex/map-2d/PROMPT-CO-THU.md` (nền sửa là bản 1, mặt dữ theo ảnh trận lật, lõi 8–10% bề ngang, khe nứt lớn, vỏ sẫm theo cảnh chuẩn mới, tự đo bằng `tone.py`). Kết quả sẽ ở `quai-map/co-thu-v2/`.
⏭️ Chủ dự án chạy rồi gửi kết quả.


### 2026-11-28 — Bước D: duyệt tông; soát dáng map 3 quái
✅ Chủ dự án: tông đồng bộ **đạt**. Soát `map-2d/quai-map/` trên cảnh mới (`ghep-thu/soat-quai.py`, so cũ / mới / chỉnh tông ở `quai-can-canh.png`): cả ba hợp cảnh hơn ảnh chiến đấu. Thêm loại `creature`, `wood_creature` vào `forest.json`; Cổ Thụ chỉnh bằng script từ (91, 152) còn (73, 122), không cần vẽ lại vì tông.
⚠️ Mất so với ảnh trận: Cổ Thụ kém dữ, lõi và vết tha hóa nhỏ; Heo Rừng Gai vuốt trước thành móng; Sói ngậm miệng, tím ngả đỏ hơn, nhỏ ở 960. Bản quyền mới soát bằng mắt. Chưa quyết cách hai hướng quay.
⏭️ Chờ chủ dự án duyệt từng con.

### 2026-11-28 — Bước D: đồng bộ tông mọi asset và cơ chế ghi bài học
✅ Chủ dự án: tông màu phải áp cho mọi asset trên mọi map; cần chỗ ghi bài học. `scripts/art/map2d/tone.py` + `styles/forest.json` (giới hạn theo tỷ lệ so với tranh nền; thiếu phân loại thì báo lỗi); 40 asset chặng 2 qua kiểm, 0 lỗi. Ảnh ghép thử dùng chung bước này (bỏ `BARK_TONE` riêng); dựng lại toàn cảnh và `canh-chuan-*.png`, so ở `ghep-thu/soat-tong-mau.png`. Bài học và danh sách kiểm: `docs/maps/MAP_2D_LESSONS.md`, dẫn từ `CLAUDE.md` và proposal §6.
⚠️ Mới có hồ sơ vùng Rừng, mới thử trên một góc. Script xếp chỗ, tô khối, bóng vẫn ngoài git. Kết quả 3 quái của Codex dựng trên cảnh trước khi đổi tông, chưa soát.
⏭️ Chờ chủ dự án duyệt tông; sau đó soát 3 quái trên cảnh mới.

### 2026-11-28 — Bước D: hạ tông thân và rễ cây
✅ Chủ dự án: thân cây vẫn quá sáng so với môi trường. Đo trên cảnh đã chỉnh sáng: mảng sáng của vỏ (p90) 142 / 135 so với đất 112 / 98 (lùm cây / rừng bắc). `khoi.py` thêm `BARK_TONE` (hạ sáng, bớt bão hòa, ngả tím; cây nhỏ chỉ đổi phần gỗ): còn 112 / 103, trung vị 72 / 62. Không vẽ lại. Dựng lại `canh-chuan-*.png` (tham chiếu của `PROMPT-QUAI-MAP.md`).
⚠️ Khi đưa vào game nên nướng tông này vào ảnh thân.
⏭️ Chờ chủ dự án duyệt.


### 2026-11-28 — Bước D: chủ dự án duyệt ánh sáng; prompt thử dáng map cho 3 quái
✅ Chủ dự án: bóng và ánh sáng trên ảnh ghép **đạt**. Viết `art_inbox/.codex/map-2d/PROMPT-QUAI-MAP.md` (Sói Đêm, Heo Rừng Gai, Cổ Thụ pha 1; một dáng đứng canh, góc 3/4, nắng trên-trái vẽ sẵn, không bóng đổ; so cũ / mới trên `ghep-thu/canh-chuan-1920.png`, không chỉnh màu). Chưa chạy trên Codex.
⚠️ Tự quyết: Sói quay phải, Heo Rừng Gai và Cổ Thụ quay trái, vẽ mới chứ không lật. Cách game xử lý hai hướng (vẽ hai bản hay chấp nhận lật) để sau bài thử.
⏭️ Chủ dự án chạy prompt rồi gửi kết quả.


### 2026-11-28 — Bước D: tô khối sáng tối lên chính vật
✅ Chủ dự án: thân và rễ cũng phải có phần tối theo hướng nắng. Thêm `ghep-thu/khoi.py`: tối dưới tán, tối dần về phía phải theo bề ngang từng hàng, viền tối dưới-phải và viền ấm trên-trái cho từng nhánh, tối ở chân; áp cho cây, tán, đá, bụi, tường, cột, phong ấn và (nhẹ hơn) sinh vật.
⚠️ Là xấp xỉ theo bóng dáng ảnh, không hiểu hình khối bên trong; vài thân trong rừng tối phía bắc khá sẫm. Khi vào game: nên nướng sẵn vào ảnh, và vật lật ngang phải tô SAU khi lật (cần bản ảnh riêng) để nắng vẫn từ bên trái.
⏭️ Chờ chủ dự án duyệt.


### 2026-11-28 — Bước D: làm lại bóng theo từng nhóm vật
✅ Chủ dự án: bóng cây không bao bộ rễ, rào phong ấn thiếu bóng. Bóng tách sang `ghep-thu/bong.py`: cây có bóng bao cả bộ rễ (tỷ lệ vùng rễ đo trên ảnh) và bóng gốc riêng cho cây nhỏ; phong ấn, cột cổng, lan can đổ theo hình vật; vách kho có dải bóng; đá, bụi ôm phần dưới; phong ấn hắt ánh tím xuống đất. Giảm bóng bầu dục dưới Cổ Thụ và vạch bóng vòm. Soát bằng `soat-bong-{cay,cong-trinh,da-bui,lum-cay}.png`.
⚠️ Công thức theo tên asset, chỉnh bằng mắt trên Pillow: khi dựng trong game phải đưa thành hồ sơ bóng của từng asset (`bong` trong `ho-so.json` mới có tron/dai/khong). Hoa thấp, sỏi lớp 1 không có bóng. Bóng vòm cổng rất nhẹ.
⏭️ Chờ chủ dự án duyệt.


### 2026-11-28 — Bước D: sửa bóng, ánh sáng và chỗ đứng trên ảnh ghép
✅ Chủ dự án chỉ ra: bóng lệch, sinh vật bị vật khác đè, ánh sáng chưa hợp. Sửa: bóng dựng từ phần đế thật của từng vật (bỏ cách lật hình bóng gây tách rời); mặt cầu không còn bị bóng mặt nước phủ; cảnh sáng hơn, nắng ấm trên-trái, tím mát dưới-phải, đốm nắng trong bóng tán, tối rìa nhẹ hơn. `ghep-thu/xep_cho.py` xếp sinh vật vào chỗ trống (lần chạy cuối cả 6 chạm vật khác 0,0%, chân trên đất đi được); đội đi hàng trên đường; dời một tảng đá `da_b-065`; rương kho dời vào khung hở của phong ấn. Cận cảnh soát: `soat-bong-1.png`, `soat-bong-2.png`.
⚠️ Bóng Cổ Thụ vẫn là bầu dục đặt tay; bóng đá và cây nhỏ nhẹ. Sói không còn đứng sau cây, nên ca che khuất của bài thử (blueprint §7) phải thử khi đi trong game. Phong cách heo, Sobi, quái vẫn lệch.
⏭️ Chờ chủ dự án duyệt; sau đó prompt thử dáng map cho 3 quái.


### 2026-11-28 — Bước D: thử bóng và ánh sáng trên ảnh ghép
✅ `map-2d/nen-lien/ghep-thu/anh-sang.py` (Pillow, không vẽ lại art): bóng chân, bóng đổ, bóng tán, chỉnh màu nhân vật, vùng sáng, luồng nắng, sương sông, tối rìa, bào tử, lá, lớp tha hóa trên đất. Đã sửa vệt chéo của gradient và bóng Cổ Thụ bị tách gốc.
⚠️ Claude xem: vật và sinh vật hết lơ lửng, Cổ Thụ hợp tông hơn; heo và Sobi vẫn lệch phong cách rõ, Sói Đêm phẳng và chìm ở 960 × 540; cả cảnh tối hơn bản chưa chỉnh. Ảnh tĩnh, chưa thử bằng Phaser, chưa đo FPS.
⏭️ Chờ chủ dự án duyệt mức sáng; sau đó prompt thử dáng map cho 3 quái.


### 2026-11-28 — Bước D: chủ dự án đánh giá bản ghép 2D đẹp hơn 2.5D
✅ Chủ dự án: bản ghép trên nền liền **đẹp hơn 2.5D**. Mới xét trên ảnh tĩnh; chưa đi thử trong game, chưa đo FPS, chưa viết decision chuyển sang 2D.
⚠️ Yêu cầu thêm: quái lạc tông và lệch phong cách với map (đề nghị dáng riêng cho map, cùng phong cách, tông màu, không khí); cần bóng đổ, ánh sáng, hiệu ứng môi trường theo từng map. Epic Battle Fantasy chỉ để tham khảo cách làm, không sao chép hay đưa ảnh của họ vào prompt (định hướng map §1, AGENT_RULES §9).
⏭️ Claude đề xuất: (1) thử bóng và ánh sáng bằng code trên ảnh ghép, (2) thử dáng map cho 3 quái, (3) đạt mới làm hàng loạt. Chờ chủ dự án.


### 2026-11-28 — Bước D: ghép thử vật chặng 2 lên nền liền mới
✅ `map-2d/nen-lien/ghep-thu/` (`ghep.py`, Pillow, không tốn lượt Codex): dùng `bo-cuc.json` cũ, đặt lại mặt cầu và lan can, dời cổng vòm, đá và lau theo bờ sông mới; bỏ mảnh `bo_dat` (ghép vào thành gờ hai lớp); bản `ghep-them-bui` thêm bụi, đá, hoa thấp có sẵn dọc gờ. Claude chọn bản này.
⚠️ Còn thấy: mặt cầu phẳng như tấm ván; nhánh dọc gờ chữ L vẫn hơi giống rãnh; hàng cây dưới lặp; lá sen và một phần hoa, sỏi lớp 1 cũ chưa đặt lại. Chưa làm mặt nạ đi được, chưa kiểm che khuất lại, chưa vào game, chưa đo FPS.
⏭️ Chờ chủ dự án đánh giá so với bản 2.5D.


### 2026-11-28 — Bước D: soát nền liền lượt đầu của Codex
✅ `map-2d/nen-lien/` (3 lần vẽ, chọn lần 3, nguồn 1672 × 941). Claude xem nền 3072, ảnh lưới, ảnh tỷ lệ, cận cảnh và lần 1: liền mạch, không chắp vá, bám sơ đồ, Cổ Thụ nằm gọn trong sân.
⚠️ Kém tranh B: mềm nét; vân đất gợn đều khắp; thảm cỏ phẳng; sân và đường vuông (một phần do sơ đồ của Claude); gờ đất ở vài đoạn dễ đọc thành rãnh. Đường hẹp 3,7–3,9 ô và góc sân bo: Claude đề xuất không vẽ lại chỉ vì hai điểm này.
⏭️ Đề xuất ghép vật chặng 2 lên nền bằng script (không tốn lượt Codex) rồi mới đánh giá đẹp. Chờ chủ dự án.


### 2026-11-28 — Bước D: chốt lớp nền là một tranh liền, viết prompt mới
✅ Chủ dự án chốt: **không ghép mặt đất từ các ô ảnh đất** (chắp vá, xấu); mặt đất là một tranh liền, các lớp khác đặt lên trên. Viết `art_inbox/.codex/map-2d/PROMPT-NEN.md` (chỉ vẽ nền, tối đa 3 lần cả tấm, cấm ghép và vẽ địa hình bằng script, rồi dừng) và sơ đồ `tham-chieu/so-do-nen.png` chỉ có địa hình (`ve-so-do-nen.py`). `PROMPT.md` cũ đánh dấu ngừng dùng. Thư mục này ngoài git.
⚠️ Tự quyết: gờ thấp (tối đa khoảng 1 ô) vẽ liền vào nền; cầu, vách kho là ảnh riêng; nền ra từ một ảnh gốc, phóng 3072 × 1728 (64 px/ô, code hiện zoom ×1), chưa làm lượt vẽ nét theo mảnh. `ADVENTURE_STORY_MAP_PROPOSAL.md` §6.6–6.7 (bo mềm ranh giới, che đường nối) chưa sửa theo quyết định này. Chưa chạy trên Codex.
⏭️ Chủ dự án chạy prompt. Nền đạt thì mới ghép vật giữ lại của chặng 2, làm mặt nạ đi được và tọa độ.

### 2026-11-28 — Bước D: prompt map 2D của Claude lệch tài liệu về lớp nền
⚠️ Chủ dự án thấy bộ ảnh chặng 2 khác ý tưởng. Đối chiếu: `docs/maps/SOBI_ADVENTURE_NEW_MAP_DIRECTION.md` §4.1, §15.5 yêu cầu **nền là một bức tranh địa hình liền**, cấm quay lại cắt / ghép tile địa hình; `ADVENTURE_STORY_MAP_PROPOSAL.md` §6, §8 yêu cầu nhiều lớp, vật đứng vẽ riêng, không cắt lớp từ tranh tổng thể. Không trang nào yêu cầu ô nền lặp. Mục G1–G5 trong `art_inbox/.codex/map-2d/PROMPT.md` (4 ô nền lặp, 6 đoạn viền) do Claude tự thêm; Claude không đọc trang định hướng khi viết. Hệ quả: nền là các mảng đa giác lát texture; lượt sửa (cũng do Claude đề xuất) không chữa được.
⏭️ Đề xuất: giữ vật lớp 2–4 của chặng 2; thay lớp nền bằng một tranh địa hình liền vẽ theo sơ đồ khối, lấy tranh B làm phong cách. Chờ chủ dự án xác nhận hướng.

### 2026-11-28 — Bước D: soát bộ asset chặng 2 (map 2D, phương án B)
✅ Chủ dự án chạy chặng 2 theo B. 50 PNG; bản dựng ghép từ asset thật (tranh chuẩn chỉ dùng ở ảnh so sánh). Claude xem bản dựng, ba cảnh che khuất / khu ẩn và 16 mảnh chính trên nền đỏ: vật đứng (cây, vòm, vách, bờ đất, tán phủ) sạch và đẹp; thứ tự che khuất và khu ẩn đúng.
⚠️ Bản dựng kém tranh B: nước phẳng một màu; mặt cầu là tấm ván không bề dày, lan can mảnh; mép đất nhòe thành mảng; nền trống và phẳng; hàng cây dưới lặp rõ; phong ấn chỉ cao khoảng 1 ô (quy cách 3) nên thấp hơn heo; bản vỡ chỉ còn hai trụ.
⚠️ Cho việc đưa vào game: hình đường, sông, sân là công thức trong `cong-cu/dung-goc-thu.py`, vị trí vật ghi cứng trong script, không có trong `ho-so.json`. Đề xuất Codex xuất lớp nền dựng sẵn (80 px/ô), `bo-cuc.json` và mặt nạ đi được.
⏭️ Đề xuất một lượt sửa trước khi viết phần dựng map trong game. Chờ chủ dự án.

### 2026-11-28 — Adventure: đưa art Tàn Tích vào game; sửa lỗi quái tàng hình trong trận
✅ Chủ dự án duyệt gói Tàn Tích. Nhập `stone_sentinel`, `rune_wisp`, `tide_wraith`, `ember_idol`, `shadow_priest`, `mimic_ruins` (id art mới `enemy_mimic_ruins`; `enemy_mimic` không còn quái nào dùng), `ancient_guardian` hai pha (`enemy_ancient_guardian_p2`); nhập lại `drift_jelly` bản cắt to; sân `bg_battle_ruins`, `bg_battle_ruins_boss`. Tư thế lấy đà của trùm: pha 1 dùng hình `intro`, pha 2 dùng `cast` (gói mới không vẽ riêng). Công cụ nhập tự thử lại khi Windows từ chối ghi (`OSError 22`).
✅ **Lỗi có sẵn** (`battleMoves.ts`): chiêu cho thân rời sân rồi hiện lại (`shadow_bite`, `shadow_dance`, `meteor`, `spike_volley`) làm thân tàng hình **từ đầu lượt** tới khi chiêu chạy. Rất có thể là khung không thấy Người Đá ghi ngày 2026-11-27 (chưa tái hiện riêng ở Núi). Có test.
✅ Bảng tên quái rộng tối đa 17rem (tên Hồn Ma Thủy Triều Kỳ Dị bị cắt ở 14rem).
🧪 `npm run check` xanh. Chụp trên save tạm 1600×900: 7 trận (6 trận Tàn Tích gồm trùm hai pha và Hồn Ma Thủy Triều Kỳ Dị, 1 trận Sứa Trôi Kỳ Dị) có vài khung Tự động và 3 cảnh map 2D, 0 lỗi trang; sau khi sửa tàng hình chụp dày lại trận trùm pha 1. Save pha 2 đặt tay `phase` và máu trùm.
⚠️ Đã xem kỹ một phần ảnh; chưa thấy trong ảnh: chuyển pha khi đánh thật, tư thế gục của trùm trong trận, map Hầm Mộ và Cổng (có chụp, chưa xem), màn thấp cho mọi trận, desktop, FPS, rà bản quyền đầy đủ. Hồn Rune bay cao hơn các quái khác. Quái cỡ Kỳ Dị vẫn chạm thanh lượt (cỡ bậc, 090).
⏭️ Cả bốn khu cũ đã có art mới: chủ dự án chơi thử. Còn bước D (map 2D, chờ chọn tranh chuẩn), bước E (mảnh nguyên tố).

### 2026-11-28 — Kiểm lại 12 khung cắt lần 2 (Hồn Ma Thủy Triều, Sứa Trôi): đạt
✅ Đo so bản `-cat-cu`: cả 12 khung đúng hệ số (1,7 và 1,4) trong 2%, lề ≥ 8 px, góc trong suốt. Xem bảng cũ / mới trên nền đỏ: thân đều giữa các tư thế. Cùng với `ancient_guardian_corr_p1_ko`, gói Tàn Tích sẵn sàng nhập, chờ chủ dự án duyệt.
⏭️ Khi nhập: nhập lại cả `drift_jelly` (đo lại mốc xương); `drift_jelly_corr_cast` xuống dưới đường chân 12 px, kiểm trong game.

### 2026-11-28 — Bước D: soát tranh chuẩn chặng 1 (map 2D)
✅ Codex vẽ 3 phương án (A sáng, B trung gian, C tối); đủ 7 thành phần, đội đúng tỷ lệ. Claude đề xuất B. Claude đã xem bảng so sánh ba phương án, bản ghép B và tranh A.
⚠️ Cần sửa ở chặng 2: phong ấn đọc như hàng rào sơn; mép đường và bờ quá thẳng; ở B nền đi được và không đi được gần cùng màu; đường ở đoạn nối cầu khoảng 3 ô thay vì 4. Tranh chuẩn gốc 1672 px (khoảng 35 px mỗi ô), chỉ làm chuẩn, không dùng làm nền.
⏭️ Chờ chủ dự án chọn phương án.

### 2026-11-28 — Kiểm lại 13 khung Codex sửa (Tàn Tích, Sứa Trôi)
✅ Chỉ 13 file đổi. `ancient_guardian_corr_p1_ko` đạt.
⚠️ 12 khung `tide_wraith` và `drift_jelly` **không đạt**: thân to nhỏ không đều giữa các tư thế (so bản cũ: lươt đầu 0,74–1,33 lần, KO và victory 1,47–2,01 lần). Nguyên nhân: câu lệnh của Claude ghi "cùng một tỷ lệ" nên Codex dùng cùng phần trăm trên các ảnh gốc khác cỡ. Yêu cầu mới: mọi khung = bản `-cat-cu` nhân cùng hệ số (tide_wraith 1,7; drift_jelly 1,4). **Không nhập lại `drift_jelly` từ `cat/` cho tới khi sửa xong**; ảnh trong game chưa đổi.

### 2026-11-28 — Soát ảnh gói Tàn Tích (Claude, chưa nhập vào game)
✅ 2 nền và 61 PNG: đúng cỡ khung, trùm rộng tối đa 1,71 lần cao, 7 quái giữ nhận diện giữa các tư thế, hai pha Hộ Pháp khác bóng dáng rõ, Hồn Ma Thủy Triều khác hẳn Hồn Nước Mặn.
⚠️ Đề nghị vẽ lại `ancient_guardian_corr_p1_ko` (cuộn thành khối tròn, bề ngang còn khoảng một nửa idle, đọc như thu nhỏ hay ngủ). Đề nghị cắt xuất lại 6 tư thế `tide_wraith` to hơn (làm Trùm Phụ và Kỳ Dị nhưng khung xuất cỡ √(rộng×cao) chỉ 198 px; ảnh gốc đủ lớn, không cần vẽ lại). `drift_jelly` (Biển, đã vào game, có nhóm Kỳ Dị) cũng bị tương tự, chưa chụp cảnh đó.
Khi nhập: `rune_wisp` lệch trái trong khung (tâm x khoảng 160–190, KO 214) → đặt `ax`, `axByPose`. Kiểm trong game: Hồn Rune vàng nhạt trên sàn sáng ít tương phản; mép sau sàn của hai nền là đường thẳng cứng; viền Rương Giả hơi răng cưa. Bản quyền: soát bằng mắt chưa thấy dấu hiệu trùng, chưa chạy rà đầy đủ.

### 2026-11-28 — Adventure: sửa bảng tên quái trong trận
✅ Bảng cao bất thường: bảng bị kéo giãn trong lưới khi phần kéo xuống (`--unit-air`) lớn hơn chính nó → `align-self: end`. Bảng quái to trôi lên thanh lượt hoặc ra ngoài màn → không vượt mép trên sân (`plate-drop`, đọc chiều cao sân bằng `cqh`). Pha 2 của trùm lấy đỉnh từ hình của chính nó (`art_extents.json` đo thêm 3 hình pha 2; tỷ lệ thân vẫn theo pha 1). Bảng quái được rộng tới 14rem để tên không bị cắt.
🧪 Đo và chụp 5 trận Biển trên save tạm ở 1600×900; một phần số trận ở 1280×640 và 1024×640: bảng cao 43–45 px, không cắt tên, không đè thanh lượt, 0 lỗi trang.
⚠️ Màn thấp: bảng của quái cỡ lớn đè lên đỉnh hình; hình Rương Giả vẫn bị thanh lượt che một phần (do cỡ bậc, 090). Ở 1024×640 biểu tượng ý định của một con có thể đè mép bảng con bên cạnh. Chưa xem: trùm Rừng, Núi, Tàn Tích, lúc đang nhắm mục tiêu.

### 2026-11-28 — Adventure bước D: prompt Codex cho bài thử map 2D
✅ `art_inbox/.codex/map-2d/PROMPT.md` (ngoài git) cùng sơ đồ khối 48 × 27 ô, tranh Rừng Sâu hiện tại và ảnh chụp cỡ đội. Hai chặng: 3 phương án tranh chuẩn → chủ dự án chọn → bộ asset thử kèm `ho-so.json` và ảnh dựng lại.
⚠️ Tự quyết: góc thử rộng 48 × 27 ô (khoảng 1,5 màn), sân canh 17 × 10 ô, cổng vòm đặt trên nhánh đường đi lên. Chưa chạy trên Codex. Chưa viết code dựng map 2D.

### 2026-11-28 — Chủ dự án duyệt cổng A (089) và bước C (sơ đồ canh giữ)
✅ Decision 089 chuyển sang đã duyệt (bỏ số cỡ cũ, phạm vi gồm Rừng, Núi, Biển); 1.3 và 1.4 giữ như đang chạy. Sơ đồ canh giữ duyệt cả 6 mục, Thác Rêu chọn Heo Rừng Gai (decision 093). Chỉ sửa tài liệu.
⚠️ Các mục "Chưa kiểm" của 089 (rà bản quyền đầy đủ, FPS, bản desktop, màn thấp) vẫn chưa làm. Cổng cỡ quái bước B (090) chưa được nói tới.
⏭️ Bước D: cần tranh chuẩn góc thử Rừng Sâu và bộ ảnh thử (Codex vẽ). Bước E còn mảnh nguyên tố.

### 2026-11-28 — Adventure: đưa art Biển vào game (8 quái, 2 sân trận)
✅ Chủ dự án duyệt gói Biển. Nhập `reef_crab`, `salt_gull`, `coral_eel`, `drift_jelly`, `brine_wraith`, `shell_knight`, `mimic_coast` (id art mới `enemy_mimic_coast`), `abyss_kraken` hai pha (`enemy_abyss_kraken_p2`, `phases` trong `battle_fx.json`); sân `bg_battle_coast`, `bg_battle_coast_boss`. 112 dòng manifest. Rig mượn: Bọ Giáp (cua, ốc), Chim Sẻ Sấm (mòng), `tide_wraith` (lươn, sứa, hồn nước), Rương Giả Rừng, Cổ Thụ (trùm).
🧪 `npm run check` xanh (213 file, 2680 test). Chụp trong game trên save tạm 1600×900: 5 trận (3 trận phủ đủ 7 quái, trùm pha 1 và pha 2) có vài khung Tự động, và 3 cảnh map 2D; 0 lỗi trang. Save pha 2 đặt tay `phase` và máu trùm. Công cụ chụp ở `art_inbox/.tools/sea/` (ngoài git).
⚠️ Chưa thấy trong ảnh chụp: chuyển pha khi đánh thật, tư thế thắng, gục của phần lớn quái (có thấy Sứa Trôi gục). Chưa kiểm: màn thấp, desktop đã đóng gói, FPS, rà bản quyền đầy đủ. Bảng tên: che đỉnh xúc tu trùm pha 2; của Rương Giả Biển nằm sát đỉnh màn, bị thanh lượt đè và cắt chữ. Một số bảng tên quái cao hơn bình thường (chưa tìm nguyên nhân).
⏭️ Chủ dự án chơi thử. Còn khu Tàn Tích (bước A2).

### 2026-11-28 — Soát ảnh gói Biển (Claude, chưa nhập vào game)
✅ 2 nền và 69 PNG: đúng cỡ khung, đường chân khung đứng đúng, không khung nào chạm mép, trùm rộng tối đa 1,42 lần cao. Đã xem bảng tư thế 8 quái, hai pha trùm trên sân trùm (hai bóng dáng khác rõ).
⚠️ Đề nghị vẽ lại 2 khung: `shell_knight_corr_ko` (gần như giống idle, không đọc ra là gục); `abyss_kraken_corr_p2_cast` (hai xúc tu khép thành hình trái tim, lòng bị tô đặc bằng xoáy nước). Nhẹ, kiểm lại trong game: viền răng cưa ở Hiệp Sĩ Vỏ Ốc và Rương Giả Biển; Sứa Trôi nhạt trên sân thường; đầu trùm pha 2 nhỏ hơn pha 1. Bản quyền: soát bằng mắt chưa thấy dấu hiệu trùng, chưa chạy rà đầy đủ.
✅ Codex vẽ lại 2 khung (12:59), các file khác trong `cat/` không đổi. Claude kiểm lại: cả hai đạt. (Ước lệch đế 30 px của khung cast pha 2 là sai: đo theo lõi tinh thể thì gần trùng idle.)
⏭️ Khi nhập: quái Biển chưa có rig (mượn bằng `rigFrom`, thêm manifest); Rương Giả Biển đang dùng chung `enemy_mimic`, cần id art riêng.

### 2026-11-28 — Adventure bước E: so sách rương với kinh nghiệm đánh trận
✅ `scripts/measure/adventureXp.ts` (script riêng, chưa gộp vào `sim:adventure`) và mục 3b của `docs/ADVENTURE_REWARD_DRAFT.md`. Chỉ đo và tài liệu, không đổi dữ liệu game.
⚠️ Dọn sạch 4 khu: đánh trận 3.146 mỗi thú, sách đang có thêm 22.700, đội tới cấp 19,7; sách rương bản nháp đẩy lên 21,7, hết Rừng ở 12,3 (trần khu 10). Đề xuất sách nhẹ (5.085, hơn hiện tại khoảng 0,5 cấp). Rương Gỗ đang chạy có sách nhỏ, khác mục 1 bản nháp.
⏭️ Chủ dự án chọn **sách nhẹ** (Cổ Đại một sách nhỏ, Vàng 35%, Bạc không). Chưa đưa vào game. Sau đó chốt thêm: số rương Gọn, đợt đầu không Huyền thoại, nâng bậc rương cũ, rương Gỗ giữ sách (decision 092). Mảnh nguyên tố vẫn chưa làm.

### 2026-11-28 — Nhận bàn giao trên máy mới
✅ `npm run check` xanh (213 file, 2680 test). Gói quái đã chép nằm ở `art_inbox/.codex/sobi-monsters/`; thêm junction `art_inbox/.codex/monsters` trỏ sang để công cụ nhập đọc đúng đường dẫn. Máy này không có lệnh `python`, dùng `py` (Python 3.14, Pillow 13).
✅ Codex vẽ xong gói Biển (báo cáo `bao-cao/03-bien.md`, 12:15): 2 nền, 69 PNG của 8 quái, tự chấm. Claude chưa soát ảnh, chưa nhập vào game.

### 2026-11-28 — Bàn giao sang máy khác
✅ Ghi chú `docs/HANDOFF_2026-11-28.md`. Codex khu Biển: xong 2 nền và 3 / 8 quái (Cua Rạn, Mòng Biển Muối, Lươn San Hô); Sứa Trôi thiếu ko và victory do hết hạn mức; còn Hồn Nước Mặn, Hiệp Sĩ Vỏ Ốc, Rương Giả Biển, Bạch Tuộc Vực Thẳm. Chưa soát ảnh, chưa vào game.
⚠️ Việc dở của phiên khác (Cloud, Garden, Aquarium, Admin) được commit riêng dạng `wip`. `art_inbox/` không có trong git, phải chép tay.

### 2026-11-28 — Adventure: bản thảo bước C (sơ đồ canh giữ, quy cách map 2D) và số nháp rương (bước E)
✅ `docs/ADVENTURE_GUARD_BLUEPRINT.md` (kèm 4 sơ đồ ở `docs/adventure_blueprint/`), `docs/ADVENTURE_REWARD_DRAFT.md`; prompt Codex khu Biển `art_inbox/.codex/monsters/PROMPT-BIEN.md` (ngoài git). Chỉ tài liệu, không đổi code hay dữ liệu.
⚠️ Số rương và tiền chưa so với kinh nghiệm đánh trận; mảnh nguyên tố chưa vào phần E.
⏭️ Chờ chủ dự án: chơi thử (bước A, B), duyệt hai bản thảo. Bước D cần tranh chuẩn và bộ asset thử.

### 2026-11-28 — Adventure: quái trên map đứng dáng idle; bấm Space mới vào trận
✅ Ảnh quái trên map lấy từ tư thế idle thay cho prowl (19 ảnh, đo lại `art_extents.json`; decision 089). Đi vào vùng chạm không còn tự vào trận: hiện gợi ý "Giao chiến: <tên>", bấm Space / E mới đánh (decision 091). Không đổi save, luật trận.
🧪 `npm run check` xanh. Thử trên save tạm với Sói Đêm: đi xuyên không vào trận, Space vào trận, bỏ chạy không tự vào lại.
⚠️ Chưa thử trong game: Rương Giả, quái ngủ, trùm. Người chơi giờ đi ngang qua được mọi nhóm; đứng sát thì người dẫn đội có thể che quái nhỏ.

### 2026-11-28 — Adventure: bước B, cỡ quái theo bậc vào game (decision 090)
✅ Cỡ trên map và trong trận tính theo bậc nhóm từ số đo ảnh (`art_extents.json`, `logic/foeSizes.ts`); bỏ `giant`, `battleScale`, `mapScale`, `mapReach`. Chỉ đầu đàn mang cỡ bậc. Đội trên map 2,45 / 1,55 ô ở cả hai bộ vẽ. Vùng chạm Trùm Phụ, Trùm, Kỳ Dị theo bề ngang hình; bốn nhóm có `reach` riêng.
🧪 `npm run check` xanh (212 file, 2678 test). Chụp trên save tạm: bãi 6 bậc và đội đang đi (3D), Cổ Thụ trên map thật, map 2D Núi (Trùm, Trùm Phụ, Kỳ Dị, Tinh Anh), trận đủ năm cỡ ở 1600×900, Cổ Thụ + 3 quái ở 1600×900 và 1280×600, 0 lỗi trang. Hai lượt chụp cuối dùng map sửa tạm, đã khôi phục.
⚠️ Cảnh 3 quái đi kèm trùm (phép thử, game hiện tối đa 1): bảng tên che hai con phía sau; màn thấp bảng tên trùm bị thanh lượt che. Cỡ 7,5 ô chật trên map cũ. Chưa chụp: Vết Nứt, Biển, Tàn Tích, bản desktop, FPS.
⏭️ Chủ dự án chơi thử (bước A và cổng bước B).

### 2026-11-28 — Adventure: chốt cỡ đội trên map ×1,25
✅ Chủ dự án chốt phóng nhân vật và heo đi theo ×1,25 (2,45 và 1,55 ô), chọn từ ảnh chụp trong game. Ghi ở `docs/ADVENTURE_UPDATE_PLAN.md` mục 8.3.
⏭️ Chưa đưa vào game (bước B).

### 2026-11-28 — Adventure: chốt hai thang cỡ 6 bậc
✅ Chủ dự án chốt thang trong trận (1,1 · 1,4 · 1,8 · 2,3 · 3,0 lần heo) và trên map phương án C (2,2 · 2,85 · 3,65 · 4,75 · 7,5 ô), mốc là Cổ Thụ. Số ghi ở `docs/ADVENTURE_UPDATE_PLAN.md` mục 8.3.
⏭️ Cỡ trong game CHƯA đổi (bước B).

### 2026-11-28 — Adventure: duyệt lộ trình gộp với chuẩn bậc quái
✅ Chủ dự án duyệt `docs/ADVENTURE_UPDATE_PLAN.md` mục 8 (thay mục 4): chuẩn cỡ 6 bậc làm trước; dời quái và phong ấn làm cùng map 2D; đường tới Biển giữ mở, Trùm Phụ Thác Rêu và Đầm Sương canh kho trong map. Chỉ sửa tài liệu.
⏭️ Bước A (chơi thử Rừng và Núi, duyệt nét quái và sân trận) chờ chủ dự án; bước B bắt đầu sau đó.

### 2026-11-27 — Adventure: đưa art Núi vào game (8 quái, 2 sân trận)
✅ Nhập `rock_beetle`, `cliff_hawk`, `lava_newt`, `snow_goat`, `ore_golem`, `thunder_ram`, `mimic_mountain` (id art mới `enemy_mimic_mountain`), cỡ trận 1,25–1,45; sân `bg_battle_mountain`, `bg_battle_mountain_boss`. Công cụ nhập có thêm `moves`: chu kỳ bay của Ưng Vách Đá dùng tư thế victory, idle, prowl; công cụ từ chối nếu rig còn tư thế dùng ảnh cũ.
✅ Dê Tuyết: ảnh cắt của Codex còn mảng nền xám kẹt giữa lông; đã lọc, ghi riêng ở `ket-qua/02/snow_goat/cat-sach/` (viền còn hơi răng cưa).
✅ Rồng Dung Nham nhập hai pha (`enemy_magma_drake`, art mới `enemy_magma_drake_p2`): `giant`, đổi hình ở pha 2, `mapScale` 1,6, `mapReach` 0,45. Sửa: bản map 2D cổ điển trước đây bỏ qua `mapScale`.
⚠️ Bản quyền (048): rồng đỏ, cánh dơi, lửa ở chóp đuôi gợi một nhân vật có bản quyền. Đã báo rủi ro; **chủ dự án quyết giữ đuôi lửa** (2026-11-27) sau khi xem bản đuôi đá bazan (`magma_drake_v2`, không dùng). Khi rà theo `docs/IP_AUDIT_PROMPT.md` vẫn phải nêu mục này.
🧪 `npm run check` xanh (2669 test). Chụp trên save tạm 1600×900: 8 quái vào trận, rồng sang pha 2, 0 lỗi trang. Chưa kiểm: gục và thắng, màn thấp, desktop, FPS, rà bản quyền đầy đủ. Một khung chụp giữa trận không thấy Người Đá (chưa tìm nguyên nhân). Cổng 1A (Rừng) vẫn chờ duyệt.

### 2026-11-27 — Adventure: bản thảo decision 089 (quái tha hóa, sân trận mới)
📁 `docs/decisions/089-quai-tha-hoa-va-san-tran-moi.md`: thay một phần 082, 086 ở khu Rừng; ghi chú ở đầu hai trang cũ.
👉 Chủ dự án duyệt 4 điểm ở mục "Chờ duyệt" (cổng 1A, sau khi chơi thử).

### 2026-11-27 — Adventure: sửa vùng chạm Cổ Thụ trên map
✅ Quái trên map không chặn đường, chỉ có vùng chạm 34 px nên đội đi sâu vào bộ rễ mới vào trận. Thêm `creatures.<art>.mapReach` (`battle_fx.json`, Cổ Thụ 0,6): vùng chạm bầu dục, ngang theo bộ rễ (trùm 3,8 ô, trùm phụ 3,1 ô), sâu 1,5 ô; cảnh và luật dùng chung `inTouch` (`logic/touch.ts`). Quái khác giữ nguyên. Không đổi map, save.
🧪 Test mới: điểm xuất phát, điểm đến nằm ngoài vùng chạm; đi vòng vẫn đứng cạnh được mọi vật và tới được mọi nhóm khác. Chụp trên save tạm: trùm Lõi Rừng và trùm phụ Thác Rêu, đội dừng ở đầu rễ.
⚠️ Chờ chủ dự án chơi thử. Mới chụp hướng đông; đi phía sau cây (cách hơn 1,5 ô) vẫn bị cây che như trước.

### 2026-11-27 — Adventure: đủ quái cũ khu Rừng (Cáo Lửa, Ếch Sương, Heo Rừng Gai, Rương Giả Rừng)
✅ 10/10 quái cũ Rừng dùng art tha hóa. Cỡ trong trận: Cáo 1,35; Ếch 1,25; Heo Rừng 1,45; Rương Giả 1,35. `enemy_mimic_forest` có id art riêng (manifest, rig dựng từ rig Heo Rừng Gai); 3 khu kia vẫn dùng `enemy_mimic`. Không đổi id quái, save, gameplay.
🧪 Chơi trên save tạm 1600×900: 4 trận (mỗi con một trận), 0 lỗi trang.
⚠️ Chờ chủ dự án duyệt. Chưa xem tư thế gục, thắng trong trận; chưa chụp màn thấp, đo FPS, thử desktop. Còn của đợt 1A: va chạm Cổ Thụ trên map, decision thay 082 / 086, lá bay và đốm vàng nếu chủ dự án muốn.

### 2026-11-27 — Adventure: 4 quái Rừng mới vào game (Rêu Con, Mầm Gai, Chim Sẻ Sấm, Sói Đầu Đàn)
✅ 32 khung Codex đạt; nhập bằng `scripts/art/monsters/` (giữ nguyên id). Cỡ trong trận: Rêu Con 1,15; Mầm Gai 1,15; Chim Sẻ 1,2; Sói Đầu Đàn giữ 1,45 (không còn là cỡ tạm).
🧪 Chơi trên save tạm 1600×900: trận hỗn hợp, cặp Rêu Con, Sói Đầu Đàn, trận Cổ Thụ kèm Mầm Gai; 0 lỗi trang.
⚠️ Chờ chủ dự án duyệt. Chưa xem hết mọi tư thế trong trận (ko, victory), màn thấp, FPS, desktop. Vùng va chạm Cổ Thụ trên map chưa sửa. Còn lại của Rừng: Cáo Lửa, Ếch Sương, Heo Rừng Gai, Rương Giả.

### 2026-11-27 — Adventure: công cụ nhập quái hàng loạt (đợt 1A)
✅ `scripts/art/monsters/` (`import_monsters.py` + `monsters.json`, README) thay script thử `trial/apply.py`: kiểm thiếu khung trước, ghi rig, 6 khung trận, ảnh map; giữ nguyên id.
🧪 Nhập lại Sói Đêm, Cổ Thụ (2 pha): file trong `content/`, `public/` không đổi so với bản đang dùng.
⚠️ Chưa thử với quái mới (chờ Codex vẽ tư thế). Rương Giả Rừng chưa nhập được: 4 khu dùng chung `enemy_mimic`, chưa có rig; cần id art riêng. Mẫu Codex đợt Rừng (4 thanh tẩy, 5 MASTER) chờ chủ dự án duyệt.

### 2026-11-27 — Adventure: nền trận Rừng (đợt 1A của `docs/ADVENTURE_UPDATE_PLAN.md`)
✅ Hai nền Codex gói A vào game: `bg_battle_forest` (trận thường), `bg_battle_forest_boss` (trận trùm vùng). `zones.json` thêm `arena {normal, boss, maps?}`; chọn sân ở `logic/arena.ts`. Bảng thưởng sau trận giữ sân; đi map, thẻ khu, tổng kết vẫn dùng `backdrop`. Khu chưa khai `arena` và Vết Nứt giữ như cũ. Không đổi save, id cũ, gameplay.
🧪 `npm run check` xanh trên riêng phần được commit (2659 test); chơi trên save tạm 1600×900: trận sói và trận Cổ Thụ (hai pha, bảng thưởng), 0 lỗi trang. Ảnh: `art_inbox/.codex/monsters/nen/bao-cao/trong-game/`.
➕ Chủ dự án thấy Sói Đêm nhỏ hơn heo: thêm `creatures.<art>.battleScale` (`battle_fx.json`), Sói Đêm 1,45; thanh tên hạ theo. Sói Đầu Đàn 1,45 (tạm, art cũ; căn lại khi có ảnh mới) để lớn hơn sói thường đi cùng.
⚠️ Lá bay và đốm vàng của không khí Rừng chưa chỉnh theo nền u tối. Chưa chụp màn thấp, chưa đo FPS, chưa thử desktop. Biến thể `thuong-2` chưa làm. Chưa có decision thay 086.

### 2026-11-27 — Adventure: thử art quái tha hóa trong game (Sói Đêm, Cổ Thụ)
✅ Bộ prompt vẽ lại 81 quái (`art_inbox/.codex/monsters/`, ngoài git); Codex vẽ gói 00, chủ dự án duyệt Sói Đêm + Cổ Thụ. Thử vào game, giữ nguyên id: ảnh map, 6 `cb_*`, 6 ảnh skin rig, 2 rig JSON, cỡ riêng Cổ Thụ trong `_adventure.scss` (đánh dấu `TRIAL`).
↩️ Hoàn tác: `python art_inbox/.codex/monsters/trial/apply.py --restore`.
↪️ Pha lê và vết nứt tím phủ thêm (decision 045): chủ dự án chọn giữ nguyên, cả trên art mới.
🧪 `npm run check` xanh (2663 test); chơi game thật trên save tạm (map + trận trùm + trận sói), 0 lỗi trang.
➕ Trùm đổi hình theo pha: `creatures.<art>.phases` / `giant` / `mapScale` trong `battle_fx.json`; id mới `enemy_old_treant_p2` (rig, `cb_*`, ảnh); đổi đúng lúc mốc pha, giữ tư thế biến hình 900 ms (`ui/battlePhase.ts`, test `battlePhase.test.ts`); trùm lớn to hơn trên map, quái đi cùng đứng ra mép phải. `npm run check` xanh (2667 test).
↩️ `--restore` trả ảnh / rig / `battle_fx.json` cũ (tắt pha 2, cỡ lớn); code và file pha 2 còn lại, không dùng.
⚠️ Chưa chụp màn thấp ≤ 760 px, bản 2D cổ điển (chưa phóng to ở đó), chưa đo FPS, chưa thử bản desktop. Chưa có decision thay 082. Chủ dự án giữ đá tím / vết nứt phủ thêm. Prompt nền trận tha hóa: `art_inbox/.codex/monsters/PROMPT-NEN-TRAN.md`.

### 2026-11-27 — Hiệu ứng môi trường, thời tiết, phản hồi và không khí khu (fx-polish)

✅ Nâng thẩm mỹ mọi hiệu ứng không phải skill trận theo nguyên tắc của chuẩn VFX skill, rồi làm nhẹ lại theo phản hồi chủ dự án. Điểm reviewer (TRƯỚC → SAU, thước ambient 5×2): mùa Farm 5 → 8 (3 lớp sâu, cánh/lá lật, gió); thời tiết + trời đêm 4 → 8 rồi U2b nhẹ nhàng 7 (mưa thưa, tuyết nhẹ, sương mù nhạt bằng giảm tương phản; tuyết mùa giảm ½ khi trời tuyết; API `host.weatherScope`); phản hồi thao tác Farm 5 → 9 (công thức riêng từng loại); Garden/Cloud/nâng bậc 4 → 7,5; Aquarium 3 → 7 (mưa chỉ trên mặt nước, nơi sâu không thời tiết, gợn nhiều vòng, cột trăng); Sảnh 3 → 7 (bỏ hạt vuông, đài phun, sao cổng, đèn thở, mây 3 dải); Adventure 4 → 7 (nền trận hạt có hình 2 dải, tìm chỗ bí mật 4 pha không che mặt). Mọi hiệu ứng theo Mức hiệu ứng (off 0, light ≈ ½) và Giảm chuyển động. Không đụng 134 skill trận, gameplay, save, content.
📁 `src/ui/world/fxTextures.ts`, `fxLevel.ts`, `piecePlayer.ts`, `worldBursts.ts`, `upgradeSequence.ts`; `src/areas/farm/scene/fx/` (season*, burst*), `prefabs/NightSky.ts`; `src/ui/live/skyLayer.ts`, `skyLook.ts`, `src/styles/features/_skyweather.scss`; `src/areas/{garden,cloud,aquarium,plaza}/scene/*Fx*`; `src/areas/adventure/scene/battleAmbient*.ts`, `mapVfx.ts`, `secretFx.ts`; công cụ chụp `scripts/capture/fxShots.ts` + hook dev `src/app/devFx.ts`. Sổ vòng lặp `docs/agent-loop/fx-polish/` (design §G = phản hồi chủ dự án).
🧪 `npm run check` xanh (206 file, 2627 test). FPS rAF khi máy rảnh ~60, p95 16,8 ms mọi cảnh đo. Ảnh trước/sau `art_inbox/fx_polish/compare/` (U1–U7), toàn bộ ảnh + báo cáo từng vòng ở `art_inbox/fx_polish/`, `art_inbox/agent-loop/fx-polish/`.
⚠️ Tự quyết: thời tiết giữ một lớp DOM chung cho mọi khu (không vẽ trùng lớp Phaser); trần "nhẹ nhàng" §G.1 do Chỉ đạo đặt; nới tiêu chí nền trận (có tranh nền khu nên hạt chỉ cần đúng chất, đọc ở cỡ đầy đủ). Còn yếu: mưa và sương rất nhẹ (khó thấy ở ảnh thu nhỏ), giọt đài phun Sảnh nhạt, gợn mưa Aquarium nhỏ, cột trăng Aquarium mảnh. Lặp seed của công cụ chụp chưa đạt. Hook chụp nền trận hiện nhầm tranh nền (B1/B2) — chỉ ảnh hưởng công cụ.
👉 Chủ dự án xem các tấm `art_inbox/fx_polish/compare/*.jpg` và chơi thử: Farm bốn mùa + mưa/tuyết/sương, Aquarium nơi có mặt nước và đáy vực khi mưa, Sảnh ngày/đêm, nâng bậc Cloud/Garden, trận Adventure.

### 2026-11-26 — Adventure: Sổ tay khám phá (bảng kỹ năng)

✅ Skill quái chỉ mở khi đã gặp một quái dùng nó trong trận (danh sách skill hoặc pha trùm); chưa gặp thì node "???" (hình mờ + dấu ?), bấm vào hiện gợi ý vùng có quái đó. Skill bạn đồng hành đang dùng được (ô dòng đã mở theo cấp, tuyệt kỹ, nút cây class đã mở) có dấu ✓ "Đội đã có". Cột lọc thêm mục "Sưu tập": thanh "Đã khám phá x/44 kỹ năng quái", lọc "Đội đã có" / "Chưa gặp"; số đếm mọi lựa chọn theo tab đang mở.
📁 Save: slice Adventure **v8 → v9** thêm `metFoes` (`logic/state.ts`, `migrateAdventure8to9`), ghi khi vào trận ở `engage` (kể cả thắng nhanh), Khe Nứt (`riftNext`), Đi nhanh (`sweepZone`) qua `meetFoes` (`actions/trip.ts`). UI: `skillDiscovery.ts`, `skillBookKit.ts`, `skillBookFilters.ts`, `skillBookView.ts`.
⚠️ Tự quyết: save cũ (trước v9) coi như đã gặp mọi quái ở khu đã đi qua (có vùng đã thấy trên bản đồ), đã thắp cổng hoặc vùng đã hạ trùm — để người đang chơi không thấy sổ tay trống. Skill dòng / class luôn hiện (chỉ skill quái bị ẩn). 4 skill quái chưa gắn quái nào (decision 060) sẽ hiện "Chưa có quái nào ở các vùng dùng kỹ năng này".
🧪 `npm run check` xanh (2559 test; thêm `tests/unit/skillDiscovery.test.ts`; test save thật `adventure-slice-v2-real.json` chạy tới v9 và có đủ quái ở khu đã thắp cổng); sandbox 1280×720: save v8 tải lên thành v9, tab Quái hiện 44 node "???", gợi ý vùng đúng.
👉 Chủ dự án chơi thử: đánh một trận rồi mở Bảng kỹ năng xem skill quái mở ra.

### 2026-11-26 — Adventure: Bảng kỹ năng ở Trại + tab Cây kỹ năng ở admin

✅ Nút "Bảng kỹ năng" cạnh "Cửa hàng & Lò Rèn" mở popup cỡ L: tab Tất cả / Dòng / Class / Quái, cột lọc nguyên tố (ô icon), cấp bậc, class (lưới thẳng hàng, ✓ ở góc khi chọn); giữa là **cây node** — dòng theo cấp mở (Cấp 1 → 10 → 20 → Tuyệt kỹ, loài thay ô nối ngang nét đứt), cây class 3 tầng (đường nối = điều kiện mở), kỹ năng quái theo nguyên tố và bậc; node tròn có hình + tên, bấm hiện chi tiết ở cột phải. Node không khớp lọc mờ đi, cây không còn gì thì ẩn. Chỉ cây và chi tiết cuộn, thanh cuộn mảnh và mờ. Admin "Dữ liệu chiến đấu" thêm tab Cây kỹ năng (`#/combat-db/tree`): 4 cây class dạng đồ thị, 9 dòng (ô 1–4 + Tuyệt kỹ, loài thay ô), kỹ năng quái theo nguyên tố; bấm nút mở bảng chi tiết sẵn có.
📁 `src/areas/adventure/ui/skillBookVm.ts` (dùng chung), `skillBookView.ts`, `src/styles/features/_skillbook.scss`, `tools/admin/skillTree.ts` + `.css`, i18n vi/en `adventure.skillBook`.
⚠️ Tự quyết: "Cấp bậc" = sức mạnh một lần dùng (power × số đòn): Hỗ trợ (không sát thương), Bậc 1 < 0,9, Bậc 2 < 1,4, Bậc 3 ≥ 1,4, Tuyệt kỹ — cùng ngưỡng bậc lực của chuẩn animation. Lọc class chỉ giữ kỹ năng trong cây class đó. Bảng hiện cả kỹ năng quái. Không đổi gameplay / content.
🧪 `npm run check` xanh (2549 test, thêm `tests/unit/skillBookVm.test.ts`); sandbox 1280×720 và 1600×900; admin 1600×900 lọc Lửa + Bậc 3, bấm nút mở chi tiết.
👉 Chủ dự án xem popup ở Trại Phiêu Lưu và tab admin; chưa chụp ở cỡ chữ "Rất lớn" / tiếng Anh.

### 2026-11-26 — Farm: 60 giống còn lại

✅ Vẽ lại 60 ảnh đứng và dẫn xuất 120 khung ngủ/thức. Giữ chi tiết trên kính, mặt nạ và mắt máy. Đã đồng bộ 87 giống đang có cảnh sử dụng, gồm năm giống lai. Hai ảnh biến thể v3 còn lưu riêng trong manifest.
🧪 Sandbox 1600×900, kiểm từng nhóm mặt, chân và chuyển trạng thái, đủ số giống tại mỗi cảnh. Ảnh ở `art_inbox/.codex/redo/farm-07-heo/`.

### 2026-11-26 — Farm: năm giống lai

✅ Thay ảnh giữ chỗ của Heo Nấm, Đom Đóm, Mây, San Hô và Cực Quang. Dẫn xuất khung ngủ và thức, chuyển năm dòng manifest sang production. Decision 077 ghi các thiết kế để chủ dự án xem.
🧪 Sandbox 1600×900, so với ảnh giữ chỗ ở ba trạng thái và bấm ảnh heo mở bảng chi tiết. Ảnh ở `art_inbox/.codex/redo/farm-08-heo-moi/bao-cao/`.

### 2026-11-26 — Farm: giống cơ bản, động vật và thu hoạch

✅ Vẽ lại ảnh đứng cho 18 giống và dẫn xuất khung ngủ, thức. Điều chỉnh vùng mí của Heo Cánh Cụt, Heo Hổ, Heo Gấu Trúc, Heo Ngư Dân và Heo Dâu để giữ chi tiết khuôn mặt.
🧪 Sandbox 1600×900, đủ ba trạng thái tại từng nhóm sáu giống. Ảnh đối chiếu ở `art_inbox/.codex/redo/farm-07-heo/`.

### 2026-11-26 — Farm: bốn giống heo mẫu

✅ Vẽ ảnh đứng mới cho Hồng Đất, Heo Đen, Hiệp Sĩ và Sọc Dưa. Dẫn xuất khung ngủ và thức từ ảnh đứng. Chọn mẫu thử ở decision 076.
🧪 Sandbox 1600×900, xem mặt và chân ở cảnh đêm và ngày, chụp lúc thức dậy và bấm heo mở bảng chi tiết. Ảnh ở `art_inbox/.codex/redo/farm-06-heo-thu/bao-cao/`.

### 2026-11-26 — Farm: đạo cụ và cảnh vườn

✅ Vẽ lại 60 ảnh của 12 đạo cụ gồm bản gốc và bốn mùa. Dời 14 điểm trang trí che công trình, hộp quà hoặc dính vào khay nút. Bóng ngắn của đạo cụ cập nhật theo mùa và chỗ đặt.
🧪 Sandbox 1600×900, kiểm ba chỗ đặt, bốn mùa, ảnh gốc và thao tác cất, đặt, dời hàng rào. Ảnh ở `art_inbox/.codex/redo/farm-04-05-dao-cu/bao-cao/`.

### 2026-11-26 — Farm: máng ăn và vũng bùn

✅ Thay ba ảnh máng chung dáng và đổi mức bắp, làm nhẹ viền vũng bùn. Máng có bóng theo chân và cập nhật khi đổi mức. Dời cụm đá ra khỏi chân máng và biển giếng.
🧪 Sandbox 1600×900, kiểm ba mức và bấm trực tiếp để đổ từ cạn lên đầy. Ảnh ở `art_inbox/.codex/redo/farm-03-mang/bao-cao/`.

### 2026-11-26 — Farm: công trình qua bốn mùa

✅ Vẽ lại 25 ảnh gồm công trình gốc, cối xay và các biến thể mùa. Giữ bảng đơn gốc dùng chung với Sảnh. Bóng tiếp đất bám theo chân và cập nhật khi công trình đổi ảnh theo mùa.
🧪 Sandbox 1600×900, kiểm chuồng, kho, giếng, cửa hàng và bảng đơn trong cả bốn mùa và khi dùng ảnh mặc định. Ảnh ở `art_inbox/.codex/redo/farm-02-cong-trinh/bao-cao/`.

### 2026-11-26 — Farm: vị trí cối xay

✅ Dời vị trí trái ra đồi sau hàng rào và vị trí phải xuống khoảng sân. Giảm cỡ ở đồi để hợp phối cảnh. Chuồng Heo và Cửa Hàng đều thấy trọn mặt trước.
🧪 Ảnh đối chiếu 1600×900 và thao tác mở từ Farm ở `art_inbox/.codex/redo/farm-01-bo-cuc/bao-cao/`.

### 2026-11-26 — Sảnh: logo, biểu tượng khu và giao diện

✅ Sơn lại 13 ảnh, gồm năm biểu tượng khu, nút chung, sao, logo và khóa đã chuyển production. Giữ giữa logo trống cho chữ của game.
🧪 Sandbox 1600×900, mở/khóa cổng, khay và biển, các nút Bộ sưu tập, Menu, Vật phẩm, Túi đồ Aquarium. Ảnh ở `art_inbox/.codex/redo/sanh-05-giao-dien/`, decision 075. Kiểm khóa trên bản đồ Adventure theo đợt khu đó.

### 2026-11-26 — Sảnh: bướm, cừu và linh vật

✅ Vẽ lại sáu màu bướm, cừu và hình đại diện Sobi. Dời cừu từ sau biển Farm ra khoảng cỏ bên trên biển. Giữ nhịp bay, cỡ HUD và hình mây gắn với linh vật.
🧪 Sandbox 1600×900, dải bướm và cừu, phóng phần avatar và logo. Dùng decision 074. Ảnh ở `art_inbox/.codex/redo/sanh-04-sinh-vat/`.

### 2026-11-26 — Sảnh và Cloud: mây trôi

✅ Vẽ lại bảy đám mây theo hình cũ, làm mép mịn và hạ độ tương phản để hòa nền. Năm ảnh dùng chung ở Cloud qua mây nền và màn đổi tầng.
🧪 Sandbox 1600×900, chụp dải mây trôi trên Sảnh, Cloud và khi chuyển tầng Cloud. Ảnh đối chiếu ở `art_inbox/.codex/redo/sanh-03-may/`.

### 2026-11-26 — Sảnh: nhà, đài phun và đạo cụ

✅ Sơn lại 11 ảnh ở Sảnh theo nét mềm. Bỏ đế cỏ và bóng vẽ sẵn khỏi nhà, đài phun, bảng đơn hàng, cây, ghế và chậu. Nét chân, vị trí tia nước và đèn giữ cùng bố cục.
🧪 Sandbox 1600×900, đối chiếu ngày và tối, mở bảng đơn hàng và xem chuyển động nước, ánh đèn. Ảnh ở `art_inbox/.codex/redo/sanh-02-dao-cu/`.

### 2026-11-26 — Sảnh: năm cổng và biển tên

✅ Vẽ lại năm cổng và biển. Bỏ đế giả của cổng, thêm bóng ngắn theo chân. Dời biển Aquarium từ (x 0,243 và y 0,767) tới (x 0,335 và y 0,741) theo kích thước thiết kế để trên bờ và tách khỏi bể.
🧪 Sandbox 1600×900, thử năm cổng ở trạng thái mở, khóa, rê chuột và ánh sáng tối. Ảnh ở `art_inbox/.codex/redo/sanh-01-cong/`.

### 2026-11-26 — Aquarium: icon điều khiển và thức ăn

✅ Đồng bộ bảy biểu tượng ở khay nuôi, menu và cửa hàng. Chọn thử trên bốn icon, ghi decision 073.
🧪 Sandbox 1600×900, kiểm trạng thái sáng/khóa, mở Túi cá, Bể cá, Sinh sản và Tiệm cá. So ở cỡ hiển thị và phóng gần trong `art_inbox/.codex/redo/aquarium-07-icon/`.

### 2026-11-26 — Aquarium: cần câu, ngọc và máy chăm bể

✅ Cập nhật chín ảnh gồm cần và phao liền ảnh, trứng, vảy, hai cụm ngọc, hai icon vật phẩm và hai tàu ngầm. Giữ điểm cắt chuyển động của phao 150×172 trên canvas 200×300. Bỏ đế cỏ của cụm ngọc.
🧪 Sandbox 1600×900, có ảnh các khung phao, tàu cho ăn và thay nước, trứng, vảy và Túi đồ. Ảnh ở `art_inbox/.codex/redo/aquarium-04-06/`.

### 2026-11-26 — Aquarium: 25 loài cá và icon Túi cá

✅ Vẽ lại 25 dáng theo quyết định 072, giữ hướng phải, khung 192×120 và nhịp bơi hiện hành. Dẫn xuất 25 icon Túi cá từ dáng mới. Bộ tranh bơi Betta lấy từ ba khung rig, chuyển sang đợt xử lý rig Adventure cùng tranh nghỉ và icon Betta.
🧪 Sandbox 1600×900, xem bơi, thẻ cá, cá non, trưởng thành và icon trong Túi cá ở cấp 2–5, có đối chiếu trước/sau. Ảnh ở `art_inbox/.codex/redo/aquarium-03-ca-con-lai/`.

### 2026-11-26 — Aquarium: thử nét mới trên bốn loài cá

✅ Sơn lại Cá Vàng, Cá Đuối Ó, Bạch Tuộc Con và Cá Đèn Lồng. Giữ cơ chế bơi và hướng, dẫn xuất bốn icon từ tranh thật. Ghi chuẩn thử trong decision 072.
🧪 Sandbox 1600×900, bể cấp 5 có cá non và trưởng thành, mở từng thẻ cá và Túi cá, xem dải khung bơi. Ảnh ở `art_inbox/.codex/redo/aquarium-02-ca-thu/`.

### 2026-11-26 — Aquarium: hai quầy và biển tên bể

✅ Sơn lại quầy trên bến, quầy vỏ sò và biển tên qua năm cấp bể. Bỏ đế cát dưới quầy vỏ sò, thêm bóng chân theo màu gỗ hoặc đáy bể. Bóng bám theo cả lúc rê chuột. Giữ năm nền, đã so cùng quầy và biển.
🧪 Sandbox 1600×900, xem năm cấp nước, mở bảng bể, tiệm, bến câu, chụp khung cho ăn và thay nước. Ảnh ở `art_inbox/.codex/redo/aquarium-01-boi-canh/`.

### 2026-11-26 — Cloud: nước tinh khiết và bình thuốc

✅ Vẽ lại sáu icon kính, giữ dáng lọ, nút, màu phân biệt và canvas.
🧪 Sandbox 1600×900, chọn từng công thức ở Vạc nấu, xem cả sáu icon trong Túi đồ và đối chiếu cỡ thật. Ảnh ở `art_inbox/.codex/redo/cloud-09-vat-pham/`, decision 071. Bình dùng trong trận còn cần thử ở Adventure.

### 2026-11-26 — Cloud: icon hoa và túi hạt

✅ Dẫn xuất 14 icon hoa và 8 hình in túi từ bông chín. Giữ sáu túi có màu giấy và hình in riêng.
🧪 Sandbox 1600×900, xem khay hoa, bấm ô từng loài và xem thẻ túi trong Tiệm Mây. Cách dẫn xuất và đối chiếu có trong decision 070 và `art_inbox/.codex/redo/cloud-08-icon/`.

### 2026-11-26 — Cloud: biển, nút, chim, sâu và drone

✅ Vẽ lại 11 sprite, giữ khung, tỉ lệ hiển thị và tương tác. Biển và banner giữ khoảng trống cho tên; chim, cú, sâu và drone có viền mềm hơn.
🧪 Sandbox 1600×900, thử mở Suối mây và Vạc nấu, chuyển tầng hai chiều, mở Tiệm Mây, chụp đường bay drone khi bón phân và bốn khung sâu lúc chim bắt. Đối chiếu ở `art_inbox/.codex/redo/cloud-04-07/`, decision 069.

### 2026-11-26 — Cloud: suối, vạc và khuôn theo chín mẫu

✅ Vẽ lại 27 ảnh theo nét mềm, bỏ bệ mây của 18 công trình, đo lại lòng chín khuôn. Bóng bám theo chân dùng tông của từng mẫu. Giữ chín nền đã đối chiếu cùng công trình và hoa.
🧪 Sandbox 1600×900, chín mẫu ở năm tầng, có khô, ướt và bốn giai đoạn hoa. Thử đổi tầng, bấm ô và chụp khung. Tài liệu và ảnh ở `art_inbox/.codex/redo/cloud-03-mau/`.

### 2026-11-26 — Cloud: 14 loài hoa theo chuẩn Garden

✅ Vẽ lại 56 sprite qua bốn giai đoạn, bỏ mô đất và chân mây. Căn gốc theo tâm hốc của từng khuôn và giữ bóng nhỏ ở tâm. Giới hạn tán theo cỡ trong cảnh, bỏ nhịp phóng thu liên tục của hoa chín, giữ đung đưa.
🧪 Sandbox 1600×900, kiểm đủ 14 loài, bốn giai đoạn, khô/ướt, năm tầng và chín mẫu khuôn đang dùng. Bấm ô và chụp dải khung để xem gốc trong lúc đung đưa. Ảnh ở `art_inbox/.codex/redo/cloud-02-hoa/`.

### 2026-11-26 — Cloud: suối, vạc và khuôn mặc định theo decision 066

✅ Suối và vạc bỏ đĩa mây, bóng bám theo chân trên cỏ. Khuôn mây giữ hốc rộng, viền bồng, bóng mát theo hình. Dời bảng vạc từ (340, 624) về (238, 700) để thấy đủ cả chân và bảng, cập nhật test bố cục theo thay đổi này.
🧪 Sandbox 1600×900, kiểm ba tầng đầu và một tầng khóa, bấm ô và xem tác động hover của vạc. Đối chiếu ảnh ở `art_inbox/.codex/redo/cloud-01-canh-goc/`. Các loài hoa và mẫu riêng được kiểm theo đợt riêng.

### 2026-11-26 — Garden: drone bón phân theo nét mới

✅ Vẽ lại drone gỗ bốn cánh và bao phân, tách nền trong khe dây, giữ canvas và đường bay. So hình qua hai lượt, dùng ảnh có viền mềm và bốn đĩa quay tách rõ.
🧪 Sandbox 1600×900, bấm Bón phân tất cả và chụp dải khung bay qua các ô. Ảnh và bảng chấm ở `art_inbox/.codex/redo/garden-07-drone/`. Bổ sung ảnh kiểm màu cảnh hoạt động đến bậc 5 ở `garden-03-mau/verdant/bao-cao/sau-bac-345/`.

### 2026-11-26 — Garden: tái sinh icon từ tranh cây chín (decision 068)

✅ Tám icon nông sản và tám túi hạt cùng nguồn tranh Garden đã duyệt. Chọn vùng đủ chùm cà chua và hoa hướng dương. Thêm nhóm và chế độ xuất thử vào script đã có. Codex tự chọn, chủ dự án chưa duyệt.
🧪 Chụp tám cặp trước và sau trong thanh hạt và bảng từng ô, lưu ở `art_inbox/.codex/redo/garden-06-icon/`.

### 2026-11-26 — Garden: gà kem và vịt cổ xanh nét mềm (decision 067)

✅ Thay hai sprite pixel đang dùng ở Garden. Giữ dáng và màu nhận diện, đặt bóng nhỏ trên đường, sửa hướng lật của vịt và hướng cúi khi mổ. Codex tự chọn, chủ dự án chưa duyệt.
🧪 Sandbox 1600×900, kiểm dải khung di chuyển và bấm Bác Vịt Cần. Cửa hàng Aquarium cũng hiện đúng chân dung gà kem. Ảnh ở `art_inbox/.codex/redo/garden-05-ga-vit/`.
⚠️ Hai biến thể gà nâu và trắng đã có ứng viên nhưng chưa thấy cảnh dùng, giữ ở thư mục làm việc.

### 2026-11-26 — Garden: chín mẫu khuôn và công trình theo decision 066

✅ Vẽ lại 24 ảnh máy xay, thùng ủ và vòi tưới của tám mẫu cùng chín khuôn. Đo riêng tâm lòng đất trên từng mẫu, đặt bóng cây tại tâm. Dời vòi theo mẫu ra khỏi nút Garden và xuống vùng đất trống. Tinh Tú dùng công trình thường nhuộm lam dịu theo ánh sáng đêm.
🧪 Chín mẫu so trong sandbox 1600×900 ở ba khu và bậc 1–3, có đủ mầm, đang lớn, chín và héo. Kiểm bố cục, khô/ướt, bấm ô và dải chuyển động. Giữ chín tranh nền sau khi đối chiếu cùng sprite. Ảnh và bảng chấm nằm ở `art_inbox/.codex/redo/garden-03-mau/`.
⚠️ Sprite cảnh bổ sung theo bậc vẫn tắt ở `RANK_SPRITES_ON`. Phần màu cảnh theo bậc đang hoạt động được kiểm cùng các mẫu.

### 2026-11-26 — Garden: ô đất khóa theo decision 066

✅ Ô khóa có cùng kích thước khuôn khô và ướt, lòng đất xanh be với đá và cỏ dại, bỏ đĩa cỏ và giữ bóng bám chân.
🧪 Sandbox 1600×900 có đủ ba trạng thái ô cạnh nhau. Bấm ô khóa mở đúng bảng Mở thêm ô đất. Bằng chứng ở `art_inbox/.codex/redo/garden-02-o-khoa/`.

### 2026-11-26 — Garden: vòi tưới cấp 2–5 theo decision 066

✅ Vẽ lại đủ bốn cấp, bỏ đĩa cỏ, giữ màu và cấu trúc đầu tưới theo cấp. Bóng bám chân dùng chung. Dịch vòi từ cấp 2 vào 40 px để rõ cả vòi lẫn nút Garden, đo điểm phun trên từng ảnh.
🧪 Sandbox 1600×900: kiểm hình và bấm mở đúng bảng của từng cấp, so với cấp 1 và phóng gần, chụp dải khung phun ở cấp 2 và 5. Ảnh gốc, sheet và đối chiếu ở `art_inbox/.codex/redo/garden-01-voi-tuoi/`.
➡️ Các mẫu Garden dùng vòi riêng. Kiểm chúng trong đợt công trình, khuôn và nền theo mẫu.

### 2026-11-26 — Thử style mới cho Garden (nhánh garden-style-trial) — ✅ chủ dự án duyệt style (decision 066)
Sau duyệt: bỏ nhịp phóng to / thu nhỏ của cây chín ở Garden, chỉ còn đung đưa; bóng cây đặt cố định ở tâm lòng đất (chủ dự án chốt). Đã commit trên `ui-popup-standard`. `npm run check` ở thư mục chính 2544 / 2544; ESLint bỏ qua `art_inbox/`.
✅ Ảnh Codex (sửa từ ảnh cũ): máy xay, thùng ủ, vòi tưới cấp gốc, ô đất khô / ướt, 52 ảnh cây không còn cụm đất. Ô lớn hơn 25% (chủ dự án chọn), lưới đẩy lên để không đè bảng gỗ, cây căn theo gốc (`plantFoot.ts`), bóng bám chân (`contactShadow.ts`).
🧪 `npm run check` xanh 2538 / 2538. Playwright + Chrome, 1600×900, save thử sửa tạm: 3 khu đủ 13 cây × 4 giai đoạn, bấm 1 ô hàng 2 mở đúng ô. Chưa xem: chuyển động đung đưa, 9 mẫu ô khác, cửa sổ cỡ khác, Electron, e2e.
⚠️ Còn ảnh cũ: vòi tưới cấp 2–5, công trình và ô của các mẫu, nền theo mẫu, hoa Cloud. Chưa có decision đổi chuẩn style (đang là decision 022).
👉 Chủ dự án: duyệt cảnh Garden trong game.

### 2026-11-26 — Giao diện popup: nhóm 07–19 theo vòng agent — ⏸ TẠM DỪNG ở nhóm 08
✅ Nhóm 01–06 đã duyệt và commit (ad7359a5). Nhóm 07 (kho đồ, cá trong túi) đạt chấm ảnh + kiểm, commit e926c525.
🧪 Nhóm 08 (thẻ heo, phả hệ, thẻ cá): bản vòng 2 đã dựng và chụp, `npm run check` xanh 2544 / 2544. CHƯA chấm ảnh lại, chưa chạy lại e2e.
⚠️ Nhóm 09–19 chưa làm. e2e đỏ sẵn, không do popup: `aquarium.spec.ts:19`, `species.spec.ts:103` (test đòi save v11, game là v13).
👉 Làm tiếp: "tiếp tục việc còn đang dang dở" → đọc `docs/agent-loop/popups-rest/STATE.md`. Chuẩn kiểm từng nhóm: `design.md` cùng thư mục.

### 2026-11-26 — Giao diện popup: nhóm 06 (lai giống) đã chuyển khung — ⏸ chờ duyệt
✅ Vườn lai giống (Vườn, Mây), Chọn bạn phối (Heo), Cho cá đẻ: khung cozy cỡ M, bỏ "Đóng" trùng ✕. Nút lai màu hồng chung; ô / cây đang chọn viền hồng; bảng chọn cây mở ngay dưới bàn lai. Phối heo: chân chỉ còn Hủy / Phối giống; dải hoa và "Hỏi Nhà lai giống" chuyển vào thân; lưới bạn phối cao cố định, cuộn riêng; bạn đang chọn có viền + ✓. Cho cá đẻ: mỗi cặp một thẻ, nút bên phải; hoa tăng đột biến là lưới chip có hình (dùng chung với heo); tiêu đề dùng icon lai giống thay mặt heo. Giá, tỉ lệ, luật, save không đổi.
🐞 Đã sửa trong lần này: popup phối heo cũ khi túi có nhiều hoa thì dải chip ở chân đè gần hết popup (thân còn 49px).
🧪 `npm run check` xanh 2535 / 2535. Chụp trong game (sandbox riêng, mục launch tạm đã gỡ), 0 lỗi trang, không lai / phối / đẻ. Chọn hoa: vị trí cuộn giữ nguyên, tỉ lệ đột biến đổi 2% → 12%. Thiếu xu (vườn lai) và thiếu thức ăn (cá) hiện lý do; chụp bằng save thử sửa tạm, đã trả lại bản gốc. Chữ Rất lớn 1280×720 xem vườn lai và phối heo: không tràn ngang, thân cuộn. Chưa xem: thẻ kết quả sau khi lai, popup heo không có bạn phối, tiếng Anh, Electron; chưa chạy e2e.
📁 `docs/ui-popups/_thu/06-nhom-06-moi.jpg`.
👉 Chủ dự án: duyệt nhóm 06; sau đó nhóm 07 (kho đồ).

### 2026-11-25 — Giao diện popup: nhóm 05 (chế tạo & đúc khuôn) đã chuyển khung — ⏸ chờ duyệt
✅ Chủ dự án duyệt nhóm 04. Xưởng đúc khuôn (Vườn, Mây): hai dải "Mẫu cho khu" / "Tự đổi mẫu" lên đầu (trước đây nằm dưới 9 thẻ), chip chọn có viền + ✓; thẻ đã đúc chỉ còn "✓ Đã đúc", thẻ khóa ghi giá và điều kiện một lần, không còn nút chết; thẻ đúc được hiện vật liệu bằng chip có / cần, "Trả xu" nút chính, "Trả Gems" nút phụ. Lò Rèn: nguyên liệu thành chip, "Rèn" chính, "Rèn ×10" phụ, nút ở chân thẻ. `ShopLineVm.skin` (trạng thái + vật liệu), `ForgeVm.inputs` có `have` / `need`; style cũ rời `_cloud.scss`, `_adventure.scss`. Giá, công thức, logic, save không đổi.
🧪 Chụp trong game (sandbox riêng, mục launch tạm đã gỡ), 0 lỗi trang, không đúc / rèn; trạng thái thiếu chụp bằng save sửa tạm. Bấm chuột thật "Xưởng đúc khuông" ở Vườn và Mây mở đúng xưởng. Chữ Rất lớn 1280×720: không tràn ngang, thân cuộn. Chưa xem: tiếng Anh, Electron; chưa chạy e2e.
🐞 Có sẵn, chưa sửa: xưởng ở Vườn hiện hình khuôn mây (`skinCardsVm` luôn lấy `skinArtId(id, 'cloud')`).
📁 `docs/ui-popups/_thu/05-nhom-05-moi.jpg`.
👉 Chủ dự án: duyệt nhóm 05; sau đó nhóm 06 (lai giống).

### 2026-11-25 — Giao diện popup: nhóm 04 (cửa hàng) đã chuyển khung — ⏸ chờ duyệt
✅ Chủ dự án duyệt nhóm 03. Đã chuyển: cửa hàng Vườn / Mây / Thủy cung (`dressShopDialog` giờ dùng khung chung cỡ L, ô hình tiêu đề là NPC của khu), Cửa hàng & Lò Rèn (khung + tab), Cửa hàng nông trại 4 tab và Thương nhân (`c-window`). Nút mua một màu hồng ở mọi khu (bỏ màu riêng xanh lá / tím / xanh dương), "Tối đa" thành nút phụ, chữ nhỏ nhất 0,8rem, nút mua một dòng "×1 (xu) 2". Lý do khóa trùng nhau của hai giới tính ghi một lần; tab Chuồng trống có hình; đơn Thương nhân dùng chip "đang có / cần", ba đơn nằm ngang. Xưởng đúc khuôn dùng chung thẻ nên cũng đổi khung (cả thân cuộn, hai cách trả đứng cạnh nhau); phần thẻ Lò Rèn và hai dải chọn mẫu của xưởng đúc sẽ làm ở nhóm 05. Giá, logic mua, save không đổi.
🧪 Chụp trong game bằng sandbox riêng `%TEMP%\sobiworld-popups-g3` (mục launch tạm, đã gỡ), 0 lỗi trang, không mua gì; Thương nhân có mặt chụp bằng save sửa tạm; nút ở bảng tiện ích bấm không qua con trỏ (lỗi bấm lọt). Chữ Rất lớn 1280×720 xem Vườn và Heo giống: không thẻ nào tràn ngang. Chưa xem: thiếu tiền ở cửa hàng, đồ trang trí đã mua, chuồng còn mua được, tiếng Anh, Electron; chưa chạy e2e (`.shop__tab`, `.shop__actions button` đã giữ).
📁 `docs/ui-popups/_thu/04-nhom-04-moi.jpg`.
👉 Chủ dự án: duyệt nhóm 04; sau đó nhóm 05 (chế tạo & đúc khuôn).

### 2026-11-25 — Giao diện popup: nhóm 03 (nâng cấp) đã chuyển khung — ⏸ chờ duyệt
✅ Chủ dự án duyệt nhóm 02. Đã chuyển: nâng bậc khu vườn, nâng bậc tầng mây (`tierUpgradeDialog.ts`: hai thẻ trước → sau, chip "đang có / cần", ô thiếu ghi chỗ kiếm; bỏ "Đóng"; cỡ M qua `useCozyFrame(body, { wide: true })`), cửa sổ Công nghệ (`c-window`, 2 cột, thanh cấp, chip chi phí, mục đã tối đa không còn nút khóa). Quy tắc cửa sổ của giếng thành quy tắc chung cho mọi `c-window` cozy. Style cũ `.tier-dialog`, `.tech` rời `_cloud.scss`, `_adventure.scss` sang `_popup.scss`. Chuỗi `plotTier.needItems` đổi "dòng ✗" → "ô có dấu !". Logic, giá, save không đổi.
🧪 `npm run check` xanh 2535 / 2535 (gồm test mới của phiên sửa bấm lọt); sửa 1 test theo câu chữ mới. Chụp trong game bằng sandbox riêng `%TEMP%\sobiworld-popups-g3` (mục launch tạm, đã gỡ), 0 lỗi trang, không mua gì; trạng thái thiếu xu / vật liệu chụp bằng save sửa tạm. Nâng bậc khu và tầng ở chữ Rất lớn 1280×720 không phải cuộn, Công nghệ chỉ cuộn thân. Chưa xem: đã ở bậc cao nhất, tiếng Anh, Electron; e2e (`adventure.spec` dùng `data-tech`, đã giữ) chưa chạy.
🐞 Lỗi bấm lọt cũng có ở Vườn: bấm chuột "Nâng cấp khu vực" mở Vòi tưới. Đã báo phiên đang sửa (tách riêng, cùng thư mục: `phaser.ts`, `aquarium.spec.ts`, `canvasInput.test.ts` là của phiên đó).
📁 `docs/ui-popups/_thu/03-nhom-03-moi.jpg`.
👉 Chủ dự án: duyệt nhóm 03; sau đó nhóm 04 (cửa hàng).

### 2026-11-25 — Giao diện popup: nhóm 02 (công trình & ô trồng) đã chuyển khung — ⏸ chờ duyệt
✅ Chủ dự án duyệt nhóm 01. Đã chuyển: đổ máng ăn, giếng nước (`c-window`, dùng chung mixin khung), máy xay, thùng ủ, vòi tưới, suối mây, vạc nấu, ô đất, ô hoa, bể cá (cả màn chọn công thức và chưa xây). Thêm `src/ui/components/popupParts.ts` (thanh tiến độ, chip chi phí, thẻ nâng cấp, `itemPicture`); chi phí nâng cấp ra khỏi nút, nút chỉ ghi "Nâng cấp" / "Mua"; nút nhận màu xanh. View model thêm dữ liệu hiển thị (`info`, `upgradeInfo`, `art`, `percent`); tách `cloudSpringVm.ts`, `gardenSprinklerVm.ts` (guard 300 dòng); bỏ 5 chuỗi nâng cấp cũ, thêm nhóm `popup.*` (vi + en); sửa 2 test theo dữ liệu mới. Logic game, giá và save không đổi.
🧪 `npm run check` xanh. Chụp trong game (sandbox `sandbox-popups`), 0 lỗi trang, không cuộn ngang, không bấm nút trong popup; bấm ô ruộng để mở thẻ có hái / gieo trong save thử (đã khôi phục). Máng còn nâng cấp và máy xay rảnh chụp bằng bản save thử sửa tạm; chữ Rất lớn + màu dễ nhìn 1280×720: chỉ thân cuộn. Chưa xem: công trình chưa xây, ô héo, trứng đang ấp trong popup bể, bể còn nâng cấp, tiếng Anh, Electron; chưa chạy e2e.
🐞 Lỗi có sẵn, chưa sửa: ở Thủy cung, bấm chuột "Mở rộng ô" trong bảng tiện ích mở Bến câu cá thay vì Bể cá (gọi nút không qua con trỏ thì đúng Bể cá: nghi cú bấm lọt xuống cảnh, trúng bến câu). Chưa thử các khu khác.
📁 `docs/ui-popups/_thu/02-nhom-02-moi.jpg`.
👉 Chủ dự án: duyệt nhóm 02; sau đó nhóm 03 (nâng cấp).

### 2026-11-25 — Giao diện popup: chuẩn được duyệt, nhóm 01 (hộp thoại nhỏ) đã chuyển khung — ⏸ chờ duyệt
✅ Nhánh `ui-popup-standard` (tách từ `map-forest-3d`, chưa commit). Chủ dự án duyệt khung của `docs/UI_POPUP_STANDARD.md` (bỏ "Đóng" trùng ✕; mua dùng hồng, xanh chỉ cho nhận / thu hoạch; mascot chỉ NPC đúng khu; chưa thêm −/+; màu đã làm đậm). Khung bật riêng từng popup bằng `useCozyFrame(body, { closeOnly })`. Đã chuyển: xuất chuồng, đổi tên, mua vật phẩm, chọn heo giao đơn (thêm hình heo), nhận heo con, hộp xác nhận ghi đè dữ liệu (nhập file, khôi phục, chơi lại, bắt đầu mới: nút đỏ, dấu "!"), kết quả kiểm tra file lưu, mở khu vườn, mở tầng mây (thêm chip xu có / cần), bán cá (bảng dòng giá), cổng dịch chuyển (danh sách chọn). Logic game và save không đổi; chuỗi `sell.*`, `aquarium.quote.*` tách nhãn / giá trị (vi + en); `quoteLines` → `quoteRows` (sửa 1 test).
🧪 `npm run check` xanh (2534 / 2534). Chụp trong game (sandbox `sandbox-popups`, 1600×900): 11 popup của nhóm 01, 0 lỗi trang, không cuộn ngang, không bấm nút xác nhận nào. Cỡ chữ Rất lớn + màu dễ nhìn ở 1280×720: Xuất chuồng không phải cuộn, cổng dịch chuyển chỉ cuộn thân. Chưa xem: nhận heo con (save thử không có), nhập file / bắt đầu mới (cùng khung với khôi phục), tiếng Anh, bản Electron; chưa chạy e2e.
📁 `docs/ui-popups/_thu/01-nhom-01-moi.jpg` (11 popup mới), `01-so-sanh.jpg`.
👉 Chủ dự án: duyệt nhóm 01; sau đó nhóm 02 (công trình & ô trồng).

### 2026-11-25 — Map Adventure forest-3d: cây 3D trượt, TẠM TẮT cây trong 6 map Rừng — ⏸ tạm dừng
⚠️ Ba kỹ thuật tán cây dựng bằng code (icosphere ghép thùy, ô lá Worley, cục chồng theo ảnh lookdev ChatGPT) đều không đạt; C1b-3a v3 nghiệm thu 1,25/1,0/1,25, chủ dự án chấm 3/10 ("quá giả"). Commit làm nền `7e6aa6e0` (đường geo=1 chỉ ở lab).
✅ Theo chủ dự án: `TREES_HIDDEN = true` trong `src/areas/adventure/scene/diorama/dressTrees.ts`. Ô chặn có cây vẽ thành bụi thấp (vẫn chặn), cây viền ngoài map bỏ; nền, địa hình 2.5D, nước, vật, mái vùng ẩn giữ nguyên; content/ và save không đổi. Bật lại: đặt `false`.
👉 Bộ thử AI khác: `art_inbox/tree-3d-html/` (PROMPT.md, template.html Three.js camera 52°, 13 loài + ảnh tham khảo, 6 tranh map). Quay lại: `/agent-loop tiếp tục` (STATE `docs/agent-loop/forest-3d/STATE.md`).

### 2026-11-20 — Map Adventure: PILOT Rừng dựng bằng hình học 3D (forest-3d, nháp decision 065) — ⏸ chờ duyệt
✅ Nhánh `map-forest-3d` (tách từ `map-diorama-forest`). Góc Bìa Rừng khung A (x34..58, y17..31) dựng hoàn toàn bằng khối 3D code sau cờ `ViewOpts.geo` (lab `#/diorama-lab?geo=1&cover=A|B`; game chưa bật): bảng màu đo từ ảnh Gemini (`scripts/art/forest3d/scene_spec.py`), toon 3 bậc + viền vỏ đảo mặt, nắng geo từ Tây Bắc, bộ 14 vật (sồi, tán lớn, cây mốc, bụi, dương xỉ, nấm, đá, cỏ, hoa, gốc, khúc gỗ, sen, rương), luật trần chiều cao thay vòng nhìn xuyên, vùng ẩn 3D 2 biến thể, sprite sạch viền + bóng thật, phím G lưới ô chặn (dev), guard cấm PNG/tấm ảnh trong `geo/`. Reviewer pilot: v1 6,5 → **v2 8,0** (Khối 1,75); bảng xoay U2 đạt (Khối 1,75). Sổ: `docs/agent-loop/forest-3d/STATE.md`.
🧪 `npm run check` xanh (2463+ test); che khuất min 91 % (≥ 85 %); ΔE mọi lớp ≤ 10,8; Đẹp 602–675k tam giác 60 fps, Nhẹ 195–253k — đo trên RTX 3050 (máy không có RTX 2060 / iGPU).
⚠️ Tự quyết tạm cho pilot: design.md §F' (8 câu). Ngưỡng thân khung A hạ 45 → 35; vật mốc nhỏ hơn tranh (~2,3 ô so với ~4,7) để tách 4 cây; spriteLight viền nắng tắt.
👉 Chủ dự án: duyệt pilot + nháp decision 065 + 8 câu §F (vùng ẩn: chủ dự án chọn A, 2026-11-23); đo FPS trên RTX 2060 + iGPU. Sau duyệt: kit Rừng đầy đủ → Bìa Rừng hoàn chỉnh → 5 map còn lại.

### 2026-11-20 — Skill `/agent-loop` + công cụ `npm run skill:audit`
✅ Đã làm: đóng gói `docs/AGENT_LOOP.md` + 4 agent thành skill `.claude/skills/agent-loop/` (bảng bước P → B → R → D → C → K → V → F → M → T với đầu vào / đầu ra / agent · model / cổng / số vòng / khi nào báo chủ dự án; luật cứng; mẫu brief, design, STATE, báo cáo). Bài học có bằng chứng: `docs/agent-loop/LESSONS.md` (forest-diorama: 56 lượt agent ~5,3 triệu token; reviewer dùng lại qua nhiều map 73k → 230k; Chỉ đạo ngữ cảnh ~433k). Chạy thử trên việc thật `skill-audit-tool`: `npm run skill:audit` (kiểm kê 134 skill theo hệ / vai trò / bậc + điểm SCORES), 1 vòng, ~140k token agent con.
📁 File: `.claude/skills/agent-loop/**`, `.claude/agents/*.md`, `docs/AGENT_LOOP.md`, `CLAUDE.md`, `docs/agent-loop/LESSONS.md`, `docs/agent-loop/skill-audit-tool/`, `scripts/audit/skillAudit*.ts`, `tests/scripts/skillAudit.test.ts`.
🧪 Đã kiểm tra: `npm run check` xanh 2190 / 2190; `skill:audit --json` hợp lệ.
⚠️ Chạy thử lộ 4 lỗi quy trình (coder báo đã ghi file mà không ghi, ✅ cho cờ chưa chạy, giờ STATE ước đoán, Explore không có Write) — đã sửa trong skill. `package-lock.json` trên máy bị npm 10.9 bỏ trường `libc`: không commit.
👉 Chủ dự án: việc lớn sau gọi `/agent-loop <mô tả>`; "tiếp tục việc còn đang dang dở" = `/agent-loop tiếp tục`.

### 2026-11-20 — Map Adventure: 6 map vùng Rừng chạy Diorama 2.5D trong game (decision 064)
✅ Đã làm (vòng lặp nhiều agent, `docs/agent-loop/forest-diorama/`): renderer dùng chung `src/areas/adventure/scene/diorama/` (Three.js vẽ ra canvas riêng, chép vào Phaser mỗi khung như `stage3d.ts`); `MapRenderer` với `ClassicRenderer` (2D cũ, không đổi) và `DioramaRenderer`; luật chơi (chạm quái, rương, cổng, focus, save) vẫn ở `AdventureScene`, va chạm theo ô như 2D (`walk.ts` đã xóa, `blockerPlan` bảo đảm ô chặn nào cũng có vật chặn nhìn thấy). Hợp đồng cảnh riêng từng map ở `diorama/contracts.ts` + module điểm nhấn (nắng xuyên tán, mực loang, nấm, thác, sương, đầm lầy…). Cài đặt máy (không vào save): **Kiểu bản đồ** Diorama / 2D cổ điển, **Chất lượng** Tự động / Đẹp / Nhẹ; `quality.ts`: GPU phần mềm → 2D, FPS < 45 → Nhẹ, Nhẹ < 24 → 2D. Admin `#/diorama-lab` chọn đủ 6 map. Sửa hết đỏ sẵn của `npm run check` (guard AdventureScene, test assets / decor / phase11 / assetsCheck, ảnh `chr_so_down_idle`).
🐞 Sửa lỗi save: `src/areas/adventure/logic/state.ts` `combatantSchema` thiếu `iq` (decision 062) → save giữa trận với quái thông minh không đọc được, cả slice Adventure bị reset. Thêm trường tùy chọn (save cũ vẫn mở được) + test hồi quy.
📊 Điểm reviewer độc lập (thước 10): Bìa Rừng 9,0 (3 vòng) · Rừng Sâu 8,0 (2) · Tim Rừng 8,0 · Hốc Rừng 8,0 · Thác 8,0 (2) · Đầm Lầy 8,0. FPS máy rảnh: RTX 2060 Đẹp 93–144, AMD iGPU Nhẹ 55–144 (thấp nhất: Thác 55–86). Bảng ở `docs/maps/diorama/SCORES.md`, bài học `docs/research/ADVENTURE_MAP_VFX_LESSONS.md` §16.
🧪 Đã kiểm tra: chơi thật trong game cả 6 map bằng `scripts/maps/gameForest.ts --map` (đến, đi, đánh quái, mở rương, ra cổng và quay lại, nạp lại save) đều PASS, 0 lỗi trang; 2D cổ điển ở Đầm Lầy PASS. `npm run check` xanh, `npm run build` xanh.
📁 Ảnh cho chủ dự án: `docs/maps/diorama/forest_overview.jpg`, `forest_ingame.jpg`, `forest_<edge|deep|heart|hollow|falls|marsh>_times.jpg` (4 giờ trong ngày), `_dense.jpg` (đội ở chỗ rừng rậm nhất).
⚠️ Còn mở: e2e đỏ có sẵn trước việc này (aquarium, away, garden, live, species) — ngoài phạm vi; máy đo có RTX 2060 (không phải 3050), "không GPU" hiểu là GPU tích hợp, GPU phần mềm (SwiftShader) tự lùi 2D; diorama dựng lại ~1 s khi mở cổng / thắp đố / đổi đội giữa map; Tim Rừng: ở ô xuất phát (2,14) sau khi nạp lại, công cụ không đi được hướng nào (đi từ đầu thì bình thường) — cần xem; `content/farm/layout.json` được khôi phục 15 chỗ đặt decor (từ `141e330e^`) — chủ dự án xem chồng lấn trong Admin. Art cần thêm: `docs/ASSET_TODO.md` mục "Diorama vùng Rừng".
👉 Chủ dự án: chơi thử 6 map, xem ảnh, quyết có làm tiếp vùng khác bằng diorama không.

### 2026-11-18 — Map Adventure: nghiên cứu làm lại + prototype G0 "Diorama 2.5D" (Admin, chưa vào game)
✅ Đã làm: nghiên cứu + đề xuất ở `docs/research/ADVENTURE_MAP_VFX_LESSONS.md` (chẩn đoán 12 góp ý chơi thử có nguyên nhân trong code, các câu chủ dự án đã trả lời: tháp dịch chuyển mỗi vùng 1 tháp, đi tới là kích hoạt, bỏ 18 cổng và "Đi nhanh", thua về chỗ đứng trước trận, giữ quái đứng yên, chọn mọi ý vòng khám phá, làm lại bố cục 18 map; khuyến nghị giữ sinh vật 2D làm tranh đứng). Prototype G0: trang Admin `#/diorama-lab` (`tools/admin/diorama/`) dựng Bìa Rừng bằng Three.js từ chính lưới `maps.json` + kit Rừng có sẵn; công cụ chụp `scripts/maps/dioramaShots.ts`, `dioramaWalk.ts`.
📁 File: `tools/admin/diorama/*`, `tools/admin/main.ts` (route), `tools/admin/README.md`, `scripts/maps/*`, `docs/maps/diorama/g0_*.jpg`, `docs/research/ADVENTURE_MAP_VFX_LESSONS.md` §12.
🧪 Đã kiểm tra: typecheck, lint xanh; 60 FPS RTX 3050 (Đẹp / Nhẹ), 32–48 FPS không GPU (Nhẹ); 12 ảnh 1600 × 900 + ảnh động đi bộ; tự chấm 7,5 / 10. `npm run check`: guard đỏ ở `src/areas/adventure/scene/AdventureScene.ts` (311 dòng, có từ commit b15376af, không do phiên này); test đỏ: `assets`, `decor` (đỏ đã biết) và `phase11` balance guard (không đụng `src/`).
⚠️ Phát hiện: `public/assets/props/chr_so_down_idle.png` là nguyên sheet 6 hình nền trắng (commit 99e2f228) — So đứng quay xuống hiện sai trong game; chưa sửa.
👉 Chủ dự án: xem `docs/maps/diorama/g0_compare_day.jpg`, `g0_times.jpg`, `art_inbox/diorama_shots/g0/g0_walk.webp`, hoặc tự đi trong Admin → quyết cổng G0 (đi tiếp diorama hay quay về hướng A).
➡️ Bước tiếp theo (nếu đi tiếp): decision mới + `docs/maps/MAP_SCENE_STANDARD.md`, thiết kế lại bố cục vùng Rừng cho diorama.
**Lượt 2 (cùng ngày, sau 7 góp ý chủ dự án):** tranh đứng nghiêng về camera + normal map "gối phồng" + bóng từ khối tròn ẩn; đứng trên mặt cầu; xóa bóng ellipse vẽ sẵn ở gốc cây; va chạm sinh từ trường đã vẽ (`walk.ts`), cây trồng đúng ngưỡng chặn; vòng nhìn xuyên tán quanh đội; quái thở / nhảy / quay mặt về đội; gió giật, cỏ rẽ khi đi, bụi chân, gợn nước. 60 FPS RTX 3050, 34–49 FPS không GPU (Nhẹ). Chi tiết `docs/research/ADVENTURE_MAP_VFX_LESSONS.md` §13, ảnh `docs/maps/diorama/g0b_*.jpg`.
**Lượt 3:** cây 3 lớp (tán sau tối + chùm lá sáng phía trước lắc riêng), viền cỏ dọc đường, sậy bờ nước, đàn chim có bóng trên đất, camera nhìn trước theo hướng đi, vòng nhìn xuyên mịn, đồng đội xếp hàng khi vào map. 60 FPS. Chi tiết §14, ảnh `docs/maps/diorama/g0c_*.jpg`.
**Sửa che khuất rừng rậm:** khoét theo gốc cây (không theo độ sâu điểm ảnh), vòng to hơn, bóng viền nhân vật hiện xuyên vật che; công cụ `scripts/maps/denseSpots.ts` + `dioramaShots.ts --spots` kiểm 8 chỗ rậm nhất, đều thấy đội. Chi tiết §15.

### 2026-11-18 — Adventure: bỏ chạy mọi trận / mọi lượt, hiệu ứng môi trường trong trận (decision 063)
Xem decision 063. Chưa xem bằng mắt trong game: cần chủ dự án kiểm tra mật độ lá / tuyết / bong bóng từng zone.

### 2026-11-18 — Adventure: nút chung ẩn trong trận, thanh lượt cố định, HUD đội to hơn, quái nghĩ 2–3 s, quái thông minh dần (decision 062)
Ý chính: xem decision 062. `npm run check`: chỉ còn 3 test về layout trại / asset farm (`decor`, `assets`, `assetsCheck`) không liên quan thay đổi này. Chưa xem bằng mắt trong Electron: cần chủ dự án kiểm tra chiều rộng thanh lượt, cỡ HUD đội, ba chấm "đang nghĩ" và độ khó Núi / Biển.

### 2026-11-16 — Admin "Dữ liệu chiến đấu" (Combat Database) + audit dữ liệu combat
✅ Đã làm: trang Admin mới `#/combat-db` (nhóm Phiêu lưu): 4 tab Chiến binh / Quái vật / Kỹ năng / Báo cáo dữ liệu, ô thống kê thật, bộ lọc kết hợp (class, nguyên tố chính / phụ, dòng, độ hiếm, loại quái, vùng, thẻ, trạng thái dữ liệu, kỹ năng, loại kỹ năng; skill: loại, hệ, kiểu, mục tiêu, tác dụng, trạng thái, dùng chung, animation, icon), sắp xếp, Thẻ / Bảng so sánh, panel chi tiết một lớp (Tổng quan với thanh chỉ số theo cấp + class, Kỹ năng riêng / chung, Thuộc tính chiến đấu, Animation & VFX, Dữ liệu khác) và chi tiết kỹ năng (entity đang dùng, nút "▶ Xem" mở Xưởng animation trận đúng skill). Chỉ đọc, không có bản sao dữ liệu: `tools/admin/combatDbModel.ts` đọc module content của Adventure, species Farm, cá Aquarium, rig, battle_fx, manifest; chỉ số bằng `deriveStats` / `withClass` của game. Audit đầy đủ: `docs/research/COMBAT_DATA_AUDIT.md` (22 chiến binh, 33 quái, 134 skill, 4 class, 9 hệ).
⚠️ Quyết định tự đưa ra: "Riêng" của chiến binh = 4 ô Độc nhất + Tuyệt kỹ (ghi rõ của dòng / riêng loài), "Chung" = cây class mặc định; quái không có cờ boss nằm trong nhóm trùm hiển thị là "Hộ tống trùm"; icon skill riêng là mục tuỳ chọn (game dùng icon nguyên tố). Thêm `presetBattleLab` / `presetRigLab` (chỉ đặt lựa chọn ban đầu) vào hai trang Xưởng.
⚠️ Dữ liệu lệch phát hiện, **chưa sửa** (cần chủ dự án): `battle_fx.json` `creatures.pig_mythical` không có tác dụng (game tra theo art `pig_thienlong`); rig `octopus` không gắn entity trận; 4 skill quái chỉ khai báo, không quái nào dùng; Heo Sấm + 7 quái Biển + Rương Giả chưa có rig / key pose; 30 skill chưa có icon riêng.
⚠️ `npm run check`: typecheck, lint, guard, assets:check xanh; test: 2 test bố cục Farm (`decor.test.ts`, `assets.test.ts` → `FARM_LAYOUT` thiếu chỗ đặt DECOR_HAY_BALE / prop_mushroom) đỏ sẵn từ commit `141e330e`, không liên quan thay đổi này; `assetsCheck.test.ts`, `phase11.test.ts` chỉ quá 20 s khi chạy cả bộ lúc máy bận, chạy riêng thì qua.

### 2026-11-16 — Ô mây mặc định `plot_cloud` vẽ lại (batch cloud-11-plot)
✅ Đã làm: chủ dự án chê ô mây mặc định (vòng mây trắng quanh lỗ đất). Batch `asset/batches/cloud-11-plot` (1 sheet, 3 hướng, đính kèm 2 khuông mẫu Sương Mai / Đêm Trăng làm gợi ý dáng). Gemini trả về ảnh dọc 2 × 1, cả hai theo hướng không đất (gối mây phồng, lòng xanh nhạt hơi trũng); ghi lưới [2, 1], cắt, chọn khuông trên (trắng trong, hợp nền kem; khuông dưới ngả tím xám), `art:process --list` → `public/assets/props/plot_cloud.png` (id cũ, manifest giữ nguyên). Giờ ô mặc định cùng họ với 9 khuông mẫu.
🧪 `qa.mjs` T PASS; `assets:check` OK; typecheck sạch; test `areaLayout`, `cloud` xanh (`assets.test` đỏ 1 do `prop_mushroom` của bố cục Farm, có từ trước). Trong game (sandbox-max, Tầng 9): khuông mới hiện, hoa đứng giữa khuông. `flowerOffsetY` giữ +1 (lòng trũng ~9 px trên tâm, gần như lòng đất cũ).
⚠️ Khuông mới không có đất (chủ dự án từng muốn hoa "nằm trong đất"; 9 khuông mẫu cũng không có đất). Ứng viên còn lại `art_inbox/.candidates/plot_cloud_b_a.png`.

### 2026-11-16 — Sửa cảnh Cloud / Garden theo góp ý của chủ dự án (khuông, bậc, bóng)
✅ Đã làm: (1) Bỏ dòng "Bậc n/5" và nút "Nâng bậc" trên banner tầng mây (Cloud) và trên thanh khu (Garden): nâng cấp chỉ còn ở menu tròn bên phải ("Nâng cấp khu vực", B1); bỏ luôn chuỗi `plotTier.short` / `shortBonus` / `upgrade`, `ZoneVm.rank`, CSS `garden-ui__rank*`. (2) Mẫu **Pha Lê** hiện 2 khuông nhỏ trong mỗi ô (6 hàng thay vì 3 / 4): sheet K3 của `plots-01-skins` thực ra là 2 hàng × 3 (mỗi khuông vẽ 2 lần) nhưng đã cắt như 1 × 3; ghi lưới [2, 3] (bỏ hàng 2, như sâu mây), cắt lại, `art:process --list` 3 ảnh `skin_crystal_*`. (3) Garden: khuông của một mẫu giờ luôn cùng một ảnh; khuông đã tưới = ảnh khô tô tối nhẹ (`GARDEN_VIEW.skinWetTint`, giống cách Cloud tô ô đã tưới), không còn dùng `skin_*_soil_wet` (ảnh ướt vẽ khung khác cỡ / khác chi tiết). Khuông thường (không mẫu) giữ `plot_soil_wet` (cùng khung). (4) Lưới khuông nằm gọn trong vùng trồng của **cả 10 nền** mỗi khu (đo trên nền thường + 9 mẫu): Garden lệch phải 20 px và sát hàng rào dưới → `field` 450,296 bước 170 × 86, `plotScale` 0,86 → 0,8; Cloud khuông theo mẫu to hơn khuông thường nên chạm hàng rào trên / cỏ (Rừng Xanh) → `field` 554,306 bước 156 × 112, `plotScale` mới 0,88. Khung bậc (`CLOUD_FRAME` / `GARDEN_FRAME`) tính theo lưới. (5) Bóng mờ dưới mỗi khuông: `src/ui/world/plotShadow.ts` (texture vẽ bằng code, không file), màu / cỡ trong `CLOUD_VIEW.shadow`, `GARDEN_VIEW.shadow`; cũng hiện trong Admin plot-lab.
📁 `src/areas/cloud/scene/{CloudScene,cloudTierBar,cloudView}.ts`, `src/areas/cloud/ui/cloudUi.ts`, `src/areas/garden/scene/{gardenField,gardenView}.ts`, `src/areas/garden/ui/{gardenUi,gardenZoneVm}.ts`, `src/areas/garden/logic/art.ts`, `src/ui/world/plotShadow.ts`, `content/{cloud,garden}/layout.json`, `asset/batches/plots-01-skins.json`, `public/assets/props/skin_crystal_*.png`, i18n, `_garden.scss`, `tools/admin/{plotLabScene,areaLayout}.ts`, test `areaLayout`, `plotTierUi`.
🧪 Typecheck, lint, test liên quan xanh; ghép thử lưới mới + bóng lên cả 20 nền (script Python ở scratchpad, đúng công thức cover-fit của scene); trong game (sandbox-max): banner Cloud chỉ còn tên tầng, thanh khu Garden chỉ còn tên khu, lưới nằm giữa vùng trồng, console sạch; Admin plot-lab: Pha Lê 15 khuông, Garden Hoàng Hôn khuông ướt cùng hình khuông khô.
⚠️ Khuông đã tưới của mẫu vẫn tối hơn một chút để người chơi biết ô nào đã tưới: chủ dự án chọn giữ (2026-11-16). Ảnh `skin_*_soil_wet` (9) để nguyên trong manifest, không còn nạp. Vị trí lưới đổi nên ô / cây xê dịch vài chục px so với trước.
👉 Chủ dự án: xem Cloud và Garden với vài mẫu (Admin → Khuông & cảnh bậc); chỉnh độ đậm bóng ở `shadow.alpha` nếu muốn.

### 2026-11-16 — Dọn tài liệu lỗi thời và rác trong repo
✅ Đã làm: gỡ khỏi git (còn trong lịch sử git): `HANDOFF.md` (bàn giao Unity), `docs/OVERNIGHT_*`, `docs/ADMIN_UPGRADE_*`, `docs/PLOT_UPGRADE_PROMPT.md` (prompt / log của việc đã xong, nội dung chính đã ở nhật ký dưới), `docs/UNITY_STUDIO_PLAN.md`, `docs/studio/`, `docs/handover/FABLE_*` (bàn giao VFX 3D, đã xong và duyệt), `docs/research/PROMPT_2D_3D_STRATEGY.md` (prompt đã dùng; kết quả `2d-3d-strategy/` giữ), `docs/archive/sobi-farm/` (có nguyên ở tag `sobi-farm-final`). Gỡ Unity Studio theo việc dọn của decision 058: `studio/`, `scripts/studio/`, `tests/scripts/studio.test.ts` (2 test đỏ vì thiếu tag), lệnh `npm run studio`, dòng Unity trong `THIRD_PARTY.md`. Xoá file cục bộ bị `.gitignore` (tạo lại được): ảnh chụp `docs/animation-review/capture/{runs,game}` và `rounds/*/compare`, khung chụp thô `art_inbox/vfx3d_shots` (contact sheet đã ở `docs/animation/vfx3d/`), `dist/`, `dist-electron/`, `test-results/`, bản cài cũ 0.5–0.12 + `win-unpacked` trong `release/` (giữ 0.13.0).
⚠️ Giữ lại: tài liệu nguồn sự thật, decisions, `docs/animation/` (rig, thư viện, chuẩn), `docs/maps/` (script đọc), `docs/animation-review/` phần trong git (script `anim:*` đọc `STATE.json`), `docs/archive/plans/` (còn được tham chiếu), `docs/PLOT_UPGRADE_LOG.md` (`GAME_BALANCE.md` dẫn làm bằng chứng cân bằng), phần còn lại của `art_inbox/` (ảnh gốc của chủ dự án).

### 2026-11-15 — Chủ dự án duyệt toàn bộ 134 animation skill; tiêu chuẩn animation skill chính thức
✅ Đã làm: `docs/SKILL_ANIMATION_STANDARD.md` (nhóm tài liệu chuẩn ở gốc `docs/`): mốc chuẩn đã duyệt, quy trình skill mới đầu → cuối (decision, `descVi`, i18n, bot cân bằng, hợp đồng nhìn thấy, dựng, duyệt, bằng chứng), 15 quy tắc hình, chất liệu từng hệ, cỡ / nhịp, chuẩn code, thước chấm, danh sách kiểm, bẫy. Thay bản làm việc `docs/animation/VFX3D_REVIEW_STANDARD.md` (đã gỡ, mọi tham chiếu trỏ sang file mới). Nối vào `CLAUDE.md`, `AGENT_RULES.md` §10, `SOBI_WORLD_ANIMATION_SPEC.md`, `docs/animation/README.md`. Công cụ duyệt vào repo: `scripts/animation/reviewSheet.py`, `reviewGrid.py`. Gỡ 13 ảnh prototype cũ ở `docs/animation/vfx3d/` (còn trong lịch sử git).
👉 Từ nay mọi animation skill làm theo tiêu chuẩn này; mức đã duyệt là chuẩn tối thiểu.

### 2026-11-15 — 22 skill mới (decision 060) vào game, mỗi skill một VFX 3D riêng, tự chấm
✅ Đã làm: decision 060 (mở băng hẹp, ghi vào 021); `skills.json` thêm 22 skill đúng bản nháp đã duyệt; 8 quái thêm một skill quái; 10 loài thay một ô Unique (`species.<id>.unique`); 3 skill quái VOID + Giáo Lăng Kính chưa gắn quái. 22 hiệu ứng mới (`glowExtra`, `riftExtra`, `waterExtra`, `steelExtra`, `stoneExtra`), kịch bản `battle_fx.json` nhân từ skill cùng dạng; hợp đồng nhìn thấy ở `scenarios/skills/<id>.md`; `VFX3D_SKILL_INVENTORY.md` sinh lại (134 skill).
🧪 `npm run check`: typecheck, lint, guard, assets:check xanh; test chỉ 4 đỏ có từ trước. FPS RTX 3050 60 fps. Ảnh `docs/animation/vfx3d/new/`. Tự chấm 7–7,5.
⚠️ Bot cân bằng (decision 060, mục cuối): Rừng và tuần 30 ngày không đổi; **Núi khó hơn rõ** ở Lv 7–13 (ví dụ tank+dps+support Lv 9: 40 → 32 %, void trio Lv 11: 57 → 38 %); Phế tích gần như không đổi. Không tự chỉnh số. Loài / ô / quái theo cột gợi ý của đề xuất. Tên / mô tả tiếng Anh của 22 skill thêm vào `content/i18n/en.json`.
👉 Chủ dự án: chấm 22 skill mới; quyết có giảm độ khó vùng Núi không; đổi loài / ô nếu muốn (một phần tử của `species.<id>.unique`).

### 2026-11-15 — VFX 3D: 4 tuyệt kỹ hỗ trợ, mỗi cái một hình; cả 112 skill đã dựng lại (decision 059)
✅ Đã làm: `ocean_song`, `holy_mountain`, `moon_lanterns`, `mother_forest` (`supportUlts.ts`) thay `ult_party` dùng chung. Phần "lên mọi kẻ địch" của tuyệt kỹ đứng ở phe ta dùng vị trí đối xứng qua giữa sân. Từ đây **cả 112 skill hiện có đã dựng lại** theo `docs/SKILL_ANIMATION_STANDARD.md`.
🧪 `npm run check`: typecheck, lint, guard, assets:check xanh; test 2117 / 2121: chỉ 4 đỏ có từ trước. FPS RTX 3050: cả bốn 60 fps. Ảnh `docs/animation/vfx3d/support/`. Tự chấm 7–7,5.
👉 Chủ dự án: chấm toàn bộ (bảng ở `docs/animation/vfx3d/SCORES.md`). Còn lại: 22 skill mới (decision 060), chốt P5.

### 2026-11-15 — VFX 3D: đòn class dựng lại theo từng skill (15 skill), tự chấm (decision 059)
✅ Đã làm: 15 hiệu ứng mới thay 6 hiệu ứng dùng chung (`class_strike`, `class_combo`, `class_orb`, `ground_stomp`, `class_rain`, `class_meteor`): `power_cleave`, `armor_crush`, `rend_tear`, `vital_pierce`, `finisher_x`, `combo_slash` (`classHit.ts`), `spell_lance`, `seal_stamp`, `energy_orb` (`classCast.ts`), `shadow_dance`, `stomp_quake`, `tremor_heave`, `element_rain`, `spell_storm`, `star_fall` (`classArea.ts`), màu theo hệ người tung. `battle_fx.json`: act `vfx3d` đổi `fx` và mốc (không đổi `timing`).
🧪 `npm run check`: typecheck, lint, guard, assets:check xanh; test 2117 / 2121: chỉ 4 đỏ có từ trước. Ảnh `docs/animation/vfx3d/class/`. Tự chấm 7–7,5.
👉 Chủ dự án: chấm đòn class. Còn lại: tuyệt kỹ hỗ trợ 4; 22 skill mới (decision 060).

### 2026-11-15 — VFX 3D: khiên / thủ / khiêu khích dựng lại theo từng loại (11 skill), tự chấm (decision 059)
✅ Đã làm: 11 hiệu ứng mới thay `shield_dome` dùng chung: `stone_skin`, `bronze_wall`, `iron_shell`, `taunt_call`, `hold_fast`, `fortress`, `bark_skin` (`guardFx.ts`), `mountain_shell`, `shield_wall`, `stone_guard`, `undying_spark` (`guardTeam.ts`), dùng lại đá (`stoneParts`), mảnh khiên (`steelParts`), vòm lục giác (`boonParts`). `battle_fx.json`: act `vfx3d` đổi `fx` và mốc (không đổi `timing`).
🧪 `npm run check`: typecheck, lint, guard, assets:check xanh; test 2117 / 2121: chỉ 4 đỏ có từ trước. Ảnh `docs/animation/vfx3d/support/`. Tự chấm 7–7,5.
👉 Chủ dự án: chấm nhóm khiên / thủ. Còn lại: đòn class 15, tuyệt kỹ hỗ trợ 4; 22 skill mới (decision 060).

### 2026-11-15 — VFX 3D: hỗ trợ tăng chỉ số dựng lại theo từng loại (12 skill), tự chấm (decision 059)
✅ Đã làm: 12 hiệu ứng mới thay `buff_up` dùng chung: `forge_fire`, `phase_shift`, `aim_focus`, `wind_dash`, `focus_charge`, `cheer_burst` (`boonUp.ts`), `ink_veil`, `guiding_lamp`, `swift_bolt`, `rally_wave`, `howl_wave`, `roar_wave` (`boonTeam.ts`); mũi tên theo màu chỉ số. `battle_fx.json`: act `vfx3d` của 12 skill đổi `fx` và mốc (không đổi `timing`).
🧪 `npm run check`: typecheck, lint, guard, assets:check xanh; test 2117 / 2121: chỉ 4 đỏ có từ trước. Ảnh `docs/animation/vfx3d/support/`. Tự chấm 7–7,5.
👉 Chủ dự án: chấm nhóm tăng chỉ số. Còn lại: khiên / thủ 11, đòn class 15, tuyệt kỹ hỗ trợ 4; 22 skill mới (decision 060).

### 2026-11-15 — VFX 3D: hỗ trợ hồi máu / thanh tẩy / đặc biệt dựng lại theo từng loại (15 skill), tự chấm (decision 059)
✅ Đã làm: 14 hiệu ứng mới thay `heal_bloom` / `cleanse` / `mp_channel` / `doom_mark` dùng chung: `wave_mend`, `dawn_mend`, `sprout_mend`, `mend_cross`, `second_wind`, `ward_mend` (`mendFx.ts`), `tide_song`, `blossom_regen`, `healing_rain`, `aura_regen`, `purify` (`mendArea.ts`), `mp_stream`, `doom_sigil`, `void_veil` (`boonSpecial.ts`); bộ phần chung `boonParts.ts`. Skill của dòng nguyên tố dùng chất liệu của dòng (nước, ánh sáng, cây, hư không). `battle_fx.json`: act `vfx3d` của 15 skill đổi `fx`, `at = impact − đỉnh hiệu ứng`, `dur` tới `timing.end` (không đổi `timing`).
🧪 `npm run check`: typecheck, lint, guard, assets:check xanh; test 2117 / 2121: chỉ 4 đỏ có từ trước. Ảnh `docs/animation/vfx3d/support/`. Tự chấm 7–7,5. Chỉ xem khung tĩnh.
👉 Chủ dự án: chấm nhóm hỗ trợ hồi máu. Còn lại: tăng chỉ số 12, khiên / thủ 11, đòn class 15, tuyệt kỹ hỗ trợ 4; 22 skill mới (decision 060).

### 2026-11-15 — VFX 3D: hệ Hư không dựng lại (P3, 4 / 4 skill), tự chấm (decision 059)
✅ Đã làm: `void_fist`, `void_vortex` (`riftFx.ts`), `sky_bell`, `mythic_awakening` (`riftUlts.ts`) trên `riftParts.ts` (khe nứt không gian có sao bên trong, viền tách màu lam / hồng; lõi đêm trong vòng xoáy; chuông trời sao trong suốt có vết nứt; mảnh không gian treo rồi tắt); bỏ `voidFx.ts`, `voidUlts.ts`. `battle_fx.json` không đổi.
🧪 `npm run check`: typecheck, lint, guard, assets:check xanh; test 2117 / 2121: chỉ 4 đỏ có từ trước. FPS trên RTX 3050: 60 fps (hai tuyệt kỹ, Xoáy). Ảnh `docs/animation/vfx3d/void/`. Tự chấm 7–7,5. Chỉ xem khung tĩnh.
👉 Chủ dự án: chấm hệ Hư không. Còn lại: hệ trống / class / hỗ trợ 57; 22 skill mới (decision 060).

### 2026-11-14 — VFX 3D: hệ Bóng tối dựng lại (P3, 7 / 7 skill), tự chấm (decision 059)
✅ Đã làm: `ink_spray`, `nightmare`, `shadow_bite`, `wraith_touch` (`shadeFx.ts`), `night_net`, `night_weave`, `curse_eyes` (`shadeArea.ts`) trên `shadeParts.ts` (khối mù đen mực viền tím mép bị nhiễu ăn, mắt, hàm bóng hai dải răng, lưới đêm có sao ở nút, mảnh mực); bỏ `darkFx.ts`, `darkArea.ts`. Phiên Fable dựng, bị ngắt trước khi chấm; phiên này chỉnh 6 skill che mục tiêu / sai vị trí rồi chấm. `battle_fx.json` không đổi. Tiêu chuẩn duyệt: `docs/SKILL_ANIMATION_STANDARD.md`.
🧪 `npm run check`: typecheck, lint, guard, assets:check xanh; test 2115 / 2121: 4 đỏ có từ trước + 2 `assetsCheck` quá 20 s (máy chậm). FPS trên RTX 3050: Lưới Dệt Đêm, Lưới Đêm, Ác Mộng 60 fps. Ảnh `docs/animation/vfx3d/dark/`. Tự chấm 7–7,5. Chỉ xem khung tĩnh, chưa xem clip.
👉 Chủ dự án: chấm hệ Bóng tối. Còn lại chưa dựng lại: Hư không 4, hệ trống / class / hỗ trợ 57; 22 skill mới (decision 060) chưa bắt đầu.

### 2026-11-14 — VFX 3D: hệ Ánh sáng dựng lại (P3, 3 / 3 skill), tự chấm (decision 059, commit cục bộ)
✅ Đã làm: `light_ray`, `lumina_ray`, `rune_beam` (`glowFx.ts`) trên `glowParts.ts` (tia sáng có lõi trắng, vệt chạy dọc và lớp sơn ấm bên dưới; hào quang có tia mặt trời hoặc dải ký hiệu rune; lóe sáng dịu; đốm sáng bay lên); bỏ `lightFx.ts`. `battle_fx.json` không đổi.
🧪 `npm run check`: typecheck, lint, guard, assets:check xanh; test 2115 / 2121: 4 đỏ có từ trước + 2 `assetsCheck` quá 20 s (máy chậm). FPS trên RTX 3050: Tia Lumina, Đoàn Kỵ Thép, Địa Chấn Phong Ấn, Bão Gai 60 fps. Ảnh `docs/animation/vfx3d/light/`. Tự chấm 7,5–8.
👉 Chủ dự án: chấm hệ Ánh sáng. Còn lại chưa dựng lại: Bóng tối 7, Hư không 4, hệ trống / class / hỗ trợ 57; 22 skill mới (decision 060) chưa bắt đầu.

### 2026-11-14 — VFX 3D: hệ Kim dựng lại (P3, 6 / 6 skill), tự chấm (decision 059, commit cục bộ)
✅ Đã làm: `steel_slash`, `armor_break`, `steel_charge`, `metal_claw` (`steelFx.ts`), `bronze_fist` (`steelFist.ts`), `steel_cavalry` (`steelUlt.ts`) trên `steelParts.ts` (kim loại bóng dạng dải phản chiếu, vệt chém lưỡi liềm dày / mảnh, tia lửa va chạm, khiên tám mảnh ghép / vỡ); kỵ sĩ là tranh gốc vẽ bằng code hai tư thế phi. Bỏ `metalFx.ts`, `metalUlt.ts` (`metalParts.ts` còn vì các hệ chưa làm dùng). `battle_fx.json` không đổi.
🧪 `npm run check`: typecheck, lint, guard, assets:check xanh; test 2115 / 2121: 4 đỏ có từ trước + 2 `assetsCheck` quá 20 s (máy chậm). Ảnh `docs/animation/vfx3d/metal/`. Tự chấm 7–7,5.
⚠️ Bản đầu: Vuốt Thép là một khối trắng to, thép tối xỉn, đoàn kỵ cháy trắng; đã sửa và chụp lại. Chưa đo FPS riêng cho hệ này.
👉 Chủ dự án: chấm hệ Kim. Còn lại chưa dựng lại: Ánh sáng 3, Bóng tối 7, Hư không 4, hệ trống / class / hỗ trợ 57; 22 skill mới (decision 060) chưa bắt đầu.

### 2026-11-14 — VFX 3D: hệ Đất dựng lại (P3, 5 / 5 skill), tự chấm (decision 059, commit cục bộ)
✅ Đã làm: `boulder_smash`, `quake_spikes`, `tusk_charge`, `rock_fist` (`stoneFx.ts`), `seal_quake` (`stoneSeal.ts`) trên `stoneParts.ts` (đá mặt cắt ba tông, tảng đá / gai đá méo theo seed, vết nứt lan, mảnh vụn và bụi); bỏ `earthFx.ts` (`earthParts.ts` còn vì các hệ chưa làm dùng). `battle_fx.json` không đổi.
🧪 `npm run check`: typecheck, lint, guard, assets:check xanh; test 2115 / 2121: 4 đỏ có từ trước + 2 test `assetsCheck` quá 20 s; chạy riêng `assetsCheck` với `--testTimeout 120000` thì 9 / 9 qua (máy chậm). Sau lần check đó chỉ còn chỉnh hình nắm đấm / ngà: đã chạy lại typecheck, lint, guard (xanh), chưa chạy lại toàn bộ test. Ảnh `docs/animation/vfx3d/earth/`. Tự chấm 7–7,5.
⚠️ Nắm đấm đá và ngà lúc đầu dưới 7 (giống chồng đá / dải nhạt), đã nắn lại và chụp cận. Chưa đo FPS riêng cho hệ này.
👉 Chủ dự án: chấm hệ Đất. Còn lại chưa dựng lại: Kim 6, Ánh sáng 3, Bóng tối 7, Hư không 4, hệ trống / class / hỗ trợ 57; 22 skill mới (decision 060) chưa bắt đầu.

### 2026-11-13 — VFX 3D: hệ Thiên nhiên dựng lại (P3, 7 / 7 skill), tự chấm (decision 059, commit cục bộ)
✅ Đã làm: `thorn_volley`, `vine_whip`, `spore_cone` (`plantHits.ts`), `root_bind`, `root_quake`, `corrupt_bloom`, `thorn_storm` (`plantArea.ts`) trên `plantParts.ts` (thân dây / rễ là dải luôn quay về camera, uốn theo đường đi cho từng khung; lá bay, hoa nở, mây bào tử); bỏ `natureHits.ts`, `natureArea.ts` (`natureParts.ts` còn vì các hệ chưa làm dùng `seeds`). `battle_fx.json` không đổi.
🧪 `npm run check`: typecheck, lint, guard, assets:check xanh; test 2116 / 2121: 4 đỏ có từ trước + `assetsCheck` quá 20 s (máy chậm, đã ghi trong handover). Ảnh `docs/animation/vfx3d/nature/`. Tự chấm 7–7,5 (bảng ở `SCORES.md`).
⚠️ Gai của Gai Độc lúc đầu chìm hẳn vào nền cỏ (nhỏ, nhạt): đã đổi sang gai sẫm, to, có ánh sáng bám theo. Chưa đo FPS riêng cho hệ này.
👉 Chủ dự án: chấm hệ Thiên nhiên. Còn lại chưa dựng lại: Đất 5, Kim 6, Ánh sáng 3, Bóng tối 7, Hư không 4, hệ trống / class / hỗ trợ 57; 22 skill mới (decision 060) chưa bắt đầu.

### 2026-11-13 — VFX 3D: hệ Lửa dựng lại (P3, 10 / 10 skill), tự chấm (decision 059, commit cục bộ)
✅ Đã làm: `claw_clamp`, `jaw_flame`, `hammer_slam`, `lava_glob` (`fireHits.ts`), `lava_flood`, `magma_cone`, `meteor_rain`, `flame_pillars` (`fireArea.ts`), `forge_ult` (`fireUlts.ts`) viết lại trên `flameParts.ts` (ngọn lửa fbm, sắt nung, dung nham có vỏ nứt, vụ nổ lửa, khói); bỏ `fireParts.ts`. `battle_fx.json`: chỉ đổi màu `tint` của Lò Rèn sang tối ấm. Lớp nén sáng (`post3d.ts`) giữ sắc độ lâu hơn.
🧪 `npm run check`: typecheck, lint, guard, assets:check xanh; test 2117 / 2121, 4 đỏ có từ trước (2 `studio.test`, `assets.test`, `decor.test`). Ảnh `docs/animation/vfx3d/fire/`. Tự chấm 7–7,5 (bảng ở `SCORES.md`).
⚠️ Càng Nung và Cắn Than Hồng dùng chung một khung (khác nanh, màu, nhiệt). Ảnh hệ Sét và Nước chụp trước khi đổi nén sáng, chưa chụp lại. FPS trên RTX 3050 (Chrome headless, 1600 × 900): Lò Rèn, Mưa Thiên Thạch, Lửa Tượng Thần 60 fps; chưa đo trong Electron.
👉 Chủ dự án: chấm hệ Lửa. Còn lại chưa dựng lại: Thiên nhiên 7, Đất 5, Kim 6, Ánh sáng 3, Bóng tối 7, Hư không 4, hệ trống / class / hỗ trợ 57; 22 skill mới (decision 060) chưa bắt đầu.

### 2026-11-12 — VFX 3D: hệ Nước dựng lại (P3, 6 / 6 skill), tự chấm (decision 059, commit cục bộ)
✅ Đã làm: `bubble_shot`, `bubble_spray`, `tsunami_sweep` (`waterFx.ts`), `ice_bloom`, `frost_breath` (`frostFx.ts`); `waterParts.ts` thêm vỏ bong bóng và con sóng nhìn ngang; bỏ `bubbles.ts`, `tsunami.ts`, `iceFx.ts`. Kịch bản (`battle_fx.json`) của 5 skill không đổi.
🧪 `npm run check` đầy đủ sau hệ Sét và Nước: typecheck, lint, guard, assets:check xanh; test 2117 / 2121, vẫn 4 đỏ có từ trước (2 `studio.test`, `assets.test`, `decor.test`). Ảnh `docs/animation/vfx3d/water/`. Tự chấm 7–8 (bảng ở `SCORES.md`).
⚠️ Cột nước từng mục tiêu của Sóng Thần còn to.
👉 Chủ dự án: chấm hệ Nước. Còn lại chưa dựng lại: Lửa 9, Thiên nhiên 7, Đất 5, Kim 6, Ánh sáng 3, Bóng tối 7, Hư không 4, hệ trống / class / hỗ trợ 57; 22 skill mới (decision 060) chưa bắt đầu.

### 2026-11-12 — VFX 3D: hệ Sét dựng lại (P3, 7 / 7 skill), tự chấm (decision 059, commit cục bộ)
✅ Đã làm: `thunder_strike`, `spark_peck`, `lightning_dive` (`stormFx.ts`), `call_thunder`, `thunder_command`, `thunder_rush` (`stormArea.ts`) trên bộ phần giông bão (`stormParts.ts`: mây có khối, sét phân nhánh vẽ lại mỗi 45 ms, lóe, vòng chấn, vết cháy, điện bò); bỏ `lightningFx.ts`, `lightningArea.ts`. Kịch bản 6 skill: `tint` tối nền. Sửa lỗi `struck` lẫn phe.
🧪 typecheck, lint, guard xanh; test `battleFxContent`, `battleScript` qua. Ảnh `docs/animation/vfx3d/lightning/`. Tự chấm 6,5–8 (bảng ở `SCORES.md`).
⚠️ Mổ Tia Điện còn 6,5 (dưới 7): tia xuất phát sớm hơn cú lao của quái. Nền không tối lại ở đòn do quái tung dù kịch bản có `tint`: chưa tìm nguyên nhân.
👉 Chủ dự án: chấm hệ Sét. Còn lại chưa dựng lại: Nước 5, Lửa 9, Thiên nhiên 7, Đất 5, Kim 6, Ánh sáng 3, Bóng tối 7, Hư không 4, hệ trống / class / hỗ trợ 57; 22 skill mới (decision 060) chưa bắt đầu.

### 2026-11-12 — VFX 3D: hạ tầng hình ảnh (P1) và ba skill pilot dựng lại (P2), tự chấm (decision 059, commit cục bộ)
✅ Đã làm: hậu kỳ HDR + bloom + lớp cộng sáng thật (`post3d.ts`, `stage3d.ts`), atlas 16 hình hạt, hạt dạng quad, sét phân nhánh, bộ emitter, phần nước / giông / lửa / phượng hoàng; nối Cường độ hiệu ứng (off / light / full) vào lớp 3D; env có mục tiêu thật của lượt đánh. Dựng lại `skill_ult_trident`, `skill_ult_phoenix`, `skill_ld_chain` kèm hợp đồng nhìn thấy; `battle_fx.json` của Chuỗi Sét và Phượng Hoàng chỉnh mốc trình diễn (không đổi `timing`).
📁 `src/areas/adventure/scene/battle/vfx3d/{post3d,glsl,atlas,quads,lines,fxKit,waterParts,stormParts,stormFx,flameParts,phoenixParts,phoenixFx,tridentSea,stage3d}.ts`, `fxActs.ts`, `fxPlayer.ts`, `BattleScene.ts`, `ui/battleScript.ts`, `ui/adventureUi.ts`, `scripts/animation/{shots,fps}.ts`, `scripts/anim-review/lib/session.ts`.
🧪 `npm run check`: typecheck, lint, guard, assets:check xanh; test 2117 / 2121, 4 đỏ có từ trước (2 `studio.test` thiếu tag `pre-unity-studio`, `assets.test` + `decor.test` do `content/farm/layout.json` của chủ dự án). FPS trên RTX 3050 (Chrome headless, 1600 × 900): 60 fps cả ba. Ảnh: `docs/animation/vfx3d/pilot/`.
⚠️ Tự quyết: tắt quản lý màu của Three trong lớp 3D; mức `off` vẫn vẽ hiệu ứng skill tối thiểu; Chuỗi Sét bỏ hit-stop ở tia đầu, hai tia đầu chỉ chớp nhẹ. Chưa đo Electron, chưa xem clip chuyển động. 109 skill còn lại chưa dựng lại; 22 skill mới (decision 060) chưa bắt đầu.
👉 Chủ dự án: chấm ba pilot (bảng tự chấm ở `docs/animation/vfx3d/SCORES.md`, có cách mở Chuỗi Sét trong Battle Lab).

### 2026-11-12 — Handover cho Fable 5.2 làm tiếp VFX 3D (chưa commit)
✅ Đã làm: `docs/handover/FABLE_VFX3D_HANDOVER.md` (kế hoạch theo cổng, kiến trúc, bẫy, luật), `docs/handover/FABLE_SESSION_PROMPT.md` (prompt mở phiên), `docs/handover/VFX3D_SKILL_INVENTORY.md` (sinh tự động 112 skill), `docs/animation/SKILL_DESCRIPTION_STANDARD.md` (chuẩn mô tả + hợp đồng nhìn thấy + chuẩn từng hệ), `docs/animation/NEW_SKILLS_PROPOSAL.md` + `new_skills.draft.json` (22 skill mới, **chưa áp dụng**, cần decision 060), công cụ `scripts/animation/{shots,skillInventory,checkNewSkills}.ts`.
🧪 `checkNewSkills.ts`: 22/22 skill hợp lệ theo schema thật; `shots.ts` chạy thử trên skill_ult_trident; lint, guard, typecheck scripts xanh. Chưa chạy lại `npm run check` đầy đủ sau các file này (chỉ thêm tài liệu và script).
⚠️ Skill mới chưa vào `content/` (gameplay đóng băng). Cây làm việc còn nhiều thay đổi chưa commit, gồm hai thay đổi không phải của 3D (`content/farm/layout.json`, `tools/admin/battleLab.ts`).
👉 Chủ dự án: mở phiên Fable bằng prompt trong `docs/handover/FABLE_SESSION_PROMPT.md`; duyệt (hoặc sửa) `NEW_SKILLS_PROPOSAL.md`; quyết có commit phần 3D hiện có trước khi Fable làm tiếp không.

### 2026-11-11 — Chỉnh điểm yếu của VFX 3D (decision 059, chưa commit)
✅ Đã làm: chỉnh 17 hiệu ứng yếu nhất (bàn tay hồn ma, lưới đêm, mây giông, nắm đấm đá / đồng, càng, hàm, kỵ sĩ, chuông, tia nhiều màu, vòng rune, gai, hoa, vệt vuốt); ảnh `docs/animation/vfx3d/weak_fixes_3d.jpg`. Trước đó đã chạy `npm run check` đầy đủ: sửa layout `battle_fx.json` bằng `npm run content:fmt`.
🧪 typecheck, lint, guard xanh; test liên quan qua. Chưa chạy lại `npm run check` đầy đủ sau đợt chỉnh này, chưa đo FPS.
⚠️ Còn: 4 tuyệt kỹ hỗ trợ cùng một hình, đòn class giống nhau, kỵ sĩ phẳng, Phượng Hoàng thiếu lông đuôi.
👉 Chủ dự án: xem lại trong Admin → Animation trận; quyết định giữ hay gỡ lớp 3D.

### 2026-11-11 — VFX 3D cho 57 skill hệ trống / class / hỗ trợ: cả 112 skill đã có 3D (decision 059, chưa commit)
✅ Đã làm: 13 hiệu ứng tham số hóa (`supportFx.ts`, `classFx.ts`, `partyUlt.ts`); act `vfx3d` thêm `color`; env thêm `color`, `row`; `battle_fx.json` thay act 2D của 57 skill bằng một `vfx3d`, mốc `at` căn theo `timing.impact`; bảng ở `docs/animation/SKILL_REVIEW.md`; ảnh `docs/animation/vfx3d/classless_group_3d.jpg`.
🧪 typecheck, lint, guard xanh; 78 test liên quan qua. Chụp 14 mẫu đại diện ở Battle Lab (không chụp từng skill trong 57). Chưa chạy `npm run check` đầy đủ, chưa đo FPS.
⚠️ Các skill cùng loại trông giống nhau (khác màu); 4 tuyệt kỹ hỗ trợ cùng một hình; chỉ xem mẫu, chưa xem mọi skill.
👉 Chủ dự án: xem trong Admin → Animation trận; quyết định giữ hay gỡ lớp 3D (decision 059); nếu giữ: chạy `npm run check` đầy đủ, đo FPS trên máy thật, chỉnh các điểm yếu, rồi commit.

### 2026-11-11 — VFX 3D cho nhóm Hư không (decision 059, chưa commit)
✅ Đã làm: 4 hiệu ứng 3D cho 4 skill Hư không (`voidFx.ts`); `battle_fx.json` thay act 2D bằng `vfx3d`; bảng ở `docs/animation/SKILL_REVIEW.md`; ảnh `docs/animation/vfx3d/void_group_3d.jpg`. Tổng 55 skill đã có VFX 3D.
🧪 typecheck, lint, guard xanh; 78 test liên quan qua. Chụp ở Battle Lab. Chưa chạy `npm run check` đầy đủ, chưa đo FPS.
⚠️ Chuông ở sát mép phải; 4 tia nhiều màu cộng lại thành trắng. Còn lại chưa làm: skill hệ trống (`null`: 14 unique, 4 ultimate, 16 class, 8 enemy) và class SELF.
👉 Chủ dự án: xem 4 skill trong Admin → Animation trận; chọn việc tiếp (hệ trống / SELF) hoặc chỉnh Hư không.

### 2026-11-11 — VFX 3D cho nhóm Bóng tối (decision 059, chưa commit)
✅ Đã làm: 7 hiệu ứng 3D cho 7 skill Bóng tối (`darkFx.ts`, `darkArea.ts`); `battle_fx.json` thay act 2D bằng `vfx3d`; hạ ngưỡng "50 ảnh" trong `tests/unit/battleFxContent.test.ts` (đã ghi lý do ở decision 059); bảng ở `docs/animation/SKILL_REVIEW.md`; ảnh `docs/animation/vfx3d/dark_group_3d.jpg`. Tổng 51 skill đã có VFX 3D.
🧪 typecheck, lint, guard xanh; 78 test liên quan qua. Chụp ở Battle Lab. Chưa chạy `npm run check` đầy đủ, chưa đo FPS.
⚠️ Chạm Hồn Ma yếu (bàn tay khó nhận ra); lưới đêm ở cao nên mờ.
👉 Chủ dự án: xem 7 skill trong Admin → Animation trận; chọn nhóm tiếp (Hư không, hệ trống, class SELF) hoặc chỉnh Bóng tối.

### 2026-11-11 — VFX 3D cho nhóm Ánh sáng (decision 059, chưa commit)
✅ Đã làm: 3 hiệu ứng 3D cho 3 skill Ánh sáng (`lightFx.ts`); `battle_fx.json` thay act 2D (kể cả `beam`) bằng `vfx3d`; bảng ở `docs/animation/SKILL_REVIEW.md`; ảnh `docs/animation/vfx3d/light_group_3d.jpg`. Tổng 44 skill đã có VFX 3D.
🧪 typecheck, lint, guard xanh; 78 test liên quan qua. Chụp ở Battle Lab. Chưa chạy `npm run check` đầy đủ, chưa đo FPS.
⚠️ Vòng rune trên đầu của Tia Rune mờ; tia của Tia Sáng mảnh.
👉 Chủ dự án: xem 3 skill trong Admin → Animation trận; chọn nhóm tiếp (Bóng tối, Hư không, hệ trống, class SELF) hoặc chỉnh Ánh sáng.

### 2026-11-11 — VFX 3D cho nhóm Sét (decision 059, chưa commit)
✅ Đã làm: 7 hiệu ứng 3D cho 7 skill Sét (`lightningFx.ts`, `lightningArea.ts`, `lightningParts.ts`); `battle_fx.json` thay act 2D bằng `vfx3d`; bảng ở `docs/animation/SKILL_REVIEW.md`; ảnh `docs/animation/vfx3d/lightning_group_3d.jpg`. Tổng 41 skill đã có VFX 3D.
🧪 typecheck, lint, guard xanh; 78 test liên quan qua. Chụp ở Battle Lab. Chưa chạy `npm run check` đầy đủ, chưa đo FPS.
⚠️ Mổ Tia Điện nhỏ; mây giông là dải tối chưa có hình mây; Chuỗi Sét, Mổ Tia Điện, Bổ Nhào chụp lần đầu, chưa xem lại sau khi chỉnh tia.
👉 Chủ dự án: xem 7 skill trong Admin → Animation trận; chọn nhóm tiếp (Ánh sáng, Bóng tối, Hư không, hệ trống, class SELF) hoặc chỉnh Sét.

### 2026-11-11 — VFX 3D cho nhóm Kim (decision 059, chưa commit)
✅ Đã làm: 6 hiệu ứng 3D cho 6 skill Kim (`metalFx.ts`, `metalUlt.ts`, `metalParts.ts`); `battle_fx.json` thay act 2D bằng `vfx3d` và chỉnh `timing.end`; bảng ở `docs/animation/SKILL_REVIEW.md`; ảnh `docs/animation/vfx3d/metal_group_3d.jpg`. Tổng 34 skill đã có VFX 3D.
🧪 typecheck, lint, guard xanh; 78 test liên quan qua. Chụp ở Battle Lab. Chưa chạy `npm run check` đầy đủ, chưa đo FPS.
⚠️ Kỵ sĩ đồng còn là bóng nâu phẳng; nắm đấm đồng là khối nâu; vệt vuốt nhỏ.
👉 Chủ dự án: xem 6 skill trong Admin → Animation trận; chọn nhóm tiếp theo (Sét, Ánh sáng, Bóng tối, Hư không, hệ trống, class SELF) hoặc chỉnh Kim.

### 2026-11-11 — VFX 3D cho nhóm Đất (decision 059, chưa commit)
✅ Đã làm: 5 hiệu ứng 3D cho 5 skill Đất (`earthFx.ts`); `battle_fx.json` thay act 2D bằng `vfx3d` và chỉnh `timing.end`; bảng ở `docs/animation/SKILL_REVIEW.md`; ảnh `docs/animation/vfx3d/earth_group_3d.jpg`. Tổng 28 skill đã có VFX 3D.
🧪 typecheck, lint, guard xanh; 78 test liên quan qua. Chụp ở Battle Lab. Chưa chạy `npm run check` đầy đủ, chưa đo FPS.
⚠️ Nắm đấm đá giống cột đá; Húc Nanh chủ yếu là bụi.
👉 Chủ dự án: xem 5 skill trong Admin → Animation trận; chọn nhóm tiếp theo (Kim, Sét, Ánh sáng, Bóng tối, Hư không) hoặc chỉnh Đất.

### 2026-11-11 — VFX 3D cho nhóm Thiên nhiên (decision 059, chưa commit)
✅ Đã làm: 7 hiệu ứng 3D cho 7 skill Thiên nhiên (`natureHits.ts`, `natureArea.ts`, `natureParts.ts`); `battle_fx.json` thay act 2D bằng `vfx3d` và chỉnh `timing.end`; bảng đối chiếu ở `docs/animation/SKILL_REVIEW.md`; ảnh `docs/animation/vfx3d/nature_group_3d.jpg`.
🧪 typecheck, lint, guard xanh; 78 test liên quan qua. Chụp ở Battle Lab. Chưa chạy `npm run check` đầy đủ, chưa đo FPS. Tổng cộng 23 skill đã có VFX 3D.
⚠️ Gai nhỏ / tối màu, hoa Nhiễm Độc đơn giản; chưa chỉnh sau lần xem đầu.
👉 Chủ dự án: xem 7 skill trong Admin → Animation trận; chọn nhóm tiếp theo (Đất, Kim, Sét…) hoặc chỉnh Thiên nhiên.

### 2026-11-11 — Chỉnh nhóm Lửa lần 2 (decision 059, chưa commit)
✅ Đã làm: Phượng Hoàng dựng lại (chim xòe cánh vỗ, đuôi rủ, bóng lớn); búa và đe là sắt có khối với mặt sáng; hàm Cắn Than Hồng nanh trắng nóng + chớp. Ảnh `docs/animation/vfx3d/fire_fixes_3d.jpg`; bảng ở `docs/animation/SKILL_REVIEW.md` cập nhật.
🧪 typecheck, lint, guard xanh; 78 test liên quan qua. Chưa chạy `npm run check` đầy đủ, chưa đo FPS.
⚠️ Còn thô: thanh hàm là phiến đỏ phẳng; chim chưa có lông đuôi thật; Càng Nung nhỏ. Tôi mất thời gian vì chụp sai mốc (xem decision 059).
👉 Chủ dự án: xem lại 4 skill đã chỉnh; chọn nhóm tiếp theo.

### 2026-11-11 — VFX 3D cho nhóm Lửa (decision 059, chưa commit)
✅ Đã làm: 10 hiệu ứng 3D cho 10 skill Lửa (`fireHits.ts`, `fireArea.ts`, `fireUlts.ts`, `fireParts.ts`); `battle_fx.json` thay act 2D bằng `vfx3d` và chỉnh `timing.end`; bảng đối chiếu mô tả ở `docs/animation/SKILL_REVIEW.md`; ảnh `docs/animation/vfx3d/fire_group_3d.jpg`.
🧪 typecheck, lint, guard xanh; 78 test animation / battle / content qua. Chụp ở Battle Lab. Chưa chạy `npm run check` đầy đủ, chưa đo FPS.
⚠️ Yếu: hình Phượng Hoàng, hàm Cắn Than Hồng, búa / đe còn khối phẳng. Càng Nung và Phun Dung Nham (người chơi) mới chụp lúc dựng.
👉 Chủ dự án: xem 10 skill Lửa trong Admin → Animation trận, chấm; chọn nhóm tiếp theo hoặc chỉnh Lửa.

### 2026-11-11 — Mở rộng VFX 3D sang cả nhóm Nước (decision 059, chưa commit)
✅ Đã làm: 5 hiệu ứng 3D mới (bong bóng, phun bọt, sóng thần, đóng băng, hơi thở băng) + sửa Đinh Ba; `battle_fx.json` của 5 skill thay act 2D bằng `vfx3d`; hai skill băng bỏ bọc băng của skill (trạng thái tự vẽ); sửa cỡ hạt (nhân `POINT_SCALE`); `timing.end` của 5 skill tăng bằng độ dài act 3D.
🧪 typecheck, lint, guard xanh; 78 test animation / battle / content qua. Chụp từng skill ở Battle Lab (`docs/animation/vfx3d/water_group_3d.jpg`). Chưa chạy `npm run check` đầy đủ, chưa đo FPS lại.
⚠️ Sóng thần còn giống khối sóng có đuôi mờ; cue choáng 30 % của Đinh Ba chưa làm; bong bóng chưa có bloom; lượt của 5 skill dài hơn 150–650 ms.
👉 Chủ dự án: xem 6 skill Nước trong Admin → Animation trận; chấm; quyết định mở rộng nhóm Lửa hay chỉnh nhóm Nước.

### 2026-11-11 — Thử lớp VFX 3D (Three.js) cho Đinh Ba Hải Vương (decision 059, chưa commit)
✅ Đã làm: act `vfx3d` + lớp `vfx3d/` (renderer Three.js → texture Phaser, camera cố định, hiệu ứng là hàm thuần theo đồng hồ trận), hiệu ứng `trident_sea`; `battle_fx.json` của `skill_ult_trident` thay các act 2D bằng 3D; thêm `three` + `@types/three`; ghi `THIRD_PARTY.md`, decision 059.
🧪 typecheck, lint, guard xanh; 78 test animation / battle / content qua. Chụp trước / sau bằng Playwright ở Battle Lab. Đo khung bằng GPU phần mềm: 25,1 → 32,6 ms. Chưa chạy `npm run check` đầy đủ.
⚠️ Chưa đo trên GPU thật, chưa thử Electron, chưa có bloom / chất lượng thấp / setting Cường độ; mới 1 skill. Phiên thử đã chạy server dev admin cổng 5175.
👉 Chủ dự án: xem Đinh Ba Hải Vương trong Admin → Animation trận, chấm 3D so với 2D; quyết định mở rộng hay gỡ.

### 2026-11-11 — Bỏ phương án Unity, chuyển animation / VFX sang code Phaser (decision 058, nhánh `feature-plot-upgrade`)
✅ Đã làm: chủ dự án bác phương án Unity Studio; viết decision 058 thay 051 (art giữ nguyên, animation / VFX bằng code qua FeedbackDirector, không 3D), đánh dấu 051, `UNITY_STUDIO_PLAN.md`, `docs/studio/STATUS.md` là hết hiệu lực, cập nhật dòng Sobi Studio ở trên.
🧪 Chỉ sửa tài liệu, không chạy `npm run check`.
⚠️ Chưa làm: dọn `studio/`, `scripts/studio/`, `tests/scripts/studio.test.ts` (2 test hỏng vì thiếu tag `pre-unity-studio`), dòng Unity ở `THIRD_PARTY.md`; chưa bắt đầu rà skill.
👉 Chủ dự án: xác nhận decision 058; cho phép bắt đầu rà nhóm skill đầu tiên (bảng skill → mô tả → hiệu ứng); trả lời các câu mở trong `docs/research/2d-3d-strategy/00_EXECUTIVE_SUMMARY.md`.

### 2026-11-10 — Decision 057 xong B6, B7, B5 (tiếp phiên trước bị dừng giữa chừng); đóng băng lại (nhánh `feature-plot-upgrade`, chưa merge)
✅ Đã làm: **B6** hiệu ứng nâng bậc / mở tầng - khu (vòng sáng, từng ô sáng lần lượt, cánh hoa bay, vệt sáng mờ trên trời; lớn dần theo bậc; theo cài đặt Cường độ hiệu ứng, tắt khi Giảm chuyển động) qua bảng feedback → FeedbackDirector → scene Cloud / Garden. **B7** tầng mây / khu đất tự đổi mẫu theo giờ trong ngày hoặc theo mùa (bảng `auto` trong `content/shared/plotSkins.json`; chỉ hiện mẫu đã đúc, không có mẫu hợp thì giữ mẫu người chơi chọn; save chỉ thêm cờ `tierSkinAuto` / `zoneSkinAuto`), hàng nút "Tự đổi mẫu" trong Xưởng đúc khuông, nền chuyển mềm 0,9 giây. **B5** vị trí trong cảnh của Cloud, Garden, Aquarium chuyển sang `content/<area>/layout.json`; Admin có trang "📐 Bố cục khu" kéo-thả. Decision 057 chuyển "Đã làm, đóng băng lại", ghi chú ở decision 021.
📁 `src/systems/animation/upgradeFx.ts`, `src/ui/world/{upgradeBurst,skinBackdrop,skinForgeVm}.ts`, `src/core/plots/skinAuto.ts`, `src/core/config/areaLayout.ts`, `content/{cloud,garden,aquarium}/layout.json`, `content/schemas/shared/{areaLayout,plotSkins}.ts`, `content/shared/plotSkins.json`, `src/areas/{cloud,garden}/**` (state, actions, events, feedback, derived, scene, ui), `src/areas/aquarium/scene/aquariumView.ts`, `tools/admin/{areaLayout,areaLayoutModel}.ts`, `scripts/admin/contentCatalog.ts`, test `upgradeFx`, `skinAuto`, `areaLayout`.
🧪 `npm run check`: typecheck, lint, guard, assets:check xanh; test 2114 / 2121. 7 test đỏ, không cái nào do việc này: 2 (`assets.test.ts` thiếu chỗ đặt `prop_mushroom`, `decor.test.ts` `DECOR_HAY_BALE`) do bản sửa `content/farm/layout.json` chưa commit của chủ dự án; 3 `assetsCheck.test.ts` "Test timed out in 20000ms" (máy chậm, đã biết); 2 `studio.test.ts` thiếu tag git `pre-unity-studio` (đã biết). Sandbox `sandbox-plot`: nâng Tầng 9 bậc 3 → 4 thấy hiệu ứng, hộp thoại tự đóng; bật "Theo giờ trong ngày" ban đêm → cảnh hiện Tinh Tú trong khi mẫu đã chọn vẫn là Mặc định. Admin: kéo chấm, phím mũi tên, lưu ghi đúng file (đã trả file về số gốc).
⚠️ Tự quyết: hộp thoại Nâng bậc tự đóng sau khi nâng thành công (trước đây ở lại và che mất cảnh); bảng mẫu theo giờ / mùa là đề xuất của agent (sửa ở Admin → Nội dung game → Mẫu khuông); B5 chỉ làm cho Cloud / Garden / Aquarium (Farm, Sảnh đã có "Bố cục cảnh", Adventure có trình dựng bản đồ) và chỉ chuyển vị trí, không chuyển art / lớp / chuyển động. Chưa làm: xem thử "tự đổi mẫu" trong Admin plot-lab; chưa xem lại 3 cảnh trong game sau B5 (khung xem trước bị ẩn), dựa vào test giữ nguyên toạ độ. Server dev của một phiên khác đang dùng chung thư mục sandbox `sobiworld-plot` (cổng 5192), phiên này chạy cổng 5193.
👉 Chủ dự án: nâng một tầng / khu để xem hiệu ứng ở cả ba mức Cường độ; thử "Tự đổi mẫu" theo giờ và theo mùa; mở Admin → "Bố cục khu" kéo thử rồi Lưu; xử lý bản sửa `content/farm/layout.json` (thiếu `prop_mushroom` và 2 chỗ của `DECOR_HAY_BALE`).

### 2026-11-09 — Level 100, bậc nâng cấp tầng mây / khu đất, đúc mẫu khuông (decision 056, nhánh `feature-plot-upgrade`, chưa merge)
✅ Đã làm: World Level 1–100 (thưởng mỗi cấp qua sổ cái, 8 thành tựu cấp 30–100, save thế giới v13); 5 bậc mỗi tầng mây / khu đất (bội thu theo `ctx.rng`, cổng đủ ô + cấp 12 / 25 / 40 / 60, giá xu + vật phẩm, KN một lần; Cloud slice v3, Garden slice v2); UI (dòng bậc + nút Nâng bậc, hộp thoại Trước / Sau, dòng bậc trên thẻ ô, toast, Admin); cảnh theo bậc (26 ảnh `scn_*` placeholder + khung viền bậc vẽ bằng code); Xưởng đúc khuông (4 mẫu, trả xu hoặc Gems, áp theo tầng / khu, 12 ảnh `skin_*` placeholder); bot kinh tế; đặc quyền bậc 5 của Cloud (tưới miễn phí 25 %). Đóng băng lại.
⚠️ Không làm: đặc quyền chống héo 72 giờ của Garden (lý do ở log). Số liệu không đổi sau khi chạy bot (bậc theo cổng cấp). Chỉ 4 mẫu nên Gems vẫn dư.
👉 Chủ dự án: duyệt con số / tên bậc & mẫu; tạo ảnh theo `asset/batches/cloud-06-rank-scenery`, `garden-05-rank-scenery`, `plots-01-skins` (.json + .md, working files in `art_inbox/.batch/<id>/`); xem `docs/PLOT_UPGRADE_LOG.md`.

### 2026-11-09 — Uốn theo thân cho mọi hoa Sobi Cloud và cây Sobi Garden (chủ dự án duyệt bản thử)
✅ Đã làm: Cloud bỏ danh sách loài thử, **mọi hoa** uốn theo thân (`CLOUD_VIEW.bend`, số giữ như bản thử). Garden: **mọi cây** uốn theo thân (`GARDEN_VIEW.bend`: gốc 10 %, bông cứng từ 62 %, trễ 0,7; ngọn nghiêng mầm 2,1° / lớn 3,3° / chín 4,2° / héo 1,2° — số của Cloud thu theo tỉ lệ sway vốn êm hơn của Garden); cây đang chạy tween nhảy / nảy (chín, bón phân) vẫn uốn và theo đúng cỡ của tween; giảm chuyển động → ảnh đứng yên (`GardenField.rest`). `sway` cũ của hai khu chỉ còn dùng khi không có WebGL. Nhịp gió dùng chung một hàm `breezeAt` (`systems/animation/plantBend.ts`) cho Cloud, Garden và admin. Admin "Cây đung đưa": mỗi khu dùng số riêng của mình, dòng trạng thái ghi chỗ số nằm, "Sao chép số" chép đúng dòng của khu đang xem; bỏ nhãn "Đang thử".
📁 `src/systems/animation/{plantBend,index}.ts`, `src/areas/cloud/scene/{CloudScene,cloudFx,cloudView}.ts`, `src/areas/garden/scene/{GardenScene,gardenField,gardenView}.ts`, `tools/admin/{plantLab,plantLabScene,guideWorld}.ts`, `tools/admin/plantLab.css`, `tests/unit/plantBend.test.ts`, README `src/ui/world`, `tools/admin`.
🧪 `npm run check`: test 1958 / 1960 (vẫn 2 test studio hỏng vì thiếu tag `pre-unity-studio`). Trong game (sandbox riêng `sobiworld-bend`, chép từ save max): Garden lúa héo + bắp mầm vừa gieo, Cloud bồ công anh mầm (loài trước đây xoay cứng) đều uốn, đất đứng yên, không lỗi console. Admin: số Cloud / Garden, sao chép số đúng khu.
⚠️ Sâu của chim mây vẫn đứng yên trên thân như trước (cách cũ cũng vậy). Thêm cấu hình `sandbox-bend` vào `.claude/launch.json` để thử mà không đụng sandbox chung.

### 2026-11-09 — Admin: tab "🌿 Cây đung đưa" (nhóm Xưởng hoạt họa)
✅ Đã làm: tab riêng `#/plant-lab` (không gom vào "Rig sinh vật": cây không có xương, để riêng cho khỏi lẫn). Trên cùng là nút chọn khu **🌸 Sobi Cloud / 🌱 Sobi Garden**: mỗi khu chỉ hiện cây của khu đó, trên nền và ô đất của khu đó. Bấm một cây → bên trái cách cũ (xoay cứng), bên phải uốn theo thân, cùng nhịp; "Cả khu" xem tất cả cây cùng lúc (chọn Uốn / Xoay cứng). Giai đoạn, tốc độ, gió giật, "Hiện thân" (đường uốn, chấm vàng = gốc, chấm xanh = bông cứng từ). Thanh trượt: gốc đứng yên, bông cứng từ, ngọn trễ nhịp, ngọn nghiêng theo giai đoạn — chỉ xem thử; "Sao chép số" ra dòng `CLOUD_VIEW.bend`. Nhãn "Đang thử" = loài đã uốn trong game. Garden chưa bật trong game, tab xem trước bằng số của Cloud. Thêm mục hướng dẫn (`guideWorld.ts`). `BentPlant` chép thêm depth của ảnh.
📁 `tools/admin/{plantLab,plantLabScene}.ts`, `tools/admin/plantLab.css`, `tools/admin/{main,guideWorld}.ts`, `tools/admin/README.md`, `src/ui/world/bentPlant.ts`.
🧪 `npm run check` như trước (chỉ 2 test studio hỏng vì thiếu tag `pre-unity-studio`). Mở admin: Cloud (so sánh + hiện thân), Garden (cả khu), thanh trượt (kẹp gốc / bông cứng), nút về số game, sao chép số — đúng, không lỗi console.

### 2026-11-09 — Thử hoa uốn theo thân ở Sobi Cloud (chủ dự án yêu cầu làm thử)
✅ Đã làm: bộ uốn cây dùng chung `systems/animation/plantBend.ts` (thuần, không cần dữ liệu riêng cho từng ảnh): gốc / ụ đất (`root` 10 % chiều cao) đứng yên, thân cong dần, phần ngọn từ `stiff` 62 % trở lên giữ cứng (bông chỉ xoay và dời theo thân, không méo), ngọn trễ nhịp thân `lag` 0,7 rad, thân giữ nguyên độ dài. Vẽ bằng `ui/world/bentPlant.ts`: một Rope dọc chép ảnh, vị trí, cỡ và tint của ảnh hoa mỗi khung; ảnh gốc vẫn ở đó cho tween hover, drone, sâu (chỉ trong suốt). Chỉ bật cho **Cúc Mây** và **Chuông Mộng** (`CLOUD_VIEW.bend.arts`); các hoa khác giữ cách xoay cứng cũ để so cạnh nhau. Nhịp, pha, gió giật giữ như cũ; độ nghiêng của ngọn: mầm 2,4°, lớn 3,8°, chín 5°, héo 1,4°. Không có WebGL hoặc bật giảm chuyển động → như cũ.
📁 `src/systems/animation/plantBend.ts`, `src/ui/world/bentPlant.ts`, `src/areas/cloud/scene/{CloudScene,cloudFx,cloudView}.ts`, `tests/unit/plantBend.test.ts`.
🧪 `npm run check`: typecheck, lint, guard, assets xanh; test 1957 / 1959 — 2 test `tests/scripts/studio.test.ts` hỏng vì checkout này thiếu tag git `pre-unity-studio` (không liên quan thay đổi). Xem trong game (sandbox-max, tầng 9 toàn Cúc Mây): gốc đứng yên, thân cong, bông nghiêng trái ↔ phải, không rách hình, không lỗi console.
⚠️ Sâu của chim mây vẫn đặt theo ảnh thẳng (lệch vài px so với thân đã uốn). Chưa áp cho Sobi Garden.
👉 Chủ dự án: trồng Cúc Mây / Chuông Mộng cạnh hoa khác ở Sobi Cloud, so cảm giác; chỉnh số ở `CLOUD_VIEW.bend` nếu cần.

### 2026-11-09 — Rà hiện trạng animation, cập nhật tài liệu cho khớp code
✅ Đã làm: đọc code + tài liệu animation, đối chiếu dữ liệu (`content/anim/rigs/*.json`, `battle_fx.json`, thư viện kịch bản). Cập nhật phần "Trạng thái hiện tại" (chuỗi nhánh GĐ14 chưa merge `main`; Studio chỉ còn chuyển động VFX; trận: 112 skill có kịch bản, 168 / 169 kịch bản còn `draft`; sinh vật: 43 con pose to pose, Bạch Tuộc skin một ảnh), `docs/animation/rig/ACCEPTANCE.md` (ghi chú pose to pose, A7, A9, D6), `ROADMAP.md` (thêm R1c, sửa R2b / R3 / R5), decision 051 (lưu ý mục "Thay thế" không còn hiệu lực).
🧪 Chỉ sửa tài liệu, không chạy `npm run check`.
👉 Chủ dự án: chấm lại A10–A13, B8 trên bản pose to pose; chọn hướng chuyển động cá Aquarium.

### 2026-11-08 — Sobi Studio: chuyển động cho 19 sheet VFX trận còn lại (chủ dự án đồng ý)
✅ Đã làm: `scripts/studio/fxMotion.ts` sinh recipe từ bảng `MOTIONS` (một dòng / hiệu ứng: neo, cách vào, lay, xoay); quy ước khung 2k = đưa tranh k vào (tranh trước tan dưới), 2k+1 = tranh k nguyên vẹn. Trận: `stripRange` / `stripStill` (`stripTiming.ts`) quy đổi chỉ số khung cũ khi sheet 24 fps — dùng ở `fxActs` (dải `frames`, decal mặc định khung 2) và `statusBadges` (`cover.frame` của đóng băng); 30 chỗ gọi theo chỉ số trong `battle_fx.json` không phải sửa. 19 sheet đã nhập (8 khung @24 fps). Bỏ `fx_wave_rise` (đã 8 khung 512 px, gấp đôi ~16 MB GPU). Rune: giảm phóng / xoay ở khung đầu vì tranh gốc có rune sát mép bị cắt.
🧪 Kiểm: soi cả 19 sheet ở cỡ thu nhỏ và từng hiệu ứng nghi vấn ở cỡ đầy đủ; trong trận (Battle Lab mỗi 40 ms, cũ rồi mới, bản sao tạm bỏ cổng "tất định" như lần trước, đã xoá): khiên đá (`frames [0,2]` + giữ), sét, nổ, rễ trói, đóng băng (`[0,2]` + lớp phủ `cover.frame 3` → khung 7 hiện đúng tranh cũ), cổng hư không (`[0,0]`). Test: `stripTiming` (quy đổi chỉ số), `studio.test` (quy ước khung của máy sinh). `npm run check`: typecheck / lint / guard / assets:check xanh; 1809/1820 test qua; 11 lỗi đều do máy chậm (assetsCheck 8, phase11 2: timed out; simulation 1: đo 3,6 s > 3 s). Không nâng timeout. Đánh giá: mượt hơn mức vừa, kém sinh động hơn 3 hiệu ứng làm tay.
👉 Chủ dự án: xem `docs/studio/vfx/sheets_19_a.png`, `sheets_19_b.png`, các `battle_*.png` và đánh vài trận trong Adventure.

### 2026-11-08 — Sobi Studio: VFX bằng chuyển động trên tranh đã duyệt (theo ý chủ dự án) → đạt cổng thử
✅ Đã làm: chủ dự án làm rõ "phương án hẹp" là **tạo chuyển động cho hiệu ứng có sẵn**, không vẽ hình. Renderer thêm lớp ảnh (kiểu 8) trong chế độ 2D: lấy một vùng của sheet nguồn (đổi sang tuyến tính, nhân alpha trước khi lọc), co giãn / xoay / lay sóng tăng dần lên đỉnh / tan theo vân / quét theo cung, ghép đè theo thứ tự. TS: part `image` + `source` (đọc từ tag `pre-unity-studio` qua git, không phải file đang ghi đè) + `emitters` (hạt là mảnh cắt từ tranh, vị trí theo seed, có trọng lực); CLI tách tranh nguồn vào thư mục chạy; `blobs.ts` tìm mảnh, `battlePair.ts` ghép khung trận cũ / mới. Recipe 3 hiệu ứng (`studio/Recipes/fx/`, template `fx_anim`): 8 khung @24 fps. Trận: `stripTiming.ts` — thời lượng khung = 85 ms × 12 / fps (mọi sheet trận hiện là 12 fps nên không đổi; 8 khung @24 fps vẫn 340 ms), dùng trong `fxActs.strip`; 3 hiệu ứng không có chỗ nào gọi chỉ số khung riêng.
🧪 Kiểm: soi sheet ở độ phân giải đầy đủ; trong trận bằng Battle Lab (`anim:capture`, đòn `skill_hg_hot_claw`, `skill_nh_bubble`, `skill_tg_steel_slash`, mỗi 40 ms, cũ rồi mới cùng mốc). Cổng "tất định" của công cụ chụp trượt **cả với asset cũ** (`gate.skill_ult_nh`, chênh 12769 điểm ảnh) → chạy bản sao tạm bỏ qua cổng này (đã xoá). 2 vòng chỉnh: (1) giá trị pose thiếu lấy nhầm của khung sau → trung tính; chuyển tiếp mờ chồng → tan từng mảng; (2) hạt đè lên giữa hình → bắt đầu từ mép trên, muộn hơn. Tự chấm: hình giữ nguyên; tia nước, vệt chém mượt rõ; lửa khá hơn mức vừa → **đạt**. Test mới: `tests/unit/stripTiming.test.ts` (3), `studio.test.ts` (lớp ảnh, uv, hạt tất định; 14 test). `npm run check`: typecheck / lint / guard / assets:check xanh; 1808/1818 test qua; 10 lỗi đều do máy chậm (assetsCheck 8: "Test/Hook timed out"; phase11 1: timed out; simulation 1: đo 3,7 s > 3 s, chạy riêng 11/11 xanh). Không nâng timeout.
⚠️ Unity Hub (bản Store) không chạy thì batchmode báo thiếu giấy phép; agent đã tự mở Hub (`shell:AppsFolder\UnityTechnologies.UnityHub_2vrhnee42bhxm!UnityHub`). Khung chuyển tiếp tan theo vân hơi lốm đốm; sheet gấp đôi dung lượng (≈ 2 MB GPU / hiệu ứng). Ảnh `docs/studio/vfx/`.
👉 Chủ dự án: xem `docs/studio/vfx/battle_splash.png`, `battle_slash.png`, `battle_flame.png` (hàng trên cũ, dưới mới) và trong game (Adventure → trận có đòn lửa / nước / chém); đồng ý thì làm tiếp 20 sheet trận còn lại.

### 2026-11-07 — Sobi Studio: thử phương án hẹp (VFX) theo lựa chọn của chủ dự án → không đạt
✅ Đã làm: cổng riêng 3 hiệu ứng 3 hệ — `fx_flame_burst` (Lửa), `fx_splash` (Nước), `fx_slash_arc` (Kim), giữ 4 khung 256 px (trận gọi khung theo chỉ số). Renderer thêm: hình **nét cọ** `stroke` (Bézier bậc 2 trong mặt XY, bán kính thuôn theo `taper`: > 0 gốc tròn đầu nhọn, < 0 nhọn hai đầu; tìm điểm gần nhất bằng 24 mẫu + chia ba 8 lần) và **xếp lớp 2D** (mỗi nhóm liên tiếp là một lớp, vẽ đè theo thứ tự; lớp có cờ `noline` không viền). Schema thêm `taper` (part + pose), JSON Schema cập nhật, thêm 1 test (stroke đóng gói đúng kiểu 7 và taper). Recipe: `studio/Recipes/fx/fx_flame_burst.json` (3 lớp: cam có viền / cam nhạt / lõi vàng), `fx_splash.json` (thân nước có viền / lớp sáng; vũng, cột, 5 gai, giọt), `fx_slash_arc.json` (lưỡi liềm dải màu + 2 vệt tốc độ + mảnh vụn).
❌ Tự chấm sau bản đầu + 2 vòng chỉnh, soi đủ độ phân giải cạnh bản cũ: lửa kém (thô hơn, khung tan chạm mép), tia nước kém (vương miện gai, khó đọc), vệt chém tối đa ngang bằng. **Không đạt**, không nhập vào game (chỉ `--no-import`), nên chưa xem trong trận thật. Ảnh `docs/studio/u1/vfx_r2_*.png`.
⚠️ Đánh giá: cả hai cổng hỏng cùng một lý do — agent đặt hình bằng toạ độ rồi mới thấy kết quả, chất lượng hội tụ rất chậm và vẫn dưới tranh vẽ sẵn. Đề nghị bỏ Studio cho việc tạo hình, giữ art hiện có (chi tiết `docs/studio/STATUS.md`). Ghi chú máy: file `studio/Recipes/fx/fx_flame_burst.json` thỉnh thoảng bị khoá tạm khi ghi (lỗi UNKNOWN từ Windows), ghi lại sau vài trăm ms thì được.
🧪 `npm run check`: typecheck / lint / guard / assets:check xanh; 1805/1812 test qua (11 test Studio xanh); 7 lỗi đều "Test timed out" thuộc nhóm đã biết (assetsCheck ×6, phase11 ×1), không nâng timeout.
👉 Chủ dự án: xem `docs/studio/u1/vfx_r2_flame_burst.png`, `vfx_r2_splash.png`, `vfx_r2_slash_arc.png`; chọn bỏ Studio (đề nghị) hay hướng khác.

### 2026-11-07 — Sobi Studio: U0 xong, cổng U1 không đạt → dừng hướng "tạo lại tất cả" (decision 051, cập nhật)
✅ Đã làm:
- **Bước 0**: nhánh `phase-14-unity-studio` sạch. `npm run check` trên code chưa sửa: typecheck / lint / guard / assets:check xanh, 1789/1801 test qua; 12 test lỗi đúng như ghi chú hôm trước (assetsCheck ×7, phase11 ×2, breeding ×1, simulation ×2), cả lượt mất 8 phút 18 giây. Tìm nguyên nhân: CPU tổng chỉ 16–19 % lúc chạy, Defender (MsMpEng) ~4 %, RAM trống 2,7 / 16 GB; không thấy tiến trình chiếm máy. Kết quả chạy riêng từng file: ghi ở mục kiểm tra cuối phiên bên dưới.
- **U0**: Unity 6000.6.8f1 có sẵn, giấy phép Personal hoạt động (batchmode chạy được, không cần chủ dự án làm gì). GPU RTX 2060, D3D12. Tạo `studio/` (project tối giản, 2 module: imageconversion, jsonserialize; không package ngoài), `.gitignore` cho cache Unity. Renderer tự viết `studio/Assets/Sobi/Shaders/SdfRender.compute`: dò tia SDF (cầu, ellipsoid, hộp bo, nón tròn, cung, trụ, nêm; gộp mềm / khoét / giao; nhiễu; uốn), tô toon 2 bậc + highlight + rim + AO, viền ngoài + viền trong (theo độ sâu và theo nhóm), decal chiếu từ camera, chế độ 2D dải màu cho hiệu ứng, siêu lấy mẫu 3×, xuất alpha thẳng sRGB. C#: `Cli.cs` (batchmode, báo lỗi kernel thay vì ảnh rỗng), `Renderer.cs`, `Job.cs`. TS (`scripts/studio/`): schema zod + JSON Schema, recipe kế thừa (`extends`, mirror, repeat, khớp không hình), pose / clip, biên dịch → job, gọi Unity, QA (cỡ, rỗng, chạm mép, viền sáng), nhập vào `public/assets` + sửa `frames` manifest bằng sửa văn bản (giữ định dạng tay), hash `--changed`, ảnh so cũ / mới, chụp trong game bằng Electron offscreen (`shots.ts`, chạy được khi pane ẩn), `pair.ts` / `strip.ts` / `bbox.ts`. `npm run studio`. Hướng dẫn `docs/studio/RECIPE_GUIDE.md`. Unity ghi vào `docs/THIRD_PARTY.md`.
- **U1**: 4 mẫu theo §7 — heo farm `pig_classic` (đứng / ngủ / thức; vạch chân 82 % đúng chuẩn `assets:check`), Cá Vàng (tĩnh + 3 khung bơi xoay đuôi quanh trục đứng), chuồng heo (+ bản mùa đông vì save đang mùa đông; bỏ biển chữ "Chuồng Heo"), lửa `fx_flame_burst` (giữ 4 khung vì `battle_fx.json` gọi khung theo chỉ số và mặc định 85 ms/khung). Vòng 0 + 2 vòng chỉnh, mỗi vòng nhập vào game và chụp Farm / Aquarium cạnh bản cũ (save tạm: `dev:rich-save`, trời nắng, 4 cá đổi thành Cá Vàng).
❌ **Cổng U1 không đạt** (agent tự chấm, §10.1): (a) đẹp hơn bản cũ — **không** ở cả 4 mẫu (heo thân bệt, chân cụt, kém duyên; cá sạch nhưng nghèo chi tiết, khung bơi đổi ít; chuồng đơn giản, lệch hẳn đồ vật quanh nó; lửa tròn, kém thanh); (b) đồng bộ với nhau hơn — có; (c) đáng đổi cả game — **không** (chất lượng dưới art hiện có, mỗi asset ~10 lần chỉnh toạ độ bằng tay). Theo luật: **dừng hướng "tạo lại tất cả"**, không làm U2–U10.
✅ Hoàn lại: `public/assets` và manifest giữ nguyên art cũ (không ảnh Studio nào trong game); recipe 4 mẫu giữ trong `studio/Recipes/` làm bằng chứng; ảnh so sánh `docs/studio/u1/` (cũ trái, mới phải).
⚠️ Tự quyết: dùng dò tia SDF trong compute shader thay vì lưới marching cubes + URP (một shader, không cần pipeline cảnh; plan §4.3 / §4.4); logic recipe ở TS để test được, Unity chỉ render (nên không có Unity Test Framework); mắt / miệng / mí là decal chiếu từ camera (đặt chắc hơn hình 3D); khung lửa giữ 4; cấu hình `sandbox-anim` trỏ thư mục máy khác (`C:\Users\ToraTech`) nên dùng `sandbox` (cổng 5181) cho chụp game. §12.6 trang Admin "Xưởng asset" và `STYLE_BIBLE.md` chưa làm (thuộc U2, đã dừng).
🧪 Kiểm cuối phiên: `npm run check` — typecheck / lint / guard / assets:check xanh; 1799/1811 test qua (thêm 10 test `tests/scripts/studio.test.ts`, xanh); 12 test lỗi đúng nhóm như trên code chưa sửa. Chạy riêng: breeding 17/17, simulation 11/11 xanh; phase11 22/23 (balance guard 69 s, "Test timed out in 20000ms"); assetsCheck còn 5 test chỉ lỗi quá thời gian (31–45 s mỗi test). Không nâng timeout. Không tìm ra nguyên nhân máy chậm (CPU / Defender thấp). Đã soi ở độ phân giải đầy đủ: 4 mẫu cạnh bản cũ (sheet) và trong game (Farm, Aquarium); lửa chưa xem trong trận thật. Rà IP: 4 mẫu là heo / cá vàng / chuồng / lửa chung chung, không tên hay hình bên thứ ba; chưa chạy toàn bộ `IP_AUDIT_PROMPT.md` (không có Area nào được thay).
👉 Chủ dự án: xem `docs/studio/u1/r2_farm.png`, `r2_aquarium.png`, `r2_pig_sheet.png`, `r2_house_sheet.png`, `r2_fish_sheet.png`, `r0_flame_sheet.png` và chọn: phương án hẹp (VFX / animation trên asset hiện có, cần cổng riêng vì lửa SDF cũng chưa đẹp hơn), bỏ hẳn, hoặc vẫn muốn làm tiếp U2.

### 2026-11-07 — Sobi Studio: dùng Unity tạo lại toàn bộ asset + animation (decision 051, đã duyệt)
✅ Đã làm: chủ dự án muốn dùng Unity làm xưởng art, agent làm toàn bộ (chủ dự án chỉ cài đặt + duyệt kết quả). Soạn `docs/UNITY_STUDIO_PLAN.md`: Unity offline không đi kèm game, asset sinh từ recipe văn bản → render toon 3D ra PNG / sheet / rig JSON cho runtime sẵn có, giữ id manifest; lộ trình U0–U10. Chủ dự án duyệt, giao agent tự quyết §10: chạy hết không dừng hỏi, cổng U1 agent tự chấm trung thực (không đạt thì dừng), thay theo Area trọn gói, `studio/` trong repo, khung UI giữ CSS. Thêm §12 (bắt buộc dễ sửa / cập nhật / mở rộng). Ghi `docs/decisions/051-unity-studio.md`.
✅ Nhánh mới `phase-14-unity-studio` (tách từ `phase-14-art`); tag `pre-unity-studio` ở `c1c058b` để quay lại hướng cũ.
⚠️ Rủi ro chính: agent dựng bằng code nên phong cách sẽ đổi khác tranh Sobi Farm; GĐ15 lùi. Chưa cài Unity.
👉 Chủ dự án: cài Unity Hub + Unity 6 LTS + kích hoạt Personal (plan §5), rồi mở session triển khai.

### 2026-11-07 — Animation: kiểm ảnh render thử `rig-04-move` / `rig-05-aquarium-move` + đánh giá hướng tranh chuyển động
✅ Đã làm: chủ dự án render được một phần rồi dừng vì thấy chất lượng tệ. Có ảnh: **S1** Chim Sẻ Sấm, **F1** Cá Nóc (file tên `F1_only up.png` = cả sheet 1×4, `F1_only_down.png` = 1 con nhỏ 225 px), **A01–A09**. Chưa có: A10–A28, C1. Chưa cắt / ghép gì vào game.
🧪 Kiểm bằng mắt cả 11 sheet + cắt phóng to (A04, A06) ở độ phân giải đầy đủ, so với tranh Aquarium đã duyệt (hint `_2`):
- Sai bố cục: A03 (2×3, 6 con), A09 (2×2). Ảnh nhỏ: A02 1376×388, A03 / A04 / A09 1376×768 (mỗi con ~300 px). Dấu ✦: A03, A04, A06, A07, S1, F1. S1 / F1 còn vạch chia ô.
- **Lệch nhận diện giữa các khung** (lỗi chính): Gemini vẽ lại cả con mỗi ô → đốm A06 khác nhau từng khung, vây ngực khung 3 to gấp đôi; sọc Cá Hề A04 đổi dáng; sọc Cá Rô A02 đổi số; râu Koi A09 khác nhau. Chạy vòng 1 → 2 → 3 → 2 thì cả thân "sôi", không chỉ đuôi.
- **Lệch so với tranh đã duyệt**: dáng thân / vây A01, A06 khác tranh Aquarium đang dùng → lúc đổi giữa tranh gốc (đứng yên) và tranh bơi sẽ thấy đổi con.
- **Động tác sai**: khung "đuôi lên" ra đuôi cong móc như lá cờ (A02, A03, A06, A07, F1) — cá thật quẫy ngang, nhìn nghiêng thì vây đuôi co / giãn bề rộng, không vểnh lên trời. Lỗi này do sơ đồ hint của agent (tam giác đuôi xoay lên / xuống).
- Ngược lại A05 Cá Thiên Thần, A08 Cá Ngựa: 4 khung gần như y hệt → ở cỡ hiển thị (~100 px) không thấy chuyển động.
- S1 Chim Sẻ: dùng được ở mức như Ưng (cánh lên / ngang / xuống đọc rõ); khung 3 thân cao hơn, cánh rủ như áo choàng.
⚠️ Môi trường: Python trên máy giờ là 3.14 chưa có numpy / Pillow → `art.py status|cut` và script `art_inbox/.tools/anim/*.py` không chạy; trạng thái lấy bằng cách liệt kê thư mục. Cần chủ dự án cho phép `py -m pip install numpy pillow` trước khi cắt ảnh.
⚠️ Đánh giá (chi tiết trong báo cáo phiên): sheet vẽ lại nguyên con **không khả thi cho cá** (30 loài, chuyển động nhỏ, lệch nhận diện không sửa được bằng prompt); **khả thi cho chim** (thay đổi hình bóng lớn, Ưng đã đạt). Đề xuất cho cá: giữ tranh đã duyệt làm nguồn duy nhất, chuyển động bằng code (biến dạng lưới + vây tách lớp), hoặc chỉ ghép vùng đuôi từ tranh AI lên thân gốc. Chưa đổi hướng, chờ chủ dự án chọn.

### 2026-11-06 — Animation: tranh chuyển động vẽ tay cho Aquarium (30 loài) + chim mây (batch `rig-05-aquarium-move`, chưa render)
✅ Đã làm: chủ dự án chỉ ra danh sách trước bị lọc thiếu (chỉ tính sinh vật có rig trận) → chọn thêm **mọi sinh vật Aquarium** và **chim mây** (Cloud). Aquarium / Cloud không dùng rig trận: cá là dải uốn (Rope, decision 035), chim là một tranh bóp dẹt khi vỗ cánh. Thêm:
- `systems/animation/poseFade.ts` `loopFrameAt`: chọn 1 trong 3 tranh theo pha (vòng 1 → 2 → 3 → 2, giữ rồi hoà tan cuối mỗi phần tư, smoothstep) — dùng chung.
- Aquarium `FishBody`: loài có `<art>_swim1..3` (đủ 3 tranh đã nạp) đổi tranh theo đúng nhịp vẫy đuôi đang có (bơi gấp vẫy nhanh, nghỉ chậm), dải thứ hai uốn cùng hình để hoà tranh kế; uốn bằng code giảm còn 30 % (`DRAWN_BEND`); đứng yên (giảm chuyển động) hiện tranh gốc. Chưa có tranh → như cũ.
- Cloud `CloudBird`: có `prop_cloud_bird_fly1..3` thì vỗ cánh bằng tranh (lơ lửng 2,2 nhịp/s, bay 4,5), ảnh thứ hai hoà tranh kế, bỏ bóp dẹt; chưa có tranh → như cũ.
- **Betta** Aquarium đã có tranh: lấy 3 khung bơi của trận (cùng bức vẽ), khớp tỉ lệ / vị trí bằng tranh idle trận → tranh Aquarium (0,944, ×0,3225), canvas nới 12 px trên + dưới (vây khỏi bị xén), màu chỉnh về tranh Aquarium (chuyển trung bình / độ lệch LAB; khung trận hồng hơn).
- Batch 29 sheet 1×4 (dạng M3 / M4): A01–A28 (28 loài; Betta xong, Cá Nóc lấy từ `rig-04-move` F1) theo kiểu bơi của loài (vẫy đuôi / cá dẹt / chạch uốn S / cá hộp quạt vây / sứa co bóp / bạch tuộc xúc tu / rùa chèo / đuối cánh / cá ngựa vây lưng / cá heo đuôi), C1 chim mây (cánh lên / ngang / xuống, giữ mũ lá + hoa). Mẫu = tranh gốc trong `art_inbox/` (~350 px). Bản có git `docs/animation/rig/requests/rig-05-aquarium-move/`.
🧪 Test mới (`aquariumSwim`): một nhịp đi đủ 1 → 2 → 3 → 2, giữ rồi hoà tăng dần; quay vòng đúng qua nhiều nhịp / pha âm; loài có tranh có đủ 3 tranh cùng cỡ trong manifest. Kiểm trong game (sandbox, pane ẩn nên tự chạy `game.step` 60 fps): Betta đổi 1 → 2 → 3 → 2, hoà ~4 khung, vòng ~0,87 s khi bơi thong thả; `still()` hiện tranh gốc. Chim mây (gắn tạm 3 texture giả trong trình duyệt rồi gỡ): 1 → 2 → 3 → 2, vòng ~0,45 s, không bóp dẹt; gỡ ra trở về như cũ. Dải Betta dựng từ đúng chuỗi đo được: đầu đứng yên, màu khớp tranh gốc; lúc hoà thấy bóng vây cũ ~4 khung.
⚠️ Sứa / bạch tuộc / rùa: code có nhịp co bóp / chèo riêng (`kindFrame`), tranh lại theo nhịp vẫy — khi có tranh cần cho tranh theo nhịp của loài (chưa làm). Chưa nhìn tận mắt trong pane (pane ẩn).
👉 Chủ dự án: render thử vài sheet trước (A01 Cá Vàng, A11 Cá Trăng, A23 Sứa, A26 Đuối, C1 Chim mây) theo `art_inbox/.batch/rig-05-aquarium-move/PROMPT.md`; agent kiểm rồi mới làm hết.

### 2026-11-06 — Animation: khung di chuyển cho loài cùng kiểu chim / cá (batch `rig-04-move`, chưa render)
✅ Đã làm: chủ dự án chốt chỉ dùng tranh di chuyển vẽ tay cho kiểu **bay** và **bơi** (đã ổn ở Ưng, Betta), chọn nhóm: **Chim Sẻ Sấm** (bay như Ưng) và **Cá Nóc** (bơi như Betta). Các nhóm khác giữ như cũ: đi 4 chân, đi 2 chân nặng, lơ lửng (Hồn Rune, Hồn Ma Thủy Triều, Thầy Tế Bóng Tối), có cánh nhưng đứng (Heo Phượng Hoàng, Rồng Dung Nham), mầm cây, Bạch Tuộc, Heo Robot. Batch 2 sheet 1×4 cùng dạng M3 / M4 (`art_inbox/.batch/rig-04-move/`, bản có git `docs/animation/rig/requests/rig-04-move/`): S1 Chim Sẻ (cánh lên / ngang / xuống, vỗ cả hai cánh dù idle giơ một cánh), F1 Cá Nóc (đuôi lên / thẳng / xuống, vây hông khép / mở, thân không phồng). `poseRig.py` đã xếp hai con vào bay / bơi.
👉 Chủ dự án: render S1, F1 theo `art_inbox/.batch/rig-04-move/PROMPT.md`.

### 2026-11-06 — Animation: thử tranh lấy đà (windup) cho 2 con (decision 050 (5), batch `rig-02-windup`)
✅ Đã làm: chủ dự án chọn thử tranh trung gian. Batch `art_inbox/.batch/rig-02-windup/` (bản có git: `docs/animation/rig/requests/rig-02-windup/`): mỗi con 1 sheet 1×3 [idle vẽ lại · WINDUP · attack vẽ lại]; ô hai bên (`cal_*`) chỉ để Gemini hiểu khung trung gian và để đo cỡ, không dùng. Cỡ đo bằng khớp mẫu chi tiết không đổi của tranh attack đã duyệt (đầu, mõm, vương miện, mề đay) vào ô windup: Hộ Pháp Cổ Đại ×0,755 (đầu khớp ổn định 0,755–0,79); Heo Thần Thoại đo được ×1,22 nhưng tranh vượt mép trên layer 1024² (chân ở y=940) → cắt đầu cánh, nên dùng ×1,18 (lớn nhất còn vừa; đầu nhỏ hơn số đo ~3 %). Đặt như mọi `cb_*`: tâm đáy (256, 492) trên canvas 512 → `cb_<art>_windup.png` + manifest. `poseRig.py`: pose tuỳ chọn `windup` khi có tranh; `poseClips.py` `strike(drawn_windup=True)`: tranh windup hiện ở 30 % đoạn lấy đà, lưới chỉ thêm 40 % độ ngả / lùi / nén (tranh đã tự cúi). Con khác không đổi.
🧪 Test mới: con có tranh windup hiện windup ở mốc windup, attack ở release / contact; con khác vẫn nghỉ tới cú đánh. Dải 12 khung attack 2 con; khung windup đặt cạnh tranh windup ở độ phân giải đầy đủ (Heo lần đầu bị cắt đầu cánh → sửa cỡ); contact vẫn là tranh attack (độ lệch lưới như trước khi sửa).
⚠️ Hộ Pháp: bản W2 đầu đổi khiên sang tay kia ở ô windup → sửa prompt, chủ dự án render lại (ghi đè `W2.png`, chấp nhận "tạm"): khiên giữ đúng tay; cắt bản `_b`, cỡ ×1,10 (hai ô cal khớp 1,10 / 1,105; đo thẳng trên ô windup ra 1,21 nhưng khớp yếu 0,56 và nhìn quá to). Còn lệch: mặt windup cau mày (tranh attack cười), góc nghiêng hơi khác. Chưa xem trong trận thật / Xưởng trận.
👉 Chủ dự án: chấm 2 con trong Xưởng rig (attack).

### 2026-11-06 — Animation: batch thử khung di chuyển `rig-03-move` (chưa render)
✅ Đã làm: chủ dự án yêu cầu khung trung gian cho di chuyển theo loại sinh vật. Phân loại 43 con: đi 4 chân (heo trừ robot, heo rừng gai, cáo, sói ×2, dê, cừu, rồng magma, kỳ nhông, bọ đá), đi 2 chân nặng (Hộ Pháp, golem, lính đá, cây cổ thụ, mầm gai), bay (ưng, chim sẻ), bơi (Betta, cá nóc), khác (ếch nhảy, heo robot bánh xe, rêu / đom đóm / hồn nước / thầy tu / tượng lửa lơ lửng). Batch thử 4 sheet 1×4 [idle vẽ lại để đo · 3 khung, chạy 1 → 2 → 3 → 2]: Heo Thần Thoại (bước chéo / gom chân / bước chéo kia), Hộ Pháp (bước / co gối / bước kia), Ưng Vách Đá (cánh lên / ngang / xuống), Cá Betta Lụa (đuôi lên / thẳng / xuống); sơ đồ tư thế riêng mỗi kiểu (`.hints/rig-03-move/layout_*.png`). Bản có git: `docs/animation/rig/requests/rig-03-move/`.
⚠️ Khi ghép: `trim: uniform` neo theo khung bao từng ô → chân vươn / cánh hạ làm thân giật; sẽ đặt từng khung theo đầu (khớp mẫu với tranh idle). Hoà 70 ms giữa tranh có thể làm thấy chân đôi khi mỗi khung chỉ ~130 ms — sẽ thử hoà ngắn hơn cho clip move.
👉 Chủ dự án: render M1–M4 theo `art_inbox/.batch/rig-03-move/PROMPT.md`.
✅ Lần render 1: **Ưng** và **Betta** vào rig. Ưng: dấu ✦ của Gemini nằm đè trên cánh (M3) → gỡ trộn bằng độ trong đo ở chỗ dấu nằm trên nền trơn của M1 (cùng cỡ sheet, cùng vị trí), bản gốc ở `raw/`; bỏ vạch chia ô. Đặt từng khung theo **đầu** (khớp mẫu đầu tranh idle, ×1,29 — các khung bay vẽ nhỏ hơn ô đứng), thân nhấp nhô theo nhịp cánh (+16 / −33 / −82 px) vì ba khung không vừa canvas khi đầu đứng yên. Betta: khớp mẫu không ổn → đặt theo **mắt** (tỉ lệ theo khoảng mắt – mõm, ×0,98). Clip `move` có tranh: 1 → 2 → 3 → 2, lưới không nhún / nén (tranh đã có), người đi bộ ngả 2°; `poseFade` riêng cho clip (schema + `skinView`) = 30 ms để không thấy hai tranh chồng.
✅ Làm mượt (chủ dự án: "còn cứng khi chuyển"): (1) đổi tranh hoà theo smoothstep, lần đổi đầu tiên sau khi vào clip dùng `fade` của clip (đứng → bay 100 ms, về idle 160 ms) — `systems/animation/poseFade.ts`, dùng ở `skinView`; (2) `skin.offsets` (schema + `buildSkin`): tranh lưu lệch để vừa canvas được đặt lại đúng chỗ → đầu ưng đứng yên giữa các tranh (trước nhảy ~49 px), vùng đầu khớp đúng; offsets ở `asset/rigs/<art>/pose_offsets.json`; (3) clip di chuyển vẽ tay có chuyển động liên tục đồng pha: bay — cả khối cất lên 30 px, nhấp nhô ±7 (thấp khi cánh giơ, cao khi cánh hạ); bơi — nhấp nhô ±4, lắc ±2,5° ngược đuôi; đi — chân bám đất, thân hạ khi bước / lên khi gom chân ±3, nén giãn nhẹ, ngả 2° ±1°; hoà trong vòng 50 ms. Kiểm bằng mô phỏng 60 fps (hoà + lưới như runtime) dựng dải khung.
✅ M1/M2 đổi sang **sửa ảnh** (Gemini edit): mỗi khung một lần sửa từ tranh idle nền xám, chỉ đổi chân (P1–P3 Heo, G1–G3 Hộ Pháp).
❌ Chủ dự án quyết định: **Heo và Hộ Pháp giữ di chuyển như trước** (không tranh di chuyển; vẽ chân bằng AI quá khó). Đã thử ghép P1–P3 cho heo (khớp đầu 0,998, mép sạch) rồi gỡ ra; G1–G2 không dùng. Tranh vẽ tay cho di chuyển chỉ áp dụng kiểu bay / bơi (Ưng, Betta) và loài cùng kiểu do chủ dự án chọn.
✅ Xưởng rig: clip lặp bị phát lại từ đầu sau ~2,4 vòng (khoá phát đổi mỗi độ dài clip + 700 ms, vốn để lặp đòn một lần) → clip lặp giữ một khoá cho cả lượt (`tools/admin/rigLab.ts`). Trận thật không bị (khoá do trận đặt). Kiểm bằng mô phỏng logic Xưởng trên Performer 5 s: trước sửa phát lại ở 1217 / 2433 / 3633 / 4850 ms (Ưng), sau sửa không còn.
⚠️ Bị loại: M1 Heo (lệch nhận diện: mất ngọc / chi tiết, nét mảnh; ô 3 nhảy cả 4 chân), M2 Hộ Pháp (làm bằng công cụ khác có watermark, nền trắng, hình nhỏ, khiên xoay chính diện) → sửa prompt, chờ render lại. Betta: màu khung di chuyển hơi hồng hơn tranh idle. Chưa xem trong Xưởng rig / trận (hoà 30 ms chỉ kiểm bằng test, chưa nhìn chạy thật).

### 2026-11-06 — Animation: pose to pose trên key pose đã duyệt (decision 050 bổ sung (5)) — sửa bản skin bị bác
❌ Chủ dự án bác bản skin một ảnh (bổ sung (3)/(4)): chuyển động yếu hơn bản ghép bộ phận, không giống tranh attack / cast có sẵn, biểu cảm vẽ thêm đè lên tai / vương miện / mặt robot. Lỗi của agent: chỉ bẻ ảnh idle (phải giảm biên độ), bỏ qua bộ key pose đã duyệt, vẽ mặt không giới hạn, không đặt cạnh tranh mẫu khi soi.
✅ Đã làm: mỗi động tác hiện đúng tranh đã duyệt vào đúng mốc nhịp (attack từ release tới recover, cast từ windup, hurt / ko / victory), hoà 70 ms; lưới chỉ thêm lấy đà, nén giãn, chân bám đất, đầu trễ nhịp; không vẽ gì lên mặt. `scripts/rig/poseRig.py` + `poseClips.py` (25 clip chung), runtime `skin.poses` / khe `pose`. 43 sinh vật.
🧪 Test mới: mỗi động tác hiện đúng tranh ở mốc của nó; đòn đánh nén + ngả trước release, giãn sau. Dải khung đặt cạnh tranh mẫu: Heo Thiên Long, Vệ Binh Cổ (attack / cast / hurt / victory), Heo Rừng, Heo Rùa, Cá Betta, Sói, Đom đóm rune, Phượng hoàng, Diều hâu, Golem (attack). Xưởng rig chạy.
⚠️ Còn: chuyển giữa hai tranh là hoà nhanh (không có khung trung gian vẽ tay); idle không chớp mắt; Bạch Tuộc giữ skin một ảnh.
👉 Chủ dự án: Xưởng rig sinh vật (bật "So với ảnh cũ", ×0,25) và Xưởng trận; chấm lại.

### 2026-11-06 — Animation: 22 quái dùng skin (decision 050 bổ sung (4), R3) + sửa màu puppet bên địch
✅ Đã làm: `scripts/rig/autoskin_generic.py` (`npm run rig:auto-any`) cho quái không phải heo — dáng beast / front / float, clip của `pig_boar` / `pig_turtle` / `octopus`, mắt đôi hoặc một, miệng chỉ thay khi dò chắc, `--flip` cho ảnh nhìn trái. Ảnh soi `art_inbox/.qa/autoskin_<art>.png` có lưới toạ độ để đọc sửa tay; sửa mắt 14 quái, vài miệng / chân / đuôi. Sửa lỗi: puppet bị lật (mọi quái) bạc màu vì post-FX luôn gắn → FX chỉ gắn khi cần. Tổng 44 rig, đều là skin; không cần asset mới.
🧪 `npm run check` xanh; dải khung attack cả 22 quái; Xưởng trận: Heo Rồng vs Heo Rừng Gai / Sói Rừng (đúng hướng, đúng màu).
⚠️ Tự quyết: quái dùng lại clip của 3 prototype (chưa có clip riêng cho chim vỗ cánh, golem nện tay); ếch / chim / kỳ nhông / golem / thầy tu… chỉ đổi mắt. Chưa làm: quái biển (chưa có key pose), boss `phase`.
👉 Chủ dự án: Xưởng trận với vài quái (Sói, Cáo, Golem, Rêu, Đom đóm rune) và chấm; nếu muốn biểu cảm đẹp hơn cho con nào, làm sheet mặt Gemini (B2/B3) cho con đó.

### 2026-11-06 — Animation: 18 chiến binh dùng skin (decision 050 bổ sung (3), R2b)
✅ Đã làm: chủ dự án duyệt skin và giao tự quyết. `scripts/rig/autoskin.py` (`npm run rig:auto`) dò mắt, mõm, nụ cười, chân, đuôi trên ảnh duyệt và dời vùng đầu / tai của heo mẫu theo cặp mắt; `scripts/rig/faces.py` vẽ biểu cảm từ chính mắt / mực của con đó (không cần sheet Gemini); xoá mắt cũ chỉ trong vùng mắt, giữ vành mũ / mép đầu, lấp bằng màu da gần. 17 heo + cá nóc có rig (22 rig tất cả), clip chép từ `pig_boar` / `fish_betta`, nhịp riêng cho nhóm nặng / nhẹ. Commit trước đó: `d3413da` (skin 4 prototype).
🧪 Test: mọi rig là skin, nghỉ = ảnh duyệt, mỗi dải ≤ 1536 đỉnh; dải khung attack cả 18 con (`art_inbox/.qa/rig_<art>_attack.png`); Xưởng trận: Heo Rừng, Heo Samurai.
⚠️ Tự quyết: sửa tay mắt hổ, chân hiệp sĩ / ma cà rồng; ninja / Poseidon không đổi miệng (mặt nạ / râu). Chưa làm: 22 quái (R3).
👉 Chủ dự án: Xưởng rig sinh vật / Xưởng trận với các heo mới; nếu biểu cảm vẽ nét chưa đạt, có thể làm sheet mặt Gemini cho từng con (quy trình B2/B3).

### 2026-11-06 — Animation: skin — rig bẻ chính ảnh đã duyệt (decision 050 bổ sung (2))
✅ Đã làm: chủ dự án chấm hình ghép từ bộ phận vẽ rời xấu hơn ảnh tĩnh. So tư thế nghỉ: bản ghép nhỏ hơn ~30 %, đầu tách thân, tai dựng, chân mảnh, mắt nhỏ — ảnh duyệt là một khối liền, bộ phận rời không cộng lại được. Chuyển sang **skin** (linear blend skinning như Live2D / Spine): ảnh đã duyệt trên lưới 32 × 28, vùng gắn điểm lưới vào xương / dải, biên hoà mềm. Runtime thuần `src/systems/animation/skin.ts` (`buildSkin`, `deformSkin`; solve xuất điểm dải; dải có thể không có ảnh), vẽ `src/ui/puppet/skinView.ts` (Rope theo dải hàng — lô rope Phaser giữ 1536 đỉnh), schema `skin` trong rig. Mặt: mắt mở + miệng nghỉ cắt từ ảnh, chỗ cũ lấp bằng da xung quanh; biểu cảm khác từ sheet mặt Gemini, mỗi mắt khớp riêng vào mắt của ảnh. Script `rig:skin`, `rig:skin-rig`, `rig:snap` (+ `snap.py` dựng dải khung độ phân giải đầy đủ); `rig:parts` chỉ dựng ảnh rig dùng (manifest `rig_*`: 80 → 54 dòng). Bộ phận cắt giữ ở `asset/rigs/<rig>/layers_cutout/`.
🧪 Test mới: skin ở tư thế nghỉ trùng ảnh duyệt (sai < 0,01 px), đầu xoay bẻ mặt không bẻ chân, mỗi dải ≤ 1536 đỉnh. Dải khung: attack / g_roar / move / ko Heo Rừng, attack / g_slam / ultimate Heo Rùa, attack / ko / ultimate Cá Betta, idle / ultimate Bạch Tuộc. Xưởng rig "Cả đội": cả 4 con đúng nét ảnh cũ.
⚠️ Tự quyết: biên độ xoay của clip nhân hệ số khi đổi sang skin (đầu ×0,65, tai ×0,45–0,5, vây ×0,4–0,45, xúc tu ×0,4–0,45; sóng dải cá ×0,55); bạch tuộc dùng bản 354 px của `fish_octopus` (ảnh trong game chỉ 192 px). Còn: tuyệt kỹ bạch tuộc (xúc tu giơ cao) giãn nhẹ; miệng há của Heo Rừng nhỏ vì nằm dưới mõm; chưa xem trong trận thật.
👉 Chủ dự án: Admin → Xưởng rig sinh vật ("Cả đội", từng clip, "Dải 8 khung", "So với ảnh cũ") và Xưởng animation trận; chấm A10–A13 + B8.

### 2026-11-06 — Animation: layer vẽ tay của 4 prototype vào rig (decision 050 R1b)
✅ Đã làm: cắt 12 sheet `rig-01-layers` chủ dự án render → 73 bộ phận / biểu cảm → layer 1024 → `rig:parts`: 80 dòng manifest `rig_*` thành `production` (Heo Rừng 23, Heo Rùa 24, Cá Betta 18, Bạch Tuộc 15). Bước mới `npm run rig:cut` (`scripts/rig/sheetcut.py`): ô chọn tay cho 3 sheet Gemini vẽ lệch lưới (F2 có khung + mắt cặp, F3 hai hàng biến thể, O3 có khung), gỡ nền xám kẹt trong hình xoắn, bỏ mẩu thừa, mềm viền, gỡ trộn dấu sparkle (bản gốc giữ ở `raw/`). `rig:batch place` đóng băng hộp proof (`asset/rigs/<rig>/proof_boxes.json`) và kéo dải vừa hộp (thân cá không còn mảnh như que).
🧪 `npm run check` xanh (1790 test). Xưởng rig: idle cả 4 con, dải 8 khung attack Heo Rừng / Cá Betta, `g_slam` Heo Rùa, `ultimate` Bạch Tuộc — không hở khớp, mặt đổi đúng; so với ảnh cũ: giữ nhận diện.
⚠️ Tự quyết: cá một mắt (lấy mắt phải của cặp), mắt nhắm cá = mi sụp hẳn; bỏ miệng thừa ở mắt giận bạch tuộc; dời gốc đuôi Heo Rừng vào dưới mép thân mới (chỉnh rig duy nhất). Miệng cá Gemini vẽ kiểu môi người, hiện rất nhỏ (≈ 20 px) — nếu thấy lạ có thể render lại F3. Chưa xem trong trận thật.
👉 Chủ dự án: `npm run admin` → Xưởng rig sinh vật (bật "So với ảnh cũ", "Dải 8 khung") và Xưởng animation trận; chấm A10–A12 + B8.

### 2026-11-05 — Animation: skill theo thân (cử chỉ + điểm neo VFX) và batch Gemini cho layer bộ phận (decision 050 bổ sung)
✅ Đã làm: **skill** = thân (clip cử chỉ `g_<gesture>` / `ultimate` / `skill_<id>` của loài) + VFX (kịch bản 044 giữ nguyên) + phản ứng mục tiêu. 10 cử chỉ (`GESTURE_VALUES`); cử chỉ của skill = `gesture` khai báo → suy từ `cast_*` của kịch bản (83/112 skill) → từ delivery; rig thiếu clip → cử chỉ gần nhất → `cast`. Con có rig bỏ tween `cast_*` / `track` (thân tự diễn), vẫn giữ dash / hop / knock. Spot mới `mouth`, `tail` (rig khai `anchors`; con không rig dùng đầu / sau lưng); `skill_dm_ink` phun mực từ miệng. 22 clip mới: Heo Rừng (bắn gai, tụ lực, giậm gọi rễ, gầm, chồm gọi trời, tuyệt kỹ), Heo Rùa (nhảy dập, gồng mai, giậm, tụ lực, vươn cổ gầm, tuyệt kỹ rụt – bung), Cá Betta (gầm, xoè vây, ngoi gọi trời, phụt, tuyệt kỹ xoay vòng), Bạch Tuộc (phun mực, đan xúc tu quất, tụ lực, gầm, tuyệt kỹ). 8 skill thí điểm có `gesture` (`skill_mm_poison_thorn`, `skill_qs_rock_smash`, `skill_qs_stone_skin`, `skill_qs_mountain_shell`, `skill_qs_quake`, `skill_hg_inferno_hammer`, `skill_dm_ink`, `skill_dm_night_net`). Xưởng rig có hàng "Cử chỉ skill". **Batch Gemini `art_inbox/.batch/rig-01-layers/`** (12 sheet, PROMPT.md + hint sinh bằng `scripts/rig/batch.py make` + `art.py prep`; bản có git ở `docs/animation/rig/requests/rig-01-layers/`); `rig:batch place <rig>` tự đặt bộ phận đã cắt vào đúng hộp khớp (thử bằng ứng viên giả: lệch ≤ 2 px).
🧪 Test mới: cử chỉ suy đúng, chuỗi dự phòng, **mọi skill + tuyệt kỹ của dòng máu mỗi prototype ra clip thân riêng**, clip cử chỉ có windup < release (< contact), đổi mặt, ≥ 3 bộ phận. Xưởng trận: Gai Độc / Heo Rừng chọn `g_shoot`, release beat 860 ms ↔ clip 462 ms (mốc 460), thân không còn bị tween `cast_sprout` đẩy.
⚠️ Tự quyết: Heo Rừng là dòng Mộc Mẫu, Heo Rùa Quy Sơn, Cá Betta Hỏa Giải, Bạch Tuộc khớp Dạ Mặc (chưa là chiến binh). Chưa làm: clip `skill_<id>` độc nhất, flipbook khoảnh khắc tuyệt kỹ, chuyển spot `mouth` cho các skill phun / thở khác.
👉 Chủ dự án: (1) render 12 sheet theo `art_inbox/.batch/rig-01-layers/PROMPT.md` (ưu tiên B1–B3 Heo Rừng); (2) Xưởng animation trận: bên ra đòn `pig_boar` + `skill_mm_poison_thorn` / `skill_mm_binding_roots` / `skill_mm_sprout`, `pig_turtle` + `skill_qs_quake` / `skill_qs_stone_skin`, `fish_betta` + `skill_hg_lava` / `skill_hg_inferno_hammer`, và tuyệt kỹ của từng con; Xưởng rig: hàng "Cử chỉ skill".

### 2026-11-05 — Animation: audit lại toàn bộ, chuyển nền sang puppet rig (decision 050), prototype 4 body plan
✅ Đã làm: audit (`docs/animation/rig/AUDIT.md`) — gốc rễ là sinh vật = **một ảnh phẳng** (6 key pose không nhất quán) nên thân chỉ tween được cả ảnh; lớp VFX (044 / 049) giữ. Chọn **hybrid**: puppet rig tự viết (bộ phận trên xương, clip keyframe theo dữ liệu) + lớp sống thủ tục (thở, chớp mắt nhịp riêng, lò xo cho tai / bờm / lá / mai / vây, dải Phaser Rope cho đuôi / vây / xúc tu / thân cá) + flipbook + VFX kịch bản. Runtime thuần `src/systems/animation/` (clip, warp theo mốc `windup / release / contact`, life, skeleton, `Performer` có fallback / crossfade / fidget), vẽ `src/ui/puppet/puppet.ts` (dùng chung mọi Area), schema `content/schemas/anim/rig.ts`, dữ liệu `content/anim/rigs/*.json`. Trận: `ui/battlePerf.ts` (beat → hành động + mốc), `scene/battle/battlePuppets.ts` (đặt puppet, giảm tween toàn thân theo `feel.root`, đồng hồ dừng theo hit-stop), anchor đầu VFX lấy mắt thật, bóng mờ / vệt / tách màu chép từng bộ phận (`fxGhosts.ts`). Con không có rig giữ nguyên ảnh + tween. Prototype: `pig_boar` (quadruped), `pig_turtle` (heavy), `fish_betta` (aquatic), `octopus` (cephalopod), mỗi con 13–15 clip (idle + fidget, move, attack, cast, hurt, hurt_heavy, ko, victory, guard, stunned, buff, dodge). Admin **Xưởng rig sinh vật** (`#/rig-lab`): từng clip, ×0,25, xương, dải 8 khung, so ảnh cũ, cả đội. Script `rig:parts` (cắt layer → PNG + manifest + box), `rig:fmt`, `rig:guide` (ảnh bố cục khớp cho người vẽ). Tài liệu `docs/animation/rig/` (audit, kiến trúc, pipeline, asset reuse, acceptance, roadmap), yêu cầu art `art_inbox/rig_README.md` + `rig_<rig>.md` + `rig_<rig>_guide.png`.
🧪 `tests/unit/animationRig.test.ts` (14) + `battlePerf.test.ts` (3): tất định, crossfade < 6 px, lò xo trễ rồi về nghỉ, chớp + fidget trong 20 s, mốc đúng thứ tự, mỗi clip ≥ 3 bộ phận, khác tempo / trọng lượng giữa loài, mọi ảnh có trong manifest. Đo trong Xưởng animation trận: Heo Rừng đánh thường, beat impact 330 ms ↔ clip 561 ms (mốc contact 560).
⚠️ Tự quyết: bộ phận hiện là **vector rig-proof do agent vẽ** (`asset/rigs/<rig>/<rig>.svg`) — đủ để kiểm chuyển động, **chưa đạt nét vẽ Sobi Farm**; manifest `placeholder` → `assets:release` chặn; test asset cho phép `rig_*` placeholder. Key pose cũ = nhóm C cho animation thân (giữ cho cut-in / thẻ / dự phòng). Không xem lại footage game tham chiếu trong phiên (nhận xét ghi rõ là giả thuyết). Kịch bản `actions.attack` dời người đánh tới mục tiêu sau mốc impact (~420 ms so với 330 ms) — có từ trước, chưa sửa. Bạch tuộc chưa là chiến binh: chỉ ở Xưởng rig.
👉 Chủ dự án: `npm run admin` → Thế giới → **Xưởng rig sinh vật**: xem "Cả đội", từng clip ×0,25 + "Dải 8 khung"; Xưởng animation trận: bên ra đòn `pig_boar` / `pig_turtle` / `fish_betta`. Nếu hướng đúng: vẽ layer theo `art_inbox/rig_pig_boar.md` trước.

### 2026-11-05 — Animation P2: nhập `fx_wave_rise`, sóng thần bản lai (chốt hướng pilot)
✅ Đã làm: cắt sheet W1 (chủ dự án render) thành dải `fx_wave_rise` 8 × 512² (hộp ngang chung, chân từng ô cùng một đường đất, bỏ vạch đất), thêm dòng manifest, `art:process` + `assets:check` đạt. Act `strip` có thêm `stand` (đáy dải đặt trên đường đất của đơn vị). `skill_nh_tsunami` dựng bản **lai**: sóng dâng K1–K4 mọc từ đất sau đội → đỉnh sóng `fxp_wave_crest` uốn (ripple) + giãn theo vận tốc tiến tới quái trong 820 ms → sóng cuộn đổ K5–K8 tại từng quái (size 1,6, lệch 90 ms) → mưa giọt + vũng. Kịch bản tsunami / tide_song / ult_trident đổi `fx_wave_rise` sang `have`; decision 049 ghi kết quả pilot §6: **chọn hướng lai** (flipbook cho đổi hình tại chỗ, ripple cho di chuyển).
📊 Capture `20261105-142538-fb87f0a-60ab3622`: `shapeIoU` **0,837** (không `STATIC_SHAPE`); chỉ ripple 0,83 nhưng thiếu dâng / đổ. Hai lần chỉnh: đỉnh sóng còn chiếm khung sau va chạm → IoU 0,875 (cờ); tắt sớm (700 ms) → khung va chạm trống; 820 ms vừa.
👉 Chủ dự án: F5 Admin → Xưởng animation trận → `skill_nh_tsunami` xem bản lai; nếu đạt cảm giác thì P3 nhân rộng cùng cách (tide_song, trident dùng lại `fx_wave_rise`).

### 2026-11-05 — Animation P2: pilot sóng thần + khả năng `prop_displace`
✅ Đã làm: act `prop` có tham số mới `ripple: { amp, waves, speed }` (schema `battleScript.ts`) — ảnh tĩnh được trải lên **Phaser Rope** 24 điểm và uốn theo sóng chạy dọc thân, mạnh hơn ở mép trước (`scene/battle/fxRipple.ts`; toán thuần `ui/propMotion.ts → rippleOffsets` + test). Chỉ WebGL; không có thì vẽ ảnh thường; giảm chuyển động không phát act. `skill_nh_tsunami` dựng lại theo kịch bản (bản dự phòng chưa có `fx_wave_rise`): chuẩn bị → sóng tiến chậm dần nhanh (`inQuad`) có ripple + wobble + trail giọt → đổ lệch nhịp 90 / quái → mưa giọt + vũng; bỏ dải ribbon lớn cắt ngang sóng. Batch Gemini `art_inbox/.batch/adventure-20-wave/` (`PROMPT.md`, sheet W1 2×4 = 8 khung sóng dâng → cuộn → đổ → vỡ, đính kèm ảnh sóng của game làm mẫu dáng).
📊 Capture: `shapeIoU` 0,891 → **0,83** (hết `STATIC_SHAPE`), 0 lỗi console, 0 thiếu asset (run `20261105-140604-438f80c-890186f5`). Hiệu chỉnh qua 3 lần chụp: ripple `{0.06, 1.5, 1.6}` + 16 điểm làm đỉnh sóng gãy khúc → `{0.035, 1, 1.2}` + 24 điểm; splash chân quái 1,6 → 0,7.
🧪 `npm run check`: 1768/1769 (test cân bằng `phase11` chập chờn khi chạy song song, chạy riêng 23/23).
⚠️ Còn thấy trong ảnh: mực tím dày khi quái dính **Chậm** (`statuses.spdDown` apply, khuôn tím chung) — xử lý khi dựng `statuses/spdDown`. Cờ `DURATION_RANGE` / `ANTICIPATION_RANGE` của harness đo cả vòng phép của Lab; chưa đổi. `capture/LATEST.json` giữ run vòng 4.
👉 Chủ dự án: (1) render sheet W1 theo `art_inbox/.batch/adventure-20-wave/PROMPT.md`, lưu `W1.png` vào thư mục đó; (2) F5 Admin → Xưởng animation trận → `skill_nh_tsunami` xem sóng uốn.

### 2026-11-05 — Animation: đủ kịch bản cho mọi skill / animation (169 file)
✅ Đã làm: viết kịch bản (khuôn 7 mục, decision 049 bổ sung) cho **112 skill** (48 dòng máu + tuyệt kỹ, 32 lớp, 32 quái), **26 hành động chung**, **25 trạng thái** (14 tăng / giảm chỉ số sinh từ một bảng để cùng ngôn ngữ: tăng đi lên, giảm chảy xuống, mỗi cái hình / màu / phản ứng thân riêng), **6 phản ứng nguyên tố**. Danh mục asset mới dùng chung `docs/animation/library/scenarios/ASSETS.md` (26 asset, đặc tả từng khung, thứ tự tạo). Test `animScenario.test.ts` nay **bắt buộc mọi đơn vị trong content có kịch bản** và mọi khả năng engine được nêu phải có trong bảng README.
⚠️ Phát hiện khi viết (chưa sửa, ghi trong kịch bản): `statuses.taunt` dùng ảnh mắt nguyền (`fxp_curse_eye`) làm layer; `statuses.burn` loop phát lại nổ lửa mỗi 0,6 s (nhấp nháy dày); `reaction_shock` / `reaction_shatter` / `skill_cl_finisher` / `skill_tg_steel_slash` / `skill_hg_inferno_hammer` / `skill_cl_meteor` hit-stop vượt 100 ms của rubric; `skill_cl_energy_orb` mượn bong bóng nước làm quả cầu cho mọi hệ (thêm `fx_energy_orb`); `reaction_steam` dùng âm lửa; skill nhiều nhịp (`cl_combo`, `cl_shadow_dance`) bị audit báo quá tay vì audit tính power mỗi cú. Khả năng engine còn thiếu: `prop_displace` (25 kịch bản), `bg_scene` (12), `prop_flipbook` (3), `action_by_body` (3), `item_icon_prop` (1).
➡️ Tiếp: chủ dự án duyệt kịch bản (đổi `status` → `approved`) theo thứ tự dựng trong `scenarios/README.md`; tạo asset theo `ASSETS.md` (ưu tiên `fx_hit_burst`, `fx_shield_form`, `fx_buff_rise`, `fx_debuff_sink`); P2 pilot `skill_nh_tsunami` + làm `prop_displace`.

### 2026-11-05 — Admin: design system chung cho nhóm "Thế giới" + chuẩn hoá filter
✅ Đã làm: `tools/admin/worldUi.css` (token `--w-*`, `--z-*`, panel / filter bar / control 44px / trạng thái; chỉ áp trong `.wpage`, main.ts gắn cho 7 trang World, trừ Map Editor có theme riêng), `worldUi.ts` (pageIntro, panel, filterBar, facetSelect, empty / loading / error, badge), `worldFilters.ts` (thuần: `facetOptions`, `cascade`, `reconcile`, `matchesQuery`; test `tests/scripts/worldFilters.test.ts`). Áp vào Quản lý map, Mạng map, Thư viện asset (filter chỉ liệt kê giá trị có thật + số lượng, vùng ⇄ trạng thái lọc lẫn nhau, giá trị hết hợp lệ tự reset, dòng "Hiển thị N / M" + Xoá bộ lọc, trạng thái rỗng), Mô phỏng trận (panel Cấu hình / Đội hình / Kết quả), Ngày / Đêm (panel), Bản đồ khu (intro). `richSelect`: tooltip tên đầy đủ. Không đổi schema, content, save, gameplay.
⚠️ Chưa làm / quyết định: Map Editor giữ nguyên (tool toàn màn hình, theme `--me-*`); Xưởng animation trận chỉ nhận token + control chuẩn, bố cục `blab` giữ (đã là chuẩn tham chiếu); Mạng map: ô tìm kiếm chỉ làm nổi node, dòng đếm tính theo vùng / trạng thái.
👉 Chủ dự án: xem nhanh 7 màn World ở laptop 1366px và chốt phần còn lại (Map Editor, dropdown tài sản trong editor).

### 2026-11-05 — Animation: kịch bản cho từng skill / animation (decision 049 bổ sung)
✅ Đã làm: theo yêu cầu chủ dự án ("viết kịch bản trước, rồi dựng bước / lớp, rồi mới tạo asset"). Khuôn kịch bản 7 mục + đầu JSON (`docs/animation/library/scenarios/README.md`), kiểm bằng `scripts/anim-review/lib/scenario.ts` + `tests/scripts/animScenario.test.ts` (đơn vị có thật, asset `have` có trong manifest / `new` chưa có và có đặc tả từng khung, REF / bible tồn tại, đủ mục đúng thứ tự). `anim:audit` có cột "kịch bản" (9/112). Đợt thử 10 kịch bản: `skill_nh_bubble`, `skill_nh_soothe`, `skill_nh_tide_song`, `skill_nh_tsunami`, `skill_ult_nh`, `skill_ult_trident`, `skill_e_bubble`, `skill_cl_freeze`, `skill_e_frost_breath`, `actions/attack`. 5 asset mới ghi `ASSET_TODO.md` (`fx_wave_rise`, `fx_bubble_pop`, `fx_water_column`, `fx_ice_grow`, `fx_hit_burst`). Sửa luôn: `skill_cl_freeze` dư âm giọt nước / vũng (sai motif băng) → tuyết + vệt băng.
⚠️ Tự quyết: kịch bản kế thừa ý tưởng thiết kế gốc của chủ dự án (`art_inbox/.batch/adventure-12-animation/all_animation_sobi_adventure_final.md`), đổi một số chi tiết theo bible (Đóng Băng: mảnh băng nhọn thay bông tuyết tròn; đinh ba: 3 nhịp + khoảng lặng; Phun Bọt: số sát thương ở quả cuối). Sóng thần tách 3 đoạn (dâng = flipbook tại chỗ, tiến = ảnh có sẵn + displacement, đổ = flipbook tại từng quái) để không cần `prop_flipbook`.
👉 Chủ dự án: đọc 2–3 kịch bản (gợi ý `skill_nh_tsunami`, `skill_cl_freeze`, `actions/attack`) — duyệt khuôn và mức chi tiết trước khi viết ~150 kịch bản còn lại; nếu đồng ý, đổi `status` sang `approved` (hoặc báo để agent đổi).

### 2026-11-05 — Animation: sửa dữ liệu rẻ trong `battle_fx.json` (thư viện §Thứ tự nâng cấp mục 2)
✅ Đã làm (chỉ dữ liệu, không code engine, không art):
- **Tác động quá tay → theo bậc** (STANDARDS §4): `skill_e_seal_quake` (stop heavy → medium, rung 12 → 4, punch 1,04 → 1,02), `skill_qs_quake` (rung 13/7/4 → 6/4/2), `skill_e_thorn_storm` (7 → 4), `skill_hk_void_vortex` (7 → 3), `skill_e_magma_breath` (7 → 4); skill hỗ trợ rung như đòn đánh → rung nhẹ 2: `skill_cl_fortress`, `skill_e_dragon_roar`, `skill_hg_forge_fire`, `skill_tg_bronze_wall`.
- **Thiếu tác động → thêm**: `skill_e_wraith_touch`, `skill_e_frost_breath` (stop medium + rung 3), `skill_e_rune_beam` (stop medium + punch 1,04 + rung 4).
- **Lớp L2 cho 11 ultimate**: `glow $color` trên người dùng lúc gồng (`skill_ult_qs` thêm `cast_coil` vì không có pha chuẩn bị).
- **`actions.hit`** bắn `$spark` (hạt theo hệ của đòn) thay giọt nước cho mọi hệ; **`elements.VOID.spark`** `ice_pop` → `void_sparks`.
- **Dư âm** cho 37 skill gây sát thương: hạt theo hệ 200 ms sau va chạm (`drop_fall`, `fire_smoke`, `leaf_fall`, `earth_dust`, `metal_fall`, `bolt_pop`, `dark_smoke`, `star_fall`, `void_ring`, class `$spark`) + vết trên đất cho Nước / Lửa / Đất (cắt cho vừa `timing.end`).
- STANDARDS: T3 dùng hit-stop **medium + punch 1,04** (rubric §10.3 giới hạn skill thường 50–100 ms; heavy 120 để cho `heavy` / `crit` / ultimate); bible và REF sửa theo.
📊 `anim:audit`: skill có cờ 100 → 92, tổng ưu tiên 950 → 809; NO_AFTERMATH 37 → 3, IMPACT_UNDER_TIER 3 → 0, IMPACT_OVER_TIER 14 → 5, FEW_LAYERS 19 → 8. STATIC_HERO vẫn 64 (cần art / shader — P2).
🧪 `npm run check` xanh; `battleFxContent` test bắt act vượt nhịp → đã cắt độ dài vết. Capture 6 case `20261105-102737-0cd5813-b4200b8e` (canary + determinism pass, 0 lỗi console, 0 thiếu asset): `wraith_touch` hit-stop 80 + rung 3 đo được, mục tiêu phản ứng, khói sau đòn; `LATEST.json` giữ run vòng 4.
⚠️ Còn lại, có chủ ý: 5 skill class bị IMPACT_OVER_TIER (`cl_combo`, `cl_stomp`, `cl_tremor`, `cl_armor_crush`, `cl_shadow_dance`) — audit suy bậc từ `power` **mỗi đòn**, chưa tính nhiều nhịp / diện rộng, nên chưa hạ; 7 skill có sẵn `stop tier heavy` (120 ms) ngoài khoảng rubric — để TD xem; 3 skill không có mốc va chạm nên audit vẫn báo NO_AFTERMATH dù đã thêm hạt. Chưa thêm pha tụ cho Kim / Ánh sáng (đổi nhịp toàn skill, làm cùng P3).
👉 Chủ dự án: F5 Admin → Xưởng animation trận → thử `skill_e_wraith_touch`, `skill_e_rune_beam`, `skill_e_seal_quake`, một ultimate (vd. `skill_ult_tg`) và đánh thường hệ Lửa (hạt va chạm giờ là tàn lửa); nói chỗ nào yếu / quá tay.

### 2026-11-05 — Animation P1 (tiếp): đủ bible 9 hệ + motif + hành động
✅ Đã làm: bible 8 hệ còn lại (`FIRE`, `NATURE`, `EARTH`, `METAL`, `LIGHTNING`, `DARK`, `LIGHT`, `VOID`): tính cách đọc được khi bỏ màu, vật lý → act, nhịp mẫu, cách làm hình chủ đạo sống, asset có / thiếu, bảng hiện trạng từng skill theo `anim:audit`, cấm. Motif `poison`. Bible hành động `cast`, `buff-and-heal`, `status`, `ultimate`, `idle-and-states`. README thư viện có mục lục + thứ tự nâng cấp.
⚠️ Phát hiện (chưa sửa, đưa vào thứ tự nâng cấp): **12/12 ultimate** hình chủ đạo tĩnh, 11/12 thiếu lớp L2 (chỉ `skill_ult_phoenix` có); hệ Đất và một số skill quái **quá tay** (T4 cho skill T2: `e_seal_quake`, `qs_quake`, `e_thorn_storm`, `hk_void_vortex`, `e_magma_breath`); `elements.VOID.spark = ice_pop` (hạt băng cho Hư Không); Kim / Ánh sáng ngắn quá (thiếu pha tụ). Tự quyết (giao bởi chủ dự án): ANIM-123 — skill hồi máu có hình riêng thì bỏ lớp hồi chung (làm ở P3).
➡️ Tiếp: P2 pilot `skill_nh_tsunami` (brief, hai hướng flipbook / displacement, so trước-sau); song song có thể làm nhóm "sửa dữ liệu rẻ" (README thư viện §Thứ tự nâng cấp mục 2).

### 2026-11-05 — Animation P1: thư viện tham chiếu Animation & VFX (decision 049)
✅ Đã làm: decision 049 (chủ dự án giao agent tự quyết): thư viện ở `docs/animation/library/`, phân loại theo 9 hệ của game + motif, không quay EBF3 ở giai đoạn này, thử shader displacement song song flipbook ở pilot Nước, `STATIC_HERO` / `STATIC_SHAPE` thành MUST-HAVE chỉ sau pilot và chỉ cho skill mới / làm lại. Viết: `README.md`, `STANDARDS.md` (7 giai đoạn, 3 dấu hiệu sống, 5 lớp, bậc lực T0–T4 khớp `HIT_STOP_MS`, ngân sách thời gian, phản ứng mục tiêu, checklist); bible `elements/WATER.md`, `motifs/ice.md`, `actions/projectile.md`, `actions/melee-and-hit.md`; REF `REF-WATER-WAVE-001`, `REF-WATER-BUBBLE-001`, `REF-ICE-ENCASE-001`. Schema REF: `scripts/anim-review/lib/library.ts` + test `tests/scripts/animLibrary.test.ts` (act đúng engine, skill / status / action / reaction có thật, nguồn có loại bản quyền R/F/L/GAME, R không trỏ file trong repo).
⚠️ Phát hiện khi viết bible (chưa sửa, để P2/P3): `actions.hit` bắn `drop_spray` (giọt nước) cho mọi hệ → nên dùng `$spark`; `skill_e_frost_breath` không có tác động (T0 so với T2 cần); `reaction_steam` dùng âm lửa và khói chung.
➡️ Tiếp: bible 8 hệ còn lại + motif / hành động (cast, buff, status, ultimate, idle), rồi P2 pilot Nước (brief `skill_nh_tsunami`, so flipbook vs displacement).

### 2026-11-05 — Animation P0: thước đo "sprite tĩnh di chuyển" (audit dữ liệu + đo hình từ frame)
✅ Đã làm: bước P0 của nghiên cứu Animation & VFX Reference. `npm run anim:audit` (`scripts/anim-review/audit.ts`, `lib/scriptAudit.ts`) đọc kịch bản 112 skill → `docs/animation-review/audit/AUDIT.md` + `inventory.json`: hình chủ đạo tĩnh hay biến dạng, bậc tác động so với power (T0–T4), lấy đà / dư âm, số lớp, ngân sách thời gian, flipbook dùng chung, điểm ưu tiên. Harness thêm `shapeIoU` + cờ gợi ý `STATIC_SHAPE` (`lib/shape.ts`: khối thay đổi lớn nhất, chuẩn hóa vị trí / tỉ lệ, IoU giữa các frame). Cách đọc + hiệu chuẩn: `docs/animation-review/audit/README.md`.
📊 Kết quả: 64/112 skill có hình chủ đạo là ảnh tĩnh tween; Nước 5/6, Bóng tối 6/7, Lửa 6/10, Đất 3/5. `fx_pow_star` dùng ở 17 skill. Chỉ 3 skill tác động thấp hơn bậc ≥ 2 (skill class gây sát thương: 13/16 có hit-stop — nhận định "38/42 skill class không hit-stop" trong báo cáo nghiên cứu là sai, vì gộp skill hỗ trợ và skill quái).
🧪 `npm run check` xanh (1757 test, thêm `tests/scripts/animAudit.test.ts`, `animShape.test.ts`); run hiệu chuẩn 11 case `20261105-095545-fb12afa-5264cbf5` (canary + determinism pass): ngưỡng 0,85 bắt sóng thần (0,891) và đinh ba (0,993), không bắt nhầm skill có strip (≤ 0,803). `capture/LATEST.json` giữ run vòng 4.
⚠️ Tự quyết: ngưỡng, bậc và ngân sách là đề xuất của nghiên cứu (chưa duyệt thành chuẩn), nên chỉ là cờ gợi ý; **rubric không đổi**. Ảnh tĩnh nhỏ (bong bóng) không đo được bằng hình → dựa audit dữ liệu. Audit chưa tính `actions.heavy/crit` phát thêm khi chí mạng.
👉 Chủ dự án: đọc `docs/animation-review/audit/AUDIT.md`; quyết có đưa `STATIC_HERO` / `STATIC_SHAPE` vào MUST-HAVE của rubric không.

### 2026-11-05 — Dọn dẹp source/tài liệu + xử lý IP (decision 048, Pha 2)
✅ Đã làm: xóa code chết (`collectionVm.ts`, `collectionScreen.ts`, `core/config/character.ts`, `systems/layout/footprint.ts`, `scripts/art/sheet.ts`, hàm `drape()`, zip trùng của skill); chuyển `HANDOFF.md`, `ADMIN_PLAN`, `AUDIT_AND_PLAN`, `UPDATE_SPEC_SOBI_ADVENTURE`, `WORLD_MAP_AUDIT`, `WORLD_MAP_V2_PROPOSAL` vào `docs/archive/plans/` (đã sửa link). IP: Thor → `PIG_STORM` Heo Sấm, Superman → `PIG_HERO` Heo Anh Hùng, Battlebot → `PIG_WARBOT` Heo Chiến Giáp (art gốc mới dựng bằng `scripts/art/pigs.ts`, ảnh cũ + ảnh nguồn đã xóa); 2 loài cá đổi màu (Cá Đuôi Gai Tím); Treant / Mimic đổi tên en; catalogue bỏ Loki / Frankenstein. Alias id cũ trong save: `src/core/save/retiredIds.ts` (+ test). Chi tiết: `docs/IP_AUDIT_REPORT.md` mục G.
🧪 `npm run check` xanh (1743 test); save thật `sobi-world-max.json` (có id cũ) nạp được và đổi sang id mới.
⚠️ Art 3 heo mới là ảnh tạm dựng bằng code (ghi ở `ASSET_TODO.md` A08); ảnh trận / cut-in Thor cũ không dùng nữa. Còn mở: nhạc Mureka, tra cứu nhãn hiệu "Sobi World".

### 2026-11-04 — Luật bản quyền (decision 048); chưa xóa/đổi nội dung
✅ Đã làm: AGENT_RULES §9 + decision 048 + CLAUDE.md + `docs/IP_AUDIT_PROMPT.md` + báo cáo Pha 1 `docs/IP_AUDIT_REPORT.md` + `docs/THIRD_PARTY.md`. Pha 2 (đổi tên/id/art) đã thử rồi hoàn tác theo yêu cầu chủ dự án; chủ dự án sẽ tự triển khai sau.

### 2026-11-03 — Admin: Xưởng animation trận làm lại giao diện (theo ảnh mẫu của chủ dự án)
✅ Đã làm: thẻ "Cấu hình trận đấu" thu gọn được (kỹ năng, bên ra đòn, đội hình 1–3 bằng ô chân dung, bên nhận đòn, số quái, tha hóa, phản ứng nguyên tố, các cờ thử); thẻ "Xem trước" có Chạy / Vào trận / Tạm dừng / Phát lại / Tốc độ (100% hoặc ×2) / toàn màn hình / chụp ảnh, thanh thời gian `mm:ss.t`; thẻ "Kỹ năng đang chọn" có icon, mô tả, JSON có số dòng, nhãn Hợp lệ / Chưa hợp lệ / JSON sai theo từng phím gõ, Định dạng lại, Áp dụng thử, Lưu; thanh trạng thái dưới cùng. Files: `tools/admin/battleLab.ts`, `battleLab.css` (mới), `admin.html`.
🧪 `tsc` sạch. Trên Admin thật: Chạy, Tạm dừng giữ nguyên đồng hồ rồi Tiếp tục đi tiếp, thu gọn thẻ, chọn 1–3 đồng đội, chọn kỹ năng ra JSON hợp lệ 126 dòng, sửa hỏng JSON báo "JSON sai"; không lỗi console.
⚠️ Khác ảnh mẫu: ô "Nguyên tố / Hiệu ứng" của ảnh thay bằng "Tha hóa" và "Phản ứng nguyên tố" (là thứ lab thật có); không có nút âm thanh (lab tắt âm); không kéo thanh thời gian (hiệu ứng phát một chiều); chưa có chạy chậm (< 100%) vì sân trận đọc đồng hồ trang. Nút toàn màn hình và chụp ảnh chưa thử.

### 2026-11-03 — Adventure: chuyển động trận mượt hơn (thử nghiệm, chờ chủ dự án xem)
✅ Đã làm:
- `battleMoves.ts` (chuyển động của script nội dung): thêm `easeOutBack` (lấy đà quá tay) và `settle` (lò xo tắt dần). `recoil` thành pha lấy đà rồi nhả; `dash` tăng tốc có kéo giãn, nảy bẹp khi chạm, về nhà trượt quá rồi lắng; `jump` có ép người trước khi nhảy và nảy bẹp khi tiếp đất kéo dài sau khi move hết (170 ms); `knock` bật lùi rồi nảy về quá điểm nghỉ.
- `battlePose.ts`: nhánh mặc định (cận chiến, slam, cast) và phản ứng trúng đòn dùng cùng lò xo; thêm `BodyPose.air` (độ cao so với mặt đất, cộng dồn từ mọi lần nhấc / vòng cung / nhảy).
- `battleUnits.ts`: bóng dưới chân ở mặt đất, nhỏ lại và mờ đi khi thân bay lên, rộng ra khi thân bẹp.
- Không thêm hit-stop hay ảnh mờ kéo theo: script đã có `stop` và `trail` sẵn.

🧪 Typecheck sạch; `battleFx` + `battleScript` xanh (thêm 3 test: easing, đòn đánh thường, bị đánh). `npm run check`: 1638/1639, 1 test cân bằng `phase11` hết 20 s khi cả bộ chạy cùng lúc, chạy riêng qua (11 s). Xưởng animation mở được, bấm Chạy không có lỗi console.

⚠️ Chưa xem được chuyển động bằng mắt (pane trình duyệt nhỏ, canvas bị cắt). Các hằng số (độ kéo giãn, độ nảy, 170 ms) là số mình chọn, chưa chỉnh theo cảm giác.

👉 Chủ dự án: F5 Admin → Xưởng animation trận → chạy Đánh thường, vài skill vật lý, và đòn bị đánh; cho biết chỗ nào quá tay / chưa đủ.

### 2026-11-03 — Admin: Map Editor làm lại giao diện / thao tác, lỗi map tiếng Việt có vị trí (decision 047)
✅ Đã làm:
- **Bố cục 4 vùng** theo ảnh mẫu của chủ dự án: giao diện tối toàn màn hình; header (đường dẫn, trạng thái lưu "Đang lưu… / Đã lưu lúc …", Lưu nháp, Chạy thử, Xem bằng game, Xuất bản); thanh công cụ chia nhóm có nhãn (Quản lý bản đồ · Công cụ chỉnh sửa · Hiển thị · Kiểm tra & xuất bản), icon nét đồng nhất, tooltip giải thích + phím tắt; cột trái 3 tab (Địa hình / Đối tượng có tìm kiếm + kéo thả vào map / Layer có ẩn, khoá, sáng layer đang thao tác), thu gọn được; canvas tự Fit khi mở, thước toạ độ, thanh zoom nổi, chú thích màu, ô toạ độ; cột phải: thẻ đối tượng (hình, tên hiển thị, loại, X/Y, kích thước, layer, Nhân bản / Xoá / Sửa thuộc tính), tab Kiểm tra lỗi / Thuộc tính, mẹo dùng.
- **Overlay vùng di chuyển** tính theo đúng luật chặn của game (`blockedTiles`: đất, vật, cổng đóng, chân asset): xanh lá đi được, đỏ chặn, cam vùng đặc biệt (cầu, đất cao, bậc đá, đất tha hoá), xanh dương nước; đậm hơn, viền vùng chặn / nước khi zoom gần; bật / tắt từng loại ở chú thích. Lưới mờ dần khi zoom xa (chỉ còn đường mỗi 5 ô), rõ khi zoom gần. Ô hover viền trắng, vật chọn viền cyan + tay nắm.
- **Lỗi có cấu trúc**: `mapIssues` (logic game) trả mã lỗi + vật + ô; `mapProblems` giữ nguyên chuỗi tiếng Anh cũ (test, script). Admin `mapIssues.ts`: câu tiếng Việt, tên hiển thị thay id (rương theo loại + số thứ tự, lối ra "phía Đông (tới …)", quái theo hạng + tên quái…), mức độ theo đúng luật publish (lỗi chặn / cảnh báo publish tự sửa hoặc chỉ ghi chú / gợi ý), thêm kiểm tra lối ra tới map không tồn tại / chưa publish. Hộp Xuất bản và bảng Quản lý map cũng dùng câu tiếng Việt.
- **Marker lỗi trên map**: đỏ / vàng / xanh, gom theo ô kèm số lượng, ô lỗi tô viền; bấm marker → tooltip + mục lỗi sáng + chọn vật; "Đi tới" → camera bay tới đúng ô, zoom hợp lý, ô nhấp nháy, chọn vật, mở inspector, tooltip. Lỗi tính lại sau mỗi thay đổi; marker ẩn khi đang kéo, lỗi đã sửa thì marker và tooltip mất.
- **Chuột**: Shift + kéo = pan (con trỏ bàn tay; chuột phải / giữa / Space vẫn pan); Ctrl + cuộn = zoom tại con trỏ; cuộn thường = cuộn map; Ctrl + bấm = chọn thêm (trước là Shift). Nút Zoom −/+, 100% (1 ô = 1 ô game), Fit Map (F). Công cụ mới: Di chuyển (kéo vật, kéo trống = pan), Vùng di chuyển (W: đổi đi được ↔ chặn).
- Sửa lỗi cũ: vẽ lại editor (sau Lưu / hộp Lối ra) gắn thêm một bộ nghe phím → Ctrl+Z chạy hai lần; nay gỡ bộ cũ trước. Canvas vẽ theo devicePixelRatio (nét hơn).

🧪 `npm run check` xanh (1636 test, thêm `tests/scripts/mapIssues.test.ts`). Admin thật (Rừng Sâu, 1600×920): bố cục một hàng; Đi tới lỗi rương (32,3) → đúng ô, inspector "Rương bạc #2"; bấm marker → tooltip + chọn rương; dời rương xuống 1 ô → lỗi và marker mất, Ctrl+Z → lỗi về; Shift+kéo pan 3 ô, không chọn / không tô (cả khi cầm Cọ); Ctrl+cuộn giữ đúng ô dưới con trỏ ở mọi mức zoom; cuộn thường không zoom; Cọ, Vùng di chuyển, kéo thả rương, khoá layer (không chọn được), chọn khung + Ctrl+bấm; Lưu nháp ghi file nháp giống hệt (đã sao lưu / hoàn lại dữ liệu nháp).

⚠️ Tự quyết: phím F nay là Fit (theo ảnh mẫu), Đổ loang chọn ở tab Địa hình; Shift+bấm không còn chọn thêm (Shift dành cho pan). "Chọn nhiều ô" = chọn khung nhiều vật (đã có). Chưa thử: Xuất bản thật (không muốn đổi `content/`), Xem bằng game.

👉 Chủ dự án: F5 Admin rồi mở Map Editor; thử trên màn hình thật.

### 2026-11-03 — Admin: hướng dẫn dạng popup, dropdown có hình, bảng Quản lý map (decision 047)
✅ Đã làm:
- Nút "❔ Hướng dẫn" mở popup ngay trên trang (không chuyển trang, không mất việc đang làm); trong popup chọn được mục khác, có link sang trang hướng dẫn đầy đủ.
- Hướng dẫn mới, viết ngắn và dễ hiểu: Quản lý map, Mạng map, Map Editor, Lối ra & Điểm xuất hiện, Kiểm tra / Publish / Chạy thử / Lịch sử, Thư viện asset, Bản đồ khu (trang cũ), Mô phỏng trận, Xưởng animation trận (`tools/admin/guideWorld.ts`).
- Dropdown có hình cho mọi trang nhóm Thế giới (`tools/admin/richSelect.ts`): map (ảnh map), vùng (ảnh thẻ vùng), sinh vật, kỹ năng, phản ứng, dòng Guardian, class, trang bị, độ hiếm, loại đất, vật, asset, rương, hệ, hình lối ra, khoá, hướng…; danh sách dài có ô tìm, dùng được bàn phím.
- Quản lý map: ảnh từng map, các thao tác phụ gom vào menu "⋯ Thêm", hàng thẳng (lỗi cũ do ô hành động dùng `display: flex` trực tiếp trên `td`). Xưởng animation: các ô tích xếp thành một hàng gọn.

🧪 `npm run check` xanh (1628 test). Admin thật: bảng Quản lý map ở khung 1900 thẳng hàng, menu Thêm mở Lịch sử đúng, popup Hướng dẫn không đổi trang, dropdown sinh vật / kỹ năng / map / inspector có hình và chọn vẫn chạy đúng.

👉 Chủ dự án: bấm F5 ở Admin đang mở để nạp giao diện mới.

### 2026-11-03 — Adventure: Map Builder GĐ8 — kiểm thử tích hợp runtime + save; Map Builder xong (decision 047)
✅ Đã làm:
- Test runtime: map do Builder publish được game nạp như map chính thức, chuyến đi thật vào / ra bằng `takeExit` tới đúng điểm tới, đi trong map, save giữ chuyến ở map mới nạp lại nguyên vẹn. Test đối chiếu: Builder publish đúng y thế giới mà test runtime chơi.
- Test save: slice Adventure thật qua mọi migration, mọi id còn; chuyến lưu ở mọi điểm xuất hiện của mọi map nạp được, đứng yên; ảnh chụp 242 id + 4 vùng save có thể giữ (`tests/fixtures/adventure-saved-ids.json`), nội dung luôn phải chứa đủ.
- Bảng nghiệm thu task §11 ở decision 047.

🧪 `npm run check` xanh (1628 test). `npm run build` + `verify:build` sạch (không Admin). Bản cài Windows: build xong, verify:installer sạch (app.asar không Admin / công cụ dev / URL ngoài; exe đúng thư mục save, không gọi mạng).

⚠️ Phát hiện (trước Builder, decision 045): 5 rương đã bị bỏ khi làm bố cục v2 (`chest_f2_island`, `chest_f3_hollow`, `chest_m1_crevice`, `chest_m3_ledge`, `chest_r3_reliquary`). Save cũ vẫn nạp được, id chỉ thừa. Test ghim đúng 5 id này.

✅ Chủ dự án chốt: để nguyên 5 rương đã bỏ (không trả lại).

👉 Chủ dự án: thử Map Builder trên Admin (Quản lý map → Tạo / Sửa / Lối ra / Chạy thử / Kiểm tra & Publish).

### 2026-11-02 — Adventure: Map Builder GĐ7 — Kiểm tra, Publish, Lịch sử, Chạy thử, Xem bằng game (decision 047)
✅ Đã làm:
- **Kiểm tra & Publish:** chọn bản nháp, xem mọi lỗi / cảnh báo trên thế giới sau publish, nhập tiếng Anh cho chữ mới / đã đổi; publish ghi `maps.json` + `zones.json` + `en.json` cùng lúc, game nạp lại, hỏng thì khôi phục hết; map mới vào vùng; lối ra map khác đi theo điểm tới đã dời.
- **Lịch sử:** mỗi lần publish giữ bản cũ; "Đưa về nháp" để quay lại (vẫn qua mọi kiểm tra).
- **Chạy thử** trong Admin: đi bằng phím theo đúng luật đi của game, cổng / khoá, chuyển map qua lối ra và cổng dịch chuyển, chọn điểm xuất hiện; bản đã publish hoặc bản nháp; không lưu gì.
- **Xem bằng game thật:** server game riêng đọc thế giới sau publish + Electron chụp map trên save tạm (không đụng `content/` lẫn save thật).

🧪 `npm run check` xanh (1621 test). Trọn luồng trên Admin thật: tạo map Hang Thử → nối hai chiều với Rừng Sâu → Kiểm tra (bỏ chọn Hang Thử → lỗi "map đó chưa publish"; 3 chữ tiếng Anh bắt buộc) → Publish (3 file ghi cùng lúc, `check_live` sạch, Hang Thử vào nhánh Rừng, bản Rừng Sâu cũ vào Lịch sử) → Chạy thử (vào lối ra sang Hang Thử tại (2,9), đi lối về tới Rừng Sâu (61,7)) → Xem bằng game (ảnh Electron đúng map mới, ~50 giây) → Lịch sử đưa bản cũ về nháp. Đã hoàn lại nội dung game và dọn dữ liệu thử. Sửa khi thử: vòng lặp chạy thử dùng hẹn giờ (khung hình dừng khi cửa sổ ẩn).

⚠️ Tự quyết: Xem bằng game là ảnh chụp từ renderer thật; đi thử / va chạm ở Chạy thử (cùng luật game). Publish ghi lại dòng map đã sửa theo thứ tự trường của schema (chỉ đổi vị trí trường, không đổi dữ liệu).

➡️ GĐ8: kiểm thử tích hợp runtime + save (map mới tạo từ Admin chơi được bằng `takeExit` thật; save cũ nạp được; 18 map cũ; build desktop).

### 2026-11-02 — Adventure: Map Builder GĐ6 — Map Editor + asset trang trí + Thư viện asset (decision 047)
✅ Đã làm:
- **6a Map Editor** (`#/adventure-editor/<id>`): canvas lớn với nền vẽ, đất, lưới, độ cao, mọi vật; zoom / kéo trong lưới ô của game. Công cụ chọn / dời / đổi cỡ / chọn khung, cọ, chữ nhật, đổ loang, độ cao, lối ẩn, tẩy vật, thêm vật (sao chép vật có sẵn, id mới). Inspector số chính xác + trường chọn sẵn. Undo / redo, nhân bản, chép / dán, mũi tên, Ctrl+S lưu nháp; kiểm tra sống.
- **6b Asset trang trí:** thư viện dùng chung `content/adventure/scenery.json` (9 asset Rừng mở đầu) + `maps.json` `scenery[]` (chỉ chỗ đặt và phần đổi). Game: chân asset chặn đường, 4 cách đứng, lớp che mờ khi tới gần, `mapProblems` báo lỗi. Editor: đặt từ thư viện, xoay, lật, cỡ, cách đứng, ô chặn, mờ; lớp hiển thị theo renderer.
- **Thư viện asset** (`#/adventure-assets`): xem, tìm, lọc, sửa, thêm từ ảnh có sẵn, tải PNG mới (ảnh + manifest + tên Anh), xoá khi không dùng.

🧪 `npm run check` xanh (1616 test). Admin thật: dời / undo / redo / nhân bản / xoá (chặn id đã publish) / đặt suối / lối ẩn (báo đúng lỗi) / lưu nháp; tải ảnh thử (thiếu tên Anh bị từ chối; manifest đúng định dạng; `assets:check`, test i18n qua) → đặt lên Rừng Sâu, xoay, lớp che → xoá asset bị chặn vì đang dùng. **Renderer thật** (Electron sandbox, save tạm): 3 asset tạm trên Rừng Sâu hiện đúng. Mọi dữ liệu thử đã dọn / hoàn lại.

⚠️ Tự quyết: `scenery` ở cấp map (không trong `scene`) để map vẽ bằng ô cũng dùng được; "Placement Zone" và lớp VFX không làm (game chưa có); ảnh tải lên không qua `art:process`; "Bản đồ khu" cũ vẫn còn trong menu.

➡️ GĐ7: Validate tổng hợp + Publish (nguyên tử, tên tiếng Anh cho map / điểm tới / bia mới, lịch sử + quay lại) + Preview sandbox + chạy thử trong Admin.

### 2026-11-02 — Adventure: Map Builder GĐ5 — Mạng map (decision 047)
✅ Đã làm:
- Admin trang mới **🕸️ Mạng map**: sơ đồ mọi map (node theo trạng thái, huy hiệu số cảnh báo) và đường nối (một chiều = mũi tên, có khoá = nét đứt, tạm tắt = mờ, lỗi = đỏ). Kéo node (chỉ lưu vị trí sơ đồ vào `meta.json`, không đụng map), kéo nền, cuộn phóng to, Vừa khung, Xếp tự động theo vùng; tìm, lọc vùng / trạng thái.
- Bấm map → chi tiết + Lối ra / Điểm xuất hiện / Bản đồ khu (bấm đúp mở Lối ra); bấm đường nối → các lối ra hai phía + "Sửa lối ra này".
- Cảnh báo cả thế giới (tiếng Việt): chưa kết nối, không lối vào, lối ra tới map không có / tạm tắt, điểm tới sai, lỗi kết nối, lối tạm tắt là đường duy nhất.
- `mapApi.ts` gom API + hộp thoại cho cả hai trang; Quản lý map đọc lại dữ liệu mỗi lần vào trang.

🧪 `npm run check` xanh (1603 test; +3 test mạng map). Chạy Admin thật: 18 map / 25 đường nối, 0 cảnh báo; kéo Bìa Rừng → chỉ `meta.json` đổi, không bản nháp; bấm đường nối Rừng Sâu ↔ Lõi Rừng → 2 lối ra, "Sửa lối ra này" mở đúng lối; tìm "hầm" tô 2 map; thêm map nháp chưa nối → hiện node + 2 cảnh báo. Sửa: vùng bấm đường nối bị nét đứt che (CSS). Dữ liệu thử đã dọn.

⚠️ Tự quyết: đường nối "có khoá" khi một lối bất kỳ trên đó có khoá; màn hẹp (< 1200 px) đưa bảng chi tiết xuống dưới sơ đồ; cuộn chuột trên sơ đồ là phóng to (không cuộn trang).

➡️ GĐ6: Map Editor canvas (nền vẽ, lưới, công cụ tô, vật gameplay, asset trang trí `scenery`, Thư viện asset, undo / redo).

### 2026-11-02 — Adventure: Map Builder GĐ4 — Lối ra và kết nối (decision 047)
✅ Đã làm:
- `exits[].oneWay`: lối một chiều có chủ ý (graph không đòi lối về; lối tắt không được một chiều).
- Admin → Quản lý map → nút **Lối ra**: hai lưới (map này + map đích). Thêm lối ra tới map bất kỳ; bấm lưới để đặt; chọn điểm tới (hoặc bấm lưới map đích để lấy / tạo điểm); rộng × cao, hình, khoá, một chiều, tên, tạm tắt; xoá (trừ lối đã publish). **Lối về** đặt tay ở cả hai đầu ("Tạo lối về" → bấm map đích → bấm map này). "Lưu & mở lối ra của map đích". Lỗi lối ra / điểm tới / kết nối hiện ngay.
- Kiểm tra kết nối chạy trên thế giới như sau khi publish (map nháp vào vùng, bỏ map / lối ra tạm tắt); cột Kiểm tra của bảng có cả lỗi kết nối.
- `tools/admin/mapLinks.ts` (thuần, có test), `tools/admin/mapExits.ts`; tên / tạm tắt lối ra ở `meta.json`.

🧪 `npm run check` xanh (1600 test; +4 test kết nối). Chạy Admin thật: tạo map Hang Thử → lối ra tới Rừng Sâu → bấm lưới Rừng Sâu tạo điểm tới → tạo lối về hai đầu → hết lỗi → lưu (2 bản nháp) → mở lối ra của Rừng Sâu thấy lối về; bảng: Hang Thử "1 ra · 1 vào ✓". Dữ liệu thử đã dọn.

⚠️ Tự quyết: lối ra mới mặc định rộng 1 × cao 2, hình "lối mòn", tới điểm mặc định của map đích cho tới khi chọn; điểm tới tạo bằng cú bấm quay vào trong map. Lưu nhiều map không nguyên tử (map đầu đã lưu nếu map sau bị từ chối) — bản nháp nên chấp nhận được, Publish (GĐ7) sẽ nguyên tử.

➡️ GĐ5: Mạng map (sơ đồ node / kết nối, kéo thả, tìm, lọc, cảnh báo).

### 2026-11-02 — Adventure: Map Builder GĐ3 — Điểm xuất hiện (decision 047)
✅ Đã làm:
- `maps.json` thêm `spawns[]` (điểm tới có tên, hướng) và `exits[].arrive` (lối ra chọn điểm tới của map đích). Game vẫn đọc `arriveX/Y` của lối ra; schema chặn lệch giữa lối ra và điểm nó chọn.
- 50 điểm tới cũ của 18 map được đặt tên `spawn_from_<map nguồn>` (cùng ô, cùng hướng — chơi không đổi) + tên tiếng Anh; script `scripts/content/nameArrivals.ts` chạy lại an toàn.
- Admin → Quản lý map → nút **Điểm xuất hiện**: lưới map, chọn điểm rồi bấm lưới để dời, đổi tên / hướng, thêm, xoá (không xoá điểm có lối ra đang chọn), xem lối ra nào tới điểm nào, lỗi hiện ngay; lưu thành bản nháp.
- `mapProblems` kiểm spawn (ô đi được, tới được, không trên quái); kiểm điểm tới từ cả bản nháp. Lưới map dùng chung `tools/admin/mapCanvas.ts`.

🧪 `npm run check` xanh (1596 test; +5 test điểm xuất hiện). `check_live`: 18 map sạch, graph sạch. Chạy Admin thật: dời điểm lên vách → báo 2 lỗi (điểm + lối ra Bìa Rừng lệch) → dời lại hết lỗi; thêm điểm, lưu nháp, bỏ nháp. Dữ liệu thử đã dọn.

⚠️ Tự quyết: lối ra cũ không có `facing` nay ghi rõ hướng mặc định (trái nếu ở mép trái, còn lại phải) — đúng như game đang quay. Không làm điều kiện xuất hiện (luật gameplay mới). Spawn / map tạo trong Admin cần tên tiếng Anh khi publish (GĐ7).

➡️ GĐ4: lối ra / kết nối (nhiều lối, chọn map + điểm tới, khóa, một chiều / hai chiều, mở nhanh map đích).

### 2026-11-02 — Adventure: Map Builder GĐ2 — Quản lý map + kho nháp (decision 047)
✅ Đã làm:
- Chủ dự án duyệt 6 điểm của audit + thêm chế độ chạy thử sau publish → decision 047.
- Admin trang mới **🧭 Quản lý map** (`#/adventure-world`): bảng mọi map (published / có nháp / nháp / tạm tắt), tìm, lọc vùng / trạng thái, số lối ra / vào, lỗi `mapProblems`. Tạo map trống hoặc từ mẫu, nhân bản (id mới cho mọi vật, câu đố theo cổng mới, không chép lối ra), đổi tên + mô tả (id đổi được chỉ khi chưa publish và không ai trỏ tới), tắt / bật nháp, xoá nháp (liệt kê lối ra đang trỏ tới, gõ id để xác nhận), bỏ nháp của map đã publish.
- Kho nháp `tools/admin/data/adventure/` (`drafts/<id>.json`, `meta.json`) qua dev API `scripts/admin/mapDrafts.ts`; game không đọc.
- Lưu `maps.json` / `zones.json` từ Admin nay **không cho xoá id save đang giữ** (map, vùng, rương, cổng, lối ra, lớp che, câu đố, lore, kẻ canh / trùm): `scripts/admin/mapIds.ts`.
- `mapShapeProblems` tách khỏi `mapsFileSchema` (dùng chung cho nháp). "Bản đồ khu" mở thẳng map theo `#/adventure-maps/<id>`.

🧪 `npm run check` xanh (1591 test, +10 `tests/scripts/mapBuilder.test.ts`). Chạy Admin thật: tạo từ mẫu Rừng Sâu, đổi tên + id, tắt, xoá; đổi tên map đã publish → có nháp → bỏ nháp; không lỗi console. Dữ liệu thử đã dọn.

⚠️ Tự quyết: map mới mặc định là nhánh; nút "Sửa" của bản nháp tắt tới GĐ6 (editor mới), map đã publish vẫn sửa bằng "Bản đồ khu" cũ (ghi thẳng `maps.json`, giờ được chặn xoá id).

➡️ GĐ3: nhiều điểm xuất hiện (`spawns[]`, `exits[].arrive`).

### 2026-11-02 — Adventure: Custom Map Builder — GĐ1 audit + đề xuất (chưa code)
✅ Đã làm: chủ dự án giao task nâng màn "Cập nhật bản đồ" thành Custom Map Builder (quản lý map, spawn nhiều, lối ra / kết nối, mạng map, editor đầy đủ, draft / validate / publish). Audit map schema, loader, chuyển map, save, Admin; viết `docs/maps/v3/MAP_BUILDER_AUDIT.md` (bảng khái niệm ↔ code, data flow, schema chỉ thêm, 8 giai đoạn).

⚠️ Phát hiện: "portal" của task = `exits` trong code (cổng 2×2 `portal` là cơ chế khác); `contentSave` hiện không chặn xóa map / chest / exit đã ship (save giữ các id này) — sửa ở GĐ2.

👉 Chủ dự án: chốt 6 điểm ở §7 của tài liệu (lối ra một chiều, không xóa map đã ship, inactive chỉ ở nháp, va chạm asset, nơi lưu nháp, tách maps.json về sau).

### 2026-11-02 — Adventure: bản đồ v3 — 12 map Núi, Tàn Tích, Biển vào game; cả 18 map dùng nền vẽ (decision 046)
✅ Đã làm:
- 12 nền (M4–M6, N4, N5, M7–M9, N6, N7–N9) xóa dấu sao, phóng 64 px / ô, chia khối (56 khối, manifest). Nhập bằng `import_v3.py`, giữ mọi id.
- `import_v3.py` thêm:
  - dung nham nhận theo màu, kể cả chỗ bản nháp không có;
  - cầu tranh vẽ thêm nhận theo hình (dải hẹp cạnh dung nham / nước, có đất hai đầu);
  - khu đất bị tách được nối qua khe ngắn nhất (≤ 3 ô, thường là bậc thang chưa nhận);
  - đá xanh xám không tính là nền (N5);
  - vật đứng và cổng dịch chuyển không được cắt rời phần đất nào;
  - cổng hệ không có chỗ hẹp trước khu cũ thì tìm ngách cụt có cổ hẹp và dời đồ nó canh vào đó (M7 cổng ánh sáng, N6 cổng ánh sáng).
- `scripts/art/map_v3/check_live.ts`: kiểm `mapProblems` + `mapGraph` trên `maps.json` thật. Test map vẽ nay bao cả 18 map.
- Overlay duyệt mask: `art_inbox/.batch/adventure-1{7,8,9}-*/guide/*_mask_overlay.png`.

🧪 `npm run check` xanh (1581 test); 18 map sạch `mapProblems`, graph sạch.

⚠️ Tự quyết:
- Tranh M4 / M5 / N4 vẽ thêm suối dung nham, cầu so với hint: theo tranh (dung nham chặn, cầu đi được).
- N6: rương hài cốt + trùm vào ngách có cổ hẹp mới. Cổng N5 kim loại rộng 6 ô, N7 san hô 7 ô.
- Tổng nền vẽ `adventure_v3/` 177 MB.

✅ Chủ dự án duyệt mask 12 map (2026-11-02). Vị trí / kích thước vật chỉnh sau trong màn Admin "Cập nhật bản đồ".

### 2026-11-02 — Adventure: bản đồ v3 — hint + PROMPT cho mọi map còn lại (Tàn Tích, Biển) (decision 046)
✅ Đã làm:
- `ruins_v3.py` (M7, M8, M9, N6), `coast_v3.py` (N7, N8, N9): layout mới, giữ mọi id; 12 bản nháp chưa nhập (gồm Núi) kiểm chung sạch `mapProblems` + `mapGraph`, cổng chặn đúng.
- Bộ công cụ: cổng tự đặt ở chỗ hẹp (`gate_in`), vật đứng không cắt rời map, bãi cát nổi, bảng màu + lời tả Tàn Tích / Biển.
- Gói `adventure-18-ruins-3q`, `adventure-19-coast-3q` + hướng dẫn chung `art_inbox/.batch/MAP_V3_RENDER_ALL.md`.

⚠️ Tự quyết: lối ra giữ cạnh và ô ở chỗ nối giữa các vùng; Rạn San Hô gần như toàn biển, đảo cát nối cầu ván.

👉 Chủ dự án: tạo 12 ảnh nền theo `MAP_V3_RENDER_ALL.md`.

### 2026-11-02 — Adventure: bản đồ v3 — vùng Núi (M4, M5, M6, N4, N5): layout + gói Gemini nền (decision 046)
✅ Đã làm:
- Chủ dự án duyệt mask vùng Rừng. `scripts/art/map_v3/mountain_v3.py` thiết kế mới 5 map Núi (giữ id / số lượng / loại / hành vi); cả 5 sạch `mapProblems` + `mapGraph`; cổng chặn đúng (N5: cổng kim loại chặn hang sâu có trùm phụ + rương vàng).
- Bộ công cụ theo vùng: bảng màu hint (dung nham cam, đá), lời tả PROMPT, công cụ nhập nhận màu dung nham; điểm tới bỏ qua lối ra nằm trong map.
- Gói `art_inbox/.batch/adventure-17-mountain-3q/`: hint, guide, `PROMPT.md`.

⚠️ Tự quyết: lối sang Tàn Tích (M6 → M7, N4 → M7, N5 → M8) giữ ô; M5 vẽ "nhìn từ trên vào trong núi" (hầm, hang) như mọi map khác.

👉 Chủ dự án: xem `guide/*_guide_annotated.png`, tạo `M4_BG.png` … `N5_BG.png` theo `PROMPT.md`.

### 2026-11-02 — Adventure: bản đồ v3 — vùng Rừng vào game (M1, M3, N1, N2, N3) (decision 046)
✅ Đã làm:
- 5 nền Rừng xóa dấu sao, phóng 64 px / ô, chia khối (M3 2 × 1, N2 / N3 3 × 2), manifest. `import_v3.py` (công cụ chung): mask theo tranh (Otsu từng tranh), gò / bậc / thác / cầu, lối ra theo lối mòn vẽ, vật dời về ô hợp lệ gần nhất, cổng hệ ở chỗ hẹp nhất, lớp che theo rương ẩn, cổng dịch chuyển cạnh điểm xuất phát. Ghi `maps.json` (giữ mọi id) + điểm tới hai chiều (M2 → M1 nay tới (62,20)).
- Ngoài mép map vẽ: màu tối trơn. Test vách dùng map dựng trong test; test map vẽ bao cả vùng Rừng.
- Overlay duyệt mask: `art_inbox/.batch/adventure-16-forest-3q/guide/*_mask_overlay.png`; ảnh trong game: `after/`.

🧪 `npm run check` xanh (1581 test); `mapProblems` + `mapGraph` sạch; cổng / câu đố / lớp che giữ đúng ngữ nghĩa.

⚠️ Tự quyết: cổng rộng bằng chỗ hẹp (M1 bụi gai 6 ô); M3 khoét lối mòn tới lối sang Núi (tranh không vẽ); sương mù 5 map giữ nguyên (chưa duyệt xóa); chưa chạy lại mô phỏng cân bằng (chỉ đổi chỗ đứng, không đổi số).

👉 Chủ dự án: duyệt 5 overlay mask; chơi thử vùng Rừng ở sandbox.

### 2026-11-02 — Adventure: bản đồ v3 — vùng Rừng (M1, M3, N1, N2, N3): layout + gói Gemini nền (decision 046)
✅ Đã làm:
- Chủ dự án duyệt mask M2; chọn làm tiếp các map để có layout mẫu, props chỉnh sau bằng màn Admin "Cập nhật bản đồ" (yêu cầu ghi ở `docs/maps/v3/ADMIN_MAP_EDITOR.md`).
- Bộ công cụ chung `scripts/art/map_v3/layout_v3.py`; `forest_v3.py` thiết kế mới 5 map Rừng (giữ id / số lượng / loại / hành vi mọi vật). `check_draft.ts` kiểm nhiều bản nháp cùng lúc: cả 5 sạch `mapProblems`, `mapGraph` sạch.
- Gói `art_inbox/.batch/adventure-16-forest-3q/`: hint không chữ, guide có lưới + id, `PROMPT.md` (đính kèm nền M2 đã duyệt làm mẫu).

⚠️ Tự quyết: lối ra ra khỏi vùng (M3 → M4, N3 → N7) giữ ô cũ; M2 → M1 sẽ tới (62,20) khi nhập M1. Bản nháp chưa nhập vào `maps.json` (chờ ảnh nền).

👉 Chủ dự án: xem `guide/*_guide_annotated.png`, tạo `M1_BG.png` … `N3_BG.png` theo `PROMPT.md`.

### 2026-11-02 — Adventure: bản đồ v3 — Lượt 2 pilot M2: nền liền một tấm, camera ×1.5, layout v3 (decision 046)
✅ Đã làm:
- Chủ dự án mang về BG + P1–P4 (`art_inbox/.batch/adventure-15-m2-3q/`). BG xóa dấu sao, phóng 64 px / ô (4096 × 2304), cắt 2 × 2 khối từ một ảnh, vào manifest (nạp khi vào khu, không nạp lúc khởi động).
- `maps.json` → `scene` (tùy chọn): M2 vẽ nền một tấm; map khác giữ ô ghép. Camera `EXPLORE_ZOOM` 2 → 1.5 → **1** toàn game.
- Mask M2 đề xuất từ màu tranh + chỉnh tay, đặt lại mọi đối tượng (giữ id), hai cổng rộng 2 ô, ba lối ra dời ô + sửa `arriveX/Y` ở M1 / M3 / N5.
- Chụp 18 map ×1.5 (`after/`), overlay mask (`guide/M2_mask_overlay.png`).
- **Sửa theo chủ dự án (cùng ngày):** camera về **×1** (zoom vừa khung, ≈ 40 × 22 ô) vì ×1.5 làm nền vẽ mờ; lớp che **ẩn hẳn** khi đội đứng dưới (trước mờ còn 25 %). Ảnh ×1: `after_x1/` (M2, M3, M6).

📁 File: `content/schemas/adventure/maps.ts`, `content/adventure/maps.json`, `scene/{mapScene (mới),mapView,mapDepth,mapCamera,AdventureScene}.ts`, `app/start.ts`, `farm/scene/view/textureKeys.ts`, manifest + `public/assets/environment/adventure_v3/`, `scripts/art/map_v3/{bg_prepare,propose_mask,overlay,m2_apply}.py`, test `adventureMapScene.test.ts`, decision 046.

🧪 `npm run check` xanh (1581 test). `mapProblems` mọi map + `mapGraph` sạch. Save cũ: test id M2 + chuyến dở trên ô cũ về spawn; app mở được với bản sao save sandbox (có `gate_f2_vines` đã mở).

⚠️ Tự quyết: PNG (9,8 MB < 12 MB); cổng 2 ô; sương mù M2 giữ nguyên (chưa duyệt xóa); thung dây leo trong tranh có lối mòn chạy ra mép trên, mask chặn hàng mép.

👉 Chủ dự án: duyệt `guide/M2_mask_overlay.png`; chơi thử M2 ở sandbox; tạo lại P1 (pixel art).

### 2026-11-02 — Adventure: bản đồ 3/4 nền liên tục — Lượt 1 pilot M2 (audit, kế hoạch, gói Gemini)
✅ Đã làm:
- Audit M2 Rừng Sâu theo `docs/maps/SOBI_ADVENTURE_NEW_MAP_DIRECTION.md` v1.1: id / tọa độ / lối ra hai chiều / save liên quan; điểm khác Context.md. Chụp before (M1, M2, M3, N5: toàn khu, góc nhìn ×2, xem trước ×1.5) bằng sandbox.
- Kế hoạch `docs/maps/v3/M2_PLAN.md`: kiến trúc (trường `scene` tùy chọn, map cũ giữ renderer cũ), 64 px/ô, 4096 × 2304 chia 2 × 2, Style Guide số, authoring, tha hóa động, props M2, rủi ro, kiểm thử save, hiệu năng. Camera: hằng `EXPLORE_ZOOM` ở `scene/mapCamera.ts:9` (chưa đổi).
- Gói `art_inbox/.batch/adventure-15-m2-3q/` (`PROMPT.md`: BG + P1–P4, hint, guide có lưới + id).
- Chủ dự án chốt: **làm lại layout mọi map**, M2 thử trước rồi nhân rộng theo vùng. Layout v3 của M2 thiết kế mới (`docs/maps/v3/M2_layout_draft.txt`, `scripts/art/map_v3/m2_layout.py`), `mapProblems` + `mapGraph` sạch (`scripts/art/map_v3/check_draft.ts`); ba lối ra dời ô, `arriveX/Y` phía M1 / M3 / N5 sửa ở Lượt 2. Hint / guide / prompt BG vẽ theo layout mới.

📁 File: `scripts/capture/adventureMaps.ts` (`--view`, `--zoom`, `--only`; chỉ công cụ), `scripts/art/map_v3/{m2_layout.py,m2_hints.py,check_draft.ts}` (mới), `docs/maps/v3/{M2_PLAN.md,M2_layout_draft.*}`.

⚠️ Tự quyết: xem M2_PLAN §16. Chưa tích hợp nền, chưa đổi camera (Lượt 2).

👉 Chủ dự án: duyệt M2_PLAN §17 (mặt bằng mới, xóa sương mù map làm lại), tạo ảnh BG (rồi P1–P4) theo `PROMPT.md`.

### 2026-11-01 — Adventure: art bản đồ v2 đợt 2 — CE, huy hiệu loại quái, mặt vách 3/4, lối ra, đạo cụ, ô nền kit (decision 045)
✅ Đã làm:
- **CE vẽ lại** cắt, duyệt; **I1** (file `I.png`) cắt, duyệt: 6 huy hiệu loại quái hiện ở nhãn nhóm trên map và bảng tên quái trong trận.
- **Mặt vách 3/4** cho mặt trước mọi cao nguyên (Rừng, Núi, Biển): dải vách lặp, bậc đá, thác nước, đầu vách bo tròn.
- **Lối ra theo kiểu** (vòm, hang, đường hầm, bậc, đá bước) và **vật chắn khi khóa** (bụi gai, tảng đá, cổng đá đóng, vách san hô). **Tường giả** thành tảng đá / tường nứt kit, mở ra thì vỡ. **Suối** riêng từng vùng.
- **Ô nền kit** cho Rừng / Núi / Tàn Tích (mỗi ảnh phủ 2 × 2 ô cho đỡ lặp); **đạo cụ kit theo cụm** dọc mép đường đi; khung viền bằng đạo cụ kit.

📁 File thay đổi chính: `scene/{mapCliffs,mapGround}.ts` (mới), `scene/{mapKit,mapView,foeMarks,decals,mapDepthKit}.ts`, `ui/{battleVm,battleField,vmKit}.ts`, `_adventure.scss`, manifest, `scripts/assets/mapKitSizes.json`, `scripts/art/map_layouts_v2/{cut_kit,seam_tiles}.py`, `scripts/process-art.ts`, test, decision 045, ASSET_TODO.

🧪 Đã kiểm tra:
- `npm run check` xanh (1576 test) trước mỗi commit. `art:process` + `assets:check` OK.
- Sandbox (trạng thái giả): Thác Rêu (vách + bậc + thác), Chân Núi (vách bậc thang), Bãi Vỏ Sò (vách sa thạch, lối ra đá bước, cọ / đá dọc bãi), Rừng Sâu (tường giả tảng đá, lối ra khóa bụi gai, huy hiệu kẻ canh), Bìa Rừng (cỏ / nước kit, cây dọc bìa), Đỉnh Dung Nham (dung nham kit), Hành Lang Rune (sàn đá, cột đổ).

⚠️ Vấn đề / tự quyết:
- `I.png` được coi là I1 (đúng 6 huy hiệu theo thứ tự prompt), chép sang `I1.png`, không xóa file gốc.
- Bố cục không đặt đạo cụ, nên đạo cụ kit chỉ đứng trên ô chặn sát đường (không ảnh hưởng đường đi). Ô đường kit không dùng (vẽ một làn, lặp ra sọc).
- Đầu vách và bờ của CE có nước xung quanh nên không dùng; dải vách Biển kết thúc trơn.

👉 Chủ dự án cần kiểm tra: đi một vòng Rừng / Núi / Biển xem mặt vách, lối ra, đạo cụ dọc đường; xem nhãn quái có huy hiệu.

### 2026-11-01 — Adventure: art bản đồ v2 vào game — quái biển, rương giả, dấu tha hóa, bộ ghép vẽ lại (decision 045)
✅ Đã làm:
- **Batch `adventure-15-coast-foes`** (13 asset) cắt, soát, duyệt, vào game: 7 quái biển dùng ảnh riêng; quái **Rương Giả** (`enemy_mimic_<vùng>`, chỉ số như quái vùng nó thay) cho 6 nhóm rương giả; **nền vùng Biển**.
- **Dấu tha hóa trên quái** ở map và trong trận: gân tím từ cấp 3, gai pha lê từ cấp 4. **Zzz** trên nhóm ngủ. **Hiệu ứng tìm thấy khu ẩn** đi qua FeedbackDirector (giảm chuyển động: chỉ hiện rồi mờ).
- **Batch `adventure-14b-map-v2-redo`**: duyệt 230 asset kiểu mịn đè bản pixel tạm (CE không duyệt). 81 asset vào game: ô nền + khung + đồ rắc của **Biển** (thôi mượn của Rừng), **lớp che** 4 vùng, **rương gỗ / bạc / vàng / ẩn** + rương giả, **cơ quan câu đố** tắt / sáng (thay `adv_shrine`), **đồ tha hóa** theo % của khu, **vật mốc** kit. Xác tàu N9, cửa đá N5 và bích họa M8 giờ đặt được (dời 1–3 ô, không chắn đường).
- Công cụ: `kit_manifest.py` (hàng manifest + cỡ ảnh kit), `seam_tiles.py` (ô nền liền mép), hộp cắt tay cho batch vẽ lại trong `cut_kit.py`; Battle Lab (Admin) có ô chọn tha hóa của quái.

📁 File thay đổi chính: `content/adventure/{enemies,maps,zones,props}.json`, `content/i18n/en.json`, `public/assets/manifest/assets.json`, `scene/{mapKit,foeMarks,mapVfx}.ts` (mới), `scene/{mapView,mapCovers,mapCorruption,mapDepth,mapDepthKit,decals,AdventureScene}.ts`, `scene/battle/battleUnits.ts`, `ui/{battleField,battleStageVm}.ts`, `feedback.ts`, `core/events.ts`, `areas/farm/scene/feedback/FeedbackDirector.ts`, `app/start.ts`, `scripts/art/map_layouts_v2/{cut_kit,import_maps,kit_manifest,seam_tiles}.py`, `scripts/assets/{sizes.ts,mapKitSizes.json}`, `scripts/process-art.ts`, `tools/admin/battleLab.ts`, test, decision 045, ASSET_TODO, README.

🧪 Đã kiểm tra:
- `npm run check` xanh (1571 test) trước mỗi commit; 6 commit. `art:process` + `assets:check` OK. Chạy lại `import_maps.py` không đè rương giả.
- Trên sandbox (trạng thái giả qua javascript_tool, save sandbox không vào được Biển): Bãi Vỏ Sò (cát, đụn, vách đá, hải đăng), Rạn San Hô (vỏ trai tắt / thắp, nhóm Cua ngủ có Zzz, rương giả trên đất tha hóa, hang che), Vịnh Đắm Tàu (Bạch Tuộc tha hóa 4 có gân + gai, xác tàu, rương vàng), Bìa Rừng (tán cây, sồi cổ thụ, ếch ngủ), Mỏ Quặng (tháp nâng mỏ, đồ tha hóa), Cổng Tàn Tích (tượng vỡ, lò tha hóa, pha lê), Thung Nấm (lò lửa tắt / thắp), hiệu ứng khu ẩn. Trận trong Battle Lab: Bạch Tuộc tha hóa 5, Hiệp Sĩ Vỏ Ốc ×3, Lươn San Hô ×3 tha hóa 4.

⚠️ Vấn đề / tự quyết:
- Rương giả = 4 quái theo vùng (thay vì 1 quái `enemy_mimic`) để giữ "chỉ số theo vùng" mà không cần cơ chế co giãn mới; tên chung "Rương Giả".
- Dấu tha hóa và Zzz là hình theo trạng thái nên vẽ trong scene (như tint cũ); chỉ hiệu ứng một lần (khu ẩn) đi qua FeedbackDirector.
- **CE hỏng** (khối isometric chéo + chữ) → cần vẽ lại. `I.png` trong folder 14b trông là I1, chưa xử lý vì được dặn bỏ qua.
- Ô Biển: đường = cát tông đậm; `sand_b`, `sand_wet` không dùng làm nền (lộ mảng). Vách `F` của Biển tạm bằng đá ướt.
- Các phần đã duyệt nhưng chưa nối: mặt vách 3/4 (FE / ME / RE), ô nền kit 3 vùng kia, đạo cụ / lối ra / tường nứt / suối của kit.

👉 Chủ dự án cần kiểm tra: vào Biển (sau trùm Núi) xem N7–N9; xem lớp che, rương, cơ quan câu đố ở Thung Nấm; đánh một nhóm rương giả; vẽ lại sheet CE.

### 2026-10-31 — Adventure: bản đồ v2 — tha hóa map + thanh tẩy, câu đố, sương mù, vùng Biển (decision 045, các bước còn lại)
✅ Đã làm:
- **Tha hóa map (bước 5):** mỗi khu có % tha hóa (Rừng 10–35 → Tàn Tích 60–85), hiện bằng lớp màn tím và bụi tím bay lên. **Thanh tẩy:** hạ trùm vùng lần đầu thì vùng giảm 20 % và quái thường giảm 1 cấp tha hóa.
- **Câu đố nguyên tố:** 9 cơ quan ở 6 map nhánh, thắp bằng bạn đúng hệ; thắp đủ bộ thì cổng tự mở.
- **Sương mù khám phá:** bản đồ nhỏ (phím M) chỉ hiện phần đã đi qua, lưu vĩnh viễn theo khu.
- **Save v7:** `litPuzzles`, `explored`, migration v6 → v7. Test migration giờ chạy hết chuỗi qua helper `migrateOn`.
- **Lối về:** Cổng Tàn Tích ↔ Đèo Gió, Hành Lang Rune ↔ Đường Hầm Cổ.
- **Vùng Biển (4b):** `zone_coast` "Bờ Biển Muối" (mở sau trùm Núi, vào từ Đầm Sương), 3 khu N7–N9, 7 quái biển mới gồm tinh anh Hiệp Sĩ Vỏ Ốc và trùm Bạch Tuộc Vực Thẳm. Cả 18 khu của bố cục v2 đã vào game.

📁 File thay đổi chính: `logic/{fog,foes,maps,state,migrations,events}.ts`, `logic/actions/{explore,secrets,battle,sweep}.ts`, `scene/{mapCorruption,mapView,AdventureScene,decals,sceneState}.ts`, `ui/{exploreVm,exploreView,sceneVm}.ts`, `content/adventure/{maps,zones,enemies,props,balance,engagement}.json`, `content/schemas/adventure/{maps,balance}.ts`, `scripts/art/map_layouts_v2/{import_maps,ruins,coast}.py`, i18n, test, decision 045.

🧪 Đã kiểm tra:
- `npm run check` xanh (1566 test) sau mỗi phần; 5 commit.
- Cân bằng vùng Biển: đội cấp 18 (đồ rare) thắng 65 %, cấp 22 (đồ epic) thắng 100 %. Ban đầu quá dễ (cấp 18 thắng 100 %), đã tăng chỉ số quái biển ×1,2. Bài guard cân bằng 3 vùng cũ vẫn đạt.
- Trên sandbox: Trại hiện thẻ "Bờ Biển Muối" (hàng thẻ cuộn ngang); Bãi Vỏ Sò vẽ đúng bố cục.

⚠️ Vấn đề / tự quyết:
- Quái biển, ảnh nền vùng Biển, cơ quan câu đố, viền khung của Biển đang dùng ảnh tạm. Bảng loot Biển tạm bằng bảng Tàn Tích.
- Vật mốc của N9 (xác tàu) bị bỏ vì chắn đường.
- Vùng Biển nhẹ hơn Tàn Tích một chút (tự chọn: Biển là vùng nhẹ hơn trong hai vùng sau Núi).

👉 Chủ dự án cần kiểm tra: chơi thử một chuyến đầy đủ (Rừng → map nhánh), thắp một bộ cơ quan ở Thung Nấm (cần hệ Lửa), mở bản đồ nhỏ (M) để xem sương mù; sau khi hạ trùm Núi, vào Biển từ Đầm Sương.

### 2026-10-31 — Adventure: bản đồ v2 — bố cục lại M1–M9, thêm 6 map nhánh N1–N6 (decision 045, bước code 4a)
✅ Đã làm:
- **Bộ nhập bố cục** (`scripts/art/map_layouts_v2/export.py` + `import_maps.py`): đọc 18 bố cục v2, ghi 15 khu vào `maps.json`, map nhánh vào `zones.json`, vật mốc vào `props.json`, chữ tiếng Anh.
- **9 khu chính bố cục lại**: 64 × 36 (khu trùm 48 × 27), mỗi khu 9–12 nhóm, nhiều tuyến đường, cao nguyên có bậc đá, lớp che phủ rương ẩn.
- **6 khu nhánh mới**: Thung Nấm, Thác Rêu, Đầm Sương (Rừng); Đèo Gió, Đường Hầm Cổ (Núi); Hầm Mộ Rune (Tàn Tích). Mỗi khu 16–19 nhóm, có trùm phụ, biến dị, quái kỳ dị (mưa / đêm) và rương giả. Lối tắt N2 → M3, N4 → M6, N5 → M5 mở từ phía kia.
- **Giữ tiến độ save**: id cũ được giữ (kẻ canh và trùm đã hạ, rương và cổng đã mở, lore đã đọc). Đền Guardian M3 / M6 / M9 vẫn còn.
- **Rương theo loại**: gỗ (bảng nhẹ mới), bạc / ẩn (bảng kho báu cũ), vàng (bảng mới, 3 lượt). Rương giả hiện như rương đóng.
- **Địa hình mới** `^ s c F w`. Thưởng quái thường ×0,45 vì số nhóm thường tăng khoảng 2,6 lần.

📁 File thay đổi chính: `scripts/art/map_layouts_v2/{export,import_maps}.py` (mới), `docs/maps/v2/layouts.json` (mới), `content/adventure/{maps,zones,props,balance}.json`, `content/i18n/en.json`, `content/schemas/adventure/maps.ts`, `logic/maps.ts`, `scene/{mapView,AdventureScene,sceneState}.ts`, `ui/sceneVm.ts`, `tools/admin/adventureMaps.ts`, 4 file test, decision 045, README.

🧪 Đã kiểm tra:
- `npm run check` xanh (1557 test). Mọi khu qua kiểm tra map, graph lối đi và nội dung.
- Bài guard cân bằng: Rừng cấp 8 thắng 95 %, Núi cấp 16 thắng 100 %, Tàn Tích cấp 22 thắng 72,5 % (ngưỡng 70 %, ban đầu 22,5 %, đạt sau khi chỉ cho quái thường lên tha hóa 3 ở khu từ 90 %).
- Xem trên sandbox: Bìa Rừng và Đường Hầm Cổ vẽ đúng bố cục.

⚠️ Vấn đề / tự quyết (chi tiết decision 045):
- Vùng Biển N7–N9 để bước 4b (cần `zone_coast`, quái và trùm biển). Lối N3 → Bãi Vỏ Sò tạm bỏ.
- Câu đố nguyên tố và tinh thể trang trí để bước sau.
- Lối N4 → Cổng Tàn Tích và N5 → Hành Lang Rune bị bỏ vì map đích chưa có lối về: cần sửa bố cục.
- Vật mốc N5, M8 bị bỏ vì chắn đường.
- Tàn Tích cấp 22 chỉ vừa qua ngưỡng 70 %.
- Ảnh tạm cho ô mới, vật mốc và rương giả.

👉 Chủ dự án cần kiểm tra: chơi một chuyến Rừng trên khu mới (đường đi, mật độ quái, độ dài chuyến), thử một map nhánh từ Bìa Rừng (lối phía bắc).

### 2026-10-31 — Adventure: bản đồ v2 — lớp che, khu ẩn, tường giả, save v6 (decision 045, bước code 3)
✅ Đã làm:
- **Lớp che** (`maps.json` → `covers[]`): tán cây, mái đá hoặc mái đổ vẽ trên đầu đội, che khu ẩn bên dưới. Đội bước vào thì lớp che mờ còn 25 %, bước ra thì hiện lại.
- **Tìm thấy khu ẩn**: lần đầu đứng dưới một lớp che sẽ lưu vĩnh viễn (`foundSecrets`), hiện toast "Tìm thấy một khu ẩn!" kèm âm thanh, và tính vào % khám phá. Scene báo lưu vị trí ngay khi bước vào nên khu ẩn được ghi nhận tức thì.
- **Tường giả**: cổng hệ có `look: 'crack'` trông như ô tường của vùng kèm vết nứt. Mở bằng hệ như cổng thường, khi mở có toast riêng.
- Kiểm tra map mới: lớp che không được che điểm xuất phát, cổng dịch chuyển, lối ra hay nhóm quái, và phải có ô đi tới được bên dưới. Admin bản đồ hiện vùng che (▒).
- **Save v6**: thêm `foundSecrets`, migration v5 → v6.
- Nội dung tạm: 9 map hiện có mỗi map một lớp che phủ lên một rương. `gate_f2_rock` và `gate_m3_boulder` thành tường giả.

📁 File thay đổi chính: `scene/mapCovers.ts` (mới), `scene/{mapView,AdventureScene,sceneState}.ts`, `logic/{maps,progress,state,migrations,events}.ts`, `logic/actions/explore.ts`, `ui/sceneVm.ts`, `feedback.ts`, `content/schemas/adventure/maps.ts`, `content/adventure/maps.json`, i18n, `tools/admin/adventureMaps.ts`, `tests/unit/adventureSecrets.test.ts` (mới), 2 test migration cũ, decision 045, README Area, ASSET_TODO.

🧪 Đã kiểm tra:
- `npm run check` xanh (1551 test, 7 test mới).
- Save sandbox thật v5 nâng lên v6 khi tải (`foundSecrets: []`), game chạy bình thường.
- Trên sandbox: tán cây che kín góc ẩn ở Bìa Rừng; đi vào (sau khi mở cổng Lửa) thì tán mờ còn 25 % và scene báo lưu ngay. Tường giả ở Rừng Sâu trông như hàng rào cây có vết nứt.

⚠️ Vấn đề / tự quyết:
- Vị trí lớp che trên 9 map hiện có là tạm (chọn quanh một rương xa điểm xuất phát), sẽ thay bằng vùng che của bố cục v2 khi bố cục lại. Ở Bìa Rừng, góc ẩn nằm sau cổng Lửa có sẵn.
- Lớp che vẽ tạm bằng khối tròn.

👉 Chủ dự án cần kiểm tra: vào Bìa Rừng, mở cổng Lửa rồi đi vào dưới tán cây góc trên phải; ở Rừng Sâu, tìm bức tường nứt (cần đội có hệ Đất).

### 2026-10-31 — Adventure: bản đồ v2 — 6 loại quái, cấp tha hóa 1–5, quái ngủ (decision 045, bước code 2)
✅ Đã làm:
- **6 loại nhóm quái** (`logic/foes.ts`, số ở `balance.json` → `foes`): thường, tinh anh (kẻ canh khu), biến dị (mọc hệ thứ hai), trùm phụ, trùm vùng, kỳ dị. Tên loại theo bố cục v2. Mỗi loại có cỡ hình trên map (2,0 → 4,0 ô), chỉ số, thưởng, rơi đồ riêng. Tinh anh, trùm phụ, trùm, kỳ dị hạ vĩnh viễn; chỉ chạy trốn được nhóm thường và biến dị.
- **Cấp tha hóa 1–5**: mạnh hơn, thưởng nhiều hơn, kháng hệ, kỹ năng tối, đều tính so với cấp gốc của loại (trùm / kẻ canh hiện có không đổi độ khó). Ánh sáng đánh đau hơn theo cấp, cấp 3+ mang thẻ `umbraflux` (Thanh Tẩy).
- **Quái ngủ**: chỉ chạm khi lại gần (đi nhẹ qua được), vào trận cả nhóm Choáng 1 lượt. **Quái kỳ dị** chỉ hiện khi mưa / ban đêm.
- Trên map: hình theo cỡ loại, tint tím + quầng tối theo cấp, chữ Zzz, nhãn có ruy băng loại / "Đang ngủ" và vạch ◆. Trong trận: vạch ◆ cạnh tên; toast và bảng thắng riêng cho biến dị / trùm phụ / kỳ dị. Admin bản đồ có chữ cho 6 loại.
- Nội dung 9 map hiện có: mức tha hóa tăng theo vùng (Núi 1–3, Tàn Tích 2–5), mỗi map một nhóm ngủ. Chưa có nhóm biến dị / trùm phụ / kỳ dị trên map hiện có: chúng nằm ở bố cục v2, vào game khi bố cục lại.
- Không đổi save: dùng lại `slice.beaten`; `report.kind` chỉ mở rộng enum. Migration v3→4 chỉ tính kẻ canh / trùm như cũ.

📁 File thay đổi chính: `src/areas/adventure/logic/foes.ts` (mới), `logic/actions/{explore,battle,sweep,trip}.ts`, `logic/{battleSim,maps,migrations,state,events}.ts`, `logic/config/content.ts`, `scene/{mapView,AdventureScene,sceneState}.ts`, `ui/{sceneVm,battleVm,battleField,viewKit,reportView}.ts`, `feedback.ts`, `content/schemas/adventure/{maps,balance}.ts`, `content/adventure/{balance,maps}.json`, `content/i18n/en.json`, `src/i18n/{vi,en/partC}.ts`, `tests/unit/adventureFoes.test.ts` (mới), decision 045, README Area.

🧪 Đã kiểm tra:
- `npm run check` xanh (1544 test, 12 test mới cho loại quái / tha hóa / quái ngủ).
- `npm run sim:adventure` cả 3 vùng, so với trước: Rừng dễ hơn chút, Núi và Tàn Tích gần như cũ.
- Bài guard cân bằng `phase11` ban đầu đỏ (Núi cấp 6 thắng đúng 20 %), xanh sau khi nâng quái thường ở Mỏ lên tha hóa 2.
- Xem trên sandbox (trạng thái giả): 5 nhóm thử 5 kiểu (thường, biến dị 3, trùm phụ 4, kỳ dị 5, thường ngủ) hiện đúng cỡ, tint, nhãn, vạch ◆.

⚠️ Vấn đề / tự quyết (chi tiết ở decision 045):
- Tinh anh = kẻ canh, chưa gắn biến thể bắt buộc.
- Biến dị xuất hiện lại như quái thường.
- Quầng tối tha hóa trên nền cỏ sáng còn nhạt (tạm, chờ art lớp phủ).
- 6 icon `ui_icon_foe_*` đã có trong `art_inbox/` nhưng chưa vào manifest.

👉 Chủ dự án cần kiểm tra: vào một chuyến Tàn Tích / Núi, xem nhãn và vạch tha hóa, thử đi nhẹ qua nhóm ngủ.

### 2026-10-31 — Adventure: bản đồ v2 — camera bám + zoom ×2 (decision 045, bước code 1)
✅ Đã làm:
- Trong chuyến đi, camera **zoom ×2** so với khung vừa màn hình: thấy khoảng 20 × 11–14 ô, tùy tỉ lệ màn. Camera **trôi mượt theo nhân vật** (bắt kịp khoảng 63 % khoảng cách sau 110 ms), nhảy thẳng tới chỗ mới khi sang khu khác hoặc khi bật giảm chuyển động. Camera dừng ở mép map.
- Lề cho HUD trên / dưới chia theo zoom, nên trên màn hình vẫn giữ đúng như cũ. Đổi kích thước cửa sổ thì zoom và giới hạn camera tính lại.
- Tách phần camera ra `src/areas/adventure/scene/mapCamera.ts`. Ảnh chụp toàn map (`scripts/capture/adventureMaps.ts`) tự đặt camera riêng nên không ảnh hưởng.

📁 File thay đổi chính: `src/areas/adventure/scene/{AdventureScene,mapCamera}.ts`, `docs/PROGRESS.md`.

🧪 Đã kiểm tra: `npm run check` xanh (1532 test). Thử trên sandbox `sandbox-anim`, cho scene một trạng thái đi map giả vì save mẫu toàn heo bệnh, không vào chuyến đi thật được:
- zoom 1.28 (vừa khung 0.64 × 2), khung nhìn 20 × 13.8 ô;
- khi đi, camera trễ khoảng 16 px rồi bắt kịp lúc dừng;
- camera dừng đúng ở mép trái, mép phải và góc dưới phải.

⚠️ Vấn đề: chữ thông tin quái và tia lấp lánh rương to gấp đôi trên màn hình vì đang vẽ theo zoom cũ. Map hiện tại (50 × 28 ô) chưa đổi kích thước, việc đó làm ở bước bố cục lại.

👉 Chủ dự án cần kiểm tra: vào một chuyến đi, xem tầm nhìn và độ trôi của camera có dễ chịu không.

### 2026-10-31 — Adventure: bản đồ v2 — cắt và duyệt tạm 38 sheet bộ ghép, duyệt M7 / N7 vẽ lại
✅ Đã làm:
- **M7, N7 vẽ lại: đạt.** M7 đúng bố cục, tha hóa rõ (pha lê tím, rễ đen, cỏ xỉn). N7 lệch bố cục (biển lấn cao, vịnh có đảo cát) nhưng phong cách tốt, dùng làm ảnh chuẩn như N9.
- **Phong cách bộ ghép lệch:** 36/38 sheet ra pixel art khối (chỉ FT, FO vẽ mịn như M1-hint), do câu style có "like polished high-resolution pixel art". Chủ dự án chốt **dùng tạm, vẽ lại sau**. Đã sửa câu style + câu cấm (`batch.py`: "smoothly painted … NOT pixel art"), sinh lại `PROMPT.md` (38 sheet, không còn sheet M7 / N7).
- **Bộ cắt mới `scripts/art/map_layouts_v2/cut_kit.py`:** `art.py cut` chia lưới đều sai ở 14 sheet (ô to nhỏ khác nhau, kẻ trắng, nền mỗi ô một sắc xám). Bộ mới gom mảnh theo hàng rồi theo cột (khe rộng nhất), bỏ kẻ trắng và mép ô, xóa nền ngoài + lỗ nền kín (giữa hàng rào, dưới cổng), giữ ô nền liền khối vuông, gỡ dấu ✦ (luôn ở tâm w−120, h−120: inpaint trên nền, chép vân bên cạnh trong ô nền). 4 sheet khai báo hộp tay (RT, RE, RL, CE). Ảnh soát `art_inbox/.qa/map-v2/`.
- **256 asset duyệt vào `art_inbox/`** (`adv_map_*` 250, `ui_icon_foe_*` 6). Chưa vào manifest / `public/assets`: cần chốt kích thước theo ô (80 px / ô) cùng code ghép map.

📁 File thay đổi chính: `scripts/art/map_layouts_v2/{cut_kit,batch}.py`, `docs/maps/v2/README.md`, `docs/ASSET_TODO.md`, `docs/PROGRESS.md`; `art_inbox/` (256 PNG, batch, `.qa/map-v2/`).

🧪 Đã kiểm tra: cắt cả 38 sheet, soát từng ảnh ghép; `art.py prep` qua (38 sheet, 79 đính kèm, 256 asset). Không đổi code game.

⚠️ Vấn đề: vài sprite còn vết mờ chỗ gỡ ✦ (woodpile, waterfall, rail_curve, bench, vines_top, kelp_curtain); RL cây đền bị cắt mép trên (Gemini vẽ chạm mép); CX seacave / ladder vẽ kèm nền riêng; khói / sương nhạt (steam_vent, veil_gone) bị xóa bớt cùng nền. Sheet RE, CE thừa 1 hình (tường vỡ thứ 2, dải sóng trơn): bỏ.

### 2026-10-30 — Adventure: bản đồ v2 — duyệt 18 tranh map, cắt ảnh chuẩn, sinh batch bộ ghép
✅ Đã làm:
- **Duyệt 12 tranh mới** (so với ảnh before): đạt cả bố cục và phong cách: M5, M6, N4, M8, M9. Lệch bố cục nhưng phong cách tốt, dùng để tách asset: M4 (thêm sông dung nham, cửa hầm), N5 (thêm hồ dung nham), N6 (thêm hồ giữa, phòng mộ), N9 (vịnh mở ra biển, tàu đắm thay chòi), N8 (nét mềm hơn, nước loang nhưng dùng được). **Cần vẽ lại:** M7 (cỏ xanh chói phẳng, ít chi tiết, trông như ngày nắng dù tha hóa 60 %), N7 (đường cát bậc thang vuông, cát phẳng, mép rừng có ô đen). Nhiều tranh còn khung nét đứt và dấu ✦ ở góc: không ảnh hưởng vì chỉ dùng để cắt.
- **Ảnh chuẩn:** `scripts/art/map_layouts_v2/refs.py` cắt 189 mẩu từ 16 tranh đạt (bỏ M7, N7), gom thành 31 ảnh hint theo vùng × nhóm (ô nền, vách / bậc / bờ, lớp che, đạo cụ, vật mốc, lối ra) + dùng chung (rương, suối, câu đố, tha hóa chung và theo vùng) ở `art_inbox/.hints/adventure-14-map-v2/ref/` (mẩu lẻ ở `ref/<vùng>/`). Tránh mẩu có quái.
- **`batch.py --kit`:** mỗi sheet bộ ghép dùng ảnh chuẩn của vùng mình (Núi / Tàn Tích / Biển không còn mượn hint Rừng); ảnh 1 vẫn là bản cận cảnh `M1-hint.png`. Câu "accepted" riêng cho bộ ghép: ảnh chuẩn mờ (tranh nhỏ) nên dặn vẽ lại sắc nét, bỏ quái / rương / chữ trong hint. Batch chỉ còn sheet bộ ghép theo thứ tự tạo; `--redo M7,N7` thêm sheet vẽ lại map ở cuối, kèm tranh đã duyệt cùng vùng (M8, N9) làm ảnh 3.
- `art.py`: sheet được ghi đè câu prompt của batch (`prompt` trong sheet), để sheet vẽ lại map giữ câu phong cách "cả map" trong batch bộ ghép.
📁 File chính: `scripts/art/map_layouts_v2/{refs,batch}.py`, `.claude/skills/image-to-prompt/scripts/art.py`, `.claude/skills/image-to-prompt/references/batch-manifest.md`, `docs/maps/v2/README.md`, `docs/ASSET_TODO.md`.
🧪 Đã kiểm tra: `refs.py` chạy (31 hint); xem lại từng ảnh hint, sửa mẩu cắt nhầm quái (lửa ở M9, nhím ở M1) và mẩu dính khung nét đứt; `art.py prep` qua (40 sheet, 85 file đính kèm, 258 asset). Không đổi code game nên chưa chạy `npm run check`.
👉 Bạn cần: tạo sheet theo thứ tự trong `PROMPT.md` (FT → FX, H1, H2, S1, U1, U2, MT → MX, RT → RX, U4, CT → CX, U3, Z1, Z2, I1), vẽ lại M7, N7.
➡️ Bước tiếp: cắt các sheet bộ ghép (`art.py cut`), QA; code camera bám + zoom ×2 + nhập bố cục `docs/maps/v2/`.

### 2026-10-30 — Adventure: bản đồ v2 — chốt hướng (decision 045) + batch art `adventure-14-map-v2`
✅ Đã làm:
- Chủ dự án chốt Q2, Q3, Q6–Q9 của audit và A1–A5 của `docs/archive/plans/WORLD_MAP_V2_PROPOSAL.md`. Ghi thành decision 045: camera bám, zoom ×2, map 40 × 24 → 80 × 48, sương mù khám phá, khu ẩn 3 kiểu, 2–4 lối ra mỗi map, 10–20 nhóm quái đứng canh / ngủ, 6 loại quái, 5 cấp tha hóa (mạnh hơn), tha hóa theo vùng + thanh tẩy, 5 loại rương, quái đặc biệt có điều kiện, câu đố nhiều bước, suối trước trùm phụ. Bỏ tranh một tấm (hướng 3 / Q5): mọi map dựng bằng bộ ghép, cả M1–M3 bố cục lại.
- Batch `adventure-14-map-v2` (art_inbox, 43 sheet, 261 asset): 5 cảnh mẫu V1–V5 có bản khối màu 20 × 11 ô làm hint; bộ ghép 4 vùng (ô nền, vách, lớp che, đạo cụ, vật mốc, lối ra / tường giả); rương 5 loại; tha hóa; suối; câu đố 8 hệ; huy hiệu 6 loại quái. (Phần cảnh mẫu đã bỏ, xem dưới.)
- Lần thử V1 đầu tiên xấu (Gemini vẽ y nguyên khối màu / hình tròn của hint, nét hoạt hình dày). Đã đổi: hint V1–V5 thành **ảnh cắt ghép thô** từ `M1-hint.png` + sprite game (`_src/make_collage.py`), vị trí vật ghi theo %; câu phong cách / câu cấm riêng cho batch mô tả đúng `M1-hint.png` (chi tiết nhỏ, nét mảnh, kiểu pixel art độ phân giải cao). `art.py` cho batch ghi đè các câu prompt của profile (`prompt` trong batch.json). Ảnh hỏng chuyển vào `_rejected/`.
- `art.py`: sheet `single` + `bg` dùng câu mở đầu "full-bleed" thay cho "một vật, có khoảng trống xung quanh" (hai câu cũ mâu thuẫn).
- **Đổi quy trình art (chủ dự án chốt):** bỏ 5 cảnh mẫu. Thiết kế bố cục mới 6 map Rừng bằng lưới ô (`scripts/art/map_layouts_v2/`, `docs/maps/v2/`): M1 64×36, M2 64×36, M3 48×27, N1 64×36, N2 72×40, N3 80×45; 2–3 lối ra mỗi map, 2 đường tới lối tiến, khu ẩn dưới lớp che, cổng hệ, rương 5 loại, 9–18 nhóm quái, trùm phụ + suối ở map nhánh. Dựng ảnh before kiểu `adventure-11-map/before`; batch `adventure-14-map-v2` giờ là 6 sheet vẽ lại map (ảnh 1 = `M1-hint.png`). Bộ ghép (`batch.py --kit`) làm sau khi duyệt tranh.
📁 File chính: `docs/decisions/045-adventure-map-v2.md`, `docs/archive/plans/WORLD_MAP_V2_PROPOSAL.md`, `docs/maps/v2/`, `scripts/art/map_layouts_v2/`, `docs/ASSET_TODO.md`, `.claude/skills/image-to-prompt/scripts/art.py`.
🧪 Đã kiểm tra: `art.py prep` qua (43 sheet, 89 file đính kèm). Chưa sửa code game.
⚠️ Tự quyết: mép chuyển tiếp giữa các loại ô vẽ bằng code (Gemini không vẽ khớp bộ autotile); ô vẽ cho 80 px (ô thế giới vẫn 40 px). Vùng Biển tạm tên "Bờ Biển".
- **Đủ 18 map:** thêm bố cục Núi (M4–M6, N4 Đèo Gió, N5 Đường Hầm Cổ), Tàn Tích (M7–M9, N6 Hầm Mộ Rune), Biển (N7 Bãi Vỏ Sò, N8 Rạn San Hô, N9 Vịnh Đắm Tàu, trùm vùng). Cả 18 qua kiểm tra đường đi; prompt theo từng vùng (khối đá / tường đổ / rừng dừa, dung nham / hồ tối / biển) và mức tha hóa.
- **Duyệt 6 tranh Rừng chủ dự án vẽ:** M1, M2, N1, N2 khớp bố cục và đúng phong cách. M3, N3 lệch bố cục (thêm vách, suối, hồ) nhưng phong cách và dấu tha hóa tốt; vì tranh chỉ dùng để tách asset nên vẫn dùng được. Tranh 1376 × 768 nên asset sẽ được vẽ lại ở độ phân giải cao theo các tranh này (bước bộ ghép).
👉 Bạn cần: vẽ 12 map còn lại (M4–M9, N4–N9) theo `art_inbox/.batch/adventure-14-map-v2/PROMPT.md`.
➡️ Bước tiếp: cắt ảnh chuẩn từ tranh map, sinh sheet bộ ghép (`batch.py --kit`); code: camera bám + zoom ×2 + kích thước map, nhập bố cục `docs/maps/v2/`.

### 2026-10-30 — Adventure: đợt animation trận — art 2 batch + kịch bản animation (decision 044)
✅ Đã làm:
- **Ảnh:** batch `adventure-12-animation` 29/29 sheet → 183/184 asset duyệt (`fx_*` 22 dải 4 khung, `fxs_*` 24, `fxp_*` 48, `st_*` 24). Batch `adventure-13-combat-poses` 44/56 sheet → 258 key pose `cb_*` (21 combat animal + 22 quái); `pig_crystal` có ảnh gốc (+ ngủ / thức).
- **Công cụ cắt** `cut_blobs.py` (skill image-to-prompt): cắt theo khối, bỏ đường kẻ ô / vạch đất / chữ nhãn / watermark, 6 pose cùng tỉ lệ khung 512.
- **Engine (decision 044):** kịch bản theo mốc thời gian trong `battle_fx.json` — đủ 20 khả năng Phụ lục C (hit_stop, stagger, ult_cutin, bg_tint, prop_actor, sprite_particles, strip_frames, status_overlay, actor_moves, beam, tether, cone, ground_decal, shadow_marker, afterimage_trail, camera_punch, boss_phase, color_split, enemy_look, sound_layers).
- **Nội dung:** 112 skill, 20 hành động chung, 25 trạng thái, 6 phản ứng nguyên tố, 168 burst hạt sprite, bộ hạt / va chạm theo hệ.
- **Admin "Xưởng animation trận":** 1–3 đơn vị mỗi phe, trạng thái skill gắn (hiện biểu tượng), phản ứng nguyên tố, trùm đổi pha, thắng trận, giảm chuyển động.
- Ảnh chỉ trận dùng không còn tải trước ở Farm.
📁 File chính: `content/adventure/battle_fx.json`, `content/schemas/adventure/{battleFx,battleScript,battlePoses}.ts`, `src/areas/adventure/ui/{battleScript,battleMoves,battleMotion,battlePose,battlePlan}.ts`, `src/areas/adventure/scene/battle/{fxActs,fxProps,fxLines,statusBadges,BattleScene,battleUnits,fxBursts,fxTextures}.ts`, `tools/admin/battleLab.ts`, `public/assets/` (+ manifest), `docs/decisions/044-battle-animation-scripts.md`, `docs/animation/COMBAT_ART_GUIDE.md` §5.
🧪 Đã kiểm tra:
- `npm run check` xanh (115 file, 1.531 test). Test mới `battleScript.test.ts` (stagger, kịch bản, x2, chuyển động, giảm chuyển động, trạng thái) và `battleFxContent.test.ts` (mọi skill có kịch bản, mọi asset tham chiếu có trong manifest, thời lượng ≤ giới hạn, đủ trạng thái / phản ứng).
- Xưởng animation: chạy liên tiếp 112 skill với 3 vs 3, 0 lỗi console; xem trực tiếp đánh thường, Gọi Sấm, Hơi Thở Dung Nham (luồng phun lật đúng phe), tuyệt kỹ Cá Voi (cut-in), Lưới Dệt Đêm, Gai Độc (biểu tượng độc).
- Sandbox `sandbox-anim`: một trận thật Tàn Tích, Tự động + x2 trong 15 s: 0 long task, 0 lỗi.
- **Chưa làm:** một trận mỗi vùng, trận trùm, tuyệt kỹ từng dòng trong game thật (mới xem trong Xưởng); chưa chạy Electron.
⚠️ Tự quyết:
- Decision mới số 044 (043 đã dùng cho bản đồ).
- Skill có kịch bản bỏ vòng phép mặc định (kịch bản tự mở đầu).
- Biểu tượng Đóng băng dùng `ui_icon_status_freeze` cũ (batch không có `st_freeze`).
- `fx_shield_dome` khung 4 dựng bằng code.
- Quái mới N01–N12 chưa render → bỏ qua giai đoạn 5 (làm cùng đợt mở rộng map).
- **Âm thanh (chủ dự án chọn `audio_v2`):** 37 âm `adv_*` (CC0) vào manifest + `AUDIO_KEYS`; mọi âm kịch bản gọi đều là audio key (test). Âm riêng của kịch bản thay âm trúng / gục mặc định cùng thời điểm (không phát chồng).
👉 Bạn cần:
- Nghe thử âm trận; chỉnh `volume` trong manifest nếu cần (chưa chuẩn hoá âm lượng vì máy không có ffmpeg).
- Tạo lại sheet A08 (Heo Thor).
- Quyết có đổi ảnh gốc 5 heo theo `*_new*asset.png` không.
- Duyệt animation trong Xưởng (`npm run admin` → `#/battle-lab`).
➡️ Bước tiếp: A08, quái mới cùng đợt mở rộng map, kiểm tra trận thật từng vùng / trùm trong Electron.

### 2026-10-29 — Adventure: Đợt 1 mở rộng map — bố cục mới cho M4–M9 (decision 043)
✅ Đã làm:
- 6 map Núi / Tàn Tích trước đây là bản sao bố cục của Rừng; nay mỗi map một kiểu riêng (bảng ở decision 043, mục "Đợt 1"):
  - M4: leo dốc chữ chi qua 3 bậc thềm.
  - M5: phòng mỏ nối bằng đường hầm.
  - M6: đường vòng quanh hồ dung nham, có đảo và cầu.
  - M7: đại lộ thẳng lên cổng bắc.
  - M8: hành lang dài, 8 phòng hai bên.
  - M9: điện đối xứng.
- Mọi id giữ nguyên. Lối ra không còn cố định ở hàng 12–14. Ô không ai đi tới được tự lấp thành đá. Đạo cụ trang trí rải theo seed và không chặn đường.
- Chuyến đang dở mà người dẫn đứng trên ô không còn đứng được thì về điểm xuất phát (`settleWalker` trong `logic/simulate.ts`, không đổi save).
- Luật "lối tiến sau kẻ canh" đo khoảng cách thẳng thay vì theo trục x.
- Batch `adventure-11-map`: chụp lại ảnh `before/` M4–M9, viết lại 6 prompt; ảnh và tranh cũ chuyển sang `old-layout/`. M1–M3 giữ nguyên.
📁 File chính: `content/adventure/maps.json`, `src/areas/adventure/logic/{simulate,maps}.ts`, `tests/unit/adventureMaps.test.ts`, `docs/decisions/043-adventure-world-map.md`, `scripts/capture/adventureMaps.ts` (state có `lock`), `art_inbox/.batch/adventure-11-map/{PROMPT.md,before/}` (art_inbox không vào git).
🧪 Đã kiểm tra:
- `npm run check` xanh (113 file, 1.514 test). Test mới: mọi cặp map khác nhau ≥ 1/6 số ô; người dẫn đứng trên dung nham → về spawn, đứng đúng chỗ → giữ nguyên, Vết Nứt → giữ nguyên.
- Mọi map qua `mapProblems` và `mapGraphProblems`.
- Chụp 9 map trong sandbox `sandbox-anim` bằng Electron: M4–M9 vẽ đúng, lối ra hiện rõ.
- Chưa đi bộ thử trong game.
⚠️ Tự quyết:
- Không dùng lối ra ở mép trên / dưới (khung cây và cột ở mép che mất cổng); cổng bắc M7 đặt lùi vào trong map.
- Sửa vị trí người dẫn khi tải đặt ở `simulate` thay vì migration, để dùng được cho mọi lần đổi bố cục sau.
👉 Bạn cần:
- Chơi thử một chuyến Núi và một chuyến Tàn Tích.
- Vẽ lại 6 tranh M4–M9 theo `art_inbox/.batch/adventure-11-map/PROMPT.md` (ảnh `before/` mới).
- Xác nhận Q2 / Q3 / Q6 / Q7 trong `docs/archive/plans/WORLD_MAP_AUDIT.md` trước Đợt 2.
➡️ Bước tiếp: Đợt 2 — map nhánh N1 + N2 (vùng Rừng).

### 2026-10-29 — Adventure: audit bản đồ thế giới + Đợt 0 nền tảng mở rộng 18 map (decision 043)
✅ Đã làm (chủ dự án giao spec mở rộng map, chọn **hướng 3 (lai)**):
1. **Audit** `docs/archive/plans/WORLD_MAP_AUDIT.md`:
   - 9 map thực chất chỉ có 3 bố cục (M2 = M5 = M8, M3 = M6 = M9), phòng kín, lối ra cố định ở hàng 12–14.
   - Bảng lối ra và boss gate; so sánh với graph mục tiêu (17 cạnh mới; spec tự mâu thuẫn ở M5 → M7).
   - Roster quái, lore, ảnh hưởng tới batch vẽ lại `adventure-11-map`; 9 câu hỏi.
2. **Decision 043**:
   - Giữ bố cục M1–M3, đổi bố cục M4–M9, vẽ lại 6 tranh.
   - Tuyến chính giữ như code.
   - Map nhánh nằm ở `zone.branches`.
   - Đường tắt mở từ một phía.
3. **Đợt 0** (không thêm map, cảm giác chơi không đổi):
   - Schema: `exits[].lock: 'shortcut'`, `facing`, `kind`; id lối ra không trùng; `zones[].branches`.
   - `exitLock()` cho biết lý do khóa (kẻ canh / lối tắt / vùng chưa mở), bản đồ hiện đúng lý do. Trước đây lối sang vùng chưa mở ghi sai "Hạ kẻ canh khu".
   - `takeExit` mở lối tắt ở map đích khi đi từ phía bên kia, kèm sự kiện + toast "Mở lối tắt về …".
   - % khám phá vùng đếm cả map nhánh.
   - `logic/mapGraph.ts`: lối có đường về, lối tắt mở được, mọi map của vùng đi tới được, map thuộc đúng một vùng, map nhánh không có trùm.
   - Ô đến không trùng nhóm quái.
   - Save slice Adventure **v5** (`openedExits: []`).
📁 File chính: `docs/archive/plans/WORLD_MAP_AUDIT.md`, `docs/decisions/043-adventure-world-map.md`, `content/schemas/adventure/{maps,zones}.ts`, `src/areas/adventure/logic/{state,migrations,progress,maps,mapGraph,events}.ts`, `logic/config/content.ts`, `logic/actions/{trip,explore}.ts`, `ui/sceneVm.ts`, `scene/{sceneState,mapView}.ts`, `feedback.ts`, `src/i18n/{vi.ts,en/partC.ts}`, tests `adventureMaps`, `adventure`, `adventureEngagement`.
🧪 Đã kiểm tra:
- `npm run check` xanh (113 file, 1.512 test).
- Test mới: content hiện tại qua kiểm tra graph; bắt được lối không có đường về / lối tắt không mở được / map nhánh bị cô lập / map không thuộc vùng; đi M1 → M2 mở lối tắt M2 → M1 (lưu vĩnh viễn, có sự kiện, quay đúng hướng); lối sang vùng chưa mở báo `zone`; migration slice thật v2 → v5.
- Chưa chạy game / sandbox: content không đổi nên bản đồ hiện tại không có lối tắt nào để thấy.
⚠️ Tự quyết: các câu Q1–Q9 khác theo đề xuất audit, ghi trong decision 043 là "chờ xác nhận trước đợt liên quan"; `kind` lối ra mới chỉ lưu, mọi kiểu vẫn vẽ bằng cổng (ASSET_TODO).
👉 Bạn cần: đọc `docs/archive/plans/WORLD_MAP_AUDIT.md` mục 8, xác nhận Q2 (vùng của map mới), Q3 (vùng Biển), Q6 (cổng khu ở map nhánh), Q7 (lore Hộ Pháp Cổ Đại).
➡️ Bước tiếp: Đợt 1, đổi bố cục M4–M9 (6 map trùng) + sửa vị trí chuyến đang dở khi tải; chụp lại ảnh `before/` cho 6 tranh cần vẽ lại.

### 2026-10-25 — Adventure: hệ animation trận mới — Phaser + key pose + battle_fx.json + Xưởng animation (decision 042 §3, đã duyệt)
✅ Đã làm: sân trận vẽ bằng Phaser (`scene/battle/`, chạy kèm AdventureScene) thay 2 canvas 2D + ảnh DOM; mọi bảng nhịp / thân / hướng ảnh / hạt / hiệu ứng 9 hệ / phản ứng / kỹ năng riêng chuyển vào `content/adventure/battle_fx.json` (schema, Admin "Animation trận"); key pose `cb_<art>_<pose>` có sẵn móc (thiếu → ảnh gốc); lịch cue thuần `ui/battlePlan.ts`; Admin "Xưởng animation trận" (`#/battle-lab`) chạy thử / sửa / lưu phần riêng của kỹ năng. Bỏ `ui/battleStage.ts`, `ui/battleCues.ts`, `ui/fx/*`.
📁 File chính: `content/adventure/battle_fx.json`, `content/schemas/adventure/battleFx.ts`, `src/areas/adventure/scene/battle/*`, `src/areas/adventure/ui/{battlePlan,battlePose,battleStageVm,motionProfiles,adventureUi}.ts`, `tools/admin/battleLab.ts`, `docs/animation/COMBAT_ART_GUIDE.md`.
🧪 Đã kiểm tra: `npm run check` xanh; test mới `tests/unit/battleFx.test.ts` (file hợp lệ, mọi kỹ năng có look + timing, cue đúng nhịp, giảm chuyển động chỉ còn âm, key pose). Sandbox `sandbox-anim` (trình duyệt): trận vẽ bằng Phaser, đòn có vòng phép → tụ lực → va chạm ~90 hạt, mục tiêu bị đẩy lùi, quái đánh trả lần lượt. Admin Lab mở qua server sandbox: "Gai Độc" chạy đúng nhịp (vòng phép ~0,2–0,6 s, gai bay ~1 s, nổ ~70 hạt), "Áp dụng thử" nhận JSON đúng / chặn JSON sai. Chưa thử nút "Lưu" (cần `npm run admin`, không mở thêm server được); chưa chạy trong Electron, chưa đo FPS thật.
⚠️ Tự quyết: rung chỉ rung sân Phaser (bảng tên đứng yên); hạt bỏ lực cản; pose `victory` mới dành sẵn chưa dùng.
👉 Bạn cần: chơi thử trận trong game desktop; mở `npm run admin` → Xưởng animation trận; tạo ảnh key pose theo `docs/animation/COMBAT_ART_GUIDE.md` (ưu tiên idle + hurt).

### 2026-10-25 — Adventure: sửa giựt lag trận, hướng quay; đề xuất animation nhẹ (decision 042, phần 3–4 chờ duyệt)
✅ Đã làm: tìm ra gốc giựt / mất click: `patch()` so `outerHTML` của DOM đang hiện (đã bị vòng canvas ghi `style` mỗi khung) → cả màn trận dựng lại mỗi tick 1 giây. Sửa `patch()` so với markup lúc dựng; số bay / banner / con bị hạ không còn đổi markup theo đồng hồ. Stage nhẹ hơn (đo vị trí khi cần, không ép layout mỗi khung, chỉ ghi style khi đổi, DPR ≤ 1,25, bỏ vẽ khi trống, sprite hạt cache, ≤ 420 hạt). Hướng quay: mọi ảnh sinh vật quy ước quay phải, quái tự lật, ngoại lệ ở `ART_FACING`; bỏ lật sai của phe ta. Viết đề xuất key pose + Phaser + JSON (`docs/decisions/042-…`, `docs/animation/COMBAT_ART_GUIDE.md`).
📁 File chính: `src/ui/dom.ts`, `src/areas/adventure/ui/{battleStage,battleView,battleFxView,battleField,battleCues,motionProfiles}.ts`, `ui/fx/{fxDraw,fxEngine}.ts`, `src/styles/features/_adventure.scss`.
🧪 Đã kiểm tra: `npm run check`; sandbox `sandbox-anim` (trình duyệt 1600×900): 0 lần dựng lại DOM trận trong 5 giây, dấu ngắm còn nguyên, click một lần ra chiêu, không long task khi đòn chạy; Cá Betta quay phải, quái quay trái. Chưa đo FPS trong Electron (pane trình duyệt bị ẩn nên FPS không tin được).
⚠️ Tự quyết: sửa `patch()` dùng chung cho mọi màn (cùng lỗi tiềm ẩn); con bị hạ được vẽ đứng tới hết bước.
👉 Bạn cần: chơi thử trận (save thật hoặc sandbox); duyệt decision 042 §3–4 (Phaser + key pose + JSON) trước khi làm.


### 2026-10-25 — Adventure: cập nhật lớn 1 (decision 041, chờ chơi thử)
✅ Đã làm (17 mục của chủ dự án, thứ tự A → C → B → D → E → F → G): bố cục trận mới (ta trái quay phải, quái phải), dock 3 tab, thanh lượt trượt trong hàng HUD, scrollbar mật ong + kéo-cuộn; dấu ngắm click-để-ra-chiêu; animation canvas (vòng phép + niệm phép, 9 hệ, trúng → ngả lui + khóc, hụt → né, vào trận → dịch chuyển); bảng tổng kết (chiếu lại đòn cuối, thanh KN, LEVEL UP, quà trùm); bản đồ có chiều sâu, quái đứng yên thở, trùm hạ vĩnh viễn, cổng dịch chuyển khóa sau trùm; 22 combat animal; thanh cấp ở Trại / trận; cây kỹ năng dạng đồ thị; Cửa hàng & Lò Rèn + sách KN.
📁 File chính: `docs/decisions/041-adventure-big-update-1.md`, `src/areas/adventure/ui/{battleView,battleField,battleDock,battleCommand,battleStage,battlePose,battleCues,reportView,reportVm,sheetTree,workshopView,workshopVm}.ts`, `ui/fx/*`, `scene/{mapDepth,mapDepthKit}.ts`, `logic/actions/{workshop,battle,explore,trip}.ts`, `logic/{state,migrations}.ts`, `content/adventure/{workshop,maps,lineages}.json`, `scripts/art/sfx.ts`.
🧪 Đã kiểm tra: `npm run check` xanh (112 file test, 1.497 test); chơi thử trong sandbox (Vết Nứt, bản đồ Rừng, Trại, Cửa hàng, Lò Rèn, cây kỹ năng); chưa chạy e2e / build desktop.
⚠️ Tự quyết: xem decision 041 (combat animal, trùm không hồi sinh, chuyến "thắng" khi thắng được gì, Hướng Dương sang dòng Mộc Mẫu). Save slice v4.
👉 Bạn cần: chơi thử, duyệt decision 041; tạo asset theo `art_inbox/.batch/adventure-big-update-1/README.md`.

### 2026-10-24 — Adventure: audit UI, ảnh tham chiếu, pipeline animation, vertical slice animation trận (decision 040, chờ duyệt)
✅ Đã làm (chủ dự án: "đọc `art_inbox/.batch/Sobi_Adventure_UI_Animation_Claude_Prompt.md` rồi triển khai; xong phải có file hướng dẫn"):
1. **Audit** `docs/animation/sobi_adventure_audit.md`: công nghệ (trận là DOM, bản đồ là Phaser), màn / trạng thái, bản đồ, combat, asset, 10 lỗi / cơ hội có bằng chứng, phần chưa xác minh.
2. **Chụp ảnh tự động** `scripts/capture/adventureShots.ts` (Electron + dev server sandbox `sandbox-anim` cổng 5190, bản sao save cấp tối đa, không mở save thật): `art_inbox/sobi_adventure_reference/` — 43 ảnh trước + 56 ảnh sau (1600×900), manifest CSV, 2 mục bị chặn có lý do; checklist chụp tay cho 10 trạng thái còn lại.
3. **Pipeline** `docs/animation/`: inventory 295 dòng (id thật), style guide (ngôn ngữ hình 9 hệ, Essence vs Umbraflux là đề xuất), technical pipeline, integration spec, QA checklist, 8 prompt AI, schema + ví dụ manifest, brief mẫu, **`HUONG_DAN_CHU_DU_AN.md`**.
4. **Vertical slice** (chỉ trình bày): `ui/battleMotion.ts` (beat theo lượt, impact đúng sự kiện, ≤ 3,2 giây), `ui/motionProfiles.ts` (một bảng: body plan 22 quái + đồng minh, nhịp, hình CSS 9 hệ, `SKILL_MOTION`), `ui/battleMotionView.ts` + `_adventureMotion.scss` (idle theo body plan, attack / cast / support / ultimate / guard / stunned, hit / hit mạnh / heal / buff / debuff / né / gục, VFX charge / projectile / impact / slash / slam / aura; art manifest nếu có, không thì CSS). Số bay / banner / rung rơi đúng impact. Auto chờ bước chiếu xong. Cu Ủn + "Gai Độc" có gai riêng.
5. Sửa kèm: hit cũ ghi đè lật ngang của phe ta; banner nằm dưới đơn vị (z-index). Bỏ `ui/battleFx.ts` + test (thay bằng phản ứng theo sự kiện).
📁 File chính: `docs/decisions/040-battle-motion.md`, `docs/animation/*`, `src/areas/adventure/ui/{battleMotion,battleMotionView,motionProfiles,battleFxView,battleFloaters,battleView,adventureUi}.ts`, `src/styles/features/_adventureMotion.scss`, `tests/unit/battleMotion.test.ts`, `scripts/capture/adventureShots.ts`, `.claude/launch.json` (`sandbox-anim`).
🧪 Đã kiểm tra: `npm run check` xanh (110 file, 1.487 test; chưa chạy build desktop); 6 test mới (beat, impact, KO, item, nén / x2, body plan mọi quái). Script chụp chạy trọn tour 3 lần; ảnh đóng băng theo mốc ms (giữ đồng hồ `performance.now` của trang) cho thấy tụ lực → gai bay → va chạm + số bay + đẩy lùi → ánh Trúng độc; đánh thường lao tới, địch đánh lần lượt.
⚠️ Tự quyết: animation bằng CSS trên ảnh tĩnh (không sprite sheet nhân vật); Auto chậm hơn (chờ ≤ 3,2 giây mỗi bước); tài liệu ở `docs/animation/` (art_inbox bị gitignore, để file trỏ). Chưa làm: art VFX thật, sheet nhiều khung cho VFX DOM, key pose, hiện đòn kết thúc trận, số bay khi bật Giảm chuyển động (lỗi có từ trước), FPS chưa đo bằng công cụ.
👉 Bạn cần: làm theo `docs/animation/HUONG_DAN_CHU_DU_AN.md` (xem ảnh, chơi thử Vết Nứt với Cu Ủn, duyệt decision 040, tạo sheet VFX 9 hệ bằng prompt 06).

### 2026-10-24 — Adventure: nhịp chơi, cảm giác đánh, Vết Nứt Umbraflux, gắn bó (decision 039, chờ chơi thử)
✅ Đã làm (chủ dự án hỏi "cần cải thiện gì để Adventure hay hơn", rồi "đồng ý với mọi quyết định của bạn"; mở băng có giới hạn như decision 037):
1. **Cảm giác đánh**: số bay trên từng đơn vị (sát thương, chí mạng, Hiệu quả / Kém, trượt, hồi máu, trạng thái, khiên), băng giữa sân cho Tuyệt kỹ (cut-in chân dung), đổi pha, phản ứng nguyên tố; rung sân. Chỉ trình bày (`ui/battleFloaters.ts` thuần + `ui/battleFxView.ts`).
2. **Biến thể nhóm quái** (6 loại, 20% nhóm thường mỗi chuyến, dải tên vàng trên bản đồ, thưởng ×1,2–1,6; Vàng Óng chạy mất sau 3 vòng) và **thắng nhanh** (đội đã vượt cấp vùng + mạnh hơn hẳn → AI đánh ngay, 80% thưởng; nút bật / tắt trên HUD bản đồ).
3. **Vết Nứt Umbraflux** (thẻ thứ tư ở Trại, mở sau trùm Tàn Tích): tầng nối tầng, luật đổi theo ngày (7 luật), trùm Ác Mộng tầng 10 / 20 / 30, rương mỗi 5 tầng, kỷ lục + kỷ lục hôm nay.
4. **Gắn bó**: 8 cộng hưởng hai dòng Guardian (hiện ở thanh dưới Trại), thành tích + 14 danh hiệu (thẻ, banner trận, hồ sơ có lưới danh hiệu và "Kỷ niệm"), câu nói theo dòng (toast).
5. **Dạy dần**: mẹo lần đầu vào 6 khu; gợi ý sau khi thua. **Thua nhẹ hơn**: kiệt sức 1 giờ.
6. Nội dung một file `content/adventure/engagement.json` (schema, Admin "Nhịp chơi & Vết Nứt", tiếng Anh trong `content/i18n/en.json`); `zones.json` thêm `levels` từng vùng và bảng `treasure_rift`. `systems/combat`: trạng thái đầu trận (`CombatantInit.statuses`). Save slice Adventure **v3** (`logic/migrations.ts`). `npm run sim:rift` mới.
📁 File chính: `docs/decisions/039-adventure-engagement.md`, `content/adventure/engagement.json`, `content/schemas/adventure/engagement.ts`, `src/areas/adventure/logic/{variants,rift,bonds,migrations}.ts`, `logic/actions/{rift,battle,explore,trip,start}.ts`, `ui/{battleFloaters,battleFxView,riftVm,adviceVm}.ts`, `ui/{battleView,battleVm,campView,exploreView,fighterVm}.ts`, `scene/mapView.ts`, `src/styles/features/_adventure.scss`, `tests/unit/adventureEngagement.test.ts`, `scripts/sim-rift.ts`.
🧪 Đã kiểm tra: `npm run check` xanh (110 file, 1.481 test; mới 18 test decision 039: biến thể, Vàng Óng bỏ chạy, thắng nhanh, cộng hưởng, danh hiệu, câu nói, mẹo, Vết Nứt, migration v2 → v3 với slice thật và chuyến đang dở). Sandbox riêng `sandbox-rift` (bản sao save cấp tối đa, 1600×900): Trại có thẻ Vết Nứt + "Cộng hưởng · Ngày Và Đêm"; vào Vết Nứt qua 7 tầng (số bay đủ loại, băng Nhật Thực, cut-in "Lưới Dệt Đêm", rung), toast kỷ lục / câu nói / danh hiệu, rời Vết Nứt → tổng kết; Rừng: thẻ mẹo, nhãn "Bọc Giáp" trên bản đồ, trận "Rêu Con · Bọc Giáp"; hồ sơ có lưới danh hiệu. Bot 45 ngày: hạ trùm Rừng / Núi / Tàn Tích ngày 15,5 / 20,8 / 27,3 (trước 16,3 / 21,3 / 31,3), ~3.300 Sobi Coin / ngày (trước ~2.800). `sim:rift`: đồ tốt cấp 30 tới tầng ~19.
⚠️ Tự quyết: gộp 6 file nội dung dự kiến thành một `engagement.json`; thắng nhanh chỉ khi đội vượt cấp cao nhất của vùng (bản đầu theo sức thuần làm Rừng cấp 5 đã thắng nhanh 43%); trùm Ác Mộng ×0,75 so với tầng (bản đầu ×1,25 chặn mọi đội ở tầng 9); thưởng tiền Vết Nứt giảm còn 20 / tầng; câu nói và danh hiệu là toast; rời Vết Nứt không tăng "lần hạ trùm". Chưa làm: bot `sim:week` chưa đi Vết Nứt; số bay của đòn kết thúc trận không kịp hiện (màn chuyển ngay về bản đồ); âm thanh riêng, nền Vết Nứt, icon biến thể (ASSET_TODO).
👉 Bạn cần: chơi thử (sandbox `sandbox-rift` hoặc save thật): một chuyến Rừng với đội cấp thấp (mẹo, biến thể) và đội cấp cao (thắng nhanh), vài tầng Vết Nứt, xem hồ sơ (danh hiệu); duyệt decision 039 và các con số trong `engagement.json`.

### 2026-10-23 — Nút "Chữa bệnh tất cả" ở Farm và Aquarium, mũi tiêm (chờ duyệt)
✅ Đã làm (chủ dự án: "nút chữa bệnh tất cả cho farm, aquarium; có thể có asset mũi tiêm tiêm vào heo / cá; cần asset thì tạo prompt trong art_inbox"):
1. **Logic**: `treatAll` (Farm, `logic/actions/treatPig.ts`) và `treatAllFish` (Aquarium, `logic/actions/care.ts`): mỗi con bệnh 1 Thuốc, con bệnh lâu nhất trước; thiếu thuốc thì chữa được bao nhiêu chữa bấy nhiêu, còn lại báo số con. Một sự kiện gộp `PIG_TREATED_ALL` / `AQUARIUM_FISH_TREATED_ALL { ids, left }` (thành tựu `pigsTreated`, world event trừ thuốc, Bond / Hồi phục như chữa từng con, XP Aquarium theo số cá). Không đổi save.
2. **Nút**: Farm — thẻ đầu tiên của dock dưới, chỉ hiện khi có heo bệnh, chấm đỏ đếm số con; Aquarium — thẻ "Chữa bệnh tất cả (n)" trong nhóm Chăm sóc, chỉ hiện khi có cá bệnh. Hết thuốc: thẻ tắt kèm lý do. Toast: "Tiêm thuốc xong, n bé heo / cá đã khỏi bệnh" hoặc "… còn n con bệnh vì hết thuốc". Chuỗi Việt / Anh.
3. **Mũi tiêm** (`src/ui/world/syringe.ts`, dùng chung): hiện phía trên bên phải con vật, chích, giữ, rút ra; heo nhảy vui + lấp lánh sau mũi tiêm (FeedbackDirector: `inject` trong bảng feedback, lần lượt từng con); cá: mũi tiêm bám theo con cá đang bơi rồi lấp lánh (đọc từ state như drone). Chữa từng con cũng có mũi tiêm. Tắt chuyển động (reduceMotion) thì không có.
4. **Art**: ảnh `fx_syringe` chưa có → hình vẽ bằng code (thuốc xanh lá như `ui_btn_heal`); prompt `art_inbox/.batch/fx-01-syringe/PROMPT.md` (sheet X, đính kèm sẵn), dòng `ASSET_TODO.md`.
🧪 Đã kiểm tra: `npm run check` xanh (test mới: chữa tất cả / thiếu thuốc / không con nào bệnh cho Farm và Aquarium, kế hoạch feedback có mũi tiêm). Sandbox mới `sandbox-treat` (save cấp tối đa, 4 heo + 3 cá bệnh, 5 thuốc) 1600×900: Farm bấm → 4 heo khỏi, toast đúng, cảnh báo và thẻ biến mất; Aquarium bấm → 1 cá khỏi, toast "còn 2 con", thẻ tắt "Hết thuốc"; không lỗi console. Mũi tiêm chỉ thấy mờ trong ảnh chụp (hiệu ứng ~0,5 giây).
⚠️ Tự quyết: chỉ dùng Thuốc trong túi (không tự mua như thức ăn cá), Thuốc tiên của Cloud vẫn dùng từng con; thẻ Farm đặt ở dock thay vì giếng nước; chưa có SFX chích riêng.
👉 Bạn cần: bấm thử ở save thật khi có con bệnh; tạo ảnh sheet X của `fx-01-syringe` bằng Gemini.

### 2026-10-23 — Kho đồ không giới hạn, tab khu vực, chip phân loại (decision 038, chờ duyệt)
✅ Đã làm (chủ dự án: "kho đồ không giới hạn, có tab phân biệt area, nút phân loại từng loại vật phẩm, giao diện đẹp, đề cao UI/UX"):
1. **Không giới hạn**: `content/shared/inventory.json` bỏ `slots`; `slots` tuỳ chọn trong schema và `core/inventory/bag.ts` (vắng = không giới hạn). Admin tab Túi đồ hiện "không giới hạn".
2. **`area` cho 127 vật phẩm** trong `items.json` (vocab `ITEM_AREA_VALUES`), sửa được ở Admin.
3. **Màn Kho đồ** (`areas/farm/ui/screens/inventoryScreen.ts`, `inventoryVm.ts`, `_inventory.scss`): tab Tất cả + 5 khu (mở đúng tab nơi đang đứng), chip loại có đếm, tìm không dấu, sắp xếp 4 kiểu, thẻ theo độ hiếm, nút nhanh như cũ; đầu bảng dính khi cuộn; vừa 375 px.
🧪 Đã kiểm tra: `npm run check` xanh (test mới `inventoryView.test.ts`; sửa 5 test "túi đầy" thành "túi không giới hạn"). Sandbox `sandbox-max` 1600×900 và 375×812: mở bằng phím I, đổi tab, chip Hạt giống + sắp Hiếm nhất, gõ "kiem" / "ca vang" (giữ con trỏ, chữ i không đóng kho), mở từ Garden vào tab Vườn; không lỗi console.
⚠️ Tự quyết: bỏ giới hạn thắng GAME_BALANCE §8 (40 ô, Kho +20 ô / cấp); đếm trên chip là số loại trong tab (không theo ô tìm); Thuốc tiên của Cloud xếp vào Cloud dù dùng ở khu khác. Ảnh 14 trang bị cũ vẫn là placeholder (đã có trong ASSET_TODO).
👉 Bạn cần: mở Kho đồ (phím I hoặc nút Vật phẩm ở mỗi khu) xem giao diện; duyệt decision 038.

### 2026-10-23 — GĐ14 Adventure: art batch adventure-03..10 và giao diện theo ảnh mẫu (chờ duyệt)
✅ Đã làm (chủ dự án: "kiểm ảnh 8 batch, duyệt, đưa vào game, dựng lại Trại / Trận / Bản đồ theo ảnh mẫu"):
1. **Ảnh**: 8 batch đủ sheet (không thiếu sheet nào). Cắt + xem từng ô: **212 / 220 asset duyệt** vào `art_inbox/`; cần tạo lại **K5** (dải cỏ dính dưới icon, vẽ trùng hàng) và **CP2** (4 kỹ năng Hỗ trợ, sheet CP vẽ lặp hàng trên) — `batch.json` đã sửa, `prep` chạy lại, PROMPT mới sẵn. Tự sửa khi cắt (không cần Gemini): gỡ dấu ✦ (đảo phép trộn alpha, trong bộ nhớ), lấy đúng hàng khi Gemini vẽ trùng (U1, T1–T3, F1, M1), bỏ chữ dưới icon (K4, CT, E3), lật ngang 8 kẻ địch đang nhìn sang phải, làm liền mép 15 ô đất. Rương mở cắt `--variant b`.
2. **Vào game**: 189 dòng manifest mới (`ui_adv_*`, `ui_icon_elem_*`, `ui_icon_class_*`, `ui_icon_adv_*`, `ui_icon_status_*`, `ui_icon_stat_*`, `ui_icon_react_*`, 104 `ui_skill_*`, `bg_adventure_camp`, 15 `adv_tile_*` (tile), 16 `prop_adv_decal_*`); 19 kẻ địch + 3 nền vùng lên production (còn 28 placeholder). Kích thước trong `scripts/assets/sizes.ts` (ô đất 128², decal 96², khung UI không vuông `UI_FRAME_SIZES`). `art:process` có thêm `--list=<file>` để chỉ xử lý ảnh mới (không đụng nền đã chỉnh tay của batch cũ).
3. **Giao diện** (không đổi gameplay, không đổi save):
   - **Trại**: nền `bg_adventure_camp`; biển gỗ "Sobi Adventure" + linh vật ló đầu; bảng kem viền gỗ có lá góc; biển "Trại Phiêu Lưu"; thẻ vùng có ảnh cắt từ nền vùng, thanh khám phá, huy hiệu hệ kẻ địch; biển "Bạn đồng hành" + chip lọc theo hệ + tìm theo tên; thẻ chiến binh (chân dung, huy hiệu hệ, class, dấu chọn, thanh KN / năng lượng, Hồ sơ); thanh dưới (đội hình 3 ô chân dung, đội lưu sẵn, xuất phát từ, lý do / cảnh báo, nút Lên đường hồng, Đi nhanh); dòng vùng ở chân bảng. Tranh Chín First Guardians nay mở bằng nút.
   - **Trận**: nền vùng; đội ta trái (quay sang phải), địch phải, đứng trên nền; huy hiệu hệ + thanh máu + trạng thái trên đầu; ý định địch bằng icon (kỹ năng có icon riêng); vòng sáng dưới con đang đánh; "Vòng n" + thứ tự lượt bằng chân dung tròn; banner con đang đánh / kẻ địch đầu đàn; danh sách đội góc trái dưới; thẻ kỹ năng có icon `ui_<skillId>` (thiếu thì huy hiệu hệ); nút Tấn công tròn cam lớn; Phòng thủ / Vật phẩm / Bỏ chạy; bảng "Hiệu ứng hiện tại" bên phải (chỉ số tăng / giảm = icon chỉ số + mũi tên CSS); nút tròn Tự động / x2, Nhật ký. Tổng kết là thẻ giữa màn.
   - **Bản đồ**: HUD gọn (thẻ đội tròn, thẻ vùng viền gỗ có thanh khám phá, nút tròn Bản đồ / Về Trại); nhãn nhóm quái là huy hiệu hệ; `scene/decals.ts` rắc cỏ / hoa / sỏi / rêu / lá súng theo seed của khu (thuần, không vào ô bị chặn).
   - Emoji `ELEMENT_ICON` / `CLASS_ICON` / `STATUS_ICON` bỏ hẳn: view-model mang id hệ / class / trạng thái, view vẽ icon qua manifest (`viewKit.iconOf`, thiếu ảnh thì huy hiệu chữ). Hồ sơ chiến binh, cây kỹ năng, đền cũng dùng icon.
   - Sửa lỗi cũ: nền scene không đổi khi chuyển Trại ↔ trận (nay theo id nền); nền không phủ kín sau khi rời bản đồ (tính theo zoom thay vì worldView cũ). Giữ vị trí cuộn ngang của các hàng thẻ khi vẽ lại.
🧪 Đã kiểm tra: `npm run check` xanh (108 file, 1.452 test; mới `adventureArt.test.ts`: decal tất định, không vào ô chặn, chỉ dùng art có trong manifest; icon trạng thái / kỹ năng / phản ứng); `assets:check` OK; e2e `tests/e2e/adventure.spec.ts` 2/2 xanh trên bản build desktop. Sandbox `sandbox-max` (save test tạo lại bằng `dev:max-save` vào thư mục sandbox) 1600×900 và 1280×720: Trại → chọn 3 con → Lên đường → đi bộ bằng phím → chạm Rêu Con → trận (Tự động thắng) → bản đồ (mở bản đồ nhỏ) → Về Trại → thẻ tổng kết → Nhận thưởng → Trại → Hồ sơ (tab Kỹ năng có icon).
⚠️ Tự quyết: hàng lọc theo độ khó và "Tổng chiến lực (CP)" trong ảnh mẫu không có trong game nên không làm; thẻ vùng không cần mũi tên vì chỉ có 3 vùng; dòng gợi ý "chọn tối đa 3…" nay ở tooltip biển "Bạn đồng hành"; ở 1280×720 hàng thẻ chiến binh hơi bị thanh dưới che phần thanh năng lượng (cuộn được). Chưa thấy tận mắt: trận có trùm / 3 kẻ địch, trạng thái chỉ số tăng / giảm trên sân (có test).
👉 Bạn cần: xem Trại / Trận / Bản đồ (sandbox `sandbox-max` hoặc save thật); tạo lại 2 sheet `adventure-08-skills/K5`, `adventure-09-skills-class/CP2` (không bắt buộc: K2, E1, T3); duyệt rồi cho commit.

### 2026-10-17 — GĐ14 Adventure: art batch adventure-01-guardians + adventure-02-maps, save test cấp tối đa
✅ Đã làm (chủ dự án: "apply các ảnh vào, cho tôi một tài khoản full cấp full sinh vật để test adventure"):
1. **Cắt 12 sheet**: 24 đạo cụ 3 vùng, rương, cổng dịch chuyển, 8 cổng nguyên tố, suối, bia lore, đền, lữ khách, 2 điểm tài nguyên, 3 kẻ canh khu, 10 vật phẩm → 57 dòng manifest thành `production`. 9 First Guardian + tranh truyền thuyết: 10 dòng mới (`guardian_*`, `bg_first_guardians`). Gỡ dấu ✦ của Gemini (đảo phép trộn alpha, bản gốc giữ ở `.batch/<id>/.orig/`); sheet P1 (hàng so le) và G2 (Gemini vẽ 2 hàng trùng → lấy hàng trên) cắt theo khối liền.
2. **Hiển thị**: hồ sơ chiến binh có chân dung Guardian của dòng (`GUARDIAN_ART` trong `logic/art.ts`); Trại có tranh Chín First Guardians ở đầu (chuỗi Việt / Anh).
3. **Save test** `npm run dev:max-save -- [out] [sandbox]` (`scripts/dev/maxSave.ts`): như `dev:full-save` (bot 45 ngày, mọi vật phẩm ×99, ví đầy) + Sobi World cấp 20, một con trưởng thành mỗi giống heo / loài cá (Codex đủ), máng cấp tối đa đầy, sinh vật no / sạch / khỏe, mọi vùng Adventure mở + cổng dịch chuyển thắp, 106 chiến binh cấp 30 có 98 SP, năng lượng đầy. Ghi `saves-export/sobi-world-max.json` (Nhập save trong game). Cấu hình `sandbox-max` trong `.claude/launch.json` dùng thư mục sandbox riêng.
🧪 Đã kiểm tra: `npm run check` xanh; `assets:check` OK; sandbox 1600×900 với save mới: không có popup bệnh / đói, Trại hiện tranh Guardian, hồ sơ có chân dung Mộc Mẫu, lên đường Rừng Thì Thầm: cây, bụi, nấm, đá, gốc cây, cổng dịch chuyển hiện ảnh mới; không lỗi console. Chưa đi bộ được trong khung trình duyệt tự động (canvas không nhận phím) nên chưa xem rương / cổng nguyên tố / kẻ canh khu tận mắt.
⚠️ Tự quyết: `adv_chest_open` tạm là rương đóng nhạt màu (Gemini vẽ trùng ô); 32 hậu duệ (D1–D4) chưa vào game vì loài mới là gameplay để sau; `pig_knight` trong D1 trùng id heo đã có, không ghi đè; save test đánh dấu mọi vùng đã hạ trùm để đi thẳng vùng nào cũng được (trùm vẫn đánh lại được).
👉 Bạn cần: nhập `saves-export/sobi-world-max.json` (Menu → Cài đặt → Nhập save) hoặc chạy sandbox; chơi thử Adventure; vẽ lại rương mở.

### 2026-10-17 — Adventure V2 hoàn thành phần code (decision 037, chờ chủ dự án chơi thử)
✅ Đã làm (chủ dự án: "triển khai toàn bộ Sobi Adventure, cho phép tự quyết"):
1. **Combat V2** (`src/systems/combat`): 9 nguyên tố, ma trận Ngũ hành + Sấm + Ánh sáng/Bóng tối + Void trung tính; MP riêng từng con; Nộ theo % máu mất, Tuyệt kỹ 1 lần / trận; 25 trạng thái (độc cộng dồn, choáng / đóng băng có miễn nhiễm sau, Phong ấn, Diệt vong, Bất khuất, Khiêu khích, khiên…); 6 phản ứng; Phòng thủ; kẻ địch công bố ý định đầu vòng; trang bị affinity có trần; pipeline 18 bước; tất định theo seed.
2. **Nội dung**: 4 class × cây 8 node; 9 dòng Guardian × 4 skill riêng + Tuyệt kỹ (3 heo Huyền thoại có Tuyệt kỹ riêng); 112 skill; 22 kẻ địch (3 kẻ canh khu mới, trùm đổi pha, nhiễm Umbraflux); 21 trang bị (9 mới) + Cuộn Kỹ Năng; 3 vùng × 3 khu bản đồ; 24 đạo cụ có footprint. Mở Adventure ở Phát triển thế giới 16.
3. **Bản đồ khám phá**: So / Bi dẫn đầu (chọn ở Trại), 3 bạn theo sau; chỉ phím mũi tên / WASD, Space tương tác; va chạm theo lưới, vật chặn đủ đế; quái đứng / đi tuần, chạm mới đánh, trận thường bỏ chạy được; rương báu mở 1 lần / save, luôn có đường tới (có test cho cả 9 khu); cổng nguyên tố chỉ chặn lối phụ; mỗi khu một cổng dịch chuyển (thắp khi hạ kẻ canh / trùm); suối, lữ khách, bia lore, đền Guardian; bản đồ nhỏ (M); camera chừa chỗ cho HUD.
4. **Tiến triển**: SP (+2 / cấp, +3 lần đầu hạ trùm, cuộn), mở / nâng node, loadout 3 ô, Đền Huấn Luyện (đổi class trả lại SP, tẩy điểm lần đầu miễn phí), đội hình lưu sẵn, Đi nhanh vùng đã hạ trùm. Save slice v2 + migration (giữ cấp, truy lĩnh SP, đóng chuyến dở và trả năng lượng, thắp cổng của vùng đã hạ trùm).
5. **UI**: Trại (vùng, % khám phá, điểm xuất phát, cảnh báo đội hình), hồ sơ chiến binh 5 tab (chỉ số, kỹ năng, cây kỹ năng, trang bị, đền), HUD bản đồ, trận (thứ tự lượt, ý định, MP / Nộ, trạng thái có giải thích, nhãn hiệu quả khi chọn mục tiêu, Tuyệt kỹ, Phòng thủ, bỏ chạy, phím số), tổng kết. Chuỗi Việt / Anh đầy đủ.
6. **Admin**: "Mô phỏng trận" theo dòng + class (tỉ lệ thắng, khu tới được, skill hay dùng, phản ứng); trang mới "Bản đồ khu" (tô ô, đặt / xoá vật, dời rương / quái / cổng…, kiểm tra lối đi ngay khi sửa, không cho lưu khi còn lỗi); mọi file content mới có form.
7. **Cân bằng**: số liệu ở decision 037 (mô phỏng + bot 45 ngày). Bot `sim:week` nay đi chuyến trên bản đồ thật (`scripts/economy/adventureTrip.ts`).
8. **Art**: 46 id mới vào manifest dạng placeholder; PROMPT 7 sheet / 55 asset ở `art_inbox/.batch/adventure-02-maps/PROMPT.md`; ô đất bản đồ để batch sau (`docs/ASSET_TODO.md`).
🧪 Đã kiểm tra: `npm run check` xanh (mới: combat V2, 9 bản đồ, chuyến đi, cây kỹ năng, migration, view-model). Chạy thật ở sandbox 1600×900 với save cuối game: Trại → lên đường → đi bằng phím (đội theo sau) → chạm quái vào trận (ý định, thứ tự lượt) → Tự động thắng → khôi phục vị trí sau khi tải lại → Space ở cổng dịch chuyển → sang Đỉnh Dung Nham → Về Trại → tổng kết → hồ sơ / cây kỹ năng.
⚠️ Tự quyết: scene nghe thêm phím Space (không đổi phím mặc định E); hệ số máu / công / phần thưởng của kẻ địch (decision 037); trong mô phỏng, loadout tự chọn skill mạnh. E2e Adventure (2 kịch bản, bản build desktop) xanh: đi bộ bằng phím, vị trí được lưu, về Trại, khẩu phần.
👉 Bạn cần: chơi thử một chuyến Rừng (đi bộ, rương ẩn, cổng gai cần hệ Lửa, kẻ canh khu, cổng dịch chuyển), xem hồ sơ / cây kỹ năng; thử Admin "Bản đồ khu"; tạo ảnh batch `adventure-02-maps`.

### 2026-10-17 — Adventure V2: A0 spec + decision 037 (chủ dự án đã duyệt hướng)
✅ Đã làm: viết `docs/update_spec_sobi_adventure_gameplay_v1.md` (Combat V2 từ master prompt `UPDATE_SPEC_SOBI_ADVENTURE.md` + bản đồ khám phá) và decision 037. Chủ dự án chốt: mở băng cho Adventure; ma trận 9 nguyên tố theo Ngũ hành; Unique / Ultimate theo 9 dòng First Guardian; class đổi được, tẩy điểm; ý định kẻ địch, thanh lượt; Đi nhanh, đội hình lưu sẵn; WD 16 để mở Adventure; 30 loài hậu duệ để sau. Bản đồ kiểu Epic Battle Fantasy 3: So / Bi dẫn, 3 sinh vật theo sau, **chỉ phím mũi tên / WASD**, Space tương tác, rương báu ẩn mở 1 lần và luôn có đường tới, footprint vật phủ đúng đế (test), cổng dịch chuyển mỗi khu mở khi hạ trùm khu.
⚠️ Tự quyết (ghi trong spec, chờ chủ dự án soát): số khởi điểm (SP +2/cấp, giá node 2/4/6, MP, Rage K 1,2, trạng thái, phản ứng); độ hiếm nén 1,00 → 1,20; mỗi vùng 3 khu, khu 1–2 có trùm khu; quái không đuổi, trận thường được bỏ chạy; tên 36 Unique + 9 Ultimate + 32 node cây class; `master prompt` nhắc file `SOBI_ADVENTURE_GAMEPLAY_SPEC.md` không tồn tại nên spec mới đặt tên theo kiểu spec các Area khác.
👉 Bạn cần: đọc spec (nhất là §3 bản đồ, §6 dòng, §7 cây class, §9.3 ma trận), báo chỗ muốn đổi trước A1.

### 2026-10-17 — Admin: làm lại cho cả Sobi World, sửa lỗi sửa item / người chơi (decision 036, chờ duyệt)
✅ Đã làm (chủ dự án: "trang admin là bản cũ, nhiều lỗi khi sửa item, sửa user"):
1. **Sửa lỗi:** API admin nạp 4 module ở đường dẫn cũ → lưu giống heo / luật cặp / di truyền / hiệu ứng mùa trả 500 (đã sửa, lưu lại không đổi byte nào). Trình sửa người chơi kiểm bằng schema Sobi Farm cũ → save có giao dịch Garden / Aquarium… bị báo lỗi, không lưu được (thay bằng kiểm save thế giới + schema từng khu). Trang tự tải lại khi ai đó sửa code làm mất bản nháp (tắt hot-reload cho admin).
2. **Nội dung game** (thay "Số liệu"): mọi file `content/` (49 file sửa tại chỗ + 7 file dẫn sang trang riêng), form dựng từ zod schema của game: sửa số / chữ / công tắc / chọn id có tên, thêm / nhân bản / xoá / đổi thứ tự dòng, trường tuỳ chọn; tên vật phẩm, trang trí, thành tựu (Việt + Anh) sửa cạnh dòng. Server kiểm schema, chặn xoá id đã phát hành, sinh lại id, nạp lại toàn bộ content của game; lỗi thì khôi phục.
3. **Người chơi** theo save thế giới: 12 tab (Tổng quan, Ví 3 loại tiền, Túi đồ có ảnh / lọc, Tiến trình & mở khu, Bộ sưu tập & thành tựu, mỗi khu một tab, Thế giới & thời gian — tua mọi khu, Nâng cao — JSON / reset / xoá vào backups). Đổi là áp ngay, lỗi hiện trên đầu và khoá Lưu.
4. Giao diện mới (tím–kem, sáng / tối, menu nhóm có chấm "chưa lưu", Tổng quan theo 5 khu, vừa 375 px). Hướng dẫn trong admin cập nhật.
🧪 Đã kiểm tra: `npm run check` xanh (105 file, 1.414 test; test mới: sửa save thế giới, mở / khoá khu, tua mọi khu, danh mục phủ đủ file content, chặn xoá id, bắt buộc tên, ghi bảng chuỗi, giá trị mặc định của form). Chạy thật `npm run admin` (save thử trong thư mục tạm, không đụng save thật): 49 file dựng form không lỗi, lưu Vật phẩm (diff đúng 1 dòng, đã trả lại), từ chối vật phẩm mới thiếu tên; người chơi: đổi tiền / túi / KN / dữ liệu Garden / sửa heo / tua 1 ngày → lưu → game đọc lại đúng; mọi trang không lỗi console; 375 px không tràn ngang.
⚠️ Tự quyết: bỏ trang "Số liệu" (Nội dung game làm được hết); admin không hot-reload (sửa code admin thì F5); mở khu bằng tay tạo dữ liệu khởi đầu như game; tua thời gian giờ lùi cả Bảng đơn. Chưa làm: sửa chữ tiếng Anh của file content (`content/i18n/en.json`) trong form.
👉 Bạn cần: chạy `npm run admin`, thử Nội dung game và một save người chơi; duyệt decision 036.

### 2026-10-17 — GĐ14: câu cá dễ giật hơn, giao diện bến câu mới (decision 035, bổ sung)
✅ Đã làm (chủ dự án: "khó giựt quá, giao diện chưa đẹp"): cửa sổ giật 0,9 → 1,5 giây; giật sớm chỉ làm cá giật mình (tha 2 lần); thanh lực chậm hơn; nhịp kéo dễ hơn (vùng xanh to, cá chậm, bắt đầu trong vùng) nhưng xa khơi vẫn thử thách. Giao diện: khung cảnh bến câu (cần, dây, phao, đảo), thanh lực nằm trên dải độ xa, bước 1-2-3, hiệu ứng cắn câu / sắp tuột, thẻ kết quả có tia sáng. Sửa lỗi cũ: sau màn kết quả phím Cách / Enter thôi hoạt động.
🧪 Đã kiểm tra: unit test (giật sớm, trận bắt đầu trong vùng); mô phỏng 3 kiểu người chơi × 3 độ xa × 4 cỡ cá; sandbox: quăng, chờ, giật sớm, cắn câu.
⚠️ Chưa kiểm bằng tay nhịp kéo và thẻ kết quả (khung trình duyệt chạy nền, chỉ ~2 khung hình/giây). Số mới đặt trong `ui/fishingGame.ts` (như trước), chưa đưa vào `content/`.
👉 Bạn cần: chơi thử vài lượt câu (gần bờ và xa khơi), báo nếu còn khó / quá dễ.

### 2026-10-17 — GĐ14: 46 loài mới, lai giống, kiểu bơi theo loài, câu cá ba nhịp, bảng tên, popup (decision 035, chờ duyệt)
✅ Đã làm (chủ dự án yêu cầu a–f, cho tự quyết):
1. Cắt 13 sheet (aquarium-04-fish, farm-02-pigs, garden-04-crops, cloud-05-flowers): 18 cá, 12 heo (kèm ngủ / thức), 8 cây, 8 hoa; 50 icon vật phẩm lấy từ sprite. Content, đơn hàng, chuỗi Anh.
2. Lai giống: `systems/hybrid` + `content/<area>/hybrids.json`; Vườn lai giống ở Garden và Cloud (cây "chỉ lai" khóa tới lần lai đầu), cá hai loài đẻ trứng loài hiếm, 12 heo mới có công thức đột biến; bảo đảm loài nào cũng lai ra được.
3. Aquarium: 10 kiểu bơi theo loài (sứa, bạch tuộc, rùa, đuối, cá ngựa, cá heo, chạch, cá hộp, cá nóc…).
4. Câu cá: quăng chọn độ xa → chờ phao (rỉa giả) → giật → kéo cá; bóng cá, chuỗi câu; cần nghỉ 60 giây.
5. Bảng tên Cloud / Aquarium: chữ đúng vùng, cỡ tự vừa. Dialog: đầu gỗ, nút ✕ góc, thân cuộn; popup vắng mặt thành thẻ theo khu.
🧪 Đã kiểm tra: `npm run check` xanh (105 file, 1.406 test; mới: hybrids, polish035, kiểu bơi, mini-game câu); sandbox riêng 1600×900: lai cà chua thành công (thẻ "Giống mới!"), cá mới bơi trong bể, quăng cần / phao; bảng tên Cloud.
⚠️ Chưa kiểm bằng tay: nhịp kéo cá (khung trình duyệt chạy ẩn nên vòng lặp khung hình bị chậm; có unit test), popup vắng mặt (có test nhóm). Ảnh heo mới nhỏ hơn 512 nên bị phóng (hơi mờ). Màn tải nông trại ở sandbox đứng lâu ở 11% khi khung trình duyệt chạy ẩn (không có lỗi tải ảnh nào; do vòng lặp khung hình bị chậm, không phải do heo mới).
👉 Bạn cần: chơi thử lai giống, câu cá, xem kiểu bơi; duyệt tỉ lệ lai, phí lab, cá Huyền thoại, cần nghỉ 60 giây.

### 2026-10-16 — GĐ14 Aquarium: art sạp hàng (batch aquarium-05-shop)
✅ Đã làm: cắt sheet S (Gemini vẽ lưới 2×2 = 2 phiên bản mỗi sạp → lấy hàng trên): `bld_shop_aquarium` (sạp gỗ trên bến, cấp 1) và `bld_shop_aquarium_sea` (sạp vỏ sò dưới nước, cấp 2–5), canvas 300×380, vẽ rộng 230 px. Sạp gỗ có vùng nền xám kẹt giữa mái và quầy → xoá thêm các lỗ nền kín (sạp vỏ sò giữ bản cắt gốc để không mất lòng quả cầu thuỷ tinh và sỏi). Placeholder: 2 dòng mới vào thẳng production.
🧪 Đã kiểm tra: `npm run check` xanh (1.383 test); ghép thử lên 5 nền; sandbox (bể cấp 4): sạp vỏ sò hiện, bấm mở cửa hàng. Cấp 1 chỉ kiểm bằng ảnh ghép (save sandbox ở cấp 4).
⚠️ `art:process` chỉ chạy cho 2 file này (các ảnh khác trong `art_inbox/` tạm dời ra rồi trả lại) để không xử lý lại các nền đã chỉnh tay.

### 2026-10-16 — GĐ14: chuông thông báo; Aquarium sạp hàng, bấm cá, cá đói, mưa / đêm, trứng nở, cá nhảy vào túi (decision 034, chờ duyệt)
✅ Đã làm (chủ dự án đồng ý 5 đề xuất của 033 + đổi khung gợi ý):
1. **Chuông thông báo** thay khung "việc tiếp theo" ở mọi nơi: nút tròn tím dưới các nút HUD góc phải, huy hiệu đếm việc đang chờ (màu theo việc gấp nhất), bấm mở danh sách mọi thông báo, mỗi dòng có "Đi".
2. Aquarium: sạp hàng trong cảnh (bấm mở cửa hàng); bấm cá → cá giật mình, cá thân nhả tim, rồi mở thẻ; cá đói lên mặt nước đớp; mưa / tuyết gợn mặt nước; đêm có đom đóm và ánh trăng (biển sâu: đốm phát sáng); trứng nở tách vỏ; cá câu được nhảy khỏi nước rồi bay vào túi.
3. Prompt sheet S (sạp hàng + icon chuông) thêm vào `art_inbox/.batch/aquarium-03-fx/PROMPT.md`.
🧪 Đã kiểm tra: xem cuối mục.
👉 Bạn cần: xem chuông ở Farm / Sảnh / các Area; xem Aquarium; tạo ảnh sheet W, S.

### 2026-10-16 — GĐ14 Aquarium: góp ý lượt 2 — drone, cá vẫy đuôi, cá cắn câu, bỏ bảng "Bể cá" (decision 033, chờ duyệt)
✅ Đã làm:
1. Bỏ bảng "Bể cá" trong cảnh (thẻ Bể vẫn mở bằng bảng tên nơi / thẻ "Bể cá").
2. Bỏ dấu "!" trên cần câu: khi câu được, phao (cắt riêng từ ảnh cần câu) giật xuống và cần rung; cấp 1 gợn sóng quanh phao vẽ sẵn, cấp 5 đèn lồng loé sáng.
3. Cá vẫy đuôi thật: thân cá vẽ thành dải 14 đoạn (Phaser Rope) uốn theo sóng, mạnh ở đuôi, nhanh hơn khi bơi nhanh / quay đầu.
4. Drone: cho ăn → drone thức ăn bay tới rắc hạt, cá lao tới khi hạt rơi; thay nước → drone nước đổ nước từ bụng xuống, nước đục tan sau khi đổ. Đang mượn drone Garden / Cloud.
5. Prompt sheet W (2 drone) thêm vào `art_inbox/.batch/aquarium-03-fx/PROMPT.md`.
🧪 Đã kiểm tra: typecheck, lint, test; sandbox 1600×900 (bể cấp 4): cá uốn đuôi, cho ăn có drone + hạt, thay nước có drone + dòng nước, phao giật; không lỗi console. Xem `npm run check` ở cuối phiên.
👉 Bạn cần: xem lại Aquarium; tạo ảnh sheet W (khuyên làm) và F (không bắt buộc).

### 2026-10-16 — GĐ14 Aquarium: cửa hàng, cá bơi sống động, hiệu ứng cho ăn / thay nước (decision 032, chờ duyệt)
✅ Đã làm (chủ dự án yêu cầu):
1. **Cửa hàng Aquarium** (nút "Cửa hàng" trên HUD, lưới dùng chung tông xanh nước): Thức ăn cá 20, Thuốc 100, cá giống Cá Vàng 40 / Cá Rô 50 / Cá Chép 60 (`content/aquarium/balance.json` `shop`, Admin sửa được giá). Hành động `buyShopItem`, sổ cái `AQUARIUM_SHOP`, sự kiện `AQUARIUM_SHOP_BOUGHT`; nhãn loại hàng mới (Thức ăn, Thuốc, Cá giống). Không đổi save.
2. **Cá bơi** (`scene/fishSwim.ts`): tăng / giảm tốc, đi cong, nghiêng thân theo hướng, vẫy đuôi theo tốc độ, quay đầu (thân hẹp rồi lật), nhấp nhô khi nghỉ, thỉnh thoảng lao nhanh và nhả bọt; cá đói bơi gần mặt nước, cá bệnh gần đáy.
3. **Cho ăn**: hạt rơi xuống mặt nước (gợn sóng), chìm lắc lư; cá vừa được cho ăn bơi nhanh tới hạt gần nhất và đớp. **Thay nước**: dòng nước đổ vào, bọt dâng, dải sáng quét ngang, lớp đục tan dần, lấp lánh; cá bơi vui. Đọc từ trạng thái (`fedAt` mới, nước tăng), tắt khi "Giảm chuyển động".
4. Prompt ảnh `art_inbox/.batch/aquarium-03-fx/PROMPT.md` (hạt thức ăn, gợn sóng; 1 lượt Gemini). Tới khi có ảnh, vẽ bằng code.
🧪 Đã kiểm tra: `npm run check` xanh (1.381 test; mới: `aquariumShop.test.ts`, `aquariumSwim.test.ts`); sandbox 1600×900: mua ×10 thức ăn (0 → 10, toast), cho ăn cả bể (hạt rơi, 15 cá lao tới ăn), thay nước 18% → 100% (dòng nước, bọt, đục tan); không lỗi console.
⚠️ Quyết định tự đưa ra: bán cá giống 3 loài Thường (giá cao hơn giá bán cá câu, không có vòng lời); chưa có sạp hàng trong cảnh; dòng nước giữ vẽ bằng code. Sau khi sửa cắt dải sáng theo vùng nước đục, chưa chạy lại thay nước bằng tay (save sandbox nước đã trong).
👉 Bạn cần: xem cửa hàng + hiệu ứng; duyệt giá cá giống; tạo ảnh theo prompt (không bắt buộc).
➡️ Tiếp theo: Adventure.

### 2026-10-16 — GĐ14: HUD dùng chung cho các Area, cửa hàng làm lại (decision 031, chờ duyệt)
✅ Đã làm (chủ dự án yêu cầu, theo `art_inbox/.batch/hud-01/PROMPT.md`):
1. **HUD chung** `ui/components/areaHud.ts` + `_areahud.scss` (bộ tím của Sảnh / Aquarium): viên xu, viên cấp có sao, nút vuông có icon. Garden, Cloud, Aquarium, Adventure dùng chung; bỏ CSS HUD lặp ở 4 file.
2. **Khay dưới một hàng** chia nhóm có nhãn: chọn hạt / hoa (✓ + viền, giá có icon xu, "có n", cuộn ngang) → Chăm sóc → Thu hoạch & gieo (xanh lá) → Mở rộng (nhạt, cuối). Thẻ tắt ghi lý do ngay dưới nhãn. Cloud: khay từ 2 hàng (190 px) còn 1 hàng; thanh tên tầng nâng 26 px để mũi tên không bị che ở 1024 × 640.
3. **Chip thời tiết / lễ hội / thương nhân** một hàng nhỏ; dưới 1280 px và (lễ hội, thương nhân) trong các khu chỉ hiện ký hiệu, rê chuột mở chữ.
4. **Cửa hàng Garden / Cloud**: số dư, nút × ở góc, chỉ lưới cuộn, 4 cột, nhãn loại hàng, tổng tiền trên nút ×1/×10/×50, lý do tắt ghi trên thẻ, chặn bấm lặp 0,4 s (`guardBuy`). **Cửa hàng Farm**: tab + số dư dính trên đầu.
🧪 Đã kiểm tra: `npm run check` xanh (1.372 test, thêm test `guardBuy`, nhãn loại hàng, giá / tồn của thẻ hạt); e2e 14/14 (bản build) xanh; sandbox 1600×900, 1280×720, 1024×640: Garden, Cloud, Aquarium, Adventure, Farm; mua ×10 → số dư và "Đang có" đổi ngay, toast "Đã mua 10 Hạt cỏ", bấm đúp chỉ mua một lần; thu hoạch hết → nút tự tắt kèm lý do; nút × đóng cửa hàng; không lỗi console.
⚠️ Quyết định tự đưa ra: chưa làm lại màn chuẩn bị Adventure (để lượt art Adventure); nhãn nút gieo bỏ "(tên cây)" vì icon đã là hạt đang chọn. Chưa thử được trạng thái "thiếu xu" trong cửa hàng bằng tay (save sandbox đủ tiền) — có test VM.
🛠️ Bổ sung (chủ dự án chọn đổi HUD Farm): thanh trên Farm sang bộ tím chung (viên hồng khi máng trống / trại đầy / heo bệnh), góc phải Ra Sảnh + Menu (Cài đặt trong Menu, Esc vẫn mở), dock thành 5 thẻ kem trên khay trắng; bỏ CSS `.hud-pill`. Test smoke e2e đi qua Menu → Cài đặt. Đã kiểm tra: `npm run check` (1.372 test) và e2e 14/14 xanh; sandbox 1600×900 và 1024×640: một hàng viên, bấm máng / Menu / Ra Sảnh đúng.
👉 Bạn cần: duyệt HUD (cả Farm) + cửa hàng.
➡️ Tiếp theo: Adventure.


### 2026-10-16 — GĐ14 Aquarium: HUD và thanh nút theo ảnh mẫu (decision 030, chờ duyệt)
✅ Đã làm (chủ dự án yêu cầu):
1. **HUD trên** kiểu tím của Sảnh: viên Sobi Coin, viên độ trong nước %, viên cấp có ngôi sao + thanh KN; nút vuông tím có icon Ra Sảnh / Vật phẩm / Menu. Token tím (`$pz-*`, `pz-pill`) chuyển sang `styles/core/_mixins.scss` để Sảnh và Aquarium dùng chung.
2. **Thanh dưới** trắng: ô trạng thái (cá / sức chứa, trứng, thanh nước) + 7 thẻ kem có icon (cá, rong, mây–giọt nước, vỏ sò, rương, san hô, hoa); thẻ tắt mờ và ghi lý do. Gọn ở cửa sổ nhỏ, to hơn từ 1280 px (breakpoint `lg` mới).
3. **9 icon** cắt từ sheet H (ba lô, mây–giọt nước, sao; Gemini vẽ 2 hàng trùng → lấy hàng trên) và sheet I (bỏ bóng xám dưới chân). Bảng "Bể cá" cấp 4–5 dời phải khỏi chip thời tiết / lễ hội.
🧪 Đã kiểm tra: `npm run check` xanh (1.369 test, thêm test HUD); sandbox 1600×900 và 1024×640: HUD hiện đủ, thẻ "Bể cá" mở thẻ Bể, nút Ra Sảnh về Sảnh, thanh dưới vừa cạnh chân dung NPC; không lỗi script.
⚠️ Quyết định tự đưa ra: icon cho từng thẻ (rong = cho ăn, vỏ sò = thu vảy, rương = cá trong túi, san hô = bể, hoa = cho đẻ); không dùng icon quà và sao biển (không có tính năng); cửa sổ nhỏ thì chip thời tiết vẫn che một phần bảng "Bể cá" (vẫn mở được bằng thẻ "Bể cá" và bảng tên nơi).
👉 Bạn cần: duyệt HUD + cảnh Aquarium.
➡️ Tiếp theo: Adventure.

### 2026-10-16 — GĐ14 Aquarium: cảnh theo 5 ảnh mẫu, mỗi cấp bể một nơi (decision 030, chờ duyệt)
✅ Đã làm:
1. **5 nền** từ sheet E1–E5 của `aquarium-01-scene` (đã có từ 13/10): `bg_aquarium` (bể kính trên bến), `bg_aquarium_t2..t5` (hồ đá, đầm san hô, vịnh tàn tích, biển sâu), 1800×900; xoá dấu ✦ watermark Gemini ở góc dưới phải (inpaint).
2. **Sprite** cắt từ sheet A, D: cần câu (`bld_fish_dock`), bảng "Bể cá" trên cọc, bảng hoa ghi tên nơi, ngọc cam, đống ngọc; bỏ dòng `bld_fish_tank` (bể vẽ liền trong nền cấp 1). Placeholder 53 → 50.
3. **Cảnh dựng lại** (`scene/`): mỗi cấp bể một nơi đo trên nền (`AQUARIUM_PLACES`): vùng cá bơi, chỗ trứng / vảy, bảng, cần câu hoặc vùng bấm trên chỗ câu vẽ sẵn (cấp 1, 5), dấu "!" khi câu được; nâng bể thì đổi nơi ngay. Trứng và đống vảy dùng ảnh thật (vảy có số). Cá nhỏ lại (tối đa 0,6). Tên 5 nơi trong bảng chuỗi Việt / Anh.
🛠️ Lỗi tìm thấy khi chạy và đã sửa: nền phủ sai khung ở lần vẽ đầu (camera `worldView` chậm một frame) → cảnh nhớ khung nhìn do `fitCamera` báo.
🧪 Đã kiểm tra: typecheck, lint, test (1.368) xanh; `assets:check` OK; sandbox 1600×900 và 1916×949 (save đang ở bể cấp 4): nền phủ kín, cá bơi, bấm bảng "Bể cá" mở thẻ Bể, bấm cần câu mở Bến câu, "!" cạnh cần câu; 5 cấp kiểm bằng ảnh ghép bố cục lên nền. Ảnh: `art_inbox/.qa/aquarium-review/`.
⚠️ Quyết định tự đưa ra: giữ HUD / thanh nút hiện tại (sheet H, I chưa dùng); loại sheet C (Gà Mái vẽ pixel art); không dùng 8 cá trang trí của sheet F (content có 12 loài riêng); cấp 1–3 có ngọc trang trí trên cát (cấp 4 vẽ sẵn trong nền); cấp 5 chưa có trong content (chờ duyệt số) nhưng nền đã sẵn.
👉 Bạn cần: duyệt cảnh Aquarium; quyết có đổi HUD Aquarium sang kiểu ảnh mẫu (tím–trắng, icon sheet H / I) không; duyệt số cấp bể 5.
➡️ Tiếp theo: HUD Aquarium (nếu duyệt) hoặc Adventure.

### 2026-10-16 — GĐ14: art drone, sạp hàng, vòi tưới theo cấp, cá Aquarium (chờ duyệt)
✅ Đã làm:
1. **Cắt 4 batch** (6 ảnh Gemini của chủ dự án): `drone-01` (2 drone), `extras-01` (2 sạp hàng, vòi tưới cấp 2–5), `aquarium-01-fish` (12 cá), `aquarium-02-items` (vảy, ngọc trai, thức ăn cá, trứng cá, đống vảy, phao). 12 icon cá `ui_item_fish_*` lấy từ sprite cá (K-derive). 13 dòng manifest mới + kích thước canvas; placeholder 80 → 53.
2. Gemini vẽ đảo vòi tưới cấp 3 và 4 so với mô tả → đổi lại khi giao (cấp 3 = đầu xoay bằng đồng, cấp 4 = có bể nước).
3. Sạp Garden bằng art thật to hơn bản vẽ code → thu nhỏ (0,7) và dời sang phải để không đè ô góc dưới.
🧪 Đã kiểm tra: QA không FAIL, `assets:check` OK; Edge ẩn 1600×900: drone art bay ở Garden và Cloud, sạp hai vùng, vòi tưới cấp 3 có art riêng; không lỗi script.
⚠️ Còn lại ở Aquarium: `bld_fish_tank`, `bld_fish_dock`, `bg_aquarium` chờ dựng cảnh theo 5 ảnh mẫu (nền E1–E5 đã có trong `art_inbox/.batch/aquarium-01-scene/`); trứng cá / đống vảy / phao đã có ảnh, chờ cảnh mới dùng.
👉 Bạn cần: duyệt art mới (ảnh chụp đã gửi).
➡️ Tiếp theo: dựng cảnh Aquarium theo ảnh mẫu.

### 2026-10-16 — GĐ14 Garden + Cloud: cửa hàng từng vùng, vườn sống động, HUD Garden mới (decision 029) — chờ duyệt
✅ Đã làm:
1. **Cửa hàng Garden và Cloud**: danh sách hàng + giá trong balance của từng vùng (Admin sửa được giá), hành động `buyShopItem` (sổ cái `GARDEN_SHOP` / `CLOUD_SHOP`, sự kiện `*_SHOP_BOUGHT`), hộp thoại lưới thẻ dùng chung (`ui/components/shopGrid.ts`, nút ×1/×10/×50 luôn nói lý do tắt), nút "Cửa hàng" trên HUD, sạp hàng trong cảnh (vẽ bằng code tới khi có ảnh).
2. **Đề xuất đã được duyệt**: gà và vịt đi dạo quanh ruộng; thu hoạch thì nông sản bay về túi kèm "+n"; cây vừa chín nảy và lấp lánh; mỗi khu phủ màu nhẹ; vòi tưới to dần theo cấp (dùng ảnh từng cấp khi có); HUD Garden tông trắng–tím như Cloud.
3. **Batch `extras-01`** (2 lượt Gemini): 2 sạp hàng, vòi tưới cấp 2–5 (dùng ảnh vòi hiện tại làm mẫu hình dáng).
4. Tách code: `gardenDrone.ts`, `gardenLife.ts`, `gardenShopVm.ts`, `cloudShopVm.ts`, `ui/world/codeStall.ts`.
🧪 Đã kiểm tra: `npm run check` xanh (1.368 test); 14/14 e2e (bản build) xanh; test mới cho cửa hàng (giá, túi, từ chối hàng không bán / số lượng sai / thiếu tiền, sự kiện thế giới, thẻ hàng). Chạy sandbox bằng Edge ẩn 1600×900: thu hoạch → icon bay về túi; mở cửa hàng bằng nút HUD và bằng sạp; nút ×10 tắt đúng khi túi đầy; Cloud có sạp + bảng "Cửa hàng", cửa hàng tông tím; gà / vịt đi trên lối; không lỗi script.
⚠️ Quyết định tự đưa ra: giá hạt giữ như giá hiện tại; phân bón 50, nước tinh khiết 15; không bán potion / nông sản (để Vạc nấu, Máy xay còn ý nghĩa); hiệu ứng thu hoạch / cây chín chỉ ở Garden.
👉 Bạn cần: xem cửa hàng và vườn; tạo ảnh `asset/batches/extras-01.md` và `drone-01.md`.
➡️ Tiếp theo: giao ảnh sạp / vòi / drone khi có; Aquarium.

### 2026-10-16 — GĐ14 Garden + Cloud: góp ý của chủ dự án (khu trồng, gieo/bón theo khu, drone, cảnh) — chờ duyệt
✅ Đã làm (decision 028):
1. **Garden 4 khu × 24 ô**: content `plotsPerZone`, bước mở khu 2–4 có cổng cấp (`LEVEL_TOO_LOW`), vòi tưới thêm cấp 4–5; save không đổi. Thanh "‹ Khu n · tên ›" trên HUD; đổi khu thì ruộng trượt ngang; mua khu mới tự chuyển sang, toast "Đã mở <tên khu>!". Admin có nhãn cho trường mới.
2. **"Gieo kín ô trống" theo khu / tầng đang xem** cho Garden và Cloud (Cloud: cảnh ghi lại tầng, `viewedTier.ts`).
3. **"Bón phân tất cả"** (Garden và Cloud) cho khu / tầng đang xem, dùng hành động bón phân có sẵn; **drone** bay qua từng ô vừa bón (vẽ bằng code tới khi có ảnh; batch `drone-01` đã viết).
4. Cảnh Garden: bỏ hover ô, cây đung đưa, bỏ bảng tên (bong bóng tên khi rê chuột lên công trình), bỏ số trên vòi tưới, vòi phun nước + sương trên ô được tưới tự động.
5. Tách code để giữ ≤ 300 dòng: `gardenField.ts`, `gardenFx.ts`, `gardenZoneVm.ts`, `cloudDrone.ts`, `cloudTierVm.ts`; nền/trời của Cloud chuyển sang `cloudFx.ts`.
🧪 Đã kiểm tra: `npm run check` xanh (1.365 test); 14/14 e2e (bản build) xanh; test mới: mở khu theo cấp, 4 khu / vòi tưới 96 ô, gieo / bón chỉ trong khu (Garden) và tầng (Cloud), thanh khu. Chạy sandbox bằng Edge ẩn 1600×900: mua khu 2 → ruộng trượt sang, gieo kín đúng 24 ô của khu 2, về khu 1 (trượt), thu hoạch, gieo, bón phân tất cả → drone bay qua từng ô; Cloud: bón phân tất cả → drone; không lỗi script.
⚠️ Quyết định tự đưa ra: khu mới mở trọn 24 ô một lần (như tầng mây); số giá / cấp đề xuất (xem decision 028); tưới / thu hoạch vẫn cho cả vườn; khu kế tiếp chỉ xem được khi khu cuối đã đầy (như Cloud); toast có thể che thanh khu vài giây.
👉 Bạn cần: duyệt Garden (khu, drone, vòi phun) và Cloud (nút bón phân); duyệt số khu / vòi tưới; tạo ảnh `asset/batches/drone-01.md` (1 lượt Gemini).
➡️ Tiếp theo: cắt `drone-01` khi có ảnh; Aquarium.

### 2026-10-16 — GĐ14 Garden: cảnh dựng lại theo ảnh mẫu (decision 027, chờ duyệt)
✅ Đã làm:
1. **Nền `bg_garden`** (sheet E của `garden-01-scene`, 1449×720 → 1812×900), phủ màn hình theo khung nhìn như Cloud; trời tô màu chỉ hiện khi ảnh chưa tải.
2. **Bố cục đo trên nền**: ruộng 4 × 6 ô trên bãi cỏ trong lối đi (ô / cây tỉ lệ 0,86); Máy xay góc trên trái, Thùng ủ bãi cỏ tròn dưới trái, Vòi tưới bên phải. Nhãn: bảng gỗ trên cọc `prop_garden_sign` (cắt từ sheet L của `garden-01-scene`, dòng manifest mới) cho Máy xay / Vòi tưới; "Thùng ủ" viết lên tấm bảng trống vẽ sẵn trong nền, bấm vào bảng mở Thùng ủ.
3. Rê chuột: ô đất nhấc 3 px + phóng nhẹ, công trình và bảng phóng nhẹ (tắt khi "Giảm chuyển động"). Ảnh nạp muộn được trỏ lại (như Cloud).
🛠️ Lỗi tích hợp tìm thấy và đã sửa: dev server (Vite) sập với EBUSY khi chủ dự án đang tải ảnh Gemini vào `art_inbox/` (file `.crdownload` bị khóa) → `vite.config.ts` bỏ theo dõi `art_inbox/` và `asset/`.
🧪 Đã kiểm tra: `npm run check` xanh (1.361 test); e2e Garden + display (bản build) xanh; sandbox với save cuối game ở 1600×900 và 1916×949: nền phủ kín, bấm Máy xay / bảng "Thùng ủ" mở đúng hộp thoại, Esc đóng. Ảnh: `art_inbox/.qa/garden-review/garden_v2_*.jpg`.
⚠️ Quyết định tự đưa ra: 4 hàng ô thay vì 2 như ảnh mẫu (Garden có 24 ô); nhãn Thùng ủ dùng bảng vẽ sẵn trong nền để không chồng hai bảng; HUD Garden chưa đổi.
🛠️ Sửa theo góp ý: cây lệch xuống so với lòng đất (gốc đè lên khung gỗ trước). Đo trên ảnh: lòng đất của `plot_soil` ở giữa canvas, ụ đất của cây ở sát đáy canvas → đáy cây đặt thấp hơn tâm ô 16 px ảnh (`cropBaseY`, trước là 32 px).
👉 Bạn cần: duyệt cảnh Garden.
➡️ Tiếp theo: Aquarium (cắt `aquarium-01-fish`, `aquarium-02-items` khi có ảnh; dựng cảnh theo 5 ảnh mẫu).

### 2026-10-16 — GĐ14 Garden: 38 sprite vào game; soạn batch Aquarium (chờ duyệt / chờ ảnh)
✅ Đã làm:
1. **Cắt `garden-01..03`** (7 ảnh Gemini của chủ dự án): 38 file → `public/assets/`, status `production` (placeholder 118 → 80). Gemini vẽ sai lưới ở 2 sheet: S thành 3×3 (thừa 2 gói lặp) → bỏ hàng dưới của sheet rồi cắt 2×3; L thành 2×3 (vẽ 2 bộ trùng) → cắt theo lưới thật, lấy bộ trên. Không cần vẽ lại.
2. QA: không FAIL; WARN viền mềm ở cây thân mảnh (như Cloud, chấp nhận), vòi tưới có giọt nước tách rời (có chủ ý). Chạy game (sandbox, save cuối game): Garden hiện đủ Máy xay / Thùng ủ / Vòi tưới / luống / cây các giai đoạn / gói hạt, cây đứng giữa luống; không lỗi console. Ảnh: `art_inbox/.qa/garden-review/garden_v1.jpg`.
3. **Batch Aquarium** (3 lượt Gemini): `aquarium-01-fish` (12 loài cá theo content, 2 sheet 2×3; view mới `fish`), `aquarium-02-items` (vảy, ngọc trai, thức ăn cá + trứng cá, đống vảy, phao). Icon cá sẽ K-derive từ sprite cá.
🔎 Phát hiện: `art_inbox/.batch/garden-01-scene/` và `aquarium-01-scene/` (13/10, soạn tay, chưa có JSON / chưa ghi PROGRESS) có ảnh mẫu bố cục của chủ dự án và ảnh đã render: nền vườn (E), nhà xay / thùng gỗ / vòi bơm kiểu khác, bảng tên, Bác Vịt Cẩn, rau (có "Cà tím" thay "Cỏ"); Aquarium có 5 nền E1–E5 (bể kính vẽ liền trong nền), bảng gỗ, cần câu, icon, Gà Mái, 8 cá trang trí (không phải 12 loài trong content).
⚠️ Quyết định tự đưa ra: dùng bộ `garden-01..03` cho 38 dòng manifest (chủ dự án vừa render theo yêu cầu); chưa đụng cảnh Garden (vẫn vẽ nền bằng code) và chưa dùng bộ `garden-01-scene` vì hai bộ khác nhau về công trình và cây (cà tím ≠ cỏ trong content).
👉 Bạn cần: duyệt Garden; chọn hướng dựng cảnh theo ảnh mẫu; render `aquarium-01-fish.md`, `aquarium-02-items.md`.
➡️ Tiếp theo: dựng cảnh Garden theo ảnh mẫu (nền `bg_garden` từ E.png) nếu được duyệt; cắt batch Aquarium khi có ảnh.

### 2026-10-16 — GĐ14 Garden: viết batch garden-01..03 (chờ chủ dự án tạo ảnh)
✅ Đã làm:
1. Commit tài liệu đang dở (kế hoạch art Aquarium, First Guardians, decision 026, skill `image-to-prompt`, ảnh tham khảo Adventure); viết lại phần "Trạng thái hiện tại" (đầu file đã cũ: còn ghi nhánh GĐ13).
2. **3 batch Garden, 38 asset, 7 lượt Gemini**: `garden-01-crops` (5 cây × 4 giai đoạn, 3 sheet), `garden-02-items` (5 gói hạt + phân bón, 5 nông sản + thức ăn cao cấp), `garden-03-world` (3 ô đất cùng tỉ lệ; Vòi tưới, Máy xay, Thùng ủ). Đã `prep`, file đính kèm nằm trong `art_inbox/.batch/garden-0*/`.
3. Skill `image-to-asset`: view mới `stages_crop` (giai đoạn "chín" cho cây trồng, thay "nở hoa"), `building_grass` (công trình đứng trên cỏ; `building` vẫn là mảng mây của Cloud), `plot` (luống đất không đế); gợi ý `game: true` cho ảnh cắt từ art Farm (dùng hình dáng + chất liệu, cùng phong cách) thay câu "bỏ qua phong cách". Prompt Cloud không đổi.
⚠️ Quyết định tự đưa ra: gói hạt Garden cùng dáng gói hạt Cloud; luống đất theo luống rau trong ảnh môi trường Farm (khung gỗ thấp); Máy xay là nhà xay có cối đá (khác cối xay gió Farm); Thùng ủ là thùng gỗ nan; thức ăn cao cấp là bao tải buộc ruy băng vàng, có bắp + cà rốt. Garden chưa có ảnh mẫu bố cục và nền vẫn vẽ bằng code: batch này không có `bg_garden`.
👉 Bạn cần: tạo 7 ảnh theo `asset/batches/garden-01-crops.md`, `garden-02-items.md`, `garden-03-world.md`, lưu đúng tên (`C1.png`, `S.png`, `L.png`…) vào thư mục làm việc; nếu muốn Garden làm lại cảnh như Cloud / Sảnh thì gửi ảnh mẫu bố cục.
➡️ Tiếp theo: `batch.mjs cut garden-0*` → chọn → `deliver` → `art:process` → chạy game, chụp Garden → chờ duyệt.

### 2026-10-13 — GĐ14 Aquarium: kế hoạch art + bộ prompt (chờ duyệt, chưa tạo ảnh)
✅ Đã làm: `asset/AQUARIUM_ART_PLAN.md` — định hướng art, 4 cấp môi trường gắn 4 cấp bể có sẵn (Bể Kính Bên Bến / Hồ Đá Ven Bờ / Đầm San Hô Sinh Thái / Vịnh Ngọc Trai Cổ), layout 1800×900 chung, danh sách asset P0–P2, prompt Gemini (concept, mock từng cấp, sửa mock thành nền, sheet cá / vật / icon / tiền cảnh / NPC), quy trình.
✅ Bổ sung: mục 5.2 tách thành prompt riêng cho từng cấp (prompt concept 5.1 gộp mọi vùng vào một ảnh); mực nước giữ 28% ở mọi cấp.
✅ Chủ dự án chốt **cấp bể 5 "Đại Dương Sâu"** (decision 026): tài liệu đổi thành 5 cấp, thêm prompt mock T5, tiền cảnh AQ-FG5, sứa trang trí. Số của cấp 5 (20 cá; 20.000 + 40 vảy + 5 ngọc trai + 8 bánh răng cổ; nước ×0,5) chờ duyệt, **chưa sửa content**.
✅ T5 sửa theo góp ý: chìm hẳn dưới nước, hùng vĩ hơn (cá voi, manta, hẻm vực nhiều lớp); chỗ câu là dây câu thả từ trên (`bld_fish_line_deep`, thêm vào sheet AQ-W1); prompt T5 có cách A (sửa từ mock v1) và cách B (vẽ mới).
👉 Bạn cần: duyệt số cấp 5; chốt các điểm còn lại ở §0 (khung 2:1, dòng manifest mới, ảnh `npc_fisher`, sinh vật trang trí).
➡️ Tiếp theo: tạo concept + mock T1–T4, rồi T5 (đính kèm mock T4) → duyệt → viết batch `aquarium-01..05`; thêm dòng cấp 5 vào `balance.json` sau khi số được duyệt.

### 2026-10-13 — GĐ14 Sảnh: art world-01-scene vào game, bỏ nhân vật ở Sảnh (chờ duyệt)
✅ Đã làm:
1. **Cắt batch `world-01-scene`** (9 ảnh Gemini của chủ dự án): 31 file → `public/assets/`, status `production`. Sheet P Gemini vẽ 4×2 (thay 2×4), sheet H vẽ 2 bộ trùng → cắt theo lưới thật, lấy bộ trên; không cần vẽ lại. `bg_plaza` 1511×704 → 1932×900.
2. **Bố cục đo lại trên nền thật** (đường đi lệch ảnh mẫu một chút): 5 cổng, nhà, đài phun nước, cây, bụi, đèn, ghế, bồn hoa; bảng tên 160 px với icon khu vực; Bảng đơn hàng cạnh quảng trường; tia nước đài phun ở đỉnh tượng mây.
3. **Bỏ nhân vật ở Sảnh** (yêu cầu của chủ dự án, decision 025): bấm vào công trình / bảng tên là vào khu; rê chuột: công trình phóng nhẹ, bảng nảy, gợi ý hiện ngay trên công trình (tên hoặc điều kiện mở); khu khóa: tối + ổ khóa + hiệu ứng từ chối. Thanh khu vực chỉ hiện khi Sảnh đã vẽ xong. Cài đặt: bỏ chọn nhân vật, phím chỉ còn Túi đồ / Codex / Menu. Gợi ý hướng dẫn "Vào Chuồng heo (phím E)" → "Bấm vào Chuồng heo để bắt đầu". Xóa code đi bộ của Sảnh; save không đổi.
🛠️ Lỗi tìm thấy và đã sửa: bấm thanh khu vực khi game còn tải ảnh làm Farm tải trùng texture ("Texture key already in use") → thanh chỉ hiện khi Sảnh sẵn sàng.
🧪 Đã kiểm tra: `npm run check` xanh (1.361 test); 14/14 e2e (Electron, bản build) xanh; chụp Sảnh 1837×856 và 1600×900, rê chuột lên cổng mở / cổng khóa.
⚠️ Quyết định tự đưa ra (chủ dự án cho tự quyết HUD): giữ HUD như decision 024; trường đi bộ của layout (`walkArea`, `spawn`, `solid`…) để lại vì Admin còn ghi; `ui_icon_lock` vẫn là placeholder (batch `plaza-01-icons`).
👉 Bạn cần: xem Sảnh trong game; duyệt.
➡️ Tiếp theo: Garden (`garden-01..03`).

### 2026-10-13 — GĐ14 Sảnh: bố cục và HUD theo ảnh mẫu, batch world-01-scene (chờ chủ dự án tạo ảnh)
✅ Đã làm:
1. **Ảnh mẫu** `art_inbox/.batch/world-01-scene/sobi-world-lobby.png` → `asset/reference/sobi_world/plaza_layout_mock.png` (CONTENT, đăng ký trong reference-registry). Decision 024.
2. **Bố cục Sảnh** (`content/plaza/layout.json`) đo lại trên ảnh mẫu: khung 1932 × 900, 5 cổng, nhà, đài phun nước, cây, bụi, đèn, ghế, bồn hoa, đá, đường đất, quảng trường, biển. Bảng đơn hàng đặt cạnh quảng trường (ảnh mẫu không có).
3. **Cảnh**: nền vẽ sẵn (`backdrop`, chỉ bật khi `bg_plaza` có ảnh thật, ngoài khung tô màu trời / mây), `fallback` cho từng vật (art cũ tới khi art mới về), `paintedGround` (thuyền, vỏ sò chỉ vẽ khi chưa có nền); bảng tên có chỗ cho icon khu vực.
4. **HUD Sảnh** theo ảnh mẫu: thẻ hồ sơ + Sobi Coin, Ngọc, thanh Cấp thế giới có sao; nút Sảnh / Bộ sưu tập / Menu / Vật phẩm; thanh 5 khu vực (đi thẳng tới khu đã mở, khu khóa báo lý do); logo Sobi World. Chip thời tiết dời xuống dưới thẻ hồ sơ.
5. **Batch `world-01-scene`** (`asset/batches/world-01-scene.json` + `.md`, file đính kèm có sẵn trong `art_inbox/.batch/world-01-scene/`): E (nền, sửa ảnh mẫu), A (cổng Adventure, bể cá, đài phun nước), B (nhà, cây đậu thần), F (vườn hoa, trại heo), P (8 đồ trang trí), D (bảng tên, logo, sao cấp), H (4 icon HUD), I (5 icon khu vực), C (linh vật Sobi). 23 dòng manifest mới (placeholder) + kích thước canvas.
🧪 Đã kiểm tra: `npm run check` xanh; 13/13 e2e (Electron, bản build) xanh; chụp Sảnh ở 1837×856 và 1600×900 (art cũ, chưa có nền mới).
⚠️ Quyết định tự đưa ra: bỏ nút "Bản đồ" (đang tắt) và thêm "Bộ sưu tập" như ảnh mẫu; không làm nút "quay lại" và "+" cạnh Ngọc (không có tính năng); thanh khu vực cho đi thẳng tới khu đã mở.
👉 Bạn cần: tạo 9 ảnh Gemini theo `asset/batches/world-01-scene.md`, lưu vào `art_inbox/.batch/world-01-scene/` đúng tên (`E.png`, `A.png`, …); duyệt hướng HUD / thanh khu vực.
➡️ Tiếp theo: `batch.mjs cut world-01-scene` → chọn → `deliver` → `art:process`, chỉnh chỗ chữ trên bảng tên / tia nước đài phun theo art thật, chụp duyệt.

### 2026-10-12 — GĐ14 Cloud: sửa theo góp ý (hoa, ô mây, hover, chim bắt sâu, màu UI) — chờ duyệt
✅ Đã làm:
1. **Hoa nằm đúng lòng đất**: đo trên ảnh — lòng đất của `plot_cloud` cao hơn tâm ô 10,6 px, gốc hoa cách đáy canvas 6 px → `flowerOffsetY` = +1 (trước là +32: lệch xuống ~38 px).
2. **Hoa đung đưa**: xoay quanh gốc, biên độ theo giai đoạn (mầm 1,6°, đang lớn 2,6°, nở 3,4°, héo 1°), mỗi cây một nhịp, cơn gió chung chậm; hoa nở vẫn "thở".
3. **Ô mây trắng**: viền vàng là khe trong suốt giữa đám mây và một vòng viền rời (sót từ bóng khi cắt) → xoá vòng viền (morphological opening) trong `plot_cloud.png`. Hover ô: nhấc 3 px + sáng hơn 7% (không quầng vàng). Ô chưa mở: xanh xám nhạt, hơi trong (thay xám đậm).
4. **Hover công trình riêng từng loại** (bỏ glow): suối bắn giọt nước, vạc nảy nhẹ + sủi bong bóng (lặp khi giữ chuột; rê vào bảng gỗ cũng vậy); bảng gỗ và nút tầng phóng nhẹ.
5. **Chim mây** (`scene/cloudBird.ts`): nghỉ lơ lửng 4,5–9 s rồi bay đường cong tới điểm ngẫu nhiên trên đảo hoặc về chỗ đậu, quay đầu theo hướng bay, vỗ cánh nhanh khi bay. **Sâu trang trí** (vẽ bằng code, không gameplay, không save): 9–18 s một lần, tối đa 2 con, trên cây đang lớn / đã nở; chim chờ ~2,5 s rồi lần lượt bay tới mổ; sâu biến mất khi hoa được hái hoặc đổi tầng.
6. **Màu UI dịu**: HUD trên (xu, nước, cấp, nút) nền trắng–tím nhạt chữ tím đậm; thanh dưới và 5 nút pastel chữ đậm, bỏ quầng vàng khi hover.
🧪 Đã kiểm tra: `npm run check` xanh (1.374 test, guard OK); Edge ẩn 1916×949 với save cuối game: tầng cao → tầng 1, phóng to ô (gốc hoa trong đất), hover ô / suối / vạc, quan sát chim 45 s (dò màu thấy sâu ở khung 40–42, chim tới khung 43, sâu biến mất khung 44), bật "Giảm chuyển động" → 2 khung cách 1,5 s giống hệt; không lỗi console. Ảnh: `art_inbox/.qa/cloud-review/v3/final/`.
⚠️ Quyết định tự đưa ra: sâu chỉ trang trí (không hại cây, không đổi gameplay/save — freeze); sprite sâu, giọt nước, bong bóng vẽ bằng code (không cần batch Gemini).
👉 Bạn cần: duyệt lại màn Cloud.

### 2026-10-12 — GĐ14 Cloud: cắt batch cloud-04, cảnh theo nền thật, hiệu ứng (chờ duyệt)
✅ Đã làm:
1. **Cắt `cloud-04-scene`** (3 ảnh Gemini của chủ dự án; `C.png` lưu nhầm ở `cloud-03-world`, đã chuyển): `bg_cloud` (nền đảo sửa từ ảnh mẫu, 1453×720 → 1816×900, phóng ×1,25), `prop_sign_plank`, `prop_title_banner`, `ui_btn_tier_up/down`, `prop_cloud_bird`, `prop_npc_alchemist` → `public/assets/`, status `production`. `cut-sheet.mjs` bỏ vạch chia khung do model vẽ; dấu ✦ của Gemini nằm ngoài vật thể nên không vào sprite. Kích thước khung chỉnh theo tỉ lệ art thật (bảng 300×110, băng rôn 520×198, cú 240×300). Bác Cú Giả Kim dùng ảnh cú (`npcs.json` `artId`).
2. **Bố cục theo nền thật** (nền = ảnh mẫu thu nhỏ 0,815 → toạ độ đo trực tiếp): lưới 5×3, suối / vạc trên 2 thảm cỏ, bảng gỗ, băng rôn tên tầng tự co cho vừa, nút tầng hai bên, nhãn số là viên tròn viền trắng.
3. **Hiệu ứng** (tắt hết khi "Giảm chuyển động"): mây nhỏ trôi qua trời mỗi đám một tốc độ; chim mây bay lơ lửng, đung đưa, vỗ cánh; băng rôn và nút tầng nổi nhẹ lệch nhịp; vạc phồng nhẹ khi đang nấu; hoa nở "thở" như cũ. Rê chuột: ô hoa sáng viền vàng + nhấc 4 px, suối / vạc / bảng / nút sáng + phóng 5%, thẻ hoa và nút ở thanh dưới có quầng ấm. Chuyển tầng: ô hoa trôi lên / xuống và mờ, dải mây mềm (blur) che rồi tách ra, nền trời dịch nhẹ (parallax), tên tầng bật lên. Cú nhún nhảy trong khung chân dung.
4. Tách cảnh cho đúng guard (≤ 300 dòng): `cloudFx.ts`, `cloudTierBar.ts`, `cloudBuildings.ts`.
🛠️ Lỗi tìm thấy và đã sửa: Esc đóng hộp thoại của Area (Cloud, Garden, Aquarium…) lại mở luôn Cài đặt (hotkey chỉ thấy hộp thoại của Farm) → `app.ts` `dialogOpen` nhận mọi `.c-dialog`; tên tầng co sai khi đang tween.
🧪 Đã kiểm tra: `npm run check` xanh (1.374 test, guard OK); chạy game bằng Edge ẩn 1916×949 với save cuối game: tầng 8 → chuyển cảnh → tầng 1 → tầng 9 (khóa, thông báo cấp / giá, nút lên ẩn), rê chuột ô / nút, bấm bảng "Suối mây" mở hộp thoại, Esc chỉ đóng hộp thoại; không lỗi console, không 404. Ảnh: `art_inbox/.qa/cloud-review/v2/`.
⚠️ Còn lại: nền là ảnh phóng ×1,25 (hơi mềm); 9 tầng cao dùng chung nền + màu phủ (đề xuất nền riêng từng tầng); HUD chung chưa đổi theo mẫu.
👉 Bạn cần: duyệt ảnh Cloud (tầng 1, tầng cao, khi chuyển tầng).
➡️ Tiếp theo: sau khi duyệt → HUD mới theo mẫu hoặc Garden.

### 2026-10-12 — GĐ14 Cloud: làm lại cảnh theo ảnh mẫu + 10 tầng mây (decision 023)
✅ Đã làm: chủ dự án không duyệt màn Cloud (bố cục placeholder: khối trắng, trời phẳng, nhãn chữ trần) và gửi ảnh mẫu bố cục; yêu cầu thêm tầng mây.
1. **10 tầng mây × 15 ô** (mở theo cấp + vàng, chỉ thêm ô): content `plotsPerTier` + `plotExpansions.level`, `nextExpansion` trả `tier` / `level`, `buyPlots` chặn `LEVEL_TOO_LOW`, toast "Đã mở <tầng>!", **save Cloud v2** (18 ô cũ → mở trọn tầng 2), Admin có nhãn cho trường mới, chuỗi Việt / Anh cho 10 tên tầng.
2. **Cảnh mới theo mẫu**: nền vẽ phủ kín màn hình rộng, lưới 5×3, suối / vạc bên trái, bảng gỗ nhãn, băng rôn tên tầng + nút lên / xuống, chim mây; thanh dưới hiện hình hoa, nút màu, icon không còn bị vỡ điểm ảnh. Sửa thêm: ảnh nạp muộn không còn kẹt ở ô vuông dự phòng.
3. **Batch `cloud-04-scene`** (3 lượt Gemini): nền sạch sửa từ ảnh mẫu, bảng / băng rôn / nút, chim + Cú Giả Kim; `batch.mjs` hỗ trợ sheet "sửa ảnh" và gợi ý "giống y kiểu dáng". Ảnh mẫu lưu ở `asset/reference/sobi_cloud/cloud_layout_mock.png`.
🧪 Đã kiểm tra: `npm run check` xanh (1.374 test, thêm 4 test tầng mây + migration); chụp màn Cloud 1916×949 bằng Edge chạy ẩn với save cuối game (save được nâng v2, mở tới tầng 8, hiển thị đúng; phần trang trí còn placeholder).
⚠️ Lưu ý: bot kinh tế mở tới tầng 8 trong 45 ngày → cần chơi thử, chỉnh giá ở Admin nếu quá nhanh. Nền hiện là placeholder cho tới khi có ảnh Gemini.
👉 Bạn cần: tạo 3 ảnh theo `asset/batches/cloud-04-scene.md` (nên dùng Google AI Studio để không có watermark), rồi báo "cắt batch cloud-04".
➡️ Tiếp theo: cắt → đặt nền, căn lại vị trí theo nền thật → chụp lại → duyệt → Garden.

### 2026-10-12 — GĐ14 Cloud: 43/44 asset art thật (chờ duyệt)
✅ Đã làm: chủ dự án tạo 8 sheet Gemini theo `asset/batches/cloud-0*.md`; agent cắt (`batch.mjs cut`, cả 8 sheet khớp lưới), duyệt bảng ứng viên, giao 43 asset, `art:process` (status `production`), chạy game bằng save cuối game (`dev:rich-save` + `dev:sandbox`): vườn mây, suối, vạc, 6 gói hạt, icon hoa / potion trong Kho hiển thị đúng, không lỗi console.
🧪 Đã kiểm tra: `npm run check` xanh (1.370 test), `assets:check` OK, `qa.mjs` không FAIL (T8 viền mờ ở cây thân mảnh do thu nhỏ ~0,5×: chấp nhận).
⚠️ Chưa nhận: `bg_cloud` — ảnh Gemini có watermark ✦ hiển thị ở góc dưới phải, agent không tự xóa watermark → cần tạo lại (Google AI Studio) hoặc chủ dự án quyết; CloudScene vẫn tô trời bằng code (nối ảnh sau). Hoa lệch nhẹ phong cách: nét mảnh và nhạt hơn bộ Farm (nội dung, giai đoạn, tỉ lệ đúng) → chờ chủ dự án quyết giữ hay vẽ lại.
👉 Bạn cần: duyệt ảnh chụp Cloud; chọn giữ hoa hay vẽ lại; tạo lại nền trời.
➡️ Tiếp theo: sau khi duyệt → Garden (`garden-01..03`).

### 2026-10-12 — GĐ14: dựng quy trình art (skill + kế hoạch batch), Cloud sẵn sàng để vẽ
✅ Đã làm (decision 022): chủ dự án chốt **phong cách chuẩn = Sobi Farm**, **Area đầu tiên = Cloud**; nguồn ảnh = Gemini bản miễn phí do chủ dự án chạy (phiên agent không có model ảnh, không mua API).
1. **Skill `image-to-asset` cho Sobi World**: backend **G** (`workflows/batch.md`): `scripts/batch.mjs` (`list` / `prep` / `cut` / `deliver`) sinh prompt + bảng phong cách + ảnh gợi ý, cắt sheet, ra ảnh duyệt; `scripts/cut-sheet.mjs` tách nền xám phẳng, chia lưới, cắt từng asset, giữ chung tỉ lệ cho các giai đoạn của cây (`fit shared`), có dự phòng cho vật thể nhiều mảnh; `references/families.md` (canvas, hướng nhìn, backend từng nhóm id), `references/style-boards.json` (bảng phong cách từ art Farm, khối prompt). `ref-check.mjs` quét thư mục con; registry thêm lớp `CONTENT` (mock-up Sobi World chỉ gợi ý hình dáng).
2. **Kế hoạch 162 placeholder** → 17 batch, khoảng 39 lượt Gemini (`asset/batches/README.md`), cùng danh sách việc ngoài manifest (NPC, icon thời tiết / công nghệ / tính trạng, VFX, âm thanh). **Cloud**: 3 batch đã viết và `prep` (`cloud-01-flowers` 24, `cloud-02-items` 16, `cloud-03-world` 4: 8 lượt Gemini).
3. **Ảnh tham khảo** gom về `asset/reference/<area>/` (+ README): đổi tên 5 ảnh Cloud theo nội dung, bỏ `docs/reference-assets/` (bản trùng).
🛠️ Lỗi tích hợp tìm thấy và đã sửa: lần dời thư mục `asset/*/sobi_farm/` trước đây làm hỏng đường dẫn của `cut-reference`, `cut-buildings`, `cut-seasons`, `cut-season-fx`, trang Nguồn art của Admin (`scripts/admin/artFiles.ts`, `tools/admin/assets.ts`) và `resolve.mjs` của skill.
🧪 Đã kiểm tra: `npm run check` xanh (1.370 test); `ref-check` "style profile current"; `cut-sheet` / `batch cut` chạy thử trên sheet giả (2×6, 2×4, vật thể nhiều mảnh, lưới sai báo lỗi đúng) rồi xóa dữ liệu thử.
⚠️ Quyết định tự đưa ra: ngoại hình 6 hoa (spec không tả; màu theo placeholder), potion xanh lá / hồng / tím theo `ASSET_TODO`, nước tinh khiết là lọ giọt nước (khác dáng potion), công trình Cloud đứng trên mảng mây thay cỏ; animation làm bằng code, không vẽ nhiều khung. `bg_cloud` có trong manifest nhưng CloudScene vẫn tô trời bằng code: nối ảnh sau khi được duyệt.
👉 Bạn cần: tạo 8 ảnh theo `asset/batches/cloud-0*.md` (thư mục làm việc `art_inbox/.batch/<batch>/`), lưu đúng tên; rồi bảo mình "cắt batch cloud".
➡️ Tiếp theo: cắt → chọn → `art:process` → chạy game, chụp Cloud → chờ duyệt → Garden.

### 2026-10-11 — GĐ14 bắt đầu: phần code (art chờ chủ dự án)
✅ Đã làm: chủ dự án chọn "làm phần code, art chờ bạn" vì phiên agent không có model tạo ảnh / âm thanh (162 asset còn `placeholder`, skill `image-to-asset` ở trạng thái BLOCKED cho backend X).
1. **Hiệu ứng đòn trong trận Adventure** (`areas/adventure/ui/battleFx.ts`, SCSS `adventure-hit/heal/ko`): so máu từng đơn vị với lần vẽ trước → rung + nháy đỏ khi trúng đòn, vòng sáng khi hồi máu, mờ dần khi gục. Chỉ là trình bày; test `tests/unit/battleFx.test.ts`.
2. **Màn mờ khi đổi nơi** Sảnh ↔ Area (`ui/components/placeVeil.ts`, gọi từ `setPlace`): kem nhạt tan trong 0,45 giây; tắt khi giảm chuyển động.
🧪 `npm run check` xanh (1.370 test; `saveFiles` "rotation keeps the newest 5" từng đỏ một lần do EPERM của Windows khi đổi tên file, chạy lại thì qua: không liên quan).
⚠️ Chưa làm (cần chủ dự án / model ảnh): toàn bộ 162 asset placeholder, nhạc nền từng Area, âm thanh riêng; chưa làm animation trứng nở, toast "lễ hội bắt đầu / Thương nhân đến", dòng lễ hội trong màn vắng mặt; `assets:release` chưa qua. Chưa chụp màn hình để duyệt (quy tắc: duyệt từng Area).
👉 Bạn cần: cho biết nguồn art (tự tạo theo brief, hay cấp model ảnh cho phiên sau); mình sẽ soạn brief theo từng Area từ `ASSET_TODO.md`.

### 2026-10-11 — GĐ13 hoàn thành: tích hợp, nghiệm thu, freeze (chờ duyệt)
✅ Đã làm (8 việc của prompt GĐ13; danh sách nghiệm thu đầy đủ ở `docs/ACCEPTANCE.md`, freeze ở `docs/decisions/021-gameplay-freeze.md`):
1. **Danh sách nghiệm thu** từng Area (GĐ1–GĐ12) và 13 hệ thống chung, mỗi mục có cách kiểm và kết quả; thêm `tests/scripts/acceptance.test.ts` (bot chơi 40 ngày qua đủ Farm → Garden → Aquarium → Cloud → Adventure + đơn, mục tiêu, Codex, lễ hội, Thương nhân; 9 khẳng định).
2. **UI chức năng**: rà mã mọi nút tắt: đều đi qua dry-run và hiện lý do; sửa nút khẩu phần hết hàng. Lướt 12 màn hình của Menu bằng tiếng Anh ở cỡ chữ lớn nhất: không vỡ bố cục.
3. **Trợ năng** (`settings.json`, theo máy, không vào save): cỡ chữ Vừa / Lớn / Rất lớn (gốc `rem`), màu **dễ nhìn** (xanh dương – cam thay xanh lá – đỏ, độ hiếm tương phản cao, viền và vòng focus đậm; màu ngữ nghĩa đổi sang biến CSS), **tắt rung màn hình** (chỉ bỏ rung, giữ VFX / âm thanh); giảm chuyển động có từ trước. `<html lang>` theo ngôn ngữ.
4. **Ngôn ngữ Việt / Anh** chọn trong Cài đặt: bảng chuỗi tiếng Anh (`src/i18n/en/`, ~1.700 dòng, kiểu bắt buộc cùng khóa với `vi.ts`), chữ trong `content/*.json` (tên 75 giống heo, NPC, kỹ năng, cá, hoa, lễ hội… 413 chữ) dịch qua `content/i18n/en.json` (khóa theo id, hook `setContentLocalizer` trong `loadContent`); đổi ngôn ngữ lưu save rồi tải lại màn hình. Test chặn thiếu / thừa khóa, sai `{tham_số}`, lẫn chữ Việt.
5. **Hiệu năng**: `npm run perf:catchup` (thế giới 45 ngày, 5 Area): một bước 1 giây của game **0,11 ms**, bù 30 ngày **0,45 giây**, 1 ngày 16 ms, save 57 KB; FPS trên Electron (build thật): Sảnh **54**, Nông trại **60** (`tests/e2e/perf.spec.ts`). Không cần tối ưu.
6. **Rà tài nguyên chết và save**: `npm run items:audit`: 67 vật phẩm, 0 dưới 2 công dụng. `tests/unit/saveVersions.test.ts`: save v1, v7 (Sobi Farm) và v8, v9, v10 (save dev thật, thêm vào `tests/fixtures/`) đều mở được, giữ ví và heo, ghi → đọc lại đúng, chơi tiếp 30 ngày không lỗi; save bản mới hơn bị từ chối.
7. **Chơi thử bằng máy**: `sim:week` 60 ngày nhiều seed; `npm run test:e2e` 13/13 (thêm `display` và `perf`); `npm run dist:win` + `verify:build` + `verify:installer` (`release/SobiWorld-Setup-0.13.0.exe`); xem tay trong trình duyệt bằng save cuối game (`npm run dev:rich-save`): màn "vắng mặt", 12 màn Menu, cỡ chữ, màu dễ nhìn, tiếng Anh.
8. **Freeze** (decision 021): ghi những gì đóng băng, những gì còn được làm, và 1 số chờ chốt.
🛠️ Lỗi tích hợp tìm thấy và đã sửa: (a) **World Development thiếu số hạng "công trình Lv3"** của decision 013 (registry luôn truyền 0): nối máng / vòi tưới / bể / suối (`AreaModule.buildingLevels`), cổng mở Area và Bảng đơn dùng cùng một số (`phase13.test.ts`); (b) chữ "KN" cứng trong thưởng Codex; (c) nút khẩu phần hết hàng không nói lý do.
📁 File chính: `src/i18n/{en/,language.ts,locale.ts,contentText.ts}`, `content/i18n/en.json`, `src/core/settings/settings.ts` (+ `ui/components/displaySettings.ts`, `app/display.ts`, `platform/earlySettings.ts`, `app/main.ts`), `styles/features/_access.scss` + tokens, `feedbackPlan` (rung), `core/area-registry` (`buildingLevels`), `scripts/perf/catchup.ts`, `scripts/dev/richSave.ts`, `scripts/content/i18nDump.ts`, `tests/unit/{i18n,saveVersions,phase13}.test.ts`, `tests/scripts/acceptance.test.ts`, `tests/e2e/{display,perf}.spec.ts`, `docs/{ACCEPTANCE.md,decisions/021-gameplay-freeze.md}`.
🧪 Đã kiểm tra: `npm run check` xanh (1.367 test, thêm 43 của GĐ13); `npm run test:e2e` 13/13; `dist:win` + verify xanh; `perf:catchup` trong ngân sách.
⚠️ Quyết định tự đưa ra: chữ trong content dịch bằng lớp phủ (file content vẫn tiếng Việt, id không đổi) để Admin và save không đổi; cài đặt hiển thị lưu ở `settings.json` (theo máy) chứ không trong save nên không đổi định dạng save; màu "dễ nhìn" là một chế độ riêng chứ không đổi mặc định; không đổi số nào của gameplay.
⚠️ **Cần chủ dự án quyết (chặn freeze): điều kiện mở Adventure.** Đang Phát triển thế giới 20. Bot không sưu tầm mở Adventure ngày **~47** (ngay cả sau khi nối công trình Lv3: các công trình cấp 3 cần vật liệu cổ của chính Adventure nên không giúp mở nó). Đo: 18 → ngày 31, 16 → ngày 23, 14 → ngày 18; Cloud (WD 15) mở ngày ~22. Đề xuất 16–18 (một số trong `content/adventure/area.json`, Admin sửa được). Chưa đổi vì là số đã chốt ở decision 013.
⚠️ Chưa làm / giới hạn: chơi tay ≥ 7 ngày (điều kiện duyệt); bản cài trên **máy sạch thật** (`docs/TEST_MAY_SACH.md`); Admin không có màn dịch riêng (có mục hướng dẫn "Ngôn ngữ" và `npm run content:i18n`); thêm một mục content có chữ mà quên bản tiếng Anh thì test đỏ (cố ý); chưa có mẫu chữ cho tiếng Anh dạng số nhiều ("1 pigs": đã viết dạng "Label: {count}" để tránh); FPS chỉ đo trên máy dev có GPU; bot không ấp Trứng Heo Hoang (giới hạn của bot, không phải lỗi game).
👉 Bạn cần: (1) chơi thử ≥ 7 ngày thật, thử đổi cỡ chữ / màu / tiếng Anh; (2) chốt WD mở Adventure (16–18?); (3) thử bản cài trên máy sạch; (4) nếu ổn: merge `main`, tag `phase-13`, push; freeze có hiệu lực.
➡️ Tiếp theo: GĐ14 (art, animation, VFX, âm thanh theo `docs/ASSET_TODO.md`).

### 2026-10-11 — GĐ12 hoàn thành phần code: Thế giới động (chờ duyệt)
✅ Đã làm (6 việc của prompt GĐ12; quyết định ở `docs/decisions/020-living-world.md`):
1. **Thời tiết** (`systems/weather`, `content/shared/weather.json`): nắng / mưa / sương mù / tuyết / cầu vồng là hàm thuần của **số ngày** (mùa theo lịch Việt, cầu vồng sau mưa), nên nhất quán mọi chế độ mô phỏng và **dự báo ngày mai chính xác**; không lưu gì. Tác dụng nhẹ, không phạt: **mưa** tưới mọi ô đất và cây lớn ×1,25 (`simulateGarden` cắt ở mỗi nửa đêm nên một cú nhảy dài = nhiều lát ngắn), **mưa đêm** cá hiếm dễ cắn ×1,8, **sương mù** +0,1 điểm câu, **cầu vồng** +3 điểm % đột biến khi phối giống (Farm và Aquarium). Nắng, tuyết chỉ là cảnh.
2. **Hiệu ứng thời tiết** ở Area đang xem (`ui/live/skyLayer`): lớp CSS placeholder (tông, vệt mưa, tuyết, vòng cầu vồng, tắt khi giảm chuyển động) + chip ở góc trái; popup **Thời tiết** (hôm nay, ngày mai).
3. **4 lễ hội** (Thu hoạch / Cá / Hoa / Heo, chu kỳ 28 ngày, mỗi lễ hội 4 ngày) với **Vé Lễ Hội** (`wallet.eventTokens`): hoạt động trả vé (trần 12/ngày) + quà 3 vé/ngày; **cửa hàng lễ hội** (4 món chung, 3–4 món theo chủ đề, giới hạn theo lần lễ hội; chỉ bán vật phẩm đã có).
4. **Thương nhân** (`core/live/merchant`): ghé 40% số ngày, 3 đơn đặc biệt ×1,8 giá trị + 1 vé mỗi đơn, đơn giữ nguyên cả ngày; ngày ông ghé một nhóm hàng của **Chợ** được +0,15 hệ số.
5. **Admin**: Số liệu có `weather.json`, `festivals.json`, `merchant.json`; Người chơi → Trạng thái game → "Thế giới sống (bật thử)": lịch 14 ngày, ép thời tiết / lễ hội / Thương nhân mọi ngày, cộng vé.
6. **Cân bằng tổng thể**: bot có routine (`scripts/economy/live.ts`), `npm run sim:week -- <seed> 28 [plain]` so thế giới động với trước GĐ12: tiến trình nhanh hơn ≤ 0,8 ngày ở cấp 11, lễ hội ~6.000 Sobi Coin/28 ngày (~2–3% thu nhập), Thương nhân ~70 Sobi Coin/ngày. Số liệu đầy đủ trong decision 020.
**Save v11** (migration 10 → 11, chỉ thêm `live`; test với save v10): `live.festival`, `live.merchant`, `live.dev` (công tắc thử của Admin).
📁 File chính: `src/systems/weather/`, `src/core/live/` (`festival`, `merchant`, `visit`, `state`), `content/shared/weather.json` / `festivals.json` / `merchant.json` + schema, `src/ui/live/` (`skyLayer`, `liveVm`, `livePanels`), `src/styles/features/_sky.scss`, `src/systems/plants/plot.ts` (`PlotWeather`), `src/areas/garden/logic/simulate.ts`, `src/areas/aquarium/logic/{fishing,sky}.ts`, `src/systems/valuation/market.ts` (+ `marketRules.ts`), `core/goals/{settle,events,api}.ts`, `tools/admin/liveSection.ts`, `scripts/economy/live.ts`, `tests/unit/liveWorld.test.ts`, `tests/e2e/live.spec.ts`.
🧪 Đã kiểm tra: `npm run check` xanh (1.324 test, 25 test mới của GĐ12: thời tiết, mưa trong Garden qua nửa đêm, cần câu, lễ hội, thương nhân, màn hình, save v11 + migration); `npm run test:e2e` 11/11 (có `live.spec.ts`); `npm run dist:win` + verify:build + verify:installer (`release/SobiWorld-Setup-0.12.0.exe`); chạy thật trong trình duyệt (sandbox): chip thời tiết / lễ hội / Thương nhân ở Sảnh, popup Sự kiện (nhận quà, đổi), Thương nhân (giao một đơn), vòng cầu vồng, Menu có 3 mục mới.
⚠️ Quyết định tự đưa ra (decision 020): chu kỳ lễ hội 28 ngày theo số ngày (không theo tháng thật) để dễ thử và ai cũng gặp lễ hội trong ≤ 7 ngày; không tính vé cho thứ xảy ra khi vắng mặt; cửa hàng chỉ bán vật phẩm có sẵn (không tài nguyên chết); Thương nhân ghé theo xác suất cố định theo ngày; công tắc thử lưu trong save (`live.dev`); thời tiết không đổi Adventure; Nắng / tuyết chỉ là cảnh.
⚠️ Chưa làm: art / animation / VFX thật, sạp hay NPC Thương nhân vẽ ở Sảnh, đồ trang trí độc quyền lễ hội, toast "lễ hội bắt đầu" và dòng lễ hội trong màn "vắng mặt" (`docs/ASSET_TODO.md`); công tắc Admin không đổi phần Chợ; chưa chơi tay nhiều ngày; chưa kiểm `dist:win` trên máy sạch.
⚠️ Lưu ý khi thử: chạy `npm run dev` (không sandbox) trên nhánh này **nâng save dev** ở `%APPDATA%\SobiWorld Dev\saves` từ v10 lên v11 (có bản `before-migration-v10-*.json`); quay lại `main` thì game cũ báo save thuộc phiên bản mới hơn. Dùng `npm run dev:sandbox` để thử mà không đụng save dev.
👉 Bạn cần: chơi thử vài ngày (Admin → Người chơi → Trạng thái game → "Thế giới sống" để bật thử từng thời tiết, từng lễ hội và Thương nhân); xem mưa có tạo cảm giác "thế giới sống" nhưng không ép; Vé Lễ Hội có đủ / quá nhiều; giá cửa hàng lễ hội (Admin → Số liệu → Lễ hội); rồi merge, tag `phase-12`, push.

### 2026-10-11 — GĐ11 hoàn thành phần code: Adventure liên hệ thống (chờ duyệt)
✅ Đã làm (7 việc của prompt GĐ11; quyết định ở `docs/decisions/019-adventure-links.md`):
1. **Loot quay về**: vật liệu cổ (Quặng Núi, Bánh Răng Cổ, Rune Cổ) mở công trình Lv3–Lv4 ở Farm (máng Lv3, chuồng thứ 17–24), Garden (vòi tưới Lv3), Aquarium (bể Lv4), Cloud (suối Lv3); hạt giống hiếm, cá hiếm, **Trứng Heo Hoang** (ấp ở Farm ra heo Hiếm: `hatchEgg`, nút "Ấp trứng" trong Kho).
2. **Công nghệ** (`core/tech`, Menu → Công nghệ): Xưởng Cải Tiến (làm nhanh 15/30/45%), Lò Lớn (+5/+10/+20 mẻ), Bếp Dã Chiến (công thức khẩu phần + chỗ mang), Lều Trại (hồi năng lượng phiêu lưu +25/50/100%). Cấp lưu ở `progression.stats`, không đổi save; công thức có thể khóa theo công nghệ (`requiresTech`).
3. **Chuẩn bị trước trận**: 3 khẩu phần làm ở Máy xay (từ cây Garden, thảo mộc / nanh Adventure, nước Cloud) chọn ở sảnh Adventure; Bond +5% chỉ số mỗi tim (trước 3%); potion Cloud vẫn dùng trong trận.
4. **2 vùng mới** nối chuỗi: Núi Đá Vọng (cấp 10, sau trùm Rừng) và Tàn Tích Cổ (cấp 13, sau trùm Núi): 11 kẻ địch, 2 trùm, 7 sự kiện nhỏ, 3 trang bị Sử thi.
5. **Gems** theo GAME_BALANCE §8 (rương 3–4%, trùm 8–12%, 1–3 Gems).
6. **Luật "không tài nguyên chết"**: `npm run items:audit` (67 vật phẩm) + test chặn item < 2 công dụng. Sửa hạt giống (thêm bán lại); `FOOD_BASIC` và `MEDICINE_COMMON` có công dụng thứ hai trong code.
7. **Cân bằng 14 ngày**: bot có routine Adventure (`scripts/economy/adventure.ts`); `npm run sim:week -- 7 45 adventure`. Bot chạm Phát triển thế giới 20 rất muộn (không nuôi/sưu tầm như người chơi) nên lệnh có chế độ `adventure` mở Adventure ngay khi đủ cấp 8 (ngày ~15).
📁 File chính: `src/core/tech/`, `content/shared/tech.json`, `src/areas/adventure/logic/actions/start.ts`, `content/adventure/` (vùng, kẻ địch, trang bị, `prep`), `src/areas/farm/logic/actions/hatchEgg.ts` + `materials.ts`, `src/ui/goals/techPanel.ts` + `techVm.ts`, `core/production` (`durationMs` của job), `scripts/audit/itemUses.ts`, `scripts/economy/adventure.ts`, `tests/unit/phase11.test.ts`, `scripts/content/fmt.ts` (`npm run content:fmt`).
🧪 Đã kiểm tra: `npm run check` xanh (1.296 test, 24 test mới của GĐ11 + balance guard); `npm run test:e2e` (có e2e công nghệ + khẩu phần); chạy thật trong Electron: Menu → Công nghệ → nâng Bếp Dã Chiến → chọn khẩu phần → xuất phát (ảnh chụp); `npm run dist:win`.
📊 Bot 45 ngày (seed 7 và 11, cận trên: ~8 chuyến/ngày): Adventure mở ngày 15 → trùm Rừng ngày 19, Núi ngày 24, Tàn Tích ngày 31; công nghệ đầu ngày 23–24, đủ 12 cấp ngày 31–32; chiến binh cấp 17 sau 14 ngày; Adventure đưa ~3.800 Sobi Coin/ngày (Farm ~8.000) và ~3 Gems/ngày. Bản đầu quá rộng tay (vật liệu cổ gấp 10 lần nhu cầu, Adventure ngang Farm): đã giảm số rơi, tiền, giá bán, KN.
⚠️ Quyết định tự đưa ra (decision 019): giá và hiệu quả công nghệ; mở vùng theo chuỗi (thêm `requiresCleared`); khẩu phần là vật phẩm (không là potion) và cộng cho cả đội cả chuyến; Bond 3% → 5%; `expBase` 30 → 40 (lên cấp chậm hơn ~33%); trang bị Hiếm / Sử thi rơi ít, bán rẻ (Kiếm Gỗ 15 … Kiếm Rune 150); Farm: chuồng thứ 17–24 và máng Lv3 cần vật liệu cổ; hạt giống sell = nửa giá mua.
⚠️ Cần biết: (a) Phát triển thế giới 20 để mở Adventure vẫn rất xa với bot (`buildingsLv3` trong registry luôn 0, Codex mới chỉ tính mục khám phá); nên chốt ở GĐ13. (b) Bot hết nội dung sau ngày ~31 (cấp 30, mọi công nghệ, đủ 3 vùng). (c) Đội toàn kiểu giòn (Pháp sư lửa, Thích khách, Triệu bão) khó qua trùm Núi nếu thiếu hồi máu: cần khẩu phần / potion. (d) Gió yếu ở Núi (Lửa khắc Gió), nhỉnh ở Rừng. (e) Bot không dùng potion trong trận nên số thắng là sàn.
⚠️ Chưa làm: potion trong chuẩn bị trước trận, nút bỏ qua trận, nhiệm vụ / thành tựu riêng cho công nghệ và vùng mới, Codex kẻ địch / trang bị, nâng cấp thêm công trình bằng vật liệu cổ, art (GĐ14, `docs/ASSET_TODO.md`), chơi tay nhiều ngày.
👉 Bạn cần: chơi thử vài ngày (Admin: Số liệu → Công nghệ, Vùng; Mô phỏng trận có vùng mới, đồ Sử thi và khẩu phần): có cảm giác đi phiêu lưu để nâng cấp nhà, và chăm nhà để đi xa hơn không; duyệt các con số trong decision 019; xem Phát triển thế giới 20 có quá xa; rồi merge, tag `phase-11`, push.

### 2026-10-11 — Nghiệm thu GĐ10: chơi thử bằng mô phỏng và chỉnh cân bằng
✅ Đã làm: kiểm thử Adventure ở ngưỡng mở (Sobi World cấp 8 + Phát triển thế giới 20: test biên 7/20, 8/19, 8/20), đo bằng mô phỏng (`npm run sim:adventure`, mới) rồi chỉnh. Phát hiện bản đầu: trận chỉ 2–3 vòng; cấp 4+ thắng ~100%; Triệu bão / Pháp sư lửa hơn hẳn, Quỷ kế gần vô dụng (Rừng nặng hệ Đất); bộ trang bị Hiếm làm cấp 1 thắng 100%; cấp 4 sau 1 chuyến.
Đã chỉnh (chi tiết ở decision 018, mục Cân bằng): kẻ địch máu ×1,8 / công ×1,25 / thủ ×1,2 và hệ chia đều; kiểu đánh (Triệu bão, Pháp sư lửa bớt trội; Quỷ kế, Pháp sư nước, Hộ vệ, Man lực, Chiến binh chỉnh); hồi máu giảm; trang bị yếu đi; KN kẻ địch ×0,55, tiền ×0,6; điểm dừng đầu có nhóm 1 kẻ địch cho đội một heo cấp 1.
Kết quả: đội 3 (Chiến binh, Hộ vệ, Pháp sư nước): cấp 1 0% · cấp 3 ~10% · cấp 4 ~35–55% · cấp 5 ~70% · cấp 6 ~95% · cấp 8 ~100%; trận 4–5 vòng; thua = −30 năng lượng và kiệt sức 4 giờ, giữ KN và loot. Cấp 5 sau ~2 ngày, cấp 8 sau ~5 ngày chơi.
🧪 `npm run check` xanh (1.271 test, thêm 6: ngưỡng mở + "balance guard"); `npm run test:e2e` 9/9.
⚠️ Còn lại: chưa có người chơi tay nhiều ngày (số là từ mô phỏng, AI đánh cho cả hai bên); Rừng chỉ có một vùng nên đội ba con cùng kiểu Pháp sư nước / Thích khách hơi nhỉnh; vùng mới ở GĐ11 nên đổi cơ cấu hệ. Bot  chưa có routine Adventure (GĐ11). Art / animation / âm thanh ở GĐ14.

### 2026-10-11 — GĐ10 hoàn thành: Sobi Adventure
✅ Đã làm (10 việc của prompt GĐ10; quyết định ở `docs/decisions/018-adventure.md`):
1. **`systems/combat`**: thứ tự theo Tốc độ, đòn thường, kỹ năng (năng lượng trận + hồi chiêu), dùng vật phẩm, 4 nguyên tố (×1,5 khắc chế), chí mạng, 7 trạng thái, AI (kẻ địch và nút Tự động); thuần, có seed, lưu giữa chừng rồi chơi tiếp ra cùng kết quả.
2. **Cấp / KN / chỉ số** theo cấp, độ hiếm, tim Bond và trang bị; kỹ năng mở ở cấp 1, 1, 10, 20.
3. **`systems/equipment`**: 3 ô (vũ khí, giáp, bùa), 9 món là vật phẩm `EQUIPMENT`.
4. **8 kiểu đánh × 4 kỹ năng riêng, 20 kỹ năng** (5 mỗi nguyên tố); 14 họ heo và 6 loài cá đánh được.
5. **Vùng Rừng Thì Thầm**: 5 điểm dừng + trùm, loot, sự kiện nhỏ, 8 loại kẻ địch.
6. **Thua = Kiệt sức 4 giờ thật**, không mất gì; bệnh không vào được; rút lui giữa hai điểm dừng không phạt.
7. **Heo khởi đầu** từ Hiệp Sĩ Heo (tặng qua registry, không import Farm); mục đích Phiêu lưu mở ở Farm và Aquarium (loài đánh được).
8. **UI**: sảnh (chọn đội, thanh KN và năng lượng, trang bị), bản đồ chuyến, trận đánh với **Tự động** và **tốc độ x2**, tổng kết.
9. **Admin**: Số liệu sửa kẻ địch, kỹ năng, kiểu đánh, vùng, trang bị, cân bằng; trang **Mô phỏng trận**; tua thời gian dịch cả Adventure.
10. **Test**: combat (21), Adventure (22 + 13 cho UI / liên kết / mô phỏng), roster, quà tặng; `npm run check` xanh (1.265 test).
📁 File chính: `src/systems/combat/`, `src/systems/equipment/`, `src/areas/adventure/`, `content/adventure/` + `content/schemas/adventure/`, `tools/admin/adventure.ts`, `src/areas/farm/logic/roster.ts`, `src/areas/aquarium/logic/roster.ts`, `docs/decisions/018-adventure.md`; hook mới `roster` và `receiveGift` ở `core/area-registry`.
🧪 Đã kiểm tra: `npm run check` xanh (1.265 test); `npm run test:e2e` 9/9 (có `adventure.spec.ts`); `npm run dist:win` + verify:build + verify:installer (`release/SobiWorld-Setup-0.10.0.exe`); chạy thật trong trình duyệt (sandbox): sảnh, chọn đội, bản đồ, trận đánh (chọn mục tiêu, kỹ năng, Tự động, x2), thua trùm, tổng kết, nhận thưởng, kiệt sức; chuyến lưu giữa trận rồi tải lại chơi tiếp được.
⚠️ Quyết định tự đưa ra (decision 018): ×0,75 khi bị kháng nguyên tố; năng lượng phiêu lưu riêng của Adventure (không trừ năng lượng nuôi của heo); kiểu đánh theo họ; trùm hạ 420 → 340 máu; thua vẫn giữ KN và loot; máu mang theo giữa điểm dừng.
⚠️ Chưa làm: bot `sim:week` chưa có routine Adventure (GĐ11); Codex kẻ địch / trang bị; nhân vật đi trên bản đồ; art, animation, âm thanh (GĐ14, `docs/ASSET_TODO.md`); chưa chơi nhiều ngày.
👉 Bạn cần: chơi thử (cần Sobi World cấp 8 và Phát triển thế giới 20, hoặc sửa save): nhận heo của Hiệp Sĩ, đánh vài chuyến, xem các kiểu đánh có khác nhau rõ, thua có bị phạt nặng không, trận có dài không; rồi merge, tag `phase-10`, push.

### 2026-10-11 — Điều chỉnh roadmap: gameplay trước, art sau (decision 017)
✅ Đã làm: rà AGENT_RULES, ROADMAP, HUONG_DAN, ASSET_TODO, decisions; roadmap cũ trộn art/âm thanh vào GĐ13 → tách: GĐ13 Tích hợp và nghiệm thu gameplay (freeze), GĐ14 art/animation/VFX/âm thanh, GĐ15 phát hành; thêm bảng phụ thuộc và nghiệm thu; AGENT_RULES §8; ASSET_TODO đặt là backlog GĐ14; prompt GĐ13–15 trong HUONG_DAN; `CLAUDE.md`. Lịch sử GĐ1–GĐ9 và đặc tả gameplay không đổi.
✅ Nghiệm thu GĐ9 (gameplay): `npm run check` xanh, test Cloud (Healing Potion cứu heo nguy kịch, hoa tăng đột biến khi lai, ≥ 2 công dụng mỗi hoa), build chạy; art placeholder không chặn. Tag: kiểm tra trước khi gắn, `phase-07` và `phase-09` mới, không trùng, không force-push.
⚠️ Còn lại của GĐ9: art Cloud (ASSET_TODO, làm ở GĐ14), chủ dự án chơi thử số liệu Cloud.

### 2026-10-11 — GĐ9 hoàn thành: Sobi Cloud
✅ Đã làm (8 việc của prompt GĐ9; quyết định ở `docs/decisions/016-cloud.md`):
1. **Area `sobi_cloud`** từ `_template` (`src/areas/cloud`), phong cách pastel trên mây, hoa dùng `systems/plants`; mở bằng Cây cao chọc trời ở Sảnh (cấp 8 + Phát triển thế giới 15).
2. **Nước tinh khiết** từ Suối mây (3 cấp), **6 hoa**: thường, hiếm, đêm (hái lúc tối ×2).
3. **Potion** ở Vạc nấu: Healing Potion (chữa heo/cá kể cả nguy kịch, tâm trạng +20), Potion Vui Vẻ, Potion Chiến Đấu (cho GĐ10). Hành động `usePotion`, `useFishPotion`; nút trong bảng heo và hộp thoại cá.
4. **Hoa tăng đột biến** khi lai: `mutationBoost` trên item, `breedPigs`/`breedFish` nhận `boostItem`, hàng chọn hoa trong hộp thoại phối giống.
5. Mỗi hoa ≥ 2 công dụng (test); đơn hàng (10 dòng), 2 mục tiêu ngày, 5 thành tựu, Codex `flower`.
6. **NPC Bác Cú Giả Kim** (5 chủ đề).
7. **Admin**: Số liệu sửa hoa, cân bằng Cloud, vật phẩm (potion/hoa), recipe; tua thời gian dịch cả Cloud.
8. **Cân bằng**: `npm run sim:week -- 7 40` (bot có routine Cloud): xem decision 016 mục "Cân bằng".
📁 File chính: `src/areas/cloud/`, `content/cloud/` + `content/schemas/cloud/`, `tests/unit/cloud.test.ts`, `docs/decisions/016-cloud.md`; đổi ở core (events, goals, codex), Farm (`usePotion`, `breedPigs`), Aquarium (`useFishPotion`, `breedFish`), `ui/components/boostPicker.ts`, shell (`areaOverlays`, `start`, `Place` 'cloud').
🧪 Đã kiểm tra: `npm run check` xanh; chạy thật trong trình duyệt (sandbox): vào từ Sảnh, HUD, hái hoa, mở Vạc nấu, xây vạc, danh sách recipe.
⚠️ Quyết định tự đưa ra: điều kiện mở (giữ manifest có sẵn), con số hoa/suối/vạc, hoa đêm ×2 khi hái, mood potion dùng cơ chế mood boost có sẵn (theo giờ), Cloud không phải nguồn tiền chính.
⚠️ Chưa làm: Potion Chiến Đấu chưa dùng (GĐ10), thời tiết cầu vồng, art/âm thanh thật, chưa kiểm `dist:win`, chưa thử tay nhiều ngày; chưa test UI hộp thoại phối giống có chọn hoa bằng tay.
👉 Bạn cần: chơi thử Cloud (cấp 8 + dev 15, hoặc sửa save/Admin), xem Cloud mở ngày ~27 có muộn; nước có quá khan; Healing Potion có cứu được heo nguy kịch; hoa có làm lai thú vị hơn; rồi merge, tag `phase-09`, push.
### 2026-10-10 — GĐ8 hoàn thành: Sobi Aquarium
✅ Đã làm (9 việc của prompt GĐ8; quyết định ở `docs/decisions/015-aquarium.md`):
1. **Area `sobi_aquarium`** từ `_template` (`src/areas/aquarium`). Cá = `Creature` chung: `advanceCreature` (đói −5/giờ, lớn 6–24 giờ), `systems/health` (bệnh → nguy kịch 48 giờ → chết 72 giờ, ân hạn sau offline), `bond` (vuốt ve, món yêu thích từ Garden, 5 tim mở tính trạng ẩn), `quality`, `breeding` (tính trạng, phả hệ). Mở ở Sobi World cấp 6 (decision 007).
2. **Bể cá**: 4 cấp (5 / 8 / 12 / 16 cá), độ trong của nước (đục dần theo thời gian và số cá, **Thay nước** miễn phí), vảy rụng vào bể, nâng cấp bằng Sobi Coin + vảy + ngọc trai.
3. **Câu cá** ở bến: mini-game căn phao (cần nghỉ 2 phút, cá tuột chỉ nghỉ nửa), điểm càng cao càng dễ ra cá hiếm, **4 loài chỉ cắn lúc tối**, trai ngọc cho ngọc trai.
4. **12 loài** (3 Common, 4 Uncommon, 3 Rare, 2 Epic), mỗi loài ≥ 2 công dụng: bán / nuôi lớn bán giá cao / Codex / đơn hàng / vảy / lai (6 loài đẻ được) / phiêu lưu sau này.
5. **Thức ăn cá** từ khoai tây Garden qua `recipe_fish_feed` ở Máy xay; thiếu thì mua phần thiếu (20 Sobi Coin) trong cùng hành động.
6. **Vảy và ngọc trai** nâng bể (cấp 3–4) và **Vòi tưới của Garden** (cấp 2: 10 vảy; cấp 3: 20 vảy + 3 ngọc trai).
7. **Đơn hàng** (9 dòng có cá / vảy / ngọc trai / thức ăn cá), mục tiêu hằng ngày (câu cá, thay nước), 5 thành tựu, Codex loài cá (`discovery.fish`), NPC cô Gà Mơ Màng; sự kiện chuẩn mới `fish.caught`, `tank.cleaned`.
8. **Admin**: Số liệu sửa được cá (giờ lớn, giá, độ hay cắn, vảy, tên, mô tả) và cân bằng bể / nước / cần câu / đẻ trứng; tua thời gian dịch cả bể.
9. **Cân bằng 7 ngày có Aquarium**: `npm run sim:week -- 7 17` (bot đã có routine Aquarium: `scripts/economy/aquarium.ts`): xem decision 015 mục "Cân bằng".
✅ Thêm: cá đẻ trứng với tính trạng di truyền (GĐ7, "tính trạng cho cá"), cảnh Phaser (cá bơi, trứng, đống vảy, bến, đêm, nước đục), HUD + 6 hộp thoại, `app/areaOverlays.ts` (Garden và Aquarium chung một overlay), placeholder art 30 ảnh.
📁 File chính: `src/areas/aquarium/`, `content/aquarium/` + `content/schemas/aquarium/`, `tests/unit/aquarium.test.ts`, `aquariumUi.test.ts`, `docs/decisions/015-aquarium.md`; đổi nhỏ ở core (`events`, `goals/stats|settle|achievements|api`, `collection/codex`, `config/errors`), `vocab.ts`, Garden (`sprinkler.materials`), shell (`Place` 'aquarium', `areaOverlays`).
🧪 Đã kiểm tra: `npm run check` xanh (1.168 test: 48 mới cho Aquarium, mô phỏng giống nhau với mọi cỡ lát); chạy thật trong trình duyệt (`sandbox-aquarium`): vào từ cửa Biển ở Sảnh, màn "vắng mặt" có dòng cá, cá bơi / click mở hộp thoại, bến câu + mini-game, cá trong túi (thả vào bể, bán), hộp thoại bể, đêm; `npm run test:e2e`.
⚠️ Quyết định tự đưa ra (decision 015): điều kiện mở theo cấp Sobi World 6 (GAME_BALANCE §7 cũ nói Farm Lv6 + Garden Lv4); giá cá, giá bể, vật liệu; mini-game; cá chỉ đẻ cùng loài, không có vận may; cho ăn tự mua phần thiếu; lớp phủ Aquarium dùng chung overlay với Garden.
⚠️ Chưa làm: cá phiêu lưu (GĐ10), Healing Potion (GĐ9), lai khác loài, đổi tên cá trong UI, art / âm thanh thật (`docs/ASSET_TODO.md`), chưa thử tay nhiều ngày; chưa kiểm `dist:win` trên máy sạch.
👉 Bạn cần: chơi thử (mở Aquarium ở cấp 6, hoặc Admin tua thời gian / sửa save), câu vài lần xem mini-game có vui, xem cân bằng (giá cá hiếm, trai ngọc ~2%, tốc độ rụng vảy; bể lên đủ cấp sau ~10 ngày), rồi merge `main`, tag `phase-08`, push.

### 2026-10-10 — GĐ7 hoàn thành: lai giống nâng cao
✅ Đã làm (7 việc của prompt GĐ7; quyết định ở `docs/decisions/014-advanced-breeding.md`):
1. **`systems/breeding`** (thuần, có test): tính trạng (tối đa 3, mỗi tính trạng 50% từ mỗi bố/mẹ), tính trạng ẩn (Hiếm/Sử thi, lộ ở 5 tim: lúc đó mới hiện và mới có hiệu ứng; chưa lộ vẫn truyền),
   đột biến (2% + tính trạng bố mẹ + nguồn ngoài, trần 25%), tính trạng riêng của loài, vận may (+2 điểm % mỗi lần lỡ Rare+ khi cặp có thể ra, về 0 khi trúng, trần 30), phả hệ 3 đời, tin đồn.
   Nối vào Farm: con được định lúc bắt đầu mang thai (tính trạng, ẩn, phả hệ nằm trong `pregnancy.child*`) → sinh → nhận nuôi. 4 hiệu ứng thật: lớn nhanh, giá xuất chuồng (có dòng trong hộp thoại), Bond mỗi lần chăm, cộng đột biến.
2. **`content/breeding/`** (`traits.json` 11 tính trạng, `balance.json`, `rumors.json`) + **6 giống mới** (75 giống): Nấm, Đom Đóm, Mây, San Hô, Pha Lê, Cực Quang; hai nhánh khám phá nối ở Cực Quang; mỗi giống có tính trạng riêng, món yêu thích, giá riêng. Art placeholder.
3. **Phả hệ**: nút "Phả hệ" ở bảng heo, hộp thoại cây tổ tiên (bố mẹ → ông bà → cụ), giữ nguyên khi bán / mất bố mẹ.
4. **Nhà lai giống** (Bà Ngan Lai): mở từ Menu hoặc nút "Hỏi Nhà lai giống" trong hộp thoại phối giống; mỗi ngày 1 tin đồn gợi ý công thức chưa khám phá (nêu bậc hiếm và họ, không gọi tên loài) + 1 mẹo; cố định theo ngày.
5. **Codex**: ô chưa khám phá hiện "???" + bậc hiếm + gợi ý họ; ô đã khám phá có tooltip (họ, tính trạng riêng, món yêu thích).
6. **Admin**: tab "🧪 Mô phỏng lai" (N lần lai với seed, tính trạng cha mẹ, vận may, đột biến cộng thêm); "Số liệu" sửa được tính trạng, cân bằng lai, câu tin đồn; Admin species giữ `signatureTrait` / `favorite`.
7. **Test**: `breedingSystem` (tỉ lệ di truyền, đột biến, giới hạn 3, ẩn, pity, phả hệ, tin đồn), `breedingHeredity` (qua thai kỳ → sinh → nhận nuôi, pity trong Farm, hiệu ứng, 6 giống, save cũ), `heredityVm`, `breedingSim` (50.000 lần lai: tỉ lệ loài trong 1 điểm), Admin.
🧪 Đã kiểm tra: `npm run check` xanh (1.117 test); `npm run test:e2e`; Admin chạy thật (Mô phỏng 1.000 lần lai, nhập số liệu mới); dựng bảng heo, phả hệ, hộp thoại phối giống và bảng Nhà lai giống trong trình duyệt bằng `dev:sandbox` (không vào được Farm bằng tay vì trình duyệt chậm nên mô phỏng từng màn từ mã thật).
⚠️ Quyết định tự đưa ra: xem decision 014. Điểm đáng chú ý: tính trạng chỉ đến từ lai giống (heo mua / khởi đầu không có); tính trạng ẩn chỉ có hiệu ứng khi lộ; vận may tính theo cả trang trại (không theo cặp), trần 30 điểm %; rng của phần tính trạng sinh từ (mẹ, bố, thời điểm) để không đổi kết quả loài / giới tính cũ.
⚠️ Cân bằng cần chơi thử: tỉ lệ tính trạng quanh heo mới thấp (0,16 tính trạng / con khi bố mẹ chưa có gì); vận may +30 điểm % ở trần có thể quá mạnh với cặp ra Rare+ khó (Admin → Mô phỏng lai để xem, chỉnh ở Số liệu → "Lai giống nâng cao").
⚠️ Chưa làm: nguồn cộng đột biến (hoa Cloud, cầu vồng; đã có tham số), tính trạng cho cá (GĐ8), icon tính trạng, art thật 6 giống, ảnh riêng Nhà lai giống (`docs/ASSET_TODO.md`); chưa thử tay lâu dài; chưa kiểm `dist:win` trên máy sạch.
👉 Bạn cần: chơi thử (Admin → Luật phối giống → Mô phỏng lai trước), lai vài cặp xem tính trạng và phả hệ, xem tin đồn qua vài ngày (Admin tua thời gian), rồi merge `main`, tag `phase-07`, push.

### 2026-10-10 — GĐ5 hoàn thành: Sobi Garden và sản xuất
✅ Đã làm (10 việc của prompt GĐ5):
1. **Area Garden** từ `_template` (`src/areas/garden`, decision 012). `core` chỉ đổi 3 chỗ, đều nhỏ: registry thêm `unlockReady` (tự mở Area đủ điều kiện), danh mục item thêm `SEED`/`CROP`, 9 mã lỗi mới.
2. **`systems/plants`**: gieo, tưới (khô = lớn chậm một nửa), phân bón (−25% thời gian, +1 sản lượng), chín, héo (quá 48 giờ: ×0,5). Dạng đóng nên online / nền / offline cho cùng kết quả (test lát 1 phút = 10 phút = 1 giờ = nhảy một lần; 30 ngày bù trong < 3 giây).
3. **5 cây** theo GAME_BALANCE §5 (`content/garden/crops.json`): cỏ, lúa mì, bắp, khoai tây, cà rốt.
4. **Ô đất**: 6 ô, mở thêm 3 ô tới 24 ô (200 → 15.000); **Vòi tưới** (Lv1 6 ô, 500). Gieo / tưới / bón / thu hoạch làm cho nhiều ô một lần (nút "Gieo kín ô trống", "Tưới cả vườn", "Thu hoạch hết").
5. **`core/production`** + **Máy xay** và **Thùng ủ** với 3 recipe khởi điểm (thức ăn heo, thức ăn cao cấp, phân bón; `content/shared/recipes.json`), chạy theo giờ thật, làm tới 10 mẻ một lần.
6. **Heo ăn thức ăn cao cấp (+70 no) và cỏ (+14)**: nút mới trong bảng heo (chỉ hiện khi túi có), `feedPig` nhận `itemId`.
7. **Mở Garden ở Farm Lv3**: registry tự mở (kể cả save cũ đã đủ cấp), cổng Khu vườn ở Sảnh mở, toast "Sobi Garden đã mở cửa!".
8. **Tóm tắt vắng mặt có phần Garden**: cây đã chín / héo, mẻ xong, việc cần làm (hái, nhận, tưới) kèm nút "Vào vườn".
9. **Admin**: Số liệu có thêm cây, cân bằng Garden, recipe, vật phẩm (chỉ sửa số, kiểm schema); ⏩ Tua thời gian dịch cả đồng hồ Garden.
10. **Test**: vòng lặp phân → phân bón → cây → thức ăn → heo (online và offline), 24 test Garden, 16 test màn hình/VM, 19 test plants/production, e2e `garden.spec.ts` (mở vườn, gieo, tắt 5 giờ, màn vắng mặt, thu hoạch).
Giao diện: cảnh Phaser `GardenScene` (ruộng, vòi tưới, 2 công trình) + HUD / bảng hạt / hộp thoại DOM; Sảnh ↔ Garden đi qua cổng như Farm.
🧪 Đã kiểm tra: `npm run check` xanh (1.001 test); `npm run test:e2e` 7/7; `npm run sim:economy` OK; chạy thật bằng `npm run dev:sandbox` trong trình duyệt (vào vườn, gieo, tưới, xây Máy xay, làm mẻ, mở Kho); `npm run dist:win` + verify.
⚠️ Quyết định tự đưa ra (decision 012): giá xây Máy xay 400 / Thùng ủ 300; Vòi tưới cấp 2–3 (12 / 24 ô, 1.500 / 4.000); mở ô chỉ tính Sobi Coin (bản cập nhật Garden cần Ngọc trai / vật liệu cổ chưa có); thức ăn cao cấp +70 vì Farm giữ thang +50; thức ăn cao cấp 60 / phân bón 50 chưa bán ở cửa hàng; tưới tay có hiệu lực 3 giờ và chỉ tưới ô đang khô.
⚠️ Chưa làm (ngoài 10 việc): tâm trạng +10 / +3 của thức ăn cao cấp / cỏ (cần Bond, GĐ6); luân canh, đất Ẩm / Nước, cửa sổ khát, Life Essence, 7 cây còn lại của spec Garden chi tiết; cửa hàng hạt riêng; art thật (toàn placeholder, `ASSET_TODO.md`); âm thanh riêng; thử tay lâu dài.
⚠️ Cân bằng cần chơi thử: hạt bắp 5 → 3 bắp bán 4 (12): tự làm thức ăn rẻ hơn mua (25) rất nhiều; nếu quá dễ, chỉnh ở Admin → Số liệu.
👉 Bạn cần: chơi thử `npm run dev:sandbox` hoặc bản cài (Farm cấp 3 để mở vườn — tua Admin hoặc cho heo lớn), xuất chuồng / dọn phân → ủ phân bón → trồng → xay thức ăn → cho heo ăn; tua Admin 1 ngày xem cây chín và héo; xem Admin → Số liệu. Rồi merge `main`, tag `phase-05`, push.

### 2026-10-10 — GĐ4 hoàn thành: bản cài desktop Sobi World
✅ Đã làm:
1. Đổi tên: `productName` "Sobi World", `appId` `com.sobiworld.game`, `SobiWorld.exe`, `SobiWorld-Setup-0.5.0.exe`, shortcut Desktop + Start Menu "Sobi World"; gói npm `sobi-world` 0.4.0. Giữ Electron + NSIS (decision 011, bổ sung 005).
2. Save/settings ở `%APPDATA%\SobiWorld\` (đã có từ GĐ1); gỡ cài đặt không xóa save.
3. Kiểm bản người chơi tự động, nằm trong `npm run dist:win`: `verify:build` (dist + dist-electron: không Admin, không dấu vết dev, không file thừa, không URL ngoài) và `verify:installer` (mở `app.asar` thật, chạy `SobiWorld.exe` trên thư mục dữ liệu tạm: cửa sổ "Sobi World", ghi được save, không request mạng). Luật thuần ở `scripts/build/checks.ts` + `tests/scripts/buildChecks.test.ts` (7 test, trong `npm run check`).
4. Biến `SOBIWORLD_APPDATA` thay `%APPDATA%` cho kiểm thử (phát hiện khi chạy thử: đặt `APPDATA` không đủ, lần chạy đầu của tôi đã tạo `%APPDATA%\SobiWorld` thật; thư mục chỉ chứa một thế giới mới tinh do chính lần chạy đó tạo, không có dữ liệu của bạn, tôi đã xóa).
5. Tài liệu: `docs/BUILD.md`, `docs/TEST_MAY_SACH.md`, `electron/README.md`, `docs/ASSET_TODO.md` (icon).
6. Sửa test `assetsCheck` (vẽ lại toàn bộ placeholder, ~8 giây) vượt hạn 5 giây mặc định làm `npm run check` đỏ: nâng hạn 60 giây.
🧪 Đã kiểm tra: `npm run check` xanh (938 test); `npm run test:e2e` 6/6; `npm run dist:win` ra `release/SobiWorld-Setup-0.5.0.exe` (~145 MB) và qua `verify:build` + `verify:installer`; cài thử im lặng vào thư mục tạm: có `SobiWorld.exe`, shortcut "Sobi World" ở Desktop và Start Menu; gỡ im lặng: sạch exe + shortcut (shortcut "Sobi Farm" cũ của bạn không bị đụng).
⚠️ Quyết định / giới hạn:
- Chỉ Windows x64; macOS không làm (cần máy Mac + chữ ký Apple), mã không chặn việc thêm sau.
- Chưa ký số: SmartScreen hiện "Unknown publisher" (hướng dẫn trong TEST_MAY_SACH).
- Icon vẫn là mặt heo hồng vẽ bằng script (ASSET_TODO).
- `npm audit`: 9 cảnh báo (8 vừa, 1 cao), tất cả trong công cụ build (`electron-builder`…), không nằm trong game. Sửa cần `--force` nâng bản lớn, để dành.
- Chưa kiểm: máy sạch thật (không phải máy lập trình), tắt mạng thật khi cài, nâng cấp đè lên bản cài cũ.
👉 Bạn cần: chép `release\SobiWorld-Setup-0.5.0.exe` sang máy khác và làm theo `docs/TEST_MAY_SACH.md`; rồi merge `main`, tag `phase-04`, push.

### 2026-10-09 — Nâng cấp Sảnh: bố cục theo ảnh mẫu, Bi/So, thanh trên mới, hiệu ứng sống
✅ Đã làm:
- **Bố cục Sảnh** dựng lại theo `sobi_world_lobby.png` (`content/plaza/layout.json`): nền cỏ lát từ ô cỏ của sheet, đường đất, quảng trường đá cuội, bãi cát + biển (chặn đường), cổng Adventure, vườn Garden, bể Aquarium, cây đậu thần trong mây (Cloud), chuồng Farm (trại + heo), nhà chính, đài phun nước, ghế, đèn, thuyền, cây. Mỗi cổng có biển gỗ ghi tên (thay nhãn cũ). Nền vẽ một lần vào canvas (`GroundPainter`); sky phía trên, ngoài khung tiếp tục bằng màu phẳng.
- **Chọn nhân vật Bi (nam) / So (nữ)**: ô chọn trong Cài đặt, lưu ở `settings.json` (không đụng save thế giới); mỗi người có 12 khung riêng (`chr_so`, `chr_bi`), đổi là thấy ngay ở Sảnh/Adventure. `chr_player` được thay.
- **Thanh trên của Sảnh** (`plazaBar`): Sobi Coin + Ngọc lấy từ ví thật; nút Sảnh (đang ở đây, tắt), Bản đồ (chưa có màn → tắt, ghi "sắp ra mắt"), Menu (popup mới: Cửa hàng, Đơn hàng, Bộ sưu tập, Thành tích, Lịch sử, Cài đặt), Vật phẩm (Kho). Hover phóng nhẹ, nhấn thu nhỏ, tắt có style riêng. Khu vực (Farm…) giữ thanh cũ.
- **Hiệu ứng** (`PlazaAmbient` + `ambientConfig.ts`): mây mới trôi, sóng bọt + lấp lánh ở bờ biển, nước đài phun, cổng Adventure phát sáng + hạt tím (mạnh hơn khi lại gần), biển gỗ đung đưa và nảy khi lại gần, bướm bay quanh vườn (đổi hướng mềm, đập cánh), gà/heo/cừu/vịt/lạc đà có idle, đèn đường sáng dần về tối, ánh sáng ngày/chiều/tối theo giờ máy (dùng chung cấu hình day-night của Farm, `PlazaLight`), bóng mềm dưới chân, bụi khi đi trên đường đất, vật lớn mờ ~50% khi nhân vật đứng sau (`fade`, `FadeBehind`). Giảm chuyển động (cài đặt) tắt chuyển động nền.
- Walk cycle chạy theo quãng đường thực đi (không trượt chân khi cọ tường).
- Cắt art mới từ sheet bằng `scripts/cut-plaza.ts` (có tự đăng ký manifest).
🧪 `npm run check` xanh (931 test), `npm run test:e2e` 6/6; chạy dev trong trình duyệt: Sảnh hiển thị, đi bộ, đổi Bi/So, mở Menu → Cài đặt, không lỗi console.
⚠️ Quyết định / giới hạn:
- **Không có thanh Năng lượng** (48/100 của ảnh mẫu): game chưa có hệ thống năng lượng người chơi, không đặt số giả; thêm khi có hệ thống.
- Sheet chỉ có 2 khung/hướng (đứng + bước); khung bước thứ hai là bản lật (lên/xuống). Tên nam trên sheet là "Kai", game gọi là Bi.
- Ô cỏ của sheet có tông hơi khác nhau: đã chỉnh về cùng màu trung bình và pha nhẹ với màu nền.
- Chưa kiểm tay: hiệu ứng buổi tối (cần đổi giờ máy), nhấn chuột phải cổng khóa, Electron `dist:win`.
- Không thêm tiếng click riêng cho nút mới (dùng `ui_click` chung của mọi nút DOM).
👉 Bạn cần: chơi thử Sảnh (đi quanh, lại gần từng biển/cổng), đổi giờ máy sang chiều/tối xem ánh sáng, chọn Bi trong Cài đặt.

### 2026-10-09 — GĐ3 cập nhật theo yêu cầu: nhân vật chỉ đi ở Sảnh/Adventure, Sảnh đẹp hơn
✅ Đã làm:
- **Nhân vật chỉ di chuyển ở Sảnh và Sobi Adventure.** Farm (và Garden, Aquarium, Cloud sau này) chơi bằng click; đã gỡ nhân vật, gợi ý phím và đi bộ khỏi Farm. Về Sảnh bằng nút "Ra Sảnh" ở HUD (không thêm art vào Farm). Manifest Area có `movement: click | character` (Adventure = `character`).
- **Địa hình Sảnh:** nhà, cây, đá, bụi, hàng rào, ghế, đèn, đài phun nước, rương, rơm đều chắn đường (chắn phần chân, chỉnh `footprint` từng vật); biển chắn đường; đường đất, quảng trường lát đá, bãi cát. Test: chân mọi vật `solid` và nước không đứng được, vẫn tới được mọi cổng, ≥ 45% mặt bằng đi được.
- **Art từ ảnh tham khảo** `asset/reference/sobi_world` (script `scripts/cut-plaza.ts`): nhân vật Sobi 12 khung, 4 cổng Area, đài phun nước, ghế, đèn, thuyền, cây, rương, rơm, biển gỗ; bố cục Sảnh theo ảnh `sobi_world_lobby.png`. Art Sobi Farm không đụng.
- **Giao diện:** gợi ý phím thành "biển gỗ" nhỏ có mũi chỉ, phím bấm như phím bàn phím; nút "Ra Sảnh" ở HUD; màn đổi phím có phím dạng nút bấm, báo lỗi rõ; hợp màn hẹp và `prefers-reduced-motion`.
🧪 `npm run check` xanh, e2e 6/6 (đã sửa theo luồng mới).
⚠️ Lưu ý: ảnh tham khảo là ảnh mô phỏng nên art cắt ra là bản tạm; thư mục `asset/` bạn đang sắp xếp lại (chưa commit) không bị đụng. Admin sửa được vật, cổng, vùng đi, điểm xuất hiện của Sảnh; đường/biển (`ground`) sửa trong `content/plaza/layout.json`.

### 2026-10-09 — GĐ3 hoàn thành: nhân vật và Sảnh Sobi
✅ Đã làm:
1. (đã đổi, xem mục cập nhật phía trên: nhân vật chỉ ở Sảnh/Adventure) `systems/character` (thuần, có test): đi 8 hướng (chéo không nhanh hơn), hộp chân va chạm, trượt dọc tường, không xuyên vật mỏng khi frame chậm, `settle` đẩy ra khỏi vật cản, tầm với để tương tác. Số liệu `content/shared/character.json`.
2. Tương tác: gần vật → gợi ý phím (`[E] Vào Sobi Farm`), bấm E dùng vật gần nhất. Bấm chuột vào vật = nhân vật đi tới rồi dùng.
3. `core/settings` + màn **Phím điều khiển** trong Cài đặt: WASD/mũi tên, E, I, C, Esc; 2 phím mỗi hành động, kiểm tra trùng và phím hệ thống, bấm ô rồi nhấn phím; lưu `settings.json` riêng (desktop: ghi tạm rồi đổi tên; web: localStorage); file hỏng → mặc định; lỗi ghi hiện ra.
4. Sảnh Sobi (`src/areas/plaza`, `content/plaza/layout.json`): 5 cổng (Chuồng heo, Khu vườn, Biển, Cây cao, Cổng dịch chuyển). Chuồng heo mở; 4 cổng còn lại khóa, đứng gần hiện "Sắp ra mắt" + điều kiện mở (Farm Lv3…), ổ khóa trên cổng, bấm E phát tiếng lỗi. Area chưa làm khai báo bằng `planned: true`.
5. Chuyển cảnh Sảnh ↔ Farm (`app/areaFlow.ts`): gọi `onExit/onEnter` của Area; Farm ngủ/thức theo scene, số liệu vẫn chạy cùng công thức. Farm có biển "Ra Sảnh".
6. Farm: mọi thao tác qua nhân vật (máng, giếng, cửa hàng, kho, bảng đơn, sưu tập, heo, hộp quà); thao tác hàng loạt vẫn bằng chuột qua UI. Phím I/C/Esc mở Kho/Sưu tập/Cài đặt.
7. Mở game luôn ở Sảnh; save v9 giữ `player` (vị trí, hướng), migration v8→v9. Thoát trong Area → mở lại trước cửa Area đó.
8. Art placeholder đã đăng ký manifest (nhân vật 12 khung, 4 cổng, biển chỉ đường, ổ khóa); danh sách ở `docs/ASSET_TODO.md`.
9. Admin: Bố cục có chọn **Nông trại / Sảnh Sobi**; Sảnh sửa được vật, cổng (id Area, chặn đường), vùng đi, điểm xuất hiện, tầm với; luật: mỗi Area đúng 1 cổng đang hiện; Farm cần đúng 1 lối ra.
10. Test: ~25 test mới (phím, settings, nhân vật, cổng/điều kiện, vị trí xuất hiện, save v9, flow, **đi lại giữa các nơi không đổi số liệu**, layout đi được tới mọi cổng/vật), e2e Sảnh→Farm→Sảnh + đổi phím + nhớ vị trí; e2e cũ sửa theo luồng mới.
🧪 Đã kiểm tra: `npm run check` xanh; `npm run test:e2e`; chạy bản build bằng Playwright-Electron (đi, vào Farm, gợi ý phím, chụp màn hình). Chưa kiểm: chơi tay lâu dài, `dist:win` (GĐ4).
⚠️ Quyết định tự đưa ra (decision 010): Sảnh không là AreaModule; một canvas nhiều scene; phím theo `KeyboardEvent.code`; cổng Area `planned` không bao giờ mở dù đủ điều kiện; HUD Sảnh = HUD Farm ẩn máng/đàn heo/cảnh báo; tutorial chỉ trong Farm; mở game ở Sảnh dù lần trước thoát trong Farm.
⚠️ Còn mở: art thật (ASSET_TODO); chuyển cảnh chưa có hiệu ứng mờ dần; `unlockedAreas` chưa tự mở theo cấp (GĐ5); Bảng đơn hàng/Chợ/NPC ở Sảnh thuộc GĐ6.
👉 Bạn cần: chơi thử đi lại ở Sảnh và Farm, đổi phím trong Cài đặt, xem Admin → Bố cục → Sảnh Sobi.

### 2026-10-09 — GĐ2 hoàn thành việc 5–11 (chờ duyệt để merge `main` + tag `phase-02`)
✅ Đã làm:
5. **Xuất chuồng** thay "Bán" (UI, lịch sử giao dịch; id nội bộ `sellPig`/`PIG_SOLD`/`PIG_SELL` giữ nguyên): từ giai đoạn Adult (≥ 50% lớn). Giá = giá gốc giống × Quality (tâm trạng
   trung bình suốt đời: ×1 / 1,2 / 1,5 / 2 / 3) × cân nặng (/ chuẩn của giống) × sức khỏe (−10%/ngày bệnh, tối đa −30%, khỏi là hồi đủ) × chợ (0,9 / 1,0 / 1,2 theo ngày). Hộp thoại
   xuất chuồng liệt kê từng hệ số. Decision 009.
6. **Dọn phân**: nút "Dọn phân" ở Giếng nước; mỗi đống thành 1 `item_manure` trong túi đồ chung (túi đầy thì bỏ phần dư), 2 KN/đống; bán được (6 Sobi Coin/cái) ở màn Túi đồ.
7. **Máng có cấp** 30 / 80 / 200 phần (giá nâng 0 / 1.200 / 4.000 Sobi Coin), nâng trong hộp thoại máng; sức chứa không còn theo cấp người chơi. Save cũ: cấp suy ra từ sức chứa.
8. **Màn hình "Trong lúc bạn vắng mặt"** dựng từ `getSummary(events, world, now)` của Area: số liệu đã xảy ra (sinh, lớn, bệnh, nguy kịch, mất, đơn, quà) + việc cần làm ngay
   (heo nguy kịch / bệnh, phân chưa dọn) kèm nút đi tới chỗ cần xử lý (heo, giếng, máng).
9. **Cảnh báo**: nút ⚠ ở thanh trên ("N heo bệnh" / "N heo nguy kịch!", đỏ nhấp nháy) mở heo cần chăm; thẻ heo ghi "Nguy kịch"; bảng heo ghi thời gian còn lại trước khi nguy kịch / mất heo.
10. **Admin**: ⏩ Tua thời gian (+1 giờ / +1 ngày / +7 ngày: lùi mọi mốc thời gian của save, lần mở game kế tiếp bù đúng khoảng đó); trang **Số liệu** sửa mọi con số của
    thời gian, sức khỏe, giá trị, chất lượng, túi đồ và cân bằng Nông trại (chỉ số; server kiểm bằng schema của game trước khi ghi).
11. **Test**: tổng ~855 unit/script test + 4 e2e. Mới: nhất quán 1 phút vs 10 phút; bù 30 ngày (nhẹ: ~0,2 giây; nặng 24 heo bỏ bê: dưới 3 giây); bệnh → nguy kịch → chết đúng mốc;
    bảo vệ 72 giờ; chống lùi giờ; ân hạn 12 giờ; Xuất chuồng (từng hệ số giá); phân và máng; màn vắng nhà; cảnh báo; tua thời gian của Admin; e2e "bỏ nông trại 3 ngày".
🧪 Đã kiểm tra: `npm run check` xanh; `npm run test:e2e` 4/4 (build web + Electron); Admin chạy thật (`/numbers` nhận số đúng, từ chối dữ liệu sai / sửa chữ / file lạ);
   `npm run sim:economy` OK. Chưa kiểm: `npm run dist:win` (GĐ4), chơi bằng tay lâu dài.
⚠️ Quyết định tự đưa ra:
- Hệ số rarity của spec (1/1,5/2,5/4/7) **không nhân thêm** vì giá gốc từng bậc (`sellGold`) đã mang bậc hiếm (decision 009); Quality ×3 làm heo chăm tốt có giá cao hơn Sobi Farm nhiều
  (PINK 48 giờ: lãi 525 / 765 / 2.925 Sobi Coin cho Thường / Tốt / Hoàn hảo): tiến trình mở chuồng nhanh hơn; cân lại khi có Garden (thức ăn tự làm).
- Máng cấp 3 giá 4.000 chưa kèm vật liệu Adventure (spec ghi "4.000 + vật liệu"): chờ GĐ có Adventure.
- Trần Quality không đặt cho máng tự động (luật "tự động tối đa Good" của Lore) — chưa có cơ chế phân biệt chăm tay / máng: để GĐ6+ khi thêm Bond và vuốt ve.
- Bond, vuốt ve, thức ăn cao cấp / cỏ / món yêu thích (GAME_BALANCE §2.3) chưa làm: không thuộc 11 việc của GĐ2.
- Đơn hàng vẫn đo "vui vẻ" cũ (đói + sạch); chỉ giá không còn dùng nó.
⚠️ Còn mở: xem "Vấn đề còn mở" bên dưới.
👉 Bạn cần: chơi thử (tua bằng Admin 1 ngày và 4 ngày sau 72 giờ bảo vệ), duyệt để merge `main` + tag `phase-02`.

### 2026-10-09 — GĐ2 việc 1–4 xong, **dừng chờ duyệt** trước việc 5–11
✅ Đã làm:
1. `core/clock`: 4 buổi (`content/shared/time.json`), `awayWindow` (trần 30 ngày, giờ máy lùi). Store: `snapshot.clockRewound`, `CatchupInfo.capped`.
2. `core/simulation`: lát ≤ 1 phút (online) / 10 phút (offline) trên lưới giờ địa phương; `registry.advance` dùng nó; hook mới `AreaModule.rebase`. Xem decision 008.
3. Farm.simulate theo thang GĐ2: đói −8/giờ, sạch −4/giờ (−1/giờ mỗi đống phân, tối đa 4), năng lượng −5/giờ thức / +12/giờ ngủ (ngủ ở buổi Đêm), lớn
   48 giờ × hệ số rarity (1 / 1,25 / 1,5 / 2 / 2,5) với 4 giai đoạn Baby <12,5% · Young <50% · Adult <100% · Mature = 100%, chỉ lớn khi đói > 30 và không bệnh,
   cân nặng theo giai đoạn, phân 1 đống / 8 giờ / heo từ Young (tối đa 12 đống), máng tự ăn khi đói < 40. Trường mới (tùy chọn, không cần migration): `energy`,
   `poopProgress`, `illRisk` trên heo; `manure`, `graceUntil`, `memorials` trên Farm.
4. `systems/health`: bệnh theo giờ (`content/shared/health.json`: đói 0 +15%, sạch < 20 +10%, tâm trạng < 20 +5%), nguy kịch sau 48 giờ bệnh, chết sau 72 giờ,
   không chết khi bù offline + ân hạn 12 giờ, thuốc chữa ngay + miễn bệnh 6 giờ, 72 giờ đầu của save mới không bệnh; sự kiện `PIG_BECAME_CRITICAL`, `PIG_DIED`
   (→ `creature.critical`, `creature.died`), toast + tóm tắt vắng nhà; heo chết để lại dòng kỷ niệm (`memorials`).
🧪 Đã kiểm tra: `npm run check` xanh (67 file, ~820 test); `npm run test:e2e` 3/3; `npm run sim:economy` OK. Test mới: `clock`, `simulation` (lát, nhất quán 1 phút vs 10 phút
   trong 1 ngày, bù 30 ngày < 3 giây, trần 30 ngày, lùi giờ, đi bộ bỏ mặc: bảo vệ 72 giờ → bệnh → nguy kịch +48 giờ → chết +72 giờ, bù offline 12 ngày), `mortality`
   (nguy kịch, chết, ân hạn, thuốc kịp thời, phân, ngủ), rủi ro bệnh (`systems.test`).
⚠️ Quyết định tự đưa ra (ghi để duyệt):
- Chia lát thay vì sửa thành "bước cố định": giữ công thức giải tích sẵn có; bệnh đổi sang ngân sách rủi ro tích lũy để hai chế độ ra cùng kết quả (decision 008).
- Giữ giá thức ăn 25 / +50 đói, thuốc 100 và hệ số giá rarity cũ; `sim:economy` vẫn qua (PINK: 7 phần ăn = 175 Sobi Coin / 48 giờ, lãi 165–765). Tính lại cùng công thức giá ở việc 5.
- Cân nặng = tỉ lệ × `maxWeight` của hạng (2% / 5% / 60% / 100% tại 0 / 12,5 / 50 / 100%), chưa dùng cho giá (việc 5).
- Mood cho rủi ro bệnh = trung bình (đói, sạch, năng lượng); "hạnh phúc" dùng cho giá/đơn hàng chưa đổi (đổi cùng công thức giá ở việc 5).
- Việc bán/đơn hàng vẫn yêu cầu Mature (100%) như cũ; việc 5 chuyển sang Adult (≥ 50%) khi đổi thành "Xuất chuồng".
- Nhãn giai đoạn: Adult = "Heo lớn", Mature = "Trưởng thành".
⚠️ Hệ quả cần biết:
- Heo trong save Sobi Farm cũ giữ nguyên `growthProgress`; vì thang mới dài hơn 24 lần nên heo đang ở 50% lúc đó sẽ thành "Adult" (bằng 24 giờ lớn). Không mất heo/tiền.
- Máng và nhu cầu đã chậm lại nhiều (đói đầy → 0 sau 12,5 giờ thay vì 2 giờ).
- Bù offline dài sinh sự kiện theo từng lát (mỗi đơn hàng/quà/lần bệnh một sự kiện); màn hình "vắng nhà" (việc 8) sẽ gom lại cho gọn.
👉 Bạn cần duyệt: thang số trên, cách xử lý chết/ân hạn, và có làm tiếp việc 5–11 không.

### 2026-10-09 — GĐ2 kế hoạch (trước khi code)
**Hiện trạng đã đọc:** mô phỏng Farm là *giải tích* (`advanceWorld` → `advancePig` → `systems/creature/advance`): một lời gọi
đúng cho 1 giây hay 30 ngày; máng tự ăn tính đóng (`trough.ts`); bệnh = hazard không nhớ (5%/10 phút khi sạch < 30, ×2 khi đói 0, 1 lần/ngày),
không có chết; store tick mỗi 1 giây và gọi `catchup` khi mở/hiện lại; không có trần 30 ngày, không chống lùi giờ.
**Giữ:** công thức giải tích trong lát cắt, `Clock` inject, `rng` inject, store/persist, các sự kiện `PIG_*`.
**Thêm theo bước:**
1. `core/clock`: 4 buổi (`content/shared/time.json`: Sáng 05–10, Ngày 10–17, Chiều 17–20, Đêm 20–05), `awayWindow` (trần 30 ngày, phát hiện lùi giờ).
   Store dùng nó: lùi giờ → không mô phỏng ngược, báo `clockRewound` trong snapshot; trần 30 ngày → mô phỏng 30 ngày đầu rồi `rebase` mốc Area về `now`.
2. `core/simulation`: chia khoảng thời gian thành lát ≤ bước (online 60 giây, offline 10 phút), lát **canh theo lưới giờ địa phương** để mốc buổi
   (05/10/17/20 giờ) luôn trùng ranh giới lát; gọi `simulate` của từng Area theo lát. `registry.advance` dùng nó. Hook mới của Area: `rebase`.
3. `Farm.simulate`: đói −8/giờ, sạch −4/giờ (+ −1/giờ mỗi đống phân, tối đa −4), năng lượng −5/giờ thức, +12/giờ ngủ (ngủ ban đêm),
   lớn theo 4 giai đoạn (Baby/Young/Adult/Mature, hệ số rarity 1/1,25/1,5/2/2,5, chỉ lớn khi đói > 30 và không bệnh), cân nặng, phân 1 đống/8 giờ (Young+),
   máng tự ăn khi đói < 40. Save: farm slice v1 → v2 (thêm `energy`, `poopAcc`, `manure`).
4. `systems/health`: nguy cơ bệnh theo giờ (đói 0 +15%, sạch < 20 +10%, tâm trạng < 20 +5%) dưới dạng **ngân sách rủi ro tích lũy** (bệnh khi
   tích lũy ≥ ngưỡng lấy từ rng seed theo id + số lần bệnh) để kết quả không phụ thuộc cỡ lát; nguy kịch 48 giờ, chết 72 giờ, không chết trong bù offline
   và ân hạn 12 giờ sau khi mở game, thuốc chữa ngay + miễn bệnh 6 giờ, 72 giờ đầu của save mới không bệnh.
**Quyết định tạm (hỏi lại nếu bạn muốn khác):** giữ giá thức ăn 25 / +50 đói và hệ số giá rarity cũ ở bước 1–4 (đổi cùng công thức giá ở việc 5, bằng `sim:economy`).
**Điểm dừng:** sau 1–4 báo cáo, chờ duyệt rồi mới làm 5–11.

### 2026-10-09 — GĐ1: khôi phục, đối chiếu spec mới, hoàn tất bước 7–9
✅ Đã làm:
- Đối chiếu kế hoạch với code: bước 1–6 đã xong ở các commit trước (guard, `areas/farm`, save v8 + backup + thư mục SobiWorld,
  content JSON + zod, core economy/inventory/items/events/progression, systems, area-registry + `_template`, Admin ghi JSON).
- Tên tiền hiển thị: **Sobi Coin** (spec V2 §6), thay "Coins" trong `vi.ts` và 3 test.
- Item có `category` + `rarity` (spec V2 §6) trong schema và `items.json`.
- Test quét chuỗi: `tests/unit/noHardcodedText.test.ts` (không có chuỗi tiếng Việt ngoài `src/i18n`, trừ 4 file chỉ Admin thấy).
- Decision 005 (đóng gói Electron), 006 (content JSON + id); README cho `content/`, `src/core`, `src/systems`, `src/areas/farm`, `src/app`.
🧪 Đã kiểm tra: `npm run check` xanh (64 file, 751 test); `npm run test:e2e` (build web + electron + 3 e2e) pass;
Admin chạy thật: `GET /__admin/files` 200, `POST /__admin/products` với dữ liệu không đổi → 200 và không có diff, dữ liệu sai → 400.
Chưa kiểm: `npm run dist:win` (installer), chạy Electron thủ công, thử luồng chơi bằng tay.

⚠️ Spec mới (c35d8c8: lore, Garden, Aquarium, Cloud, Adventure, animation) — ảnh hưởng ở mức kiến trúc:
- Dữ liệu tiến trình `progression.areas.<id>.xp` đáp ứng cả hai cách: V2 ghi Level riêng từng Area + World Development,
  còn Cloud/Lore ghi một Sobi World Level chung (World EXP). **Chủ dự án cần chốt ở GĐ6**; GĐ1 không cần đổi code.
- Túi đồ 40 ô, stack 99 đã đúng (`content/shared/inventory.json`); Cloud §XVIII (50–150 ô) mâu thuẫn, Lore §5 đã bảo xóa.
- Essence, hạt giống, nguyên liệu sẽ là item trong `items.json` khi tới GĐ5+ (cần thêm giá trị vào `ITEM_CATEGORY_VALUES`).
- Rarity 6 bậc có Mythic (V2); code hiện 5 bậc, Mythic dành riêng, thêm khi có species cần.
- Garden/Aquarium/Cloud/Adventure: không làm gameplay ở GĐ1. Area mới đi theo `src/areas/_template`.

⚠️ Chưa làm, có chủ ý:
- Bù offline tối đa 30 ngày + chống lùi giờ (ARCHITECTURE §9): Farm mô phỏng giải tích theo thời gian thực, đổi sẽ đụng
  gameplay; làm cùng `simulate()` chuẩn ở GĐ2.
- Tách `src/i18n/vi.ts` thành nhiều file theo namespace (kế hoạch bước 7): bảng chuỗi đã tập trung một chỗ, tách chưa có lợi ích.
- Tên trong content vẫn là `nameVi`/`descVi`, chưa là `name: { vi }`: đổi khi thêm ngôn ngữ thứ hai.

### 2026-10-05 — GĐ1 Bước 1: kiểm tra code Sobi Farm
✅ Đã làm: đọc toàn bộ code (core, store, game, ui, platform, electron, admin, guard), viết `docs/archive/plans/AUDIT_AND_PLAN.md`
(bản đồ code → core/systems/areas/content/admin, chỗ hard-code, so số với GAME_BALANCE, save v8 + migration,
đóng gói, kế hoạch 9 bước, rủi ro, 10 câu hỏi). Chưa sửa code.
⚠️ Phát hiện: GAME_BALANCE §6 (thức ăn 6 Coins) mâu thuẫn thang tiền Sobi Farm (thức ăn 25) — câu hỏi 5.

### 2026-10-04 — Tạo repo Sobi World
✅ Đã làm:
- Tạo repo `Sobi_World`, nhập toàn bộ lịch sử Sobi Farm (nhánh `start/unimo-v2` → `main`, giữ 54 tag), tag `sobi-farm-final`.
- Tài liệu Sobi World vào `docs/`; tài liệu Sobi Farm vào `docs/archive/sobi-farm/`; `CLAUDE.md`, `README.md` mới.
- Ghi 4 quyết định: `001` cấu trúc repo, `002` sinh vật có thể chết, `003` thang thời gian/bộ số, `004` lưới an toàn offline.
- Cập nhật SPEC (§2 bệnh/chết), ARCHITECTURE (§2 cấu trúc, §9 chuyển save cũ), GAME_BALANCE (thời gian, lớn, bệnh, giá),
  ROADMAP (ghi chú GĐ4), HUONG_DAN (mục A xong, prompt GĐ1), AGENT_RULES (nhánh, cổng chất lượng, ưu tiên decisions).
- Thêm `.gitattributes` ép LF (checkout CRLF làm hỏng test round-trip của admin config).

🧪 Đã kiểm tra: `npm ci` + `npm run check` xanh — 57 file test, 667 test.

## Chênh lệch số so với Sobi Farm (cần xử lý ở GĐ2)
- Đói 2 giờ → 12 giờ; sạch 5 giờ → 24 giờ; thời gian lớn theo rarity mới (decision 003).
- D21 "không chết" → chết sau 72 giờ bệnh, có ân hạn 12 giờ sau bù offline (decision 002, 004).
- Giá chuồng/máng trong GAME_BALANCE §2.6 viết theo thang 360 Coins; quy đổi sang thang tiền Sobi Farm (heo 500).

## Vấn đề còn mở
- (Đã xử lý ở GĐ1) skill `spec-to-source` đã xóa, guard nằm ở `scripts/guard/`; thư mục save đã chuyển sang `%APPDATA%\SobiWorld` kèm sao chép save cũ.
- `npm ci` báo vài cảnh báo `npm audit` (thư viện dev) — chưa xử lý.

### 2026-10-10 — GĐ6 hoàn tất (số cân bằng đã được chủ dự án duyệt; v0.6.0, `release/SobiWorld-Setup-0.6.0.exe` qua verify:build + verify:installer; chờ chơi thử nhiều ngày, rồi merge `main`, tag `phase-06`)
(ghi chú tiến độ trước đó:)
### GĐ6 đang làm (nhánh `phase-06-engagement`, chưa xong, chưa duyệt số)
✅ Đã làm: World Level chung (decision 007/013, bảng 100·n^1,5, 20 cấp); Bond (vuốt ve, món yêu thích, tim nâng Quality, tâm trạng món ăn vặt); mục đích nuôi (Xuất chuồng/Giống/Thú cưng); `core/goals` (Bảng đơn Sảnh, mục tiêu ngày, thành tựu trả Ngọc, quà đăng nhập), Codex + mốc thưởng, save world v10 (migration từ v9), bước `settle` trong store; Chợ theo ngày; trang trí đặt/cất/dời; chip "việc tiếp theo" + NPC Farm/Garden; trạm Bảng đơn ở Sảnh; Admin Số liệu mở rộng; script `npm run sim:week`.
✅ Đã bổ sung (phiên 2): tutorial thêm 2 bước (vuốt ve/Bond; Bảng đơn + chip Việc tiếp theo, tổng 7 bước), decision 013 ghi bước 8, README cho core/goals, core/collection, systems/bond, plaza; sửa e2e theo save v10 và click cổng Garden tự vào.
⚠️ Còn lại: **chủ dự án duyệt số cân bằng** (`npm run sim:week`: Garden mở ~ngày 4,5, cấp 5 ở ngày 7; cấp chậm hơn Sobi Farm cũ) — điểm dừng của prompt GĐ6; sau đó mới tăng version và build bản desktop (`npm run dist:win`). Chưa chơi tay các màn mới ngoài thử nhanh trong trình duyệt; vị trí trang trí thay thế chưa nhìn.

### 2026-11-08 — Kế hoạch nâng cấp Admin được duyệt
Danh sách việc đầy đủ (9 bước: tắt âm mặc định, hết giật màn hình, sidebar + tìm nhanh, rà lỗi, tên thay id, xưởng hoạt họa, an toàn dữ liệu, sửa mọi area, khép lại): `docs/ADMIN_UPGRADE_PLAN.md`. Chưa bắt đầu làm.

### 2026-11-08 — Overnight hardening, nhóm A + B (nhánh `overnight-hardening`)
✅ Đã làm: A1 tiền hữu hạn; A2 xử lý lỗi toàn cục (tick/dispatch/renderer/main + error.log); A3 save an toàn (lỗi code ≠ lỗi dữ liệu, tạo lại slice Area); B1 gộp ghi đĩa; B2 catch-up 30 ngày nhanh hơn (~0,85 → ~0,53 s); B3–B7 settings/watch/hash/import/export/app://; B8 hộp thoại câu cá; B9 thông báo dọn phân khi túi đầy. Decision 052.
🧪 Đã kiểm tra: typecheck, lint, guard xanh; vitest 1860 test xanh (trừ `assetsCheck` đã chậm sẵn từ baseline, chưa chạy lại trong nhóm này).
⚠️ Quyết định: slice Farm hỏng cũng được tạo lại (bản gốc giữ ở `before-slice-repair-*`); test cũ "slice hỏng bị từ chối" đổi thành "được tạo lại".
👉 Chủ dự án cần kiểm tra: chơi thử thoát/mở lại game, màn "Game gặp lỗi", thông báo slice được sửa.
➡️ Bước tiếp theo: nhóm C (nâng cấp Admin).

### 2026-11-09 — Overnight, nhóm C (Admin, nhánh admin-upgrade → merge vào overnight-hardening)
✅ Đã làm: âm thanh tắt mặc định chỉ cho save mới; hết giật màn hình (redraw guard + `npm run admin:scrollcheck`); sidebar thu gọn, chế độ biểu tượng, Ctrl+K tìm nhanh, phím tắt; kiểm tra trang tự động (`npm run admin:audit`, sửa lỗi NaN viewBox, tràn ngang, favicon 404); sao lưu tự động file content trước mỗi lần ghi + khôi phục.
⚠️ Chưa làm: bước 5 (tên thay id), 6 (xưởng hoạt họa), 7.1/7.3, 8 (sửa mọi area), 9. Chi tiết: docs/ADMIN_UPGRADE_LOG.md.
👉 Chủ dự án cần kiểm tra: mở `npm run admin`, thử Ctrl+K, thu gọn sidebar, nút 🕘 Sao lưu ở trang Nội dung.
➡️ Bước tiếp theo: bước 5 và 8.0 của kế hoạch admin.

### 2026-11-09 — D1 Sức khoẻ save (feat/save-health)
✅ Cài đặt có nút "Kiểm tra file lưu" (đọc lại như lúc mở game, báo từng khu, không sửa/ghi) và cảnh báo khi bản sao lưu mới nhất quá 7 ngày; màn recovery đã có chọn backup từ trước.
🧪 Đã kiểm tra: typecheck, lint, guard; 1877 test xanh (trừ assetsCheck chậm sẵn).
👉 Chủ dự án cần kiểm tra: Cài đặt → Kiểm tra file lưu trên bản desktop.

### 2026-11-09 — D6 tay cầm cơ bản (feat/gamepad)
✅ Tay cầm: d-pad/cần trái để đi, A tương tác, X Codex, Y túi, Start menu; đi qua đúng phím người chơi đã gán. Cỡ chữ và chế độ màu đã có từ GĐ13.
⚠️ Chưa thử với tay cầm thật, chỉ test bằng nguồn giả.

### 2026-11-09 — D5 gợi ý cặp lai (feat/pedigree)
✅ Hộp thoại phối giống đánh dấu ★ bạn phối tốt nhất (cơ hội ra giống chưa có trong Codex, độ hiếm) và cảnh báo cùng huyết thống. Cây phả hệ (các đời tổ tiên) đã có sẵn từ GĐ7.

### 2026-11-09 — D2 nhiệm vụ tuần liên khu (feat/weekly-goals)
✅ 4 nhiệm vụ mỗi tuần trải khắp các khu (thứ Hai đổi mới), thưởng Sobi Coin + Ngọc, thưởng cả tuần thêm Vé Lễ Hội; save lên v12 kèm migration; decision 053. Số liệu là bản đầu, chỉnh trong Admin.
👉 Chủ dự án cần kiểm tra: mở bảng Mục tiêu, xem mục "Nhiệm vụ tuần"; số thưởng có hợp lý không.

### 2026-11-09 — D3 hội thi heo theo mùa (feat/pig-show)
✅ Nút "Dự thi" ở bảng heo: mỗi heo thi 1 lần mỗi mùa (28 ngày), điểm từ phẩm chất, độ hiếm, tính trạng, thân thiết, đời, phả hệ, chăm sóc + may mắn (rng inject); hạng 1–3 và quà tham gia trả Sobi Coin + Vé Lễ Hội qua ledger. Số liệu `content/farm/show.json`; không cần migration (trường tuỳ chọn). Decision 054.

### 2026-11-09 — D4 Vết Nứt theo ngày (feat/rift-daily)
✅ Mọi chuyến Vết Nứt trong một ngày game dùng cùng seed (cùng các tầng); mỗi chuyến kết thúc ghi một dòng vào bảng điểm local (slice Adventure v8 + migration), hiện top 5 giữa các tầng. Decision 055.

### 2026-11-09 — D8 mini-game nhịp cho Garden/Cloud (feat/rhythm-minigame)
✅ Ở hộp thoại ô đất có thêm nút "🎯 Đúng nhịp" (3 lượt bấm khi vạch qua vùng xanh): điểm đổi thành tiền thưởng nhỏ qua ledger (`MINIGAME_TIP`); nút "Làm nhanh" vẫn tưới như cũ, không thưởng. Toán thuần `systems/minigame/rhythm.ts`, số liệu `content/shared/minigame.json` (chỉnh trong Admin). Không đổi save.

### 2026-11-09 — D9 album ảnh (feat/album)
✅ Cài đặt › Album ảnh › "📷 Chụp ảnh": lưu PNG của sân khấu hiện tại qua hộp thoại lưu (desktop: IPC `unin:save:savePhoto`, ghi atomic, chỉ nhận PNG; trình duyệt: tải về). Không gửi đi đâu. Canvas Phaser giữ drawing buffer để chụp được.
⚠️ Tuỳ biến đồ trang trí: nông trại đã có từ GĐ6 (đặt / cất / dời). Trang trí Sảnh (Plaza) CHƯA làm: cần trường save mức thế giới + dựng sprite trong PlazaScene + art, để dành cho GĐ14.

### 2026-11-09 — Overnight, tổng kết lượt 2
✅ Làm thêm: Admin bước 6–9 (xưởng hoạt họa, chưa lưu chung + diff, trung tâm kiểm tra dữ liệu, so sánh cân bằng, sao lưu, CSV/JSON, bảng sức khỏe), D2 nhiệm vụ tuần, D3 hội thi heo, D4 Vết Nứt theo ngày, D5 gợi ý cặp lai, D7 cho ăn tất cả, D8 mini-game nhịp, D9 album ảnh. Decision 052–055.
⚠️ Chưa làm: trang trí Sảnh (Plaza), form lớp trong xưởng hoạt họa, picker dùng chung cho mọi ô id, ảnh chụp UI. Chi tiết: docs/OVERNIGHT_LOG.md.
