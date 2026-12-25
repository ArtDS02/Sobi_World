# Phương án: HUD màn khám phá tối giản

Trạng thái: **đề xuất, chờ chủ dự án duyệt**. Mockup tương tác: `docs/ui-hud/explore_hud_mockup.html` (mở bằng trình duyệt; ảnh gốc `explore_before.webp`).

## 1. Vấn đề (ảnh chụp 2026-12-05, map Rừng Thì Thầm)

| Thành phần | Vị trí, cỡ | Lỗi |
|---|---|---|
| Thanh dev (+1h, +6h, assets, pigs, fps) | dải 65px trên cùng | ăn chiều cao màn, chỉ dùng khi dev |
| Xu + thanh cấp | góc trên trái, ~525×63 | thẻ sáng, to; xu không cần khi đang đi |
| 3 thẻ đội | hàng 2, ~770×70 | to nhất màn, che rừng phía trên |
| Ra Sảnh / Vật phẩm / Menu | góc trên phải, 3 nút vuông to | 3 nút cho việc ít dùng khi khám phá |
| Bảng khu vực (tên, %, Bản đồ, Thắng nhanh, Về Trại) | phải, ~290×170 | chồng ngay dưới 3 nút, thành một cột dày |
| NPC hướng dẫn | góc dưới trái, ~165×105 | luôn hiện kể cả khi không có gì mới |
| Gợi ý phím | giữa dưới | luôn hiện, người chơi đã thuộc vẫn thấy |

HUD che khoảng **11,5%** màn hình và nằm rải khắp 1/3 phía trên, nơi đội hay đi qua. Thẻ màu kem sáng nổi bật trên nền rừng tối nên mắt luôn bị kéo ra khỏi map.

## 2. Nguyên tắc

1. **Ba góc, giữa trống**: chỉ dùng góc trên trái (đội), góc trên phải (định hướng), góc dưới trái (NPC). Giữa màn không có gì cố định.
2. **Hiện khi cần**: thông tin không dùng ngay thì ẩn, khi có thay đổi mới hiện ra một lúc (xu, KN, sự kiện, gợi ý phím).
3. **Nhỏ và chìm**: nền kính tối mờ thay cho thẻ kem sáng; màu nhấn (vàng, tím) chỉ dùng cho trạng thái đang bật.
4. **Nhường đường cho đội**: đang đi thì HUD mờ đi; đội đi ra sau ô HUD nào thì ô đó mờ hẳn.

Kết quả đo trên mockup: HUD che **≈ 5,5%** (còn khoảng một nửa), giữa màn trống hoàn toàn.

## 3. Bố cục mới (khung 1920×1080)

- **Trên trái, cụm đội** (~340×100): vòng Cấp (viền vàng = % KN) | 3 chân dung tròn. Viền chân dung là máu (xanh → cam → đỏ), 2 vạch nhỏ dưới chân là mana/nộ. Heo dẫn đầu to hơn, có dấu ▲. Tên và số máu hiện khi rê chuột. Heo gục thì xám.
- **Xu**: ẩn khi khám phá. Nhận xu thì hiện chip “+1.250 · 6,37 Tr” 3 giây dưới cụm đội. Số đầy đủ xem trong Vật phẩm.
- **Trên phải, cụm định hướng** (~330×230): bản đồ nhỏ thật (dùng `minimapVm` có sẵn: sương mù, rương, cổng, vị trí đội) + tên khu + % khám phá. Bấm hoặc phím M mở bản đồ lớn. Bên trái có cột 3 nút icon: Thắng nhanh (viền vàng + nhãn BẬT khi bật), Về Trại, Menu.
- **Menu** gộp Vật phẩm (I), Ra Sảnh, Cài đặt/Lưu (Esc). Đưa Ra Sảnh vào menu cũng tránh bấm nhầm mà rời chuyến.
- **Dưới trái**: NPC hướng dẫn thu thành nút tròn 64px; chấm “!” chỉ hiện khi có điều mới.
- **Gợi ý tương tác**: bong bóng “Space Đọc bia đá” nổi ngay trên vật trong map (scene Phaser, theo kiểu `nameTip`), kèm một viên nhỏ giữa dưới màn. Dải gợi ý phím chỉ hiện khoảng 8 giây ở lần đầu vào mỗi map.
- **Bia đá / khách lữ hành**: thẻ thả từ trên xuống, tự ẩn sau 6 giây. Mẹo lần đầu (decision 039) vẫn chờ bấm OK nhưng dùng cùng kiểu thẻ.
- **Thanh dev**: chỉ có khi `?dev`; gập thành một nút nhỏ ở mép trên.

## 4. Hành vi

| Hành vi | Quy tắc |
|---|---|
| Mờ khi đi | đi liên tục > 0,6 giây thì HUD còn 45%; dừng, rê chuột hoặc mất máu thì rõ lại ngay |
| Né đội | khung bao của heo dẫn đầu chạm ô HUD (+16px) thì ô đó còn 20% và không nhận click |
| Ẩn hết | phím H (thêm vào bảng phím), nhớ theo cài đặt |
| Cỡ HUD | 80 / 100 / 120% trong Cài đặt hiển thị |
| Giảm chuyển động | khi bật reduce motion thì bỏ hiệu ứng thả/trượt, chỉ hiện/ẩn |

## 5. Triển khai (gợi ý chia đơn vị cho `/agent-loop`)

| # | Việc | File chính |
|---|---|---|
| H1 | Cụm đội tròn + vòng Cấp; ẩn xu khi `is-exploring`; chip xu tạm | `adventure/ui/exploreView.ts` (`memberBar` bản gọn), `adventure/ui/adventureUi.ts` (`renderHud`), `ui/components/areaHud.ts`, `styles/features/_adventure.scss`, `_areahud.scss` |
| H2 | Bản đồ nhỏ luôn hiện + tên khu + %, cột 3 nút icon, Menu gộp có popover | `exploreView.ts`, `exploreVm.ts`, `adventureUi.ts` |
| H3 | Gợi ý phím lần đầu, thẻ sự kiện tự ẩn, NPC hướng dẫn thu gọn | `exploreView.ts`, `ui/goals/guideLayer.ts`, `i18n/vi.ts` + `en` |
| H4 | Bong bóng tương tác trên vật trong scene | scene khám phá Adventure, `ui/world/nameTip.ts` |
| H5 | Mờ khi đi, né đội, phím H, cỡ HUD | `exploreView.ts`, scene (đẩy toạ độ màn hình của heo dẫn đầu), `ui/world/keySettings.ts`, `ui/components/displaySettings.ts` |

Ràng buộc: chuỗi qua `src/i18n/`, icon qua id → manifest (dùng icon đã có; icon mới nếu cần thì ghi `docs/ASSET_TODO.md`, không vẽ trước GĐ14). Hiệu ứng hiện/ẩn là CSS của HUD, toast đi qua FeedbackDirector. Thêm decision mới (096) bổ sung decision 031 cho riêng màn khám phá. `npm run check` xanh, reviewer chấm ảnh trước/sau.

## 6. Cần chủ dự án chốt

1. Nền HUD: kính tối mờ (đề xuất) hay giữ thẻ kem/tím hiện tại cho đồng bộ các khu khác?
2. Ẩn xu khi khám phá: đồng ý?
3. Đưa Ra Sảnh vào trong Menu: đồng ý?
4. Bản đồ nhỏ luôn hiện (~5,5% màn) hay chỉ tên khu + % và mở bản đồ bằng M (~3%)?
