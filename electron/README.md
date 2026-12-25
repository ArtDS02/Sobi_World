# electron/

Tiến trình chính của bản desktop (Node API chỉ được dùng ở đây). Build bằng `vite.electron.config.ts` ra `dist-electron/*.cjs`.

- `main.ts` — cửa sổ, giao thức `app://` (phục vụ `dist/`), khóa mạng + quyền, single instance, IPC save/settings, flush khi thoát.
- `preload.ts` — cầu nối IPC sang renderer (`window.unin…`, kiểu ở `src/platform/desktop/bridge.ts`).
- `devUrl.ts` — ghép địa chỉ trang của `npm run dev:desktop` (`UNIN_DEV_URL` + `UNIN_DEV_QUERY`).
- `dataDir.ts` — thư mục dữ liệu: bản cài `%APPDATA%\SobiWorld\`, chạy dev `%APPDATA%\SobiWorld Dev\`; chép save Sobi Farm sang lần đầu.
- `saveFiles.ts`, `settingsFile.ts`, `windowState.ts` — ghi file nguyên tử (tạm → đổi tên), backup, đọc ứng viên khi tải.

Biến môi trường (chỉ cho dev/kiểm thử, người chơi không đặt): `UNIN_DEV_URL` (dev server, chỉ khi chưa đóng gói),
`UNIN_DEV_QUERY` (query của trang dev, ví dụ `dev&map2d`; chỉ dùng khi có `UNIN_DEV_URL`, bản đóng gói bỏ qua; không nối vào `UNIN_DEV_URL` vì bộ lọc mạng cho qua theo tiền tố đó),
`UNIN_USER_DATA` (thư mục dữ liệu tạm, chỉ khi chưa đóng gói), `SOBIWORLD_APPDATA` (thay `%APPDATA%`, dùng cả bản đóng gói).

`npm run dev:desktop -- --map2d` mở bản dev có sẵn `?dev&map2d` (pilot map 2D, F8 khi đang đi) và đưa dev server về chế độ development. Không có cờ thì server chạy với `NODE_ENV=production` (do `build()` chạy trước trong cùng tiến trình để lại), nên `import.meta.env.DEV` = false và các công cụ `?dev` không có. Chưa đóng gói thì main in `userData: <đường dẫn>` lúc khởi động. Thử trên save riêng: đặt `UNIN_USER_DATA`. Kiểm tự động và tạo save thử: `scripts/maps/map2dElectron.ts`.

Build và kiểm bản cài: `docs/BUILD.md`.
