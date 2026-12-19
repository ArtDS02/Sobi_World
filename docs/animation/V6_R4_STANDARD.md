# CHUẨN V6 R4 — DỰNG LẠI ANIMATION SKILL V6

> **Trạng thái:** chuẩn bắt buộc cho mọi skill V6 làm lại theo R4 (decision 094), áp dụng từ 2026-12-19. Văn bản này cụ thể hóa `docs/SKILL_ANIMATION_STANDARD.md` (gọi tắt là **SAS**) cho lớp V6. Hai văn bản phải dùng cùng nhau. Khi mâu thuẫn: SAS thắng về nguyên tắc, văn bản này thắng về số đo và kỹ thuật vẽ của V6.
>
> **Nguồn số liệu:** 6 skill mẫu, 7 skill L1/L2 đã duyệt, cùng lời chấm của reviewer và chủ dự án (`docs/animation/vfx3d/SCORES.md`, mục V6 R4; `docs/agent-loop/v6-r4/STATE.md`).

---

# 1. NGƯỠNG VÀ CỔNG

- **Ngưỡng đạt:** mọi khóa (cast, `_plus`, `_tell`, `_proc`) phải ≥ **7,5 / 10** theo SAS §7, và ≥ điểm R3 + 2. Chủ dự án đã từ chối hạ ngưỡng, không đề xuất hạ nữa.
- **Cổng cứng:** vi phạm bất kỳ mục nào ở §5 (KHÔNG ĐƯỢC) thì điểm tối đa là **6,5**, dù các tiêu chí khác tốt đến đâu.
- **Tự chấm thường cao hơn chủ dự án 0,5–1 điểm.** Một khóa chỉ coi là đạt khi tổng ≥ 7,5 **và** không tiêu chí nào < 1,5, trừ tiêu chí 5 khi chưa đo FPS.
- **Tối đa 3 vòng sửa** mỗi skill. Vẫn trượt thì dừng, commit bản tốt nhất, ghi "chờ chủ dự án quyết" vào SCORES và STATE.
- **Sửa thế nào:** lỗi về **hình xấu** (phẳng, như icon, như vệt kem, như dây thừng, như cái phễu) thì **đổi kỹ thuật vẽ**, không chỉnh số. Lỗi **cơ học** (cỡ, alpha, vị trí, thời điểm) thì chỉnh số.

---

# 2. BỐN PHA — ĐỊNH NGHĨA ĐO ĐƯỢC

Mốc lấy từ `V6_TRACKS` (`release`, `impact`, `settle`, `end`, `hits`) và `v6Gap(track)`. **Không đổi nhịp.**

| Pha | Khoảng | PHẢI THẤY | KHÔNG ĐƯỢC |
|---|---|---|---|
| **Tụ lực** | 0 → `release` | Hạt hút vào (≥ 12 hạt có hình, không phải chấm mềm); quầng hoặc vật chủ đạo **lớn dần tại chỗ** (từ ≤ 30 % lên ≥ 70 % cỡ cuối); người tung có tư thế và move tụ (lớp dàn dựng lo phần này). Ở khung `release × 0,45` đã thấy rõ vật đang hình thành. | Vật bật ra đầy đủ trong < 100 ms; vật trượt ngang vào chỗ; pha trống. |
| **Thi triển** | `release` → `impact` | Vật chủ đạo đã thành hình và di chuyển hoặc vươn tới đích; giữ tốc độ đoạn cuối (tăng tốc vào cú trúng). Đòn chém hoặc tia xả trong 50–110 ms. | Bay đều tốc độ như trôi; vật dừng giữa đường. |
| **Bùng nổ** | `impact` → `settle` | Mỗi đích **một cú trúng riêng**, lệch `v6Gap` ms theo thứ tự `env.struck`; mỗi cú có lóe nhỏ + vòng chấn trên đất hoặc mảnh vụn + phản ứng của vật; **cú cuối lớn nhất** (vòng chấn ≥ 1,25 × cú đầu). Hỗ trợ: vòm, hồi, tăng mở ra trên từng đồng đội. | Một vụ nổ chung giữa hàng; quầng to giữ suốt hit-stop; cú sau nhỏ hơn cú trước. |
| **Giảm dần** | `settle` → `end` | Tan **so le** (khói mảnh bay lên, mảnh nảy rồi nằm, ánh nhạt dần, vật chìm từng tầng); ở `end − 120` còn dư âm mờ; ở `end` rỗng. | Hết đột ngột (đang đầy rồi rỗng); mọi thứ tắt cùng lúc; còn vật ở `end`. |

**Lớp dàn dựng** (`content/schemas/adventure/v6Stage.ts`) đã lo phần tư thế, tụ lực theo hệ, tint, rung, một lần hit-stop ở cú trúng cuối, chớp theo bậc, đích nhấc hoặc giật lùi. Hiệu ứng **không tự thêm** chớp toàn màn hay rung.

---

# 3. THEO LOẠI ĐÒN (AIM) VÀ NHÁNH

| Loại | Hình chủ đạo — cỡ, đo trên khung 1600 px | Vị trí | Riêng |
|---|---|---|---|
| `one` (một đích) | ≥ 1/6 bề ngang (≥ 270 px) ở mốc trúng; T2 ≤ 1,3 × chiều cao đích | Đến từ phía người tung; vật cạnh đích đặt **phía trống** (phía người tung) | Pha tụ ở cạnh người tung, pha trúng ở đích: hai nơi đều phải có hình |
| `pair` / `row` / `cycle` | ≥ 1/3 bề ngang (≥ 530 px) cho cả cụm | Vật trên trời: tâm ở giữa hàng, **tụ tại chỗ**, y ≤ tall × 1,5–1,7 | Mỗi đích một hình riêng, cỡ co theo khoảng cách tới đích gần nhất, **không chồng thành một cụm**; lệch `v6Gap` |
| `self` | ≥ 0,8 × chiều cao người tung | Cạnh người tung **phía địch**, không che người tung | Một vật đọc ra ngay "tự cường hóa" |
| `ally` / `team` | Mỗi đồng đội một vật (vòm, cột, ấn); mũi tên chỉ số 8–10 mũi mỗi người, sống 0,6–0,9 s | Vật sau lưng đội lùi ra sau (z âm) và lên cao, đáy nằm trên đầu đồng đội cao nhất | Nhẹ, ấm, đi lên; T0 không rung, không chớp trắng; T4s là tuyệt kỹ hỗ trợ |
| `_tell` (lượt báo) | Vật báo hiệu thấy rõ (≥ 1/6 bề ngang) | Nhô từ đất lên hoặc tụ tại chỗ | Chỉ báo, **không có cú trúng**; vòng cảnh báo dưới đích đọc được (vạch ≥ 4 px); tắt dần trước `end`; x/z cố định |
| `_proc` (phát tác) | Ngắn (`end` ≈ 890) nhưng có đủ tụ ngắn → trúng → tan | Trên đơn vị gây phát tác (với phản đòn là nguồn đòn) | Phải khác cast ngay từ hình chủ đạo |
| `_plus` (nhánh điều kiện) | Thêm hoặc thay ≥ 1 vật **≥ 5 % bề ngang**, thấy được ở cỡ 600 px | Đúng nơi điều kiện xảy ra (thường là đích 1) | Không chỉ thêm vài hạt nhỏ; các đích không liên quan giữ y hệt cast |

**Lớp 3D luôn vẽ ĐÈ lên sprite.** Vật "sau lưng" đội hình thực ra che mặt nó, nên phải lùi ra sau **và** lên cao.

---

# 4. KỸ THUẬT VẼ THEO HỆ

Chỉ ghép từ bộ phần đã duyệt (`vfx3d/*Parts.ts`), phần chung (`atlas`, `quads`, `lines`, `fxKit`, `glsl`, `effectParts`) và phần R4 đã đạt (`vfx3d/v6/r4/`). Cột "Mẫu" là file r4 kèm điểm đã duyệt; ảnh ở `docs/animation/vfx3d/v6/r4/<id>_sheet.jpg`. Phần đánh dấu *(chưa duyệt)* là code WIP, chỉ tham khảo cách làm.

| Hệ | Hình chủ đạo — kỹ thuật | Phải có | Cấm | Mẫu |
|---|---|---|---|---|
| **Sấm** | Mây: `oceanStormParts.thunderhead` (tấm shader `fbm`, mép ăn mòn, bụng tối, đỉnh bạc) hoặc `stormParts.stormCloud`. Tia: `stormParts.strike` / `forked` lõi trắng quầng vàng, thân ≥ 8 px, ≥ 3 nhánh, vẽ lại mỗi ~45 ms | Chớp nhánh trong bụng mây ở pha tụ; mỗi đích một tia; `shock` + `scorch` + tia lửa; điện bò tắt so le | Tia mượt như dây; sét < 4 px; mây nhiễu hạt dẹt; mây trượt ngang | `oceanStorm` 043 (8,0); `splitEmber` 048 (7,6) |
| **Nước** | Thân lỏng: `waterParts.liquid` / `springCupParts.waterTube` (viền trắng, dải sáng chạy); sóng: `waterParts.surge`, `tideBallParts.waterCurl` / `rideWave`; bọt: `oceanStormParts.shedFoam`; vũng: `pool`, `ripple` | Mào bọt; vương miện nước ở cú trúng; giọt sơn rơi; vũng gợn | Nón hoặc phễu đục cạnh cứng; nước là vệt kem; cột nước kín che đích; "kính" đứng yên | `tideBall` 042 (7,7); `springCup` 047 (7,8); `oceanStorm` 043 |
| **Lửa** | Lưỡi `flameParts.flame` đứng **sau** một thân sơn che chân lửa (`fireCarpet`); giọt dung nham `splitEmberParts.emberDrop` (vỏ nứt, khe sáng); lụa lửa `silkBloomParts.silk` + `hemFire` | Lõi vàng, vỏ cam; khói mảnh `fireCarpetParts.wisps`; than `coalHeap`; `foeGuard` để lửa không trùm thân đích | Lửa chỉ cộng sáng (mất viền đỏ); ngọn lửa rời cắm trên hình; khối hạt cam như bọt; đáy lưỡi thành đường thẳng | `fireCarpet` 005 (9,0); `silkBloom` 041 (7,5); `emberBed` 044 (7,5) |
| **Thiên nhiên** | Thân, rễ: `plantParts.stem` (ruy băng, gốc ≥ 0,06 tall, cong 3 điểm) hoặc `guardTreeRoot.barkLimb`; hoa: `emberBedParts.petalSheet` / `bloom` (cánh cong, 2 tông); tán: `guardTreeParts.canopy` (khối `fbm`) *(chưa duyệt)* | Lá, cánh hoa `leafBurst`; mầm `sprouts`; mọc, quấn tính lại mỗi khung | Tán là các quad lá rời; thân thẳng tắp; rễ vẽ bằng `lines`; phát sáng (trừ phấn) | `emberBed` 044 (7,5) |
| **Đất** | Đá `stoneParts.rock` / `boulder` (mặt cắt 3 tông); tầng `dawnIsleParts.terrace` + `lip` + `roots`; nứt `cracks`; đồng mức `contours` | Sạn và bụi `rubble`; vật nhô **từ đất lên**; nặng (rơi, rung đất) | Đá phát sáng (trừ ánh trong khe nứt); lơ lửng nhẹ; đáy phẳng như mặt bàn | `dawnIsle` 037 (8,0) |
| **Kim** | Lưỡi, cung: `steelSlashParts.steelArc` (dải thép sơn, phản quang, thon hai đầu); vật đúc: `crackedBellParts.bronzeBell` (lathe), `stake`; vòng: `crackedBellRing.hoop` (torus có khối); mảnh: `bellShards`, `steelFireKit.bounce` + `bounceShadows`; keng: `steelParts.clang` (power ≤ 0,75) | Điểm sáng cứng trên kim loại; mảnh thép, đồng nảy có bóng; rãnh `groove` | Cung trắng đặc như vệt kem; ô vuông hay tròn như icon; mềm, mờ nhòe; khói | `steelSlash` 126 (8,0); `crackedBell` 120 (8,0–9,0) |
| **Ánh sáng** | Tia: `glowParts.ray`; quầng: `halo` (có tia); nắng: `dawnIsleLight.dawnLight` (chùm ấm, alpha ≤ 0,25, màu < 0,9); cầu vồng: `rainBridgeParts.bridge` | Mảng ấm phía dưới; đốm dịu bay lên; vòng rune mảnh | Chói trắng che đơn vị; nét trắng mảnh như laser; rung, giật | `dawnIsle` 037 (ánh sáng); `rainBridge` 039 (7,2, **chưa đạt**: cung nhạt, viền mảnh) |
| **Bóng tối** | Mực: `shadeParts.murk` / `blot` (sơn, mép nhiễu chậm, viền tím); bóng: `inkTwinParts.inkPrint` (SDF + noise); lưỡi mực: `crescentSealParts.inkArc` / `inkMoon`; dải: `twinEclipseSash.sash` *(chưa duyệt)* | Đen mực viền tím, mắt PALE nhỏ; tan nhanh ở chỗ đích | Nét bút nguệch ngoạc làm thân; vũng phẳng là thứ duy nhất thấy được; sáng chói; khối đặc che đích | `crescentSeal` 040 (7,5); `inkTwin` 001 (7,0) |
| **Hư không** | Khe: `riftParts.rift` (đêm có sao, viền lam/hồng), nghiêng 25–35°; dải đêm `starDriftParts.nightBand`; phễu `funnel`; vỡ: `shatter`; sao: `cometOrbitParts.bigStar` *(chưa duyệt)* | Hút → vặn → vỡ → lặng; mảnh không gian khựng, treo, tắt | Màu ngoài tím lam; khe dựng đứng che đích; ngũ giác phẳng; dải hình thoi cạnh thẳng | `starDrift` 038 (7,5) |
| **Hỗ trợ** | `boonParts.dome` (vòm lục giác), `pillar`, `sigil`, `signsUp`; mũi tên `dawnIsleParts.guardArrows`; dấu cộng có viền `rimmedPlus` | Mũi tên đúng **màu chỉ số** (SAS §4); thân đồng đội thấy qua vòm | Rung; chớp trắng; một hình đổi màu dùng cho cả nhóm; dấu cộng phẳng làm hình chủ đạo | `dawnIsle` 037 |
| **Hệ người dùng** (026–033, 123) | Hình trung tính theo hành động (cung `steelArc`, dải năng lượng, vòng `hoop`) tô `$color`, giữ dưới ngưỡng bloom (× 0,85) | Mỗi skill một hình riêng | Một hiệu ứng chung cho nhiều skill | SAS §1, đòn class: `skill_cl_tremor`, `skill_cl_energy_orb` |
| **Lai hệ** (111–118, 121) | Hình chủ đạo theo **hệ chính**; hệ phụ là chi tiết chiếm ≤ 1/3 diện tích hoặc là một pha | Hai chất liệu cùng đúng bảng trên | Hai hình chủ đạo tranh nhau | `oceanStorm` 043; `splitEmber` 048; `emberBed` 044 |

**Kỹ thuật chung đã chứng minh đạt điểm:**
- Tấm shader quay về camera, SDF + `fbm` để có mép ăn mòn: mây, tán, bóng, đĩa.
- Lathe cho vật tròn xoay: chuông, chén, cột.
- Ruy băng sơn có dải phản quang: cung, lưỡi, quỹ đạo.
- Torus cho vòng có khối.
- Mảnh 3D rơi nảy có bóng.
- `rewindGuard` để tua lại cho đúng.

**Kỹ thuật CẤM** (đều đã làm trượt điểm): nét `lines` gấp khúc làm thân vật · đĩa phẳng hoặc ô kiểu icon UI · vệt kem (quads mềm chồng nhau làm thân) · tấm phẳng nhìn từ cạnh (nghiêng > 45° so với camera) · khối có cạnh thẳng hoặc hình thoi · nón, phễu đục cạnh cứng · vòng tròn đều nét làm hình chủ đạo · dấu cộng hay mũi tên phẳng làm hình chủ đạo · `PointsMaterial` (nhỏ hơn 1 px với fov 10).

---

# 5. KHÔNG ĐƯỢC (cổng cứng; vi phạm thì tối đa 6,5)

1. Che đích hoặc đồng đội ≥ 50 % thân quá **250 ms**. Lửa, nước ở thân đích phải ≤ 0,6 × chiều cao đích, ngoài khoảng ±120 ms quanh cú trúng của đích đó.
2. Khung **cháy trắng**: `frameStats.py` báo WASHED. Cho phép tối đa 1 khung, chỉ với T4, và chỉ ngay sau cú cuối (đỉnh sáng bị hit-stop giữ lại).
3. Chớp trắng toàn màn > 100 ms; > 2 chớp mạnh (alpha ≥ 0,25) trong bất kỳ khoảng 1000 ms nào.
4. Vật trên trời **trượt ngang** vào chỗ, hoặc bị mép khung hay thanh letterbox cắt ở mốc duyệt.
5. Khối đen hoặc bóng tròn mép cứng không có nguồn; khối có cạnh thẳng.
6. Hình chủ đạo dùng kỹ thuật CẤM ở §4.
7. Vẽ kết quả của xác suất (bỏng, choáng…): trạng thái tự vẽ.
8. Hình, tên, mô tả gợi IP bên thứ ba (decision 048). Dáng dễ liên tưởng thì thêm đặc điểm gốc.
9. Đổi `V6_TRACKS`, timing, gameplay hoặc save; làm đỏ `tests/unit/v6Animation.test.ts` hay `v6Stage.test.ts`.
10. FPS < 50 trên RTX 3050.

---

# 6. CỠ, SÁNG, MÀU — SỐ CỤ THỂ

| Mục | Giá trị |
|---|---|
| Quầng ở cú trúng cuối | Nhỏ (≤ 0,4 × chiều cao đích), tắt ≤ 100 ms theo đồng hồ hiệu ứng. Hit-stop T2/T3 là 80 ms, T4 là 220 ms, và đóng băng đồng hồ 3D. |
| Cộng sáng | Chỉ cho thứ thật sự phát sáng. Giữ màu thì màu < 0,9 (bloom chỉ bắt > 0,9). Thân vật là sơn 2–3 tông. |
| Ánh sáng hỗ trợ | Alpha ≤ 0,25; phần sáng nhất đặt sau lưng đội; đơn vị luôn giữ đủ màu. |
| Vật trên trời | y ≤ tall × 1,5–1,7; đỉnh dưới thanh letterbox của tuyệt kỹ (mép trên khoảng 11 % chiều cao khung). |
| Lệch giữa đích | `v6Gap(track)` (hàng 90, đồng đội 110, 043 = 120). |
| Đòn nhiều nhịp | Đúng số nhịp, nhịp cuối lớn nhất; nhịp k rơi lên `struck[k % n]`. |
| Pha tụ của T4 | Chụp từ 500 ms, vì cutin che 0–400 ms. |
| Hạt | Nhân `env.quality`. Ở `--mode off` (quality 0,3) vẫn đọc được hình chủ đạo. |
| File | ≤ 299 dòng (guard đếm cả dòng cuối). |

---

# 7. CHỤP VÀ ĐO KHÁCH QUAN

1. **Mốc chuẩn:** `npx tsx scripts/animation/v6Marks.ts <id,…> --out <dir> --port <n>` in sẵn lệnh `shots.ts`. Mốc gồm 2 khung tụ, 1 khung thi triển, mọi cú trúng, đỉnh, 2 khung giảm. Có thể thêm mốc nhưng không bớt.
2. **Chụp:** chạy lệnh vừa in, mỗi vòng một thư mục mới. Mỗi lượt chụp chạy song song dùng một `--port` riêng.
3. **Sheet:** `python -I scripts/animation/reviewSheet.py <dir> <dir> <id…>`.
4. **Cháy trắng:** `python -I scripts/animation/frameStats.py <dir> <id…> --t4 <các id T4>`. Lệnh phải thoát 0.
5. **FPS:** `npx tsx scripts/animation/fps.ts <id nặng nhất> --port <n>` phải ≥ 50, và in tên adapter.
6. **Mốc R3 (TRƯỚC):** `art_inbox/.codex/v6-review/r3/<id>_sheet.jpg` (chỉ có trên máy đã chụp, không nằm trong git). Riêng các khóa 038–050 (đã làm hoặc đang làm R4, không tạo lại R3 được nữa) có bản lưu trong git ở `docs/animation/vfx3d/v6/r3/`. ⚠️ `scripts/animation/v6Shots.ts` chụp **hiệu ứng đang chạy** và ghi vào thư mục r3. Chỉ chạy nó (`--only=N --branches`) **trước khi** đăng ký bản R4 của skill N, nếu không sẽ ghi đè mốc R3 bằng ảnh R4.
7. **Xem ảnh ở cỡ đầy đủ** (png 1600 × 900), không kết luận từ sheet thu nhỏ. Đo % bề ngang bằng tọa độ pixel.

---

# 8. THƯỚC TỰ CHẤM (SAS §7, đã hiệu chỉnh)

| # | Tiêu chí | 2 | 1,5 | 1 | ≤ 0,5 |
|---|---|---|---|---|---|
| 1 | Đúng mô tả | Mọi động từ, con số trong hồ sơ `v6_NNN.md` thấy được, đúng thứ tự, đúng số nhịp, mỗi đích có hình riêng | Thiếu một chi tiết phụ | Cơ chế chính chỉ thấy một phần | Khác mô tả |
| 2 | Đọc được ở cỡ nhỏ | Ở khung rộng 600 px nhận ra hình chủ đạo, đích, và đoán đúng hệ khi bỏ màu | Hình đọc được nhưng hệ mơ hồ, hoặc hơi rối | Rối hoặc nhỏ | Không nhận ra |
| 3 | Chuyển động | Bốn pha khác hình nhau, cú trúng có đập, tan so le, không khung đứng yên, không vội. Chỉ cho 2 khi có ≥ 7 mốc liên tiếp. | Một pha yếu (thường là tụ hoặc giảm) | Vội (bật < 100 ms) hoặc hết đột ngột | Đứng yên |
| 4 | Chất liệu & màu | Đúng bảng §4; thân sơn 2–3 tông; chỉ chỗ phát sáng mới sáng | Một phần phụ phẳng hoặc như icon; hơi chói | Hình chủ đạo phẳng, như icon, như vệt kem | Sai hệ |
| 5 | Hiệu năng & an toàn | Đã đo ≥ 50 FPS, `frameStats` qua, không che quá 250 ms, chớp đúng luật | Chưa đo FPS, hoặc một mục sát ngưỡng | Có vi phạm §5 (tổng tối đa 6,5) | — |

**Mốc hiệu chỉnh** (xem cạnh ảnh của mình trước khi chấm):

| Điểm | Mẫu | Vì sao |
|---|---|---|
| **9,0** | 005 Thảm Lửa Cuộn (`v6_005_sheet.jpg`) | Thảm liền một dải quét hàng, lửa không che đích, lưỡi lửa so le, đuôi cuộn bay, khói mảnh |
| **8,0–8,5** | 043 (bão, sét), 120 (chuông đồng lathe, torus, mảnh rơi), 126 (cung thép sơn), 037 (đảo bậc thang) | Vật có khối, ra chất liệu, cú cuối rõ nhất |
| **7,5** | 040 (lưỡi mực), 041 (cốc lụa lửa), 038 (dải đêm), 044 | Đạt, nhưng còn một điểm yếu phụ |
| **7,0–7,4** (TRƯỢT) | 039 cầu vồng (cung nhạt, viền mảnh); 001 bản in (phẳng); 038_plus (giọt che dải) | Lỗi cơ học hoặc thẩm mỹ nhẹ |
| **6,0–6,5** (TRƯỢT) | Bản v1 bị chấm lại: đóa hoa dẹt như cái đĩa, lửa như ngọn nến cắm rời (041 v1); mái nước như cái phễu (042 v1); cung chém trắng đặc như vệt kem (126 v1); chuông che đầu đồng đội, chốt như icon (120 v1); mây nhòe cắt mép, chớp rửa trắng (043 v2) | Kỹ thuật vẽ sai, cần đổi kỹ thuật |

---

# 9. MẪU HỢP ĐỒNG MỖI SKILL (≤ 15 dòng, viết trước khi code)

```
### v6_NNN <Tên> (+_plus/_tell/_proc) — <hệ>, <aim>, bậc <T?>, file r4/<tên>.ts, ngưỡng ≥ 7,5
- Hình chủ đạo: <vật> — KỸ THUẬT: <phần đã duyệt / r4 dùng lại>; cỡ ≥ <x> px ở <ms>.
- CẤM riêng: <kỹ thuật dễ sa vào cho skill này>.
- Tụ (0–<release>): <PHẢI THẤY, số đo>.
- Thi triển (<release>–<impact>): <…>.
- Bùng nổ (<impact>–<settle>): mỗi đích <…>, lệch <gap> ms, cú cuối lớn nhất.
- Giảm (<settle>–<end>): <…>.
- _plus / _tell / _proc: <khác cast ở đâu, cỡ ≥ 5 % khung>.
- Mốc: (in từ v6Marks.ts).
```

# 10. KIỂM TRƯỚC KHI COMMIT (mỗi nhóm)

- [ ] Hợp đồng đã ghi trong `docs/agent-loop/v6-r4/design-L<n>.md`.
- [ ] Ảnh chụp sau lần sửa cuối theo mốc `v6Marks.ts`, đủ mọi nhánh của skill.
- [ ] `frameStats.py` thoát 0; FPS ≥ 50 (đo skill nặng nhất của nhóm).
- [ ] Tự chấm theo §8, đã so cạnh mốc hiệu chỉnh và sheet R3; mọi khóa ≥ 7,5, không tiêu chí nào < 1,5.
- [ ] `npm run check` xanh (lint `audit_tools/` là đỏ sẵn).
- [ ] Sheet thu về bề ngang 3200 px đặt vào `docs/animation/vfx3d/v6/r4/`; có dòng trong `SCORES.md` mục V6 R4 (Khóa · Tự chấm · R3 · Vòng · Thấy gì · Còn yếu); có dòng trong `STATE.md`.
- [ ] Commit `feat(fx): v6-r4 L<n> - <số> <tên> rebuilt (review x, y)`; không gộp file không liên quan; chỉ push khi chủ dự án yêu cầu.
