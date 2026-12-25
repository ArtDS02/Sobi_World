# 096 — HUD màn khám phá Adventure: ba góc, giữa màn trống, hiện khi cần

Ngày: 2026-12-05 · Trạng thái: **đã duyệt** (chủ dự án duyệt `docs/ui-hud/EXPLORE_HUD_PROPOSAL.md` và 4 điểm ở §6)

## Bối cảnh
Ở màn khám phá, HUD dùng chung của decision 031 (thẻ xu, thanh cấp, 3 nút vuông tím) cộng với 3 thẻ đội, bảng khu vực,
thẻ NPC hướng dẫn và dải gợi ý phím che khoảng 11,5% màn hình, rải khắp 1/3 phía trên, nơi đội hay đi qua. Thẻ kem sáng
nổi trên nền rừng tối nên kéo mắt khỏi map. Mockup: `docs/ui-hud/explore_hud_mockup.html`. Việc làm:
`docs/agent-loop/explore-hud-minimal/`.

## Quyết định
1. **Phạm vi:** chỉ màn khám phá Adventure (`is-exploring`). Trại, trận, Vết Nứt và mọi Area khác giữ HUD của 031.
2. **Ba góc, giữa trống:** trên trái là vòng Cấp và 3 chân dung tròn (viền là máu, 2 vạch mana/nộ, tên và số khi rê
   chuột). Trên phải là bản đồ nhỏ luôn hiện kèm tên khu, % khám phá và cột 3 nút icon (Thắng nhanh, Về Trại, Menu).
   Dưới trái là NPC hướng dẫn thu thành nút tròn, chấm "!" khi có điều mới. Khung giữa 60% không có phần tử HUD cố định.
   Mục tiêu: HUD cố định che ≤ 6% khung khi đứng yên.
3. **Nền kính tối mờ** (alpha 0,5–0,8) thay cho thẻ kem/tím ở màn này; vàng chỉ cho trạng thái đang bật.
4. **Xu ẩn khi khám phá.** Nhận xu thì hiện chip "+xu · tổng rút gọn" 3 giây. Toast của FeedbackDirector giữ nguyên.
5. **Menu gộp:** Vật phẩm (I), Ra Sảnh, Cài đặt/Lưu (Esc). Không rời chuyến bằng một cú bấm từ HUD.
6. **Hiện khi cần:** dải gợi ý phím hiện 8 giây ở lần đầu vào mỗi map trong phiên. Thẻ bia đá/khách lữ hành tự ẩn sau
   6 giây. Mẹo lần đầu (039) vẫn chờ "Đã hiểu". Gợi ý tương tác nổi trên vật trong map; viên nhắc giữa dưới vẫn giữ.
7. **Nhường đường:** đi liên tục > 0,6 giây thì HUD còn 45%. Đội trưởng chạm ô HUD thì ô đó còn 20% và không nhận click.
   Phím của control `dock` (mặc định H) ẩn/hiện HUD, chỉ nhớ trong phiên. Cỡ HUD 80/100/120% trong Cài đặt hiển thị.
8. **Không đổi save, không đổi `content/`.** Cỡ HUD lưu ở settings.json thiết bị (`DisplayPrefs.hudScale`, mặc định 100);
   file cũ vẫn đọc được. Không thêm phím mới.

## Quan hệ
Bổ sung 031 cho riêng màn khám phá Adventure. Giữ 039 (mẹo lần đầu; Thắng nhanh mặc định bật, không lưu) và 091
(Space/phím tương tác mới vào trận; quái ưu tiên hơn vật). Icon dùng id có sẵn; icon mới ghi `docs/ASSET_TODO.md`.
Đề xuất gốc ghi "H nhớ theo cài đặt"; Chỉ đạo chốt chỉ nhớ trong phiên, để lần mở game sau HUD luôn hiện (tránh người
chơi tưởng mất HUD).
