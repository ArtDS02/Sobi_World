# U6 v2 coder opus (Chỉ đạo dán từ hand-back)
Files: widen_water.py (mới, 153: giữ ≥ 60 % nước mỗi khối, cầu mới ≤ 6 ô theo dòng, sông giữ 1 quãng ≥ 6 không cầu; EDITS block/water/dry/keep), widen.py 292 (đường 5 ô không bắc được → FAIL), newmaps_metrics.py, README.
Self-check: chuỗi A ×2 md5 y hệt; no new problems; metrics all ok (C5, C12–C14); probe no edge water mismatch, thin4 ≤ 10 %; ≤ 300 dòng; content/ rỗng.
1 ✅ suối Thác Rêu từ hồ xuống mép nam đúng cột sông Rừng Sâu (local x39–40); đuôi cũ thành ao. Lệch: còn dải đất 2 ô (hàng 39 viền falls + hàng 0 Rừng Sâu là `#`, map khóa).
2 ✅ mine dung nham liền trên→dưới, cầu ≤ ~7 ô; foot lưỡi dung nham bắc nối bãi dưới qua cầu x39; reef 2 kênh keep cắt đảo, cầu 4–5 ô (cổng EARTH giữ 2 ô).
3 ✅ crypt 4 cột 4×4 chia đại sảnh; thin4 0,4 %.  4 ⏳ (⚠ U5b tùy chọn) chưa làm. Reef còn vài bãi ván 6–8 ô ở biển mở TB.

## reviewer (U6 v2)
ĐIỂM 8,0 ĐẠT. §G 1–4 ✅ (4: suối Thác Rêu ↔ Rừng Sâu cùng cột x39–41, dải 2 ô đọc như ghềnh; mô tả A-map dặn vẽ suối chạm mép). Không PHẢI SỬA.
Lỗi nhẹ (để lại, ghi PROGRESS): foot dung nham lưỡi bắc (38–41,0–8) nối hồ (28–40,10–15) còn hẹp quanh (38–41,8–11); reef vài bãi ván 6–8 ô ở biển mở (35–40,12–25); cove→whirl là lối trong lòng map (không áp G1, đúng thiết kế); ⚠ U5b tùy chọn chưa làm.

## checker (U6 v2)
XANH: chuỗi A (có widen) no new problems, không FAIL, md5 ×2 y hệt; metrics all ok; probe lối ≥5, thin4 ≤ 8 %, no edge water mismatch; content/ rỗng; npm run check 2899/2899.
