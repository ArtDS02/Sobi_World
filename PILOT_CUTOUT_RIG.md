# Pilot cutout rig · Heo Hiệp Sĩ

## Giai đoạn 1 · Duyệt hình

Nhánh `pilot/cutout-rig`. Mình vẽ tay 13 mảnh SVG dựa trên ảnh rest đang dùng của `pig_knight` (766 × 826 px) và xuất từng mảnh sang PNG trong suốt ở mật độ 2×. Ảnh gốc được dùng để đo màu, tỷ lệ và đối chiếu. Toàn bộ đường nét của các mảnh là đường SVG tự vẽ.

| Tệp | Nội dung |
| --- | --- |
| [compare_original.png](audit_screenshots/pilot_cutout/stage1/compare_original.png) | Ảnh rest gốc và bản SVG cùng tỷ lệ, căn theo đường đặt chân |
| [compare_small.png](audit_screenshots/pilot_cutout/stage1/compare_small.png) | Bản đối chiếu cao 119 px ở Farm và 128 px trong combat |
| [parts_sheet.png](audit_screenshots/pilot_cutout/stage1/parts_sheet.png) | Từng mảnh trên nền caro và tâm xoay |
| [extremes.png](audit_screenshots/pilot_cutout/stage1/extremes.png) | Bốn tư thế phối hợp các khớp ở góc cực đại, xuất ở 2× |
| [parts](audit_screenshots/pilot_cutout/stage1/parts/) | 13 SVG và 13 PNG, có hai trạng thái cho mắt và miệng |
| [style_pig_knight.json](audit_screenshots/pilot_cutout/stage1/style_pig_knight.json) | Tọa độ mẫu RGBA, mốc hình và tỷ lệ ước lượng |
| [extreme_check.json](audit_screenshots/pilot_cutout/stage1/extreme_check.json) | Kết quả quét alpha |

Kích thước Farm lấy từ heo trưởng thành ở giữa sân, zoom thiết kế 1×. Cỡ combat lấy từ ô đồng đội 10 rem với 1 rem = 16 px và tỷ lệ rig 409/512. Đây là ảnh dựng ở kích thước tương ứng, chưa chụp trong game. Màu được lấy mẫu bằng code. Mốc mắt, khiên và chân được đánh dấu khi xem ảnh 100%. Tỷ lệ thân dưới giáp là ước lượng.

### Tự đánh giá

- Nét mũ, mặt và giáp còn đều và cứng hơn ảnh gốc. Phản sáng kim loại và các lọn lông đỏ đơn giản hơn. Má và đuôi nhìn gọn hơn, nhưng khối đuôi mất phần lõm sâu của ảnh gốc.
- Đường nối chân sau gần đã dịu ở tư thế nghỉ. Khi sải hết cỡ, đường ráp hông vẫn thấy rõ trong ảnh 2×.
- Bản xem trước đặt lông mũ sau vỏ mũ để giữ hình gốc và che gốc khớp khi xoay. Thứ tự này khác yêu cầu cho runtime Giai đoạn 2 và cần chốt khi duyệt hình.

### Kiểm tra

- Quét alpha ở ngưỡng 128/255 trên 536 tư thế. Cả 536 có 0 lỗ kín, 0 mảnh rời và 0 chạm biên. Quét gồm tư thế nghỉ với hai biểu cảm, hai cực của từng khớp, 512 tổ hợp cực đại và bốn khung trong ảnh 2×.

- `npm test` đạt 2.680 test trong 213 tệp. `npm run typecheck` đạt.
- `npm run lint` báo 24 lỗi có sẵn trong `audit_tools/battle.ts`, `audit_tools/run.mts` và `audit_tools/stage.ts`. Chạy lại với `--ignore-pattern audit_tools/**` đạt.

Dựng lại bộ ảnh và chạy quét từ gốc repo.

```powershell
node audit_screenshots/pilot_cutout/stage1/render-preview.mjs
```


### Bản thử viền mảnh

Thử nguyên tắc từ Decision 066 trên riêng Heo Hiệp Sĩ. Viền chính giảm từ khoảng 8–11 xuống 4,5–5,5 px trong hệ tọa độ ảnh nguồn. Màu viền lấy theo vật liệu, sáng ở phía trên trái và đậm hơn ở phía khuất sáng. Mắt, miệng và khe mũ giữ độ tương phản để còn rõ ở cỡ chơi.

- [Trước và sau ở cỡ chơi](audit_screenshots/pilot_cutout/stage1/soft-outline/compare_outline.png) dùng nền trích từ Farm và sân Rừng, lần lượt ở chiều cao 119 và 128 px.
- [Bản PNG/SVG 2×](audit_screenshots/pilot_cutout/stage1/soft-outline/parts/) và [ảnh tư thế cực đại](audit_screenshots/pilot_cutout/stage1/soft-outline/extremes.png) nằm trong cùng thư mục bản thử.
- [Quét alpha](audit_screenshots/pilot_cutout/stage1/soft-outline/extreme_check.json) đạt 536/536 tư thế với 0 lỗ kín, 0 mảnh rời và 0 chạm biên. Đây vẫn là ảnh dựng tĩnh. Ở nền Farm sáng, viền lưng khá nhẹ. Đường nối hông khi sải vẫn thấy ở bản phóng to.

Dựng lại bằng `node audit_screenshots/pilot_cutout/stage1/render-preview.mjs --soft-outline`.

**Điểm dừng 1.** Chủ dự án đã duyệt bản viền mảnh cho Heo Hiệp Sĩ.

## Giai đoạn 2 · Duyệt chuyển động

Bản chạy thử trong Admin dùng bộ hình viền mảnh đã duyệt. Lõi chuyển động `src/systems/cutout/` nhận delta, quãng đường và nhịp hành động. `src/ui/cutout/view.ts` dùng cây Container của Phaser và vẽ theo thứ tự lớp qua ma trận của từng khớp. Thân, chân, đuôi, đầu, lông mũ và khiên đổi tư thế bằng transform. Mắt và miệng đổi frame ngay. Cây khớp dùng một atlas PNG 2×, nạp một lần.

- [Rig và clip](content/anim/cutout/pig_knight.json) · [schema](content/schemas/anim/cutout.ts) · [tạo atlas](scripts/rig/pack-cutout.mjs).
- Bản lắp giữ lông mũ phía sau vỏ mũ như hình đã duyệt. Vùng giáp dưới cằm có thêm phần chồng khớp nhỏ. Khiên và chân trước xa được dời nhẹ để giảm khe ở các góc động. Tai nằm dưới mũ trên mẫu này.
- Clip đánh chạy với thời gian nội bộ, rồi ánh xạ các mốc sang `release`, `contact` và `end` của đồng hồ trận. Unit test dùng mốc cận chiến hiện có từ `battle_fx.json`.
- Admin `#/cutout-lab` có kéo mảnh/tâm xoay, chỉnh cha/lớp/giới hạn góc, phát clip, tốc độ, nền Farm/combat, quét cực đại, hoàn tác và tải JSON đã validate. Tải JSON tạo tệp bản nháp.
- Foot sliding đo từ tọa độ neo dưới móng do Phaser dựng. Mỗi pha chạm đất so với điểm đầu pha. Kết quả áp dụng cho đi và chạy ổn định trong preview. Pha blend 150 ms khi đổi trạng thái nằm ngoài phép đo này.

### Ảnh và GIF

[Idle](audit_screenshots/pilot_cutout/stage2/idle.gif) · [Walk](audit_screenshots/pilot_cutout/stage2/walk.gif) · [Run](audit_screenshots/pilot_cutout/stage2/run.gif) · [Attack](audit_screenshots/pilot_cutout/stage2/attack.gif) · [Hurt](audit_screenshots/pilot_cutout/stage2/hurt.gif) · [Victory](audit_screenshots/pilot_cutout/stage2/victory.gif)

[Dải tư thế và onion skin](audit_screenshots/pilot_cutout/stage2/onion_sheet.png) · [Công cụ chỉnh rig](audit_screenshots/pilot_cutout/stage2/admin_editor.png) · [Kết quả đo](audit_screenshots/pilot_cutout/stage2/motion_checks.json)

### Kiểm tra

| Hạng mục | Kết quả |
| --- | --- |
| Đi bộ | Lệch tối đa 0,000043 px trong 18 pha chạm đất |
| Chạy | Lệch tối đa 0,000056 px trong 16 pha chạm đất |
| Silhouette | 1.266 khung ở 60 Hz, 0 lỗ alpha bằng 0, 0 mảnh rời, 0 chạm biên |
| Ngưỡng alpha 50% | 3 khung có điểm lõm bán trong suốt ở mép chồng, gồm 1 walk và 2 victory |
| Quét trong Admin | 512 tổ hợp góc cực đại, 0 lỗ alpha bằng 0, 0 mảnh rời và 0 chạm biên |
| Chớp mắt | Khung đầu tiên nhắm mắt ở 4.900 ms trong lượt idle 11 giây |
| Điều khiển Admin | Playwright đã thử kéo mảnh, kéo riêng tâm xoay, hoàn tác, đổi nền, tải JSON và quét góc |
| Mã nguồn | 2.685 test, typecheck và guard đạt. Lint toàn repo còn 24 lỗi cũ trong `audit_tools/`. Lint đạt khi loại thư mục này khỏi lượt kiểm tra |

Bằng chứng hình và số đo lấy từ Phaser Canvas trong Admin. Khớp hông vẫn thấy lúc chân sải rộng và nét mặt lúc trúng đòn còn hiền do dùng bộ mắt/miệng đã duyệt. Các đường đi thực tế, khoảng cách đến mục tiêu và tốc độ Electron sẽ được nghiệm thu khi tích hợp ở Giai đoạn 3.

### Dựng lại bản xem trước

Chạy `npm run admin`. Trong cửa sổ lệnh khác, chạy các lệnh dưới đây tại gốc repo.

```powershell
node scripts/rig/pack-cutout.mjs
node audit_screenshots/pilot_cutout/stage2/capture.mjs
node audit_screenshots/pilot_cutout/stage2/capture.mjs --admin
python audit_screenshots/pilot_cutout/stage2/package_review.py
```

**Điểm dừng 2.** Chờ duyệt chuyển động. Tích hợp Farm, đội theo Adventure và combat thuộc Giai đoạn 3.

## Giai đoạn 3 · Tích hợp và nghiệm thu

Chủ dự án duyệt chuyển động và cho phép tích hợp. Runtime bật theo ID art `pig_knight`. URL chạy dev có thể thêm `cutout=0` để lấy đối chiếu trước khi tích hợp.

| Nơi dùng | Cách nối |
| --- | --- |
| Farm | `scene/prefabs/PigMover.ts` tạo đường cong nhẹ, đổi hướng 140 ms theo dấu của chuyển động ngang. `FarmCutout.ts` đặt rig theo tỉ lệ lớn và độ sâu, giữ móng theo tọa độ mặt đất và dùng clip cho ăn, vui, ngủ. Tương tác kiểm alpha của chính các mảnh trong atlas. |
| Adventure 2D | `scene/walker.ts` lấy vị trí thực trên đường theo chân thủ lĩnh và truyền quãng đường vào chu kỳ đi. |
| Diorama | `scene/diorama/party.ts` dùng cùng pose và atlas. `src/ui/cutout/canvas.ts` ghép các mảnh lên texture động của billboard Three.js, giữ bóng và thứ tự lớp Diorama. |
| Combat | `scene/battle/battlePuppets.ts` chọn rig theo registry. Quãng lao khớp vị trí mục tiêu và chu kỳ chạy tiến theo quãng đường. Các clip nhận nhịp release/impact/end hiện hành. Khi hit-stop, rig giữ tư thế. Heo Hiệp Sĩ thôi phát afterimage. |
| Dùng chung | `content/anim/cutout/pig_knight.json` chứa tâm xoay, cha, lớp vẽ, giới hạn, chân tì, biểu cảm, tính cách và clip. `motion.ts` trộn nhịp đi, clip và hiệu ứng thêm. `footSupports.ts` ghim móng qua đường cong và biến đổi tỉ lệ. `src/ui/cutout/view.ts` vẽ atlas qua cây khớp Phaser. Game nạp ảnh atlas theo ID rig_pig_knight_cutout trong manifest. |

### Bằng chứng trong game

- Farm · [Một heo đi](audit_screenshots/pilot_cutout/stage3/farm_walk.gif), [20 heo](audit_screenshots/pilot_cutout/stage3/farm_many.gif), [trước/sau cùng bước thời gian](audit_screenshots/pilot_cutout/stage3/compare_farm.png).
- Adventure · [Đội theo trên bản đồ 2D](audit_screenshots/pilot_cutout/stage3/classic_follow.gif), [đội theo trên Diorama](audit_screenshots/pilot_cutout/stage3/diorama_follow.gif).
- Combat · [Đánh thường](audit_screenshots/pilot_cutout/stage3/battle_attack.gif), [trúng đòn](audit_screenshots/pilot_cutout/stage3/battle_hurt.gif), [trước/sau đúng mốc impact](audit_screenshots/pilot_cutout/stage3/compare_combat.png).

### Số liệu nghiệm thu

Đo trong Electron 44.5.1, viewport 1280×720, Phaser WebGL, với save mẫu tách riêng. Đo FPS trong gần 8 giây với vòng lặp thường của game và 20 Heo Hiệp Sĩ hiển thị.

| Hạng mục | Kết quả |
| --- | --- |
| Farm 20 heo | 59,99 FPS, 480 khung, p95 19,1 ms. Bản trước đo 59,98 FPS, p95 17,9 ms trong cùng lượt thử. |
| Trượt chân Farm | 0,000074 px tối đa, 22 pha chạm đất, 84 mẫu tiếp tục tì. So vị trí móng với điểm bắt đầu của từng pha. |
| Alpha Farm | 3 khe 1–2 px trong 120 mẫu 60 Hz của lượt cuối. Một lượt trước có 0 khe trong 120 mẫu. Mỗi mẫu cô lập hình từ atlas và pose đang vẽ theo cỡ hiển thị. |
| Alpha combat | 1 khe 1 px trong 66 mẫu đòn đánh. 0 lỗ trong 72 mẫu trúng đòn. Khe nằm ở vùng mép chồng khi các mảnh chuyển tư thế. |
| Trước/sau combat | Hai ảnh chụp ở cùng mốc impact 330 ms. Release 220 ms, end 650 ms trong lượt trận này. |

Bóng ở combat theo tâm chuyển động của rig. Kiểm tra trượt chân trên Farm chỉ tính pha tì sau phần blend. Diorama được kiểm tra hình và chuyển động trên bản đồ thật, số liệu alpha ở trên lấy từ các cảnh dùng Phaser. Khiên trong Farm đặt sát giáp hơn khoảng 2–3 px ở cỡ hiển thị để mép ráp kín trong lượt đi. Marker và số khung thô nằm trong [motion_metrics.json](audit_screenshots/pilot_cutout/stage3/motion_metrics.json).

Kiểm tra mã nguồn đạt 2.687 test, typecheck, guard, assets:check và build Electron. Lint toàn repo còn 24 lỗi cũ trong audit_tools/. Lint đạt khi loại thư mục này khỏi lượt kiểm tra. verify:build vẫn báo hai URL nằm trong chú thích GLSL của shader FXAA đã có. Electron mở bản build qua app://game và tải atlas theo manifest với mã 200.

### Tạo rig cho sinh vật tiếp theo

1. Mở ảnh rest đã duyệt ở độ phân giải cao nhất. Ghi mẫu màu, tỷ lệ, hướng nhìn, vị trí mắt và điểm tiếp đất.
2. Vẽ mảnh SVG kín. Viền mảnh theo màu vật liệu. Vẽ đủ phần khớp bị che. Xuất PNG 2× riêng từng mảnh và so ảnh lắp ở cỡ chơi.
3. Khai báo cha, điểm gắn, tâm xoay, lớp, giới hạn và điểm dưới móng trong JSON. Khai báo các ảnh mắt/miệng, gán atlas và validate. Kiểm tra xoay từng khớp và các tổ hợp cực đại trong Admin.
4. Chỉnh `feel` cho tính cách loài. Căn bước theo quãng đường, đặt mốc đòn, kiểm tra các pha lấy đà, chạm và hồi. Duyệt video trong Admin trước khi bật cho các Area.
5. Mở thử save mẫu riêng trong Electron. So khung trước/sau, đo dịch chuyển móng trong một pha tì và quét alpha của mảnh lắp. Đo tải ở cảnh thật, ghi rõ thiết bị, độ phân giải và số rig đang hiển thị.

### Lặp lại nghiệm thu

Chạy server Vite ở cổng 5198 và build Electron. Từ gốc repo, chạy `node audit_screenshots/pilot_cutout/stage3/capture.mjs <mode> <variant> <thư mục tạm>`, với mode `farm`, `walk`, `classic`, `diorama`, `combat` hoặc `impact`. Dùng `before` cho bản đối chiếu và `after` cho bản rig. Mỗi lượt tạo hồ sơ Electron và save thử riêng. Dùng `python audit_screenshots/pilot_cutout/stage3/package_review.py <thư mục tạm>` để xuất GIF, ảnh đối chiếu và số liệu.

### Nghiệm thu lại sau khi xử lý khe ráp

Điểm tì trong `footSupports.ts` được nhả khi vượt tầm khớp, ví dụ khi heo đổi vị trí đột ngột. Chân trở về tư thế của chu kỳ đi và tì lại ở mẫu sau. Atlas trong game có thêm phần chồng ở phía sau khiên và gốc đuôi. Tệp SVG đã duyệt và atlas tham chiếu của Giai đoạn 2 được giữ riêng. Đối chiếu từng mảnh của atlas cho thấy chỉ dữ liệu vùng khiên và đuôi thay đổi. Các pixel vốn đục hoàn toàn trên hai mảnh giữ nguyên giá trị RGBA.

| Hạng mục | Lượt chạy mới |
| --- | --- |
| Farm · Đi bộ | 120 mẫu, 0 khe trong suốt, 0 khung rời mảnh, 0 khung cắt biên |
| Combat · Đánh thường | 71 mẫu, 0 khe trong suốt, 0 khung rời mảnh, 0 khung cắt biên |
| Combat · Trúng đòn | 77 mẫu, 0 khe trong suốt, 0 khung rời mảnh, 0 khung cắt biên |
| Trượt chân ở Farm | Tối đa 0,000067 px, 37 pha tì, 70 mẫu tiếp tục tì |
| Farm · 20 heo | 59,98 FPS, 480 khung trong gần 8 giây, p95 19,1 ms |

Dùng Electron 44.5.1, viewport 1280×720 và Phaser WebGL với hồ sơ thử riêng. Quét vùng trong suốt khép kín ở alpha 0 trên hình cô lập từ atlas và pose đang chơi. Vùng đo có lề trống để giữ toàn bộ khớp khi nảy. Dò mảnh rời theo ngưỡng alpha 128 để loại các hạt làm mượt mép.

[Farm đi bộ](audit_screenshots/pilot_cutout/stage3/seams/farm_walk.gif) · [Farm 20 heo](audit_screenshots/pilot_cutout/stage3/seams/farm_many.gif) · [Đánh thường](audit_screenshots/pilot_cutout/stage3/seams/battle_attack.gif) · [Trúng đòn](audit_screenshots/pilot_cutout/stage3/seams/battle_hurt.gif) · [Số liệu chi tiết](audit_screenshots/pilot_cutout/stage3/seams/motion_metrics.json)

### Hoàn thiện hành động combat

Cutout chọn clip theo sự kiện trận. Có tư thế chờ và vào trận, đánh thường, thủ khiên, né, dùng vật phẩm, tụ lực, thi triển theo cử chỉ kỹ năng, tuyệt kỹ và ăn mừng. Phản ứng gồm ba mức trúng đòn, gục, hồi sinh, nhận hồi máu, nhận cường hóa, chịu suy yếu, giải hiệu ứng, kháng hiệu ứng, choáng và đóng băng. Rút lui giải quyết trong game ngay khi bấm, sau đó giữ sân trận 480 ms để thấy bước lùi. Khi bật giảm chuyển động, cảnh rút lui chuyển ngay.

Các mảnh trong `asset/rigs/cutout/pig_knight_faces/` dùng chung pivot với mắt và miệng đã duyệt. Lúc trúng đòn, rig đổi sang mắt nheo và miệng nghiến răng từ khung tác động đầu tiên, rồi chuyển sang mắt tập trung và miệng căng trong phần hồi. Gục giữ tư thế cuối tới khi được hồi sinh. Các mốc thả chiêu, va chạm và hồi khớp timeline trận qua `warpTime`.

Lặp lại bằng `capture.mjs actions after <thư mục tạm>` với Electron và Vite như trên, rồi chạy `python -B audit_screenshots/pilot_cutout/stage3/package_actions.py <thư mục tạm> <thư mục xuất>`. Các nút đánh, thủ, kỹ năng và rút lui được chạy từ giao diện thật. Các tình huống còn lại nạp sự kiện vào trình diễn trận để lặp lại cùng tư thế và thời điểm. Phần tái lập lấy mẫu hình tại 60 Hz, chụp cảnh ở 20 Hz. Mỗi lượt tạo save thử riêng.

Electron 44.5.1 và Phaser WebGL đã chạy 31 tình huống combat trong 34 lượt quay. Cả 3.098 mẫu cutout đều đạt 0 khe, 0 khung rời mảnh và 0 khung cắt biên. Bốn nút trực tiếp đều gọi đúng clip, gồm Đánh thường, Phòng thủ, Chém Thép và Bỏ chạy. Farm có 0 khe trong 120 mẫu và độ trượt móng tối đa 0,000069 px trong 38 pha tì với 50 mẫu tiếp tục tì. Đã mở kiểm tra lại ảnh trúng đòn ở cỡ chơi và giải mã 35 GIF trong bộ bàn giao.

[Bộ GIF combat](audit_screenshots/pilot_cutout/stage3/combat_complete/combat_gifs.zip) · [Cận cảnh trúng đòn](audit_screenshots/pilot_cutout/stage3/combat_complete/gifs/hurt_detail.gif) · [Số liệu combat](audit_screenshots/pilot_cutout/stage3/combat_complete/combat_metrics.json) · [Farm đi bộ](audit_screenshots/pilot_cutout/stage3/combat_complete/farm_walk.gif) · [Số liệu Farm](audit_screenshots/pilot_cutout/stage3/combat_complete/motion_metrics.json)

### Mẫu mở rộng Heo Rừng

Heo Rừng dùng mảnh SVG gốc, bản lề riêng cho bờm, tai và bốn chân. Bản dựng giữ nhận diện heo rừng lông nâu, đốm kem, mõm hồng và ngà cong. Chuyển động lấy chung danh mục và mốc kỹ năng của mẫu Hiệp Sĩ. Heo Rừng hạ mõm và ghì chân khi thủ, lấy đà thấp khi húc, nhíu mắt và nghiến răng khi trúng đòn. Mắt xoáy biểu thị choáng, tư thế gục giữ đến lúc đứng dậy.

Bản thử chạy trên sân combat qua `?cutout=boar` trong chế độ phát triển. Dựng các mảnh bằng `node scripts/rig/pack-boar-cutout.mjs`. Đặt `SOBI_CAPTURE_RIG=pig_boar` khi chạy `capture.mjs actions after` để dùng Heo Rừng trong hồ sơ Electron thử riêng.

Electron 44.5.1 và Phaser WebGL nhận đủ clip trong 31 tình huống. Đánh thường, Phòng thủ, Gai Độc và Bỏ chạy được thử qua nút trong game. Trong 3.085 mẫu có 50 mẫu còn khe ráp nhỏ, tập trung nhiều nhất ở tuyệt kỹ và gọi phép từ trời. Số khung rời mảnh và cắt biên đều bằng 0. Build Electron và 2.692 test đạt. Đây là bản xem thử để duyệt hình và chuyển động.

[GIF tổng hợp trong Electron](audit_screenshots/pilot_cutout/boar_combat/combat_review.gif) · [Bộ GIF theo hành động](audit_screenshots/pilot_cutout/boar_combat/combat_gifs.zip) · [Số liệu kiểm tra](audit_screenshots/pilot_cutout/boar_combat/combat_metrics.json)

### Nghiệm thu khe ráp Heo Rừng sau duyệt hình

Thêm phần chồng phía dưới tại gốc đuôi, gáy, bờm và chân tai xa. So pixel atlas trước và sau, cả 924.295 pixel vốn đục hoàn toàn giữ nguyên RGBA. Nguồn nét và các mảnh biểu cảm đã duyệt được giữ nguyên.

Electron 44.5.1 chạy lại 31 tình huống với 3.231 mẫu. Kết quả 0 khe ráp, 0 mẫu rời mảnh và 0 mẫu cắt biên. Tuyệt kỹ được quay 3.900 ms với 234 mẫu. Gọi phép từ trời được quay 2.700 ms với 162 mẫu. Cả hai đều qua pha thi triển và trở về tư thế nghỉ với 0 khe. Đánh thường, Phòng thủ, Gai Độc và Bỏ chạy đều được thử qua nút trong game. Build Electron và 2.692 test đạt.

[GIF tổng hợp mới](audit_screenshots/pilot_cutout/boar_combat/seams/combat_review.gif) · [Tuyệt kỹ](audit_screenshots/pilot_cutout/boar_combat/seams/gifs/ultimate.gif) · [Gọi phép từ trời](audit_screenshots/pilot_cutout/boar_combat/seams/gifs/g_summon_sky.gif) · [Bộ GIF](audit_screenshots/pilot_cutout/boar_combat/seams/combat_gifs.zip) · [Số liệu](audit_screenshots/pilot_cutout/boar_combat/seams/combat_metrics.json)

### A/B luồng nạp Heo Rừng

Khi bản thử cutout chờ atlas, sân trận dùng ảnh tĩnh idle và giữ nguyên đường nạp đó nếu atlas chưa sẵn sàng. Atlas PNG và JSON chuyển động có SHA-256 trùng với bản trước khi sửa luồng nạp. Phạm vi thử vẫn là Heo Rừng qua `?cutout=boar`.

Hai lượt hợp lệ mỗi bản trong Electron 44.5.1, theo thứ tự A–B–B–A. Bốn lượt có cùng seed, kịch bản combat và kết quả hiển thị sau Phòng thủ, Đánh thường, Gai Độc. Trung vị FPS và p95 lần lượt là 59,51 và 18,45 ms với rig cũ, 59,45 và 18,40 ms với cutout. Từ lần bấm vào trận đến khi rig lên hình là 178,5 ms và 154,9 ms. Bộ nhớ riêng renderer sau nạp là 604,6 MiB và 617,1 MiB. Cả hai lượt cutout chỉ yêu cầu và giữ một atlas trong nhóm texture rig Heo Rừng, quy đổi RGBA 11,28 MiB so với 15,93 MiB của sáu texture rig cũ. Trước khi sửa luồng, cutout giữ cả hai bộ, tổng 27,21 MiB. [Số liệu A/B từng lượt](audit_screenshots/pilot_cutout/boar_combat/benchmark_atlas_only/benchmark.json)

### Heo Rừng với tạo hình đã duyệt

Sân trận dùng atlas mới theo mặc định. Các clip, mốc, trạng thái mắt miệng, điểm gắn và tiếp xúc móng khớp với bản trước. Thứ tự lớp mõm và nanh theo mẫu đã duyệt. Có lớp lót ở vùng ngực giáp chân trước và ở gốc bờm để giữ kín khi mảnh xoay.

Electron 44.5.1 dùng Phaser WebGL, hồ sơ thử riêng và phát lại sự kiện qua sân trận. Quét alpha ở 60 Hz cho thấy 0 khe kín, 0 khung rời mảnh và 0 khung cắt biên trong 234 mẫu Tuyệt kỹ, 162 mẫu Gọi phép từ trời và 57 mẫu Trúng đòn. [GIF Tuyệt kỹ](art_inbox/.codex/boar-combat-integrated-review/round-5/review/gifs/ultimate.gif) · [GIF Gọi phép từ trời](art_inbox/.codex/boar-combat-integrated-review/round-5/review/gifs/g_summon_sky.gif) · [Số liệu](art_inbox/.codex/boar-combat-integrated-review/round-5/review/combat_metrics.json)
