# Điểm chấm animation skill 3D (chủ dự án chấm)

> **2026-11-15 — chủ dự án duyệt toàn bộ 134 skill** ở đúng mức tự chấm trong các bảng dưới ("đủ đẹp, ổn"). Các bảng này là mốc chuẩn của `docs/SKILL_ANIMATION_STANDARD.md`.

Thang 10, tiêu chí ở `docs/SKILL_ANIMATION_STANDARD.md` (thước chấm). Cổng thử: cả 3 skill pilot phải ≥ 7 mới mở rộng.

| Ngày | Skill | Điểm | Nhận xét của chủ dự án |
|---|---|---|---|
| 2026-11-12 | `skill_ult_trident` (Đinh Ba) | ~7 | Phần tốt nhất phiên trước. Cần làm sinh động hơn rồi mới dùng làm chuẩn. |
| 2026-11-12 | `skill_ult_phoenix` (Phượng Hoàng) | chưa chấm số | Con phượng hoàng còn xấu, thiếu điểm nhấn, hơi mờ nhạt. |
| 2026-11-12 | `skill_ld_chain` (Sét Xích) | chưa chấm | Chưa tìm thấy skill trong Battle Lab. |
| 2026-11-12 | Mọi skill hệ Sét | thấp | Thiếu mạnh mẽ khi sét đánh; sét và mây quá mờ nhạt, thiếu sinh động. |

## Quyết định của chủ dự án (2026-11-12)
- Không có ảnh / clip tham chiếu; Fable tự thiết kế hướng nghệ thuật gốc.
- Chế độ chất lượng thấp (nối Cường độ hiệu ứng): giao Fable quyết.
- Làm tất cả nguyên tố, từng hệ một, chủ dự án chấm trước khi sang hệ khác.
- Duyệt cả 22 skill mới trong `NEW_SKILLS_PROPOSAL.md` (vẫn cần decision 060 trước khi sửa `content/`).

## Tự chấm của Fable (cột riêng; chủ dự án chấm lại sau)
Thước: handover mục 3 (5 tiêu chí × 0–2). Ảnh chụp sau lần sửa cuối, sân 1600 × 900: `docs/animation/vfx3d/pilot/*_sheet.jpg` (`before_*` = bản cũ). Chuyển động chỉ được xem qua các khung tĩnh dày, không xem được clip: điểm "chuyển động" vì thế chấm dè dặt.

| Ngày | Skill | Đúng mô tả | Đọc ở cỡ nhỏ | Chuyển động | Chất liệu & màu | Hiệu năng & an toàn | Tự chấm | Còn yếu |
|---|---|---|---|---|---|---|---|---|
| 2026-11-12 | `skill_ult_trident` | 2 | 2 | 1,5 | 1,5 | 2 | **8** | Giọt nước bắn còn ít thấy sau lớp sóng; hit-stop của kịch bản cũ ở 1300 chứ không ở 1100. |
| 2026-11-12 | `skill_ult_phoenix` | 2 | 2 | 1,5 | 1,5 | 1,5 | **7,5** | Đầu chim nhỏ, ngực còn sáng; lông rơi hơi giống giọt; hai lần chớp cách nhau 750 ms (đúng giới hạn). |
| 2026-11-12 | `skill_ld_chain` | 2 | 2 | 1,5 | 1,5 | 1,5 | **7,5** | Mép mây còn thô; chưa đo lại độ lệch giữa tia 2–3 và số sát thương sau khi bỏ hit-stop đầu. |

FPS đo bằng `npx tsx scripts/animation/fps.ts` trên RTX 3050 (Chrome headless, D3D11, sân 1600 × 900, chế độ đầy đủ): cả ba skill 60,1 fps (trần của màn hình), khung chậm nhất 17 ms. Chưa đo trong Electron.

**Cách mở Chuỗi Sét trong Battle Lab:** `npm run admin` → `admin.html#/battle-lab` → khối "Bên ra đòn": Loại kỹ năng = kỹ năng riêng (unique), Nguyên tố = Sấm → chọn "Chuỗi Sét" (`skill_ld_chain`). Nên để 3 quái.

### Hệ Sét (tự chấm 2026-11-12, ảnh `docs/animation/vfx3d/lightning/*_sheet.jpg`, chụp sau lần sửa cuối)
| Skill | Hiệu ứng | Tự chấm | Thấy gì | Còn yếu |
|---|---|---|---|---|
| `skill_ld_thunder_strike` Lôi Kích | `thunder_strike` | 7,5 | mây đen tụ trên một kẻ địch, tia dò xuống dài dần, một tia lớn phân nhánh + đánh lại, vòng chấn, vết cháy | mây lúc sáng lên hơi ngả kem |
| `skill_ld_chain` Chuỗi Sét | `chain_lightning` | 7,5 | (pilot) | như bảng pilot |
| `skill_ld_call_thunder` Gọi Sấm | `call_thunder` | 7,5 | dải mây giông trên cả hàng, mỗi kẻ địch một tia lệch 160 ms | — |
| `skill_ult_ld` Hiệu Lệnh Sấm | `thunder_command` | 8 | tia sét từ người tung phóng lên trời (hiệu lệnh), mây phủ cả bầu trời, hai loạt sét lên từng kẻ địch, một tia khổng lồ giữa hàng + cung điện sang từng con, sét chạy dọc từng đồng đội (tăng tốc) | chớp nền của kịch bản cũ dày (6 lần, 3 mạnh): đúng giới hạn nhưng nên xem bằng mắt |
| `skill_e_spark_peck` Mổ Tia Điện | `spark_peck` | 6,5 | hai tia ngắn 380 / 470, lóe sao | tia xuất phát trước khi quái tới nơi; lóe che mục tiêu |
| `skill_e_dive` Bổ Nhào | `lightning_dive` | 7 | đầu sáng lao từ trời kéo đuôi sét, tia lớn khi chạm, vòng chấn | nền không tối lại ở đòn của quái (tint có trong kịch bản, chưa rõ vì sao không thấy) |
| `skill_e_thunder_charge` Lao Sấm | `thunder_rush` | 7 | đường sét bắn theo cú lao xuyên hàng, quất xuống từng mục tiêu | như trên |

Lỗi đã sửa trong lúc làm: danh sách mục tiêu của lượt (`struck`) gồm cả đồng đội nhận hiệu quả phụ, nên tuyệt kỹ Sét từng đánh cả vào phe mình; nay lọc theo phe của điểm neo.

### Hệ Nước (tự chấm 2026-11-12, ảnh `docs/animation/vfx3d/water/*_sheet.jpg`, chụp sau lần sửa cuối)
| Skill | Hiệu ứng | Tự chấm | Thấy gì | Còn yếu |
|---|---|---|---|---|
| `skill_ult_trident` Đinh Ba Hải Vương | `trident_sea` | 8 | (pilot) | như bảng pilot |
| `skill_nh_bubble` Bong Bóng Nước | `bubble_shot` | 7,5 | bong bóng xà phòng có viền ngũ sắc phồng ở người tung, bay vòng cung, nuốt kẻ địch, vỡ thành giọt + vòng nước | lúc vỡ hơi nhỏ so với bong bóng |
| `skill_nh_tsunami` Sóng Thần Cổ | `tsunami_sweep` | 7 | con sóng nhìn ngang có mào cuộn dựng lên cạnh người tung, chạy qua, đổ lên hàng địch; cột nước từng con; tấm nước rút đi | cột nước từng con còn to, che quái trong khoảng 300 ms; mép sau sóng còn phẳng |
| `skill_e_bubble` Phun Bọt | `bubble_spray` | 7 | luồng bọt nhỏ từ miệng quái, ba bong bóng vừa vỡ lần lượt trên mục tiêu, vũng nước | luồng bọt hơi mảnh |
| `skill_cl_freeze` Đóng Băng | `ice_bloom` | 7 | tuyết xoáy vào, sương giá bò trên đất, vòng tinh thể băng bật lên, hoa tuyết tung | trong Battle Lab trạng thái Đóng băng luôn trúng nên khối băng của trạng thái che mất tinh thể |
| `skill_e_frost_breath` Hơi Thở Băng | `frost_breath` | 7 | luồng hơi lạnh hình nón cuộn từ miệng quái, hoa tuyết, vệt sáng lạnh, sương giá và tinh thể nhỏ ở đích | như trên |

### Hệ Lửa (tự chấm 2026-11-13, ảnh `docs/animation/vfx3d/fire/*_sheet.jpg`, chụp sau lần sửa cuối)
| Skill | Hiệu ứng | Tự chấm | Thấy gì | Còn yếu |
|---|---|---|---|---|
| `skill_ult_phoenix` Phượng Hoàng Tái Sinh | `phoenix_rebirth` | 7,5 | (pilot, chụp lại sau khi đổi cách nén sáng: không đổi dáng) | như bảng pilot |
| `skill_ult_hg` Lò Rèn Nguyên Thủy | `forge_ult` | 7,5 | đe sắt đen rơi xuống giữa hàng, búa khổng lồ giơ lên rồi nện ba nhát, mỗi nhát sắt nóng hơn (đen → đỏ → vàng), tia lửa phun, vòng lửa lan xa dần, lửa dưới từng kẻ địch cao dần, dung nham; tàn lửa bay sang từng đồng đội + ngọn lửa (tăng công) | đe che kẻ địch đứng giữa; búa cuối gần như vàng phẳng |
| `skill_hg_hot_claw` Càng Nung | `claw_clamp` | 7 | càng sắt đen hai gọng mở rộng quanh kẻ địch, nung đỏ rồi sập lại, tia lửa, vòng nhiệt | lúc sập hai gọng chồng lên nhau, khó thấy kẻ địch ở giữa |
| `skill_e_ember_bite` Cắn Than Hồng | `jaw_flame` | 7 | hai hàm than có nanh, đỏ rực dần, cắn sập, tàn lửa | cùng khung với Càng Nung (khác ở nanh và màu than) |
| `skill_hg_inferno_hammer` Búa Hỏa Ngục | `hammer_slam` | 7,5 | búa hiện trên cao nghiêng ra sau, nhấc thêm lấy đà, giáng trong 110 ms, bẹp và nảy; cột lửa, vũng dung nham nứt, vòng chấn, khói | đầu búa lúc nóng nhất gần trắng |
| `skill_e_lava_spit` Phun Dung Nham (quái) | `lava_glob` | 7,5 | cục dung nham lắc lư bay vòng cung kéo lửa, vỡ thành vũng dung nham có vỏ nứt, ba ngọn lửa liếm, giọt văng | — |
| `skill_hg_lava` Phun Dung Nham | `lava_flood` | 7 | dung nham trào và loang dưới cả hàng, mỗi kẻ địch một cột lửa + giọt dung nham lệch 120 ms, bong bóng khí | cột lửa mảnh |
| `skill_e_magma_breath` Hơi Thở Dung Nham | `magma_cone` | 7 | luồng lửa hình nón và giọt dung nham từ miệng quái quét qua hàng, vũng dung nham, lửa nghiêng theo luồng ở từng mục tiêu | luồng còn mỏng so với "hơi thở" |
| `skill_e_meteor` Mưa Thiên Thạch | `meteor_rain` | 7 | đá cháy rơi chéo, mỗi mục tiêu một viên lệch 100 ms rồi một viên lớn giữa hàng; cột lửa, vòng chấn, vết cháy | đuôi lửa của thiên thạch còn là các đốm nhạt |
| `skill_e_idol_flame` Lửa Tượng Thần | `flame_pillars` | 7 | vòng lửa xoay khép lại trên hàng rồi cột lửa cao dựng dưới từng mục tiêu, vòng chấn, vết cháy | vòng lửa trên cao còn nhạt |

Thay đổi chung trong lúc làm hệ Lửa: lớp nén sáng giữ sắc độ lâu hơn (lửa chồng nhiều lớp không còn ngả kem / hồng). Ảnh hệ Sét và Nước chụp trước thay đổi này.

### Hệ Thiên nhiên (tự chấm 2026-11-13, ảnh `docs/animation/vfx3d/nature/*_sheet.jpg`, chụp sau lần sửa cuối)
| Skill | Hiệu ứng | Tự chấm | Thấy gì | Còn yếu |
|---|---|---|---|---|
| `skill_mm_poison_thorn` Gai Độc | `thorn_volley` | 7 | nụ hoa mọc trước người tung, giật lùi mỗi phát; năm gai sẫm màu bay lần lượt có ánh sáng bám theo, cắm và rung trên kẻ địch, nhựa bắn, lá rơi | gai là hình lá dẹt kéo dài, chưa có khối |
| `skill_e_vine_lash` Quất Dây Leo | `vine_whip` | 7,5 | dây leo có đốt vươn ra, cong ra sau lấy đà rồi quất vòng cung xuống mục tiêu; vệt chém sáng, lá tung, vòng chấn | lá trên dây gần như không thấy |
| `skill_e_poison_spore` Bào Tử Độc | `spore_cone` | 7 | luồng bào tử hình nón từ miệng quái, phủ lên mục tiêu rồi treo thành đám mây tím cuộn, đốm phấn vàng xanh | — |
| `skill_mm_binding_roots` Rễ Trói | `root_bind` | 7 | rễ phá đất dưới từng kẻ địch (lệch 110 ms), hai rễ xoắn ngược chiều quấn lên rồi siết lại ở 900 ms, đất văng, lá rụng | hai rễ xoắn đối xứng nhìn hơi "hình học" |
| `skill_e_root_quake` Rễ Rung Chuyển | `root_quake` | 7 | vết nứt sáng chạy trên đất từ quái tới từng mục tiêu, ba rễ to quật lên dưới mỗi con, đất và bụi tung, vòng chấn | rễ giống gai nhọn hơn là rễ |
| `skill_e_corrupt_bloom` Hoa Nhiễm Độc | `corrupt_bloom` | 7 | thân cong mọc lên trước quái, hoa tím hai vòng cánh nở, giật lùi mỗi lần phun; mỗi mục tiêu một cục độc bay vòng cung, vỡ thành giọt và mây độc | hoa còn phẳng như hình dán |
| `skill_e_thorn_storm` Bão Gai | `thorn_storm` | 7 | lốc gai và lá xoáy quanh quái, siết lại rồi lao dọc hàng; ba đợt gió có vệt chém trên từng mục tiêu | lốc đọc là "gió xanh" nhiều hơn là "gai" |

Bài học: hình `streak` của atlas rất mảnh, hạt kéo dài bằng hình đó chỉ là sợi chỉ; vật bay cần thấy rõ (gai) dùng hình `leaf` kéo dài, màu tương phản với nền và có ánh sáng bám theo.

### Hệ Đất (tự chấm 2026-11-14, ảnh `docs/animation/vfx3d/earth/*_sheet.jpg`, chụp sau lần sửa cuối)
| Skill | Hiệu ứng | Tự chấm | Thấy gì | Còn yếu |
|---|---|---|---|---|
| `skill_qs_rock_smash` Đập Đá | `boulder_smash` | 7,5 | đất nứt trước người tung, tảng đá có mặt cắt trồi lên, lơ lửng một nhịp rồi bay vòng cung xoay tới mục tiêu; vỡ thành sáu mảnh lớn lăn đi, mảnh vụn, bụi, vết nứt, vòng chấn | — |
| `skill_qs_quake` Địa Chấn Cổ | `quake_spikes` | 7,5 | cú dậm làm nứt đất dưới người tung, bụi chạy sát đất tới hàng địch, mỗi kẻ địch một cụm sáu gai đá trồi lên có nảy (lệch 130 ms) rồi lún xuống | — |
| `skill_e_tusk_charge` Húc Nanh | `tusk_charge` | 7 | bụi tung dọc đường lao, hai chiếc ngà cong màu ngà voi móc từ dưới đất lên qua mục tiêu, lóe sáng, mảnh vụn, vết nứt | gốc ngà bị cắt phẳng; ngà là dải dẹt tô bóng chứ không phải khối |
| `skill_e_rock_slam` Nện Đá | `rock_fist` | 7 | nắm đấm đá (bàn tay khối, bốn đốt, ngón cái, cổ tay sáu cạnh) kết lại trên cao, nghiêng lấy đà, giáng trong 100 ms, bẹp và nảy; hố nứt, mảnh vụn, bụi, vòng chấn | các đốt ngón chưa tách rõ, nhìn xa giống búa đá |
| `skill_e_seal_quake` Địa Chấn Phong Ấn | `seal_quake` | 7,5 | ấn vàng (hai vòng xoay ngược, khung vuông vỡ) cháy trên đất dưới cả hàng, vết nứt lan và sáng lên, ấn rách ra ở 1200 ms, phiến đá có vân sáng trồi dưới từng mục tiêu, giật thêm một nhịp ở 1700 | — |

### Hệ Kim (tự chấm 2026-11-14, ảnh `docs/animation/vfx3d/metal/*_sheet.jpg`, chụp sau lần sửa cuối)
| Skill | Hiệu ứng | Tự chấm | Thấy gì | Còn yếu |
|---|---|---|---|---|
| `skill_tg_steel_slash` Chém Thép | `steel_slash` | 7,5 | một vệt chém lưỡi liềm lớn vẽ trong 70 ms, đứng yên qua nhịp hit-stop, rồi một đường sáng mảnh xuyên qua kẻ địch lóe lên và tia lửa bung ra ở 600 ms | vệt chém là mảng sáng phẳng, chưa có thớ |
| `skill_tg_armor_break` Phá Giáp | `armor_break` | 7,5 | giáp của kẻ địch hiện thành tấm khiên tám mảnh có ánh lướt qua, một nhát chém vàng giáng xuống, vết nứt sáng lan 100 ms rồi các mảnh văng tung và rơi | khiên che gần hết kẻ địch trước khi vỡ |
| `skill_tg_steel_charge` Húc Thép | `steel_charge` | 7,5 | bánh thép mười hai răng quay tít tại chỗ lấy đà, lao đi có vệt gió và tia lửa dưới đất, dừng khựng trên kẻ địch, bẹp và nảy; tia lửa, bụi, vết nứt | — |
| `skill_e_metal_claw` Vuốt Thép | `metal_claw` | 7 | ba lượt vuốt (400 / 480 / 560), mỗi lượt ba vệt mảnh song song, lượt thứ hai chéo ngược, lượt cuối rộng nhất; tia lửa mỗi lượt | lóe sáng giữa mục tiêu còn to |
| `skill_e_bronze_crush` Nghiền Đồng | `bronze_fist` | 7 | găng đồng (mu bàn tay, bốn ngón hai đốt, ngón cái, cổ tay loe có đai) rơi xuống, nghiêng lấy đà, giáng trong 100 ms rồi xoay nghiến, tia lửa phun ngang nửa giây | nhìn từ trên xuống thấy nhiều mặt cổ tay hơn là nắm đấm |
| `skill_ult_tg` Đoàn Kỵ Thép | `steel_cavalry` | 7,5 | ba kỵ sĩ thép cầm thương dàn hàng sau người tung, lao qua hàng địch ba lượt (1350 / 1600 / 1850) rồi cùng đánh ở 2200; mỗi lượt một đường thương sáng trên từng kẻ địch; cuối cùng các mảnh thép ghép thành khiên trước người tung | kỵ sĩ là tranh phẳng hai tư thế; khuôn mặt / chi tiết ngựa đơn giản |

Kỵ sĩ là hình gốc vẽ bằng code (ngựa có giáp, người đội mũ có ngù, khiên tròn, thương có cờ): không dựa trên nhân vật hay thương hiệu nào.

### Hệ Ánh sáng (tự chấm 2026-11-14, ảnh `docs/animation/vfx3d/light/*_sheet.jpg`, chụp sau lần sửa cuối)
| Skill | Hiệu ứng | Tự chấm | Thấy gì | Còn yếu |
|---|---|---|---|---|
| `skill_qt_ray` Tia Sáng | `light_ray` | 7,5 | đốm sáng tụ trước người tung thành một hào quang nhỏ, tia mảnh bắn tới kẻ địch đúng nhịp trúng, lóe sao dịu, vòng sáng dưới chân, đốm sáng bay lên | — |
| `skill_qt_lumina` Tia Lumina | `lumina_ray` | 8 | mặt trời (hào quang có tia) mở sau lưng người tung, tia rộng xuyên qua kẻ địch, cột sáng dựng lên tới trời ở chỗ trúng, vương miện sáng trên đất | lóe sáng ở điểm trúng còn che kẻ địch khoảng 150 ms |
| `skill_e_rune_beam` Tia Rune | `rune_beam` | 7,5 | bánh xe có dải ký hiệu rune xoay trước quái, sáng dần, bắn tia xâu các vòng trượt về phía mục tiêu, một vòng rune đóng xuống đất dưới mục tiêu | màu xanh lam của rune bị bloom làm ngả trắng |

Ký hiệu rune là các nét vẽ ngẫu nhiên theo ô (shader), không lấy từ bảng chữ hay biểu tượng nào có sẵn.
FPS trên RTX 3050 (Chrome headless, 1600 × 900): Tia Lumina, Đoàn Kỵ Thép, Địa Chấn Phong Ấn, Bão Gai đều 60 fps.

### Hệ Bóng tối (tự chấm 2026-11-14, ảnh `docs/animation/vfx3d/dark/*_sheet.jpg`, chụp sau lần sửa cuối; phiên Fable dựng, phiên Opus chỉnh và chấm)
| Skill | Hiệu ứng | Tự chấm | Thấy gì | Còn yếu |
|---|---|---|---|---|
| `skill_dm_ink` Phun Mực | `ink_spray` | 7 | luồng mực đặc bắn vòng cung từ người tung, mảng mực úp lên đầu kẻ địch đúng nhịp trúng, chảy xệ thành giọt dọc thân, thành vũng dưới chân; kẻ địch thấy lại sau ~150 ms | luồng mực là dải đen phẳng, chưa có ánh bóng / viền tím |
| `skill_dm_nightmare` Ác Mộng | `nightmare` | 7,5 | khói đen dâng sau kẻ địch, mặt nạ dài hiện ra trên đầu nó, lắc lư, mở mắt tím rồi nhe răng; hai tay bóng vươn quanh; đúng nhịp trúng mặt nạ lao xuống úp vào kẻ địch rồi tan trong ~250 ms | lúc treo trên cao, đầu tay bóng có thể chạm kẻ địch đứng sau |
| `skill_e_shadow_bite` Cắn Trong Bóng Tối | `shadow_bite` | 7 | vũng bóng trượt từ chỗ quái biến mất tới dưới mục tiêu, hàm bóng hai dải răng trồi lên há rộng quanh mục tiêu, sập lại đúng nhịp trúng với khe sáng tím, tan ngay sau đó | lúc sập, dải hàm che ngang ngực mục tiêu khoảng 200 ms |
| `skill_e_wraith_touch` Chạm Hồn Ma | `wraith_touch` | 7 | sương lạnh bên cạnh mục tiêu, cánh tay nhợt mọc lên vòng qua, bàn tay năm ngón xòe trên cao rồi lật úp, các ngón cong như móng chụp lấy đầu mục tiêu; hồn trắng xanh bị rút bay lên | cánh tay là ống trơn, chưa có đốt; nhìn xa giống cần câu |
| `skill_dm_night_net` Lưới Đêm | `night_net` | 7 | sao tụ trên hàng địch, lưới đêm dệt từ giữa ra, nghiêng dần và rơi phủ cả hàng, siết lại; mỗi kẻ địch một vòng tím và mảnh bóng lệch 80 ms | lưới là ô trám đều, hơi giống lưới rào; mảng tím đậm quanh mục tiêu sau cú trúng là hiệu ứng trúng chung của hệ (2D), không thuộc skill |
| `skill_ult_dm` Lưới Dệt Đêm | `night_weave` | 7,5 | trời đen tụ trên hàng địch, các sợi chỉ bay từ người tung lên đan chéo, tấm lưới lớn dệt ra và hạ xuống cả hàng, ba sợi quấn kén quanh từng kẻ địch (lệch 150 ms), siết ở 1500, giật siết bung sao và vòng lớn ở 2050 | sợi chỉ lúc bay gần trắng (đọc như ánh sáng hơn là chỉ đêm) |
| `skill_e_curse` Lời Nguyền | `curse_eyes` | 7 | một con mắt lớn mở trên quái, nhìn dọc hàng; rồi trên mỗi mục tiêu một con mắt nhỏ mở (lệch 120 ms), nhỏ lệ mực xuống, mảng bóng tối và vòng tím | mắt của mục tiêu đứng trước đè lên thân con đứng sau |

Lỗi đã sửa trong lúc chấm (bản Fable bị ngắt trước khi chấm): Phun Mực, Ác Mộng, Cắn Trong Bóng Tối che kín mục tiêu 300–600 ms (hình quá to, tan chậm); Chạm Hồn Ma mọc xuyên qua con heo bên cạnh, bàn tay xòe ngang thay vì nắm; quầng khói của Lời Nguyền thành cột đen treo từ mép trên; lưới của Lưới Đêm bị cắt ở mép trên khung; mảnh khói trong `blot` dày và che mục tiêu (đã làm mảnh hơn cho cả hệ).
Bài học: lớp 3D luôn vẽ **đè lên** sinh vật (không có chiều sâu so với sprite), nên vật "sau lưng" mục tiêu thực ra che mặt nó; vật cần đứng cạnh mục tiêu phải đặt **bên cạnh**, về phía trống (phía người tung), không về phía đồng đội của mục tiêu.
Mặt nạ, mắt, hàm, bàn tay là hình gốc vẽ bằng shader / code, không dựa trên nhân vật hay biểu tượng nào.
FPS trên RTX 3050 (Chrome headless, 1600 × 900): Lưới Dệt Đêm 60,1, Lưới Đêm 60,2, Ác Mộng 60,3 fps.

### Hệ Hư không (tự chấm 2026-11-15, ảnh `docs/animation/vfx3d/void/*_sheet.jpg`, chụp sau lần sửa cuối)
| Skill | Hiệu ứng | Tự chấm | Thấy gì | Còn yếu |
|---|---|---|---|---|
| `skill_hk_pure_impact` Va Chạm Thuần | `void_fist` | 7,5 | đốm không gian bị hút vào một lõi đêm trước người tung, lõi co mạnh (lấy đà), bắn thẳng tới kẻ địch để lại vệt rách; đúng nhịp trúng không gian nứt hình sao quanh kẻ địch, viền tách màu lam / hồng, mảnh vỡ treo rồi tắt, vòng xé trên đất | lõi đêm khá nhỏ lúc bay |
| `skill_hk_void_vortex` Xoáy Hư Không | `void_vortex` | 7 | xoáy đêm mở trên đất dưới hàng địch, quay nhanh dần, vệt không gian xoắn vào và lên thành phễu; đúng nhịp trúng từng kẻ địch bị nứt (lệch 60 ms), mảnh vỡ, vòng; xoáy co về một điểm rồi tắt | vệt xoắn mảnh, gần trắng; xoáy vẫn đè lên chân kẻ địch đứng trước |
| `skill_ult_hk` Bầu Trời Trong Chuông | `sky_bell` | 7 | khe nứt mở trên cao, chuông trời sao trong suốt viền tím hạ xuống phủ cả hàng (khe khép lại), ba tiếng ngân 1200 / 1600 / 2000: chuông lắc, vòng lan rộng dần, vết nứt sáng dần; tiếng thứ ba chuông vỡ thành mảnh, từ mỗi kẻ địch mảnh sáng bay đi (xóa trạng thái tốt) | dáng chuông hơi cao, giống chụp đèn; nền bị flash trắng của kịch bản lúc vỡ |
| `skill_ult_mythical` Huyền Thoại Thức Tỉnh | `mythic_awakening` | 7 | cổng đêm lớn mở trên người tung, hút đốm sao, quay nhanh dần; vệt rách phóng từ cổng tới từng kẻ địch (1700 + 100 ms mỗi con) có đầu sáng, nứt hình sao, mảnh vỡ, vòng; rồi cổng đổ đốm xuống từng đồng đội, đốm xanh lá (hồi máu) và vệt cam (tăng công) bay lên | cổng là đĩa đen tròn, dễ đọc như "lỗ đen" chung chung; lúc trúng màn trắng xóa do flash 0,6 của kịch bản |

Bản cũ (`voidFx.ts`, `voidUlts.ts`) bỏ; bộ phần mới `riftParts.ts` (khe nứt có sao bên trong và viền tách màu, lõi đêm trong vòng xoáy, chuông trời sao, mảnh không gian). Chuông, cổng, khe nứt là hình gốc vẽ bằng shader.
FPS trên RTX 3050 (Chrome headless, 1600 × 900): Bầu Trời Trong Chuông 60,2, Huyền Thoại Thức Tỉnh 60,1, Xoáy Hư Không 60,4 fps.

### Hỗ trợ — hồi máu, thanh tẩy, đặc biệt (tự chấm 2026-11-15, ảnh `docs/animation/vfx3d/support/*_sheet.jpg`, chụp sau lần sửa cuối)
Trước đây 15 skill này dùng chung `heal_bloom` / `cleanse` / `mp_channel` / `doom_mark` đổi màu. Nay mỗi loại một hình; skill của một dòng nguyên tố dùng chất liệu của dòng đó.
| Skill | Hiệu ứng | Tự chấm | Thấy gì | Còn yếu |
|---|---|---|---|---|
| `skill_nh_soothe` Sóng Vỗ Về | `wave_mend` | 7 | giọt nước xoáy lên quanh đồng đội, vũng nước loang, giọt và dấu cộng xanh ngọc bay lên | — |
| `skill_nh_tide_song` Khúc Ca Triều | `tide_song` | 7 | dải nước uốn sóng chảy từ người tung dọc cả đội; ở mỗi bạn (lệch 110 ms) nước xoáy lên, một vệt tối bị rửa trôi, dấu cộng | dải nước đọc như dây hơn là dòng nước |
| `skill_qt_first_light` Ánh Sáng Đầu Tiên | `dawn_mend` | 7 | hào quang mặt trời hạ xuống trên đầu đồng đội, cột sáng mờ, vệt tối bốc lên cháy thành ánh vàng (xóa trạng thái xấu, kể cả Diệt vong), dấu cộng | — |
| `skill_mm_sprout` Chồi Non | `sprout_mend` | 7 | chồi non mọc ở chân đồng đội, xòe hai lá; đốm xanh và dấu cộng bay lên kéo dài (Hồi phục) | chồi nhỏ ở cỡ khung chiến đấu |
| `skill_mm_blossom` Hoa Hồi Sinh | `blossom_regen` | 7,5 | ở chân mỗi bạn một bông hoa hồng nở, cánh hoa xoáy lên quanh thân, dấu cộng kéo dài | — |
| `skill_cl_second_wind` Hồi Sức | `second_wind` | 7 | luồng gió xoắn lên quanh người tung, một vệt tối bị hất văng ra và tan thành sáng, dấu cộng | vệt gió mảnh |
| `skill_cl_mend`, `skill_e_soothe` Hồi Phục, Nước Mát | `mend_cross` | 7 | vòng ấn vẽ trên đất theo màu act, cột sáng mềm, đốm tụ vào rồi bung, dấu cộng | cùng một hình cho hai skill cùng loại (hồi một mục tiêu) |
| `skill_cl_healing_rain` Mưa Hồi Phục | `healing_rain` | 7 | đám mây nhạt tụ trên cả đội, giọt sáng rơi xuống từng bạn, vòng nước, dấu cộng | — |
| `skill_cl_aura` Hào Quang | `aura_regen` | 7 | vòng sáng chạy trên đất từ người tung qua cả đội, mỗi bạn một cột sáng, dấu cộng xanh lá và mũi tên xanh lam (tăng thủ) | — |
| `skill_e_holy_ward` Bùa Hộ Thân | `ward_mend` | 7 | lá bùa sáng vẽ trên đầu đồng bọn, vỡ thành đốm rơi xuống, vệt tối bị đốt đi, dấu cộng | bùa hơi cao khi mục tiêu đứng sau |
| `skill_hk_void_veil` Màn Hư Vô | `void_veil` | 7 | bức màn sao và đêm mỏng quét ngang cả sân; mỗi đơn vị (cả hai phe) mảnh sáng trạng thái bay khỏi khi màn đi qua | màn là tường hạt, chưa có mặt vải |
| `skill_cl_purify` Thanh Tẩy | `purify` | 7 | dải sáng trắng quét qua cả đội, vệt tối bốc lên từ từng bạn và tan thành tia sáng, vòng sạch dưới chân | — |
| `skill_cl_channel` Truyền Năng | `mp_stream` | 7 | bảy quả cầu xanh lam có đuôi bay vòng cung từ người tung sang đồng đội, đồng đội hút đốm vào, vòng xanh | — |
| `skill_e_doom_mark` Dấu Diệt Vong | `doom_sigil` | 7 | vòng ấn tối vẽ trên không trên mục tiêu, ba đốm đêm bay vòng, ấn giáng xuống in vào đất dưới mục tiêu, khói tối bung (dấu đếm ngược là của trạng thái) | — |
Bộ phần chung mới: `boonParts.ts` (dấu cộng, mũi tên theo màu chỉ số, vòm lục giác, cột sáng, vòng ấn). Lá bùa, vòng ấn là hình gốc (vòng + vạch + nan), không có chữ hay ký hiệu có sẵn.

### Hỗ trợ — tăng chỉ số (tự chấm 2026-11-15, ảnh `docs/animation/vfx3d/support/*_sheet.jpg`, chụp sau lần sửa cuối)
Trước đây 12 skill này dùng chung `buff_up` đổi màu. Mũi tên luôn theo màu chỉ số (công cam, công phép tím, chính xác vàng trắng, né ngọc, tốc độ vàng, MP lam).
| Skill | Hiệu ứng | Tự chấm | Thấy gì | Còn yếu |
|---|---|---|---|---|
| `skill_hg_forge_fire` Lửa Rèn | `forge_fire` | 7,5 | bốn lưỡi lửa liếm lên quanh người tung, cao dần, tàn lửa bay; vòng lửa; mũi tên cam + tím | — |
| `skill_hk_phase_shift` Lệch Pha | `phase_shift` | 7 | hai khe nứt hư không đứng hai bên người tung, chập chờn, khép lại đúng nhịp; sao văng; mũi tên ngọc + lam | — |
| `skill_cl_aim` Ngắm Chuẩn | `aim_focus` | 7 | vòng ngắm thu dần về đầu người tung, khóa lại có lóe sáng; mũi tên vàng trắng + cam | vòng ngắm nhỏ |
| `skill_cl_dash` Lướt Gió | `wind_dash` | 7 | vệt gió thổi ngang qua người tung từ sau ra trước, lá xoay; mũi tên ngọc + vàng | — |
| `skill_cl_focus` Tập Trung | `focus_charge` | 7 | đốm tím xoáy vào ngực người tung, vòng tím nở ra; mũi tên tím + lam | — |
| `skill_cl_cheer` Cổ Vũ | `cheer_burst` | 7 | chùm tia lửa nhiều màu bắn lên trên đồng đội rồi rơi quanh; mũi tên cam + tím | huy hiệu trạng thái che bớt tia lúc trúng |
| `skill_dm_ink_veil` Màn Mực | `ink_veil` | 7 | màn khói mực mỏng trôi qua từng bạn (lệch 110 ms) rồi tan; mũi tên ngọc | — |
| `skill_qt_guiding_lamp` Đèn Dẫn Lối | `guiding_lamp` | 7 | lồng đèn sáng bay lên trên cả đội, tia sáng chiếu xuống từng bạn; mũi tên vàng trắng + tím | — |
| `skill_ld_swift_bolt` Tốc Lôi | `swift_bolt` | 7 | tia điện nhỏ bò lên thân từng bạn (vẽ lại mỗi 50 ms), vệt vàng chạy ra sau; mũi tên vàng | — |
| `skill_cl_rally` Khích Lệ | `rally_wave` | 7 | hai vòng sáng ấm lan từ người tung qua cả đội, tàn lửa bốc trên từng bạn; mũi tên cam + tím | — |
| `skill_e_howl` Tru Lên | `howl_wave` | 7 | ba vòng sóng âm lan từ miệng quái ra cả bọn; mũi tên cam | — |
| `skill_e_dragon_roar` Tiếng Gầm Rồng | `roar_wave` | 7 | bốn vòng sóng âm đỏ rộng hơn, tàn lửa phun từ miệng; mũi tên cam cho cả bọn, tím cho chính nó | cùng khung với Tru Lên (khác cỡ, màu, tàn lửa) |
Bài học: lớp "sơn" (vật liệu thường) và lớp "ánh sáng" (cộng) được ghép riêng ở hậu kỳ, nên một vật sơn **luôn che** vật ánh sáng nằm sau nó, bất kể `renderOrder`. Lồng đèn của Đèn Dẫn Lối từng bị lớp sơn ấm của tia (`ray`) che mất; tia sáng nối từ một vật sáng nên là đoạn sáng thuần (`lines.ts`).

### Hỗ trợ — khiên, thủ, khiêu khích (tự chấm 2026-11-15, ảnh `docs/animation/vfx3d/support/*_sheet.jpg`, chụp sau lần sửa cuối)
Trước đây 11 skill này dùng chung `shield_dome` đổi màu.
| Skill | Hiệu ứng | Tự chấm | Thấy gì | Còn yếu |
|---|---|---|---|---|
| `skill_qs_stone_skin` Da Đá | `stone_skin` | 7 | bảy viên đá bay vào từ vòng rộng, bám vào thân người tung đúng nhịp rồi vụn đi; vòm lục giác màu đá khép lại; mũi tên thủ | — |
| `skill_qs_mountain_shell` Mai Núi | `mountain_shell` | 7,5 | vòng gai đá trồi quanh từng bạn như cái mai (lệch 110 ms) rồi lún, đá vụn, bụi; mũi tên thủ + thủ phép | — |
| `skill_tg_bronze_wall` Tường Khiên Đồng | `bronze_wall` | 7,5 | các mảnh đồng bay vào ghép thành khiên chắn về phía địch, keng sáng; ba vòng cam lan ra (khiêu khích); mũi tên thủ | — |
| `skill_e_iron_shell` Vỏ Sắt | `iron_shell` | 7 | như trên bằng thép, không có vòng khiêu khích | cùng khung với Tường Khiên Đồng |
| `skill_cl_taunt` Khiêu Khích | `taunt_call` | 7 | ba vòng cam lan từ người tung, vòm nhỏ khép lại | — |
| `skill_cl_hold_fast` Thủ Vững | `hold_fast` | 7 | vòng in xuống đất, vòm lam lóe khi khóa, mũi tên thủ và dấu cộng nhỏ | — |
| `skill_cl_fortress` Pháo Đài Sống | `fortress` | 7,5 | vòm lớn khép trên người tung, năm cụm gai đá trồi quanh chân, vòng khiêu khích; mũi tên thủ | — |
| `skill_cl_shield_wall` Tường Khiên | `shield_wall` | 7 | vòm lục giác khép trên từng bạn (lệch 110 ms), lóe khi khóa | trùng chỗ với vòm khiên của trạng thái |
| `skill_cl_undying` Tinh Thần Bất Khuất | `undying_spark` | 7 | tia vàng xoắn từ trên xuống vào đồng đội, bung lông sáng và vòng vàng (cánh là của trạng thái) | tia nhỏ |
| `skill_e_bark_skin` Vỏ Cây Cứng | `bark_skin` | 7 | ba dây vỏ cây nâu quấn lên thân quái, vòm xanh khép lại; mũi tên thủ | — |
| `skill_e_stone_guard` Thủ Đá | `stone_guard` | 7 | phiến đá trồi lên trước từng con (lệch 110 ms) rồi lún, đá vụn; mũi tên thủ | — |
Bài học: khiên đứng thẳng trước một đơn vị che mặt nó vì lớp 3D vẽ đè; đặt khiên lệch về phía địch và cho tan trong ~350 ms.

### Đòn class (tự chấm 2026-11-15, ảnh `docs/animation/vfx3d/class/*_sheet.jpg`, chụp sau lần sửa cuối)
Trước đây 15 skill này dùng chung 6 hiệu ứng (`class_strike` cho 6 skill khác nhau). Nay mỗi skill một hình, màu theo hệ người tung (`$color`, giữ dưới ngưỡng bloom). Battle Lab dùng heo không hệ nên ảnh có màu kem; với người tung có hệ, đòn mang màu hệ đó.
| Skill | Hiệu ứng | Tự chấm | Thấy gì | Còn yếu |
|---|---|---|---|---|
| `skill_cl_power_strike` Chém Mạnh | `power_cleave` | 7 | vệt lóe chạy dọc lưỡi trước, rồi một nhát lưỡi liềm lớn trong 70 ms có bóng phụ, keng, vòng xé trên đất | lóe trúng chung che mục tiêu ~100 ms |
| `skill_cl_armor_crush` Phá Giáp | `armor_crush` | 7 | nhát chém dọc giáng thẳng xuống, mảnh giáp xám văng | — |
| `skill_cl_rend` Xé Giáp | `rend_tear` | 7 | ba vệt xé mảnh lần lượt cách 40 ms, vảy giáp bay | — |
| `skill_cl_vital` Đòn Hiểm | `vital_pierce` | 7 | vòng ngắm thu vào mục tiêu, một mũi đâm mảnh như kim xuyên qua, lóe sao | — |
| `skill_cl_finisher` Tuyệt Kỹ | `finisher_x` | 7 | đốm tụ vào người tung khi lấy đà, hai nhát lớn chéo thành chữ X, keng mạnh, hai vòng rộng | màn trắng do `flash` của kịch bản |
| `skill_cl_combo` Liên Hoàn | `combo_slash` | 7 | ba nhát 220 / 470 / 720 chéo qua lại, nhát cuối rộng nhất (1-2-BỤP) | — |
| `skill_cl_pierce` Xuyên Phép | `spell_lance` | 7 | vòng rune mở trước người tung, mũi thương sáng bắn xuyên qua mục tiêu ra phía sau, vòng sáng nơi đi vào | — |
| `skill_cl_seal` Phong Ấn | `seal_stamp` | 7 | vòng ấn vẽ trên đầu mục tiêu, xoay, thu nhỏ và đóng xuống ngực đúng nhịp, lóe (khóa là của trạng thái) | — |
| `skill_cl_energy_orb` Cầu Năng Lượng | `energy_orb` | 7 | đốm xoáy vào tay người tung thành quả cầu, phồng lên, bay vòng cung có đuôi, nổ thành vòng | — |
| `skill_cl_shadow_dance` Bóng Ảnh | `shadow_dance` | 7 | bốn lượt lướt bóng cắt qua kẻ địch ngẫu nhiên (300 / 520 / 740 / 1150, lượt cuối rộng nhất), khói tối; mũi tên né cho người tung | vệt cắt nhỏ |
| `skill_cl_stomp` Dậm Đất | `stomp_quake` | 7 | vòng dậm dưới người tung, vết nứt chạy trên đất tới từng kẻ địch, đá vụn và bụi bật lên nơi tới | — |
| `skill_cl_tremor` Chấn Động | `tremor_heave` | 7,5 | đất trồi dưới từng kẻ địch (lệch 80 ms): ba phiến đá bật lên qua vòng bụi | — |
| `skill_cl_elemental_rain` Mưa Nguyên Tố | `element_rain` | 7 | vòng ấn mở trên hàng địch, vệt mưa màu hệ trút xuống, tóe trên từng con | — |
| `skill_cl_spell_storm` Bão Phép | `spell_storm` | 7 | bánh xe rune xoay trên hàng, đốm xoáy quanh, tia phân nhánh đánh xuống từng con | — |
| `skill_cl_meteor` Thiên Thạch | `star_fall` | 7 | thiên thạch màu hệ rơi chéo, đuôi sáng dài, nổ giữa hàng, hai vòng rộng, lóe trên từng con | màn trắng do `flash` của kịch bản |

### Tuyệt kỹ hỗ trợ (tự chấm 2026-11-15, ảnh `docs/animation/vfx3d/support/skill_ult_{nh,qs,qt,mm}_sheet.jpg`, chụp ở mốc tuyệt đối 700–3000 ms sau lần sửa cuối)
Trước đây cả bốn dùng chung `ult_party` đổi màu. Act ở phe ta không biết vị trí phe địch, nên phần "lên mọi kẻ địch" dùng vị trí đối xứng qua giữa sân (sân bố trí đối xứng).
| Skill | Hiệu ứng | Tự chấm | Thấy gì | Còn yếu |
|---|---|---|---|---|
| `skill_ult_nh` Tiếng Hát Đại Dương | `ocean_song` | 7 | nước xoáy lên quanh từng bạn, vệt tối bị rửa trôi, mưa hồi máu và dấu cộng xanh ngọc (1350); rồi vương miện nước bùng trên từng kẻ địch, giọt văng (Ướt, 2200) | xoáy nước nhỏ so với một tuyệt kỹ |
| `skill_ult_qs` Núi Thiêng Trỗi Dậy | `holy_mountain` | 7 | núi gai đá trồi lên sau cả đội, đá vụn và bụi; vòm đá vàng khép trên từng bạn (khiên, 1700); vòng khiêu khích lan từ người tung (2150) | núi là cụm gai, chưa có dáng núi |
| `skill_ult_qt` Lồng Đèn Trung Thu | `moon_lanterns` | 7,5 | lồng đèn giấy phát sáng (thân cam, nắp tối) bay lên quanh cả đội, lắc lư; ở 1750 mỗi lồng đèn hạ xuống một bạn, bung lông sáng và dấu cộng (Bất khuất, hồi máu); số còn lại bay lên trời và tắt | — |
| `skill_ult_mm` Rừng Mẹ Ôm Ấp | `mother_forest` | 7 | bốn dây leo lớn mọc lên vòng qua đầu cả đội, hoa hồng nở trên dây, cánh hoa và dấu cộng rơi (hồi máu, Hồi phục, 1500); mây bào tử tím trôi sang hàng địch (Trúng độc, 2100) | — |
Lồng đèn là hình lồng đèn giấy chung chung (thân sáng + hai nắp), không theo mẫu có bản quyền nào.

### 22 skill mới (decision 060, tự chấm 2026-11-15, ảnh `docs/animation/vfx3d/new/*_sheet.jpg`, chụp sau lần sửa cuối)
Bộ phần dùng lại của hệ; file `glowExtra.ts`, `riftExtra.ts`, `waterExtra.ts`, `steelExtra.ts`, `stoneExtra.ts`. Hợp đồng nhìn thấy ở `docs/animation/library/scenarios/skills/<id>.md`.
| Skill | Hiệu ứng | Tự chấm | Còn yếu |
|---|---|---|---|
| `skill_e_glare` Chói Lòa | `glare_flash` | 7 | chớp ở mắt nhỏ ở cỡ khung |
| `skill_e_halo_burst` Vầng Sáng Nổ | `halo_burst` | 7 | — |
| `skill_e_prism_lance` Giáo Lăng Kính | `prism_lance` | 7 | vệt bảy màu mảnh |
| `skill_qt_prism` Lăng Kính Tán Sắc | `prism_split` | 7,5 | viên lăng kính đơn giản |
| `skill_qt_dawn_spear` Giáo Rạng Đông | `dawn_spears` | 7 | giáo mảnh |
| `skill_e_void_touch` Chạm Hư Vô | `void_drain` | 7 | đốm trạng thái nhỏ |
| `skill_e_rift_pulse` Xung Khe Nứt | `rift_pulse` | 7 | — |
| `skill_e_null_gaze` Ánh Nhìn Trống Rỗng | `null_gaze` | 7 | — |
| `skill_hk_star_fall` Sao Rơi Vô Định | `void_stars` | 7 | sao rơi nhanh, chỉ thấy rõ ở khung sát nhịp |
| `skill_hk_null_ward` Kết Giới Trống | `null_ward` | 7 | — |
| `skill_e_tide_slap` Quật Sóng | `tide_slap` | 7 | — |
| `skill_e_whirlpool` Xoáy Nước | `whirlpool_row` | 7 | — |
| `skill_nh_whirlpool` Xoáy Nước Cổ | `great_whirlpool` | 7 | cùng khung với Xoáy Nước (to hơn, nhiều bọt hơn) |
| `skill_nh_rising_tide` Triều Dâng | `rising_tide` | 7 | — |
| `skill_e_shield_bash` Húc Khiên | `shield_bash` | 7 | — |
| `skill_e_spike_volley` Mưa Chông | `spike_rain` | 7 | — |
| `skill_tg_spike_barrage` Mưa Chông Thép | `spike_barrage` | 7 | — |
| `skill_tg_iron_oath` Lời Thề Sắt | `iron_oath` | 7 | — |
| `skill_e_boulder_toss` Ném Tảng | `boulder_toss` | 7,5 | — |
| `skill_e_sand_veil` Màn Cát | `sand_veil` | 7 | — |
| `skill_qs_boulder_roll` Lăn Tảng | `boulder_roll` | 7,5 | — |
| `skill_qs_dust_cloud` Mây Bụi | `dust_cloud` | 7 | — |
Bài học: `lines.ts` vẽ lõi trắng, màu chỉ ở quầng, nên tia nhiều màu (cầu vồng) phải là chuỗi hạt sơn. FPS RTX 3050: Lăng Kính Tán Sắc, Xoáy Nước Cổ, Màn Cát, Mưa Chông đều 60 fps.

## V6 R4 · Sáu skill mẫu dựng lại (vòng lặp v6-r4, 2026-12-18, chờ chủ dự án duyệt G1)

Dựng lại trên bộ phần đã duyệt (`vfx3d/v6/r4/`), cộng lớp dàn dựng chung cho mọi khóa V6 (`content/schemas/adventure/v6Stage.ts`). Reviewer độc lập chấm theo §7 trên ảnh chụp sau lần sửa cuối (`docs/animation/vfx3d/v6/r4/*_sheet.jpg`, 7–10 mốc tuyệt đối mỗi khóa). FPS RTX 3050: 043 / 037 / 120 / 005 đều 60,2, khung chậm nhất ≤ 17 ms. Điểm chủ dự án là điểm cuối.

| Khóa | Tự chấm | R3 | Thấy gì | Còn yếu |
|---|---|---|---|---|
| v6_043 / _plus | 8,0 / 8,0 | ~5 | Mây giông tụ tại chỗ trên hàng địch (shader riêng, bụng tối đỉnh bạc), vách nước hai bên từng đích, ba tia sét 1810/1930/2050, cú cuối lớn nhất + hai vòng xung kích; _plus vòng giọt Ướt + vành điện đích 1 | Mây lệch phải khi hàng địch sát mép; khung sau cú cuối sáng mạnh (hit-stop giữ); _plus khác cast ít |
| v6_126 / _plus | 8,0 / 8,0 | ~5 | Lưỡi thép dài tụ sáng, cung thép bạc sơn ~400 px, nổ sao 8 tia lúc trúng, mảnh thép/đồng nảy; _plus rãnh nứt đỏ cam ở ngực + 2 clang | Lực sau cú trúng còn nhẹ; rãnh _plus hơi giống thanh dán |
| v6_005 / _plus | 9,0 / 9,0 | ~5 | Tàn lửa xoáy tụ, thảm lửa liền một dải quét hàng, mép lửa lệch 90 ms mỗi đích, không che đích, đuôi cuộn bay + khói mảnh; _plus than âm ỉ đỏ lại | Lưỡi lửa còn cùng kiểu; dư âm cuối hơi mỏng |
| v6_120_tell / v6_120 / _plus | 8,0 / 8,5 / 9,0 | ~5 | Chuông đồng tiện tròn nhô từ đất sau hàng, hai chốt 3D + dây sét qua vết nứt, ngả – vung – rung, vòng thép torus phóng xuống từng đích, chốt bật văng, chuông vỡ mảnh đồng; _plus chuông khàn, điện thoát khe | Vòng cảnh báo _tell mảnh; mảnh vỡ nhỏ so với chuông |
| v6_001 / _proc | 7,0 / 7,5 | ~5 | Bản in thú mực (tai nhọn, đuôi nét bút, vằn) mọc từ vũng cạnh người tung, dây mực đứt; _proc lỗ ngực, vỡ, nét bút cong 600 px quét tới đích, dòng mực chảy về vũng | Bản in còn phẳng; va chạm _proc chưa có "nổ" thị giác |
| v6_037 / _plus | 8,0 / 8,0 | ~5 | Ba vòng đồng mức vàng tụ, đảo đá cát ba tầng nhô tại chỗ có rễ đá, mặt trời + chùm nắng ấm, vòm lục giác khép từng đồng đội lệch 110 ms, mũi tên DEF, chìm từng tầng; _plus cỏ + dấu cộng HEAL | Đảo ít chuyển động khi đứng; dấu cộng _plus phẳng như icon |

## V6 R4 · L1 tuyệt kỹ (vòng lặp v6-r4, 2026-12-18)

Cùng cách chấm như mục trên (reviewer độc lập, §7, ảnh sau lần sửa cuối ở `docs/animation/vfx3d/v6/r4/*_sheet.jpg`). FPS RTX 3050 60,1, khung chậm nhất ≤ 17 ms.

| Khóa | Tự chấm | R3 | Vòng | Thấy gì | Còn yếu |
|---|---|---|---|---|---|
| v6_040 | 7,5 | ~4,5 | 3 | Dải mực sơn dày chảy tới chân đích, ba lưỡi liềm mực đầu dày đuôi thon quanh đích, bốn nhịp quật mỗi nhịp một vết mực + giọt văng (cú cuối ×2), ấn trăng khuyết có khối viền bạc dựng sau đích rồi nằm xuống sân | Khói mực cú cuối phủ thân đích 1; trăng còn trơn, ít loang mực |
| v6_042 | 7,7 | ~5 | 3 | Bóng nước trong nảy trên vũng, sóng chở bóng qua vòng bọt, mỗi đích một con sóng cuộn đổ trước mặt viền bọt (lệch 108 ms, cú cuối lớn nhất), thấu kính nước phản quang sau-trên đồng đội + mũi tên ACC + giọt MP | Dải sóng 1200 cạnh còn thẳng; kính 2250 xa đồng đội |
| v6_041 / _plus | 7,5 / 7,5 | ~5 | 3 | Dải lụa lửa xoắn lật mặt (cam-vàng / đỏ thẫm) tụ tại chỗ, bung thành cốc cánh lụa 3D 16 cánh nghiêng về camera, lửa chạy dọc mép cánh, cánh đỏ đáp cạnh từng đích + fireBurst (đích 3 ×1,35), tan so le thành mảnh cháy + khói; _plus than dưới đích 1–2, nụ xanh 3 cánh khép trên vai người tung rồi nở + dấu cộng HEAL | Vòng lụa đầu chỉ ~1 vòng; đóa còn hơi dẹt; khói 2700 đặc; cú 1740 nhỏ |
| v6_038 / _plus | 7,5 / **7,4** | ~5 | 3b | Dải trời đêm chàm viền lam/hồng đầu tròn tụ tại chỗ trên hàng địch, sáu hốc sao quầng mềm (cast 3 sáng / plus 6 sáng), chòm sao nối, mỗi địch một phễu dày mũi tròn rót xuống, vòng không gian mảnh trong suốt, sao bay về giọt MP lam trên đội | _plus thiếu 0,1: giọt to che đầu trái dải; đầu dải dưới giọt thô; một khung chậm 66,6 ms chưa rõ nguồn |
| v6_039 | **7,2** | ~5,5 | 3b | Giọt mưa tụ thành cung sáng lõi kem viền lam/hồng mảnh dệt từ giọt, chân cầu sau từng đồng đội, cột quét lệch 110 ms nâng vảy mực, dấu HEAL + mũi tên SPD nhỏ bám thân, mưa bay ngược | CHƯA ĐẠT 7,5 sau 3 vòng + 3b: cung 2900 nhạt lẫn mưa, viền mảnh kém đọc ở cỡ nhỏ — chờ chủ dự án quyết |

## V6 R4 · L2 phối hợp (vòng lặp v6-r4, 2026-12-18)

Cùng cách chấm; skill phối hợp phải đọc rõ hai hệ. FPS RTX 3050 60,1.

| Khóa | Tự chấm | R3 | Vòng | Thấy gì | Còn yếu |
|---|---|---|---|---|---|
| v6_044 / _plus | 7,5 / 7,7 | ~4 | 1 | Rễ cây mọc từ đất dưới hàng địch, đốm lửa leo thân, mỗi đích một đóa 7 cánh cam sơn (SDF mép nhiễu) bung với lưỡi lửa mọc từ lòng hoa, hoa cuối 1,26×; _plus 3 lá độc tím, hoa 1,3×, tàn gấp đôi | Lửa trên rễ chỉ là quầng; rễ thẳng cứng; hoa không rũ trước khi tắt; hoa to chồng nhau ở _plus |
| v6_047 / _plus | 7,8 / 7,8 | ~4 | 2 | Mạch nước phun thành cột nước trong viền trắng sát người tung, ba dòng rót mảnh rơi vào ba chén hoa lathe trắng-hồng treo cạnh từng đồng đội (lệch 110 ms), dây leo nâng chén, dấu HEAL, cột hạ và vũng thấm; _plus cả 3 chén cùng tràn, màn nước ngắn trên từng đồng đội, chồi xanh | Dây leo còn thẳng, cắt chéo thân; dòng rót 1200 nhạt; chồi nằm trên đỉnh đầu |
| v6_048 | 7,6 | ~4,5 | 1 | Giọt dung nham vỏ nứt bay cung lên trên đích rồi nở tại chỗ, tia sét trắng-vàng nhiều nhánh cắt giọt thành ba mảnh (mặt cắt nóng chảy), hai mảnh nhỏ rơi trúng 1640/1850, mảnh nặng rơi 2060 thành quạt lửa sơn + vết cháy + vòng chấn (1,9× nhịp đầu), mưa lửa và tàn bay ngược | Lưỡi lửa trên giọt như vương miện gai; mưa lửa mảnh như kim; quạt cuối thấp dẹt; nền đêm khó thấy |

Xác nhận hình gốc (decision 048): chuông, chốt, đảo, thú mực vẽ bằng code từ hình cơ bản; thú mực được thêm tai nhọn, đuôi nét bút, vằn mực để không gợi nhân vật có sẵn.

## V6 R3 · Chờ duyệt chuyển động

Chủ dự án đánh giá R2 khoảng **5/10**. Mây đi ngang từ phía đồng đội, các hiệu ứng thiếu thời gian để phân biệt tụ lực, thi triển, bùng nổ và giảm dần. [Bản R3](v6/README.md) đã thay nhịp và cách đặt mây. Chưa chấm lại.

## V6 R2 · Điểm tự chấm cũ trong Xưởng ngày 17/12/2026

Các mẫu dưới đây đang chờ duyệt, tách khỏi 134 chiêu đã duyệt. Chấm theo §7 của [chuẩn animation](../../SKILL_ANIMATION_STANDARD.md). Dãy điểm lần lượt là đúng mô tả, dễ đọc, chuyển động, vật liệu và hiệu năng/an toàn. Chấm chuyển động qua các khung tĩnh nên tối đa 1,5. FPS trung bình trên RTX 3050 sau một lượt làm nóng, ba lượt đo. Chi tiết và giới hạn mô phỏng ở [hồ sơ V6](v6/README.md).

| Chiêu · ảnh gốc | Tự chấm | Năm tiêu chí | FPS | Thấy gì | Còn yếu |
|---|---:|---|---:|---|---|
| [039 · Cầu Vồng Qua Mưa](v6/r2/v6_039_sheet.jpg) | 7,5 | 1,5 / 1,5 / 1,5 / 1,5 / 1,5 | 60,1 | Cung tách bảy màu, chân cầu nhấc lên từng ô, mưa rút ngược. Dấu cộng và mũi tên cách nhau 280 ms. | Các dấu sáng chồng nhau khi đội đứng gần. Chưa có thông tin về từng trạng thái bị gỡ. |
| [043 · Bão Điện Đại Dương](v6/r2/v6_043_sheet.jpg) · [tiêu Ướt](v6/r2/v6_043_plus_sheet.jpg) | 8 | 1,5 / 2 / 1,5 / 1,5 / 1,5 | 60,2 | Mây tối, nước dựng hai mép để hở lõi, sét từ bụng mây vào từng ô cách 111 ms. Một vòng điện chỉ xuất hiện ở ô đầu của bản tiêu Ướt. | Các vũng sát nhau, điểm trúng thứ hai khá sáng. Xưởng quy ước ô đầu có Ướt ở nhánh thử. FPS đo nhánh này. |
| [049 · Đại Thụ Hộ Mệnh](v6/r2/v6_049_sheet.jpg) · [gãy rễ](v6/r2/v6_049_proc_sheet.jpg) · [hết hạn](v6/r2/v6_049_plus_sheet.jpg) | 7,5 | 1,5 / 1,5 / 1,5 / 1,5 / 1,5 | 60,2 / 60,1 | Cây mọc sau đội, ba rễ bám ba cung. Một lần chắn tách cung, hết hạn mới rải lá hồi. FPS đo triệu hồi và hết hạn. | Gốc đá còn thô. Các lượt độc lập chưa diễn được số rễ còn lại giữa hai lượt. |
| [075 · Mưa Ngược Đáy Giếng](v6/r2/v6_075_sheet.jpg) | 7 | 1,5 / 1,5 / 1,5 / 1 / 1,5 | 60,4 | Gợn co vào tâm giếng, giọt vọt lên riêng ở ba ô, cặn tối rơi trễ. | Màu mực lấn sắc nước, giọt hơi dày ở chân giếng. |
| [117 · Biển Treo Ngược](v6/r2/v6_117_sheet.jpg) | 7,5 | 1,5 / 2 / 1,5 / 1,5 / 1 | 60,0 | Mép biển chảy ngược phía trên, cặn đen và bọt trắng, cột đổ từng ô rồi rút. | Cột đặc khi đi qua mặt. Khung chậm nhất 33,3 ms. Nhánh có khiên mới giả lập theo cả hàng. |
| [128 · Mưa Chông Thép](v6/r2/v6_128_sheet.jpg) | 7 | 1,5 / 1,5 / 1,5 / 1 / 1,5 | 60,2 | Bốn lần nhả theo thứ tự A, B, C, A. Tấm ảnh giữ đủ bốn cú chạm. | Điểm lóe còn gắt, chông trên ray sát nhau. Chưa kiểm trường hợp một ô gục giữa chuỗi trong trận thật. |
| [035 · Chia Bữa](v6/r2/v6_035_sheet.jpg) | 7,5 | 1,5 / 1,5 / 1,5 / 1,5 / 1,5 | 60,4 | Lá võng theo sức nặng của giọt, giọt chính tách trước rồi mới đến các ô khác. | Khó phân biệt hai giọt nhỏ khi chúng đi cùng hướng. |
| [038 · Chòm Sao Lạc Nhịp](v6/r2/v6_038_plus_sheet.jpg) | 7,5 | 1,5 / 1,5 / 1,5 / 1,5 / 1,5 | 60,2 | Sáu sao rỗng nổi trên mép khe. Nhánh mẫu thắp ba sao, thu về giọt đầu dải. | Mảnh vụn ở điểm chia đường còn tụ dày. Số huy hiệu được mô phỏng. |
| [041 · Lụa Lửa Khai Hoa](v6/r2/v6_041_plus_sheet.jpg) | 8 | 1,5 / 2 / 1,5 / 1,5 / 1,5 | 60,1 | Mười nếp lụa có lõi nóng, từng đầu cánh bén lửa lệch pha, nhánh than quay về ô nguồn. | Đuôi lửa dễ nhập vào cánh hoa trên ô sát nhất. |
| [042 · Rạp Xiếc Thủy Triều](v6/r2/v6_042_sheet.jpg) | 7,5 | 1,5 / 1,5 / 1,5 / 1,5 / 1,5 | 60,2 | Bóng có phản quang, ba vòng bọt, ba điểm đổ nước. Thấu kính và vạch ngắm xuất hiện cuối lượt. | Vòng bọt xa bị chìm trước nền sáng. Xem thấu kính rõ hơn ở 2.852 ms trong bản chạy. |
| [071 · Vườn Chuông Trái Mùa](v6/r2/v6_071_sheet.jpg) | 7,5 | 1,5 / 1,5 / 1,5 / 1,5 / 1,5 | 60,2 | Ba cuống cong, nụ rủ có gân, phấn tách khỏi mỗi miệng chuông. | Mép các nụ sát nhau. Mới có trường hợp còn cả ba hoặc mất hết. |
| [088 · Kim Chỉ Bão](v6/r2/v6_088_sheet.jpg) | 7 | 1 / 1,5 / 1,5 / 1,5 / 1,5 | 58,7–60,3 | Kim kim loại quay theo nấc trong vòng có vạch, phóng khỏi trục cùng điện phân nhánh. | Một khung 133,4 ms ở lượt đo đầu, đo lại chậm nhất 16,8 ms. Tia dò hiện quanh trục, chưa lần lượt quét hết đội hình. |
| [102 · Thánh Đường Không Bóng](v6/r2/v6_102_sheet.jpg) | 7,5 | 1,5 / 2 / 1,5 / 1,5 / 1 | 60,3 | Mười một ô kính ghép thành mái, ba mảnh tối rời vòm đến các ô theo thứ tự. | Vệt phản chiếu mờ sớm, chưa kiểm đủ các cách sắp đội hình. |

Kinh nghiệm kiểm hình R2

- Mặt phẳng của cột sáng và tia sáng có thể hiện thành mảng trắng chữ nhật khi khử răng cưa lấy mẫu ngoài mép UV. Giới hạn đầu vào của phép lũy thừa phân số trước khi cộng sáng.
- Giữ khung trúng cuối khi lịch có bốn nhịp. Ưu tiên bỏ khung dư âm trung gian.
- So ảnh cùng mốc và xem vùng trúng ở tỉ lệ gốc trước khi chấm. Bảng thu nhỏ chỉ giúp phát hiện chiêu mất hình hoặc che sai ô.

## V6 vào game (quyết định 111, 2026-12-26)

Agent tự chấm trên bảng ảnh 6 khung mỗi chiêu sau lần chỉnh cuối; chưa có reviewer độc lập, chưa có điểm của chủ dự án. Các khóa R4 giữ điểm đã chấm ở trên. Dưới 7 là chiêu còn nên vẽ lại.

| Skill | Khóa | Điểm | Còn yếu |
|---|---|---|---|
| `skill_dm_shadow_double` Phân Thân Bóng Đêm | `v6_001` | 7 | — |
| `skill_dm_night_feast` Dạ Yến | `v6_002` | 7 | — |
| `skill_ld_triple_seal` Ấn Tam Lôi | `v6_003` | 7,5 | — |
| `skill_ld_stored_charge` Tích Điện | `v6_004` | 7 | — |
| `skill_hg_fire_carpet` Thảm Lửa Cuộn | `v6_005` | 9 | — |
| `skill_tg_overdrive` Quá Tải | `v6_006` | 6,5 | — |
| `skill_tg_spiked_mail` Giáp Gai | `v6_007` | 7,5 | — |
| `skill_mm_photosynthesis` Quang Hợp | `v6_008` | 6,5 | — |
| `skill_mm_thorn_bed` Luống Gai Ngầm | `v6_009` | 7,5 | — |
| `skill_hg_sleeping_ember` Hạt Lửa Ngủ | `v6_010` | 7 | — |
| `skill_tg_twin_guard` Ấn Chắn Đôi | `v6_011` | 6,5 | — |
| `skill_nh_treasure_hook` Vớt Kho Báu | `v6_012` | 7,5 | — |
| `skill_hg_silk_dance` Vũ Điệu Lụa Lửa | `v6_013` | 7,5 | — |
| `skill_mm_spike_ball` Cầu Gai Độc | `v6_014` | 7,5 | — |
| `skill_nh_wave_wall` Vách Sóng | `v6_015` | 7,5 | — |
| `skill_qs_reef_ring` Vành Rạn Giữ Chân | `v6_016` | 7,5 | — |
| `skill_hg_tiny_furnace` Miệng Lò Tí Hon | `v6_017` | 7 | — |
| `skill_nh_double_wave` Vỗ Sóng Đôi | `v6_018` | 7,5 | — |
| `skill_mm_thorn_picker` Nhặt Gai Độc | `v6_019` | 6,5 | — |
| `skill_qs_stepped_dome` Vòm Đá Xếp Bậc | `v6_020` | 6,5 | vòm đất đục, dễ che bạn |
| `skill_ld_pass_spark` Chuyền Chớp | `v6_021` | 6,5 | tia chớp chuyền ở trên đầu, mảnh |
| `skill_tg_anchor_lock` Khóa Neo | `v6_022` | 7,5 | — |
| `skill_dm_ink_print` Bản In Mực | `v6_023` | 7,5 | — |
| `skill_qt_dawn_bell` Chuông Báo Bình Minh | `v6_024` | 7,5 | — |
| `skill_cl_rage_pedestal` Đế Khiên Tích Nộ | `v6_025` | 7 | — |
| `skill_cl_riposte_vow` Thế Thủ Phản Công | `v6_026` | 6,5 | vành khuyên và lưỡi liềm trơn |
| `skill_cl_break_ranks` Phá Vòng Vây | `v6_027` | 7 | — |
| `skill_cl_rendezvous` Điểm Hẹn | `v6_028` | 6,5 | — |
| `skill_cl_change_step` Đổi Đà | `v6_029` | 7 | — |
| `skill_cl_slip_through` Lách Qua Kẽ Hở | `v6_030` | 7 | — |
| `skill_cl_timed_seed` Hạt Phép Hẹn Giờ | `v6_031` | 6,5 | — |
| `skill_cl_colour_mirror` Gương Đổi Sắc | `v6_032` | 6,5 | gương nhỏ |
| `skill_cl_unpick` Rút Chỉ Phép | `v6_033` | 6,5 | — |
| `skill_cl_call_back` Gọi Bạn Trở Về | `v6_034` | 7 | — |
| `skill_cl_share_meal` Chia Bữa | `v6_035` | 7 | — |
| `skill_cl_night_lamp` Đèn Trông Đêm | `v6_036` | 6,5 | đèn nhỏ, mờ |
| `skill_ult_dawn_island` Đảo Đón Bình Minh | `v6_037` | 8 | — |
| `skill_ult_offbeat_stars` Chòm Sao Lạc Nhịp | `v6_038` | 7,5 | — |
| `skill_ult_rain_rainbow` Cầu Vồng Qua Mưa | `v6_039` | 7,2 | — |
| `skill_ult_night_ink` Ấn Mực Đêm | `v6_040` | 7,5 | — |
| `skill_ult_silk_bloom` Lụa Lửa Khai Hoa | `v6_041` | 7,5 | — |
| `skill_ult_tide_circus` Rạp Xiếc Thủy Triều | `v6_042` | 7,7 | — |
| `skill_ult_ocean_storm` Bão Điện Đại Dương | `v6_043` | 8 | — |
| `skill_ult_burning_garden` Rừng Hoa Rực Cháy | `v6_044` | 7,5 | — |
| `skill_ult_bronze_citadel` Thành Đồng Bất Diệt | `v6_045` | 7 | — |
| `skill_ult_sun_moon` Nhật Nguyệt Giao Hòa | `v6_046` | 7 | — |
| `skill_ult_life_spring` Suối Nguồn Sự Sống | `v6_047` | 7,8 | — |
| `skill_ult_thunder_rain` Thiên Lôi Hỏa Vũ | `v6_048` | 7,6 | — |
| `skill_ult_guardian_tree` Đại Thụ Hộ Mệnh | `v6_049` | 7 | — |
| `skill_ult_waking_galaxy` Ngân Hà Thức Giấc | `v6_050` | 6,5 | sao tám cánh phẳng, yếu nhất trong nhóm Tuyệt kỹ |
| `skill_e_echo_wave` Sóng Hồi Âm | `v6_051` | 7,5 | — |
| `skill_e_ash_path` Tàn Tro Mở Lối | `v6_052` | 7 | — |
| `skill_e_split_chestnut` Hạt Dẻ Chia Đôi | `v6_053` | 7 | — |
| `skill_e_slack_thunder` Dây Sấm Chùng | `v6_054` | 7,5 | — |
| `skill_e_paving_stone` Đá Lót Đường | `v6_055` | 6,5 | — |
| `skill_e_offbeat_clamp` Kẹp Đồng Lệch Nhịp | `v6_056` | 7 | — |
| `skill_e_gap_lamp` Đèn Soi Khe Hở | `v6_057` | 7 | — |
| `skill_e_ink_smother` Mực Che Tàn Lửa | `v6_058` | 7 | — |
| `skill_e_small_void` Khoảng Trống Nhỏ | `v6_059` | 6,5 | mảnh tối phẳng |
| `skill_e_rain_bubble` Bong Bóng Giữ Mưa | `v6_060` | 7,5 | — |
| `skill_e_twin_wick` Bấc Lửa Hai Đầu | `v6_061` | 7 | — |
| `skill_e_sweet_roots` Rễ Chia Ngọt | `v6_062` | 6,5 | — |
| `skill_e_lightning_rod` Cột Thu Lôi | `v6_063` | 6,5 | chỉ một tia dựng |
| `skill_e_thin_strata` Địa Tầng Mỏng | `v6_064` | 6,5 | đá phẳng màu đất |
| `skill_e_hollow_bell` Chuông Đồng Rỗng | `v6_065` | 7,5 | — |
| `skill_e_dawn_glass` Kính Hứng Ban Mai | `v6_066` | 6,5 | — |
| `skill_e_fading_lamp` Đèn Mực Tắt Dần | `v6_067` | 7 | — |
| `skill_e_broken_ring` Vòng Khuyết Năng Lượng | `v6_068` | 6,5 | — |
| `skill_e_three_gates` Đập Nước Ba Cửa | `v6_069` | 7,5 | — |
| `skill_e_star_kiln` Lò Sao Rạn Vỏ | `v6_070` | 7,5 | — |
| `skill_e_bell_garden` Vườn Chuông Trái Mùa | `v6_071` | 6,5 | — |
| `skill_e_lightning_scales` Bàn Cân Sét | `v6_072` | 6,5 | cân ở sát mép trên |
| `skill_e_skewed_eclipse` Nhật Thực Lệch Pha | `v6_073` | 7,5 | — |
| `skill_e_paired_rift` Khe Nứt Ghép Đôi | `v6_074` | 7 | — |
| `skill_e_rising_well` Mưa Ngược Đáy Giếng | `v6_075` | 7,5 | — |
| `skill_e_salt_crack` Muối Trong Vết Nứt | `v6_076` | 7,5 | — |
| `skill_e_puddle_face` Vũng Nước Mượn Mặt | `v6_077` | 7 | — |
| `skill_e_buried_sound` Triều Chôn Tiếng | `v6_078` | 7,5 | — |
| `skill_e_hungry_coal` Than Đói | `v6_079` | 7,5 | — |
| `skill_e_ash_choke` Tro Bít Lò | `v6_080` | 7 | — |
| `skill_e_fire_debt` Nợ Lửa | `v6_081` | 7,5 | — |
| `skill_e_dying_lantern` Lồng Đèn Tàn Bấc | `v6_082` | 7,5 | — |
| `skill_e_buried_bloom` Hoa Nở Dưới Đất | `v6_083` | 6,5 | — |
| `skill_e_shield_thorns` Gai Mọc Trong Khiên | `v6_084` | 6,5 | — |
| `skill_e_faded_mushrooms` Rừng Nấm Tắt Màu | `v6_085` | 6,5 | — |
| `skill_e_hollow_cocoon` Kén Rỗng | `v6_086` | 6,5 | — |
| `skill_e_silent_thunder` Sấm Mất Tiếng | `v6_087` | 7,5 | — |
| `skill_e_storm_needle` Kim Chỉ Bão | `v6_088` | 7,5 | — |
| `skill_e_leaking_net` Lưới Điện Rò | `v6_089` | 7,5 | — |
| `skill_e_stolen_thunder` Đánh Cắp Tiếng Sấm | `v6_090` | 7,5 | — |
| `skill_e_bottomless_sink` Hố Sụt Không Đáy | `v6_091` | 7 | — |
| `skill_e_fossil_dust` Bụi Hóa Thạch | `v6_092` | 7,5 | — |
| `skill_e_stone_tomb` Nấm Mồ Của Đá | `v6_093` | 6,5 | — |
| `skill_e_retreating_steps` Bậc Đá Lùi | `v6_094` | 6,5 | bậc đá phẳng |
| `skill_e_rust_nail` Đinh Rỉ Nở Hoa | `v6_095` | 6,5 | đinh nhỏ |
| `skill_e_broken_saw` Lưỡi Cưa Mất Răng | `v6_096` | 7 | — |
| `skill_e_rust_mail` Giáp Khâu Chỉ Gỉ | `v6_097` | 7,5 | — |
| `skill_e_oath_chain` Xích Giữ Lời Thề | `v6_098` | 6,5 | — |
| `skill_e_hollow_sunbeam` Tia Nắng Rỗng Lõi | `v6_099` | 7,5 | — |
| `skill_e_late_dawn` Bình Minh Sai Hẹn | `v6_100` | 7,5 | — |
| `skill_e_chipped_halo` Hào Quang Sứt Mép | `v6_101` | 6,5 | — |
| `skill_e_shadowless_hall` Thánh Đường Không Bóng | `v6_102` | 7 | — |
| `skill_e_late_shadow` Bóng Đổ Muộn | `v6_103` | 7 | — |
| `skill_e_borrowed_dream` Mộng Đen Mượn Chỗ | `v6_104` | 7 | — |
| `skill_e_lamp_eating_night` Màn Đêm Ăn Đèn | `v6_105` | 7 | — |
| `skill_e_ownerless_veil` Tấm Màn Không Chủ | `v6_106` | 7 | — |
| `skill_e_space_knot` Nút Thắt Không Gian | `v6_107` | 7,5 | — |
| `skill_e_forgotten_echo` Tiếng Vọng Bỏ Quên | `v6_108` | 7 | — |
| `skill_e_empty_beat` Chỗ Trống Giữa Hai Nhịp | `v6_109` | 6,5 | vòng tối đơn |
| `skill_e_bottomless_jar` Đáy Bình Không Đầy | `v6_110` | 6,5 | — |
| `skill_e_salt_reef` Rạn Muối Trổ Gai | `v6_111` | 6,5 | — |
| `skill_e_iron_rain` Mưa Sắt Hóa Than | `v6_112` | 7,5 | — |
| `skill_e_fog_lightning` Đèn Sét Trong Sương | `v6_113` | 7,5 | — |
| `skill_e_gem_mud` Bùn Nuốt Ánh Ngọc | `v6_114` | 7 | — |
| `skill_e_void_vine` Dây Leo Cắm Vào Hư Vô | `v6_115` | 6,5 | — |
| `skill_e_moon_mirror` Gương Sắt Mặt Trăng | `v6_116` | 7 | — |
| `skill_e_hanging_sea` Biển Treo Ngược | `v6_117` | 7,5 | — |
| `skill_e_cold_fire` Đêm Cháy Lạnh | `v6_118` | 7,5 | — |
| `skill_e_upturned_roots` Rừng Rễ Ngược | `v6_119` | 7,5 | — |
| `skill_e_cracked_bell` Đại Hồng Chung Rạn Vỡ | `v6_120` | 8 | — |
| `skill_e_shadow_chapel` Nhà Nguyện Của Bóng Rỗng | `v6_121` | 6,5 | — |
| `skill_e_sky_rift` Khe Trời Nuốt Tên | `v6_122` | 7 | — |
