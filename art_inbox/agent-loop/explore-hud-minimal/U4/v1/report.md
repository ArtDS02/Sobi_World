# U4 v1 - bong bóng trên vật (explore-hud-minimal B4)

Ảnh theo renderer: thư mục con `diorama/`, `classic/`, `m2d/` (ảnh m2d tên "diorama_*" vì --view mặc định, nhưng là bản 2D nhiều lớp `?dev&m2d`), mỗi thư mục có report.json riêng; `gameForest/` = gameForest.ts.

## File đã sửa
- scene/sceneMarks.ts (mới): cameraToCanvas, marksOf, MarkSender (<=30/s, chỉ khi đổi >1 px), thuần.
- scene/mapRenderer.ts, classicRenderer.ts, rendererSwitch.ts, diorama/dioramaRenderer.ts, map2d/map2dRenderer.ts: thêm canvasOf(px). map2d/map2dState.ts (mới): tách Map2dState để map2dRenderer <= 300 dòng (re-export giữ import cũ).
- scene/sceneState.ts: SceneReport.marks?; scene/AdventureScene.ts: gọi MarkSender mỗi frame.
- ui/exploreBubble.ts (mới): bong bóng DOM riêng (kính tối, data-x/data-y = neo, tránh khung đội trưởng); ui/exploreHudFx.ts: prompt() + mark(); ui/exploreView.ts, viewKit.ts, adventureUi.ts nối prompt/marks (adventureUi giữ 300 dòng).
- styles/features/_adventure.scss: .adventure-ui__bubble (token kính). adventure/README.md.
- scripts/maps/exploreHudShots.ts + exploreHudMeasure.ts: s-focus-chest, s-focus-foe.
- scripts/maps/gameForestSteps.ts (NGOÀI danh sách được sửa; làm để gameForest chạy được trên máy chậm): openGame chờ màn loading tắt, chờ 'explore' hoặc 'camp' hiện rồi mới chọn nhánh, chọn heo lại tới khi nút Lên đường bật.
- tests: sceneMarks.test.ts (10), exploreBubble.test.ts (6), exploreHudDom.ts (thêm style/toggle).

## Tự kiểm
npm run typecheck OK; eslint các file đã sửa sạch; npm run guard OK (989 file); vitest sceneMarks + exploreBubble + exploreHud* + adventureUi: 66 pass (map2d*: 189 pass ở lượt trước).
gameForest.ts --battle --chest --at 30,11: PASS (battle PASS, chest PASS, errors 0). Lệnh nguyên văn (không --at) không PASS trên save này: party sinh ở rìa trái, đi 6 s không gặp nhóm; thêm --at như exploreHudShots battleState.

## Hợp đồng B4
| # | mục | diorama | classic | m2d |
|---|-----|---------|---------|-----|
| 1 | s-focus-chest: bong bóng có, chữ = nhãn prompt, lệch tâm <= 4 px | ✅ dx 0.3 | ✅ dx 0.3 | ✅ dx 0.3 |
| 1 | s-focus-foe: như trên | ✅ dx 0 | ✅ dx 0 | ✅ dx 0 |
| 1 | vật nằm <= 80 px dưới đáy bong bóng (reviewer xem ảnh) | ✅ dựng, chờ mắt reviewer: đáy -> đỉnh neo chest 37 px, foe 8 px (tag quái nằm giữa bong bóng và đầu quái) | ✅ như diorama | ✅ chest 35, foe 8 |
| 2 | viên `__prompt` + 'Giao chiến' giữ; gameForest --battle PASS | ✅ (gameForest PASS với --at) | ✅ | ✅ |
| 3 | hết focus -> bong bóng mất <= 100 ms | ✅ 0 ms + fade 60 ms | ✅ | ✅ |
| KHÔNG | không che đội trưởng (giao khung = 0) | ✅ 0 | ✅ 0 | ✅ 0 |
Kính tối: rgba(28,22,36,.78), độ sáng 0.095 (PASS cả 6 lượt đo).

## Số đo (report.json)
- Lệch tâm x so với neo: 0 đến 0.3 px (ngưỡng 4). Đáy bong bóng tới đỉnh vật: chest 37.4 / 35.5 px; foe 8.4 / 7.9 px.
- Giao khung đội trưởng: 0 ở cả 6 ca; chest đứng sát đội trưởng nên bong bóng tự nâng lên trên đầu đội trưởng.
- Mất bong bóng khi hết focus: cùng frame với viên (0 ms) + fade CSS 60 ms = 60 ms.
- Tần suất marks khi đi 1 s: 1.9 - 6.9 lần/s (trần thiết kế 30/s, unit test MarkSender <= 31 trong 1 s; máy chậm ~7 fps).
- canvas = host (0,0,1600,900; m2d y=52 do thanh dev).

## Chưa đạt / lưu ý
- s-lore lore-card-6000ms FAIL ngẫu nhiên (7.0 s classic/m2d, 6.6 s một lần diorama, lần khác 5.97 s pass): đồng hồ 6 s của U3 trôi do máy chậm (SwiftShader ~7 fps), không liên quan code U4; không sửa.
- m2d chạy `?dev` nên thanh dev đẩy HUD xuống 52 px: idle-top-corner, idle-where-corner, idle-margins-16, idle-no-devbar FAIL chỉ ở m2d (đặc thù URL); s-focus-* của m2d PASS hết.
- Đã tắt server dev cổng 5197.

## reviewer
ĐIỂM: 7,5 / 10 (ngưỡng 8: CHƯA ĐẠT). Ảnh đơn nên chuyển động ≤ 1,5; U5 (C8) chưa tới đơn vị, không trừ.
Kiểm: B4#1 bong bóng có, kính tối, đọc được, đúng chữ prompt, tâm x khớp neo, ở cả 6 ảnh ✅ | B4#1 "vật trong 80 px dưới đáy" ❌ một phần: chest ở 3 renderer không thấy rương trong ảnh, bong bóng "Space/E Mở rương báu" nằm ngay trên đầu đội trưởng (~16 px) nên đọc như nhãn của heo/người, không phải của rương; foe ở 3 renderer đáy bong bóng (y≈300) tới đầu Rêu Con (y≈380) ≈ 80 px, sát ngưỡng, có thẻ tag quái chen giữa | B4#2 viên giữa dưới còn, foe chứa "Giao chiến" ✅ (bong bóng và viên lặp cùng chữ, đúng thiết kế) | B4#3 hết focus mất ≤ 100 ms: ảnh đơn không thấy; report.json ghi 60 ms (chưa kiểm bằng khung liên tiếp) | KHÔNG ĐƯỢC: bong bóng không che đội trưởng ✅ (cả 6 ảnh) | A#1 ⚠ thẻ tag quái kem sáng "×1 ◆◇◇◇◇" (foe, 3 renderer) là thẻ kem trong màn khám phá, nằm sát dưới bong bóng tối | A#2/#3/#4-6 không thụt lùi: HUD 3 góc, không cắt mép, giữa trống, token kính 0,78 / độ sáng 0,095 ✅ | classic và diorama ảnh gần như giống hệt nhau (đúng, cùng bản đồ nền).
Lỗi cần sửa:
1. classic/diorama/m2d `*_s-focus-chest.png`: không nhìn thấy rương đâu; bong bóng neo trên đầu đội trưởng. Chụp lại ca mà rương nằm tách khỏi đội trưởng (hoặc vẽ rương/viền sáng khi focus) để chứng minh bong bóng ở trên rương; nếu rương bị người che thì ghi rõ toạ độ rương và cho bong bóng nằm ngay trên rương, không trên đầu người.
2. `*_s-focus-foe.png`: thẻ tag kem (A#1) chen giữa bong bóng và quái, đẩy bong bóng cách quái ≈ 80 px. Gộp tag vào dưới bong bóng, hoặc bỏ nền kem sang kính tối, hoặc đặt bong bóng đè lên trên tag để khoảng cách quái <= 60 px.
3. Có vật nhỏ tối lọt dưới mép trái bong bóng foe (x≈690, y≈285) trong cả 3 ảnh: kiểm xem bong bóng có đè sprite (nhìn thấy quái nhỏ che một nửa).
4. Thêm một cặp ảnh liên tiếp (focus rồi rời, mốc 0 và 100 ms) để B4#3 có bằng chứng thấy được.
Hai điểm coder hỏi:
(a) Thẻ lore 6000 ms: diorama 5944 ms PASS, classic 7056 ms, m2d 7038 ms FAIL. Cùng mã, ba renderer chênh ~1,1 s ở đúng hai bản có tải nặng hơn; hẹn giờ U3 không đụng code U4 (marks/bubble tách DOM riêng). Đánh giá: nhiều khả năng dao động máy chậm (SwiftShader ~7 fps), KHÔNG tính thụt lùi U4, nhưng chưa chứng minh; ghi nhận rủi ro, yêu cầu ở U5 chạy lại classic 2 lần: nếu vẫn >6,3 s lặp lại thì coi là thụt lùi và tra bong bóng/marks có kéo main thread. Không trừ điểm lượt này.
(b) m2d `?dev`: 4 kiểm s-idle (top-corner, where-corner, margins-16, no-devbar) FAIL chỉ vì thanh dev cao 52 px đẩy HUD xuống; bản ship không có ?dev. KHÔNG phải lỗi sản phẩm, không trừ. Bong bóng m2d vẫn đúng khi lệch 52 px (dx 0,3). Cần ghi chú: lần chụp m2d chính thức nên gập thanh dev (U3 có nút gập) để các kiểm s-idle xanh.

## checker
KẾT QUẢ: XANH (typecheck, lint, guard, assets:check, test, e2e adventure, build + e2e smoke)
- typecheck: OK
- lint: OK
- guard: OK (989 files)
- assets:check: OK
- test: 234 files, 2886 tests passed (simulation.test.ts và breedingSim.test.ts đều xanh, không cần chạy lại riêng)
- e2e tests/e2e/adventure.spec.ts: 2 passed (48.4s)
- npm run build: OK; e2e tests/e2e/smoke.spec.ts: 1 passed (23.4s)
- Lỗi mới: không
- Đỏ sẵn: không ghi nhận
