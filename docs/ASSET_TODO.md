# ASSET_TODO — ảnh và âm thanh còn thiếu hoặc là bản tạm

Rà lại toàn bộ 2026-12-24: đối chiếu manifest (6.559 dòng, tất cả `production`), content và code. Bản cũ xem bằng `git log -- docs/ASSET_TODO.md`.

- `npm run assets:release` đạt chỉ có nghĩa là không còn dòng `placeholder`. Nó **không** thấy chỗ mượn ảnh khác hay ảnh chưa có dòng manifest; các chỗ đó nằm ở đây.
- Chỉ ghi việc **còn thiếu**. Làm xong thì xóa dòng, ghi vào `PROGRESS.md`. Ảnh chờ duyệt không ghi ở đây.
- Ảnh mới: thiết kế gốc (decision 048, AGENT_RULES §9), phong cách Sobi Farm (decision 022), đi qua manifest. Kế hoạch batch: `asset/batches/README.md`.

## Tóm tắt

| Ưu tiên | Nhóm | Số ảnh | Đang chờ |
|---|---|--:|---|
| 1 | Ảnh tạm ở map Rừng Sâu | vài vật | Thay bằng bộ dùng chung (code), xem riêng phần còn lại |
| 2 | Ảnh đang mượn hoặc dùng tạm trong game | 71 | Viết prompt |
| 3 | Icon bổ sung cho chỗ đang là chữ, bộ skin Tinh Tú | 18 | Viết prompt |
| 4 | Cutscene | 154 tranh | Chủ dự án duyệt kịch bản, chốt phạm vi |
| 5 | Không bắt buộc | — | Chỉ làm khi chủ dự án yêu cầu |

Âm thanh ghi riêng ở cuối.

## 1. Vật bản đồ 2D (decision 102)

Codex vẽ 246 vật cho 39 map; hồ sơ ghi 126 ảnh "chưa đạt" vì lệch ô dự kiến hoặc vượt tông **trên ảnh gốc**. Đã đo lại 24/12/2026 đúng chỗ map đang dùng: **không ảnh nào cần vẽ lại để chơi được**.

- 119/126 ảnh đang dùng. Bộ ghép co giãn đều theo bề ngang từng cảnh nên lệch ô dự kiến không hiện trong game; ảnh vẫn đủ nét ở cỡ xuất.
- Tông được `tone.py` kéo về nền lúc ghép. Chỗ còn vượt là màu cố ý chỉnh theo mẫu đã duyệt (`retouch`) và hai vệt bọt nước xoáy.
- Đã sửa bằng code: cổng sét dài Tổ Mây (bỏ thùng giữa lối), chắn mai và chắn bến lúc mở (trụ không nhảy), miếu lá (dịu mảng sáng).
- 7 ảnh chưa map nào dùng: vảy rồng, chỉ bạc b, màn tối đoạn, đá rễ dài, cầu xoắn, phù điêu cửa, ván nhỏ.
- Tùy chủ dự án, chỉ sửa được bằng vẽ lại: người giữ đài trông còn trẻ, vệt sét giống đường nứt.
- **Rừng Sâu** còn dùng ảnh game cũ cho rương, cổng, lối ra, dịch chuyển, suối, lữ khách, bia và vòng đá (`scripts/art/map2d/scenes/forest_deep.json`). Rương, suối, dịch chuyển, bia đã có bản 2D dùng chung (`*__chung__*`, `stone__rung__suoi_nho`): thay bằng code. Còn phải xem riêng: vòng đá, tường đá nứt, dây leo đã rẽ, lối ra.

## 2. Ảnh đang mượn hoặc dùng tạm (71)

Xếp theo mức người chơi dễ thấy.

| # | Ảnh cần | Số | Hiện dùng | Nơi nối |
|--:|---|--:|---|---|
| 1 | Icon kỹ năng `ui_skill_*` (danh sách dưới) | 30 | icon hệ hoặc icon kỹ năng chung | `skillIcon` trong `viewKit.ts`, tự nhận khi manifest có id |
| 2 | Chân dung NPC: Bà Ngan Lai, Cô Gà Mơ Màng, Hiệp Sĩ Heo Dũng Cảm, Thương nhân | 4 | ảnh vật nuôi vịt, gà kem, heo, lạc đà | `artId` trong `content/shared/npcs.json`, `merchant.json` |
| 3 | Cảnh riêng Garden khu 5–10 `scn_garden_landmark_05..10`: Đồng Cải Hoa Vàng, Ruộng Bậc Thang, Đồi Dâu Đỏ, Bãi Bí Ngô, Vườn Gió Chiều, Thảo Nguyên Mặt Trời | 6 | lặp 4 cảnh cũ | `sceneryForZone` |
| 4 | Vòi tưới cấp 6–7 `bld_sprinkler_l6`, `_l7` | 2 | hình cũ phóng to | `gardenView` |
| 5 | Nền Vết Nứt Umbraflux `bg_adventure_rift` (1600×900) | 1 | `bg_adventure_ruins` | `engagement.json` → `rift.backdrop` |
| 6 | Icon thời tiết: nắng, mưa, sương, tuyết, cầu vồng | 5 | ký tự ☀ ☂ ☁ ❄ 🌈 | `WEATHER_GLYPH` trong `liveVm.ts` |
| 7 | Lễ hội: 4 hình (Thu hoạch, Cá, Hoa, Heo) và icon Vé Lễ Hội | 5 | ảnh vật nuôi, icon xu | `content/shared/festivals.json` |
| 8 | Huy hiệu 6 biến thể quái: Hăng Máu, Bọc Giáp, Nhanh Nhẹn, Ướt Sũng, Nhiễm Umbraflux, Vàng Óng | 6 | icon chỉ số, trạng thái, xu | `engagement.json` |
| 9 | Nút mở thanh chức năng `ui_dock_open_garden`, `_cloud`, `_aquarium`, `_farm` (128 px, tròn) | 4 | icon lai giống, hoa, cá, cho ăn | `DOCK_OPEN_ART` trong `assetIds.ts` |
| 10 | Aquarium: `prop_drone_aquarium`, `prop_drone_water`, `fx_fish_pellet`, `fx_water_ripple` | 4 | drone Garden / Cloud, hình vẽ bằng code | `aquariumView.ts`, tự nhận khi có id |
| 11 | `ui_hud_bell` (chuông), `ui_cursor_harvest` (32×32), `fx_syringe` (mũi tiêm) | 3 | SVG hoặc hình vẽ bằng code | `guideLayer.ts`, `harvestCursor.ts`, `syringe.ts` |
| 12 | Icon Cài đặt / Lưu (bánh răng) | 1 | `ui_hud_menu` | Menu của HUD khám phá |

**30 icon kỹ năng còn thiếu**, id manifest là `ui_` + id kỹ năng:
- Hư Không (dòng `hk`): `skill_hk_pure_impact`, `skill_hk_void_veil`, `skill_hk_phase_shift`, `skill_hk_void_vortex`, `skill_hk_star_fall`, `skill_hk_null_ward`
- Class: `skill_cl_rally`, `skill_cl_channel`, `skill_cl_undying`, `skill_cl_aura`
- Dòng khác: `skill_nh_whirlpool`, `skill_nh_rising_tide`, `skill_tg_spike_barrage`, `skill_tg_iron_oath`, `skill_qs_boulder_roll`, `skill_qs_dust_cloud`, `skill_qt_prism`, `skill_qt_dawn_spear`
- Quái: `skill_e_glare`, `skill_e_halo_burst`, `skill_e_prism_lance`, `skill_e_void_touch`, `skill_e_rift_pulse`, `skill_e_null_gaze`, `skill_e_tide_slap`, `skill_e_whirlpool`, `skill_e_shield_bash`, `skill_e_spike_volley`, `skill_e_boulder_toss`, `skill_e_sand_veil`

**Prompt đã viết cho mọi ảnh ở mục 2 và 3** (2026-12-25): batch `missing-01`, 18 ảnh Gemini = 88 hình, trang có nút chép `asset/batches/missing-01.html`, sửa ở `scripts/art/prompts/missing_art.py`. Riêng `fx_water_ripple` không cần vẽ: vòng sóng do `aquariumFxTextures.ts` vẽ luôn.

8 icon đầu của hai nhóm trên cùng (sheet K5, CP2) đã có prompt nhưng lượt vẽ cũ hỏng: vẽ lại, không vẽ dải cỏ, không lặp hàng.

## 3. Icon bổ sung (18)

| Ảnh cần | Số | Hiện dùng |
|---|--:|---|
| Icon tính trạng | 11 | chip chữ |
| Icon công nghệ: xưởng, lò, bếp, lều | 4 | thẻ chữ |
| Garden skin Tinh Tú: máy xay, thùng ủ, vòi tưới `*_starry` (`garden-08` sheet S4: máy xay vẽ nhầm thành tháp, hai món kia dùng được) | 3 | công trình thường |

## 4. Cutscene (decision 100)

- Kịch bản: **50 cảnh, 154 tranh** ([từng tranh](../art_inbox/.codex/story/kich-ban/so-tay-v1/02-Kich-ban-50-canh.md)), mỗi tranh 3–5 lớp WebP 90 ở 1920×1080. Hiện có hai phim thử (A01, C01), chưa vào game; game chưa có trình phát.
- **Cần chủ dự án chốt:** 8 cảnh giải thoát E01–E08 trùng chỗ với cảnh ngắn sau trận trùm ở decision 104. Chọn một trong hai trước khi vẽ nhóm E.

**Thanh tẩy (decision 104):** không vẽ thêm. Còn việc đưa ảnh `calm_idle` của 8 trùm khu vào manifest khi làm cảnh sau trận trùm.

## 5. Không bắt buộc

Game đã có hình hoặc hiệu ứng thay thế chấp nhận được.

- **Adventure, trận:** khung 4 của `fx_shield_dome` (đang dựng bằng code); `fxp_*` sheet B7–B12 nguồn ~300 px nên hơi mềm; icon kỹ năng K2, E1 hơi hẹp; Phượng Hoàng dáng hurt / ko nhỏ hơn idle; Heo Ngân Hà nguồn 1024 px; khung Tuyệt kỹ, băng phản ứng (đang là CSS).
- **Adventure, map:** ảnh riêng cho quái biến dị, kỳ dị, trùm phụ (đang phủ gân tím, cụm gai); hào quang cho quái Vàng Óng; ảnh riêng cho từng NPC trên map (đang dùng chung `adv_npc_traveler`); cổng dịch chuyển riêng `adv_warp_gate` (đang dùng `adv_portal`); nền xa `bg_adventure_<vùng>_beyond`.
- **Kiểu map cũ:** diorama vùng Rừng (bánh xe nước, ống gỗ, cổng gai, nền rêu, tia nắng, thác, cá, cầu vồng, rune…) và bộ ghép 2D cổ điển (vật mốc 8 map, mép chuyển tiếp, đạo cụ kit chưa dùng). Chỉ làm nếu chủ dự án giữ các kiểu này sau khi mở map 2D nhiều lớp.
- **Heo Sấm** `pig_storm`: đang dùng ảnh dựng bằng code, có đủ ngủ / thức. Vẽ lại theo thiết kế gốc nếu muốn nét đồng bộ hơn.
- **Farm, Garden, Cloud, Sảnh:** ổ khóa riêng từng cổng Sảnh; sạp Thương nhân, cờ và đồ trang trí lễ hội; trứng nở; hiệu ứng lên bậc ô đất, rèn skin; thanh canh nhịp tưới; cần câu, phao, nước bắn khi câu; vạc Tinh Tú vẽ rỗng.
- **Popup (`UI_POPUP_STANDARD.md`):** bảng gỗ tiêu đề, góc trang trí, icon chất lượng / cân nặng ở bảng bán, hình túi rỗng.
- **32 hậu duệ** (sheet D1–D4): gameplay để sau (decision 037).

## Âm thanh

- Nhạc nền: manifest chỉ có `music_farm`. Thiếu nhạc riêng cho Sảnh, Garden, Aquarium, Cloud, Adventure và trận.
- Tiếng riêng: gieo hạt, máy xay, câu cá, chích thuốc, mưa / gió, báo lễ hội và Thương nhân tới (đang dùng chung bộ có sẵn).
- Âm lượng bộ `adv_*` chưa chuẩn hóa: chỉnh `volume` trong manifest nếu to nhỏ lệch.

## Đã bỏ khỏi danh sách

| Mục cũ | Lý do |
|---|---|
| Hoa, cây trồng, cá, công trình, vật phẩm, nền các Area, kẻ địch GĐ5–GĐ11 | Đã có ảnh `production` |
| 26 cảnh theo bậc `scn_*`, skin ô đất, sâu mây, `ui_icon_lock`, `bg_cloud`, ảnh Bác Cú Giả Kim | Đã có ảnh `production` |
| Icon app | Đã thay bằng tranh heo thám hiểm (`build/icon.png`) |
| 25 dải VFX theo kịch bản, VFX 9 hệ `fx_adv_*` | 134 skill đã có hiệu ứng 3D được duyệt (decision 059, 060) |
| 12 quái N01–N12 | Không còn trong danh sách 81 sinh vật |
| Bộ phận rig, key pose trận, dáng map quái | 81 sinh vật đã đủ khung trận và dáng map |
| "Cổng Nước là ảnh hàng rào lửa" | Đúng thiết kế: tên cổng là hệ dùng để mở (lửa cần Nước, bụi gai cần Lửa) |
| 81 dáng thanh tẩy | Chốt không vẽ (decision 104) |
