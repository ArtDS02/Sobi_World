# U6 v2 (map-2d): thác thấy rõ đang chảy, bằng chứng chuyển động, bờ, tán - báo cáo coder

**File sửa / thêm ở v2** (phần U6a / U6b của v1 giữ nguyên)
- Thác: `src/areas/adventure/logic/map2d/waterFall.ts` (mới, thuần: vệt, bọt), `scene/map2d/waterFallGlsl.ts` (mới, GLSL dựng từ số đó), `scene/map2d/waterPipeline.ts` (gắn khối thác).
- Tán: `logic/map2d/layers.ts` (`hiddenBodies`, `stackedAlpha`, `CoverStack`), `scene/map2d/packView.ts`, `tools/map2d/trial.ts`.
- Cấp phát mỗi khung: `logic/map2d/edge.ts` (`keepScroll`), `scene/map2d/map2dCamera.ts`, `edgeFill.ts`, `map2dRenderer.ts` (hành vi không đổi, bước edges chạy lại PASS).
- Script / test: `scripts/maps/map2dMotionProof.ts`, `map2dFallProof.ts` (mới), `map2dFallStep.ts`, `map2dWaterStrip.ts`, `map2dWaterStep.ts`, `map2dEdgeStep.ts`; `tests/unit/map2dFall.test.ts` (mới), `map2dEdge.test.ts`. `scripts/art/map2d/README.md` (1 dòng nước).
- Gói KHÔNG xuất lại ở v2: hồ sơ, `water.py` và mặt nạ không đổi; bọt suy ra từ nhịp sẵn có trong vector chảy. Không vẽ art.

**Tự kiểm**: `npm run check` EXIT=0 trên mã cuối (225 file / 2822 test). Lệnh vượt 180 s nên công cụ tự chuyển nó sang nền, vẫn chạy hết. Cùng lúc, aquarium / tools/admin của nơi khác đang đổi mà check vẫn xanh.

| # | Kết quả |
|---|---|
| 1 thác thấy chảy | ✅ diffCell TB (250 ms, vùng thác) v1 0,0231 → **0,0526** (2,28×; cần ≥ 2× và ≥ 0,05; dư ít: 5%). Suối P12 0,0216 → 0,0217 (+0,5%). Thùy tây 0,0139 → 0,0139. Hướng (0, 27) px/250 ms, cos 1,00, 13/15 cặp theo dòng, nhanh 2,81× suối, wrap 0. Ngoài mặt nạ 0 px. Bọt trắng ở chân thác, ngay trên cầu bắc. |
| 2 bằng chứng | ✅ xem danh sách ảnh. |
| 3 dải nở mặt nạ | ✅ không cần feather mặt nạ. Dải nở thật (mặt nạ trừ đa giác): 506 px ở thác, 733 px ở ao mỗi khung hình; đổi TB 0,0026 / 0,0030 so với lõi nước 0,0246 / 0,0198. Điểm ảnh màu bờ / đá / cỏ trong mặt nạ: 0,0012 / 0,0012 (5-6% lõi; ngưỡng tôi đặt là 20%). Ảnh bờ phóng 4× không thấy trượt. Riêng vệt thác / bọt có mờ dần 14 px vào hai bên. |
| 4 tán trên-trái | ✅ Tán CÓ mờ, không phải vùng cover. Nguyên nhân: 4 vật chồng trên con heo cuối, mỗi vật còn 0,42 nên cộng lại vẫn che khoảng 89%. Chỗ chụp v1 (420,140) là chỗ dịch chuyển tới, người và heo không đi tới được (canStand = false). Sửa: n vật chồng lên cùng một thành viên thì mờ thêm, tổng che bằng 1 vật (0,42); một vật thì như cũ. Đi thật: 3953 điểm lưới 20 px, chỉ 3 điểm có 2 lớp. Script chụp góc giờ chọn ô đứng được: top_left từ (10,3) thành (11,5). Ảnh chỗ cũ: `m2d_edge_under_crowns`. |
| 5 hiệu năng | ✅ đo xong, **C7 trình duyệt vẫn FAIL**. Bảng dưới. Phần thác / bọt / tán không cấp phát mỗi khung; đã bỏ các object / closure mỗi khung của camera và edgeFill. Không kiểm phần còn lại của đường khung hình (vd `partyBodies`, closure `alpha` có từ trước). |

| Hiệu năng (RTX 2060, ANIM_GPU=high, 1600×900) | Lượt 1 (pin; trước khi bỏ cấp phát) | Lượt 2 (mã cuối; cắm sạc lúc kết thúc, lúc đầu không rõ) |
|---|---|---|
| C7 trình duyệt | FAIL: 1 điểm P11, 55,5 ms (139,9 fps); 12 điểm kia ≤ 7,6 ms | FAIL: 1 điểm P12, 34,4 ms (142,3 fps); 12 điểm kia ≤ 7,8 ms |
| C12 dựng map (≤ 1500 ms) | PASS 1290 | PASS 909 |
| P4_strip khung giữa (≥ 12) | PASS 13 | PASS 17 |
| U5g2_3 / U5g2_4 | PASS / PASS | PASS / PASS (144 fps, worst 7,7) |
| U6b_4 P12 và thác | PASS 144 fps, worst 7,7 | PASS 144 fps, worst 7,7 |

- Mọi bước khác PASS ở cả hai lượt, 0 lỗi trang. Khung chậm C7 đổi chỗ giữa hai lượt (P11, P12), giống loại GC U5i đã ghi; tôi không chứng minh lại nguyên nhân. P12 có nước, nhưng hai phép đo khác ở P12 cùng lượt đều ≤ 7,7 ms.
- **Electron high (Online, vòng CPU 1,64 s)**: C8 PASS, 13 điểm 144 fps, chậm nhất 8,0 ms; C3_flush_on_close PASS. Chạy với `--userData $TEMP/sobi-m2d6-electron`. Chỉ bước perf.

**Ảnh** (`art_inbox/agent-loop/map-2d/U6/v2/shots/`)
- Thác: `m2d_proof_fall_frames4` (4 khung, 2×), `_diff` (heatmap ×4), `_kymo` (cột dọc, 60 ms/khung: sọc chéo xuống phải = chảy xuống), `_exposure`; `m2d_u6_fall_on`, `m2d_water_u6_fall_contact_sheet`.
- Thùy tây: `m2d_proof_lobe_frames4`, `_diff` (×10), `_kymo` (cột dọc, đọc khó vì dòng chảy chéo), `_kymo_flow` (dọc theo dòng, dễ đọc hơn), `_exposure`. `m2d_proof_lobe_p12_area_*` là cả vùng P12.
- Bờ: `m2d_proof_rim_fall_band`, `m2d_proof_rim_pond_band` (2×, hai thời điểm, viền dải màu hồng), `m2d_proof_shore_off_0_500_1000` (4×: nước tắt, 0, 500, 1000 ms).
- Tán: `m2d_edge_under_crowns` (chỗ v1), `m2d_edge_top_left` (chỗ đứng được).
- Baseline v1: `../baseline_v1/`. Log: `../full_run_1.log`, `../full_run_2.log`, `../electron/run.log`.

**Cần biết / chưa làm**
- Thư mục nháp của phiên còn file cũ `edit1.py`. File mới của tôi không ghi đè được nên tôi đã chạy nhầm bản cũ một lần. Nó dừng ở assert trước lệnh ghi duy nhất, tôi đã kiểm: không file nào đổi.
- Thay đổi ở tán (mục 4) là luật hiển thị mới trong `layers.ts`, dùng cho mọi map 2D; cần reviewer xem.
- Trong `m2d_proof_fall_exposure` còn răng cưa nhỏ ở mép phải thác, sát mép mặt nạ: chưa tìm nguyên nhân (đoán là ripple của suối chạy nhịp 2); tôi không thấy ở ảnh thường.
- Chưa ghi `docs/maps/MAP_2D_LESSONS.md` (ngoài phạm vi file của brief). Đề xuất 2 dòng: (a) vệt lấy mẫu thưa hơn ô nhiễu thành chuỗi hạt, vệt chạy dọc lưới nhiễu lộ cột → lấy mẫu dày, xoay lưới; (b) nhiều tán chồng nhau thì độ mờ cộng dồn → chia theo số lớp.
- Không commit, không push. Dev server 5197 đã tắt.
