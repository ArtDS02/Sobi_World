# src/app — composition root

Ghép mọi lớp: `main.ts`/`start.ts` khởi động, `areas.ts` đăng ký Area, `gameStore.ts` dựng store với `platform`,
`saveCodec.ts` mã hóa save theo Area đã đăng ký, `runtime.ts` cấu hình chạy. Đây là nơi duy nhất được biết cả Farm lẫn core.

GĐ13: `main.ts` đọc `settings.json` trước khi nạp game để chọn ngôn ngữ (`i18n/language.ts` đổ bảng chuỗi tiếng Anh lên `vi`, `core/content/load.ts` nhận bộ dịch chữ trong `content/*.json`); `display.ts` nối cỡ chữ, chế độ màu, rung màn hình và ngôn ngữ với kho cài đặt (đổi ngôn ngữ thì lưu save rồi tải lại màn hình).

`worldLoadingFlow.ts` nối màn hình tải chung với tiến độ Phaser và khung hình đầu của cảnh đích. Chuyển khu nhanh đi thẳng vào cảnh.

fx-polish (U0): `devFx.ts` + `devFxStats.ts` là hook chụp/đo chỉ nạp khi `import.meta.env.DEV` + `?dev=1` (bản build không có): `?weather= ?effects= ?still=1 ?fxseed= ?phase=` phủ lên snapshot mà Area đọc (trong bộ nhớ, không ghi save) và `window.__sobiFx` (`freeze/step/resume/stats/textures/play`). Công cụ chụp: `scripts/capture/fxShots.ts`.
