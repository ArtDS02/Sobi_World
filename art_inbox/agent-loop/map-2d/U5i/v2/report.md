# U5i v2 — map-2d Rừng Sâu (DỪNG GIỮA CHỪNG: quá giới hạn ~60 phút; mục 3, mục 4 và lượt chạy đầy đủ chưa làm)

File đã sửa: alphaMasks.ts (+warm theo ngân sách ms, đếm lần/ms đọc) · packView.ts (+warmMasks gần đội trước, maskReads) · map2dRenderer.ts (nạp qua PackPictures + addImage ImageBitmap, làm ấm mask 3 ms/khung sau khi dựng, profile khung, loadParts/warmLeft trong state(); 294 dòng) · map2dGate.ts (bắt đầu fetch gói ngay khi gate đọc xong scene.json = lúc mở khu Adventure) · mới packPictures.ts (fetch 32 luồng, giữ byte nén cả phiên, giải mã createImageBitmap 16 luồng) · mới frameProfile.ts (900 khung: dt thật, việc renderer, ms đọc alpha, heap) · map2dPerfStep.ts (in khung chậm nhất kèm phân tích; bước `classicwalk` đối chứng; M2D_CPUPROFILE=1) · mới map2dCpuProfile.ts (CDP Profiler, gom đoạn bận > 20 ms) · map2dAcceptKit.ts (cổng CPU theo luật mới: chỉ bỏ khi vòng node > 3 s; ghi PowerLineStatus, nhãn "Windows báo chạy pin") · map2dDeep.ts (+bước classicwalk).
Tự kiểm: typecheck xanh; eslint sạch; vitest map2d + assets xanh; guard OK (977 file); npm run check EXIT=0, 224 file / 2808 test (v2/check.log; lượt trước đó đỏ 3 test giờ/xác suất không liên quan do chạy song song tsc + dev server, chạy lại riêng xanh).

## Nguyên nhân khung chậm (C7, high RTX 2060, 1600x900)
- Không phải đọc alpha: sau khi làm ấm, lúc đi 0 lần đọc mask, 0 ms (warmLeft = 0 trước khi đi). Ở khung chậm, việc renderer chỉ 0,3–0,8 ms.
- Khung chậm luôn rơi ~300–350 ms sau khi bắt đầu đi (50 ms rồi 40 ms), heap +1,2…4,3 MB. CPU profile đoạn bận 40–60 ms: chuỗi của game — gameStore tick/set 11 ms, saveNow → dispatch move 16 ms, adventureUi focus/render 9 ms, dựng DOM (el/setAttribute) 5–7 ms, vẽ Phaser batchSprite 3–6 ms, (program) gốc 7–9 ms; renderer 2D 3,7–6 ms (đã phóng to do profiler).
- Đối chứng classic, cùng lượt đi, cùng máy: khung chậm nhất 20,8 / 14,1 ms. 2D cộng thêm ~30 ms vào đúng khung game cập nhật store/HUD; chưa tìm ra phần cộng thêm (thử cắt vật ngoài camera: 55,4 ms, không đổi → đã gỡ). File gây chuỗi (AdventureScene, gameStore, adventureUi) ngoài phạm vi được sửa.

## Bảng C (trình duyệt high sau lần sửa cuối: v2/shots/run_partial.log — chỉ bước p1, perf, cycles, classicwalk)
| # | Kết quả |
|---|---|
| C1 | ✅ check xanh, guard OK, mọi file ≤ 300 dòng (renderer 294) |
| C2 | ⏳ chưa chạy lại v2 (v1 ✅); trong Electron chưa chạy (mục 4 chưa làm) |
| C3 | ⏳ chưa chạy lại v2 (v1 ✅ trình duyệt + Electron đóng cửa sổ) |
| C4, C5, C6 | ⏳ chưa chạy lại v2 (v1 ✅; classic / build không đổi trong v2) |
| C7 | ❌ high: P1 đứng 144,1 fps / 7,6 ms; P1–P13 144 fps / 7,5–7,7 ms; P1→P3 đi 137,8 fps nhưng khung chậm nhất 48,6 ms (v1 55,6). low: ⏳ chưa đo v2 |
| C8 | ⏳ chưa đo (hết giờ); cổng mới đã viết, chưa chạy |
| C9–C11 | ⏳ chưa chạy lại v2 (v1 ✅) |
| C12 | ❌ lạnh (vào thẳng Rừng Sâu, high): nạp 1537 + dựng 185 = 1,72 s (v1 2,34 s). ✅ vào bình thường 6 lần: 476–623 ms (v1 3,2–3,5 s), m2dTextures sau leave = 0 cả 6, quay lại 789. low / Electron chưa đo v2 |

Lạnh: fetch 777 file (16 MB) trên dev server tốt nhất 1,2–1,3 s ở 16–64 luồng (6 luồng 2,0 s), giải mã createImageBitmap ~0,25 s, upload 60–125 ms; lúc lạnh fetch tranh với game khởi động (fetchMs 1,85–3,5 s từ lúc gate bắt đầu). Giới hạn là số request (777 file, HTTP/1.1 dev server); không đổi ảnh gói thì khó xuống 1,5 s.

## Cách mở 2D
- Trình duyệt: `UNIN_USER_DATA="$TEMP/sobi-m2d5" npx vite --port 5197 --strictPort` rồi `http://localhost:5197/?dev&m2d`
- Electron: `npm run dev:desktop -- --m2d`
- Đo: `ANIM_GPU=high npx tsx scripts/maps/map2dDeep.ts --base "http://localhost:5197/?dev&m2d" --userData "$TEMP/sobi-m2d5" --out <dir> --gpu --steps p1,perf,cycles,classicwalk` (thêm `M2D_CPUPROFILE=1` để in đoạn bận)

## Chưa làm
Mục 3 (C8 Electron high/low), mục 4 (foes/water/state trong Electron), lượt đầy đủ trình duyệt high + low --fpsOnly và Electron high + low vào v2/{shots,shots_low,electron,electron_low,build}. Dev server đã tắt; không mở Electron trong v2.
