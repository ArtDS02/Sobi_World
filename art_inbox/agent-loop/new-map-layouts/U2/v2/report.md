# U2 v2 coder opus (Chỉ đạo dán từ hand-back)
Files: plans/zone_storm.json (222 dòng: S3, S5) + 4 file sinh. newmaps*.py, content/, zone_turtle không đổi.
S3: dải đường 5 ô xoắn chiều kim đồng hồ quanh sân ^ r5 (12,12), 4 đoạn bậc ở góc, viền F ngoài; tượng chim (20,14) 4×5.
S5: 8 cột # 4×4 trên elip rx16 ry13 quanh (36,21), khe ≥ 5; quảng trường rx20 ry15; THÊM hào mây ring ~ rx10 ry8 th4 với 4 đê (để C9 < 0,5) — cần reviewer xét.
Self-check: tsc sạch; lệnh A 2 lần md5 y hệt; atlasCheck "no new problems"; metrics all ok; walk S1 .434 S2 .362 S3 .470 S4 .379 S5 .347; C9 max .474. PHẢI THẤY #1–#5 ✅ (đã mở sheet).

## checker
- Bước 1 atlas/newmaps/atlasCheck: XANH ("no new problems").
- Bước 2 newmaps_metrics --report metrics-checker.json: exit 0, "all checks ok".
- Bước 3 git diff --stat content/: rỗng.
- Bước 4 npm run check: ĐỎ ở guard (bước 3 của check). Lỗi mới: src/areas/adventure/ui/adventureUi.ts 328 dòng > 300 (HEAD 299, chưa commit). Không chạy tiếp typecheck-sau/assets/test do dừng ở lỗi mới đầu tiên.
- Typecheck và lint trong check: xanh (không có lỗi).
- Đỏ sẵn (AGENT_LOOP §6) là adventure/scene/AdventureScene.ts, không phải file này.

## reviewer
ĐIỂM 7,5/10. Mọi kiểm V1-V5 và §B2 PHẢI THẤY #1-#5 đạt; metrics C1-C11 khớp. Giữ hào mây S5 (4 ô trũng làm hình chữ thập + 8 cột đọc rõ). Lỗi nhẹ: S3 vòng đường gần như hình chữ nhật (mảng vuông, CHUAN-CHUNG §3), S1 cầu dây S thành chồng khối nâu vuông, S5 hơi cứng/đối xứng.
