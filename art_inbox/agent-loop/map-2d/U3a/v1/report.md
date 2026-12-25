# U3a v1 — báo cáo coder (Chỉ đạo ghi lại từ hand-back vì coder bị chặn ghi file)

File: `src/areas/adventure/logic/map2d/` — pack.ts (kiểu, parsePack, packFiles, textureKey); grid.ts (obstaclesOf,
walkableOf, nearestOpen); layers.ts (depthOf, DEPTH, inPolygon, revealStep, fadeStep, coverHits).
Test: tests/unit/map2dPack, map2dGrid, map2dLayers (.test.ts), gói giả viết trong test. README adventure thêm 1 dòng.

Tự kiểm: vitest 37/37 (~2,4 s); tsc --noEmit 0 lỗi; eslint 0 lỗi; guard OK (955 file); file dài nhất 110 dòng.
Gói thật (lệnh tạm): ok:true, 160 ảnh không thiếu, đứng được tại start, ô chữ nhật chặn 102 (đóng) / 104 (mở).

| # (§B1) | Trạng thái |
|---|---|
| 1 3 file test xanh | ✅ đã chạy |
| 2 bỏ phần sửa thì đỏ | ✅ 42/42 phép phá thử làm test đỏ; mã đã khôi phục |
| 3 npm run check xanh | ⏳ để checker chạy (guard riêng đã OK) |
| KHÔNG ĐƯỢC | ✅ không thấy Phaser, Math.random, Date.now, fetch, window, art_inbox |

Cho U3b: `coverHits(piece, leader, getAlpha)` trả boolean (≥ 3 điểm), getAlpha nhận px trong ảnh vật;
`fadeStep(alpha, covering, dt)`, caller tự kẹp dt ≤ 100. Luật "vật đứng trước" CHƯA nằm trong logic: chỉ mờ lớp 3,
hoặc lớp 2 có y > y đội — PackView làm như trial. `nearestOpen` xét hộp chân, dùng lưới đóng, có thể trả null.
parsePack không kiểm ảnh tồn tại. Kiểm thêm ngoài §D (có test): key chỉ [A-Za-z0-9_-]; key không trùng;
width/height chia hết cell; phong ấn vỡ phải có ảnh -vo.

## checker
- typecheck: XANH
- lint: XANH
- guard: XANH
- assets:check: XANH
- test: ĐỎ — 1 fail / 2720 (216 file, 1 file fail). assets.test.ts:188 "no .png/.ogg/.mp3 literal outside the manifest": src/areas/adventure/logic/map2d/pack.ts (file mới, chưa commit). Không phải test giờ.
- Đỏ sẵn: không có
