# Trang thử map 2D nhiều lớp (chỉ dev)

Đi thử một góc map 2D trong Phaser: `npm run dev`, mở `/tools/map2d/trial.html`.

- Không đọc `content/adventure/maps.json`, manifest map hay save; không vào bản build (`vite build` chỉ lấy `index.html`).
- Dùng lại luật đi của game: `systems/character/stepCharacter`, tốc độ và hộp chân trong `balance.json`.
- Dữ liệu là "gói thử" (`?pack=<đường dẫn>`, mặc định `art_inbox/.codex/map-2d/game-thu`, **ngoài git**), xuất bằng
  `py scripts/art/map2d/export.py --scene scripts/art/map2d/scenes/forest_corner.json --out <thư mục>` (xem
  `scripts/art/map2d/README.md`). Thiếu gói thì trang không chạy.
- Gói được kiểm bằng `parsePack` khi mở. Gói của một map (có `mapId`, `objects`) được vẽ thêm vật có trạng thái
  (`trialObjects.ts`): B mở / đóng mọi vật cùng lúc với vùng đi khi cổng mở; `window.trial.object('chest:<id>', 'open')`
  đổi riêng một vật. Gói góc thử cũ (không có `objects`) chạy như trước.
- Đã có: sắp theo chân, vật đang che đội mờ đi (kiểm trên pixel), khu ẩn, phá phong ấn (B), tắt tha hóa (C), tắt
  ánh sáng (L), vùng chặn (G), toàn cảnh (F), hạt bay, quái thở, nước suối chảy (gói có `water`; `window.trial.water('live' | 'off' | ms)`), số FPS. `window.trial` để kiểm bằng script.
- Chưa có: gặp quái vào trận, mở rương theo luật game, cây lay, viền bóng nhân vật bị che, nối với map của game.
