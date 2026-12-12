# Quái: bộ trận và dáng map

Danh sách đầy đủ 81 con: `quai.csv` (sinh từ `sobi-monsters/danh-sach.csv`, dữ liệu map của game và ảnh đã có).
Còn thiếu: **47 bộ trận trọn vẹn**, **34 bộ cần bổ sung khung** theo chuẩn 11 hành động, **72 dáng map**.

## 1. Bộ trận (giai đoạn 4)

Làm đúng `sobi-monsters/PROMPT.md` và file gói ghi ở bảng, theo thứ tự trong file gói; **số hành động và khung theo `CHUAN-CHUYEN-DONG.md`** (thay bảng 8 tư thế của file đó). Bỏ các cổng dừng chờ duyệt, giữ nguyên cách tự chấm và chỗ lưu (`sobi-monsters/ket-qua/<số gói>/<key>/`, báo cáo `sobi-monsters/bao-cao/`, cập nhật cả `sobi-monsters/TIEN-DO.md`). Ảnh chuẩn: `tham-chieu/quai-chuan/` cùng các MASTER đã đạt của khu Núi, Biển, Tàn Tích.

### 1a. Chưa có bộ trận

Con nào đã có MASTER (Nanh Gai) thì giữ MASTER, chỉ vẽ phần còn thiếu. Thứ tự: bốn con khu cũ trước, rồi gói 05 → 08, gói 09 (chimera), gói 10 (hồi cuối).

| Con | Key | Hạng | Khu | Gói | Hiện có |
|---|---|---|---|---|---|
| Nấm Rình Mồi | `mushroom_lurker` | thường | Rừng | `goi-01-rung.md` | chưa |
| Kền Kền Tro | `cinder_vulture` | thường | Núi | `goi-02-nui.md` | chưa |
| Cá Chuông Chìm | `bell_angler` | thường | Biển | `goi-03-bien.md` | chưa |
| Lư Xích | `chain_censer` | thường | Tàn Tích | `goi-04-tan_tich.md` | chưa |
| Chuột Chũi Sỏi | `pebble_mole` | thường | Đảo Mai Rùa | `goi-05-dao_mai_rua.md` | chưa |
| Thằn Lằn Phiến | `shale_lizard` | thường | Đảo Mai Rùa | `goi-05-dao_mai_rua.md` | chưa |
| Ốc Hóa Thạch | `fossil_snail` | thường | Đảo Mai Rùa | `goi-05-dao_mai_rua.md` | chưa |
| Rễ Bò | `root_crawler` | thường | Đảo Mai Rùa | `goi-05-dao_mai_rua.md` | chưa |
| Hồn Đá Chồng | `cairn_spirit` | thường | Đảo Mai Rùa | `goi-05-dao_mai_rua.md` | chưa |
| Tê Giác Vách Đá | `cliff_rhino` | mạnh | Đảo Mai Rùa | `goi-05-dao_mai_rua.md` | chưa |
| Cự Thạch Mọc Rễ | `rooted_colossus` | trùm khu | Đảo Mai Rùa | `goi-05-dao_mai_rua.md` | chưa |
| Sóc Tĩnh Điện | `spark_squirrel` | thường | Đỉnh Giông Trôi | `goi-06-dinh_giong.md` | chưa |
| Mây Phồng | `cloud_puffer` | thường | Đỉnh Giông Trôi | `goi-06-dinh_giong.md` | chưa |
| Đuối Diều | `kite_ray` | thường | Đỉnh Giông Trôi | `goi-06-dinh_giong.md` | chưa |
| Hạc Cột Thu Lôi | `rod_crane` | thường | Đỉnh Giông Trôi | `goi-06-dinh_giong.md` | chưa |
| Bọ Ngựa Đá Bay | `floating_mantis` | thường | Đỉnh Giông Trôi | `goi-06-dinh_giong.md` | chưa |
| Bò Rừng Giông | `storm_yak` | mạnh | Đỉnh Giông Trôi | `goi-06-dinh_giong.md` | chưa |
| Chim Bão Mù | `blind_stormbird` | trùm khu | Đỉnh Giông Trôi | `goi-06-dinh_giong.md` | chưa |
| Dơi Thức Đêm | `insomnia_bat` | thường | Thung Lũng Không Ngủ | `goi-07-thung_khong_ngu.md` | chưa |
| Ốc Đèn Mơ | `lantern_snail` | thường | Thung Lũng Không Ngủ | `goi-07-thung_khong_ngu.md` | chưa |
| Nhện Dệt Mộng | `web_weaver` | thường | Thung Lũng Không Ngủ | `goi-07-thung_khong_ngu.md` | chưa |
| Cóc Ngáp | `yawn_toad` | thường | Thung Lũng Không Ngủ | `goi-07-thung_khong_ngu.md` | chưa |
| Nhím Mất Giấc | `thistle_hedgehog` | thường | Thung Lũng Không Ngủ | `goi-07-thung_khong_ngu.md` | chưa |
| Hươu Ác Mộng | `nightmare_stag` | mạnh | Thung Lũng Không Ngủ | `goi-07-thung_khong_ngu.md` | chưa |
| Bướm Đêm Mất Ngủ | `sleepless_moth` | trùm khu | Thung Lũng Không Ngủ | `goi-07-thung_khong_ngu.md` | chưa |
| Chuột Bấc | `wick_mouse` | thường | Thành Đèn Tắt | `goi-08-thanh_den_tat.md` | chưa |
| Ngài Kính | `glass_moth` | thường | Thành Đèn Tắt | `goi-08-thanh_den_tat.md` | chưa |
| Cò Cột Đèn | `lamp_post_stork` | thường | Thành Đèn Tắt | `goi-08-thanh_den_tat.md` | chưa |
| Mèo Muội | `soot_cat` | thường | Thành Đèn Tắt | `goi-08-thanh_den_tat.md` | chưa |
| Rùa Chuông | `bell_tortoise` | thường | Thành Đèn Tắt | `goi-08-thanh_den_tat.md` | chưa |
| Kỵ Sĩ Đèn Tắt | `dark_lamp_knight` | mạnh | Thành Đèn Tắt | `goi-08-thanh_den_tat.md` | chưa |
| Kẻ Nuốt Đèn | `lamp_eater` | trùm khu | Thành Đèn Tắt | `goi-08-thanh_den_tat.md` | chưa |
| Cánh Lò | `chimera_forgewing` | chimera | Núi | `goi-09-chimera.md` | chưa |
| Hàm Tàu Đắm | `chimera_wreckmaw` | chimera | Biển | `goi-09-chimera.md` | chưa |
| Tượng Ba Mặt | `chimera_idol_warden` | chimera | Tàn Tích | `goi-09-chimera.md` | chưa |
| Lưng Địa Chấn | `chimera_quakeback` | chimera | Đảo Mai Rùa | `goi-09-chimera.md` | chưa |
| Quái Thú Giông | `chimera_tempest` | chimera | Đỉnh Giông Trôi | `goi-09-chimera.md` | chưa |
| Cơn Mộng Dữ | `chimera_nightterror` | chimera | Thung Lũng Không Ngủ | `goi-09-chimera.md` | chưa |
| Bóng Tắt Đèn | `chimera_blackout` | chimera | Thành Đèn Tắt | `goi-09-chimera.md` | chưa |
| Bầy Hợp Thể | `chimera_hollow_pack` | chimera | Hồi cuối | `goi-09-chimera.md` | chưa |
| Vết Nứt Đầu Tiên | `chimera_first_wound` | chimera | Hồi cuối | `goi-09-chimera.md` | chưa |
| Ký Sinh Hư Không | `void_mite` | thường | Hồi cuối | `goi-10-hoi_cuoi.md` | chưa |
| Kẻ Rình Hư Không | `void_stalker` | mạnh | Hồi cuối | `goi-10-hoi_cuoi.md` | chưa |
| Giáp Rỗng | `guard_hollow_armor` | cận vệ | Hồi cuối | `goi-10-hoi_cuoi.md` | chưa |
| Đàn Một Giọng | `guard_one_voice` | cận vệ | Hồi cuối | `goi-10-hoi_cuoi.md` | chưa |
| Gương Méo | `guard_crooked_mirror` | cận vệ | Hồi cuối | `goi-10-hoi_cuoi.md` | chưa |
| Vỏ Chứa Của Umbra | `umbra_vessel` | trùm cuối | Hồi cuối | `goi-10-hoi_cuoi.md` | chưa |

### 1b. Đã có 8 tư thế, cần bổ sung khung

Giữ nguyên thanh tẩy, MASTER và 8 tư thế đã đạt (không vẽ lại). Vẽ các sheet hành động theo `CHUAN-CHUYEN-DONG.md` §1–§2 từ MASTER đã có. Ô nào trùng đúng một tư thế cũ (cùng góc, biểu cảm, điểm tựa, nhịp) thì dùng lại và ghi rõ trong `ho-so-khung.json` (`"dung_lai": "<file cũ>"`). Làm sau 1a của cùng khu, theo thứ tự khu Rừng → Núi → Biển → Tàn Tích.

| Con | Key | Hạng | Khu | Gói |
|---|---|---|---|---|
| Rêu Con | `mossling` | thường | Rừng | `goi-01-rung.md` |
| Mầm Gai | `thorn_sprout` | thường | Rừng | `goi-01-rung.md` |
| Chim Sẻ Sấm | `gale_sparrow` | thường | Rừng | `goi-01-rung.md` |
| Cáo Lửa | `ember_fox` | thường | Rừng | `goi-01-rung.md` |
| Ếch Sương | `dew_frog` | thường | Rừng | `goi-01-rung.md` |
| Sói Đêm | `forest_wolf` | thường | Rừng | `goi-01-rung.md` |
| Heo Rừng Gai | `bramble_boar` | mạnh | Rừng | `goi-01-rung.md` |
| Sói Đầu Đàn | `wolf_alpha` | mạnh | Rừng | `goi-01-rung.md` |
| Cổ Thụ Giận Dữ | `old_treant` | trùm khu | Rừng | `goi-01-rung.md` |
| Nanh Gai | `chimera_thornfang` | chimera | Rừng | `goi-09-chimera.md` |
| Rương Giả (Rừng) | `mimic_forest` | rương giả | Rừng | `goi-11-ruong_gia.md` |
| Bọ Giáp Thép | `rock_beetle` | thường | Núi | `goi-02-nui.md` |
| Ưng Vách Đá | `cliff_hawk` | thường | Núi | `goi-02-nui.md` |
| Kỳ Nhông Dung Nham | `lava_newt` | thường | Núi | `goi-02-nui.md` |
| Dê Tuyết | `snow_goat` | thường | Núi | `goi-02-nui.md` |
| Người Đá Quặng | `ore_golem` | mạnh | Núi | `goi-02-nui.md` |
| Cừu Sừng Sấm | `thunder_ram` | mạnh | Núi | `goi-02-nui.md` |
| Rồng Dung Nham | `magma_drake` | trùm khu | Núi | `goi-02-nui.md` |
| Rương Giả (Núi) | `mimic_mountain` | rương giả | Núi | `goi-11-ruong_gia.md` |
| Cua Rạn | `reef_crab` | thường | Biển | `goi-03-bien.md` |
| Mòng Biển Muối | `salt_gull` | thường | Biển | `goi-03-bien.md` |
| Lươn San Hô | `coral_eel` | thường | Biển | `goi-03-bien.md` |
| Sứa Trôi | `drift_jelly` | thường | Biển | `goi-03-bien.md` |
| Hồn Nước Mặn | `brine_wraith` | thường | Biển | `goi-03-bien.md` |
| Hiệp Sĩ Vỏ Ốc | `shell_knight` | mạnh | Biển | `goi-03-bien.md` |
| Bạch Tuộc Vực Thẳm | `abyss_kraken` | trùm khu | Biển | `goi-03-bien.md` |
| Rương Giả (Biển) | `mimic_coast` | rương giả | Biển | `goi-11-ruong_gia.md` |
| Lính Gác Đá | `stone_sentinel` | thường | Tàn Tích | `goi-04-tan_tich.md` |
| Hồn Rune | `rune_wisp` | thường | Tàn Tích | `goi-04-tan_tich.md` |
| Hồn Ma Thủy Triều | `tide_wraith` | thường | Tàn Tích | `goi-04-tan_tich.md` |
| Tượng Lửa | `ember_idol` | thường | Tàn Tích | `goi-04-tan_tich.md` |
| Thầy Tế Bóng Tối | `shadow_priest` | mạnh | Tàn Tích | `goi-04-tan_tich.md` |
| Hộ Pháp Cổ Đại | `ancient_guardian` | trùm khu | Tàn Tích | `goi-04-tan_tich.md` |
| Rương Giả (Tàn Tích) | `mimic_ruins` | rương giả | Tàn Tích | `goi-11-ruong_gia.md` |

## 2. Dáng map (giai đoạn 3 cho khu cũ, giai đoạn 5–6 cho phần còn lại)

Làm theo `CHUAN-CHUNG.md` §8. Ảnh nhận dạng là MASTER tha hóa đã đạt của đúng con (`sobi-monsters/ket-qua/*/<key>/`). Chỉ vẽ dáng map cho con đã có MASTER đạt; con chưa có thì làm sau khi bộ trận của nó xong. Lưu `ket-qua/quai/<key>_map.png`, hồ sơ `ket-qua/quai/ho-so-quai.json`. Chín con đã xong nằm trong `tham-chieu/quai-map-mau/`: dùng làm mẫu, không vẽ lại.

Mỗi con giữ đúng điểm nhận dạng của MASTER (bảng dưới chỉ nhắc chỗ sống và cỡ). Rương giả: vẽ **dạng lộ mặt** (nắp hé, răng, chân); dạng nguỵ trang dùng `wood__ruong_gia_nguy_trang` của `B-canh-quan/CHUNG.md`. Trùm hai pha: chỉ vẽ pha 1. Trùm cuối: vẽ dạng vỏ chứa, không vẽ dạng lộ.

| Con | Key | Hạng | Sống ở | Cỡ cạnh dài (px) | Tranh nền tham chiếu | Bộ trận |
|---|---|---|---|---|---|---|
| Nanh Gai | `chimera_thornfang` | chimera | Rừng: (chưa có trong game) | 1024 | `ket-qua/map/map_forest_edge/chon/` (tranh nền đã vẽ ở giai đoạn 1) | xong |
| Rương Giả (Rừng) | `mimic_forest` | rương giả | Rừng: Thung Nấm, Đầm Sương | 640 | `ket-qua/map/map_forest_hollow/chon/` (tranh nền đã vẽ ở giai đoạn 1) | xong |
| Bọ Giáp Thép | `rock_beetle` | thường | Núi: Chân Núi, Mỏ Quặng Bỏ Hoang, Đỉnh Dung Nham, Đèo Gió, Đường Hầm Cổ | 640 | `ket-qua/map/map_mountain_foot/chon/` (tranh nền đã vẽ ở giai đoạn 1) | xong |
| Ưng Vách Đá | `cliff_hawk` | thường | Núi: Chân Núi, Mỏ Quặng Bỏ Hoang, Đỉnh Dung Nham, Đèo Gió, Đường Hầm Cổ | 640 | `ket-qua/map/map_mountain_foot/chon/` (tranh nền đã vẽ ở giai đoạn 1) | xong |
| Kỳ Nhông Dung Nham | `lava_newt` | thường | Núi: Chân Núi, Mỏ Quặng Bỏ Hoang, Đỉnh Dung Nham, Đèo Gió, Đường Hầm Cổ | 640 | `ket-qua/map/map_mountain_foot/chon/` (tranh nền đã vẽ ở giai đoạn 1) | xong |
| Dê Tuyết | `snow_goat` | thường | Núi: Chân Núi, Mỏ Quặng Bỏ Hoang, Đỉnh Dung Nham, Đèo Gió, Đường Hầm Cổ | 640 | `ket-qua/map/map_mountain_foot/chon/` (tranh nền đã vẽ ở giai đoạn 1) | xong |
| Người Đá Quặng | `ore_golem` | mạnh | Núi: Chân Núi, Mỏ Quặng Bỏ Hoang, Đỉnh Dung Nham, Đèo Gió, Đường Hầm Cổ | 640 | `ket-qua/map/map_mountain_foot/chon/` (tranh nền đã vẽ ở giai đoạn 1) | xong |
| Cừu Sừng Sấm | `thunder_ram` | mạnh | Núi: Mỏ Quặng Bỏ Hoang, Đỉnh Dung Nham, Đèo Gió, Đường Hầm Cổ | 640 | `ket-qua/map/map_mountain_mine/chon/` (tranh nền đã vẽ ở giai đoạn 1) | xong |
| Rồng Dung Nham | `magma_drake` | trùm khu | Núi: Đỉnh Dung Nham | 1024 | `ket-qua/map/map_mountain_peak/chon/` (tranh nền đã vẽ ở giai đoạn 1) | xong |
| Rương Giả (Núi) | `mimic_mountain` | rương giả | Núi: Đèo Gió, Đường Hầm Cổ | 640 | `ket-qua/map/map_mountain_pass/chon/` (tranh nền đã vẽ ở giai đoạn 1) | xong |
| Cua Rạn | `reef_crab` | thường | Biển: Bãi Vỏ Sò, Rạn San Hô, Vịnh Đắm Tàu | 640 | `ket-qua/map/map_coast_beach/chon/` (tranh nền đã vẽ ở giai đoạn 1) | xong |
| Mòng Biển Muối | `salt_gull` | thường | Biển: Bãi Vỏ Sò, Rạn San Hô, Vịnh Đắm Tàu | 640 | `ket-qua/map/map_coast_beach/chon/` (tranh nền đã vẽ ở giai đoạn 1) | xong |
| Lươn San Hô | `coral_eel` | thường | Biển: Bãi Vỏ Sò, Rạn San Hô, Vịnh Đắm Tàu | 640 | `ket-qua/map/map_coast_beach/chon/` (tranh nền đã vẽ ở giai đoạn 1) | xong |
| Sứa Trôi | `drift_jelly` | thường | Biển: Bãi Vỏ Sò, Rạn San Hô, Vịnh Đắm Tàu | 640 | `ket-qua/map/map_coast_beach/chon/` (tranh nền đã vẽ ở giai đoạn 1) | xong |
| Hồn Nước Mặn | `brine_wraith` | thường | Biển: Bãi Vỏ Sò, Rạn San Hô, Vịnh Đắm Tàu | 640 | `ket-qua/map/map_coast_beach/chon/` (tranh nền đã vẽ ở giai đoạn 1) | xong |
| Hiệp Sĩ Vỏ Ốc | `shell_knight` | mạnh | Biển: Bãi Vỏ Sò, Rạn San Hô | 640 | `ket-qua/map/map_coast_beach/chon/` (tranh nền đã vẽ ở giai đoạn 1) | xong |
| Bạch Tuộc Vực Thẳm | `abyss_kraken` | trùm khu | Biển: Vịnh Đắm Tàu | 1024 | `ket-qua/map/map_coast_cove/chon/` (tranh nền đã vẽ ở giai đoạn 1) | xong |
| Rương Giả (Biển) | `mimic_coast` | rương giả | Biển: Rạn San Hô | 640 | `ket-qua/map/map_coast_reef/chon/` (tranh nền đã vẽ ở giai đoạn 1) | xong |
| Lính Gác Đá | `stone_sentinel` | thường | Tàn Tích: Cổng Tàn Tích, Hành Lang Rune, Điện Phong Ấn, Hầm Mộ Rune | 640 | `ket-qua/map/map_ruins_gate/chon/` (tranh nền đã vẽ ở giai đoạn 1) | xong |
| Hồn Rune | `rune_wisp` | thường | Tàn Tích: Cổng Tàn Tích, Hành Lang Rune, Điện Phong Ấn, Đường Hầm Cổ, Hầm Mộ Rune | 640 | `ket-qua/map/map_ruins_gate/chon/` (tranh nền đã vẽ ở giai đoạn 1) | xong |
| Hồn Ma Thủy Triều | `tide_wraith` | thường | Tàn Tích: Cổng Tàn Tích, Hành Lang Rune, Điện Phong Ấn, Đầm Sương, Hầm Mộ Rune | 640 | `ket-qua/map/map_ruins_gate/chon/` (tranh nền đã vẽ ở giai đoạn 1) | xong |
| Tượng Lửa | `ember_idol` | thường | Tàn Tích: Cổng Tàn Tích, Hành Lang Rune, Điện Phong Ấn, Hầm Mộ Rune | 640 | `ket-qua/map/map_ruins_gate/chon/` (tranh nền đã vẽ ở giai đoạn 1) | xong |
| Thầy Tế Bóng Tối | `shadow_priest` | mạnh | Tàn Tích: Hành Lang Rune, Điện Phong Ấn, Hầm Mộ Rune | 640 | `ket-qua/map/map_ruins_hall/chon/` (tranh nền đã vẽ ở giai đoạn 1) | xong |
| Hộ Pháp Cổ Đại | `ancient_guardian` | trùm khu | Tàn Tích: Điện Phong Ấn | 1024 | `ket-qua/map/map_ruins_sanctum/chon/` (tranh nền đã vẽ ở giai đoạn 1) | xong |
| Rương Giả (Tàn Tích) | `mimic_ruins` | rương giả | Tàn Tích: Hầm Mộ Rune | 640 | `ket-qua/map/map_ruins_crypt/chon/` (tranh nền đã vẽ ở giai đoạn 1) | xong |
| Nấm Rình Mồi | `mushroom_lurker` | thường | Rừng: (chưa có trong game) | 640 | `ket-qua/map/map_forest_edge/chon/` (tranh nền đã vẽ ở giai đoạn 1) | chưa |
| Kền Kền Tro | `cinder_vulture` | thường | Núi: (chưa có trong game) | 640 | `ket-qua/map/map_mountain_foot/chon/` (tranh nền đã vẽ ở giai đoạn 1) | chưa |
| Cánh Lò | `chimera_forgewing` | chimera | Núi: (chưa có trong game) | 1024 | `ket-qua/map/map_mountain_foot/chon/` (tranh nền đã vẽ ở giai đoạn 1) | chưa |
| Cá Chuông Chìm | `bell_angler` | thường | Biển: (chưa có trong game) | 640 | `ket-qua/map/map_coast_beach/chon/` (tranh nền đã vẽ ở giai đoạn 1) | chưa |
| Hàm Tàu Đắm | `chimera_wreckmaw` | chimera | Biển: (chưa có trong game) | 1024 | `ket-qua/map/map_coast_beach/chon/` (tranh nền đã vẽ ở giai đoạn 1) | chưa |
| Lư Xích | `chain_censer` | thường | Tàn Tích: (chưa có trong game) | 640 | `ket-qua/map/map_ruins_gate/chon/` (tranh nền đã vẽ ở giai đoạn 1) | chưa |
| Tượng Ba Mặt | `chimera_idol_warden` | chimera | Tàn Tích: (chưa có trong game) | 1024 | `ket-qua/map/map_ruins_gate/chon/` (tranh nền đã vẽ ở giai đoạn 1) | chưa |
| Chuột Chũi Sỏi | `pebble_mole` | thường | Đảo Mai Rùa: (chưa có trong game) | 640 | `ket-qua/khu-moi/dao_mai_rua/khoa-phong-cach.png` (vẽ ở giai đoạn 5) | chưa |
| Thằn Lằn Phiến | `shale_lizard` | thường | Đảo Mai Rùa: (chưa có trong game) | 640 | `ket-qua/khu-moi/dao_mai_rua/khoa-phong-cach.png` (vẽ ở giai đoạn 5) | chưa |
| Ốc Hóa Thạch | `fossil_snail` | thường | Đảo Mai Rùa: (chưa có trong game) | 640 | `ket-qua/khu-moi/dao_mai_rua/khoa-phong-cach.png` (vẽ ở giai đoạn 5) | chưa |
| Rễ Bò | `root_crawler` | thường | Đảo Mai Rùa: (chưa có trong game) | 640 | `ket-qua/khu-moi/dao_mai_rua/khoa-phong-cach.png` (vẽ ở giai đoạn 5) | chưa |
| Hồn Đá Chồng | `cairn_spirit` | thường | Đảo Mai Rùa: (chưa có trong game) | 640 | `ket-qua/khu-moi/dao_mai_rua/khoa-phong-cach.png` (vẽ ở giai đoạn 5) | chưa |
| Tê Giác Vách Đá | `cliff_rhino` | mạnh | Đảo Mai Rùa: (chưa có trong game) | 640 | `ket-qua/khu-moi/dao_mai_rua/khoa-phong-cach.png` (vẽ ở giai đoạn 5) | chưa |
| Cự Thạch Mọc Rễ | `rooted_colossus` | trùm khu | Đảo Mai Rùa: (chưa có trong game) | 1024 | `ket-qua/khu-moi/dao_mai_rua/khoa-phong-cach.png` (vẽ ở giai đoạn 5) | chưa |
| Lưng Địa Chấn | `chimera_quakeback` | chimera | Đảo Mai Rùa: (chưa có trong game) | 1024 | `ket-qua/khu-moi/dao_mai_rua/khoa-phong-cach.png` (vẽ ở giai đoạn 5) | chưa |
| Sóc Tĩnh Điện | `spark_squirrel` | thường | Đỉnh Giông Trôi: (chưa có trong game) | 640 | `ket-qua/khu-moi/dinh_giong/khoa-phong-cach.png` (vẽ ở giai đoạn 5) | chưa |
| Mây Phồng | `cloud_puffer` | thường | Đỉnh Giông Trôi: (chưa có trong game) | 640 | `ket-qua/khu-moi/dinh_giong/khoa-phong-cach.png` (vẽ ở giai đoạn 5) | chưa |
| Đuối Diều | `kite_ray` | thường | Đỉnh Giông Trôi: (chưa có trong game) | 640 | `ket-qua/khu-moi/dinh_giong/khoa-phong-cach.png` (vẽ ở giai đoạn 5) | chưa |
| Hạc Cột Thu Lôi | `rod_crane` | thường | Đỉnh Giông Trôi: (chưa có trong game) | 640 | `ket-qua/khu-moi/dinh_giong/khoa-phong-cach.png` (vẽ ở giai đoạn 5) | chưa |
| Bọ Ngựa Đá Bay | `floating_mantis` | thường | Đỉnh Giông Trôi: (chưa có trong game) | 640 | `ket-qua/khu-moi/dinh_giong/khoa-phong-cach.png` (vẽ ở giai đoạn 5) | chưa |
| Bò Rừng Giông | `storm_yak` | mạnh | Đỉnh Giông Trôi: (chưa có trong game) | 640 | `ket-qua/khu-moi/dinh_giong/khoa-phong-cach.png` (vẽ ở giai đoạn 5) | chưa |
| Chim Bão Mù | `blind_stormbird` | trùm khu | Đỉnh Giông Trôi: (chưa có trong game) | 1024 | `ket-qua/khu-moi/dinh_giong/khoa-phong-cach.png` (vẽ ở giai đoạn 5) | chưa |
| Quái Thú Giông | `chimera_tempest` | chimera | Đỉnh Giông Trôi: (chưa có trong game) | 1024 | `ket-qua/khu-moi/dinh_giong/khoa-phong-cach.png` (vẽ ở giai đoạn 5) | chưa |
| Dơi Thức Đêm | `insomnia_bat` | thường | Thung Lũng Không Ngủ: (chưa có trong game) | 640 | `ket-qua/khu-moi/thung_khong_ngu/khoa-phong-cach.png` (vẽ ở giai đoạn 5) | chưa |
| Ốc Đèn Mơ | `lantern_snail` | thường | Thung Lũng Không Ngủ: (chưa có trong game) | 640 | `ket-qua/khu-moi/thung_khong_ngu/khoa-phong-cach.png` (vẽ ở giai đoạn 5) | chưa |
| Nhện Dệt Mộng | `web_weaver` | thường | Thung Lũng Không Ngủ: (chưa có trong game) | 640 | `ket-qua/khu-moi/thung_khong_ngu/khoa-phong-cach.png` (vẽ ở giai đoạn 5) | chưa |
| Cóc Ngáp | `yawn_toad` | thường | Thung Lũng Không Ngủ: (chưa có trong game) | 640 | `ket-qua/khu-moi/thung_khong_ngu/khoa-phong-cach.png` (vẽ ở giai đoạn 5) | chưa |
| Nhím Mất Giấc | `thistle_hedgehog` | thường | Thung Lũng Không Ngủ: (chưa có trong game) | 640 | `ket-qua/khu-moi/thung_khong_ngu/khoa-phong-cach.png` (vẽ ở giai đoạn 5) | chưa |
| Hươu Ác Mộng | `nightmare_stag` | mạnh | Thung Lũng Không Ngủ: (chưa có trong game) | 640 | `ket-qua/khu-moi/thung_khong_ngu/khoa-phong-cach.png` (vẽ ở giai đoạn 5) | chưa |
| Bướm Đêm Mất Ngủ | `sleepless_moth` | trùm khu | Thung Lũng Không Ngủ: (chưa có trong game) | 1024 | `ket-qua/khu-moi/thung_khong_ngu/khoa-phong-cach.png` (vẽ ở giai đoạn 5) | chưa |
| Cơn Mộng Dữ | `chimera_nightterror` | chimera | Thung Lũng Không Ngủ: (chưa có trong game) | 1024 | `ket-qua/khu-moi/thung_khong_ngu/khoa-phong-cach.png` (vẽ ở giai đoạn 5) | chưa |
| Chuột Bấc | `wick_mouse` | thường | Thành Đèn Tắt: (chưa có trong game) | 640 | `ket-qua/khu-moi/thanh_den_tat/khoa-phong-cach.png` (vẽ ở giai đoạn 5) | chưa |
| Ngài Kính | `glass_moth` | thường | Thành Đèn Tắt: (chưa có trong game) | 640 | `ket-qua/khu-moi/thanh_den_tat/khoa-phong-cach.png` (vẽ ở giai đoạn 5) | chưa |
| Cò Cột Đèn | `lamp_post_stork` | thường | Thành Đèn Tắt: (chưa có trong game) | 640 | `ket-qua/khu-moi/thanh_den_tat/khoa-phong-cach.png` (vẽ ở giai đoạn 5) | chưa |
| Mèo Muội | `soot_cat` | thường | Thành Đèn Tắt: (chưa có trong game) | 640 | `ket-qua/khu-moi/thanh_den_tat/khoa-phong-cach.png` (vẽ ở giai đoạn 5) | chưa |
| Rùa Chuông | `bell_tortoise` | thường | Thành Đèn Tắt: (chưa có trong game) | 640 | `ket-qua/khu-moi/thanh_den_tat/khoa-phong-cach.png` (vẽ ở giai đoạn 5) | chưa |
| Kỵ Sĩ Đèn Tắt | `dark_lamp_knight` | mạnh | Thành Đèn Tắt: (chưa có trong game) | 640 | `ket-qua/khu-moi/thanh_den_tat/khoa-phong-cach.png` (vẽ ở giai đoạn 5) | chưa |
| Kẻ Nuốt Đèn | `lamp_eater` | trùm khu | Thành Đèn Tắt: (chưa có trong game) | 1024 | `ket-qua/khu-moi/thanh_den_tat/khoa-phong-cach.png` (vẽ ở giai đoạn 5) | chưa |
| Bóng Tắt Đèn | `chimera_blackout` | chimera | Thành Đèn Tắt: (chưa có trong game) | 1024 | `ket-qua/khu-moi/thanh_den_tat/khoa-phong-cach.png` (vẽ ở giai đoạn 5) | chưa |
| Bầy Hợp Thể | `chimera_hollow_pack` | chimera | Hồi cuối: (chưa có trong game) | 1024 | `ket-qua/khu-moi/the_hollow/khoa-phong-cach.png` (vẽ ở giai đoạn 5) | chưa |
| Vết Nứt Đầu Tiên | `chimera_first_wound` | chimera | Hồi cuối: (chưa có trong game) | 1024 | `ket-qua/khu-moi/the_hollow/khoa-phong-cach.png` (vẽ ở giai đoạn 5) | chưa |
| Ký Sinh Hư Không | `void_mite` | thường | Hồi cuối: (chưa có trong game) | 640 | `ket-qua/khu-moi/the_hollow/khoa-phong-cach.png` (vẽ ở giai đoạn 5) | chưa |
| Kẻ Rình Hư Không | `void_stalker` | mạnh | Hồi cuối: (chưa có trong game) | 1024 | `ket-qua/khu-moi/the_hollow/khoa-phong-cach.png` (vẽ ở giai đoạn 5) | chưa |
| Giáp Rỗng | `guard_hollow_armor` | cận vệ | Hồi cuối: (chưa có trong game) | 1024 | `ket-qua/khu-moi/the_hollow/khoa-phong-cach.png` (vẽ ở giai đoạn 5) | chưa |
| Đàn Một Giọng | `guard_one_voice` | cận vệ | Hồi cuối: (chưa có trong game) | 1024 | `ket-qua/khu-moi/the_hollow/khoa-phong-cach.png` (vẽ ở giai đoạn 5) | chưa |
| Gương Méo | `guard_crooked_mirror` | cận vệ | Hồi cuối: (chưa có trong game) | 1024 | `ket-qua/khu-moi/the_hollow/khoa-phong-cach.png` (vẽ ở giai đoạn 5) | chưa |
| Vỏ Chứa Của Umbra | `umbra_vessel` | trùm cuối | Hồi cuối: (chưa có trong game) | 1024 | `ket-qua/khu-moi/the_hollow/khoa-phong-cach.png` (vẽ ở giai đoạn 5) | chưa |

## 3. Ảnh kiểm thêm cho mỗi khu

Khi xong dáng map của một khu, dựng một ảnh `ket-qua/quai/kiem-<khu>.png`: mọi con của khu đứng trên tranh nền khu, đúng cỡ theo hạng (thường 2,2 ô · mạnh 2,85 · trùm 3,65 · chimera, cận vệ 4,75 · trùm cuối 7,5; 1 ô = 80 px trên khung 1920), cạnh một heo 1,55 ô và nhân vật 2,45 ô. Không con nào chìm vào nền, không con nào chói hơn hẳn cả bầy.
