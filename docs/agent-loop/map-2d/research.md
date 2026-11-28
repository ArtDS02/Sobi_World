# Research U3 (Explore sonnet, 2026-11-28) — Chỉ đạo ghi từ câu trả lời
S = `src/areas/adventure/scene`. Chỉ đọc, chưa chạy lệnh nào.

## 1. Chỗ nối bộ vẽ
- Giao diện `MapRenderer` (S/mapRenderer.ts:7-32): enter, ready, frame, chestHint, warp, screenOf, overlayScale (null = vẽ trong world 2D), snapCamera, hide, suspend, dispose, leave.
- Chọn bộ vẽ: S/rendererSwitch.ts `wants` :40, `pick` :45, `swapTo` :52; đổi nóng, không đụng walker. Nối: `createRenderer` (AdventureScene.ts:49), deps ở src/app/start.ts:242, `mapLookOf` src/app/display.ts.
- Mẫu gần nhất S/classicRenderer.ts: PaintedArt (mapScene.ts), MapCamera + fitZoom (mapCamera.ts: 1600×900, zoom ×1, HUD trên 270 / dưới 70, follow 110 ms), mapView.ts, mapGroups.ts, mapCovers.ts. foeMarks.ts dùng lại được.
- Ngoài renderer: walker.ts (đội, depth = y, setSpritesVisible, followerSpots); AdventureScene.ts: va chạm `ground()` :171, chạm quái :235, focus/rương :242, cổng :261, lưu vị trí `saveNow` :280; coverUnder.ts. Phần hình của quái, rương, cổng, lớp phủ, tha hóa, nhãn do renderer vẽ.
- Va chạm hiện lấy từ maps.json (`walkableOf` / `blockedTiles`, logic/maps.ts:70, :44, ô 40 px). Renderer không có cửa cấp va chạm. Gói dùng lưới 10 px `walk` / `walkOpen` theo tranh. Tọa độ thing, group, exit, cover của maps.json không khớp tranh gói. Đi theo lưới gói trong scene thật thì foe / focus / exit vẫn theo maps.json và `saveNow` ghi tọa độ gói vào save.

## 2. Định dạng gói (`scripts/art/map2d/export.py`)
- Khóa: width, height, cell, walk[], walkOpen[] (chuỗi '1'/'0'), brokenSeal, hiddenArea (một đa giác), start, pieces[], monsters[{id,key,shadow,sx,sy}].
- piece: key, x, y (chân), ax, ay, w, h, layer; tùy: file, group, order, hiddenCover, onlyOpen, seal, variantOf (`<key>-vo`), monster.
- Ảnh: nen, bong-phong-an, tha-hoa; sang (SCREEN), toi-ria (¼, kéo giãn); vat/<key>.png.
- Đơn vị px game. Gói mẫu `art_inbox/.codex/map-2d/game-thu` = 48×27 ô (1920×1080), **không phải** map_forest_deep (64×36, 2560×1440). Không có version, mapId, hay id nối với chest / group / exit / gate / cover.
- Phần thuần trong tools/map2d/trial.ts tách được: obstaclesOf, kiểu Piece/Pack, depth theo layer, alpha fadePieces (reveal 500 ms, fade 160, xuyên 0,42), inHidden (đang dùng Phaser.Geom), lấy mẫu `covers` (tiêm getAlpha).

## 3. Ràng buộc
- 094: giữ 2.5D + classic; không đổi gameplay / save / id; xử lý save thì test trên bản sao.
- MAP_2D_LESSONS §6b: nướng tông / khối / bóng cố định; để riêng tha hóa, bóng phong ấn, bóng quái, ánh sáng, vật đổi trạng thái.
- Guard: ≤ 300 dòng / file; AdventureScene.ts 292, mapView.ts 295, app/start.ts 295. areas/*/logic thuần. Cấm tên utils / helpers / common / shared / misc. src không nên import tools/.
- Cờ dev mẫu: `import.meta.env.DEV && URLSearchParams.has('dev')` + dynamic import (start.ts:66, :87; src/app/devFx.ts). Cài đặt mapView: giá trị lạ làm zod hỏng cả file cài đặt.
- Gói qua Vite: dev server phục vụ `/art_inbox/...`; watch bỏ qua art_inbox; Electron dev chưa kiểm; gói thiếu có thể trả index.html (suy luận) → kiểm hình dạng JSON. Không import / glob; verify:build KHÔNG kiểm chuỗi art_inbox / map2d.
- Bẫy: Textures ADD (AdventureScene.ts:93) dựng lại map nên nạp ảnh gói gọi enter nhiều lần; key texture cần tiền tố và dọn khi rời. Depth classic: sparkle 99999, nhãn quái 99998, cover 990000; trial đặt lớp trên từ 100000 → sẽ đè nhãn.

## 4. Test, chụp
- `npm run check`; `npx vitest run tests/unit/<tên>.test.ts`; `npm run build` rồi `npm run verify:build`. Chưa thấy test cho MapRenderer / RendererSwitch.
- Chơi thật (save thử riêng; script SỬA save trong --userData, không trỏ vào save thật):
  `$env:UNIN_USER_DATA='<dir tạm>'; npx vite --port 5197 --strictPort`
  `npx tsx scripts/maps/gameForest.ts --base http://localhost:5197 --userData <dir tạm> --out <dir> --map map_forest_deep --view classic --gpu` (+ `--at x,y --battle --group --chest --exit --reload`; `$env:ANIM_GPU='high'`). Ảnh 1600×900, in FPS, mã 1 nếu FAIL / lỗi trang.
- Sandbox an toàn: `npm run dev:sandbox` (%TEMP%\sobiworld-sandbox, 5181; SOBIWORLD_SANDBOX / PORT).
- Gói: `py scripts/art/map2d/export.py --scene scripts/art/map2d/scenes/forest_corner.json --out <dir>`.

## 5. Khoảng trống
- Chưa có renderer 2D, cờ dev, loader + kiểm hình dạng gói, logic thuần + test.
- Chỉ có gói góc 48×27 (một phong ấn, một khu ẩn); chưa có cảnh 64×36.
- Chưa có ánh xạ vật gói ↔ id game (rương: không có ảnh mở; gates, exits, springs / npc / lore / portal, covers, groups).
- Chưa quyết va chạm trong scene thật và cách không để tọa độ pilot vào save.
- Chưa có rương mở, nước, cây lay, viền bóng; chưa đo Electron.
