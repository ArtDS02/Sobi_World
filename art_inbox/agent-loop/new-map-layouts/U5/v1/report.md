# U5 v1 coder sonnet (Chỉ đạo dán từ hand-back)
Files mới: plans/zone_oldnew.json (173), scripts/art/map2d/atomic_io.py (35, ghi tạm + os.replace, thử lại 5×0,3 s), blockout_compose.py (77, tách sheet/compose/font; atlas đánh dấu miệng hang).
Sửa: newmaps.py 219 (layer under, mouth trong lòng map cũ, zone/tables riêng mỗi map), newmaps_place.py 148 (disguise rương giả), newmaps_metrics.py 187 (under_check), atlas.py 244, blockout.py 237. 4 file sinh (world_atlas thêm underground whirl + mouths).
Self-check: atlasCheck no new problems; metrics all ok (C1–C11 + under); lệnh A 2 lần md5 y hệt; ≤300 dòng; whirl walk .449; C9 max workshop~storm_landing .491; không dời > 2 ô.
PHẢI THẤY 1 ✅ sunken 24 sân (12 đất + 12 vũng), 2 ✅ whirl underground + vòng cam miệng cove (12,31), cách trùm 28 ô, 3 ✅ workshop 4 sân + 3 dốc + kênh y20–21 2 cầu, 4 ⏳ (vòng sau).
Lệch: hall S x30→x33 (cover roof hall chắn); whirl bỏ viền F quanh hồ, đảo giữa hồ có rương + cầu; mouth cove hành lang cụt (12–13,31) tunnel; workshop thêm ngách bắc kênh qua cầu từ sân cuối.

## reviewer (U5 v1)
ĐIỂM 8,0 ĐẠT. V1–V5 ✅, PHẢI THẤY 1–3 ✅; map cũ có lối mới (reef E, cove miệng hang, hall S x33) đọc được, không phá bố cục.
Lỗi nhẹ → U5b: workshop vùng chặn lớn ít nét (4–36,14–22), (40–52,14–30) + sân NW nối thẳng không qua dốc; whirl walk .449 sát trần, 2 vịnh chặn trái trống; sunken sân đều cỡ; atlas dấu miệng hang + nhãn quá nhỏ; reef E lối khó thấy từ đường chính.

## checker (U5 v1)
XANH: no new problems ×2 (23 map mới, 22 link, 5 map cũ sửa), md5 y hệt; metrics all ok; content/ rỗng; npm run check 2899/2899. tone.py 364 dòng là file cũ (7f0291b0), không thuộc việc này.
