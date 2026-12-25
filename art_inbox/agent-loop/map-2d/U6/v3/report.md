# U6 v3 (map-2d): khung chậm C7, đội trong khung, nhãn cổng - báo cáo coder

**Kết luận**: nhãn đã sửa xong. **C7 chưa đạt ổn định** (1/33 lượt PASS); nguyên nhân đã bắt được bằng trace và U6 không làm nặng hơn U5i. **`U6a_top_most` FAIL**: ở hàng đi được cao nhất tóc đội trưởng bị cắt 5 px, không sửa được trong phạm vi file. Không hạ ngưỡng. `npm run check` trên mã cuối: EXIT=0 (226 file, 2826 test).

## 1. C7
**Hai loại khung chậm khác nhau (trace CDP, `scripts/maps/map2dTrace.ts`, `M2D_TRACE=1`)**

| | A. Chạy riêng C7 | B. Chạy cả bộ bước |
|---|---|---|
| Ở đâu | `P1_to_P3_walk`, khoảng 100 ms sau khi bắt đầu đi; mọi lượt riêng, mọi phiên bản | P11, 1,3 s sau khi đo; 2/2 lượt đủ bộ có trace |
| Dài | 27,4-27,9 ms (có lượt 34,8; bật trace khoảng 35) | 34,6 và 48,6 ms |
| Rơi vào | luồng chính rảnh; **tiến trình GPU** bận 25-30 ms raster DOM (`RendererRasterWorker`, `DoEndRasterCHROMIUM::Flush`, trong đó `DawnPlatformImpl::RunWorkerTask` 22,5 ms). GC 0, JS game 0 | **MajorGC** của V8, 29,7 và 42,1 ms, loại `GCFinalizeMCReduceMemory`, heap 78 → 44 MB và 57 → 44 MB. Không có hàm game nào trong khung |
| Do | ngay trước đó HUD `.adventure-explore` bị dựng và vẽ lại: `src/areas/adventure/ui/adventureUi.ts:145` (`render`, dòng nguồn), gọi từ `src/core/world/gameStore.ts:224` (`dispatch`, dòng nguồn; phần gọi này lấy từ khung ngoài cửa sổ đo sau P3, trong khung A chỉ thấy `render`). Ngoài phạm vi, không sửa | rác tích trong phiên dài; tôi không quy được cho một hàm |

- **Chỉ trả một lần mỗi trình duyệt**: đi lại đúng đoạn đó trong cùng trang thì chậm nhất 7,3-7,8 ms (13/13 lượt có đo; cột cuối của bảng). Đoán là Chrome dựng pipeline raster lần đầu; chưa chứng minh được là biên dịch pipeline.
- **Bản classic (không có mã 2D) cũng bị**: lần đi đầu 27,9 và 27,8 ms, lần hai 7,8 và 7,7 (`c7/classic_walk_1.log`, `_2.log`).
- Cũng thấy khung 25-28 ms NGOÀI cửa sổ đo, lúc `place()` sau P3: `AdventureScene.ts:179` (`update`, dòng nguồn) 21-23 ms, trong đó `dispatch` / `render` HUD 12-14 ms. Có ở cả hai bản.
- Một khung 30,7 ms ở P13 chỉ gặp một lần (`traced_current_2`), tiến trình GPU bận, không rõ việc gì: chưa có nguyên nhân.
- Khung 55,5 (P11) và 34,4 ms (P12) của v2 không có trace. Cùng kiểu với B nhưng tôi không chứng minh được đó là B.

**U6 có nặng hơn U5i không: KHÔNG.** 798855d9 chạy trong worktree tạm (đã gỡ), xen kẽ, cùng script, cùng máy:

| | U5i (798855d9) | U6 (trước khi sửa cấp phát) |
|---|---|---|
| 5 lượt thường, khung chậm nhất | 27,7 · 27,8 · 27,6 · 27,8 · 27,9 | 27,7 · 27,7 · 27,7 · 27,9 · 27,4 |
| 3 lượt trace | 34,9 · 34,8 · 34,7 | 34,8 · 34,8 · 34,7 |
| Cấp phát khi đứng yên (1 lượt mỗi bản) | 86,1 MB/s | 80,8 MB/s |

Giới hạn của phép so: mã U5i chạy với gói map đã xuất lại ở U6 (gói ngoài git), nên nhịp nước không đúng như hồi U5i. Loại B không so A/B (chưa chạy cả bộ bước trên U5i).

**Đã sửa ở file 2D**: phép thử che (`layers.ts` `hiddenBodies`) lấy mẫu 12 điểm cho mọi vật mỗi khung, và `packView.ts` tạo một closure mỗi vật mỗi khung. Nay loại bằng hộp trước, closure tạo một lần. Kết quả mờ tán không đổi (có test so với cách cũ). Cấp phát **80,8 → 51,4 MB/s**. Phần còn lại chủ yếu là Phaser (`batchSprite` 25,8). **Việc này không làm mất loại A, và loại B vẫn xảy ra** sau khi sửa (lượt `final_full_traced`).

**Mọi lượt C7 của v3 (33 lượt, không bỏ lượt nào).** `base` = U5i, `current` / `final` = U6, `trace` / `full_traced` có bật trace nên chậm hơn. `final_*` và `full_run` là mã cuối: 6 lượt không trace, 5 FAIL, 1 PASS. Lượt PASS duy nhất là lượt đủ bộ để chụp ảnh: lúc đó trình duyệt đã đi bộ trước khi đo C7, nên đừng lấy nó làm bằng chứng C7 đạt. Hai lượt `extra_*` chạy ngoài ý muốn (bản sửa script chưa áp được) nên không có số máy. Ngoài bảng: một lượt làm nóng server U5i chỉ chạy bước p1.

| Giờ | Lượt | C7 | Vòng CPU | Điện | Điểm có khung > 25 ms (ms từng khung) | Lần đi thứ hai (ms) |
|---|---|---|---|---|---|---|
| 20:01 | extra_current_untraced_no_gate | FAIL | không ghi | không ghi | P1_to_P3_walk 27.7 | - |
| 20:02 | extra_current_untraced_no_gate_2 | FAIL | không ghi | không ghi | P1_to_P3_walk 27.8 | - |
| 20:05 | traced_current_1 | FAIL | 1.41 s | Online | P1_to_P3_walk 27.9 | - |
| 20:07 | traced_current_2 | FAIL | 1.41 s | Online | P1_to_P3_walk 34.8 | - |
| 20:09 | plain_current_1 | FAIL | 1.41 s | Online | P1_to_P3_walk 27.7 | - |
| 20:10 | plain_base_1 | FAIL | 1.41 s | Online | P1_to_P3_walk 27.7 | - |
| 20:12 | plain_current_2 | FAIL | 1.42 s | Online | P1_to_P3_walk 27.7 | - |
| 20:13 | plain_base_2 | FAIL | 1.41 s | Online | P1_to_P3_walk 27.8 | - |
| 20:14 | plain_current_3 | FAIL | 1.44 s | Online | P1_to_P3_walk 27.7 | - |
| 20:15 | plain_base_3 | FAIL | 1.41 s | Online | P1_to_P3_walk 27.6 | - |
| 20:16 | plain_current_4 | FAIL | 1.41 s | Online | P1_to_P3_walk 27.4; 27.9 | - |
| 20:17 | plain_base_4 | FAIL | 1.41 s | Online | P1_to_P3_walk 27.7; 27.8 | - |
| 20:18 | plain_current_5 | FAIL | 1.41 s | Online | P1_to_P3_walk 27.4 | - |
| 20:19 | plain_base_5 | FAIL | 1.42 s | Online | P1_to_P3_walk 27.9 | - |
| 20:21 | trace_current_1 | FAIL | 1.43 s | Online | P1_to_P3_walk 34.8 | - |
| 20:22 | trace_base_1 | FAIL | 1.43 s | Online | P1_to_P3_walk 34.9 | - |
| 20:24 | trace_current_2 | FAIL | 1.42 s | Online | P1_to_P3_walk 34.8 | - |
| 20:26 | trace_base_2 | FAIL | 1.42 s | Online | P1_to_P3_walk 34.8 | - |
| 20:27 | trace_current_3 | FAIL | 1.44 s | Online | P1_to_P3_walk 34.7 | - |
| 20:29 | trace_base_3 | FAIL | 1.43 s | Online | P1_to_P3_walk 34.7 | - |
| 20:32 | plain_current_6 | FAIL | 1.41 s | Online | P1_to_P3_walk 27.8 | 7.7 |
| 20:33 | plain_current_7 | FAIL | 1.41 s | Online | P1_to_P3_walk 27.7; 27.7 | 7.5 |
| 20:47 | full_traced | FAIL | 1.42 s | Online | P11 34.6 | 7.7 |
| 20:49 | alloc_base | FAIL | 1.41 s | Online | P1_to_P3_walk 27.8 | 7.6 |
| 20:50 | alloc_current_before_fix | FAIL | 1.45 s | Online | P1_to_P3_walk 27.9 | 7.8 |
| 20:53 | alloc_current_after_fix | FAIL | 1.4 s | Online | P1_to_P3_walk 27.9 | 7.6 |
| 20:54 | final_plain_1 | FAIL | 1.41 s | Online | P1_to_P3_walk 27.6 | 7.5 |
| 20:56 | final_plain_2 | FAIL | 1.41 s | Online | P1_to_P3_walk 27.8; 27.8 | 7.3 |
| 20:57 | final_plain_3 | FAIL | 1.41 s | Online | P1_to_P3_walk 27.7 | 7.4 |
| 20:58 | final_plain_4 | FAIL | 1.41 s | Online | P1_to_P3_walk 27.7 | 7.7 |
| 20:59 | final_plain_5 | FAIL | 1.41 s | Online | P1_to_P3_walk 34.8 | 7.6 |
| 21:12 | full_run | PASS | 1.42 s | Online | max 7.7 | 7.7 |
| 21:25 | final_full_traced | FAIL | 1.42 s | Online | P11 48.6 | 7.7 |

## 2. Đội trong khung
- Ảnh `edge_top` của v2 là do `place()`: nó xếp đồ đệ lên chỗ không đi được (y = 60; chỗ thấp nhất đứng được là y = 88). Ô (32, 2) đứng được, trong hốc sau dây leo, tới được khi cổng mở. Đi bộ thật thì ba heo ở y = 101-114, nguyên người trong khung.
- Bước edges nay **đi bộ bằng phím** tới cả 8 điểm và 2 ca màn rộng (`scripts/maps/map2dWalkIn.ts`), đo **cả khung thân** từng người (bề ngang lấy ước 50 px đội trưởng, 60 px heo; chiều cao theo `layers.ts`). Cả 10 ca PASS, 0 px ra ngoài.
- **`U6a_top_most` FAIL (bước mới, tôi thêm)**: ấn W sát tường trên thì tóc đội trưởng ra ngoài 5 px (cao 98 px). Quét cả map, mọi cổng mở: 136 trên 100 903 điểm (lưới 4 px), x 576-1384, xa nhất 4 px ở điểm lưới. Camera không được ra ngoài tranh nên không sửa được bằng camera. Cách sửa là ở `src/areas/adventure/scene/walker.ts` (hạ hình khi chạm mép) hoặc địa hình hàng 2 trong `content/adventure/maps.json`, đều ngoài phạm vi: **cần chỉ đạo quyết**. Ảnh `m2d_edge_top_most`.

## 3. Nhãn cổng
- Sửa `stateLayer.ts` + `logic/map2d/words.ts` (thuần, có test): kẹp trong phần tranh đang thấy, gặp hàng của nút chuông thì đứng sang trái. Bước edges đo hộp nhãn so với nút chuông thật trên trang: cả `edge_top_right`, `edge_right` và `edge_wide_right` nguyên chữ, không bị che.
- Vị trí chuông là hằng số trong `words.ts` (góc phải, cao 80-148 px CSS): nếu đổi CSS `_guide.scss` thì phải đổi theo. Bước edges sẽ báo FAIL.
- Ở `edge_right` và `edge_wide_right` nhãn che một con heo đứng sau: nhãn vốn vẽ trên đội.

## Lượt đủ bộ trên mã cuối (`full_run.log`, ảnh `shots/`, 242 file)
67 bước, 1 FAIL (`U6a_top_most`). Thác 0,0526, suối 0,0216 (v1 0,0216), thùy tây 0,0139; ngoài mặt nạ 0 px; bờ 0,0015 / 0,0013; C12 922 ms; P4 18 khung. Hình thác, bọt, tán, bờ không sửa ở v3.

**File v3**: `logic/map2d/{layers,words}.ts`, `scene/map2d/{packView,stateLayer}.ts`, `scripts/maps/map2d{Trace,WalkIn,PerfStep,EdgeStep}.ts`, `tests/unit/map2d{Fall,Words}.test.ts`. Bằng chứng C7: `c7/` (log và json từng lượt).

**Chưa làm**: Electron C8 không chạy lại ở v3 (PASS ở v2, trước các sửa cấp phát và nhãn). Chưa ghi `MAP_2D_LESSONS.md` (ngoài phạm vi). Không commit, không push, không đụng aquarium / tools/admin / save thật. Server 5197, 5198 đã tắt; worktree đã gỡ; thư mục save tạm `%TEMP%\sobi-m2d6*` còn lại.
