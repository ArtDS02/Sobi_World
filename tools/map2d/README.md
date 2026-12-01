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

## Mở bản 2D trong game
Rừng Sâu (`map_forest_deep`) vẽ bằng bộ vẽ 2D nhiều lớp, chỉ bản dev, không đổi bản đóng gói, không cần cài đặt.
- Trình duyệt: `UNIN_USER_DATA="$TEMP/sobi-m2d5" npx vite --port 5197 --strictPort` rồi mở `http://localhost:5197/?dev&m2d`
  (gói khác: `?dev&m2d=<thư mục gói>`; mặc định `/art_inbox/.codex/map-2d/rung-sau-goi`).
- Electron: `npm run dev:desktop -- --m2d` (đặt `UNIN_USER_DATA` tạm nếu không muốn chạm save dev; thêm `--remote-debugging-port=9333` để script nối). Cờ `--m2d` chỉ đặt query `dev&m2d` (tách khỏi `UNIN_DEV_URL`) và đưa dev server về chế độ development; không nới CSP, không nới lọc mạng. Nạp lần đầu trong Electron mất vài phút.
- Kiểm tự động: `scripts/maps/map2dDeep.ts` (trình duyệt; `--cdp <port>` cho cửa sổ Electron), `scripts/maps/map2dElectronDeep.ts` (mở Electron + chạy các bước + đóng cửa sổ kiểm flush), `scripts/maps/map2dStatic.ts` (C1, C5, C6). Mỗi script in PASS / FAIL kèm số; `map2dDeep.ts` in thêm bảng C2–C12.
