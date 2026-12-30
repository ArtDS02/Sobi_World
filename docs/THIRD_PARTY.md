# THIRD PARTY — Nguồn và giấy phép bên thứ ba (AGENT_RULES §9)

Mọi font, âm thanh, thư viện, ảnh không do dự án tự tạo phải có dòng ở đây. Trạng thái: **bản đầu, cần chủ dự án/luật sư xác nhận**.

| Thành phần | Dùng ở | License | Ghi chú |
|---|---|---|---|
| `phaser` | game | MIT | |
| `three` (+ `@types/three`, dev) | lớp hiệu ứng 3D của trận (thử nghiệm, decision 059) | MIT | Đóng gói cùng game, không tải CDN |
| `idb` | lưu trữ | ISC | |
| `zod` | schema | MIT | |
| `electron` (+ `electron-builder`) | bản desktop | MIT | |
| Nhạc `scripts/art/music*.ts` (10 bài) và nhạc phim `story_music_*` | âm thanh | Tự tạo | Soạn và tổng hợp bằng code. Bài Mureka cũ (`asset/music/music-bg.mp3`) không còn trong game |
| 7 bài trong `public/assets/audio/area/` | nhạc nền Sảnh, 5 khu và chiến đấu | Chưa có thông tin giấy phép | Chủ dự án cung cấp từ `asset/music/new-music/new-music/` |
| SFX `scripts/art/sfx.ts` | âm thanh | Tự tạo | Tổng hợp bằng code |
| Art trong `public/assets` | game | Tự tạo/AI do chủ dự án | Phải tuân §9: không IP bên thứ ba |

Bản cài kèm `THIRD_PARTY_LICENSES.txt` (tạo bằng `scripts/build/licences.ts`, tự dừng khi có license lạ, tính cả thư viện gián tiếp): eventemitter3, idb, phaser, three, zod.

TODO chủ dự án: tra cứu nhãn hiệu "Sobi World".
