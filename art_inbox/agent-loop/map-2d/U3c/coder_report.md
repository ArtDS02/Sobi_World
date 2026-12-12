U3c xong. Log + ảnh: art_inbox/agent-loop/map-2d/U3c/v1/.
Sửa: electron/devUrl.ts (mới) + tests/electron/devUrl.test.ts; electron/main.ts (nạp URL có UNIN_DEV_QUERY, in userData khi chưa đóng gói; đã 356 -> 360 dòng, guard không quét electron/); scripts/dev-desktop.mjs (--map2d); electron/README.md, adventure/README.md.
Script: map2dElectron.ts, map2dElectronApp.ts, map2dPilotFps.ts (mới); map2dPilot{,Kit,Save}.ts, gameForestSteps.ts (tách host, loadMs; dùng chung phần kiểm).
LỖI SẴN: build() trong dev-desktop để NODE_ENV=production nên import.meta.env.DEV=false (mọi công cụ ?dev chết). Chỉ sửa khi có --map2d; không cờ giữ nguyên, chờ Chỉ đạo quyết.
§B3 #1 ✅ (ready, packError rỗng, 162 texture; e1_electron_open.png). #2 ✅ C2/C5/C8, tải lại, mở/đóng 3 lần, đóng WM_CLOSE lúc pilot mở (exit 0, save ghi, x/y y nguyên), khởi động lại. #4 ✅ không hook, không tải file pilot (server không cờ vẫn production).
#3 ✅ đã đo. RTX 2060: đứng 69.3 / đi 64.4 fps, khung tệ 69/83 ms (FAIL mức <=25ms; >=0.9x trial PASS). AMD Radeon iGPU: 61.3 / 51.9, tệ 62/312 ms (sàn 30 PASS; <0.9x trial 68.2 khi đi: FAIL). Mỗi mức đo 1 lượt.
#5 build ✅; verify:build chỉ đỏ 2 URL FXAAShader; npm run check ⏳ (checker chạy). typecheck, eslint, vitest 100/100, guard ✅.
Trình duyệt: --fpsOnly --loadMs 300000 chạy trọn (RTX 2060 86/91 fps, tệ 48 ms -> floor FAIL); bản đầy đủ KHÔNG chạy lại: hạn nạp 60 s quá hạn 2 lần hôm nay.
Dev trong Electron nạp chậm: 137-165 s tới sảnh (bản trơn cũng chậm; 1 lần renderer crash lúc dò, main tự reload; không lặp lại). Lượt đầu run_high.log hỏng vì hạn 60 s.
userData đã dùng: C:\Users\THINHN~1\AppData\Local\Temp\sobi-m2d-electron (trình duyệt: ...\Temp\sobi-m2d-browser, đã xóa). mtime 2 save thật không đổi.
Lệnh chủ dự án (PowerShell):
cd E:\AI_Project\Sobi_World\Sobi_World; $env:UNIN_USER_DATA="$env:TEMP\sobi-m2d-electron"; npx tsx scripts/maps/map2dElectron.ts --prepare; if ($LASTEXITCODE -eq 0) { npm run dev:desktop -- --map2d }; Remove-Item Env:UNIN_USER_DATA
Đợi ~2-3 phút tới sảnh (save chưa có: --prepare tự mở/đóng cửa sổ 2 lần trước, thêm ~5 phút) -> bấm cửa Adventure -> đang trong chuyến (đóng tip nếu có) -> F8. B phong ấn, G vùng chặn, F toàn cảnh, H HUD, F8 đóng.
