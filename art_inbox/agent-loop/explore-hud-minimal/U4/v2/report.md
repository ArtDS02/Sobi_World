# U4 v2: bong bóng trên vật (sửa theo reviewer 7,5)

Ảnh: v2/diorama, v2/classic, v2/m2d (file m2d tên "diorama_*", chạy --m2d có gập thanh dev), v2/gameForest. Mỗi thư mục có report.json riêng.

## File đã sửa (v2)
- scene/sceneMarks.ts: bỏ phần nâng theo thẻ; focus.tag (kind, hệ, số con, ô nhiễm, dải tên, ngủ) cho quái đang focus; tag đổi thì tính là đã đổi.
- scene/foeMarks.ts: thẻ quái trên canvas đổi sang kính tối token A (0x1c1624 @0.78, rim, chữ #fff3dc, dải tên vàng). Hết khối kem.
- scene/mapGroups.ts, map2d/objectLayer.ts, diorama/dioramaOverlay.ts: ẩn thẻ canvas của quái trong tầm (foeInReach). foeTouch.ts: pos chỉ cần x,y.
- ui/exploreBubble.ts: bong bóng mang thẻ quái (huy hiệu, hệ, ×n, ◆◇), chỉ vẽ lại khi thẻ đổi. _adventure.scss: .adventure-ui__bubble-tag; hiện có mờ dần 60 ms, tắt thì mất ngay.
- scripts/maps/exploreHudShots.ts: ca rương đứng chéo dưới-trái (đi theo xếp hàng về phía tây, không che rương); cặp ảnh _leave-0ms/_leave-100ms; m2d gập thanh dev; ngưỡng over-thing 80. exploreHudMeasure.ts: chữ bong bóng không gồm thẻ, thêm tag.
- tests: sceneMarks.test.ts, exploreBubble.test.ts (+1 ca), exploreHudDom.ts (replaceChildren). adventure/README.md.

## Tự kiểm
typecheck 0 lỗi; eslint sạch; vitest sceneMarks+exploreBubble+exploreHud*+adventureUi 67/67 (map2d/foe/diorama 175/175); guard OK 989 file. gameForest --battle --chest --at 30,11: battle PASS, chest PASS, errors 0 (fps 4,1/4,9 SwiftShader).

## Bảng 6 mục
| # | mục | kết quả |
|---|-----|---------|
| 1 | thấy rương, bong bóng ngay trên rương | ✅ chest_f1_hidden (55,27), đội (54,28); 3 renderer thấy rương, bong bóng ngay trên; đáy tới đỉnh 37,4 px; leaderHit 0 |
| 2 | hết khối kem / khoảng cách | ✅ gộp thẻ vào bong bóng khi quái được focus; thẻ canvas còn lại đổi sang kính tối. Lý do: quái liền sát đội trưởng nên một chồng 2 tầng luôn cao hơn 60 px và đè lên thứ ở phía trên. Đáy tới đầu quái 8,4 px |
| 3 | vật tối ở mép trái | ✅ đó là chest_f1_meadow (24,7), thấy qua kính 0,78; bong bóng hạ thấp ~36 px, rương nằm trọn phía trên |
| 4 | cặp ảnh 0/100 ms | ✅ *_leave-0ms/100ms ×3 renderer: trước thì bong bóng+viên có; ở +100–105 ms thì cả hai mất, opacity 0, hidden; bong bóng trễ hơn viên 0 ms |
| 5 | m2d gập thanh dev | ✅ kiểm góc/lề s-idle PASS; chỉ idle-no-devbar FAIL (nút gập vẫn là 1 thanh dev, URL ?dev) |
| 6 | s-lore classic ×2 | ⏳ không do U4: 7372, 7280 ms (lượt cuối 6860). Tạm tắt marks (đã hoàn lại): 7485, 7922 ms, tức là không nhanh hơn. Diorama 6794, m2d 6019 PASS |

## Số đo
Đáy tới vật: rương 37,4 / quái 8,4 px (3 renderer); lệch tâm 0,2–0,3 px; leaderHit 0 (6/6); bong bóng mất cùng task với viên (0 ms), ở +100 ms opacity 0; marks 2–6,2 lần/s.

## Lưu ý
Cặp ảnh của rương ra khỏi tầm theo phím W (S/A/D bị chặn) về phía con sói; ảnh 100 ms có thẻ kính của sói ở xa. Đã tắt server 5197. Không đụng aquarium, tools/admin, docs/maps/atlas, new-map-layouts.

## reviewer
ĐIỂM: 8,5 / 10 (ngưỡng 8: ĐẠT). Ảnh đơn nên chuyển động ≤ 1,5; cặp _leave-0ms/_leave-100ms dùng cho B4#3. U5 chưa tới đơn vị, không trừ.
Kiểm: B4#1 chest (3 renderer) ✅ rương tím thấy rõ, bong bóng "Space/E Mở rương báu" kính tối ngay trên rương, đáy→rương ≈ 70 px, không đè đội trưởng | B4#1 foe (3 renderer) ✅ bong bóng gộp thẻ quái (huy hiệu, ×1, ◆◇◇◇◇) một viên kính tối, đáy→đầu Rêu Con ≈ 40 px, không che đội trưởng, hết thẻ kem | B4#2 viên giữa dưới còn, foe có "Giao chiến: Rêu Con" ✅ | B4#3 ✅ diorama foe _leave-100ms: bong bóng và viên giữa đều mất (thẻ canvas kính tối của quái còn lại là thẻ thế giới, hợp lệ) | KHÔNG ĐƯỢC không che đội trưởng ✅ 6/6 | A không thụt lùi U1–U3 ✅: 3 góc, giữa trống, kính tối, m2d gập thanh dev nên góc/lề đúng; chỉ idle-no-devbar FAIL vì chạy ?dev, không phải lỗi sản phẩm.
Lỗi còn lại (nhẹ, không chặn):
1. foe (3 renderer): một rương khác (≈x 690, y 290) chạm mép trái bong bóng, hơi rối; nên né hoặc để mờ nền.
2. chest: bong bóng rộng hơn rương, chìa sang trên đầu heo trợ thủ; chấp nhận được nhưng nên canh lệch về phía rương khi kẹp.
3. Bong bóng và viên giữa dưới lặp cùng chữ (theo thiết kế); không sửa.
Đánh giá (6) thẻ lore classic: không phải lỗi U4. Số đo thực tế: diorama 6794 ms và classic 6860 ms (lượt cuối) cũng FAIL, m2d 6019 PASS; bỏ marks vẫn 7,5–7,9 s; v1 cùng mã diorama 5944. Dao động 5,9–7,9 s ở cả 3 renderer, không theo mã U4 => nhiều khả năng đo trên máy ~5–7 fps: mốc `life` lấy từ vòng thăm dò chậm cộng thời gian chụp ảnh nên trôi ~1 s. Kết luận: chấp nhận dao động máy/độ đo, KHÔNG trừ điểm U4. Ghi cho U3 (cần sửa phía công cụ, không phải sản phẩm): đo `life` bằng MutationObserver + performance.now trong trang (thời điểm thêm/xoá `__event`) thay vì thăm dò; nếu vẫn >6,3 s khi đo trong trang thì mới là lỗi hẹn giờ U3 (ví dụ hẹn giờ bắt đầu sau lần vẽ đầu hoặc bị vẽ lại làm trễ).

## checker
- typecheck: XANH (exit 0)
- lint: XANH
- guard: XANH (989 files)
- assets:check: XANH
- test: XANH (234 files, 2887 tests). Đỏ sẵn (simulation.test.ts, breedingSim.test.ts) không đỏ lần này.
- e2e tests/e2e/adventure.spec.ts: XANH (2/2, 1.4 min)
- build + e2e tests/e2e/smoke.spec.ts: XANH (build exit 0; 1/1, 32 s)
- FPS / ảnh: không có (brief không yêu cầu)
- KẾT QUẢ: XANH. Lỗi mới: không.
