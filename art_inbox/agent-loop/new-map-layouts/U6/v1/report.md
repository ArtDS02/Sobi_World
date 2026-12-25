# U6 v1 coder opus (Chỉ đạo dán từ hand-back; bị ngắt 1 lần do mất mạng, tiếp tục bằng SendMessage)
Files mới: widen.py (298, nở map cũ), seams.py (111, khớp nước mép chung), newmaps_paintable.py (144, C12–C14 + C5 map cũ). Sửa: newmaps_place.py 150 (lối 4, miệng 5, phễu 5×3), newmaps.py 219, atlas.py 249 (link 4 ô, link Rừng Sâu giữ 3; OVERRIDE hall↔sanctum), newmaps_metrics.py 225. Plans darklamp/sleepless/storm/turtle; README (chuỗi A: atlas → newmaps → widen → atlasCheck).
Self-check: atlasCheck no new problems; C1–C14 ok; C9 max .492; md5 ×2 y hệt; content/ rỗng; ≤300 dòng. Probe: mọi lối mép ≥ 5 (cả map dưới đất); thin4 max 8,9 % (rods), map cũ max 8 % (sanctum); no edge water mismatch.
PHẢI THẤY §G: 1 ✅; 2 mine ✅, tunnels/crypt/hall ⏳ chưa xem ảnh (thin 0–2 %); 3 ✅ falls + atlas; 4 ✅ nhưng sông Thác Rêu bịt ở mép, không nối vào sông Rừng Sâu (lệch 17 ô).
Lệch: Tổ Mây để mây trùng 3 ô nước mép Rừng Sâu (khóa); nở: gọt bờ ≤ 3 ô, không được thì bắc cầu (mine ~ 67→39, cầu 50→78; reef 1479→1278), cắt dải bậc 5 ô qua vách; map mới sửa plan nhiều (library kệ 4 ô 3 dãy, citadel, hill thềm bo góc, village nước .317, nest, rods, crown, fountain kênh 5); chưa làm ⚠ tùy chọn U5b.

## reviewer (U6 v1)
ĐIỂM 7,5 CHƯA ĐẠT. §G 1 ✅, 2 ✅, 3 ✅ có điều kiện, 4 ❌.
PHẢI SỬA: 1. falls↔deep: nắn sông/thác falls chạm mép nam đúng cột nước Rừng Sâu (từng ô), không bịt.
Lỗi nhẹ: mine cầu `=` dài 9–10 ô dọc x40–45 (y2–11, y16–25), dung nham chỉ lộ vài đoạn; reef đảo dính thành một khối, mất kênh; crypt thành blob (x0–40, y0–30), mất dáng phòng; foot dung nham thành mảng rời (38–44,3–8), (40–50,10–18); cove→whirl "None" (lối trong lòng map, đúng thiết kế).

## checker (U6 v1)
XANH 4/4 (chạy song song lúc coder vòng 2 đã bắt đầu sửa, chỉ tham khảo): no new problems ×2, md5 y hệt; metrics all ok; probe: lối ≥5, thin4 ≤ 8 %, no edge water mismatch; npm run check 2899/2899.
