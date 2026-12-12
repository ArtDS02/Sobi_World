# U3 v1 coder (Chỉ đạo dán từ hand-back)
Files: plans/zone_sleepless.json (203 dòng), 4 file sinh, README 1 dòng. Scripts, content/, src/ không đổi.
Self-check: atlasCheck "no new problems"; metrics exit 0, C9 max .474; lệnh A 2 lần y hệt; tsc sạch. §C 1–11 ✅ V1–V5; walk .483/.436/.39/.41/.356. T1–T5, S1–S5 vẫn ✅.
PHẢI THẤY 1–6 ✅ (V3 viền giữa / trong hơi nhạt trên sheet).
Lệch: V3 3 cửa bậc phía tây so le; V5 3 cover + ao + suối nhỏ 2 cầu; V2 hồ dời cy21 + ao bắc; V4 nền nước 36 %, cổ đất cổng DARK thay ván; V1 cửa sổ rừng nhỏ lại (C9); chest bảng *_ruins.

## reviewer (U3 v1)
ĐIỂM: 6,5 / 10. Chưa đạt (còn ❌ V3, V5; mốc U1 8,0, U2 7,5).
V1 ✅ | V2 ✅ | V3 ❌ hill: 3 vòng thềm chỉ là các vệt nâu đứt đoạn, không thấy 3 vòng đồng tâm; cửa bậc là khối cam vuông | V4 ✅ (atlas: sanctum↔V1, V1↔V2, V2↔V3, V1↔V4, V2↔V5, không chồng, viền tím) | V5 ❌ gate/village/shade đều là dải ngang vuông trên nền tím, che tên khó phân biệt.
Metrics §C 1-11 ✅ theo json.

## checker
- atlas.py + newmaps.py + atlasCheck.ts: "no new problems" (exit 0)
- newmaps_metrics.py --report metrics-checker.json: exit 0, "all checks ok"
- git diff --stat content/: rỗng
- npm run check: exit 0. typecheck, lint, guard, assets:check OK, test: 235 files / 2897 tests passed. Không có lỗi mới, không cần chạy lại test đỏ sẵn.
