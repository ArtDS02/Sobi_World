# U5i v1 - Electron, FPS, build, chấm (map-2d, Rừng Sâu)

File đã sửa: scripts/dev-desktop.mjs (+cờ `--m2d` → query `dev&m2d`, tách khỏi UNIN_DEV_URL; không đụng CSP / lọc mạng / bản đóng gói; `--map2d` giữ nguyên) · map2dRenderer.ts (+`followers` trong state() để đo C10) · map2dElectronApp.ts (+tham số `flag`) · map2dDeep.ts (+`--cdp`, +bước p11/dense/walk/gray/save/perf/cycles, in bảng C) · map2dDeepKit.ts (export alphaReader) · mới: map2dCdp.ts, map2dAcceptKit.ts, map2dAcceptStep.ts, map2dAcceptTable.ts, map2dPerfStep.ts, map2dStatic.ts (C1/C5/C6), map2dElectronDeep.ts (mở Electron, chạy bước qua CDP, đóng cửa sổ kiểm flush) · tools/map2d/README.md (mục "Mở bản 2D trong game"). Mọi file ≤ 300 dòng.
Tự kiểm: typecheck xanh; eslint sạch; vitest map2d + assets xanh; guard OK (975 file); `npm run check` EXIT=0, 224 file / 2808 test (check.log).

## Bảng C1–C12
| # | Kết quả |
|---|---|
| C1 | ✅ check xanh, guard OK, 56 file map2d/scripts ≤ 300 dòng (static.log) |
| C2 | ✅ 12/3/2/3/1/1/1/1/1/1 (trình duyệt; chưa chạy lại trong Electron) |
| C3 | ✅ trình duyệt: đi 334 px, đội (386,1033) = save (386,1033). Electron: đi 333 px khớp; đóng cửa sổ WM_CLOSE → save (416,3; 860) = đội, closeHandlerRan, exit 0 |
| C4 | ✅ cùng danh sách id (3 rương, 2 cổng, elite, portal) |
| C5 | ✅ một phần: không cờ → không hook, không Map2dRenderer (trình duyệt + Electron). KHÔNG dựng được ảnh trước U5: so bằng diff từ 52f8cc33 — code classic đổi chỉ foeMarks / mapView / rendererSwitch, terrain Rừng Sâu đổi 399 ô; chưa so điểm ảnh |
| C6 | ✅ build OK; verify:build chỉ còn 2 URL FXAA; dist không có `art_inbox` hay chuỗi `"m2d"`; build bỏ DEV ở gate → có `art_inbox` / `m2d` (đỏ), file đã trả lại. Lưu ý: tên mã `m2dTextures` / `m2d:` còn trong JS như mã không tới được sau DEV (grep thô `m2d` vẫn trúng 6 chỗ) |
| C7 | ❌ high (RTX 2060, 1600x900): mọi điểm 143,5-144,1 fps; nhưng khung chậm nhất 55,6 ms ở đầu lượt đi P1→P3 (ngưỡng 25). low (AMD Radeon Graphics): 135,9-144 fps ≥ 30 ✅, khung chậm nhất 41,6 ms cũng ở đầu lượt đi. Nghi: khung đầu tiên khi bắt đầu đi (đọc alpha cover lần đầu) hoặc nhiễu CDP; chưa tách |
| C8 | ⏳ bỏ qua: CPU hạ tốc / chạy pin — vòng node 2,49 s (≤ 3) nhưng BatteryStatus = 1 (đang dùng pin); không đo, cần cắm sạc rồi chạy lại `map2dElectronDeep.ts --steps perf` (high và low) |
| C9 | ✅ 14 khung cách đều P1→P3 (m2d_walk_p1_p3_00..13, cắt 800x450) + dải 32 khung vào khu che P4 (revealed 0→1 đơn điệu). Khung đặt đội từng điểm, không phải phím giữ (ảnh chụp làm khựng); thân cây P2/P3 không mờ ở khung nào trong dải |
| C10 | ✅ 8 chỗ rậm (cách ≥ 6 ô, 33-55 nghìn px), đội 4 người; phần thân bị vật còn đục che lớn nhất 0,10 (≤ 0,5). m2d_dense_1..8 |
| C11 | ✅ ảnh xám P1 / P12 / P13: AUC đi được vs chặn 0,93 / 0,96 / 0,92 (ngưỡng tự đặt ≥ 0,65; mean 121 vs 78 ...) m2d_gray_*.png |
| C12 | ❌ lần dựng đầu 2,34 s trình duyệt high (nạp 2201 + dựng 139 ms; ngưỡng 1,5) ; Electron 3,3 s. Vào/ra 6 lần: m2dTextures sau leave = 0 cả 6, quay lại luôn 789 ✅. Nếu "dựng" chỉ tính buildMs thì 0,14 s đạt; tôi tính nạp + dựng. low (4 s) chưa đo riêng |

P1–P13: P1,P2,P3,P13 (p1/p2p3/p13), P4 (+dải), P5-P10 (state), P11 landmark + NPC (m2d_p11_*), P12 (water). 

## FPS / máy
Trình duyệt high: ANGLE NVIDIA GeForce RTX 2060 D3D11, 1600x900. low: ANGLE AMD Radeon(TM) Graphics, 1600x900. Electron: RTX 2060, cửa sổ 1616x959; FPS Electron KHÔNG đo (đang chạy pin). Vòng node 5e8: 2,49 s.
Nạp Electron: 28-40 s từ lệnh tới plaza (mỗi lượt). Trang 2D lần đầu: nạp 3,3 s.

## Cách mở 2D
- Trình duyệt: `UNIN_USER_DATA="$TEMP/sobi-m2d5" npx vite --port 5197 --strictPort` rồi `http://localhost:5197/?dev&m2d`
- Electron: `npm run dev:desktop -- --m2d` (thêm `--remote-debugging-port=9333` để script nối; `UNIN_USER_DATA` tạm)
- Chạy chấm: `ANIM_GPU=high npx tsx scripts/maps/map2dElectronDeep.ts --out <dir> --steps p1,save,perf,cycles,noflag`; `npx tsx scripts/maps/map2dStatic.ts --out <dir>`

## Chưa chắc
- Trình duyệt chạy hai lượt (run1_main.log: lượt đầy đủ, bước gray bị crash trang do dồn bộ nhớ; run2_new_steps.log: p11,gray,save,perf,cycles tách ra, chạy sau lần sửa cuối của map2dAcceptStep). Electron chạy các bước p1,save,perf,cycles,noflag, chưa chạy foes/water/state/dense/walk/gray trong Electron.
- C7 high và C12 là FAIL thật; thứ tự ưu tiên: khung đầu tiên khi đi, thời gian nạp 789 ảnh.
