# src/app — composition root

Ghép mọi lớp: `main.ts`/`start.ts` khởi động, `areas.ts` đăng ký Area, `gameStore.ts` dựng store với `platform`,
`saveCodec.ts` mã hóa save theo Area đã đăng ký, `runtime.ts` cấu hình chạy. Đây là nơi duy nhất được biết cả Farm lẫn core.

GĐ13: `main.ts` đọc `settings.json` trước khi nạp game để chọn ngôn ngữ (`i18n/language.ts` đổ bảng chuỗi tiếng Anh lên `vi`, `core/content/load.ts` nhận bộ dịch chữ trong `content/*.json`); `display.ts` nối cỡ chữ, chế độ màu, rung màn hình và ngôn ngữ với kho cài đặt (đổi ngôn ngữ thì lưu save rồi tải lại màn hình).

`worldLoadingFlow.ts` nối màn hình tải chung với tiến độ Phaser và khung hình đầu của cảnh đích. Chuyển khu nhanh đi thẳng vào cảnh.
Ảnh nền phủ kín cửa sổ, ưu tiên vùng có đàn heo khi phải cắt khung. Bấm vào màn hình hoặc kích hoạt đom đóm bằng bàn phím để tạo tia sáng.
Chế độ giảm chuyển động trong game hoặc hệ điều hành tắt hiệu ứng này.

Font Sobi World Display được đóng gói qua CSS trong `src/styles`. `start.ts` chờ font trước khi Phaser đo chữ. Giao diện DOM và Phaser cùng dùng font này, với font hệ thống cho ký hiệu ngoài bộ chữ.

fx-polish (U0): `devFx.ts` + `devFxStats.ts` là hook chụp/đo chỉ nạp khi `import.meta.env.DEV` + `?dev=1` (bản build không có): `?weather= ?effects= ?still=1 ?fxseed= ?phase=` phủ lên snapshot mà Area đọc (trong bộ nhớ, không ghi save) và `window.__sobiFx` (`freeze/step/resume/stats/textures/play`). Công cụ chụp: `scripts/capture/fxShots.ts`.

map-2d (U3b): `devMap2d.ts` là pilot map 2D nhiều lớp, chỉ nạp khi `import.meta.env.DEV` + `?dev&map2d` (bản build không có): F8 trong chuyến Adventure mở / đóng scene `map2d-pilot` trên `AdventureScene` đang ngủ (HUD đi đường ẩn khi mở, H bật lại); gói theo `?pack=` (mặc định `art_inbox/.codex/map-2d/game-thu`); `window.map2dPilot` cho script; không đụng store, save, cài đặt.

Trong phiên duyệt Adventure dev, ba bảng điều khiển của các khu khác tạm ngừng nhận thông báo dựng lại khi đang ở Adventure. Khi chuyển khu, setActive đọc lại trạng thái hiện hành. Mô phỏng và thông báo của game vẫn chạy.

Khi mở Chơi thử trong admin, Tàn Tích Cổ dùng Heo Valkyrie dẫn đội ở cấp 17, bảy khu khác giữ Hiệp Sĩ. Đội thử dùng dữ liệu trong bộ nhớ và không ghi vào hồ sơ người chơi.

Đồng hồ của phiên duyệt dùng tác vụ hẹn giờ tương tác khi trình duyệt hỗ trợ scheduler.postTask. Khi không có API này, Phaser tiếp tục hẹn bằng setTimeout. Cả hai giữ mục tiêu 165 FPS. Khi ngủ hoặc dừng, phiên bỏ qua các tác vụ còn chờ. Khi tác vụ chạy muộn, đồng hồ rút ngắn thời gian hẹn khung kế tiếp, tối thiểu 1 ms. Mỗi lần gọi chỉ vẽ một khung theo thời gian thực.
