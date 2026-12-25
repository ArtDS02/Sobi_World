# U2 v1 — báo cáo coder (chỉ đạo chép lại, coder không ghi được file)

File mới trong `scripts/art/map2d/`: export.py, profiles.py, shade.py, shadows.py, light.py, walk.py, compare.py, place.py, assets/forest.json, scenes/forest_corner.json, README.md. Sửa tools/map2d/README.md.
So với game-thu: scene.json trùng từng byte, 161/161 PNG khác 0 pixel (compare mã 0). Xuất mất 69,4 s (Pillow, CPU).
#1 ✅ #2 ✅ #3 ✅ #4 ✅ (thiếu mảnh / nền / hồ sơ cảnh / asset chưa phân loại: mã 2) #5 ✅ (đổi 1 pixel + 1 giá trị JSON: mã 1) #6 ✅ 5/5 (cắt cổ khu ẩn: mã 1; hồ sơ mở kho: export mã 1) #7 ✅ (cách thêm map mới chưa thử trên map thứ hai).
guard xanh; không CRLF; không ghi vào .codex. place.py trùng xep_cho cũ 6/6. Không chạy tsc / eslint / vitest (không đổi TS).
Chưa chuyển: ảnh ghép tĩnh (ghep.compose, anh-sang.draw), soat-*.py; code dời cầu / cổng, men bờ sông (kết quả đã thành tọa độ cố định trong hồ sơ cảnh).
Giới hạn: ảnh nguồn vẫn ngoài git; kiểm đường đi theo ô, không theo hộp chân; `seal.band` hiện không đổi gì; gói mới chưa mở trên trang đi thử.
