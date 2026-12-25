# U5f v2: báo cáo coder

Đã sửa:
- `src/areas/adventure/logic/map2d/flag.ts`: bỏ `URLSearchParams` (TS2304, logic/ không có lib DOM). Thay bằng bộ tách query thuần (`parseQuery` + `decodePart`: '+' thành dấu cách, escape hỏng thì trả null, giá trị đầu tiên thắng). Hành vi giữ nguyên: cần cả dev và m2d, m2d=<thư mục>, chặn '..', '//' và đường dẫn tương đối.
- `tests/unit/map2dEdge.test.ts`: thêm 2 kiểm tra cho packBaseOf (escape hỏng thì null; thứ tự tham số bất kỳ, `%2Fa` thành '/a'). 6/6 xanh.

Tự kiểm:
- `npm run typecheck`: xanh.
- `npm run check`: XANH (exit 0), 221 file / 2782 test đạt, không có test đo giờ nào hỏng.

Script chụp (ANIM_GPU=high, RTX 2060 D3D11), lưu ở `art_inbox/agent-loop/map-2d/U5f/v2/shots` (13 file): 12/12 bước PASS, errors [].
fps: lúc đứng 144,1, lúc đi 144; load 2335 ms; build 8 ms.

Bảng §B6:
- #1 ✅ đã dựng: P1/P2/P3/P13 PASS; litShare 1; 780 texture.
- #2 ✅ đã dựng: độ nhảy sáng ở mép dưới 0,013 (dải 70 px), mép phải 0,014, mép trái 0,013 (zoom 0,35); ngưỡng tối đa 0,25.
- #3 ✅ đã dựng: vào trận rồi về, texture 780/780/780; sang map_forest_edge thì m2dTextures = 0; quay lại 780; lỗi trang 0.
- #4 ✅ đã dựng: không cờ thì vẫn classic, không có hook, litShare 0,992.

Không đụng: save, content/, các file bị cấm. Dev server đã tắt.
