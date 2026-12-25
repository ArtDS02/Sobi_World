# U5i v3 (cuối) — map-2d Rừng Sâu: Electron, FPS, build, chấm

File sửa vòng này: scripts/maps/map2dPerfStep.ts (bước classicwalk chạy được dưới CPU profiler M2D_CPUPROFILE=1 để so cùng lượt đi với 2D). Code renderer giữ như v2 (warm mask, PackPictures/ImageBitmap, gate tải gói sớm, frameProfile).
npm run check EXIT=0, 224 file / 2808 test (v3/check.log).

## Kết luận C7 (15 phút tìm phần +30 ms)
- So profile 2D và classic cùng lượt đi: classic bận liên tục (Graphics/earcut vẽ map 40–135 ms mỗi đoạn profiled, ~8 ms/khung thật) nên khung game cập nhật store chỉ thêm vào → 14–28 ms. 2D rảnh (renderer 0,1–0,8 ms/khung, 0 lần đọc mask) nên cả chuỗi game dồn vào một khung: gameStore tick/set ~10 ms (areaHud.areaDock dựng lại dock 3–5 ms, icon.art, DOM el/setAttribute 5–7 ms), saveNow → dispatch move ~17 ms, adventureUi focus/render 7–9 ms, phần gốc (program) 4–10 ms. Không thấy gọi lại renderer.frame / snapCamera / tạo object Phaser / đọc state() mỗi khung (script chỉ đọc profile trước/sau lượt đi).
- Số lượt cuối (high RTX 2060, 1600x900, trình duyệt): P1 đứng 144 fps / 7,6 ms; P1–P13 144 fps / 7,5–13,9 ms; P1→P3 đi 141,6 fps, khung chậm nhất 27,8 ms (v1 55,6; v2 48,6). Classic cùng lượt: 13,8 / 14,0 ms. C7 high vẫn ❌ 27,8 > 25 (một khung). Giả thuyết: chuỗi store/HUD/save của game (file ngoài phạm vi) là gốc; 2D không tự thêm việc. Không nới ngưỡng.

## Bảng C
| # | Trình duyệt | Electron |
|---|---|---|
| C1 | ✅ check xanh, guard OK, 59 file ≤ 300 dòng (v3/build/static2.log) | — |
| C2 | ✅ 12/3/2/3/1/1/1/1/1/1 (run_b) | ✅ U5h_C2_count PASS, lỗi trang 0 (electron/run_fws.log) |
| C3 | ✅ đi 334 px, đội = save (385,9; 1033) | ✅ đóng cửa sổ: save = đội (407,7; 860), cả 3 lượt |
| C4 | ✅ cùng danh sách id | ✅ U5h_C4_classic_same_state PASS |
| C5 | ✅ không cờ: không hook, litShare 0,99; diff classic chỉ foeMarks/mapView/rendererSwitch, 399 ô terrain | — |
| C6 | ✅ build OK; verify:build chỉ 2 URL FXAA; dist không có art_inbox/m2d. ⏳ thử build bỏ DEV: ghi đè map2dGate.ts bị Windows từ chối (UNKNOWN open), file nguyên vẹn; v1 đã ✅ | — |
| C7 | ❌ high 27,8 ms lúc đi (xem trên). ✅ low (AMD Radeon, 1600x900): mọi điểm 141,7–144,3 fps ≥ 30, chậm nhất 27,8 | — |
| C8 | — | high (RTX 2060, cửa sổ 1598x886, vòng node 1,53 s, PowerLine Offline = "Windows báo chạy pin"): ❌ mọi điểm 30,1–30,3 fps, chậm nhất 41,6 ms — trần 30 fps đều ở mọi điểm kể cả đứng yên = giới hạn GPU NVIDIA khi chạy pin (trình duyệt headless cùng máy 144 fps), không phải map. low (AMD Radeon, vòng node 2,68 s, Offline): ✅ 76,8–144 fps ≥ 30, chậm nhất 34,4 ms |
| C9 | ✅ 14 khung P1→P3 (m2d_walk_p1_p3_00..13), dải 32 khung khu che (m2d_p4_strip_00..31, revealed tăng đều) | — |
| C10 | ✅ 8 chỗ rậm, đội 4, che đục lớn nhất 0,10 (m2d_dense_1..8) | — |
| C11 | ✅ AUC 0,93 / 0,96 / 0,92 (m2d_gray_p1 / p12 / p13) | — |
| C12 | ✅ vào lạnh 1175+145 = 1,32 s; vào thường 6 lần 343–424 ms; m2dTextures sau leave = 0, quay lại 789. (Lượt v2: lạnh 1,72 s, chỉ ghi kèm) | Electron lạnh lần đầu nạp 2857 + dựng 267 ms (ghi kèm) |

Khác: trình duyệt high U5g2_3 (lệch nhịp ảnh 87 ms) và U5g2_4 (đi kèm nước 27,8 ms) FAIL — cùng khung chậm khi đi như C7. Electron high: U5g2_3, U5g2_4, P4_strip_fade_in FAIL do trần 30 fps khi chạy pin; mọi bước foes/state khác PASS, lỗi trang 0.

## Ảnh (art_inbox/agent-loop/map-2d/U5i/v3/shots)
P1 m2d_p1_spawn (+m2d_p1_with_hud) · P2 m2d_p2_behind · P3 m2d_p3_front · P4 m2d_p4_in_cover, m2d_p4_hidden_chest_closed/open · P5/P6 m2d_p5_p6_gate_f2_vines_closed/open · P7/P8 m2d_p7_p8_gate_f2_boulder_closed/open · P9 m2d_p9_east_locked/open · P10 m2d_p10_portal_off/on · P11 m2d_p11_prop, m2d_p11_npc · P12 m2d_water_p12_00..15 (+contact_sheet) · P13 m2d_p13_overview · rậm m2d_dense_1..8 · dải đi m2d_walk_p1_p3_00..13 · xám m2d_gray_p1/p12/p13 (+_colour).

## Cách mở 2D
Trình duyệt: `UNIN_USER_DATA="$TEMP/sobi-m2d5" npx vite --port 5197 --strictPort` → `http://localhost:5197/?dev&m2d`. Electron: `npm run dev:desktop -- --m2d`. Chấm Electron: `ANIM_GPU=high npx tsx scripts/maps/map2dElectronDeep.ts --out <dir> --steps p1,perf`.
Dev server và Electron đã tắt. Không commit.

## reviewer
Điểm: 7,5 / 10 (ngưỡng > 7,5 => KHÔNG ĐẠT). Xem đại diện: P1 (trình duyệt + Electron), P2, P4, P9, P11, P13, gray_p13, dense_3/7, edge_left.
- TC1 1,5: đủ vật mốc (landmark/tường đá ~1/5 khung ở P11), chuyện vật theo trạng thái ổn; trừ vì viền dư (xem lỗi 1) nhìn thấy ngay trong khung chơi thường và vài vật tạm (vòm gỗ nhỏ, vòng đá, bia) còn nét art tạm (đã ở ASSET_TODO).
- TC2 2,0: ảnh xám P13 tách đường / vùng chặn / nước rõ; đội + quái nổi ở dense_3, dense_7, P2, P4; không thấy ai bị che quá nửa (khớp số 0,10).
- TC3 1,5: có dải 14 + 32 khung và nước chảy (U5g2), bụi bay, quái thở; nhưng cây/tán đứng yên, không có gió theo lớp, viền dư tĩnh => chưa 2.
- TC4 1,5: ánh sáng/tông thống nhất, sprite hợp cảnh; trừ viền dư vằn kéo giãn + vài vật tạm.
- TC5 1,0: C7 high 27,8 ms > 25 (vượt 11 %, > mức 10 % của mức 1) ; C8 Electron high 30 fps (chạy pin; nếu cắm sạc đạt thì +0,5 nhưng chưa có số); low đạt.
Lỗi:
1. Viền dư mép trên/trái/phải (m2d_p11_prop, m2d_p9_east_open, m2d_edge_left): vệt kéo dọc/ngang "rèm" giãn từ mép tranh, nhìn thấy rõ ở khung chơi thường khi đội ở rìa; không có mép cứng nhưng xấu. Code (edgeFill kéo giãn 1 px); sửa: lật gương + mờ + phủ tối/blur dần thay vì kéo giãn.
2. Khung chậm 27,8 ms lúc đi P1->P3 (C7 high): gốc chuỗi store/HUD/save dồn 1 khung (file ngoài 2D). Sửa: dời areaDock/saveNow/dispatch ra khỏi khung đi, hoặc chia việc qua nhiều khung.
3. Electron high 30 fps: đo lại khi cắm sạc, ghi số. Chưa có bằng chứng.
4. Cây đứng yên: thêm lay nhẹ theo lớp (vd. dịch sin nhỏ lớp 2-3) để TC3 = 2.
5. Art tạm còn lộ (vòm gỗ, vòng đá, bia xoắn): ghi ASSET_TODO đã có; vẽ lại khi art GĐ14.
