# Sobi World · Audit kỹ thuật chuyển động sinh vật

**Phạm vi** · Working tree `ui-popup-standard`, HEAD `6efa9dcc`, ngày 01/12/2026. Game desktop offline và bản chạy Vite của cùng mã nguồn. Báo cáo đối chiếu code, manifest, ảnh raster gốc và capture bằng Chrome/Playwright. Save dùng trong capture do bot tạo trong thư mục tạm riêng. Thư mục ảnh cũ ở gốc `audit_screenshots/` đã tồn tại trước audit; các bằng chứng mới nằm trong `audit_screenshots/creatures/`. Các kích thước tính theo design px trừ khi ghi texture px, screen px hoặc tile. Tốc độ và pha có thể đổi theo instance, loại đòn, lựa chọn Giảm chuyển động và chất lượng diorama.

[Combat](#5-a--hành-động-combat-adventure) · [Locomotion](#6-b--locomotion-ngoài-thế-giới-và-tương-tác) · [Ảnh](#8-ảnh-và-phương-pháp) · [Danh mục theo ID](#21-danh-mục-theo-từng-giống-loài-và-art-id) · [Trích mã nguồn](#101-trích-nguyên-văn-mã-chạy)

## 1. Bối cảnh và vòng lặp

- TypeScript, Vite và Phaser 3.90; Electron + electron-builder đóng gói Windows NSIS. Phaser `AUTO` ưu tiên WebGL và có Canvas fallback. DOM dựng HUD, dialog, bảng tên và nút chọn trong trận. Diorama Adventure dùng Three.js WebGL trên canvas riêng, với ảnh sinh vật trên card; VFX combat có lớp Three.js riêng. Các texture phụ như bóng, một số FX và fallback được sinh bằng Canvas 2D/Graphics. Tên script và phiên bản ở `package.json`; cửa sổ và đường nạp renderer ở `electron/main.ts`.
- Farm, Garden, Cloud, Aquarium và khung thiết kế Adventure 1600×900; Sảnh 1932×900; Adventure map có kích thước theo ô 40 px tại từng bản đồ. `ResizeObserver` gọi resize canvas theo `.app__stage`; camera fit design frame bằng zoom đồng nhất và căn tâm. Một số backdrop cover để lấp viewport. Combat đo feet và kích thước unit từ DOM theo page px. Diorama đổi design px sang world unit theo `1 tile = 1`.
- Phaser mặc định chạy `requestAnimationFrame`; `forceSetTimeOut` là nhánh engine tùy chọn. Logic Walker, bơi, bướm và chim dùng delta; Phaser tween dùng thời gian. Adventure classic có một ngoại lệ trang trí di chuyển theo `speed/60` trong `mapDepth.ts` (mây), còn animation sinh vật được audit chạy bằng thời gian. Combat `BattleScene.update()` đọc `performance.now()`, tính `dt` tối đa 50 ms, trừ thời gian đã mất do slow motion và có clock riêng cho puppet dừng khi hit stop. Quy trình chụp chủ động bước game 60 Hz; **CHƯA CÓ** benchmark FPS Electron trong audit này.
- Phaser `antialias=true`, `roundPixels=false`, `pixelArt=false` theo default của engine. Có rounding có chủ ý trong Walker classic bằng `round(v × zoom)/zoom` trước bob và scale. Rounding này có thể làm thân đứng vài frame rồi tiến 1 screen px ở tốc độ thấp. GroundPainter tắt smoothing khi dựng texture đất Sảnh rồi bật cho pass phóng thu; cờ đó thuộc context vẽ texture. Diorama dùng transform float, renderer và sampler của Three.js.
- Hai hệ có input và clock khác nhau. Combat chạy `BattleScene → poseOf/perfOf → Puppet/Performer` hoặc `BattleUnits` fallback. Farm dùng `PigBrain → PigMover → PigSprite`, Aquarium dùng `Swimmer → FishBody`, Adventure ngoài trận dùng `Walker` và renderer classic/diorama. Có chia sẻ một phần toán chuyển ảnh (`loopFrameAt`), ảnh nguồn, Phaser và primitive đồ họa.

## 2. Đối tượng và nơi xuất hiện

Danh sách từng giống heo, loài Aquarium, quái và NPC nằm ở mục 2.1. `identityOf` chỉ cho 20 ID giống heo và 2 ID cá khai báo trong `lineages.json` làm fighter, sau đó phải đủ điều kiện chuyển mục đích và lên đội. Danh sách `enemies.json` có 33 ID quái, có thể dùng chung art. Pha đổi hình có hai art bổ sung: `enemy_old_treant_p2`, `enemy_magma_drake_p2`.

| Tên hoặc nhóm | Xuất hiện | Di chuyển ngoài trận | Combat | Hệ hình |
| --- | --- | --- | --- | --- |
| So, Bi | Adventure map, giao diện chọn người dẫn đội | Có, người dùng điều khiển | CHƯA CÓ | S · 4 hướng, mỗi hướng 3 ảnh |
| Heo nuôi và giống heo chiến | Farm, đội Adventure nếu đủ điều kiện | Có, tự đi Farm hoặc theo trail | Theo từng giống | P · một PNG động tác thân; R/F trong trận |
| Sinh vật Aquarium | Aquarium; Betta và Cá Nóc có thể vào đội | Có, bơi, hai hướng ngang | Theo từng loài | Q · Rope/Image; T · rùa cutout; R trong trận nếu có |
| Quái, mimic, trùm | Bản đồ Adventure, encounter, Rift | Đứng ở tọa độ định sẵn; 2D thở, diorama có nhún/quay tại chỗ | Có | M · art map; R hoặc F trong trận |
| Gà, vịt | Garden | Có, chạy dọc đường bao | CHƯA CÓ | D · PNG trang trí từ bộ prop động vật |
| Cừu trang trí | Sảnh | Thở tại chỗ | CHƯA CÓ | D · một PNG |
| Sáu biến thể màu bướm | Sảnh | Có, bay vòng vùng vườn | CHƯA CÓ | D · một PNG mỗi màu |
| Chim mây, sâu bướm | Cloud | Có, chim bay bắt sâu; sâu nhích tại chỗ | CHƯA CÓ | D · PNG frame/prop, có fallback procedural |
| NPC các khu và khách lữ hành | HUD/dialog và khách trên Adventure map | CHƯA CÓ AI đi; khách đứng tại điểm đặt | CHƯA CÓ | N · portrait hoặc map prop |
| 9 Thủ hộ | Chân dung/Dòng Adventure và icon/cue liên quan | CHƯA CÓ locomotion | CHƯA CÓ unit chiến đấu mang ID portrait | N · PNG; VFX skill có lớp riêng |
| Chim xa, bướm, đom đóm, cá bạc | Adventure diorama, tùy bản đồ/giờ | Có, bay hoặc nhảy ambient | CHƯA CÓ | Procedural texture cho chim/cá/đom đóm; bướm dùng `prop_butterfly_red` |
| Drone Garden/Cloud | Garden, Cloud | Có, bay khi bón phân | CHƯA CÓ | D · prop máy, ghi vì có chuyển động chung với fauna |

## 3. Hình ảnh và hướng nhìn

- **P, S** · Farm dùng ảnh heo nguyên thân, đổi texture ngủ/thức khi trạng thái phù hợp. Heo chạy bằng ảnh cùng thân, có `flipX` theo x. So/Bi dùng 12 PNG rời mỗi nhân vật (`up/down/left/right` × `idle/walk1/walk2`), rẽ ngang dùng file hướng riêng. Ảnh follower lấy art cơ sở của roster, lật ngang và bob. Asset hiển thị trong battle có thể là một bộ hoàn toàn khác dù chung art ID logic.
- **Q, T** · Aquarium dùng body PNG gốc và 14 Rope points. Có ba ảnh bơi Betta từ một bộ pose, vào WebGL dùng hai dải để crossfade. Rùa biển sử dụng chính PNG 192×120, code cắt 3 vây và thân thành atlas Canvas 308×120. Octopus Aquarium là `fish_octopus`; rig `octopus` là ID khác, không nối vào `lineages.fish` hoặc reader `FishBody`. Cá Nóc/Betta có rig combat riêng, không dùng làm skeleton bể.
- **M, R, F** · Quái map dùng một art quái nguyên thân (hoặc rương giả khi ngụy trang). Trận tra `cb_<art>_<pose>`, tùy trường hợp có `<art>_hurt` rồi idle/base; khi đủ texture rig thì dùng Puppet. Hai bên dùng ảnh định hướng vào giữa, mặc định nguyên bản phải, địch mirror, cấu hình `facing` có thể đổi. Không có bộ 4/8 hướng cho unit combat.
- **Nguồn tạo ảnh** · Tài liệu dự án ghi art Gemini theo batch; các pose combat là key pose PNG cắt, cân chỉnh rồi nhập. Xác nhận từ dữ liệu `skin_…` và tool trong `scripts/rig/` cho biết một pose toàn thân là một texture; không có bằng chứng từng bone được AI sinh độc lập. Slot mặt, chain strip và các ảnh còn trên đĩa cần kiểm tra kết nối JSON trước khi tính là mảnh hiển thị. Procedural Canvas/Graphics dùng cho bóng/FX và vài fallback, có ví dụ rõ là cá rùa và sâu Cloud. Nguồn từng PNG không có metadata bắt buộc; mục 3.1 đo file được tham chiếu, không suy nguồn từ pixel.
- **Texture procedural ngoài trận** · Chim xa `birdTexture()` 64×32 px, silhouette `#2B2F36`. Cá bạc ở thác 64×32 px, thân `#9FB7C4`, bụng `#E6F2F6`, đuôi `#7FA0B0`, mắt bán kính 2 px màu `#10202A`. Đom đóm dùng blob radial 64×64 px với additive tint `(2,2; 2,0; 0,75)` trong Three.js. Ba texture được sinh lúc chạy, không có dung lượng file nguồn hoặc stroke riêng. Bướm diorama dùng lại PNG đỏ đã có trong bảng.
- **Màu, viền và ánh sáng** · Ảnh raster có màu pha từ shading và antialias, không có stroke width/lighting vector khai báo. Bảng 3.1 ghi palette đo được và proxy bề dày viền tối theo từng file, có ngưỡng và cỡ mẫu. Khác màu giữa các pose trong bảng có thể đi kèm thay đổi vùng nhìn thấy do tư thế. **CHƯA CÓ** phép đo thủ công hướng ánh sáng hoặc kiểm tra khớp viền tại từng mảnh của mọi bộ pose. Diorama còn thêm lighting shader của cảnh lên PNG.

## 4. Rig và pivot

Puppet dùng cây cha–con thực trong `solve`: lấy hiệu giữa bind của con và cha rồi áp transform cha để tính world. Các Image/Rope sau khi solve cùng là con trực tiếp của Phaser Container, z theo draw list; mirror đổi dấu scale của Container, không hoán đổi z chân trước/sau. Với phần cắt riêng, pivot tính từ `(bone.at − box.xy)/box.wh`, không mặc định tâm. Mục 4.1 ghi mọi bone, chain và pose texture cùng tọa độ; đúng khớp giải phẫu phải xem từng ảnh debug. Với mesh, một pose là một body bitmap; xương điều khiển các vùng `poly` có weight và soft edges. Một số bone/tracks không có part hiển thị riêng. Nếu vùng không bind vào bone và không có part theo bone, chuyển động track đó không dịch pixel của skin. Khi WebGL thiếu, `SkinView` dựng Image thay mesh và vẫn chuyển pose/fade; chain render fallback bằng một Image nếu có texture.

**Rùa Aquarium** · Bốn image trong cùng Container. Z tăng theo thứ tự dưới đây. Các cut/mask có phần chồng gốc vây được thân che. Gốc Container là tâm ảnh nguồn `(96,60)`; mirror lật cả container, thứ tự giữ nguyên. Tay vây có pivot ở gốc, thân dùng tâm.

| Mảnh | Kích thước | Pivot trong ảnh cắt | Cha | Vị trí gắn cục bộ | z |
| --- | --- | --- | --- | --- | --- |
| Rear | 50×31 | 35,9 | root | −52,4 | 0 |
| Far-front | 34×51 | 18,7 | root | 45,−5 | 1 |
| Near-front | 54×65 | 33,8 | root | 14,0 | 2 |
| Body | 192×120 | 96,60 | root | 0,0 | 3 |

Registry có 48 rig, 47 có map pose cho skin và `octopus` có một skin + slot mouth/chain dữ liệu. Một mesh liền che khe theo chính ảnh và vùng weight; overlap của từng cutout/slot riêng **CHƯA CÓ** kiểm tra thủ công toàn bộ. Farm, Garden, Sảnh, NPC, So/Bi và quái map dùng ảnh nguyên thân; pivot debug cho nhóm ảnh tĩnh là origin đo ở khung export, khác runtime origin được mô tả ở mục 6. Debug rig hiển thị box bind texture và điểm bone solved; box bind không phải biên chính xác của mesh đã deform.

## 5. A · Hành động combat Adventure

Mục 5.1 lập trạng thái theo từng art và bảng giá trị clip. Pipeline chạy hai lớp cùng lúc: `poseOf` tính root position, rotation, squash, tint, brightness, alpha và độ cao bóng từ timeline; `perfOf` chọn clip rig theo `reaction` ưu tiên, `beat`, `posture` rồi `idle`. `altOf` thử `skill_<id>`, `g_<gesture>`. Rig nhân giảm ảnh hưởng `rot`/squash của root theo `feel.root`; dx/dy vẫn mang toàn unit. Nếu không có rig hoặc texture chưa sẵn thì dùng ảnh fallback; tại đây fallback có thể đổi nguyên ảnh ngay khi cửa sổ posture đổi.

| Trạng thái | Hành vi thực thi chung |
| --- | --- |
| Idle/chờ lượt | Body `cyc=sin(2π(now/idleMs+phase))`, `sx=1−0,012cyc`, `sy=1+breathe·cyc`, `dy=bob·cyc`; aquatic `rot=1,5°·cyc`. Profile quadruped 2200 ms/0 px/2,8%, aquatic 2600/3/2,8%, flyer 1400/7/2,8%, floater 3000/5/2,8%, sprout 1800/0/2,8%, heavy 3200/0/1,8%; HP thấp giảm chu kỳ còn 60%. Idle thêm sway x ±3 px/2600 ms và twitch 500 ms, biên ±3° theo ID. Rig còn breath riêng, fidget 5200–10400 ms, spring, wave theo data. Marker chỉ hiện khi chưa phát step và có unit active. |
| Attack và lao tới | Melee chuẩn release/impact/end 220/330/620 ms từ profile, timeline còn có padding (capture đo end 650 ms). Anticipation lùi 26 px, hạ 5 px, root ±5°, sx +10%, sy −11% theo `easeOutBack` / `easeOut`. Dash tiến theo reach giữa feet trừ 0,32×bề ngang mỗi unit, lên cung 26 px với `sin(πgo)`, tăng sx tới 1,20, sy tới 0,87, rot tới 10°. Impact có đẩy thêm tối đa 7 px theo punch, root sx +20%, sy −18% trước hệ số rig. **CHƯA CÓ** foot plant/IK hay walk cycle khóa theo quãng đường dash. |
| Quay về, slam, script | Giữ 60 ms sau impact trước khi tiến pha về, cung về 18 px, `settle` overshoot; gần về nền có thêm landing sx +6%, sy −8%. Slam chạy cung tới khoảng 42 px ở cực đại theo `90(sin(πgo/2)−go²)`, sau đó squash tới −14% sy/+12% sx. `actor_moves` có dash, jump, lunge, roll 720°, vanish/appear, hover, sideways, recoil, pose ép; có thể thay cơ chế mặc định từng skill. Script `walk_sideways` nhún nguyên khối 4 px, không stride chân. |
| Cast | Projectile 260/520/760 ms, burst 300/440/720, aura 240/360/640, ultimate 420/640/1000, slam 260/380/680 là release/impact/end gốc. Skill có thể override. Vòng phép nâng 8 px hoặc 26 px với ultimate, brightness lên tới +25%; phần cast giữ sáng tới +35%. Track cast bằng keyframe theo body hoặc clip gesture theo rig và cue; mỗi scale/rotation cụ thể nằm trong `castTracks.ts`/rig và script. |
| Hurt/KO | Hurt thường 520 ms, heavy 700, crit 780; recoil ngang đỉnh 24/42/54 px và xoay 10/17/22°, cộng rung tối đa 3/3/5 px, sx +5%, sy −7/−7/−12%. Recoil bật trong 16% đầu rồi damped return, `bump` hồi transform; heavy/crit có thêm nhấc tới 10 px nhân envelope. KO 640 ms, root +10 px y, −14° theo phe, sy giảm 14%, chuyển xám; enemy alpha về 0, ally về 0,5; posture KO sau 20% của cửa sổ. Đây là KO trình bày, `defeat` là sự kiện game. |
| Victory/guard | Victory cue theo sự kiện win về phía ally; clip/asset cụ thể ở mục 5.1. Guard root `sin(πk)`, dx lùi 6 px, sy giảm 8%, sx tăng 6%; rig thử `guard`, khi thiếu dùng `idle`. Freeze bỏ bob/rotation và đưa scale về 1; Stun lắc với `sin(t/45)·8°` ở step. |

**Pha và blend** · Hơi thở và fidget lệch theo hash, các keyframe trong clip có timestamp riêng. Spring nhận nudge từ chuyển động root, tạo follow-through có giới hạn theo `max` từng bone. Mesh pose crossfade riêng và dùng cùng world bones ở hai texture trong lúc fade. Chuyển clip crossfade từ pose frame vừa chạy, thời gian `clip.fade / tempo`; time warp chốt `release/contact/end` theo beat. Ảnh khuôn mặt được giữ đến key tiếp theo; đó là thay rời rạc. Ghost dùng lại rest-box của ảnh pose đối với skin, vì vậy ghost không bảo toàn biến dạng mesh tại từng frame. Nhịp root, chân và hình silhouette phát sinh từ ba nguồn thời gian khác nhau, có khả năng lệch cảm giác dù mốc hit đã được warp. Chi tiết easing và các điểm snap ở mục 7.

## 6. B · Locomotion ngoài thế giới và tương tác

### So/Bi và đội Adventure

- Input tương ứng phím hoặc gamepad thành trục x/y, chuẩn hóa đường chéo. `v += (wish−v)(1−exp(−dt/τ))` với τ tăng tốc 70 ms, nhả 55 ms. Hạ vận tốc về 0 dưới 4% khi nhả; tông tường có thể về 0 ngay khi không tiến được. Tốc độ đang dùng 260 px/s từ `adventure/balance.json`; **CHƯA CÓ** sprint. Collision kiểm riêng X/Y với bước con tối đa 6 px, cap `dt=100 ms`, trượt dọc tường. Tọa độ map giữ float.
- Classic dùng `walk1 → idle → walk2 → idle`; 2 ảnh chân khác nhau cộng một ảnh idle lặp; `fps=clamp(speed/30,5,14)`, ở full speed ≈8,67 fps, khoảng **462 ms** một chu kỳ 4 frame. `steps=frames/2`, lift `5|sin(π·steps)|` px, sy từ 0,96 tới 1, rot ±1,5° ngang/±3° dọc. Dừng reset frame về idle ngay, squash đứng phục hồi 90 ms. Hướng thẳng đổi texture ngay khi nhận input, trước lúc vận tốc đảo dấu; hướng chéo giữ đến 120 ms. Chân khớp ở mức stride giả định 30 px mỗi frame, **CHƯA CÓ** đo vị trí chân chạm đất/IK; floor 5 fps, đụng tường, đảo hướng và đổi texture còn khả năng trượt.
- Classic shadow nền radial 64×64, hiển thị ellipse cao 28% chiều rộng, hệ số co/alpha `max(0,6,1−lift/24)`. Sprite depth theo y chân thô, shadow trước −0,5 depth; follower depth trừ epsilon theo thứ tự. Traveler là asset đứng trong map; tương tác `Space/E` gọi foe/thing khi detect reach, map trigger có warp và fade, **CHƯA CÓ** bộ frame dùng tay/đánh ngoài trận.
- Diorama vẫn dùng vị trí Walker nhưng `frame` truyền `share = isMoving ? 1 : 0` và dùng hướng từ `walker.position.facing`, không lấy hysteresis texture của classic. Tốc độ cycle nhảy lên 8 fps mỗi khi di chuyển, **500 ms/chu kỳ**; dừng đổi idle ngay, phase được giữ lại cho lần đi sau. Lift người dẫn 0,08 tile (3,2 design px); idle sy `1+0,012sin(2,4t)` với t giây. Bóng AO/lighting và depth Three.js dùng world depth với bias 2,4 tile người dẫn, 1,6 follower; không có Y-sort thuần kiểu classic. Cơ chế này làm thay đổi thứ tự che hình gần nhau.
- Follower đi theo trail mẫu cách ít nhất 4 px, bám các điểm lùi mỗi 52 px. Một PNG, **CHƯA CÓ** frame bước. Classic bob 6 px, lệch 0,3 bước mỗi con, smoothing τ120 ms, thở 2% mỗi 2200 ms; lật theo hướng trail khi |dx|≥0,5. Diorama bob 0,10 tile (4 px) lệch i·0,9 rad, spread ngang tới 0,5 tile có τ260 ms và kiểm ô trống; lật theo x người dẫn trong khi đi. Dừng bob trong diorama là thay ngay; classic giảm bob dần.

### Farm · tất cả giống heo nuôi

- Brain tick 500 ms. Khi rảnh, cân trọng số wander/look/idle 0,5/0,2/0,3 trước modifier; nghỉ 1500–5000 ms, nhìn quanh tổng 1400 ms, đứng dưỡng 4000 ms; xã hội xác suất cơ sở 0,35, range 520 px, cooldown 40.000 ms, hold 3000–6000 ms. Wander lấy điểm theo hash và phân bố trong ellipse `walkArea`; tối đa 8 lần thử, ưu tiên gap ít nhất 120 px. Dùng điểm đích của các con khác, không pathfinding/né vật cản dọc đường. Có separation với con đứng tự do trong ellipse ở 40 px/s. Ưu tiên override khi đói, cần ngủ, bệnh/mang thai; ngừng hoặc pause tween khi giữ tương tác theo state.
- X/Y cùng tween `Sine.easeInOut` để đi đường thẳng. Thời lượng `max(600,1000·hypot(dx,dy/0,8)/70)/max(0,1,speed)` ms. 70 px/s là tốc độ **trung bình thiết kế** ngang cho chặng đủ dài; dọc 56 px/s, peak ngang xấp xỉ 110 px/s; chạy mồi hệ số cơ sở 1,4 và personality modifier, xấp xỉ 98 px/s trung bình ngang trước modifier. Tắt walk khi Giảm chuyển động. Đến đích có easing, nhưng `stop`, pause và tween mới có thể cắt vận tốc đột ngột.
- Walk **CHƯA CÓ** frame chân; cùng một ảnh, bx 1→1,04 và by 1→0,95 trong 170 ms, yoyo vô hạn 340 ms ≈2,94 Hz; independent với vận tốc. Chuyển pose dừng tween cũ, reset bx/by=1. Flip 120 ms gồm x scale 1→0→1, flip giữa, tween không chỉ định ease. Idle thở 2600 ms, sx −1,25% và sy +2,5% yoyo, delay theo hash. Origin `(0,50; 0,82)` ảnh, không mô phỏng nhấc chân. Vẽ `depth=pos.y`, bóng theo ground y và display width kiểm trong `PigSprite.layout` và `FeetShadow`. Hình/chân phải trượt tương đối với nền khi root dịch.
- Có ăn tay và ăn máng, xoay cả ảnh đến 8° theo tween 250 ms yoyo ×3 cho feedback; brain giữ ăn theo số bữa 3000–9000 ms. Vui/vuốt ve feedback: hop 36 px, tween 220 ms mỗi nửa, hai lượt; tắm rung ± theo hướng ảnh với tween tới 6°, 90 ms mỗi nửa, bốn lượt và brightness. Có ngủ/thức với ảnh riêng khi có file, hạ thân sx 1,04/sy 0,90 trong 1800 ms, thức 1600 ms và thở chậm. Bệnh có tint/badge và AI nghỉ, **CHƯA CÓ** bộ frame bệnh theo giống. Uống **CHƯA CÓ** (`thirst.enabled=false`, `auto.drink=false`). `pigAnimations.ts` có nhánh `shake/wiggle/exit` rỗng trong dispatcher này; logic exit/tương tác khác có thể do prefab/feedback xử lý.

### Garden, Sảnh, Cloud và Aquarium

| Khu / sinh vật | Di chuyển, pha, bóng và tương tác |
| --- | --- |
| Garden · gà/vịt | Đi polyline kín, 70% chọn chiều thuận, nhảy phần đường 4–12%, thời lượng `1000 × khoảng cách thẳng / c.speed + 400`, lần lượt 42/34 px/s là tham số thời lượng; tốc độ thực dọc đường có thể khác vì qua góc. Tween `Linear`, đổi góc/hướng tức thì khi x thay >0,2; `y−2|sin(400t)|` với t là phần đường. Nghỉ 1800–5200 ms, peck tới ±14° (160 ms, yoyo, repeat 2). Một ảnh, **CHƯA CÓ** walk cycle; ellipse 35%×10% chiều cao, alpha 0,22, giữ ở chân và depth có ngưỡng sau/trước vườn. **CHƯA CÓ** care input lên gà/vịt. |
| Sảnh · bướm/cừu | Bướm heading mới 700–1800 ms, turn 2,4 rad/s, speed gốc 34–70 px/s nhân `0,65+0,35sin(0,7phase)`, vy cộng `12sin(phase)`, flap phase 7 Hz; scaleX `0,55+0,45|cos(phase)|` nên độ rộng lặp 14 lần/s. Bounds phản hướng/giữ trong vùng vườn; flip ngang theo cos heading. Cừu thở sx −2,25%, sy +4,5%, nửa 1500 ms yoyo `Sine.easeInOut`. Không có chân bước hay player trong Sảnh. |
| Cloud · chim | Hover lệch x ±4 px theo `sin(t/1300)`, y ±6 theo `sin(t/700)`, roll ±3° theo `sin(t/1500)`. Nghỉ 4500–9000 ms; 35% về perch khi chọn điểm. Quadratic Bézier, ctrl nâng `min(160,40+0,25d)` px và x lệch ngẫu nhiên ±60, `Sine.InOut`, `max(500,1000d/230)` ms. Nghiêng theo delta-y từng frame, clamp ±12°, flip khi đổi dấu dx. **CHƯA CÓ** 3 texture `prop_cloud_bird_fly1..3` trong manifest hiện tại, nên code vòng `0,1,2,1` 2,2/4,5 Hz với 30% fade không được kích hoạt. Đường chạy hiện tại co y 10% khi `sin(t/110)>0,92` hoặc 12% nửa vòng `sin(t/60)` khi bay. Bắt sâu chờ notice 2500 ms, hop 12 px 140 ms yoyo. Depth cố định 3000; **CHƯA CÓ** bóng đi theo chim trong class này. |
| Cloud · sâu | Tối đa 2, thử sinh mỗi 9000–18000 ms trên hoa đang lớn/chín. PNG perch rồi luân phiên A/B mỗi 420 ms, cycle 840 ms; PNG caught khi chim bắt. Cả ảnh nhích 6 px/1600 ms yoyo `Sine.easeInOut`; fallback squish 380 ms yoyo, sx +12%/sy −10%. Pop-in 260 ms Back; bị bắt fade 220 ms. **CHƯA CÓ** va chạm vật cản/điều khiển người chơi, đây là ambient. |
| Garden/Cloud · drone | Tốc độ danh nghĩa 900 px/s, hover 70 px trên đích, thả 260 ms. Bay qua mỗi ô bón, Sine.InOut, thoát Sine.In; wobble −3°→3° trong 420 ms yoyo. Art nguyên ảnh có code fallback, không rig chân. |
| Aquarium · bơi | Speed cơ sở 70 px/s × style × growth × điều kiện; bệnh ×0,4; đuổi mồi ×2,1, dash ×2,3 trong 650 ms. `dt` cap 50 ms; blend velocity `k=min(1,2,6dtSeconds)`, hạ tốc trong 90 px đến mục tiêu, chuyển điểm khi cách <8 px; nghỉ 400–2200 ms × style. Giới hạn bể, đích y đổi ±120 px, đói ở phần trên, bệnh/loài đáy ở nửa dưới. Không pathfinding quanh props hoặc cá khác. |
| Aquarium · thân | Wag 0,4–1,3 Hz × style beat; rock 0,01–0,04 rad (0,57–2,29°), max tilt 0,38 rad (21,77°) × style, bob ±2,5 px từ `sin(t/700+seed)` nhân `(1−0,7effort)`, squash ±3,5% x và ±2,45% y. Quay 260 ms, flip giữa khi vx vượt ±6 px/s, ép ngang tối đa còn 12% với dạng dẹt, còn 85% với loại tròn. Rope bend 5–17% chiều cao × style, có phase theo u; Betta frame `0,1,2,1` 30% fade, bend còn 30%. Canvas fallback một ảnh. Không X/Y-sort bơi theo chân, dùng depth cao/thấp theo lớp. |
| Aquarium · rùa | Rùa biển trong điều kiện đúng art/size dùng 3 vây gắn trên thân, cycle 3200 ms, rear −14…+9°, far −22…+25°, near −36…+39°, smoothstep giữa 8 key gồm điểm cuối vòng. Pitch ±3°, speed cơ sở 33,1–61,5 px/s theo envelope thrust trước growth/steering. Khi giữ still quay về một ảnh. |
| Aquarium · tương tác | Đuổi pellet, gulp 220 ms với scale +16% theo sin, mỗi lượt cho ăn 3 viên/cá có cap. Click nước có scatter trong bán kính, click cá có phản hồi Bond, nước sạch có boost, bệnh dùng speed/độ sâu/tint/icon. **CHƯA CÓ** uống, ngủ và walk cycle chân. |

### Adventure · quái và ambient ngoài trận

`groupPosition` đặt quái trên map theo tile; **CHƯA CÓ** AI lang thang cho nhóm. Classic: awake `sin(time/(760+phase·9)+phase)`, asleep đổi mẫu số thành 1500+phase·9, sx ±1,8%, sy ±3,5%, bóng sx ±6%; y sort theo chân, Zzz có bob. Diorama: gần party trong 6,5 tile làm tăng nhịp thở từ 2 tới 4,5 rad/s và đổi dấu `face` bằng giới hạn 7 đơn vị/s, bề ngang tối thiểu 8%. Thân nhún 0,16–0,28 tile trong 9% đầu chu kỳ 3,2–4,9 giây, bóng AO co theo hop. Có dịch z trình bày sát đội, tọa độ nhóm dùng cho tương tác giữ nguyên. Mimic dùng rương disguise, foe đã bại ẩn. Người chơi kích hoạt giao chiến bằng interact trong reach.

- Đàn 7 chim ở `diorama/birds.ts` bay 75% đầu chu kỳ 17 giây khi đủ sáng, đi 52 tile ngang tại cao độ 7,5 tile ±0,25. Co cánh nguyên ảnh `|sin(9t+0,7i)|`, t tính bằng giây, khoảng 2,86 xung/s. Bóng đổ theo vector hướng nắng. `extraArt.ts` vẽ texture Canvas.
- `diorama/life.ts` đặt tối đa 4 bướm khi contract có wings. Vị trí dao động x ±3 tile, z ±2, y trên nền `0,9+0,35sin(1,1t+phase)`. Cánh co scale ngang dùng `|sin(14t+phase)|`. Đom đóm x ±1,5 tile, z ±1,2, y nền +0,5–1,9 cộng bob ±0,25, opacity theo pulse và giờ; wrap vùng quanh camera. `diorama/waterfall.ts` vẽ cá bạc Canvas và cho nhảy trong 22% đầu mỗi chu kỳ `3+0,9i` giây, dx 0,9 tile, cao 0,95 tile so với đáy cung, lật ngang và nghiêng tới ±0,7 rad (40,1°), ripple lúc lên/xuống. Đây là cảnh ambient, **CHƯA CÓ** tương tác trực tiếp với các sprite này.

## 7. Tween, easing và state machine

- **Phaser tween** cho Farm (`PigMover`, `pigAnimations`, `restPoses`), Garden (`GardenLife`), Sảnh (`idleAnimal`), Cloud (`cloudBird`, drone); dùng `Sine.easeInOut`, `Sine.easeIn/Out`, `Quad.easeIn/Out`, `Back.easeOut`, `Bounce.easeOut`, `Linear` và mặc định Phaser (Linear nếu không chỉ định). Mục 7.1 chỉ mục từng khai báo tĩnh, có các FX/decor liên quan để tách khỏi locomotion.
- **Rig tween tự viết** dùng `EASE` gồm `linear`, `in`, `out`, `inOut` (cubic), `outBack`, `outElastic`, `hold`; xem trích nguyên văn. Điểm quan trọng: `sampleTrack` đọc easing từ **key bên trái** (`a[2]`), thiếu là cubic `inOut`. `hold` thay ở biên t=1, `sampleFaces` giữ rồi thay sprite, `mixPose` blend local transform giữa clip, `poseFadeMs` + smoothstep điều phối opacity của pose ảnh. `warpTime` nội suy tuyến tính từng khoảng giữa mốc timeline. Battle body có `easeIn/easeOut/easeInOut` bậc hai, `easeOutBack`, `settle=1−exp(−5,5t)cos(2,2πt)`, `bump`, envelope tuyến tính `held`, `castTracks` và `lerp`. Spring dùng dt bị giới hạn và vận tốc gốc. Giảm tốc So/Bi theo exponential và Aquarium theo linear blend phụ thuộc dt.
- **Chỗ snap/linear quan trọng** · Ground position Garden Linear và góc đường gãy; peck Garden nếu bỏ ease, eat/clean và flip Farm dùng default Linear; `PigMover` reset scale multipliers ngay lúc đổi mode; So/Bi đổi frame bằng `floor`, đổi hướng thẳng ngay và snap khi stop/va tường; classic round-to-screen-pixel. Diorama snap vận tốc animation 0↔8 fps, mesh card đổi frame rời. Cloud sâu dùng timer đổi A/B; chim fallback có ngưỡng nhị phân, bird flip đổi dấu trực tiếp. Fish flip đúng giữa vòng ép ngang, default Canvas không có bend. Combat no-rig đổi posture bitmap tại ngưỡng cửa sổ, một số script vanish/appear dùng alpha linear, clip faces/hold đổi rời; KO/guard/idle có ưu tiên sự kiện và cơ chế blend riêng.
- **State** · `PigBrain` state machine và `PigMover.poseKind` riêng; `Swimmer` là steering + timers/mood, không có graph idle/walk; `Walker` là `moving`, `frames`, `FaceState`, `settleMs`. Combat `Performer` có action key, fallbacks, snapshot pose cũ, clip fade và clock; rig clip/mesh bằng JSON, battle pacing/VFX script bằng JSON, input/position/body math đóng cứng trong TS. Toàn bộ trích code quan trọng ở 5.2 và 10.1.

## 8. Ảnh và phương pháp

Thư mục [ảnh audit](audit_screenshots/creatures/) có 736 PNG, gồm 220 ảnh tư thế gốc và 220 ảnh debug theo ID hoặc biến thể. Mã chạy lưu ở `audit_tools/`, với `initial_capture/` là lượt thử trước khi trừ delay AI khỏi mốc lấy mẫu. File `*_capture.json` ghi Chrome và kết quả/nhịp các đòn. Ảnh thực trong game có viewport 1280×720; ảnh engine isolate có nền trơn. Một số slot và bone gần nhau nên nhãn debug chồng nhau; mục 4.1 cung cấp tọa độ đầy đủ.

| Mục | Tập ảnh / giới hạn |
| --- | --- |
| a/b · tư thế gốc và debug | `<id>_rest_01.png`, `<id>_debug_01.png`. Xuất từ Phaser cho rig có Puppet, rùa dùng 4 lớp runtime, các asset còn lại dựng một ảnh đại diện zoom trên nền trơn. Hộp skin là bind box, chấm đỏ bone là điểm solved; ảnh tĩnh chỉ có origin xuất. `diorama_{bird,firefly,silver_fish}_*` xuất texture thật từ object runtime, dùng preview trơn thay cho shader/bloom của cả cảnh. Fallback chỉ chạy khi thiếu texture không có bộ ảnh riêng. |
| c · combat | `pig_knight`, `enemy_forest_wolf`, `enemy_mossling` có đúng 12 mẫu idle trong chu kỳ clip `len/tempo` (không gồm frame lặp ở cuối), và 12 attack / 8 hurt mẫu 50 ms theo `Puppet` riêng. `battle_*_attack_*`, `battle_*_hurt_*` dùng `BattleScene`, dựng plain attack từ event tổng hợp và chụp theo mốc cast/impact; giữ camera trơn, có VFX. Phần cuối clip melee sau 550 ms nằm ngoài dải 12 mẫu attack; có thể xem một phần trong chuỗi hurt của cùng cặp. |
| d/e · đi/đổi hướng/dừng | `leader_walk_01…12`, `leader_reverse_01…08`, `leader_stop_01…08`, `farm_wander_01…12` lấy canvas game thật, mỗi ảnh 3 bước 60 Hz. `farm_un_xinh_walk_*` và `farm_nuong_in_walk_*` là crop cố định của 12 frame Farm, cho thấy hai heo dịch theo nền. `classic_so_walk_*` dùng Walker trên nền trơn cho đọc chân và onion skin. |
| f · onion skin | `*_onion_01.png` là composite 8 mẫu từ các dải tương ứng, loại màu nền xám theo mask và đặt alpha mỗi mẫu khoảng 0,25. Ảnh phản ánh chuyển vị trong khung cố định và có thể giữ VFX của đòn. |
| g · toàn cảnh | `farm_panorama_01.png` cho thấy nhiều heo cùng lúc. Có thêm `hub_panorama_01.png`, `adventure_map_01.png`, `garden_panorama_01.png`, `aquarium_panorama_01.png`, `cloud_panorama_01.png`; ba khu sau có dải `<khu>_motion_01…12` khoảng 50 ms/mẫu. |

## 9. Tự đánh giá đối chiếu tiêu chí mục tiêu

- **Combat** · Mã hiện tại có easing, anticipation, follow-through, và cây bone thật. Điểm dễ gây cứng là các pose vẫn đổi giữa những silhouette raster nguyên thân. Crossfade có thể cho thấy hai đường viền nếu hình lệch; nhiều xương trên giấy chỉ uốn một vùng của ảnh, không tạo bộ phận độc lập chuyển động rõ. Body dash và pose attack có clock riêng, chân không khóa với mặt đất. Ghost riêng có thể giữ hình rest của pose trong lúc đơn vị lướt. Khả năng các pivot sai tùy art, chưa đủ bằng chứng để kết luận hàng loạt. Fallback no-rig thể hiện rõ bước nhảy do thay nguyên ảnh.
- **Ngoài trận** · Farm và Garden cho translation của cả bitmap đóng vai trò bước chân. Đây là nguyên nhân trực tiếp của foot sliding ở hai khu. So/Bi có stride thật trên ảnh và có quán tính, nhưng đảo ảnh trước khi vận tốc đảo, classic lượng tử vị trí ở zoom hiện tại, diorama cycle cố định 8 fps khi `moving`, và follower vẫn là một ảnh. Hai renderer cần được xem độc lập khi reviewer đối chiếu pha chân. Aquarium có steering mềm và rùa có khớp riêng, vì vậy đánh giá cá/rùa theo nhịp đẩy, quay và độ khớp với vận tốc thay vì tiêu chí chân.
- **Mức bằng chứng** · Các nguyên nhân trên dựa trên đường thực thi và ảnh mẫu, không phải điều tra perceptual toàn bộ roster. Chưa có benchmark fps thực Electron, phép đo optical foot-slip cho từng con, hoặc thống kê chất lượng pivot, rìa khớp và ánh sáng ở từng frame. Tiêu chí vector/cutout nêu trong brief được dùng như rubric, không tái dựng asset hay trò chơi tham chiếu.

## 10. Phụ lục

Các đầu vào chính: `package.json`, `vite.config.ts`, `electron/main.ts`, `public/assets/manifest/assets.json`, `content/{farm,aquarium,garden,cloud,plaza}/layout.json`, `content/farm/{species,behavior}.json`, `content/aquarium/fish.json`, `content/shared/{character,npcs,daynight}.json`, `content/adventure/{lineages,enemies,art_extents,maps,zones,balance,battle_fx}.json`, `content/anim/rigs/*.json`, `content/schemas/anim/rig.ts`, `content/schemas/adventure/{battleFx,battleScript}.ts`, `docs/animation/COMBAT_ART_GUIDE.md`, `docs/animation/rig/`, `scripts/rig/`, `scripts/anim-review/`, `audit_tools/`. Trích dẫn dưới đây lấy nguyên văn từ checkout, đường dẫn tương đối với gốc dự án và số dòng tại thời điểm audit.

<!-- AUDIT GENERATED -->

### 2.1 Danh mục theo từng giống, loài và art ID


| Sinh vật | ID dữ liệu / art | Khu và động tác ngoài trận | Combat | Hệ hình |
| --- | --- | --- | --- | --- |
| Heo Hồng Đất | PIG_EARTH_PINK / `pig_classic` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Trắng | PIG_WHITE / `pig_white` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Đen | PIG_BLACK / `pig_black` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Nâu | PIG_BROWN / `pig_brown` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Đốm | PIG_SPOTTED / `pig_spotted` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Nông Dân | PIG_FARMER / `pig_farmer` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Kem | PIG_ICECREAM / `pig_icecream` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Đầu Bếp | PIG_CHEF / `pig_chef` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Buồn Ngủ | PIG_SLEEPY / `pig_sleepy` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Ma | PIG_GHOST / `pig_ghost` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Giáo Viên | PIG_TEACHER / `pig_teacher` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Hiệp Sĩ | PIG_KNIGHT / `pig_knight` | Farm · đi; theo đội trên map nếu đủ điều kiện | Có · R | P |
| Heo Thám Tử | PIG_DETECTIVE / `pig_detective` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Doanh Nhân | PIG_BUSINESS / `pig_business` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Trà Sữa | PIG_BOBA / `pig_boba` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Lười | PIG_LAZY / `pig_lazy` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Cáu | PIG_ANGRY / `pig_angry` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Mít Ướt | PIG_CRYBABY / `pig_crybaby` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Ông | PIG_GRANDPA / `pig_grandpa` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Quẩy | PIG_PARTY / `pig_party` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Sọc Dưa | PIG_STRIPED_MELON / `pig_watermelon` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Rừng | PIG_BOAR / `pig_boar` | Farm · đi; theo đội trên map nếu đủ điều kiện | Có · R | P |
| Heo Cừu | PIG_SHEEP / `pig_sheep` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Ong | PIG_BEE / `pig_bee` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Cánh Cụt | PIG_PENGUIN / `pig_penguin` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Trâu | PIG_BUFFALO / `pig_buffalo` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Hươu Sao | PIG_DEER / `pig_deer` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Bí Ngô | PIG_PUMPKIN / `pig_pumpkin` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Áo Dài | PIG_AO_DAI / `pig_ao_dai` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Tết | PIG_TET / `pig_tet` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Lân | PIG_LAN / `pig_lan` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Bánh Chưng | PIG_BANH_CHUNG / `pig_banh_chung` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Phi Hành Gia | PIG_ASTRONAUT / `pig_astronaut` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Cướp Biển | PIG_PIRATE / `pig_pirate` | Farm · đi; theo đội trên map nếu đủ điều kiện | Có · R | P |
| Heo Ninja | PIG_NINJA / `pig_ninja` | Farm · đi; theo đội trên map nếu đủ điều kiện | Có · R | P |
| Heo Phù Thủy | PIG_WITCH / `pig_witch` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Lướt Sóng | PIG_SURFER / `pig_surfer` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Thợ Lặn | PIG_DIVER / `pig_diver` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Ngoài Hành Tinh | PIG_ALIEN / `pig_alien` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Mecha | PIG_MECHA / `pig_mecha` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Cyborg | PIG_CYBORG / `pig_cyborg` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Rồng | PIG_DRAGON / `pig_dragon` | Farm · đi; theo đội trên map nếu đủ điều kiện | Có · R | P |
| Heo Oni | PIG_ONI / `pig_oni` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Ma Cà Rồng | PIG_VAMPIRE / `pig_vampire` | Farm · đi; theo đội trên map nếu đủ điều kiện | Có · R | P |
| Heo Zombie | PIG_ZOMBIE / `pig_zombie` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Donut | PIG_DONUT / `pig_donut` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Burger | PIG_BURGER / `pig_burger` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Đại Gia | PIG_RICH / `pig_rich` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Nấm | PIG_MUSHROOM / `pig_mushroom` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Anh Hùng | PIG_HERO / `pig_hero` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Hổ | PIG_TIGER / `pig_tiger` | Farm · đi; theo đội trên map nếu đủ điều kiện | Có · R | P |
| Heo Gấu Trúc | PIG_PANDA / `pig_panda` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Kỳ Giông | PIG_AXOLOTL / `pig_axolotl` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Hướng Dương | PIG_SUNFLOWER / `pig_sunflower` | Farm · đi; theo đội trên map nếu đủ điều kiện | Có · R | P |
| Heo Nhím | PIG_HEDGEHOG / `pig_hedgehog` | Farm · đi; theo đội trên map nếu đủ điều kiện | Có · R | P |
| Heo Rùa | PIG_TURTLE / `pig_turtle` | Farm · đi; theo đội trên map nếu đủ điều kiện | Có · R | P |
| Heo Chiến Giáp | PIG_WARBOT / `pig_warbot` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo UFO | PIG_UFO / `pig_ufo` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Hồ Ly | PIG_KITSUNE / `pig_kitsune` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Pegasus | PIG_PEGASUS / `pig_pegasus` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Zeus | PIG_ZEUS / `pig_zeus` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Valkyrie | PIG_VALKYRIE / `pig_valkyrie` | Farm · đi; theo đội trên map nếu đủ điều kiện | Có · R | P |
| Heo Sấm | PIG_STORM / `pig_storm` | Farm · đi; theo đội trên map nếu đủ điều kiện | Có · F | P |
| Heo Đom Đóm | PIG_FIREFLY / `pig_firefly` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Mây | PIG_CLOUD / `pig_cloud` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo San Hô | PIG_CORAL / `pig_coral` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Cá Chép | PIG_KOI / `pig_koi` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Rồng Con | PIG_DRAGONLING / `pig_dragonling` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Ngân Hà | PIG_GALAXY / `pig_galaxy` | Farm · đi; theo đội trên map nếu đủ điều kiện | Có · R | P |
| Heo Robot | PIG_ROBOT / `pig_robot` | Farm · đi; theo đội trên map nếu đủ điều kiện | Có · R | P |
| Heo Kỳ Lân | PIG_UNICORN / `pig_unicorn` | Farm · đi; theo đội trên map nếu đủ điều kiện | Có · R | P |
| Heo Pha Lê | PIG_CRYSTAL / `pig_crystal` | Farm · đi; theo đội trên map nếu đủ điều kiện | Có · R | P |
| Heo Cực Quang | PIG_AURORA / `pig_aurora` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Thần Thoại | PIG_MYTHICAL / `pig_thienlong` | Farm · đi; theo đội trên map nếu đủ điều kiện | Có · R | P |
| Heo Phượng Hoàng | PIG_PHOENIX / `pig_phoenix` | Farm · đi; theo đội trên map nếu đủ điều kiện | Có · R | P |
| Heo Ngư Dân | PIG_FISHERMAN / `pig_fisherman` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Làm Vườn | PIG_GARDENER / `pig_gardener` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Dâu | PIG_STRAWBERRY / `pig_strawberry` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Bắp | PIG_CORN / `pig_corn` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Cà Phê | PIG_COFFEE / `pig_coffee` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Người Tuyết | PIG_SNOWMAN / `pig_snowman` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Ông Địa | PIG_ONG_DIA / `pig_ong_dia` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Samurai | PIG_SAMURAI / `pig_samurai` | Farm · đi; theo đội trên map nếu đủ điều kiện | Có · R | P |
| Heo Giả Kim | PIG_ALCHEMIST / `pig_alchemist` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Tiên | PIG_FAIRY / `pig_fairy` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Mỹ Nhân Ngư | PIG_MERMAID / `pig_mermaid` | Farm · đi; theo đội trên map nếu đủ điều kiện | CHƯA CÓ | P |
| Heo Poseidon | PIG_POSEIDON / `pig_poseidon` | Farm · đi; theo đội trên map nếu đủ điều kiện | Có · R | P |
| Cá Vàng | fish_goldfish / `fish_goldfish` | Aquarium · bơi (fish) | CHƯA CÓ | Q |
| Cá Rô | fish_perch / `fish_perch` | Aquarium · bơi (darter) | CHƯA CÓ | Q |
| Cá Chép | fish_carp / `fish_carp` | Aquarium · bơi (graceful) | CHƯA CÓ | Q |
| Cá Hề | fish_clownfish / `fish_clownfish` | Aquarium · bơi (fish) | CHƯA CÓ | Q |
| Cá Nóc | fish_pufferfish / `fish_pufferfish` | Aquarium · bơi (puffer); theo đội nếu được chọn | Có · R | Q |
| Cá Thiên Thần | fish_angelfish / `fish_angelfish` | Aquarium · bơi (flat) | CHƯA CÓ | Q |
| Cá Phát Sáng | fish_glowfish / `fish_glowfish` | Aquarium · bơi (darter) | CHƯA CÓ | Q |
| Cá Betta Lụa | fish_betta / `fish_betta` | Aquarium · bơi (graceful); theo đội nếu được chọn | Có · R | Q |
| Cá Đèn Lồng | fish_lanternfish / `fish_lanternfish` | Aquarium · bơi (bottom) | CHƯA CÓ | Q |
| Cá Ngựa | fish_seahorse / `fish_seahorse` | Aquarium · bơi (seahorse) | CHƯA CÓ | Q |
| Koi Rồng | fish_dragon_koi / `fish_dragon_koi` | Aquarium · bơi (graceful) | CHƯA CÓ | Q |
| Cá Trăng | fish_moonfish / `fish_moonfish` | Aquarium · bơi (flat) | CHƯA CÓ | Q |
| Cá Bảy Màu | fish_guppy / `fish_guppy` | Aquarium · bơi (darter) | CHƯA CÓ | Q |
| Cá Neon | fish_neon_tetra / `fish_neon_tetra` | Aquarium · bơi (darter) | CHƯA CÓ | Q |
| Cá Trê | fish_catfish / `fish_catfish` | Aquarium · bơi (bottom) | CHƯA CÓ | Q |
| Cá Chạch | fish_loach / `fish_loach` | Aquarium · bơi (eel) | CHƯA CÓ | Q |
| Cá Sặc Gấm | fish_gourami / `fish_gourami` | Aquarium · bơi (fish) | CHƯA CÓ | Q |
| Cá Bình Tích | fish_molly / `fish_molly` | Aquarium · bơi (fish) | CHƯA CÓ | Q |
| Cá Bướm | fish_butterflyfish / `fish_butterflyfish` | Aquarium · bơi (flat) | CHƯA CÓ | Q |
| Cá Hộp | fish_boxfish / `fish_boxfish` | Aquarium · bơi (hover) | CHƯA CÓ | Q |
| Cá Đuôi Gai Tím | fish_blue_tang / `fish_blue_tang` | Aquarium · bơi (fish) | CHƯA CÓ | Q |
| Cá Đĩa | fish_discus / `fish_discus` | Aquarium · bơi (flat) | CHƯA CÓ | Q |
| Cá Mao Tiên | fish_lionfish / `fish_lionfish` | Aquarium · bơi (graceful) | CHƯA CÓ | Q |
| Cá Vẹt | fish_parrotfish / `fish_parrotfish` | Aquarium · bơi (fish) | CHƯA CÓ | Q |
| Sứa Kẹo Bông | fish_jellyfish / `fish_jellyfish` | Aquarium · bơi (jelly) | CHƯA CÓ | Q |
| Bạch Tuộc Con | fish_octopus / `fish_octopus` | Aquarium · bơi (octopus) | CHƯA CÓ | Q |
| Rùa Biển Con | fish_sea_turtle / `fish_sea_turtle` | Aquarium · bơi (turtle) | CHƯA CÓ | T |
| Cá Đuối Ó | fish_manta / `fish_manta` | Aquarium · bơi (ray) | CHƯA CÓ | Q |
| Cá Rồng Kim Long | fish_arowana / `fish_arowana` | Aquarium · bơi (graceful) | CHƯA CÓ | Q |
| Cá Heo Con | fish_dolphin / `fish_dolphin` | Aquarium · bơi (dolphin) | CHƯA CÓ | Q |
| Rêu Con | enemy_mossling / `enemy_mossling` | Adventure · đứng ở forest_deep, forest_edge, forest_falls, forest_heart, forest_hollow, forest_marsh | Có · R | M + R |
| Mầm Gai | enemy_thorn_sprout / `enemy_thorn_sprout` | Adventure · đứng ở forest_deep, forest_edge, forest_falls, forest_heart, forest_hollow, forest_marsh | Có · R | M + R |
| Chim Sẻ Sấm | enemy_gale_sparrow / `enemy_gale_sparrow` | Adventure · đứng ở forest_deep, forest_edge, forest_falls, forest_heart, forest_hollow, forest_marsh | Có · R | M + R |
| Cáo Lửa | enemy_ember_fox / `enemy_ember_fox` | Adventure · đứng ở forest_deep, forest_edge, forest_falls, forest_heart, forest_hollow, forest_marsh | Có · R | M + R |
| Ếch Sương | enemy_dew_frog / `enemy_dew_frog` | Adventure · đứng ở forest_deep, forest_edge, forest_falls, forest_heart, forest_hollow, forest_marsh | Có · R | M + R |
| Sói Đêm | enemy_forest_wolf / `enemy_forest_wolf` | Adventure · đứng ở forest_deep, forest_edge, forest_falls, forest_heart, forest_hollow, forest_marsh | Có · R | M + R |
| Heo Rừng Gai | enemy_bramble_boar / `enemy_bramble_boar` | Adventure · đứng ở forest_deep, forest_edge, forest_falls, forest_heart, forest_hollow | Có · R | M + R |
| Sói Đầu Đàn | enemy_wolf_alpha / `enemy_wolf_alpha` | Adventure · đứng ở forest_deep, forest_hollow | Có · R | M + R |
| Cổ Thụ Giận Dữ | enemy_old_treant / `enemy_old_treant` | Adventure · đứng ở forest_falls, forest_heart | Có · R | M + R |
| Bọ Giáp Thép | enemy_rock_beetle / `enemy_rock_beetle` | Adventure · đứng ở mountain_foot, mountain_mine, mountain_pass, mountain_peak, mountain_tunnels | Có · R | M + R |
| Ưng Vách Đá | enemy_cliff_hawk / `enemy_cliff_hawk` | Adventure · đứng ở mountain_foot, mountain_mine, mountain_pass, mountain_peak, mountain_tunnels | Có · R | M + R |
| Kỳ Nhông Dung Nham | enemy_lava_newt / `enemy_lava_newt` | Adventure · đứng ở mountain_foot, mountain_mine, mountain_pass, mountain_peak, mountain_tunnels | Có · R | M + R |
| Dê Tuyết | enemy_snow_goat / `enemy_snow_goat` | Adventure · đứng ở mountain_foot, mountain_mine, mountain_pass, mountain_peak, mountain_tunnels | Có · R | M + R |
| Người Đá Quặng | enemy_ore_golem / `enemy_ore_golem` | Adventure · đứng ở mountain_foot, mountain_mine, mountain_pass, mountain_peak, mountain_tunnels | Có · R | M + R |
| Cừu Sừng Sấm | enemy_thunder_ram / `enemy_thunder_ram` | Adventure · đứng ở mountain_mine, mountain_pass, mountain_peak, mountain_tunnels | Có · R | M + R |
| Rồng Dung Nham | enemy_magma_drake / `enemy_magma_drake` | Adventure · đứng ở mountain_peak | Có · R | M + R |
| Lính Gác Đá | enemy_stone_sentinel / `enemy_stone_sentinel` | Adventure · đứng ở ruins_crypt, ruins_gate, ruins_hall, ruins_sanctum | Có · R | M + R |
| Hồn Rune | enemy_rune_wisp / `enemy_rune_wisp` | Adventure · đứng ở mountain_tunnels, ruins_crypt, ruins_gate, ruins_hall, ruins_sanctum | Có · R | M + R |
| Hồn Ma Thủy Triều | enemy_tide_wraith / `enemy_tide_wraith` | Adventure · đứng ở forest_marsh, ruins_crypt, ruins_gate, ruins_hall, ruins_sanctum | Có · R | M + R |
| Tượng Lửa | enemy_ember_idol / `enemy_ember_idol` | Adventure · đứng ở ruins_crypt, ruins_gate, ruins_hall, ruins_sanctum | Có · R | M + R |
| Thầy Tế Bóng Tối | enemy_shadow_priest / `enemy_shadow_priest` | Adventure · đứng ở ruins_crypt, ruins_hall, ruins_sanctum | Có · R | M + R |
| Hộ Pháp Cổ Đại | enemy_ancient_guardian / `enemy_ancient_guardian` | Adventure · đứng ở ruins_sanctum | Có · R | M + R |
| Cua Rạn | enemy_reef_crab / `enemy_reef_crab` | Adventure · đứng ở coast_beach, coast_cove, coast_reef | Có · F | M + F |
| Mòng Biển Muối | enemy_salt_gull / `enemy_salt_gull` | Adventure · đứng ở coast_beach, coast_cove, coast_reef | Có · F | M + F |
| Lươn San Hô | enemy_coral_eel / `enemy_coral_eel` | Adventure · đứng ở coast_beach, coast_cove, coast_reef | Có · F | M + F |
| Sứa Trôi | enemy_drift_jelly / `enemy_drift_jelly` | Adventure · đứng ở coast_beach, coast_cove, coast_reef | Có · F | M + F |
| Hồn Nước Mặn | enemy_brine_wraith / `enemy_brine_wraith` | Adventure · đứng ở coast_beach, coast_cove, coast_reef | Có · F | M + F |
| Hiệp Sĩ Vỏ Ốc | enemy_shell_knight / `enemy_shell_knight` | Adventure · đứng ở coast_beach, coast_reef | Có · F | M + F |
| Bạch Tuộc Vực Thẳm | enemy_abyss_kraken / `enemy_abyss_kraken` | Adventure · đứng ở coast_cove | Có · F | M + F |
| Rương Giả | enemy_mimic_forest / `enemy_mimic_forest` | Adventure · đứng ở forest_hollow, forest_marsh | Có · R | M + R |
| Rương Giả | enemy_mimic_mountain / `enemy_mimic_mountain` | Adventure · đứng ở mountain_pass, mountain_tunnels | Có · R | M + R |
| Rương Giả | enemy_mimic_ruins / `enemy_mimic` | Adventure · đứng ở ruins_crypt | Có · F | M + F |
| Rương Giả | enemy_mimic_coast / `enemy_mimic` | Adventure · đứng ở coast_reef | Có · F | M + F |
| Cô Cừu Mơ | npc_farmer / `prop_animal_sheep` | sobi_farm · portrait, có thể dùng chung ảnh với vật trang trí | CHƯA CÓ | N |
| Bác Vịt Cần | npc_gardener / `prop_animal_duck` | sobi_garden · portrait, có thể dùng chung ảnh với vật trang trí | CHƯA CÓ | N |
| Bà Ngan Lai | npc_breeder / `prop_animal_duck` | sobi_farm · portrait, có thể dùng chung ảnh với vật trang trí | CHƯA CÓ | N |
| Cô Gà Mơ Màng | npc_fisher / `prop_animal_hen_cream` | sobi_aquarium · portrait, có thể dùng chung ảnh với vật trang trí | CHƯA CÓ | N |
| Bác Cú Giả Kim | npc_alchemist / `prop_npc_alchemist` | sobi_cloud · portrait, có thể dùng chung ảnh với vật trang trí | CHƯA CÓ | N |
| Hiệp Sĩ Heo Dũng Cảm | npc_knight / `prop_animal_pig_a` | sobi_adventure · portrait, có thể dùng chung ảnh với vật trang trí | CHƯA CÓ | N |


### 3.1 Kích thước và đo màu theo từng file


Đo trên file gốc. Bốn màu là tâm cụm RGB phổ biến trong pixel alpha ≥224 (quantize 24 cụm, kể cả pixel antialias đủ đục). Cột viền ghi median / P90 (px) và n tia có pixel tối. Tia đi từ rìa theo 4 hướng trục đến alpha ≥224 rồi đếm đoạn liên tiếp luma <100. Chỉ số này có thể tính cả bóng, lông hoặc thân đen, bỏ qua viền sáng và không thay thế đo stroke thủ công. Hướng sáng cần đối chiếu ảnh; metadata và phép đo này không xác định được hướng sáng. `—` là không có mẫu theo ngưỡng.


| ID manifest | File trong `public/assets/` | px | bytes | Format | Màu RGB | Viền tối ước lượng |
| --- | --- | --- | --- | --- | --- | --- |
| adv_npc_traveler | `props/adv_npc_traveler.png` | 128×128 | 27323 | PNG | #F6AA98 #A1552F #FCC4B1 #6B2E1A | 1 / 6 (360) |
| cb_enemy_ancient_guardian_attack | `props/combat/cb_enemy_ancient_guardian_attack.png` | 512×512 | 256907 | PNG | #E2A259 #F4D6AB #9E5A2D #612B11 | 4 / 6 (65) |
| cb_enemy_ancient_guardian_cast | `props/combat/cb_enemy_ancient_guardian_cast.png` | 512×512 | 227025 | PNG | #F5D7AD #E0A059 #A15D2E #5E280E | 3 / 5 (84) |
| cb_enemy_ancient_guardian_hurt | `props/combat/cb_enemy_ancient_guardian_hurt.png` | 512×512 | 225979 | PNG | #F5D7AD #E1A15A #9E5A2D #612B10 | 4 / 5 (61) |
| cb_enemy_ancient_guardian_idle | `props/combat/cb_enemy_ancient_guardian_idle.png` | 512×512 | 245700 | PNG | #E1A058 #F4D6AB #9E592D #612C10 | 3 / 4 (83) |
| cb_enemy_ancient_guardian_ko | `props/combat/cb_enemy_ancient_guardian_ko.png` | 512×512 | 208813 | PNG | #E5A257 #F5D8AB #9E5A2D #9B6D4A | 4 / 5 (58) |
| cb_enemy_ancient_guardian_victory | `props/combat/cb_enemy_ancient_guardian_victory.png` | 512×512 | 233866 | PNG | #F5D7AE #E3A258 #A25E2E #5E290F | 3 / 5 (77) |
| cb_enemy_ancient_guardian_windup | `props/combat/cb_enemy_ancient_guardian_windup.png` | 512×512 | 259564 | PNG | #E3A157 #9D5B2F #F3D5A9 #612B11 | 4 / 8 (70) |
| cb_enemy_bramble_boar_attack | `props/combat/cb_enemy_bramble_boar_attack.png` | 512×512 | 180529 | PNG | #572B33 #9C5354 #020101 #673245 | 23 / 60 (149) |
| cb_enemy_bramble_boar_cast | `props/combat/cb_enemy_bramble_boar_cast.png` | 512×512 | 230289 | PNG | #5A2D33 #9E5453 #020101 #683544 | 17 / 73 (147) |
| cb_enemy_bramble_boar_hurt | `props/combat/cb_enemy_bramble_boar_hurt.png` | 512×512 | 221504 | PNG | #552C34 #9D5356 #020102 #683245 | 16 / 65 (153) |
| cb_enemy_bramble_boar_idle | `props/combat/cb_enemy_bramble_boar_idle.png` | 512×512 | 202514 | PNG | #562A33 #9C5355 #030102 #673146 | 16 / 67 (161) |
| cb_enemy_bramble_boar_ko | `props/combat/cb_enemy_bramble_boar_ko.png` | 512×512 | 163476 | PNG | #563234 #97564F #6E4B4D #010101 | 23 / 60 (129) |
| cb_enemy_bramble_boar_victory | `props/combat/cb_enemy_bramble_boar_victory.png` | 512×512 | 212258 | PNG | #563034 #9A5552 #020101 #6C4D50 | 19 / 95 (141) |
| cb_enemy_cliff_hawk_attack | `props/combat/cb_enemy_cliff_hawk_attack.png` | 512×512 | 166044 | PNG | #593331 #9A5E4E #945235 #734437 | 7 / 41 (205) |
| cb_enemy_cliff_hawk_cast | `props/combat/cb_enemy_cliff_hawk_cast.png` | 512×512 | 212504 | PNG | #583230 #955235 #9B5D4C #744537 | 4 / 25 (169) |
| cb_enemy_cliff_hawk_hurt | `props/combat/cb_enemy_cliff_hawk_hurt.png` | 512×512 | 191340 | PNG | #593431 #995C4D #955236 #734438 | 4 / 32 (178) |
| cb_enemy_cliff_hawk_idle | `props/combat/cb_enemy_cliff_hawk_idle.png` | 512×512 | 180625 | PNG | #583331 #9A5D4D #744438 #945236 | 5 / 27 (183) |
| cb_enemy_cliff_hawk_ko | `props/combat/cb_enemy_cliff_hawk_ko.png` | 512×512 | 113568 | PNG | #573330 #995B4B #744438 #010000 | 9 / 52 (206) |
| cb_enemy_cliff_hawk_move1 | `props/combat/cb_enemy_cliff_hawk_move1.png` | 512×512 | 184493 | PNG | #553434 #985E51 #6F4D4B #70453A | 5 / 25 (165) |
| cb_enemy_cliff_hawk_move2 | `props/combat/cb_enemy_cliff_hawk_move2.png` | 512×512 | 180625 | PNG | #583331 #9A5D4D #744438 #945236 | 5 / 27 (183) |
| cb_enemy_cliff_hawk_move3 | `props/combat/cb_enemy_cliff_hawk_move3.png` | 512×512 | 136520 | PNG | #543332 #995E52 #704F4C #704539 | 4 / 21 (118) |
| cb_enemy_cliff_hawk_victory | `props/combat/cb_enemy_cliff_hawk_victory.png` | 512×512 | 184493 | PNG | #553434 #985E51 #6F4D4B #70453A | 5 / 25 (165) |
| cb_enemy_dew_frog_attack | `props/combat/cb_enemy_dew_frog_attack.png` | 512×512 | 128114 | PNG | #4D556E #5F939F #53718B #3B5066 | 8 / 65 (129) |
| cb_enemy_dew_frog_cast | `props/combat/cb_enemy_dew_frog_cast.png` | 512×512 | 163849 | PNG | #579BA4 #4D576F #64E1D3 #54718C | 8 / 22 (106) |
| cb_enemy_dew_frog_hurt | `props/combat/cb_enemy_dew_frog_hurt.png` | 512×512 | 164850 | PNG | #5F95A1 #4C576F #56708C #3B4E64 | 8 / 35 (124) |
| cb_enemy_dew_frog_idle | `props/combat/cb_enemy_dew_frog_idle.png` | 512×512 | 136068 | PNG | #6099A3 #4D576F #56708D #36344E | 6 / 20 (117) |
| cb_enemy_dew_frog_ko | `props/combat/cb_enemy_dew_frog_ko.png` | 512×512 | 103998 | PNG | #4D5C6F #668E97 #577589 #3A4B5F | 9 / 30 (116) |
| cb_enemy_dew_frog_victory | `props/combat/cb_enemy_dew_frog_victory.png` | 512×512 | 169258 | PNG | #6598A5 #566F8D #4F566F #553254 | 8 / 25 (113) |
| cb_enemy_ember_fox_attack | `props/combat/cb_enemy_ember_fox_attack.png` | 512×512 | 130555 | PNG | #593534 #9B5A51 #6F4B48 #E35B2F | 11 / 26 (133) |
| cb_enemy_ember_fox_cast | `props/combat/cb_enemy_ember_fox_cast.png` | 512×512 | 184082 | PNG | #5A3535 #9C5C54 #6E4B49 #E15B30 | 10 / 30 (116) |
| cb_enemy_ember_fox_hurt | `props/combat/cb_enemy_ember_fox_hurt.png` | 512×512 | 175811 | PNG | #5A3635 #9B5C52 #6E4B49 #E15B30 | 9 / 30 (129) |
| cb_enemy_ember_fox_idle | `props/combat/cb_enemy_ember_fox_idle.png` | 512×512 | 163512 | PNG | #5C3635 #9B5C52 #6F4B49 #E05A30 | 8 / 30 (122) |
| cb_enemy_ember_fox_ko | `props/combat/cb_enemy_ember_fox_ko.png` | 512×512 | 120327 | PNG | #9B5E54 #6F4A49 #583736 #994D3A | 14 / 41 (112) |
| cb_enemy_ember_fox_victory | `props/combat/cb_enemy_ember_fox_victory.png` | 512×512 | 183205 | PNG | #5D3636 #9C5D52 #6F4B49 #DD5D33 | 9 / 32 (111) |
| cb_enemy_ember_idol_attack | `props/combat/cb_enemy_ember_idol_attack.png` | 512×512 | 220524 | PNG | #E79C68 #AE6A4E #F7D3A1 #FBECCF | 5 / 6 (13) |
| cb_enemy_ember_idol_cast | `props/combat/cb_enemy_ember_idol_cast.png` | 512×512 | 174752 | PNG | #EBA067 #AE694E #FCE499 #D67750 | 4 / 6 (62) |
| cb_enemy_ember_idol_hurt | `props/combat/cb_enemy_ember_idol_hurt.png` | 512×512 | 123413 | PNG | #EBA26A #AC674D #D4744F #693323 | 5 / 8 (47) |
| cb_enemy_ember_idol_idle | `props/combat/cb_enemy_ember_idol_idle.png` | 512×512 | 122161 | PNG | #EC9F65 #AC684D #D7744D #FDCD6E | 5 / 8 (37) |
| cb_enemy_ember_idol_ko | `props/combat/cb_enemy_ember_idol_ko.png` | 512×512 | 110417 | PNG | #E9A26C #AB674D #D2744F #6B3322 | 5 / 8 (62) |
| cb_enemy_ember_idol_victory | `props/combat/cb_enemy_ember_idol_victory.png` | 512×512 | 170526 | PNG | #EB9F67 #AC684E #D9744E #9C4F34 | 4 / 7 (37) |
| cb_enemy_forest_wolf_attack | `props/combat/cb_enemy_forest_wolf_attack.png` | 512×512 | 166226 | PNG | #5C4A70 #71578A #4A395B #8D6C9C | 17 / 55 (124) |
| cb_enemy_forest_wolf_cast | `props/combat/cb_enemy_forest_wolf_cast.png` | 512×512 | 180068 | PNG | #5E4A70 #725789 #4B395C #90669E | 13 / 48 (107) |
| cb_enemy_forest_wolf_hurt | `props/combat/cb_enemy_forest_wolf_hurt.png` | 512×512 | 137837 | PNG | #71548B #5E4873 #4B385D #8F6A9F | 17 / 53 (101) |
| cb_enemy_forest_wolf_idle | `props/combat/cb_enemy_forest_wolf_idle.png` | 512×512 | 160771 | PNG | #5D4A71 #715789 #4A395B #8C6C9C | 13 / 50 (120) |
| cb_enemy_forest_wolf_ko | `props/combat/cb_enemy_forest_wolf_ko.png` | 512×512 | 113577 | PNG | #604A73 #735788 #4A395B #8D6B98 | 14 / 41 (98) |
| cb_enemy_forest_wolf_victory | `props/combat/cb_enemy_forest_wolf_victory.png` | 512×512 | 164064 | PNG | #614A72 #4C395C #745687 #8D6A99 | 15 / 60 (98) |
| cb_enemy_gale_sparrow_attack | `props/combat/cb_enemy_gale_sparrow_attack.png` | 512×512 | 180855 | PNG | #926D64 #6E5351 #523433 #E2A136 | 5 / 12 (98) |
| cb_enemy_gale_sparrow_cast | `props/combat/cb_enemy_gale_sparrow_cast.png` | 512×512 | 236375 | PNG | #936C63 #6D5255 #D89D56 #E4A239 | 4 / 9 (79) |
| cb_enemy_gale_sparrow_hurt | `props/combat/cb_enemy_gale_sparrow_hurt.png` | 512×512 | 227398 | PNG | #926D64 #6D5353 #E3A237 #513435 | 4 / 14 (72) |
| cb_enemy_gale_sparrow_idle | `props/combat/cb_enemy_gale_sparrow_idle.png` | 512×512 | 217891 | PNG | #916C63 #6D5353 #E2A137 #D49B5B | 3 / 9 (109) |
| cb_enemy_gale_sparrow_ko | `props/combat/cb_enemy_gale_sparrow_ko.png` | 512×512 | 136073 | PNG | #916F68 #6D5456 #DAA354 #AC8770 | 4 / 12 (69) |
| cb_enemy_gale_sparrow_victory | `props/combat/cb_enemy_gale_sparrow_victory.png` | 512×512 | 234152 | PNG | #936D64 #6D5354 #D9A057 #AE876E | 4 / 10 (65) |
| cb_enemy_lava_newt_attack | `props/combat/cb_enemy_lava_newt_attack.png` | 512×512 | 148458 | PNG | #5E292E #953534 #9F4E4F #613348 | 11 / 31 (233) |
| cb_enemy_lava_newt_cast | `props/combat/cb_enemy_lava_newt_cast.png` | 512×512 | 188866 | PNG | #5F272D #983333 #A04F54 #9E2C4D | 12 / 38 (242) |
| cb_enemy_lava_newt_hurt | `props/combat/cb_enemy_lava_newt_hurt.png` | 512×512 | 180146 | PNG | #5E282D #963533 #9F4F53 #E4582D | 11 / 34 (242) |
| cb_enemy_lava_newt_idle | `props/combat/cb_enemy_lava_newt_idle.png` | 512×512 | 151230 | PNG | #5D272D #963533 #010001 #A04E4F | 11 / 32 (229) |
| cb_enemy_lava_newt_ko | `props/combat/cb_enemy_lava_newt_ko.png` | 512×512 | 117757 | PNG | #5C2B2C #913731 #9D5252 #6F4C53 | 12 / 45 (176) |
| cb_enemy_lava_newt_victory | `props/combat/cb_enemy_lava_newt_victory.png` | 512×512 | 183390 | PNG | #5D2A2E #963531 #9E5253 #DF552A | 10 / 40 (201) |
| cb_enemy_magma_drake_attack | `props/combat/cb_enemy_magma_drake_attack.png` | 512×512 | 188840 | PNG | #5B2329 #9B282E #010000 #9E5252 | 13 / 36 (211) |
| cb_enemy_magma_drake_cast | `props/combat/cb_enemy_magma_drake_cast.png` | 512×512 | 198959 | PNG | #5C1F26 #9B232B #010000 #DB2827 | 11 / 39 (184) |
| cb_enemy_magma_drake_hurt | `props/combat/cb_enemy_magma_drake_hurt.png` | 512×512 | 201874 | PNG | #5D252B #9B2A30 #9E5455 #000000 | 10 / 38 (194) |
| cb_enemy_magma_drake_idle | `props/combat/cb_enemy_magma_drake_idle.png` | 512×512 | 196866 | PNG | #5B2129 #9B262E #020001 #9F5355 | 12 / 41 (156) |
| cb_enemy_magma_drake_ko | `props/combat/cb_enemy_magma_drake_ko.png` | 512×512 | 132087 | PNG | #582529 #020101 #982F31 #A15651 | 16 / 48 (166) |
| cb_enemy_magma_drake_p2_attack | `props/combat/cb_enemy_magma_drake_p2_attack.png` | 512×512 | 210234 | PNG | #5A2429 #9C272B #010000 #9C5357 | 9 / 29 (203) |
| cb_enemy_magma_drake_p2_cast | `props/combat/cb_enemy_magma_drake_p2_cast.png` | 512×512 | 184734 | PNG | #5B2429 #9B272C #010000 #DD2822 | 8 / 31 (197) |
| cb_enemy_magma_drake_p2_hurt | `props/combat/cb_enemy_magma_drake_p2_hurt.png` | 512×512 | 208135 | PNG | #5B252B #9B282F #9D5257 #010000 | 12 / 32 (204) |
| cb_enemy_magma_drake_p2_idle | `props/combat/cb_enemy_magma_drake_p2_idle.png` | 512×512 | 222669 | PNG | #5B2027 #9A222A #020101 #9E545A | 8 / 36 (178) |
| cb_enemy_magma_drake_p2_ko | `props/combat/cb_enemy_magma_drake_p2_ko.png` | 512×512 | 132087 | PNG | #582529 #020101 #982F31 #A15651 | 16 / 48 (166) |
| cb_enemy_magma_drake_p2_victory | `props/combat/cb_enemy_magma_drake_p2_victory.png` | 512×512 | 192096 | PNG | #5B272C #9B2A2E #9D5457 #000000 | 9 / 41 (191) |
| cb_enemy_magma_drake_victory | `props/combat/cb_enemy_magma_drake_victory.png` | 512×512 | 217530 | PNG | #5B2329 #9C282D #010000 #9E5353 | 15 / 52 (194) |
| cb_enemy_mimic_forest_attack | `props/combat/cb_enemy_mimic_forest_attack.png` | 512×512 | 211914 | PNG | #53302F #9A634F #020101 #6C4C35 | 6 / 23 (181) |
| cb_enemy_mimic_forest_cast | `props/combat/cb_enemy_mimic_forest_cast.png` | 512×512 | 268685 | PNG | #562F30 #9B5E52 #020101 #6E4A36 | 5 / 20 (169) |
| cb_enemy_mimic_forest_hurt | `props/combat/cb_enemy_mimic_forest_hurt.png` | 512×512 | 252920 | PNG | #53322F #99644F #030202 #6C4B35 | 6 / 24 (183) |
| cb_enemy_mimic_forest_idle | `props/combat/cb_enemy_mimic_forest_idle.png` | 512×512 | 233201 | PNG | #523130 #98644F #030102 #6B4B36 | 6 / 17 (177) |
| cb_enemy_mimic_forest_ko | `props/combat/cb_enemy_mimic_forest_ko.png` | 512×512 | 214404 | PNG | #52322C #030202 #99654F #6D4A34 | 5 / 18 (197) |
| cb_enemy_mimic_forest_victory | `props/combat/cb_enemy_mimic_forest_victory.png` | 512×512 | 262391 | PNG | #53312C #040202 #9A634F #6E4A33 | 6 / 23 (184) |
| cb_enemy_mimic_mountain_attack | `props/combat/cb_enemy_mimic_mountain_attack.png` | 512×512 | 191197 | PNG | #040203 #502E37 #573448 #6A4D58 | 12 / 42 (199) |
| cb_enemy_mimic_mountain_cast | `props/combat/cb_enemy_mimic_mountain_cast.png` | 512×512 | 246305 | PNG | #583448 #532E37 #040203 #6C4B58 | 13 / 54 (181) |
| cb_enemy_mimic_mountain_hurt | `props/combat/cb_enemy_mimic_mountain_hurt.png` | 512×512 | 223412 | PNG | #573548 #522F37 #6B4B59 #030203 | 12 / 39 (180) |
| cb_enemy_mimic_mountain_idle | `props/combat/cb_enemy_mimic_mountain_idle.png` | 512×512 | 210415 | PNG | #573448 #522E37 #030203 #6C4B58 | 13 / 37 (175) |
| cb_enemy_mimic_mountain_ko | `props/combat/cb_enemy_mimic_mountain_ko.png` | 512×512 | 188786 | PNG | #694C57 #030203 #4F3038 #523846 | 9 / 41 (182) |
| cb_enemy_mimic_mountain_victory | `props/combat/cb_enemy_mimic_mountain_victory.png` | 512×512 | 235063 | PNG | #512E37 #563548 #040304 #6B4C59 | 13 / 43 (215) |
| cb_enemy_mossling_attack | `props/combat/cb_enemy_mossling_attack.png` | 512×512 | 210209 | PNG | #5E5531 #020201 #A19256 #70614C | 8 / 27 (87) |
| cb_enemy_mossling_cast | `props/combat/cb_enemy_mossling_cast.png` | 512×512 | 232036 | PNG | #5F5532 #020201 #966A57 #A49158 | 8 / 16 (46) |
| cb_enemy_mossling_hurt | `props/combat/cb_enemy_mossling_hurt.png` | 512×512 | 212961 | PNG | #605731 #020101 #A29553 #9D9933 | 8 / 20 (61) |
| cb_enemy_mossling_idle | `props/combat/cb_enemy_mossling_idle.png` | 512×512 | 221236 | PNG | #605633 #020201 #9F9254 #70634C | 9 / 20 (58) |
| cb_enemy_mossling_ko | `props/combat/cb_enemy_mossling_ko.png` | 512×512 | 185652 | PNG | #615632 #9F9433 #6F5D49 #010101 | 12 / 22 (106) |
| cb_enemy_mossling_victory | `props/combat/cb_enemy_mossling_victory.png` | 512×512 | 242714 | PNG | #605531 #030302 #A29532 #4A362E | 9 / 38 (108) |
| cb_enemy_old_treant_attack | `props/combat/cb_enemy_old_treant_attack.png` | 512×512 | 173775 | PNG | #4E352E #956956 #644C34 #6C554C | 3 / 13 (142) |
| cb_enemy_old_treant_cast | `props/combat/cb_enemy_old_treant_cast.png` | 512×512 | 168277 | PNG | #51322C #9A6350 #694B32 #010101 | 6 / 26 (128) |
| cb_enemy_old_treant_hurt | `props/combat/cb_enemy_old_treant_hurt.png` | 512×512 | 176320 | PNG | #4D352E #644C33 #956951 #010101 | 4 / 20 (166) |
| cb_enemy_old_treant_idle | `props/combat/cb_enemy_old_treant_idle.png` | 512×512 | 191824 | PNG | #50342C #694C31 #9A644E #010101 | 4 / 16 (146) |
| cb_enemy_old_treant_ko | `props/combat/cb_enemy_old_treant_ko.png` | 512×512 | 137339 | PNG | #4B362D #010101 #624C33 #936C54 | 3 / 12 (111) |
| cb_enemy_old_treant_p2_attack | `props/combat/cb_enemy_old_treant_p2_attack.png` | 512×512 | 212727 | PNG | #522F2F #9D6155 #020101 #684D2E | 4 / 12 (162) |
| cb_enemy_old_treant_p2_cast | `props/combat/cb_enemy_old_treant_p2_cast.png` | 512×512 | 205715 | PNG | #542F30 #9B6157 #010000 #694E2F | 3 / 10 (144) |
| cb_enemy_old_treant_p2_hurt | `props/combat/cb_enemy_old_treant_p2_hurt.png` | 512×512 | 205613 | PNG | #56302E #9D5F53 #6D4E2D #010000 | 3 / 9 (118) |
| cb_enemy_old_treant_p2_idle | `props/combat/cb_enemy_old_treant_p2_idle.png` | 512×512 | 226696 | PNG | #552F2D #9E6053 #6B4D2D #010000 | 3 / 8 (144) |
| cb_enemy_old_treant_p2_ko | `props/combat/cb_enemy_old_treant_p2_ko.png` | 512×512 | 137339 | PNG | #4B362D #010101 #624C33 #936C54 | 3 / 12 (111) |
| cb_enemy_old_treant_p2_victory | `props/combat/cb_enemy_old_treant_p2_victory.png` | 512×512 | 205478 | PNG | #562E2F #9D5B55 #010000 #97255E | 4 / 14 (166) |
| cb_enemy_old_treant_victory | `props/combat/cb_enemy_old_treant_victory.png` | 512×512 | 196296 | PNG | #4F352E #664C33 #976751 #010101 | 4 / 22 (132) |
| cb_enemy_ore_golem_attack | `props/combat/cb_enemy_ore_golem_attack.png` | 512×512 | 205529 | PNG | #582A2E #040203 #5C2C4C #9B5257 | 37 / 90 (203) |
| cb_enemy_ore_golem_cast | `props/combat/cb_enemy_ore_golem_cast.png` | 512×512 | 263262 | PNG | #5B2B2E #612C4B #030202 #9D4832 | 28 / 87 (213) |
| cb_enemy_ore_golem_hurt | `props/combat/cb_enemy_ore_golem_hurt.png` | 512×512 | 234114 | PNG | #592B2E #030202 #5F2C4A #9C4833 | 30 / 108 (197) |
| cb_enemy_ore_golem_idle | `props/combat/cb_enemy_ore_golem_idle.png` | 512×512 | 252055 | PNG | #5B2A2D #5F2B4D #040203 #9F4931 | 23 / 77 (216) |
| cb_enemy_ore_golem_ko | `props/combat/cb_enemy_ore_golem_ko.png` | 512×512 | 152564 | PNG | #543235 #030202 #985854 #563448 | 29 / 65 (170) |
| cb_enemy_ore_golem_victory | `props/combat/cb_enemy_ore_golem_victory.png` | 512×512 | 235390 | PNG | #5A2E31 #5F2F4B #030203 #9F5450 | 28 / 88 (226) |
| cb_enemy_rock_beetle_attack | `props/combat/cb_enemy_rock_beetle_attack.png` | 512×512 | 161162 | PNG | #685560 #020202 #4B3237 #92686A | 11 / 27 (136) |
| cb_enemy_rock_beetle_cast | `props/combat/cb_enemy_rock_beetle_cast.png` | 512×512 | 224556 | PNG | #68525E #040303 #4C3237 #533549 | 15 / 59 (144) |
| cb_enemy_rock_beetle_hurt | `props/combat/cb_enemy_rock_beetle_hurt.png` | 512×512 | 225667 | PNG | #68535E #040304 #4C3238 #91686B | 13 / 55 (135) |
| cb_enemy_rock_beetle_idle | `props/combat/cb_enemy_rock_beetle_idle.png` | 512×512 | 205388 | PNG | #695560 #030203 #926769 #4C3136 | 11 / 40 (136) |
| cb_enemy_rock_beetle_ko | `props/combat/cb_enemy_rock_beetle_ko.png` | 512×512 | 130961 | PNG | #685560 #020101 #916869 #4B3438 | 12 / 24 (126) |
| cb_enemy_rock_beetle_victory | `props/combat/cb_enemy_rock_beetle_victory.png` | 512×512 | 222253 | PNG | #67535E #040304 #4D3846 #4C3438 | 16 / 49 (145) |
| cb_enemy_rune_wisp_attack | `props/combat/cb_enemy_rune_wisp_attack.png` | 512×512 | 182534 | PNG | #F8D69B #DFAA70 #FCF0C9 #AF7448 | — |
| cb_enemy_rune_wisp_cast | `props/combat/cb_enemy_rune_wisp_cast.png` | 512×512 | 153555 | PNG | #FAD89C #E1A96F #B07549 #FBF0CC | — |
| cb_enemy_rune_wisp_hurt | `props/combat/cb_enemy_rune_wisp_hurt.png` | 512×512 | 147225 | PNG | #F8D59A #E2AC72 #E7B48B #F7F0CF | — |
| cb_enemy_rune_wisp_idle | `props/combat/cb_enemy_rune_wisp_idle.png` | 512×512 | 136830 | PNG | #F9D79C #E1AA6F #FCF0C8 #B07549 | — |
| cb_enemy_rune_wisp_ko | `props/combat/cb_enemy_rune_wisp_ko.png` | 512×512 | 125173 | PNG | #F9D79D #E3AE73 #985B30 #E8B28B | — |
| cb_enemy_rune_wisp_victory | `props/combat/cb_enemy_rune_wisp_victory.png` | 512×512 | 193935 | PNG | #F9D79D #DFAA71 #FCF0C9 #E3B28D | — |
| cb_enemy_shadow_priest_attack | `props/combat/cb_enemy_shadow_priest_attack.png` | 512×512 | 168631 | PNG | #9B4DA1 #5D2861 #020001 #793A87 | 6 / 45 (109) |
| cb_enemy_shadow_priest_cast | `props/combat/cb_enemy_shadow_priest_cast.png` | 512×512 | 202027 | PNG | #994BA0 #5D2960 #030002 #A06854 | 7 / 60 (92) |
| cb_enemy_shadow_priest_hurt | `props/combat/cb_enemy_shadow_priest_hurt.png` | 512×512 | 145989 | PNG | #994BA0 #5E2963 #020001 #A06753 | 7 / 76 (124) |
| cb_enemy_shadow_priest_idle | `props/combat/cb_enemy_shadow_priest_idle.png` | 512×512 | 166175 | PNG | #984B9F #5E2961 #020001 #52252A | 6 / 55 (105) |
| cb_enemy_shadow_priest_ko | `props/combat/cb_enemy_shadow_priest_ko.png` | 512×512 | 134315 | PNG | #9C4FA0 #56292D #020001 #996150 | 6 / 22 (76) |
| cb_enemy_shadow_priest_victory | `props/combat/cb_enemy_shadow_priest_victory.png` | 512×512 | 165699 | PNG | #9B4CA2 #5E2960 #020001 #A06753 | 9 / 58 (115) |
| cb_enemy_snow_goat_attack | `props/combat/cb_enemy_snow_goat_attack.png` | 512×512 | 155764 | PNG | #5C5569 #9C95AB #706E8B #DDDCE2 | 4 / 17 (28) |
| cb_enemy_snow_goat_cast | `props/combat/cb_enemy_snow_goat_cast.png` | 512×512 | 225328 | PNG | #5C566B #9995AC #6F6F8C #D9DCE4 | 4 / 12 (27) |
| cb_enemy_snow_goat_hurt | `props/combat/cb_enemy_snow_goat_hurt.png` | 512×512 | 191610 | PNG | #5D566A #9C96AA #706F8B #DCDBE1 | 2 / 9 (23) |
| cb_enemy_snow_goat_idle | `props/combat/cb_enemy_snow_goat_idle.png` | 512×512 | 198159 | PNG | #5D5569 #9B95A9 #706F8B #DDDDE3 | 2 / 5 (24) |
| cb_enemy_snow_goat_ko | `props/combat/cb_enemy_snow_goat_ko.png` | 512×512 | 155609 | PNG | #5E5668 #9B95A6 #6F6F89 #E0E0E4 | 4 / 11 (48) |
| cb_enemy_snow_goat_victory | `props/combat/cb_enemy_snow_goat_victory.png` | 512×512 | 221687 | PNG | #5D5567 #9C96A6 #6F708A #DEDDE1 | 2 / 10 (33) |
| cb_enemy_stone_sentinel_attack | `props/combat/cb_enemy_stone_sentinel_attack.png` | 512×512 | 152522 | PNG | #F4D2A5 #CB9E74 #DCB48E #AD915A | — |
| cb_enemy_stone_sentinel_cast | `props/combat/cb_enemy_stone_sentinel_cast.png` | 512×512 | 157648 | PNG | #F4D1A3 #AC9257 #DDB48B #CB9E72 | — |
| cb_enemy_stone_sentinel_hurt | `props/combat/cb_enemy_stone_sentinel_hurt.png` | 512×512 | 175324 | PNG | #F3D0A3 #DCB38B #AA9257 #CA9F73 | — |
| cb_enemy_stone_sentinel_idle | `props/combat/cb_enemy_stone_sentinel_idle.png` | 512×512 | 166002 | PNG | #F3D0A3 #DCB48C #A99256 #CA9F73 | — |
| cb_enemy_stone_sentinel_ko | `props/combat/cb_enemy_stone_sentinel_ko.png` | 512×512 | 146097 | PNG | #F3D1A4 #DCB48E #AC9258 #9F6F4F | — |
| cb_enemy_stone_sentinel_victory | `props/combat/cb_enemy_stone_sentinel_victory.png` | 512×512 | 259739 | PNG | #EFD0A6 #D5B59A #AB9258 #CA9D73 | — |
| cb_enemy_thorn_sprout_attack | `props/combat/cb_enemy_thorn_sprout_attack.png` | 512×512 | 187843 | PNG | #5A5B2E #999A31 #020101 #503031 | 20 / 63 (145) |
| cb_enemy_thorn_sprout_cast | `props/combat/cb_enemy_thorn_sprout_cast.png` | 512×512 | 227530 | PNG | #5D5D30 #989B33 #6E574D #975F5D | 11 / 65 (111) |
| cb_enemy_thorn_sprout_hurt | `props/combat/cb_enemy_thorn_sprout_hurt.png` | 512×512 | 192811 | PNG | #5C5E2E #969632 #010101 #6F624D | 14 / 52 (121) |
| cb_enemy_thorn_sprout_idle | `props/combat/cb_enemy_thorn_sprout_idle.png` | 512×512 | 205471 | PNG | #5B5D2E #979730 #010101 #70654D | 14 / 68 (125) |
| cb_enemy_thorn_sprout_ko | `props/combat/cb_enemy_thorn_sprout_ko.png` | 512×512 | 151978 | PNG | #605F31 #999735 #020101 #6F654C | 20 / 65 (108) |
| cb_enemy_thorn_sprout_victory | `props/combat/cb_enemy_thorn_sprout_victory.png` | 512×512 | 195234 | PNG | #5C5C2F #9B9932 #958E48 #4F3130 | 19 / 95 (101) |
| cb_enemy_thunder_ram_attack | `props/combat/cb_enemy_thunder_ram_attack.png` | 512×512 | 203670 | PNG | #4C364D #654C67 #040304 #985E33 | 26 / 84 (125) |
| cb_enemy_thunder_ram_cast | `props/combat/cb_enemy_thunder_ram_cast.png` | 512×512 | 313354 | PNG | #4C354D #654C67 #080608 #93688E | 21 / 120 (168) |
| cb_enemy_thunder_ram_hurt | `props/combat/cb_enemy_thunder_ram_hurt.png` | 512×512 | 279813 | PNG | #4C364E #654C67 #070507 #91688D | 19 / 111 (145) |
| cb_enemy_thunder_ram_idle | `props/combat/cb_enemy_thunder_ram_idle.png` | 512×512 | 291099 | PNG | #4D354E #664C67 #070507 #91698E | 18 / 114 (153) |
| cb_enemy_thunder_ram_ko | `props/combat/cb_enemy_thunder_ram_ko.png` | 512×512 | 177426 | PNG | #4A3651 #644B6A #020102 #9F6C4F | 19 / 58 (141) |
| cb_enemy_thunder_ram_victory | `props/combat/cb_enemy_thunder_ram_victory.png` | 512×512 | 289675 | PNG | #4C3553 #634A6B #050405 #8F6994 | 20 / 153 (148) |
| cb_enemy_tide_wraith_attack | `props/combat/cb_enemy_tide_wraith_attack.png` | 512×512 | 203030 | PNG | #95B0AA #6D9196 #566662 #96A376 | 5 / 5 (1) |
| cb_enemy_tide_wraith_cast | `props/combat/cb_enemy_tide_wraith_cast.png` | 512×512 | 228047 | PNG | #6E969C #95B1A8 #A3D0CE #576964 | 5 / 5 (1) |
| cb_enemy_tide_wraith_hurt | `props/combat/cb_enemy_tide_wraith_hurt.png` | 512×512 | 204267 | PNG | #96B2A8 #6C8F94 #566762 #94A477 | 4 / 3 (2) |
| cb_enemy_tide_wraith_idle | `props/combat/cb_enemy_tide_wraith_idle.png` | 512×512 | 211423 | PNG | #97B1A6 #556864 #6C9095 #95A477 | 6 / 2 (2) |
| cb_enemy_tide_wraith_ko | `props/combat/cb_enemy_tide_wraith_ko.png` | 512×512 | 162084 | PNG | #96B2A9 #536560 #6E9196 #95A577 | 5 / 5 (4) |
| cb_enemy_tide_wraith_victory | `props/combat/cb_enemy_tide_wraith_victory.png` | 512×512 | 234313 | PNG | #98B1A7 #6D9095 #59675F #94A476 | — |
| cb_enemy_wolf_alpha_attack | `props/combat/cb_enemy_wolf_alpha_attack.png` | 512×512 | 166239 | PNG | #4D345D #634A73 #72558A #906B99 | 17 / 47 (99) |
| cb_enemy_wolf_alpha_cast | `props/combat/cb_enemy_wolf_alpha_cast.png` | 512×512 | 191168 | PNG | #503460 #96669E #72538A #634974 | 13 / 38 (72) |
| cb_enemy_wolf_alpha_hurt | `props/combat/cb_enemy_wolf_alpha_hurt.png` | 512×512 | 182112 | PNG | #4D355E #624973 #71558A #906B9A | 16 / 35 (80) |
| cb_enemy_wolf_alpha_idle | `props/combat/cb_enemy_wolf_alpha_idle.png` | 512×512 | 185907 | PNG | #4E355F #634A74 #72558A #91699A | 13 / 40 (77) |
| cb_enemy_wolf_alpha_ko | `props/combat/cb_enemy_wolf_alpha_ko.png` | 512×512 | 143314 | PNG | #49375A #5E4970 #3A2C48 #705788 | 15 / 37 (98) |
| cb_enemy_wolf_alpha_victory | `props/combat/cb_enemy_wolf_alpha_victory.png` | 512×512 | 198717 | PNG | #4D355E #624A72 #715488 #916A96 | 15 / 47 (87) |
| cb_fish_betta_attack | `props/combat/cb_fish_betta_attack.png` | 512×512 | 180473 | PNG | #E79AA7 #DA6462 #DDA2C7 #9E3747 | 5 / 7 (70) |
| cb_fish_betta_cast | `props/combat/cb_fish_betta_cast.png` | 512×512 | 219291 | PNG | #EA9CA6 #DC6764 #DEA4C7 #B05062 | 4 / 5 (57) |
| cb_fish_betta_hurt | `props/combat/cb_fish_betta_hurt.png` | 512×512 | 201396 | PNG | #DC645C #E899A2 #DBA3CC #A13230 | 5 / 7 (145) |
| cb_fish_betta_idle | `props/combat/cb_fish_betta_idle.png` | 512×512 | 189389 | PNG | #DA6360 #E79AA7 #DCA2C7 #9F3746 | 5 / 7 (56) |
| cb_fish_betta_ko | `props/combat/cb_fish_betta_ko.png` | 512×512 | 203143 | PNG | #DC625B #DDA3CD #E696A3 #A0322F | 5 / 7 (142) |
| cb_fish_betta_move1 | `props/combat/cb_fish_betta_move1.png` | 512×512 | 195369 | PNG | #DEA2D0 #E05E61 #EA95A7 #8F322C | 5 / 8 (102) |
| cb_fish_betta_move2 | `props/combat/cb_fish_betta_move2.png` | 512×512 | 209138 | PNG | #E5605D #ED99A7 #DDA3D1 #91322C | 5 / 7 (74) |
| cb_fish_betta_move3 | `props/combat/cb_fish_betta_move3.png` | 512×512 | 210634 | PNG | #E35F5F #E1A4D2 #EE96A6 #91332D | 5 / 8 (96) |
| cb_fish_betta_victory | `props/combat/cb_fish_betta_victory.png` | 512×512 | 227711 | PNG | #DE635A #E697A4 #E0A6CD #A43431 | 4 / 6 (137) |
| cb_fish_pufferfish_attack | `props/combat/cb_fish_pufferfish_attack.png` | 512×512 | 197997 | PNG | #F6D89F #FCCA5E #EAAF53 #FAEECB | 7 / 8 (56) |
| cb_fish_pufferfish_cast | `props/combat/cb_fish_pufferfish_cast.png` | 512×512 | 224774 | PNG | #F8DBA1 #FACA63 #EAAE52 #FAEECC | 7 / 11 (71) |
| cb_fish_pufferfish_hurt | `props/combat/cb_fish_pufferfish_hurt.png` | 512×512 | 197847 | PNG | #F6D69F #FBC95D #EDB151 #935425 | 7 / 8 (59) |
| cb_fish_pufferfish_idle | `props/combat/cb_fish_pufferfish_idle.png` | 512×512 | 181098 | PNG | #F6D8A0 #FBCA5E #ECB051 #FAEECC | 7 / 8 (68) |
| cb_fish_pufferfish_ko | `props/combat/cb_fish_pufferfish_ko.png` | 512×512 | 171312 | PNG | #FADEA8 #F0B14D #FCF0CD #F9C763 | 7 / 10 (46) |
| cb_fish_pufferfish_victory | `props/combat/cb_fish_pufferfish_victory.png` | 512×512 | 203028 | PNG | #F6D69E #FBC960 #EDB04F #FAEECC | 7 / 9 (61) |
| cb_pig_boar_attack | `props/combat/cb_pig_boar_attack.png` | 512×512 | 236669 | PNG | #DD8C64 #CB7754 #AA6449 #683325 | 13 / 43 (67) |
| cb_pig_boar_cast | `props/combat/cb_pig_boar_cast.png` | 512×512 | 220493 | PNG | #DD8D65 #683124 #AA6449 #CE7755 | 11 / 34 (66) |
| cb_pig_boar_hurt | `props/combat/cb_pig_boar_hurt.png` | 512×512 | 239223 | PNG | #DF8E66 #683325 #CC7754 #A96449 | 14 / 35 (65) |
| cb_pig_boar_idle | `props/combat/cb_pig_boar_idle.png` | 512×512 | 248868 | PNG | #DF8D65 #CD7754 #AA6449 #683326 | 19 / 51 (56) |
| cb_pig_boar_ko | `props/combat/cb_pig_boar_ko.png` | 512×512 | 227920 | PNG | #DF8D66 #653123 #A96449 #CE7655 | 8 / 42 (68) |
| cb_pig_boar_victory | `props/combat/cb_pig_boar_victory.png` | 512×512 | 197466 | PNG | #DF8E67 #CD7755 #A96449 #693225 | 6 / 36 (91) |
| cb_pig_crystal_attack | `props/combat/cb_pig_crystal_attack.png` | 512×512 | 210451 | PNG | #DCECF2 #ABD4EF #93AFDD #6461A1 | 4 / 5 (63) |
| cb_pig_crystal_cast | `props/combat/cb_pig_crystal_cast.png` | 512×512 | 217838 | PNG | #DDECF0 #ADD2EE #94AFDD #6564A4 | 4 / 5 (92) |
| cb_pig_crystal_hurt | `props/combat/cb_pig_crystal_hurt.png` | 512×512 | 208923 | PNG | #DEECF1 #AED6F0 #95AFDD #6864A3 | 4 / 5 (67) |
| cb_pig_crystal_idle | `props/combat/cb_pig_crystal_idle.png` | 512×512 | 216004 | PNG | #DDEBF0 #AFD6F0 #95AFDD #6762A4 | 4 / 6 (82) |
| cb_pig_crystal_ko | `props/combat/cb_pig_crystal_ko.png` | 512×512 | 197195 | PNG | #DEECF0 #AED5F0 #96AFDC #6864A3 | 3 / 5 (74) |
| cb_pig_crystal_victory | `props/combat/cb_pig_crystal_victory.png` | 512×512 | 209564 | PNG | #DEEDF0 #ADD4EF #95AEDC #6864A2 | 4 / 4 (59) |
| cb_pig_dragon_attack | `props/combat/cb_pig_dragon_attack.png` | 512×512 | 237269 | PNG | #FBB04C #EF9833 #FDCA62 #6C2E0D | 7 / 20 (104) |
| cb_pig_dragon_cast | `props/combat/cb_pig_dragon_cast.png` | 512×512 | 238300 | PNG | #FAB04E #EF9733 #FDCA63 #6C2D0D | 7 / 24 (88) |
| cb_pig_dragon_hurt | `props/combat/cb_pig_dragon_hurt.png` | 512×512 | 246984 | PNG | #FBB04E #F09833 #FDCA65 #6E2D0D | 7 / 20 (103) |
| cb_pig_dragon_idle | `props/combat/cb_pig_dragon_idle.png` | 512×512 | 235360 | PNG | #FBB04D #F19B34 #FDCB65 #6B2E0D | 7 / 24 (90) |
| cb_pig_dragon_ko | `props/combat/cb_pig_dragon_ko.png` | 512×512 | 241963 | PNG | #FBB04E #F09833 #FCC963 #6C2C0D | 6 / 12 (87) |
| cb_pig_dragon_victory | `props/combat/cb_pig_dragon_victory.png` | 512×512 | 242197 | PNG | #FBB04D #EF9834 #FDCA65 #6E2D0D | 7 / 23 (100) |
| cb_pig_galaxy_attack | `props/combat/cb_pig_galaxy_attack.png` | 512×512 | 268299 | PNG | #F0A1A2 #FBD6CA #FBD2AC #A495DF | 4 / 18 (21) |
| cb_pig_galaxy_cast | `props/combat/cb_pig_galaxy_cast.png` | 512×512 | 240628 | PNG | #F1A1A2 #FBD5CA #FBD0B0 #A395E0 | 4 / 22 (40) |
| cb_pig_galaxy_hurt | `props/combat/cb_pig_galaxy_hurt.png` | 512×512 | 252622 | PNG | #F1A2A2 #FAD3C8 #FBCFB1 #A398DF | 6 / 20 (46) |
| cb_pig_galaxy_idle | `props/combat/cb_pig_galaxy_idle.png` | 512×512 | 257446 | PNG | #F1A2A2 #FBD6CA #FBD1AE #A395E1 | 4 / 22 (42) |
| cb_pig_galaxy_ko | `props/combat/cb_pig_galaxy_ko.png` | 512×512 | 246264 | PNG | #F1A3A3 #FBD4C8 #FBD0AF #DA9ED4 | 16 / 37 (34) |
| cb_pig_galaxy_victory | `props/combat/cb_pig_galaxy_victory.png` | 512×512 | 260807 | PNG | #F2A2A2 #FBD4C8 #FBCFB0 #A496E0 | 5 / 19 (32) |
| cb_pig_hedgehog_attack | `props/combat/cb_pig_hedgehog_attack.png` | 512×512 | 244290 | PNG | #FCDAC9 #A7532F #FCCDB6 #F8A994 | 6 / 20 (84) |
| cb_pig_hedgehog_cast | `props/combat/cb_pig_hedgehog_cast.png` | 512×512 | 236683 | PNG | #FCDBCB #F8A996 #FCCCB5 #A75330 | 5 / 22 (87) |
| cb_pig_hedgehog_hurt | `props/combat/cb_pig_hedgehog_hurt.png` | 512×512 | 242929 | PNG | #FBDACA #A7532F #FCCCB5 #F8A794 | 6 / 19 (84) |
| cb_pig_hedgehog_idle | `props/combat/cb_pig_hedgehog_idle.png` | 512×512 | 233547 | PNG | #FCDAC9 #FCCDB6 #A7532F #F9A794 | 5 / 23 (103) |
| cb_pig_hedgehog_ko | `props/combat/cb_pig_hedgehog_ko.png` | 512×512 | 237066 | PNG | #FCDAC8 #FCCDB7 #A4512F #F8A693 | 5 / 31 (80) |
| cb_pig_hedgehog_victory | `props/combat/cb_pig_hedgehog_victory.png` | 512×512 | 239562 | PNG | #FCDAC8 #FCCCB6 #F8A693 #A65230 | 5 / 23 (100) |
| cb_pig_knight_attack | `props/combat/cb_pig_knight_attack.png` | 512×512 | 223208 | PNG | #FAA99A #E3E2E0 #989DA8 #595763 | 6 / 34 (140) |
| cb_pig_knight_cast | `props/combat/cb_pig_knight_cast.png` | 512×512 | 225480 | PNG | #FAA899 #E3E2E2 #979CA8 #585865 | 6 / 38 (154) |
| cb_pig_knight_hurt | `props/combat/cb_pig_knight_hurt.png` | 512×512 | 205351 | PNG | #F5A896 #A0A2A8 #E2DED9 #635F69 | 19 / 31 (26) |
| cb_pig_knight_idle | `props/combat/cb_pig_knight_idle.png` | 512×512 | 224565 | PNG | #FAA89A #E3E2E0 #999FAA #575864 | 6 / 26 (128) |
| cb_pig_knight_ko | `props/combat/cb_pig_knight_ko.png` | 512×512 | 193842 | PNG | #F6AB99 #A1A3AA #E3DDD7 #625E69 | 27 / 40 (28) |
| cb_pig_knight_victory | `props/combat/cb_pig_knight_victory.png` | 512×512 | 213624 | PNG | #F6AA98 #A1A3A9 #E4DED8 #625F6A | 24 / 35 (24) |
| cb_pig_ninja_attack | `props/combat/cb_pig_ninja_attack.png` | 512×512 | 273208 | PNG | #5E505B #592723 #030202 #463A47 | 22 / 122 (83) |
| cb_pig_ninja_cast | `props/combat/cb_pig_ninja_cast.png` | 512×512 | 259325 | PNG | #5D4F5B #572925 #030202 #453A47 | 6 / 59 (97) |
| cb_pig_ninja_hurt | `props/combat/cb_pig_ninja_hurt.png` | 512×512 | 251319 | PNG | #5D4F59 #572724 #030102 #946B64 | 20 / 97 (86) |
| cb_pig_ninja_idle | `props/combat/cb_pig_ninja_idle.png` | 512×512 | 272108 | PNG | #5D505C #582824 #040202 #453A47 | 31 / 275 (89) |
| cb_pig_ninja_ko | `props/combat/cb_pig_ninja_ko.png` | 512×512 | 267148 | PNG | #60515D #582823 #F1A893 #030202 | 29 / 86 (87) |
| cb_pig_ninja_victory | `props/combat/cb_pig_ninja_victory.png` | 512×512 | 270666 | PNG | #5E4F5A #572823 #030202 #F0AA94 | 20 / 85 (98) |
| cb_pig_phoenix_attack | `props/combat/cb_pig_phoenix_attack.png` | 512×512 | 272696 | PNG | #FAA35B #E55F2F #FDCD6A #F79435 | 5 / 14 (37) |
| cb_pig_phoenix_cast | `props/combat/cb_pig_phoenix_cast.png` | 512×512 | 252658 | PNG | #FAA15F #FDCD6D #E65830 #FCE290 | 6 / 19 (27) |
| cb_pig_phoenix_hurt | `props/combat/cb_pig_phoenix_hurt.png` | 512×512 | 189135 | PNG | #F9A25D #FCCE6D #E55D2F #FCDD8D | 8 / 14 (32) |
| cb_pig_phoenix_idle | `props/combat/cb_pig_phoenix_idle.png` | 512×512 | 248193 | PNG | #FAA35C #FDCD69 #E75B2D #DA3227 | 6 / 18 (38) |
| cb_pig_phoenix_ko | `props/combat/cb_pig_phoenix_ko.png` | 512×512 | 160637 | PNG | #F9A05E #FCCC6B #E55C2F #F3AA93 | 14 / 31 (24) |
| cb_pig_phoenix_victory | `props/combat/cb_pig_phoenix_victory.png` | 512×512 | 255717 | PNG | #FAA35D #FDCF6C #E95B2E #FBDF8E | 5 / 15 (33) |
| cb_pig_pirate_attack | `props/combat/cb_pig_pirate_attack.png` | 512×512 | 241630 | PNG | #F8AC9B #592F21 #6D4838 #F9C8B0 | 6 / 30 (89) |
| cb_pig_pirate_cast | `props/combat/cb_pig_pirate_cast.png` | 512×512 | 209469 | PNG | #F6AB9A #5A2F21 #F9C8B2 #6C4738 | 5 / 19 (77) |
| cb_pig_pirate_hurt | `props/combat/cb_pig_pirate_hurt.png` | 512×512 | 221299 | PNG | #F8AC9B #592F21 #6D4637 #935130 | 6 / 20 (102) |
| cb_pig_pirate_idle | `props/combat/cb_pig_pirate_idle.png` | 512×512 | 231855 | PNG | #F8AB9A #593021 #6D4738 #925130 | 8 / 38 (95) |
| cb_pig_pirate_ko | `props/combat/cb_pig_pirate_ko.png` | 512×512 | 233384 | PNG | #F8AC9B #5A2F21 #6C4535 #945030 | 6 / 29 (102) |
| cb_pig_pirate_victory | `props/combat/cb_pig_pirate_victory.png` | 512×512 | 205620 | PNG | #F6AA9A #F9CAB1 #5A2F22 #6C4738 | 6 / 20 (58) |
| cb_pig_poseidon_attack | `props/combat/cb_pig_poseidon_attack.png` | 512×512 | 230028 | PNG | #F6AB9C #FAC6B1 #F1E2DC #9D6557 | 6 / 20 (48) |
| cb_pig_poseidon_cast | `props/combat/cb_pig_poseidon_cast.png` | 512×512 | 236540 | PNG | #F5A99B #F1E2DC #FBC6B3 #A6CEAD | 8 / 23 (44) |
| cb_pig_poseidon_hurt | `props/combat/cb_pig_poseidon_hurt.png` | 512×512 | 232741 | PNG | #F5A99B #ECE3DF #FBC6B4 #A5CEAC | 9 / 25 (37) |
| cb_pig_poseidon_idle | `props/combat/cb_pig_poseidon_idle.png` | 512×512 | 251771 | PNG | #F5A89B #FAC7B2 #A7CFAD #F1E3DD | 5 / 21 (54) |
| cb_pig_poseidon_ko | `props/combat/cb_pig_poseidon_ko.png` | 512×512 | 210394 | PNG | #F5AA9C #FBC6B3 #A8D0AE #F1E0D9 | 8 / 27 (33) |
| cb_pig_poseidon_victory | `props/combat/cb_pig_poseidon_victory.png` | 512×512 | 242933 | PNG | #F4A899 #FBC7B4 #F2E3DD #A6CFAD | 7 / 19 (53) |
| cb_pig_robot_attack | `props/combat/cb_pig_robot_attack.png` | 512×512 | 274069 | PNG | #AA9496 #D0AEA5 #64565A #EBCAB6 | 7 / 20 (100) |
| cb_pig_robot_cast | `props/combat/cb_pig_robot_cast.png` | 512×512 | 284481 | PNG | #A99293 #D1ADA3 #66575C #EFCCB4 | 6 / 13 (116) |
| cb_pig_robot_hurt | `props/combat/cb_pig_robot_hurt.png` | 512×512 | 283206 | PNG | #AA9596 #D4AEA3 #645659 #EDCAB4 | 7 / 22 (103) |
| cb_pig_robot_idle | `props/combat/cb_pig_robot_idle.png` | 512×512 | 296136 | PNG | #AC9597 #D0AEA7 #625559 #E9C9B7 | 6 / 24 (96) |
| cb_pig_robot_ko | `props/combat/cb_pig_robot_ko.png` | 512×512 | 250244 | PNG | #AB9397 #D3ADA4 #625357 #EDCBB5 | 6 / 23 (94) |
| cb_pig_robot_victory | `props/combat/cb_pig_robot_victory.png` | 512×512 | 259092 | PNG | #AA9396 #D3ADA3 #EDCAB5 #65575B | 6 / 21 (87) |
| cb_pig_samurai_attack | `props/combat/cb_pig_samurai_attack.png` | 512×512 | 225298 | PNG | #5C2315 #9E2F1D #F7AC9A #E69368 | 5 / 14 (107) |
| cb_pig_samurai_cast | `props/combat/cb_pig_samurai_cast.png` | 512×512 | 186148 | PNG | #5E2316 #9F2F1E #F7AD9A #DB6F5D | 5 / 20 (85) |
| cb_pig_samurai_hurt | `props/combat/cb_pig_samurai_hurt.png` | 512×512 | 205574 | PNG | #5C2215 #9F2F1D #F7AC9A #DE6F5A | 6 / 21 (92) |
| cb_pig_samurai_idle | `props/combat/cb_pig_samurai_idle.png` | 512×512 | 203879 | PNG | #5B2214 #9F2F1D #F7AC9A #D64E2E | 6 / 20 (89) |
| cb_pig_samurai_ko | `props/combat/cb_pig_samurai_ko.png` | 512×512 | 235834 | PNG | #5B2114 #A02F1E #EAAFA2 #E06E59 | 6 / 19 (42) |
| cb_pig_samurai_victory | `props/combat/cb_pig_samurai_victory.png` | 512×512 | 200466 | PNG | #5B2316 #F8AD9A #9E2F1E #EA916C | 6 / 15 (82) |
| cb_pig_sunflower_attack | `props/combat/cb_pig_sunflower_attack.png` | 512×512 | 256817 | PNG | #F9AA9E #F7A517 #FCC3B6 #A14E12 | 8 / 29 (73) |
| cb_pig_sunflower_cast | `props/combat/cb_pig_sunflower_cast.png` | 512×512 | 257387 | PNG | #F8A79B #F7A617 #FCC4B7 #A24E13 | 15 / 28 (67) |
| cb_pig_sunflower_hurt | `props/combat/cb_pig_sunflower_hurt.png` | 512×512 | 240249 | PNG | #F9A99D #F7A617 #FCC3B6 #A24E12 | 8 / 27 (74) |
| cb_pig_sunflower_idle | `props/combat/cb_pig_sunflower_idle.png` | 512×512 | 251814 | PNG | #F9A89C #F7A618 #A24E10 #FCC3B6 | 8 / 24 (47) |
| cb_pig_sunflower_ko | `props/combat/cb_pig_sunflower_ko.png` | 512×512 | 228781 | PNG | #F9AA9E #F8A818 #A24E13 #FDC62F | 7 / 36 (66) |
| cb_pig_sunflower_victory | `props/combat/cb_pig_sunflower_victory.png` | 512×512 | 239087 | PNG | #F9AB9E #F8A617 #FBC4B5 #A04E14 | 7 / 33 (53) |
| cb_pig_thienlong_attack | `props/combat/cb_pig_thienlong_attack.png` | 512×512 | 251720 | PNG | #FBE4D4 #F4D0AC #F1AB95 #EAA05E | 16 / 20 (20) |
| cb_pig_thienlong_cast | `props/combat/cb_pig_thienlong_cast.png` | 512×512 | 261953 | PNG | #FBE6D6 #F5D0AB #F2AD96 #E8A15E | 4 / 17 (20) |
| cb_pig_thienlong_hurt | `props/combat/cb_pig_thienlong_hurt.png` | 512×512 | 268439 | PNG | #FAE5D6 #F6D1AC #F3AA96 #EBA25C | 13 / 18 (32) |
| cb_pig_thienlong_idle | `props/combat/cb_pig_thienlong_idle.png` | 512×512 | 272193 | PNG | #FBE5D6 #F8D0AC #F4AA97 #ECA35B | 7 / 21 (17) |
| cb_pig_thienlong_ko | `props/combat/cb_pig_thienlong_ko.png` | 512×512 | 240907 | PNG | #FBE4D3 #F7D0AC #F3AA96 #EBA35B | 18 / 36 (15) |
| cb_pig_thienlong_victory | `props/combat/cb_pig_thienlong_victory.png` | 512×512 | 242438 | PNG | #FBE4D4 #F5D0AD #F3A995 #EBA15D | 5 / 17 (23) |
| cb_pig_thienlong_windup | `props/combat/cb_pig_thienlong_windup.png` | 512×512 | 272345 | PNG | #FAE4D3 #F3CFAE #F0AA93 #E9A15E | 8 / 14 (17) |
| cb_pig_tiger_attack | `props/combat/cb_pig_tiger_attack.png` | 512×512 | 218682 | PNG | #F8AC56 #FDC55D #622C1D #EFA895 | 5 / 8 (84) |
| cb_pig_tiger_cast | `props/combat/cb_pig_tiger_cast.png` | 512×512 | 222582 | PNG | #F8AB59 #FDC55E #F9EDE5 #622A1C | 6 / 10 (106) |
| cb_pig_tiger_hurt | `props/combat/cb_pig_tiger_hurt.png` | 512×512 | 236746 | PNG | #F8AB57 #FDC45C #622D1D #F0A492 | 6 / 11 (89) |
| cb_pig_tiger_idle | `props/combat/cb_pig_tiger_idle.png` | 512×512 | 219184 | PNG | #F9AD56 #FDC45D #F9ECE4 #632F1E | 6 / 10 (90) |
| cb_pig_tiger_ko | `props/combat/cb_pig_tiger_ko.png` | 512×512 | 222513 | PNG | #F8AA5C #FCC660 #622B1C #F3A08D | 6 / 10 (90) |
| cb_pig_tiger_victory | `props/combat/cb_pig_tiger_victory.png` | 512×512 | 233361 | PNG | #F9AA58 #FDC65F #FAF0E8 #662A1D | 6 / 11 (103) |
| cb_pig_turtle_attack | `props/combat/cb_pig_turtle_attack.png` | 512×512 | 260778 | PNG | #F7CFB1 #FAE4CD #F2AD95 #96A84A | 6 / 16 (52) |
| cb_pig_turtle_cast | `props/combat/cb_pig_turtle_cast.png` | 512×512 | 250533 | PNG | #FBE6CE #F9CEB2 #F3AE96 #DE9273 | 5 / 11 (56) |
| cb_pig_turtle_hurt | `props/combat/cb_pig_turtle_hurt.png` | 512×512 | 257718 | PNG | #F8D0B2 #F9E5CF #F1AE96 #97A74A | 6 / 14 (39) |
| cb_pig_turtle_idle | `props/combat/cb_pig_turtle_idle.png` | 512×512 | 258304 | PNG | #F8D0B2 #FAE5CE #F2AE96 #96A94A | 6 / 23 (39) |
| cb_pig_turtle_ko | `props/combat/cb_pig_turtle_ko.png` | 512×512 | 228276 | PNG | #F9CFB2 #FAE5CD #F1AD95 #616026 | 6 / 27 (37) |
| cb_pig_turtle_victory | `props/combat/cb_pig_turtle_victory.png` | 512×512 | 256501 | PNG | #FBE5CE #F8CEB1 #F3AD96 #646026 | 6 / 13 (62) |
| cb_pig_unicorn_attack | `props/combat/cb_pig_unicorn_attack.png` | 512×512 | 215169 | PNG | #F8ABA2 #FACBB2 #F7DFD3 #90342F | 9 / 23 (52) |
| cb_pig_unicorn_cast | `props/combat/cb_pig_unicorn_cast.png` | 512×512 | 234574 | PNG | #F7ACA2 #FACBB0 #000000 #F6E1D6 | 8 / 29 (50) |
| cb_pig_unicorn_hurt | `props/combat/cb_pig_unicorn_hurt.png` | 512×512 | 203033 | PNG | #F8AAA3 #FBC9B3 #F7DDD1 #A45359 | 15 / 33 (62) |
| cb_pig_unicorn_idle | `props/combat/cb_pig_unicorn_idle.png` | 512×512 | 201838 | PNG | #F9ADA4 #FACAAF #000000 #F6E4D9 | 10 / 22 (32) |
| cb_pig_unicorn_ko | `props/combat/cb_pig_unicorn_ko.png` | 512×512 | 196828 | PNG | #F8AAA3 #FACBB1 #622821 #F9DCCF | 5 / 30 (35) |
| cb_pig_unicorn_victory | `props/combat/cb_pig_unicorn_victory.png` | 512×512 | 225940 | PNG | #F8ABA3 #FACAB1 #F9DBCF #913330 | 9 / 23 (62) |
| cb_pig_valkyrie_attack | `props/combat/cb_pig_valkyrie_attack.png` | 512×512 | 187226 | PNG | #F8AA9A #642D16 #F5CEAC #95522C | 6 / 19 (75) |
| cb_pig_valkyrie_cast | `props/combat/cb_pig_valkyrie_cast.png` | 512×512 | 198429 | PNG | #F8AA9B #F6CDAC #652D17 #95522E | 6 / 19 (71) |
| cb_pig_valkyrie_hurt | `props/combat/cb_pig_valkyrie_hurt.png` | 512×512 | 206033 | PNG | #F8AC9B #F7CDAB #94532C #652E16 | 7 / 16 (82) |
| cb_pig_valkyrie_idle | `props/combat/cb_pig_valkyrie_idle.png` | 512×512 | 188032 | PNG | #F8AA9A #F6CDAA #652D17 #95522D | 7 / 20 (73) |
| cb_pig_valkyrie_ko | `props/combat/cb_pig_valkyrie_ko.png` | 512×512 | 149854 | PNG | #F8AA9A #F6CCAC #692F19 #93512D | 5 / 14 (41) |
| cb_pig_valkyrie_victory | `props/combat/cb_pig_valkyrie_victory.png` | 512×512 | 212208 | PNG | #F9AB9B #F8CBAB #95522D #672E17 | 6 / 15 (57) |
| cb_pig_vampire_attack | `props/combat/cb_pig_vampire_attack.png` | 512×512 | 205292 | PNG | #CCACC9 #643948 #552A30 #B090B2 | 6 / 30 (106) |
| cb_pig_vampire_cast | `props/combat/cb_pig_vampire_cast.png` | 512×512 | 243651 | PNG | #CCACCA #B191B3 #5D272A #A1302E | 6 / 28 (113) |
| cb_pig_vampire_hurt | `props/combat/cb_pig_vampire_hurt.png` | 512×512 | 202331 | PNG | #CBAAC9 #AF90B4 #58282F #603747 | 8 / 68 (114) |
| cb_pig_vampire_idle | `props/combat/cb_pig_vampire_idle.png` | 512×512 | 195510 | PNG | #CAAAC9 #B190B2 #5B282C #603847 | 8 / 35 (87) |
| cb_pig_vampire_ko | `props/combat/cb_pig_vampire_ko.png` | 512×512 | 193226 | PNG | #CBABCA #B090B3 #58282D #5E3849 | 9 / 41 (112) |
| cb_pig_vampire_victory | `props/combat/cb_pig_vampire_victory.png` | 512×512 | 225505 | PNG | #CCACC9 #B291B4 #A0302E #5F282C | 6 / 21 (96) |
| chr_bi | `props/chr_bi_up_idle.png` | 96×144 | 17367 | PNG | #4B332F #5E4639 #695E4C #392C29 | 35 / 54 (278) |
| chr_bi | `props/chr_bi_up_walk1.png` | 96×144 | 17154 | PNG | #513731 #6C624E #452C2B #594937 | 33 / 55 (290) |
| chr_bi | `props/chr_bi_up_walk2.png` | 96×144 | 16752 | PNG | #4C332F #5F4538 #6C624E #3A2D2B | 34 / 54 (290) |
| chr_bi | `props/chr_bi_down_idle.png` | 96×144 | 18361 | PNG | #5F624D #4F3732 #54483A #EDB58A | 16 / 47 (272) |
| chr_bi | `props/chr_bi_down_walk1.png` | 96×144 | 18129 | PNG | #4F3731 #61654F #5D473A #EDB58B | 16 / 46 (282) |
| chr_bi | `props/chr_bi_down_walk2.png` | 96×144 | 18000 | PNG | #4F3631 #61664F #5D4639 #EDB58B | 16 / 42 (283) |
| chr_bi | `props/chr_bi_left_idle.png` | 96×144 | 16296 | PNG | #675E4F #594539 #5C4B39 #47352C | 13 / 46 (363) |
| chr_bi | `props/chr_bi_left_walk1.png` | 96×144 | 18819 | PNG | #665F50 #5B4B39 #594539 #46342C | 13 / 46 (387) |
| chr_bi | `props/chr_bi_left_walk2.png` | 96×144 | 18759 | PNG | #665E50 #5B4A39 #594539 #473934 | 12 / 45 (382) |
| chr_bi | `props/chr_bi_right_idle.png` | 96×144 | 17174 | PNG | #675F4F #5A4539 #5B4A39 #493832 | 11 / 46 (385) |
| chr_bi | `props/chr_bi_right_walk1.png` | 96×144 | 18846 | PNG | #4A3730 #675E50 #59453A #5A4A39 | 11 / 45 (387) |
| chr_bi | `props/chr_bi_right_walk2.png` | 96×144 | 18644 | PNG | #665E50 #594439 #5B4B39 #473834 | 10 / 42 (382) |
| chr_so | `props/chr_so_up_idle.png` | 96×144 | 17965 | PNG | #8F4E33 #653223 #51788E #E19560 | 14 / 67 (256) |
| chr_so | `props/chr_so_up_walk1.png` | 96×144 | 18779 | PNG | #935139 #AC674B #5F3429 #764531 | 8 / 56 (164) |
| chr_so | `props/chr_so_up_walk2.png` | 96×144 | 18815 | PNG | #925139 #AB674B #60342A #774631 | 8 / 50 (154) |
| chr_so | `props/chr_so_down_idle.png` | 96×144 | 19668 | PNG | #914E34 #5B8599 #673424 #EA9E6A | 8 / 21 (247) |
| chr_so | `props/chr_so_down_walk1.png` | 96×144 | 19675 | PNG | #925037 #5987A1 #603425 #A7664D | 5 / 18 (94) |
| chr_so | `props/chr_so_down_walk2.png` | 96×144 | 19354 | PNG | #925038 #5987A1 #A7674E #603425 | 5 / 17 (81) |
| chr_so | `props/chr_so_left_idle.png` | 96×144 | 17066 | PNG | #945234 #683424 #FCBC85 #5B8498 | 6 / 29 (261) |
| chr_so | `props/chr_so_left_walk1.png` | 96×144 | 19717 | PNG | #945239 #A6654B #5C3329 #F9B88B | 7 / 19 (146) |
| chr_so | `props/chr_so_left_walk2.png` | 96×144 | 19734 | PNG | #945239 #A7654C #5D3429 #F9B88B | 7 / 20 (131) |
| chr_so | `props/chr_so_right_idle.png` | 96×144 | 17348 | PNG | #925035 #683425 #FBBB85 #5A8397 | 6 / 29 (213) |
| chr_so | `props/chr_so_right_walk1.png` | 96×144 | 19865 | PNG | #955339 #A5664D #5E3429 #F9B78A | 6 / 21 (151) |
| chr_so | `props/chr_so_right_walk2.png` | 96×144 | 19795 | PNG | #94533A #A5654C #5D3429 #FAB88A | 6 / 16 (148) |
| enemy_abyss_kraken | `props/enemy_abyss_kraken.png` | 400×360 | 115360 | PNG | #366388 #314D79 #313261 #4B6790 | 3 / 17 (206) |
| enemy_ancient_guardian | `props/enemy_ancient_guardian.png` | 320×360 | 149669 | PNG | #DF9F5A #9A5A31 #F2D5AB #5D2B13 | 3 / 4 (113) |
| enemy_bramble_boar | `props/enemy_bramble_boar.png` | 192×192 | 51523 | PNG | #562A33 #9D5455 #050304 #673146 | 9 / 41 (173) |
| enemy_brine_wraith | `props/enemy_brine_wraith.png` | 192×192 | 51009 | PNG | #2F5A65 #5A919B #66925A #487689 | 3 / 8 (272) |
| enemy_cliff_hawk | `props/enemy_cliff_hawk.png` | 192×192 | 38491 | PNG | #583331 #9B5D4D #734537 #955336 | 4 / 20 (162) |
| enemy_coral_eel | `props/enemy_coral_eel.png` | 192×192 | 51332 | PNG | #56A1A2 #F99868 #A6DDC4 #5E3126 | 3 / 7 (289) |
| enemy_dew_frog | `props/enemy_dew_frog.png` | 192×192 | 39051 | PNG | #6099A3 #4D576E #57708D #36334F | 4 / 17 (119) |
| enemy_drift_jelly | `props/enemy_drift_jelly.png` | 192×192 | 39336 | PNG | #FAD89F #DCB39A #EDE2D1 #9F7163 | 3 / 4 (41) |
| enemy_ember_fox | `props/enemy_ember_fox.png` | 192×192 | 44763 | PNG | #5D3434 #9C5C53 #6E4C4A #E15B2F | 9 / 19 (98) |
| enemy_ember_idol | `props/enemy_ember_idol.png` | 192×192 | 34556 | PNG | #EB9F65 #AB674D #D7744F #FDCD6E | 2 / 4 (140) |
| enemy_forest_wolf | `props/enemy_forest_wolf.png` | 192×192 | 49503 | PNG | #5E4C70 #715789 #4B395B #8D6B9B | 9 / 30 (120) |
| enemy_gale_sparrow | `props/enemy_gale_sparrow.png` | 192×192 | 46701 | PNG | #926C63 #6D5353 #E2A137 #D39C5C | 2 / 4 (73) |
| enemy_lava_newt | `props/enemy_lava_newt.png` | 192×192 | 32756 | PNG | #5D282D #963633 #5F3348 #010101 | 7 / 20 (240) |
| enemy_magma_drake | `props/enemy_magma_drake.png` | 320×360 | 113741 | PNG | #5B2129 #9B272E #020101 #9F5255 | 12 / 34 (206) |
| enemy_magma_drake_p2 | `props/enemy_magma_drake_p2.png` | 320×360 | 130512 | PNG | #5B2027 #9B232B #030101 #9E5459 | 6 / 31 (237) |
| enemy_mimic | `props/enemy_mimic.png` | 240×240 | 90700 | PNG | #A05832 #5E2A1C #E59B4F #FADEA8 | 2 / 9 (357) |
| enemy_mimic_forest | `props/enemy_mimic_forest.png` | 240×240 | 89991 | PNG | #53312F #99644F #6B4C35 #060404 | 5 / 20 (212) |
| enemy_mimic_mountain | `props/enemy_mimic_mountain.png` | 240×240 | 83539 | PNG | #583448 #522E37 #6B4C59 #070407 | 8 / 25 (258) |
| enemy_mossling | `props/enemy_mossling.png` | 192×192 | 53012 | PNG | #605632 #040303 #A09454 #6F644F | 5 / 21 (76) |
| enemy_old_treant | `props/enemy_old_treant.png` | 320×360 | 129520 | PNG | #50332C #694C31 #9A644E #020201 | 3 / 13 (196) |
| enemy_old_treant_p2 | `props/enemy_old_treant_p2.png` | 320×360 | 146252 | PNG | #562F2D #9E6153 #6B4D2D #020101 | 2 / 7 (184) |
| enemy_ore_golem | `props/enemy_ore_golem.png` | 240×240 | 95544 | PNG | #5B2A2D #5F2B4D #090507 #9F4932 | 18 / 54 (316) |
| enemy_reef_crab | `props/enemy_reef_crab.png` | 192×192 | 42184 | PNG | #5EA1AD #9DD2C6 #467792 #5E6261 | 3 / 9 (257) |
| enemy_rock_beetle | `props/enemy_rock_beetle.png` | 192×192 | 48491 | PNG | #695560 #060405 #916668 #4D3135 | 6 / 18 (153) |
| enemy_rune_wisp | `props/enemy_rune_wisp.png` | 192×192 | 39515 | PNG | #F9D79C #E1AA6F #FBF0CC #B1744A | — |
| enemy_salt_gull | `props/enemy_salt_gull.png` | 192×192 | 39124 | PNG | #F2E9E1 #A39BAC #6A575D #E5A029 | 3 / 7 (213) |
| enemy_shadow_priest | `props/enemy_shadow_priest.png` | 240×240 | 46931 | PNG | #974B9F #5E2960 #020001 #52252A | 3 / 25 (303) |
| enemy_shell_knight | `props/enemy_shell_knight.png` | 240×240 | 89229 | PNG | #E69964 #A96852 #59281B #D9744A | 2 / 5 (360) |
| enemy_snow_goat | `props/enemy_snow_goat.png` | 192×192 | 45943 | PNG | #5E576A #9B95A9 #6F6F8B #897594 | 2 / 6 (16) |
| enemy_stone_sentinel | `props/enemy_stone_sentinel.png` | 192×192 | 52231 | PNG | #F3D0A3 #DCB38C #AA9357 #CA9F73 | 2 / 2 (6) |
| enemy_thorn_sprout | `props/enemy_thorn_sprout.png` | 192×192 | 52879 | PNG | #5C5E2D #979730 #030302 #6E644E | 6 / 32 (136) |
| enemy_thunder_ram | `props/enemy_thunder_ram.png` | 240×240 | 94226 | PNG | #4D354E #664D67 #0B080B #91688E | 13 / 64 (203) |
| enemy_tide_wraith | `props/enemy_tide_wraith.png` | 192×192 | 53314 | PNG | #97B0A5 #566966 #6C9095 #95A477 | 1 / 3 (27) |
| enemy_wolf_alpha | `props/enemy_wolf_alpha.png` | 240×240 | 65769 | PNG | #4E355F #634B74 #72548A #90699A | 7 / 24 (109) |
| fish_angelfish | `props/fish_angelfish.png` | 192×120 | 21140 | PNG | #E5D7E6 #B09BCD #CBB1D5 #9670A1 | 1 / 2 (16) |
| fish_arowana | `props/fish_arowana.png` | 192×120 | 28869 | PNG | #FBD061 #E99F35 #FDE899 #F0B348 | 1 / 4 (11) |
| fish_betta | `props/fish_betta.png` | 192×120 | 29331 | PNG | #DB615C #E396A6 #D699C7 #A33037 | 1 / 2 (323) |
| fish_betta_swim1 | `props/fish_betta_swim1.png` | 192×144 | 29759 | PNG | #E15A5C #D99BD0 #99312F #EB95A5 | 1 / 3 (362) |
| fish_betta_swim2 | `props/fish_betta_swim2.png` | 192×144 | 32360 | PNG | #E65E5B #EB98A5 #9B302E #D99DD0 | 2 / 3 (370) |
| fish_betta_swim3 | `props/fish_betta_swim3.png` | 192×144 | 32234 | PNG | #E45D5E #DB9ED1 #9A302D #ED96A6 | 2 / 3 (370) |
| fish_blue_tang | `props/fish_blue_tang.png` | 192×120 | 35727 | PNG | #D856F7 #574D96 #B138CE #E9E4E0 | 5 / 8 (95) |
| fish_boxfish | `props/fish_boxfish.png` | 192×120 | 37705 | PNG | #FDD22E #FBDB64 #ECA827 #DCA459 | — |
| fish_butterflyfish | `props/fish_butterflyfish.png` | 192×120 | 29139 | PNG | #FCD92F #FCE455 #FBF3D6 #EEAF23 | 1 / 1 (3) |
| fish_carp | `props/fish_carp.png` | 192×120 | 36912 | PNG | #E2A14D #A76431 #D78D3A #AC754A | 2 / 2 (31) |
| fish_catfish | `props/fish_catfish.png` | 192×120 | 29631 | PNG | #946E60 #AC8B74 #F2D6A3 #CEAE8E | 1 / 2 (74) |
| fish_clownfish | `props/fish_clownfish.png` | 192×120 | 33031 | PNG | #FCD51E #E7AA0D #A75C21 #F6F1EF | 2 / 5 (9) |
| fish_discus | `props/fish_discus.png` | 192×120 | 30382 | PNG | #6EDDC5 #63CDB7 #9BEBCF #E19168 | 1 / 1 (9) |
| fish_dolphin | `props/fish_dolphin.png` | 192×120 | 19138 | PNG | #9ED4EB #72AFD2 #EAF0E5 #6490AA | 1 / 1 (18) |
| fish_dragon_koi | `props/fish_dragon_koi.png` | 192×120 | 34016 | PNG | #ECA160 #F9DBA0 #FCCC71 #F7F0DC | 1 / 1 (14) |
| fish_glowfish | `props/fish_glowfish.png` | 192×120 | 29723 | PNG | #E1F8DA #A5DEB4 #69CCB6 #D0EAB8 | 1 / 1 (1) |
| fish_goldfish | `props/fish_goldfish.png` | 192×120 | 27394 | PNG | #E76827 #FC9231 #EE9F5C #FBCD94 | — |
| fish_gourami | `props/fish_gourami.png` | 192×120 | 31811 | PNG | #F0AA54 #FDCB68 #FADB98 #E89239 | — |
| fish_guppy | `props/fish_guppy.png` | 192×120 | 34024 | PNG | #F49D67 #E9A992 #A46A5F #ECCFA9 | 1 / 2 (7) |
| fish_jellyfish | `props/fish_jellyfish.png` | 192×120 | 22580 | PNG | #E1ADD2 #F29FB0 #F7D5E3 #AE6995 | 1 / 1 (1) |
| fish_lanternfish | `props/fish_lanternfish.png` | 192×120 | 26302 | PNG | #537194 #678CA7 #374C70 #96A0A4 | 5 / 30 (149) |
| fish_lionfish | `props/fish_lionfish.png` | 192×120 | 29347 | PNG | #FBD6AA #DC6F51 #E7926D #D74F33 | 1 / 2 (39) |
| fish_loach | `props/fish_loach.png` | 192×120 | 35231 | PNG | #DBA66A #F8CE8C #A2734F #B28C61 | 1 / 1 (3) |
| fish_manta | `props/fish_manta.png` | 192×120 | 24080 | PNG | #5D7094 #EBD4AA #718AAC #F8ECCC | 2 / 4 (61) |
| fish_molly | `props/fish_molly.png` | 192×120 | 33173 | PNG | #5B5B64 #979AA3 #040405 #393A44 | 4 / 45 (228) |
| fish_moonfish | `props/fish_moonfish.png` | 192×120 | 23300 | PNG | #D9E3E8 #ADCFE5 #A1B3CE #9898AA | 8 / 8 (1) |
| fish_neon_tetra | `props/fish_neon_tetra.png` | 192×120 | 25592 | PNG | #A39EA2 #F03121 #9C6865 #0DEDE9 | 2 / 6 (18) |
| fish_octopus | `props/fish_octopus.png` | 192×120 | 24948 | PNG | #F79264 #E56F4F #CE5338 #B34F32 | 1 / 1 (2) |
| fish_parrotfish | `props/fish_parrotfish.png` | 192×120 | 34662 | PNG | #F299A4 #94DAA7 #6CCEA0 #9DA893 | 1 / 1 (13) |
| fish_perch | `props/fish_perch.png` | 192×120 | 31385 | PNG | #A59A4B #9F8E38 #6E6629 #C9B452 | 2 / 2 (17) |
| fish_pufferfish | `props/fish_pufferfish.png` | 192×120 | 32705 | PNG | #F5DBA1 #FBD359 #DCA757 #FDC738 | — |
| fish_sea_turtle | `props/fish_sea_turtle.png` | 192×120 | 32112 | PNG | #A4D99B #DDA451 #6DA06D #DAE3A1 | 1 / 2 (35) |
| fish_seahorse | `props/fish_seahorse.png` | 192×120 | 14030 | PNG | #FAA78D #EB6B60 #F98C76 #FCCEB1 | 1 / 1 (10) |
| guardian_bloom_sow | `props/guardian_bloom_sow.png` | 256×256 | 73555 | PNG | #9EA56B #BAC488 #CACF90 #9BA935 | 2 / 4 (91) |
| guardian_forge_crab | `props/guardian_forge_crab.png` | 256×256 | 70399 | PNG | #F5955E #DD6849 #AC4A34 #92352A | 2 / 12 (298) |
| guardian_light_pig | `props/guardian_light_pig.png` | 256×256 | 88592 | PNG | #F8D7A6 #E9A960 #FBECCE #A45B24 | 2 / 3 (52) |
| guardian_metal_boar | `props/guardian_metal_boar.png` | 256×256 | 72908 | PNG | #A05532 #CB7549 #E79257 #AA6A4D | 3 / 10 (176) |
| guardian_octopus | `props/guardian_octopus.png` | 256×256 | 82683 | PNG | #A89DD0 #756A99 #9B91AC #CEB4DA | 2 / 4 (220) |
| guardian_thunder_pig | `props/guardian_thunder_pig.png` | 256×256 | 100851 | PNG | #E9DBE7 #CBB5D2 #9B582B #AEA1CC | 2 / 3 (90) |
| guardian_turtle | `props/guardian_turtle.png` | 256×256 | 75730 | PNG | #67612C #A8974C #9C9334 #CCB157 | 3 / 7 (256) |
| guardian_void_jelly | `props/guardian_void_jelly.png` | 256×256 | 71249 | PNG | #F7E5D1 #D4AAA8 #EBCCB4 #A86964 | 1 / 2 (24) |
| guardian_whale | `props/guardian_whale.png` | 256×256 | 54203 | PNG | #E6DAD5 #F5D9AC #D5B29A #AD9AA3 | 2 / 3 (113) |
| pig_alchemist | `pigs/base/pig_alchemist.png` | 512×512 | 269264 | PNG | #612F62 #904D92 #57252C #F5A59C | 7 / 25 (78) |
| pig_alchemist | `pigs/base/pig_alchemist_sleep.png` | 512×512 | 262998 | PNG | #612F62 #904D92 #58252E #F5A69C | 7 / 25 (78) |
| pig_alchemist | `pigs/base/pig_alchemist_wake.png` | 512×512 | 264510 | PNG | #612F62 #904D92 #58252D #F6A79D | 7 / 25 (78) |
| pig_alien | `pigs/base/pig_alien.png` | 512×512 | 177415 | PNG | #CC94DD #9560AC #532D64 #B278C8 | 6 / 9 (41) |
| pig_alien | `pigs/base/pig_alien_sleep.png` | 512×512 | 172451 | PNG | #CC94DC #9560AC #532D64 #B278C8 | 6 / 9 (40) |
| pig_alien | `pigs/base/pig_alien_wake.png` | 512×512 | 173837 | PNG | #CC94DD #9560AC #532D64 #B278C8 | 6 / 9 (40) |
| pig_angry | `pigs/base/pig_angry.png` | 512×512 | 135403 | PNG | #F26D5F #FB8773 #953332 #662A27 | 9 / 19 (8) |
| pig_angry | `pigs/base/pig_angry_sleep.png` | 512×512 | 127776 | PNG | #F26D5F #FB8773 #953332 #692A2A | 9 / 19 (8) |
| pig_angry | `pigs/base/pig_angry_wake.png` | 512×512 | 129298 | PNG | #F26D5F #FB8773 #953332 #682A28 | 9 / 19 (8) |
| pig_ao_dai | `pigs/base/pig_ao_dai.png` | 512×512 | 215178 | PNG | #F8AC9D #FBC5B2 #E26252 #9D4C2C | 21 / 26 (34) |
| pig_ao_dai | `pigs/base/pig_ao_dai_sleep.png` | 512×512 | 205284 | PNG | #F8AB9D #FBC5B2 #E26252 #9D4B2D | 21 / 26 (34) |
| pig_ao_dai | `pigs/base/pig_ao_dai_wake.png` | 512×512 | 206513 | PNG | #F8AC9D #FBC5B1 #E26252 #9D4C2C | 21 / 26 (34) |
| pig_astronaut | `pigs/base/pig_astronaut.png` | 512×512 | 146516 | PNG | #EBE7EB #F5A89F #FCC5BA #50586F | 7 / 11 (52) |
| pig_astronaut | `pigs/base/pig_astronaut_sleep.png` | 512×512 | 143093 | PNG | #EAE7EB #F5A9A0 #FBC5BA #4F586F | 7 / 11 (52) |
| pig_astronaut | `pigs/base/pig_astronaut_wake.png` | 512×512 | 144016 | PNG | #EBE7EB #F5A99F #FCC5BA #50586F | 7 / 11 (52) |
| pig_aurora | `pigs/base/pig_aurora.png` | 512×512 | 137730 | PNG | #D5F1CE #A6D3B0 #A7EBD1 #547664 | 6 / 8 (18) |
| pig_aurora | `pigs/base/pig_aurora_sleep.png` | 512×512 | 130377 | PNG | #D4F2CE #A6D3B1 #A7EBD1 #547664 | 6 / 8 (18) |
| pig_aurora | `pigs/base/pig_aurora_wake.png` | 512×512 | 131333 | PNG | #D4F2CE #A6D3B1 #A7EBD1 #547664 | 6 / 8 (18) |
| pig_axolotl | `pigs/base/pig_axolotl.png` | 512×512 | 193293 | PNG | #FDB7D0 #F497A7 #FBCEE1 #973039 | 6 / 20 (51) |
| pig_axolotl | `pigs/base/pig_axolotl_sleep.png` | 512×512 | 186469 | PNG | #FDB7D0 #F497A7 #FBCCE0 #973039 | 6 / 20 (51) |
| pig_axolotl | `pigs/base/pig_axolotl_wake.png` | 512×512 | 187917 | PNG | #FDB7D1 #F497A7 #FBCDE1 #973039 | 6 / 20 (51) |
| pig_banh_chung | `pigs/base/pig_banh_chung.png` | 512×512 | 211822 | PNG | #6C8F37 #586B2B #90AC4D #F8CDA7 | 9 / 22 (21) |
| pig_banh_chung | `pigs/base/pig_banh_chung_sleep.png` | 512×512 | 207667 | PNG | #6C8F37 #586B2B #90AC4D #F8CCA8 | 9 / 22 (21) |
| pig_banh_chung | `pigs/base/pig_banh_chung_wake.png` | 512×512 | 208859 | PNG | #6C8F37 #586B2B #90AC4D #F8CDA7 | 9 / 22 (21) |
| pig_bee | `pigs/base/pig_bee.png` | 512×512 | 190740 | PNG | #F9D09B #5A321B #F0A21D #9D5413 | 14 / 41 (93) |
| pig_bee | `pigs/base/pig_bee_sleep.png` | 512×512 | 182581 | PNG | #F9D09A #5A321B #F0A21D #9D5413 | 14 / 41 (93) |
| pig_bee | `pigs/base/pig_bee_wake.png` | 512×512 | 184205 | PNG | #F9D09A #5A321B #F0A21D #9D5413 | 14 / 41 (93) |
| pig_black | `pigs/base/pig_black.png` | 512×512 | 144998 | PNG | #705A5C #8D7170 #EC9F94 #52312D | 4 / 67 (97) |
| pig_black | `pigs/base/pig_black_sleep.png` | 512×512 | 138280 | PNG | #715A5D #8D706F #EC9F94 #51312F | 4 / 67 (94) |
| pig_black | `pigs/base/pig_black_wake.png` | 512×512 | 140515 | PNG | #705A5C #8D7170 #EC9F94 #52312D | 4 / 67 (94) |
| pig_boar | `pigs/base/pig_boar.png` | 512×512 | 244860 | PNG | #DA8E6E #A8654D #F0AA91 #62352A | 25 / 52 (52) |
| pig_boar | `pigs/base/pig_boar_sleep.png` | 512×512 | 243349 | PNG | #DA8F6F #A8654D #EFA990 #C9785C | 25 / 52 (52) |
| pig_boar | `pigs/base/pig_boar_wake.png` | 512×512 | 244624 | PNG | #DA8E6E #A8654D #F0AA91 #63352B | 25 / 52 (52) |
| pig_boba | `pigs/base/pig_boba.png` | 512×512 | 183579 | PNG | #FCC8A9 #F9B193 #E4936E #642C19 | 7 / 22 (58) |
| pig_boba | `pigs/base/pig_boba_sleep.png` | 512×512 | 175954 | PNG | #FDC8A9 #F9B093 #E4936E #682E1B | 7 / 22 (58) |
| pig_boba | `pigs/base/pig_boba_wake.png` | 512×512 | 177989 | PNG | #FCC8A9 #F9B193 #E4936E #662D1A | 7 / 22 (58) |
| pig_brown | `pigs/base/pig_brown.png` | 512×512 | 176956 | PNG | #EF9869 #F6A28E #DA705F #A44937 | 11 / 24 (18) |
| pig_brown | `pigs/base/pig_brown_sleep.png` | 512×512 | 167916 | PNG | #EF9869 #F6A28D #DA705F #A44938 | 11 / 24 (18) |
| pig_brown | `pigs/base/pig_brown_wake.png` | 512×512 | 169678 | PNG | #EF9869 #F6A18E #DA705F #A44937 | 11 / 24 (18) |
| pig_buffalo | `pigs/base/pig_buffalo.png` | 512×512 | 197374 | PNG | #A5AEC5 #9FA2B6 #E5DBE1 #EAA29F | 12 / 19 (25) |
| pig_buffalo | `pigs/base/pig_buffalo_sleep.png` | 512×512 | 190564 | PNG | #A6AEC5 #A0A2B6 #E5DAE0 #EAA29F | 12 / 19 (25) |
| pig_buffalo | `pigs/base/pig_buffalo_wake.png` | 512×512 | 191625 | PNG | #A5ADC5 #9FA2B6 #E5DBE1 #EAA29F | 12 / 19 (25) |
| pig_burger | `pigs/base/pig_burger.png` | 512×512 | 164682 | PNG | #F5A650 #672F0D #FCD88E #995020 | 6 / 18 (47) |
| pig_burger | `pigs/base/pig_burger_sleep.png` | 512×512 | 156555 | PNG | #F5A651 #FCD78D #682F0E #995020 | 6 / 18 (47) |
| pig_burger | `pigs/base/pig_burger_wake.png` | 512×512 | 157436 | PNG | #F5A651 #672F0D #FCD88D #995020 | 6 / 18 (47) |
| pig_business | `pigs/base/pig_business.png` | 512×512 | 186385 | PNG | #FAAC9C #B0654B #FBC3B1 #E08E62 | 22 / 97 (44) |
| pig_business | `pigs/base/pig_business_sleep.png` | 512×512 | 181384 | PNG | #F9AD9C #B0654B #FBC3B1 #E08E62 | 22 / 97 (44) |
| pig_business | `pigs/base/pig_business_wake.png` | 512×512 | 182804 | PNG | #FAAC9C #B0654B #FCC3B1 #E08E62 | 22 / 97 (44) |
| pig_chef | `pigs/base/pig_chef.png` | 512×512 | 159868 | PNG | #F8E6D8 #E5AD9D #F1C9B6 #956253 | 6 / 15 (30) |
| pig_chef | `pigs/base/pig_chef_sleep.png` | 512×512 | 155547 | PNG | #F8E5D7 #E5AD9D #F1C8B6 #956253 | 6 / 15 (30) |
| pig_chef | `pigs/base/pig_chef_wake.png` | 512×512 | 156708 | PNG | #F8E5D7 #E5AD9D #F1C8B6 #956253 | 6 / 15 (30) |
| pig_classic | `pigs/base/pig_classic.png` | 512×512 | 159249 | PNG | #F7ACA3 #FBC5B8 #F9D9CF #D46764 | 14 / 19 (17) |
| pig_classic | `pigs/base/pig_classic_sleep.png` | 512×512 | 151929 | PNG | #F7ACA3 #FBC5B8 #FAD7CC #D46764 | 14 / 19 (17) |
| pig_classic | `pigs/base/pig_classic_wake.png` | 512×512 | 153399 | PNG | #F7ACA3 #FBC5B8 #FAD8CE #D46764 | 14 / 19 (17) |
| pig_cloud | `pigs/base/pig_cloud.png` | 512×512 | 141514 | PNG | #E9E2E1 #AAB2CD #6A718A #9B99AA | 5 / 15 (27) |
| pig_cloud | `pigs/base/pig_cloud_sleep.png` | 512×512 | 136553 | PNG | #EAE2E0 #AAB2CD #6A718A #9B99AA | 5 / 15 (27) |
| pig_cloud | `pigs/base/pig_cloud_wake.png` | 512×512 | 137974 | PNG | #E9E2E0 #AAB2CD #6A718A #9B99AA | 5 / 15 (27) |
| pig_coffee | `pigs/base/pig_coffee.png` | 512×512 | 267673 | PNG | #D49266 #5C2718 #C47954 #B16C4C | 6 / 28 (148) |
| pig_coffee | `pigs/base/pig_coffee_sleep.png` | 512×512 | 271116 | PNG | #D49266 #5D2718 #C47954 #B16C4B | 6 / 28 (147) |
| pig_coffee | `pigs/base/pig_coffee_wake.png` | 512×512 | 273374 | PNG | #D59266 #5D2718 #C47954 #B16C4B | 7 / 28 (148) |
| pig_coral | `pigs/base/pig_coral.png` | 512×512 | 131460 | PNG | #FBAC96 #FCC7AF #DF6E5D #F18B75 | 9 / 17 (43) |
| pig_coral | `pigs/base/pig_coral_sleep.png` | 512×512 | 125379 | PNG | #FBAD96 #FCC7AF #DF6E5D #F18B75 | 9 / 17 (43) |
| pig_coral | `pigs/base/pig_coral_wake.png` | 512×512 | 126592 | PNG | #FBAD96 #FCC7AF #DF6E5D #F18B75 | 9 / 17 (43) |
| pig_corn | `pigs/base/pig_corn.png` | 512×512 | 244914 | PNG | #F7D05D #E49D33 #97A035 #EFAE53 | 6 / 22 (80) |
| pig_corn | `pigs/base/pig_corn_sleep.png` | 512×512 | 237233 | PNG | #F8D05E #E49D33 #EFAD54 #97A035 | 6 / 22 (80) |
| pig_corn | `pigs/base/pig_corn_wake.png` | 512×512 | 238712 | PNG | #F8D05D #E49D33 #EFAE53 #97A035 | 6 / 22 (80) |
| pig_crybaby | `pigs/base/pig_crybaby.png` | 512×512 | 179810 | PNG | #F7A9A2 #FCC4B6 #9F5354 #EAE3E0 | — |
| pig_crybaby | `pigs/base/pig_crybaby_sleep.png` | 512×512 | 177797 | PNG | #F7A9A2 #FCC4B6 #9F5354 #EAE3E0 | — |
| pig_crybaby | `pigs/base/pig_crybaby_wake.png` | 512×512 | 177797 | PNG | #F7A9A2 #FCC4B6 #9F5354 #EAE3E0 | — |
| pig_crystal | `pigs/base/pig_crystal.png` | 512×512 | 215846 | PNG | #DAECF2 #A9D7F3 #8EB1DD #6A9FD9 | 4 / 7 (117) |
| pig_crystal | `pigs/base/pig_crystal_sleep.png` | 512×512 | 207668 | PNG | #DAECF2 #A9D7F3 #8EB1DD #6A9FD9 | 4 / 7 (117) |
| pig_crystal | `pigs/base/pig_crystal_wake.png` | 512×512 | 209142 | PNG | #DAECF2 #A9D7F3 #8EB1DD #6A9FD9 | 4 / 7 (117) |
| pig_cyborg | `pigs/base/pig_cyborg.png` | 512×512 | 186219 | PNG | #F3A8A4 #A7A0A2 #695B5E #F2D6D2 | 6 / 9 (31) |
| pig_cyborg | `pigs/base/pig_cyborg_sleep.png` | 512×512 | 188926 | PNG | #F3A9A4 #A7A0A2 #695B5E #F1D5D1 | 6 / 9 (31) |
| pig_cyborg | `pigs/base/pig_cyborg_wake.png` | 512×512 | 189254 | PNG | #F3A8A4 #A7A0A2 #695B5E #F1D5D1 | 6 / 9 (31) |
| pig_deer | `pigs/base/pig_deer.png` | 512×512 | 195275 | PNG | #F9AF70 #FAEDE2 #F4A08D #FBCE9F | 6 / 15 (70) |
| pig_deer | `pigs/base/pig_deer_sleep.png` | 512×512 | 184391 | PNG | #F9B070 #FAEDE1 #F4A08D #FBCE9F | 6 / 15 (70) |
| pig_deer | `pigs/base/pig_deer_wake.png` | 512×512 | 186597 | PNG | #F9B070 #FAEDE1 #F49F8D #FBCF9F | 6 / 15 (70) |
| pig_detective | `pigs/base/pig_detective.png` | 512×512 | 167947 | PNG | #A19DA2 #5C5860 #D7B3A8 #A17251 | 7 / 23 (78) |
| pig_detective | `pigs/base/pig_detective_sleep.png` | 512×512 | 172068 | PNG | #A19DA2 #5C5860 #D7B3A8 #A17251 | 7 / 23 (77) |
| pig_detective | `pigs/base/pig_detective_wake.png` | 512×512 | 172385 | PNG | #A19DA2 #5C5860 #D7B3A8 #A17251 | 7 / 23 (77) |
| pig_diver | `pigs/base/pig_diver.png` | 512×512 | 181317 | PNG | #485570 #394763 #576C8B #010101 | 7 / 183 (127) |
| pig_diver | `pigs/base/pig_diver_sleep.png` | 512×512 | 175885 | PNG | #485570 #394763 #576B8B #010101 | 7 / 183 (127) |
| pig_diver | `pigs/base/pig_diver_wake.png` | 512×512 | 177403 | PNG | #485570 #394763 #576B8B #010101 | 7 / 183 (127) |
| pig_donut | `pigs/base/pig_donut.png` | 512×512 | 181905 | PNG | #FA9CA8 #EE6F90 #FCC7B3 #DB696F | 5 / 16 (41) |
| pig_donut | `pigs/base/pig_donut_sleep.png` | 512×512 | 174836 | PNG | #FA9DA8 #EE6F90 #FCC6B2 #DB696F | 5 / 16 (41) |
| pig_donut | `pigs/base/pig_donut_wake.png` | 512×512 | 175811 | PNG | #FA9CA8 #EE6F90 #FCC6B3 #DB696F | 5 / 16 (41) |
| pig_dragon | `pigs/base/pig_dragon.png` | 512×512 | 176791 | PNG | #FAAE51 #FDC964 #EA9134 #9D4F1E | 7 / 20 (41) |
| pig_dragon | `pigs/base/pig_dragon_sleep.png` | 512×512 | 167304 | PNG | #FAAF53 #FDC964 #EA9134 #9D4E1E | 7 / 20 (41) |
| pig_dragon | `pigs/base/pig_dragon_wake.png` | 512×512 | 168497 | PNG | #FAAE51 #FDC964 #EA9134 #9D4F1E | 7 / 20 (41) |
| pig_dragonling | `pigs/base/pig_dragonling.png` | 512×512 | 189739 | PNG | #3AA98E #226656 #4FCDAD #47B49A | 6 / 25 (147) |
| pig_dragonling | `pigs/base/pig_dragonling_sleep.png` | 512×512 | 184737 | PNG | #3AA98E #226656 #4FCDAD #49B399 | 6 / 25 (145) |
| pig_dragonling | `pigs/base/pig_dragonling_wake.png` | 512×512 | 186639 | PNG | #3AA98E #226656 #4FCDAD #48B499 | 6 / 25 (145) |
| pig_fairy | `pigs/base/pig_fairy.png` | 512×512 | 262768 | PNG | #F9AAA1 #E1E5D5 #FBC6B3 #A85454 | 18 / 27 (25) |
| pig_fairy | `pigs/base/pig_fairy_sleep.png` | 512×512 | 258106 | PNG | #F9AAA1 #E0E4D5 #FBC5B4 #A85454 | 18 / 27 (25) |
| pig_fairy | `pigs/base/pig_fairy_wake.png` | 512×512 | 259702 | PNG | #F9AAA1 #E0E5D5 #FBC6B3 #A85454 | 18 / 27 (25) |
| pig_farmer | `pigs/base/pig_farmer.png` | 512×512 | 176974 | PNG | #F9AA9E #FBCCA8 #6A8AA7 #E1A369 | 6 / 21 (127) |
| pig_farmer | `pigs/base/pig_farmer_sleep.png` | 512×512 | 171076 | PNG | #FBCCA9 #F9AA9E #6A8AA7 #E1A369 | 6 / 21 (127) |
| pig_farmer | `pigs/base/pig_farmer_wake.png` | 512×512 | 172714 | PNG | #FBCCA8 #F9AA9E #6A8AA7 #E1A369 | 6 / 21 (127) |
| pig_firefly | `pigs/base/pig_firefly.png` | 512×512 | 148560 | PNG | #FCCE6D #FDE096 #9F671C #EBAA59 | 5 / 13 (26) |
| pig_firefly | `pigs/base/pig_firefly_sleep.png` | 512×512 | 141127 | PNG | #FCCE6D #FDDF95 #A0671C #EBAA5A | 5 / 13 (26) |
| pig_firefly | `pigs/base/pig_firefly_wake.png` | 512×512 | 141961 | PNG | #FCCE6D #FDE095 #9F671C #EBAA59 | 5 / 13 (26) |
| pig_fisherman | `pigs/base/pig_fisherman.png` | 512×512 | 240476 | PNG | #F9AB9D #FBCAAF #DE9E65 #622E18 | 5 / 20 (107) |
| pig_fisherman | `pigs/base/pig_fisherman_sleep.png` | 512×512 | 239522 | PNG | #F9AC9E #FBCAB1 #DE9E65 #DA716A | 5 / 20 (107) |
| pig_fisherman | `pigs/base/pig_fisherman_wake.png` | 512×512 | 240747 | PNG | #F9AB9D #FBCAB0 #DE9E65 #632F18 | 5 / 20 (107) |
| pig_galaxy | `pigs/base/pig_galaxy.png` | 512×512 | 180788 | PNG | #4E49B2 #6358C8 #F08F98 #9D67A7 | 7 / 23 (119) |
| pig_galaxy | `pigs/base/pig_galaxy_sleep.png` | 512×512 | 169024 | PNG | #4F49B3 #6358C8 #F08F98 #9D67A7 | 7 / 24 (119) |
| pig_galaxy | `pigs/base/pig_galaxy_wake.png` | 512×512 | 171009 | PNG | #4F49B3 #6358C8 #F08F98 #9D67A7 | 7 / 24 (119) |
| pig_gardener | `pigs/base/pig_gardener.png` | 512×512 | 268122 | PNG | #709B4F #F8AC9F #FCCCB0 #E5A066 | 6 / 21 (108) |
| pig_gardener | `pigs/base/pig_gardener_sleep.png` | 512×512 | 267361 | PNG | #709B4F #FCCBB1 #F8AD9F #E5A066 | 6 / 21 (108) |
| pig_gardener | `pigs/base/pig_gardener_wake.png` | 512×512 | 269110 | PNG | #709B4F #F9AC9E #FCCBB0 #E5A066 | 6 / 21 (108) |
| pig_ghost | `pigs/base/pig_ghost.png` | 512×512 | 158282 | PNG | #EBEBEA #9C9EA4 #625B6C #F2ACA4 | 18 / 19 (10) |
| pig_ghost | `pigs/base/pig_ghost_sleep.png` | 512×512 | 152244 | PNG | #EBEBEA #9C9EA4 #625C6C #F6ADA5 | 18 / 19 (10) |
| pig_ghost | `pigs/base/pig_ghost_wake.png` | 512×512 | 155183 | PNG | #EBEBEA #9C9EA4 #625B6C #F5ADA5 | 18 / 19 (10) |
| pig_grandpa | `pigs/base/pig_grandpa.png` | 512×512 | 166945 | PNG | #D3905F #F5AF9B #A57054 #A9A3A0 | 8 / 27 (49) |
| pig_grandpa | `pigs/base/pig_grandpa_sleep.png` | 512×512 | 168082 | PNG | #D3905F #F5AF9B #A57054 #A9A3A0 | 8 / 27 (49) |
| pig_grandpa | `pigs/base/pig_grandpa_wake.png` | 512×512 | 168082 | PNG | #D3905F #F5AF9B #A57054 #A9A3A0 | 8 / 27 (49) |
| pig_hedgehog | `pigs/base/pig_hedgehog.png` | 512×512 | 263710 | PNG | #FCCCB6 #FCDAC9 #9E5033 #F6A693 | 6 / 24 (77) |
| pig_hedgehog | `pigs/base/pig_hedgehog_sleep.png` | 512×512 | 259064 | PNG | #FCCCB7 #FCD9C7 #9E5033 #F7A693 | 6 / 24 (77) |
| pig_hedgehog | `pigs/base/pig_hedgehog_wake.png` | 512×512 | 261476 | PNG | #FDCCB6 #FCDAC8 #9E5033 #F7A693 | 6 / 24 (77) |
| pig_hero | `pigs/base/pig_hero.png` | 512×512 | 138502 | PNG | #99DCD0 #D8EFE8 #626458 #EC9FA8 | 17 / 17 (4) |
| pig_hero | `pigs/base/pig_hero_sleep.png` | 512×512 | 129708 | PNG | #99DCD0 #626458 #D5EFE7 #EC9EA8 | 17 / 17 (4) |
| pig_hero | `pigs/base/pig_hero_wake.png` | 512×512 | 133255 | PNG | #99DCD0 #626458 #D5EEE7 #EC9FA8 | 17 / 17 (4) |
| pig_icecream | `pigs/base/pig_icecream.png` | 512×512 | 133070 | PNG | #F9AAA2 #FCC6B3 #E06D6E #692821 | 5 / 12 (54) |
| pig_icecream | `pigs/base/pig_icecream_sleep.png` | 512×512 | 126623 | PNG | #F9AAA2 #FDC5B3 #E06D6E #8D3133 | 5 / 12 (54) |
| pig_icecream | `pigs/base/pig_icecream_wake.png` | 512×512 | 127654 | PNG | #F9AAA3 #FDC5B3 #E06D6E #6A2822 | 5 / 12 (54) |
| pig_kitsune | `pigs/base/pig_kitsune.png` | 512×512 | 198179 | PNG | #FBEBD7 #F7A554 #F6CFA7 #FA9134 | 6 / 38 (24) |
| pig_kitsune | `pigs/base/pig_kitsune_sleep.png` | 512×512 | 190363 | PNG | #FBEBD6 #F7A554 #F6CFA7 #FA9134 | 6 / 38 (24) |
| pig_kitsune | `pigs/base/pig_kitsune_wake.png` | 512×512 | 191644 | PNG | #FBEBD6 #F7A554 #F6CFA7 #FA9134 | 6 / 38 (24) |
| pig_knight | `pigs/base/pig_knight.png` | 512×512 | 161933 | PNG | #F6A699 #9AA2AB #FCC6B4 #E0E0DF | 10 / 29 (31) |
| pig_knight | `pigs/base/pig_knight_sleep.png` | 512×512 | 159171 | PNG | #F5A799 #9AA2AB #FCC6B4 #DEE0DF | 10 / 29 (31) |
| pig_knight | `pigs/base/pig_knight_wake.png` | 512×512 | 159987 | PNG | #F5A699 #9AA2AB #FCC6B4 #DFE0DF | 10 / 29 (31) |
| pig_koi | `pigs/base/pig_koi.png` | 512×512 | 169875 | PNG | #FCEFE8 #F87152 #F3A498 #9C342F | 5 / 8 (50) |
| pig_koi | `pigs/base/pig_koi_sleep.png` | 512×512 | 164738 | PNG | #FCEEE7 #F87152 #F3A498 #9C342F | 5 / 8 (49) |
| pig_koi | `pigs/base/pig_koi_wake.png` | 512×512 | 165597 | PNG | #FCEFE8 #F87152 #F4A698 #9C342F | 5 / 10 (50) |
| pig_lan | `pigs/base/pig_lan.png` | 512×512 | 183000 | PNG | #622A1A #D38D5E #FAEDD9 #AC6C4E | 6 / 27 (35) |
| pig_lan | `pigs/base/pig_lan_sleep.png` | 512×512 | 177630 | PNG | #D28D60 #642B1B #FAECD8 #AD6D4F | 6 / 27 (35) |
| pig_lan | `pigs/base/pig_lan_wake.png` | 512×512 | 178608 | PNG | #632B1A #D38D5F #FAEDD9 #AD6E4F | 7 / 34 (35) |
| pig_lazy | `pigs/base/pig_lazy.png` | 512×512 | 175529 | PNG | #F8A8A1 #E3E4E8 #FCC3B6 #A35353 | 6 / 6 (2) |
| pig_lazy | `pigs/base/pig_lazy_sleep.png` | 512×512 | 169834 | PNG | #F8A9A2 #E2E4E8 #FDC2B6 #A35253 | 6 / 6 (2) |
| pig_lazy | `pigs/base/pig_lazy_wake.png` | 512×512 | 171466 | PNG | #F8A9A1 #E2E5E8 #FDC2B6 #A35353 | 6 / 6 (2) |
| pig_mecha | `pigs/base/pig_mecha.png` | 512×512 | 180853 | PNG | #9C6F54 #9F9365 #4D2B19 #6A4F35 | 6 / 25 (61) |
| pig_mecha | `pigs/base/pig_mecha_sleep.png` | 512×512 | 184006 | PNG | #9C6F54 #A09265 #4D2B1A #6B4E35 | 6 / 25 (61) |
| pig_mecha | `pigs/base/pig_mecha_wake.png` | 512×512 | 184818 | PNG | #9C6F54 #9F9365 #4D2B1A #6A4E35 | 6 / 25 (61) |
| pig_mermaid | `pigs/base/pig_mermaid.png` | 512×512 | 207955 | PNG | #F8ACA1 #FCC6B8 #309E9B #F2DFD8 | 6 / 24 (41) |
| pig_mermaid | `pigs/base/pig_mermaid_sleep.png` | 512×512 | 204355 | PNG | #F8ACA2 #FCC7B9 #309E9B #F2DCD4 | 6 / 24 (41) |
| pig_mermaid | `pigs/base/pig_mermaid_wake.png` | 512×512 | 205434 | PNG | #F8ACA2 #FCC6B8 #309E9B #F2DFD8 | 6 / 24 (41) |
| pig_mushroom | `pigs/base/pig_mushroom.png` | 512×512 | 123873 | PNG | #E59A72 #EFAF86 #D37452 #6B3423 | 5 / 18 (101) |
| pig_mushroom | `pigs/base/pig_mushroom_sleep.png` | 512×512 | 118170 | PNG | #E59A72 #EFAF86 #D37452 #6E3524 | 5 / 18 (101) |
| pig_mushroom | `pigs/base/pig_mushroom_wake.png` | 512×512 | 119270 | PNG | #E59A72 #EFAE86 #D37452 #6C3423 | 5 / 18 (102) |
| pig_ninja | `pigs/base/pig_ninja.png` | 512×512 | 182251 | PNG | #505061 #39374B #020102 #5D1A1B | 13 / 240 (138) |
| pig_ninja | `pigs/base/pig_ninja_sleep.png` | 512×512 | 180460 | PNG | #505061 #39374B #020102 #5F171B | 13 / 240 (138) |
| pig_ninja | `pigs/base/pig_ninja_wake.png` | 512×512 | 181500 | PNG | #505061 #39374B #020102 #5E191B | 13 / 240 (138) |
| pig_ong_dia | `pigs/base/pig_ong_dia.png` | 512×512 | 225387 | PNG | #F7A999 #FCC4B1 #D86B22 #A74C21 | 6 / 15 (46) |
| pig_ong_dia | `pigs/base/pig_ong_dia_sleep.png` | 512×512 | 227057 | PNG | #F7A999 #FCC4B1 #D86B22 #A74C21 | 6 / 15 (46) |
| pig_ong_dia | `pigs/base/pig_ong_dia_wake.png` | 512×512 | 227057 | PNG | #F7A999 #FCC4B1 #D86B22 #A74C21 | 6 / 15 (46) |
| pig_oni | `pigs/base/pig_oni.png` | 512×512 | 156497 | PNG | #F46C60 #FC8576 #942B28 #F89A8D | 7 / 22 (78) |
| pig_oni | `pigs/base/pig_oni_sleep.png` | 512×512 | 148240 | PNG | #F56D61 #FC8576 #942B28 #F99A8C | 7 / 22 (78) |
| pig_oni | `pigs/base/pig_oni_wake.png` | 512×512 | 150035 | PNG | #F46D61 #FC8576 #942B28 #F99A8D | 7 / 22 (78) |
| pig_panda | `pigs/base/pig_panda.png` | 512×512 | 169921 | PNG | #FAEDE8 #020101 #EAA19C #9E3636 | 21 / 41 (58) |
| pig_panda | `pigs/base/pig_panda_sleep.png` | 512×512 | 166920 | PNG | #FAEDE8 #020102 #EAA19B #9E3636 | 21 / 41 (58) |
| pig_panda | `pigs/base/pig_panda_wake.png` | 512×512 | 168498 | PNG | #FAEDE8 #020101 #EAA19B #9E3636 | 21 / 41 (58) |
| pig_party | `pigs/base/pig_party.png` | 512×512 | 143109 | PNG | #F7AB9F #FCC5B4 #A15150 #D76F6B | 6 / 18 (13) |
| pig_party | `pigs/base/pig_party_sleep.png` | 512×512 | 139637 | PNG | #F7AB9F #FCC5B4 #A15150 #D76F6B | 6 / 18 (13) |
| pig_party | `pigs/base/pig_party_wake.png` | 512×512 | 139637 | PNG | #F7AB9F #FCC5B4 #A15150 #D76F6B | 6 / 18 (13) |
| pig_pegasus | `pigs/base/pig_pegasus.png` | 512×512 | 168262 | PNG | #FBE8D1 #F3D2AD #966952 #E6AF98 | 7 / 10 (17) |
| pig_pegasus | `pigs/base/pig_pegasus_sleep.png` | 512×512 | 162287 | PNG | #FBE8D1 #F3D2AD #976952 #E7AF98 | 7 / 10 (17) |
| pig_pegasus | `pigs/base/pig_pegasus_wake.png` | 512×512 | 163573 | PNG | #FBE8D1 #F3D2AD #976952 #E7AF98 | 7 / 10 (17) |
| pig_penguin | `pigs/base/pig_penguin.png` | 512×512 | 181637 | PNG | #4D5473 #3D4D72 #F7E9E3 #5C698D | 6 / 12 (111) |
| pig_penguin | `pigs/base/pig_penguin_sleep.png` | 512×512 | 174058 | PNG | #4C5473 #3D4D72 #F8E9E2 #5C698D | 6 / 13 (111) |
| pig_penguin | `pigs/base/pig_penguin_wake.png` | 512×512 | 175977 | PNG | #4C5473 #3D4D72 #F7E9E3 #5C698D | 6 / 13 (111) |
| pig_phoenix | `pigs/base/pig_phoenix.png` | 512×512 | 231781 | PNG | #FBA15D #FDD16E #E75D2F #F35E51 | 6 / 18 (19) |
| pig_phoenix | `pigs/base/pig_phoenix_sleep.png` | 512×512 | 224729 | PNG | #FBA15E #FDD16E #E75D2F #F35E51 | 6 / 18 (19) |
| pig_phoenix | `pigs/base/pig_phoenix_wake.png` | 512×512 | 225745 | PNG | #FBA15D #FDD16E #E75D2F #F35E51 | 6 / 18 (19) |
| pig_pirate | `pigs/base/pig_pirate.png` | 512×512 | 147441 | PNG | #F4A9A0 #542F27 #6A524D #FAC6B6 | 5 / 26 (67) |
| pig_pirate | `pigs/base/pig_pirate_sleep.png` | 512×512 | 143460 | PNG | #F5A9A1 #552F28 #6A524D #FAC6B5 | 5 / 26 (67) |
| pig_pirate | `pigs/base/pig_pirate_wake.png` | 512×512 | 144269 | PNG | #F5A9A0 #552F27 #6A524D #FAC6B5 | 5 / 26 (67) |
| pig_poseidon | `pigs/base/pig_poseidon.png` | 512×512 | 253768 | PNG | #F6A99D #98D0AA #FBC8B6 #F1E2DC | 12 / 21 (14) |
| pig_poseidon | `pigs/base/pig_poseidon_sleep.png` | 512×512 | 253439 | PNG | #F6A99D #FCC8B6 #98D0AA #F0E1DC | 12 / 21 (14) |
| pig_poseidon | `pigs/base/pig_poseidon_wake.png` | 512×512 | 255136 | PNG | #F6A99D #FCC8B6 #98D0AA #F0E2DC | 12 / 21 (14) |
| pig_pumpkin | `pigs/base/pig_pumpkin.png` | 512×512 | 157362 | PNG | #FC9A17 #FDC6B7 #E76B07 #FBAA9D | 5 / 20 (94) |
| pig_pumpkin | `pigs/base/pig_pumpkin_sleep.png` | 512×512 | 152243 | PNG | #FC9A17 #FDC6B7 #E76B07 #FBAA9D | 5 / 20 (94) |
| pig_pumpkin | `pigs/base/pig_pumpkin_wake.png` | 512×512 | 152243 | PNG | #FC9A17 #FDC6B7 #E76B07 #FBAA9D | 5 / 20 (94) |
| pig_rich | `pigs/base/pig_rich.png` | 512×512 | 178544 | PNG | #FAC9A4 #F2B38E #927054 #E2986C | 10 / 10 (1) |
| pig_rich | `pigs/base/pig_rich_sleep.png` | 512×512 | 179888 | PNG | #FAC9A4 #F2B38E #927054 #E2986C | 10 / 10 (1) |
| pig_rich | `pigs/base/pig_rich_wake.png` | 512×512 | 179888 | PNG | #FAC9A4 #F2B38E #927054 #E2986C | 10 / 10 (1) |
| pig_robot | `pigs/base/pig_robot.png` | 512×512 | 172636 | PNG | #9E9DAB #D9D9E0 #28324C #5A596A | 5 / 18 (93) |
| pig_robot | `pigs/base/pig_robot_sleep.png` | 512×512 | 170500 | PNG | #9E9DAC #D8D9DF #5A596A #B2B7C5 | 5 / 18 (93) |
| pig_robot | `pigs/base/pig_robot_wake.png` | 512×512 | 171853 | PNG | #9E9DAB #D8D9DF #29324B #5A596A | 5 / 18 (94) |
| pig_samurai | `pigs/base/pig_samurai.png` | 512×512 | 281285 | PNG | #61271A #A03020 #F6A999 #DF6F5B | 7 / 25 (71) |
| pig_samurai | `pigs/base/pig_samurai_sleep.png` | 512×512 | 276641 | PNG | #62271A #F7AA99 #A03020 #DF6F5B | 7 / 25 (71) |
| pig_samurai | `pigs/base/pig_samurai_wake.png` | 512×512 | 278396 | PNG | #62271A #A03020 #F6A998 #DF6F5B | 7 / 25 (71) |
| pig_sheep | `pigs/base/pig_sheep.png` | 512×512 | 188671 | PNG | #FCE4D1 #F6AAA2 #F7C7B8 #A66154 | 19 / 21 (19) |
| pig_sheep | `pigs/base/pig_sheep_sleep.png` | 512×512 | 182007 | PNG | #FCE3D0 #F6AAA2 #F7C7B8 #A66154 | 19 / 21 (19) |
| pig_sheep | `pigs/base/pig_sheep_wake.png` | 512×512 | 183041 | PNG | #FCE4D1 #F6AAA2 #F8C7B8 #A66154 | 19 / 21 (19) |
| pig_sleepy | `pigs/base/pig_sleepy.png` | 512×512 | 170018 | PNG | #F7A89F #8BB6DC #A2C8E4 #E3E8EB | 6 / 20 (10) |
| pig_sleepy | `pigs/base/pig_sleepy_sleep.png` | 512×512 | 167766 | PNG | #F7A89F #8BB6DC #A2C8E4 #E3E8EB | 6 / 20 (10) |
| pig_sleepy | `pigs/base/pig_sleepy_wake.png` | 512×512 | 167766 | PNG | #F7A89F #8BB6DC #A2C8E4 #E3E8EB | 6 / 20 (10) |
| pig_snowman | `pigs/base/pig_snowman.png` | 512×512 | 212298 | PNG | #E9EBED #686266 #5B2620 #A3231C | 21 / 85 (41) |
| pig_snowman | `pigs/base/pig_snowman_sleep.png` | 512×512 | 211391 | PNG | #EAEBED #686266 #5D2622 #A3231C | 21 / 85 (41) |
| pig_snowman | `pigs/base/pig_snowman_wake.png` | 512×512 | 213371 | PNG | #EAEBED #686266 #5C2621 #A3231C | 21 / 85 (41) |
| pig_spotted | `pigs/base/pig_spotted.png` | 512×512 | 165669 | PNG | #FDCFB5 #F5AB93 #B0684A #F9E2D0 | 16 / 22 (30) |
| pig_spotted | `pigs/base/pig_spotted_sleep.png` | 512×512 | 157937 | PNG | #FDCFB5 #F6AB93 #B0684A #FAE0CC | 16 / 22 (30) |
| pig_spotted | `pigs/base/pig_spotted_wake.png` | 512×512 | 159154 | PNG | #FDCFB5 #F6AB93 #B0684A #FAE2CF | 16 / 22 (30) |
| pig_storm | `pigs/base/pig_storm.png` | 512×512 | 152026 | PNG | #9AAED3 #DEE2EB #5F535E #B4C6E2 | 6 / 20 (42) |
| pig_storm | `pigs/base/pig_storm_sleep.png` | 512×512 | 142643 | PNG | #9AAED3 #DCE1EA #5F535E #B4C6E2 | 6 / 20 (42) |
| pig_storm | `pigs/base/pig_storm_wake.png` | 512×512 | 145430 | PNG | #9AAED3 #DDE1EA #5F535E #B4C6E1 | 6 / 20 (42) |
| pig_strawberry | `pigs/base/pig_strawberry.png` | 512×512 | 219628 | PNG | #DE4C49 #A82C35 #601716 #CB3B41 | 15 / 65 (132) |
| pig_strawberry | `pigs/base/pig_strawberry_sleep.png` | 512×512 | 212244 | PNG | #DF4D4A #A82C35 #621616 #CB3B41 | 15 / 65 (132) |
| pig_strawberry | `pigs/base/pig_strawberry_wake.png` | 512×512 | 214143 | PNG | #DF4D49 #A82C35 #611716 #CB3B41 | 15 / 65 (132) |
| pig_sunflower | `pigs/base/pig_sunflower.png` | 512×512 | 177077 | PNG | #FBAC9B #FDCB20 #F8A308 #FDC8B6 | 5 / 19 (89) |
| pig_sunflower | `pigs/base/pig_sunflower_sleep.png` | 512×512 | 167056 | PNG | #FAAC9B #FDCB20 #FDC8B6 #F8A308 | 5 / 19 (89) |
| pig_sunflower | `pigs/base/pig_sunflower_wake.png` | 512×512 | 168352 | PNG | #FBAC9B #FDCB20 #FDC8B6 #F8A308 | 5 / 19 (89) |
| pig_surfer | `pigs/base/pig_surfer.png` | 512×512 | 190717 | PNG | #F3AAA2 #4C515D #E5E5E9 #010101 | 6 / 12 (44) |
| pig_surfer | `pigs/base/pig_surfer_sleep.png` | 512×512 | 186470 | PNG | #F3AAA2 #4C505D #E4E4E8 #97B0C8 | 6 / 12 (44) |
| pig_surfer | `pigs/base/pig_surfer_wake.png` | 512×512 | 187518 | PNG | #F3AAA2 #4C515D #E5E5E9 #010101 | 6 / 12 (44) |
| pig_teacher | `pigs/base/pig_teacher.png` | 512×512 | 169925 | PNG | #DA8E5B #9E5631 #63331D #C87849 | 7 / 20 (83) |
| pig_teacher | `pigs/base/pig_teacher_sleep.png` | 512×512 | 168171 | PNG | #D98E5B #9E5631 #63331D #C87849 | 7 / 20 (83) |
| pig_teacher | `pigs/base/pig_teacher_wake.png` | 512×512 | 168845 | PNG | #DA8E5B #9E5631 #63331D #C87849 | 7 / 20 (83) |
| pig_tet | `pigs/base/pig_tet.png` | 512×512 | 175529 | PNG | #F7A99B #D92E21 #EB6A55 #FCCAB3 | 17 / 19 (12) |
| pig_tet | `pigs/base/pig_tet_sleep.png` | 512×512 | 168234 | PNG | #F7AA9C #D92E21 #FCC9B3 #EC6A55 | 17 / 19 (12) |
| pig_tet | `pigs/base/pig_tet_wake.png` | 512×512 | 169154 | PNG | #F7A99B #D92E21 #EB6A55 #FCCAB3 | 17 / 19 (12) |
| pig_thienlong | `pigs/base/pig_thienlong.png` | 512×512 | 274897 | PNG | #FBE7D6 #F9D0AF #F5AA95 #EDA45C | 8 / 22 (18) |
| pig_thienlong | `pigs/base/pig_thienlong_sleep.png` | 512×512 | 266994 | PNG | #FBE6D5 #F8D0AF #F5AA96 #EDA45C | 8 / 22 (18) |
| pig_thienlong | `pigs/base/pig_thienlong_wake.png` | 512×512 | 268712 | PNG | #FBE6D5 #F9D0AF #F5AA95 #EDA45C | 8 / 22 (18) |
| pig_tiger | `pigs/base/pig_tiger.png` | 512×512 | 176245 | PNG | #FDC45B #F8AE5B #FBEBDF #97322B | 5 / 12 (79) |
| pig_tiger | `pigs/base/pig_tiger_sleep.png` | 512×512 | 167094 | PNG | #FDC45B #F7AE5B #FBEBDE #97322B | 5 / 12 (79) |
| pig_tiger | `pigs/base/pig_tiger_wake.png` | 512×512 | 168538 | PNG | #FDC45B #F8AE5B #FBEBDE #97322B | 5 / 12 (79) |
| pig_turtle | `pigs/base/pig_turtle.png` | 512×512 | 259248 | PNG | #FCE2CE #F7D0B5 #F1A997 #5E5D26 | 7 / 28 (64) |
| pig_turtle | `pigs/base/pig_turtle_sleep.png` | 512×512 | 252314 | PNG | #FCE0CC #F7D0B5 #F2A997 #5E5D26 | 7 / 28 (64) |
| pig_turtle | `pigs/base/pig_turtle_wake.png` | 512×512 | 254342 | PNG | #FCE1CD #F8D0B5 #F2A997 #5E5D26 | 7 / 28 (64) |
| pig_ufo | `pigs/base/pig_ufo.png` | 512×512 | 157859 | PNG | #ACCFDA #F6ABA1 #DAE3E7 #617290 | 10 / 11 (12) |
| pig_ufo | `pigs/base/pig_ufo_sleep.png` | 512×512 | 156284 | PNG | #ACCFDA #F5ABA1 #D9E3E7 #617290 | 10 / 11 (12) |
| pig_ufo | `pigs/base/pig_ufo_wake.png` | 512×512 | 156860 | PNG | #ACCFDA #F6ABA1 #DAE3E7 #617290 | 10 / 11 (12) |
| pig_unicorn | `pigs/base/pig_unicorn.png` | 512×512 | 182576 | PNG | #FAAEA5 #F9D0AA #000000 #DC6369 | 19 / 24 (24) |
| pig_unicorn | `pigs/base/pig_unicorn_sleep.png` | 512×512 | 171326 | PNG | #FAADA5 #FACEAC #000000 #DC6369 | 19 / 24 (24) |
| pig_unicorn | `pigs/base/pig_unicorn_wake.png` | 512×512 | 173110 | PNG | #FAAEA5 #F9CFAA #000000 #DC6369 | 19 / 24 (24) |
| pig_valkyrie | `pigs/base/pig_valkyrie.png` | 512×512 | 175375 | PNG | #F9AC9E #F8CBB1 #F1E5D9 #96512C | 5 / 19 (36) |
| pig_valkyrie | `pigs/base/pig_valkyrie_sleep.png` | 512×512 | 169895 | PNG | #F9AC9E #F9CAB2 #95512C #F0E4D9 | 5 / 19 (36) |
| pig_valkyrie | `pigs/base/pig_valkyrie_wake.png` | 512×512 | 171452 | PNG | #F9AC9E #F8CAB1 #96512C #F1E5D9 | 5 / 19 (36) |
| pig_vampire | `pigs/base/pig_vampire.png` | 512×512 | 186331 | PNG | #C7B2DA #B49BCF #513451 #6C4B5D | 7 / 21 (150) |
| pig_vampire | `pigs/base/pig_vampire_sleep.png` | 512×512 | 181880 | PNG | #C7B2DA #B49BCF #513451 #6C4A5D | 7 / 21 (150) |
| pig_vampire | `pigs/base/pig_vampire_wake.png` | 512×512 | 184130 | PNG | #C7B2DA #B49BCF #513451 #6C4A5D | 7 / 21 (150) |
| pig_warbot | `pigs/base/pig_warbot.png` | 512×512 | 140788 | PNG | #A0A4AC #B3BAC4 #4A332E #5F5D60 | 5 / 22 (96) |
| pig_warbot | `pigs/base/pig_warbot_sleep.png` | 512×512 | 133501 | PNG | #A0A4AD #B1BAC5 #5F5D60 #483431 | 5 / 22 (96) |
| pig_warbot | `pigs/base/pig_warbot_wake.png` | 512×512 | 136560 | PNG | #A0A4AC #B2BAC5 #4A332E #5F5D60 | 5 / 22 (96) |
| pig_watermelon | `pigs/base/pig_watermelon.png` | 512×512 | 190159 | PNG | #CCDE68 #ADCD53 #6EA333 #EEE3A0 | 15 / 21 (32) |
| pig_watermelon | `pigs/base/pig_watermelon_sleep.png` | 512×512 | 183630 | PNG | #CCDE68 #ADCD53 #EFE2A0 #6EA333 | 15 / 21 (32) |
| pig_watermelon | `pigs/base/pig_watermelon_wake.png` | 512×512 | 185073 | PNG | #CCDE68 #ADCD53 #EEE3A0 #6EA333 | 15 / 21 (32) |
| pig_white | `pigs/base/pig_white.png` | 512×512 | 174906 | PNG | #FCE0D5 #F5A69E #FBC7B9 #D46860 | 17 / 19 (15) |
| pig_white | `pigs/base/pig_white_sleep.png` | 512×512 | 167363 | PNG | #FCE0D5 #F5A69E #FBC7B9 #D46860 | 17 / 19 (15) |
| pig_white | `pigs/base/pig_white_wake.png` | 512×512 | 168458 | PNG | #FCE0D4 #F5A69E #FBC7B9 #D46860 | 17 / 19 (15) |
| pig_witch | `pigs/base/pig_witch.png` | 512×512 | 134970 | PNG | #F8A8A1 #9A5DA9 #FCC4B5 #522E65 | 6 / 14 (12) |
| pig_witch | `pigs/base/pig_witch_sleep.png` | 512×512 | 129483 | PNG | #F7A8A1 #9A5DA9 #FCC4B4 #522E65 | 6 / 14 (12) |
| pig_witch | `pigs/base/pig_witch_wake.png` | 512×512 | 130270 | PNG | #F8A8A1 #9A5DA9 #FDC4B5 #522E65 | 6 / 14 (12) |
| pig_zeus | `pigs/base/pig_zeus.png` | 512×512 | 155632 | PNG | #FCD994 #ECEFF1 #9E5B1C #FCCF6A | 14 / 17 (21) |
| pig_zeus | `pigs/base/pig_zeus_sleep.png` | 512×512 | 149377 | PNG | #FCD894 #EBEFF1 #9F5B1C #FCCF6A | 14 / 17 (21) |
| pig_zeus | `pigs/base/pig_zeus_wake.png` | 512×512 | 150219 | PNG | #FCD894 #EBEFF1 #9E5B1C #FCCF6A | 14 / 17 (21) |
| pig_zombie | `pigs/base/pig_zombie.png` | 512×512 | 166133 | PNG | #BADB85 #ABCE76 #CCE292 #8DAF60 | 5 / 10 (120) |
| pig_zombie | `pigs/base/pig_zombie_sleep.png` | 512×512 | 160947 | PNG | #BADB85 #CAE08F #ABCE76 #8CB060 | 5 / 10 (119) |
| pig_zombie | `pigs/base/pig_zombie_wake.png` | 512×512 | 163355 | PNG | #BADB85 #CBE191 #ABCE76 #8DB060 | 5 / 10 (119) |
| prop_animal_duck | `props/prop_animal_duck.png` | 43×49 | 4402 | PNG | #D29A64 #965736 #63974C #9C684E | 2 / 9 (17) |
| prop_animal_hen_brown | `props/prop_animal_hen_brown.png` | 32×38 | 3464 | PNG | #936D51 #503322 #704D33 #B18D65 | 2 / 4 (64) |
| prop_animal_hen_cream | `props/prop_animal_hen_cream.png` | 34×40 | 3177 | PNG | #F6D8A9 #E0B488 #FDF2D7 #D59F6F | 2 / 2 (4) |
| prop_animal_hen_white | `props/prop_animal_hen_white.png` | 31×39 | 3506 | PNG | #936D55 #4E2F1E #D1B292 #F5DAA8 | 2 / 4 (71) |
| prop_animal_llama | `props/prop_animal_llama.png` | 53×73 | 9583 | PNG | #DCC495 #AA9072 #CBB28E #E1CCA5 | 1 / 4 (152) |
| prop_animal_pig_a | `props/prop_animal_pig_a.png` | 46×37 | 4148 | PNG | #FAB7A4 #EF9F8E #E98679 #D46F63 | 1 / 2 (48) |
| prop_animal_pig_b | `props/prop_animal_pig_b.png` | 46×37 | 4737 | PNG | #DA9895 #FAB4AC #9E6665 #572C2C | 2 / 2 (52) |
| prop_animal_pig_c | `props/prop_animal_pig_c.png` | 45×37 | 4686 | PNG | #DF9E9B #F9B4AC #F9B9B2 #9F6867 | 2 / 3 (61) |
| prop_animal_pig_d | `props/prop_animal_pig_d.png` | 46×37 | 4752 | PNG | #F7B4AC #DD9B99 #9D6665 #F7ABA7 | 2 / 3 (51) |
| prop_animal_sheep | `props/prop_animal_sheep.png` | 62×57 | 7044 | PNG | #FCF2D6 #F9E8C8 #EBD2AF #A98F72 | — |
| prop_butterfly_azure | `props/prop_butterfly_azure.png` | 45×33 | 4053 | PNG | #59B1CE #2B556B #366E8F #6FC8DA | 2 / 6 (134) |
| prop_butterfly_blue | `props/prop_butterfly_blue.png` | 35×31 | 2963 | PNG | #A1A4D5 #D5ACDA #E6D4EA #B7B7E6 | — |
| prop_butterfly_orange | `props/prop_butterfly_orange.png` | 44×33 | 3780 | PNG | #E3946C #F6A874 #EEAC86 #A96C62 | — |
| prop_butterfly_red | `props/prop_butterfly_red.png` | 36×28 | 2837 | PNG | #D45E51 #913233 #D96554 #F49672 | 1 / 5 (117) |
| prop_butterfly_violet | `props/prop_butterfly_violet.png` | 36×31 | 2991 | PNG | #9DAFD4 #A9CFEA #98C8E6 #A7C9E6 | — |
| prop_butterfly_white | `props/prop_butterfly_white.png` | 33×25 | 2401 | PNG | #FCE7C7 #F7D9B5 #F3CFA8 #E6B88E | 1 / 3 (28) |
| prop_cloud_bird | `props/prop_cloud_bird.png` | 180×150 | 32441 | PNG | #F8EAE5 #D4DD71 #97AD64 #AECA69 | — |
| prop_cloud_caterpillar_a | `props/prop_cloud_caterpillar_a.png` | 96×64 | 4770 | PNG | #E2EED6 #9FAFA6 #AAE6B8 #9CD3A7 | — |
| prop_cloud_caterpillar_b | `props/prop_cloud_caterpillar_b.png` | 96×64 | 5046 | PNG | #E3EFD9 #A9E6B9 #9BD4A7 #99AB9F | — |
| prop_cloud_caterpillar_caught | `props/prop_cloud_caterpillar_caught.png` | 96×64 | 5322 | PNG | #9ED8AB #E2ECCD #9AACA2 #A8E5B9 | — |
| prop_cloud_caterpillar_perch | `props/prop_cloud_caterpillar_perch.png` | 96×64 | 5769 | PNG | #E4F1D3 #9CAEA3 #AAE7B9 #9AD3A5 | — |
| prop_drone_cloud | `props/prop_drone_cloud.png` | 256×180 | 48497 | PNG | #F4DDD1 #ECCDB2 #D4AAA9 #DBAECE | — |
| prop_drone_garden | `props/prop_drone_garden.png` | 256×180 | 49745 | PNG | #E6A65D #D9B58F #E3D09F #9D6032 | 1 / 3 (19) |
| prop_npc_alchemist | `props/prop_npc_alchemist.png` | 240×300 | 103038 | PNG | #F8E4DF #D89272 #E3AA8F #F5D0AC | — |
| rig_enemy_ancient_guardian_skin | `props/rig/enemy_ancient_guardian/rig_enemy_ancient_guardian_skin.png` | 752×797 | 740576 | PNG | #E2A058 #F4D6AB #9E592D #612B11 | 6 / 9 (105) |
| rig_enemy_ancient_guardian_skin_attack | `props/rig/enemy_ancient_guardian/rig_enemy_ancient_guardian_skin_attack.png` | 992×717 | 778922 | PNG | #E2A259 #F4D6AB #9E5A2D #602B11 | 7 / 10 (80) |
| rig_enemy_ancient_guardian_skin_cast | `props/rig/enemy_ancient_guardian/rig_enemy_ancient_guardian_skin_cast.png` | 702×846 | 681832 | PNG | #F5D7AD #E0A059 #A15D2E #5D280E | 6 / 9 (102) |
| rig_enemy_ancient_guardian_skin_hurt | `props/rig/enemy_ancient_guardian/rig_enemy_ancient_guardian_skin_hurt.png` | 770×765 | 680564 | PNG | #F5D7AD #E1A15A #9E5A2D #602B10 | 6 / 9 (107) |
| rig_enemy_ancient_guardian_skin_ko | `props/rig/enemy_ancient_guardian/rig_enemy_ancient_guardian_skin_ko.png` | 815×643 | 626134 | PNG | #E5A257 #F6D8AB #9E5A2D #9B6D49 | 6 / 11 (87) |
| rig_enemy_ancient_guardian_skin_victory | `props/rig/enemy_ancient_guardian/rig_enemy_ancient_guardian_skin_victory.png` | 771×805 | 703938 | PNG | #F5D7AE #E3A158 #A15E2E #5D290F | 7 / 11 (93) |
| rig_enemy_ancient_guardian_skin_windup | `props/rig/enemy_ancient_guardian/rig_enemy_ancient_guardian_skin_windup.png` | 834×829 | 777295 | PNG | #E3A257 #9D5B2F #F3D5A9 #602B11 | 7 / 11 (107) |
| rig_enemy_bramble_boar_skin | `props/rig/enemy_bramble_boar/rig_enemy_bramble_boar_skin.png` | 512×512 | 202514 | PNG | #562A33 #9C5355 #030102 #673146 | 16 / 67 (161) |
| rig_enemy_bramble_boar_skin_attack | `props/rig/enemy_bramble_boar/rig_enemy_bramble_boar_skin_attack.png` | 512×512 | 180529 | PNG | #572B33 #9C5354 #020101 #673245 | 23 / 60 (149) |
| rig_enemy_bramble_boar_skin_cast | `props/rig/enemy_bramble_boar/rig_enemy_bramble_boar_skin_cast.png` | 512×512 | 230289 | PNG | #5A2D33 #9E5453 #020101 #683544 | 17 / 73 (147) |
| rig_enemy_bramble_boar_skin_hurt | `props/rig/enemy_bramble_boar/rig_enemy_bramble_boar_skin_hurt.png` | 512×512 | 221504 | PNG | #552C34 #9D5356 #020102 #683245 | 16 / 65 (153) |
| rig_enemy_bramble_boar_skin_ko | `props/rig/enemy_bramble_boar/rig_enemy_bramble_boar_skin_ko.png` | 512×512 | 163476 | PNG | #563234 #97564F #6E4B4D #010101 | 23 / 60 (129) |
| rig_enemy_bramble_boar_skin_victory | `props/rig/enemy_bramble_boar/rig_enemy_bramble_boar_skin_victory.png` | 512×512 | 212258 | PNG | #563034 #9A5552 #020101 #6C4D50 | 19 / 95 (141) |
| rig_enemy_cliff_hawk_skin | `props/rig/enemy_cliff_hawk/rig_enemy_cliff_hawk_skin.png` | 512×512 | 180625 | PNG | #583331 #9A5D4D #744438 #945236 | 5 / 27 (183) |
| rig_enemy_cliff_hawk_skin_attack | `props/rig/enemy_cliff_hawk/rig_enemy_cliff_hawk_skin_attack.png` | 512×512 | 166044 | PNG | #593331 #9A5E4E #945235 #734437 | 7 / 41 (205) |
| rig_enemy_cliff_hawk_skin_cast | `props/rig/enemy_cliff_hawk/rig_enemy_cliff_hawk_skin_cast.png` | 512×512 | 212504 | PNG | #583230 #955235 #9B5D4C #744537 | 4 / 25 (169) |
| rig_enemy_cliff_hawk_skin_hurt | `props/rig/enemy_cliff_hawk/rig_enemy_cliff_hawk_skin_hurt.png` | 512×512 | 191340 | PNG | #593431 #995C4D #955236 #734438 | 4 / 32 (178) |
| rig_enemy_cliff_hawk_skin_ko | `props/rig/enemy_cliff_hawk/rig_enemy_cliff_hawk_skin_ko.png` | 512×512 | 113568 | PNG | #573330 #995B4B #744438 #010000 | 9 / 52 (206) |
| rig_enemy_cliff_hawk_skin_move1 | `props/rig/enemy_cliff_hawk/rig_enemy_cliff_hawk_skin_move1.png` | 512×512 | 184493 | PNG | #553434 #985E51 #6F4D4B #70453A | 5 / 25 (165) |
| rig_enemy_cliff_hawk_skin_move2 | `props/rig/enemy_cliff_hawk/rig_enemy_cliff_hawk_skin_move2.png` | 512×512 | 180625 | PNG | #583331 #9A5D4D #744438 #945236 | 5 / 27 (183) |
| rig_enemy_cliff_hawk_skin_move3 | `props/rig/enemy_cliff_hawk/rig_enemy_cliff_hawk_skin_move3.png` | 512×512 | 136520 | PNG | #543332 #995E52 #704F4C #704539 | 4 / 21 (118) |
| rig_enemy_cliff_hawk_skin_victory | `props/rig/enemy_cliff_hawk/rig_enemy_cliff_hawk_skin_victory.png` | 512×512 | 184493 | PNG | #553434 #985E51 #6F4D4B #70453A | 5 / 25 (165) |
| rig_enemy_dew_frog_skin | `props/rig/enemy_dew_frog/rig_enemy_dew_frog_skin.png` | 512×512 | 136068 | PNG | #6099A3 #4D576F #56708D #36344E | 6 / 20 (117) |
| rig_enemy_dew_frog_skin_attack | `props/rig/enemy_dew_frog/rig_enemy_dew_frog_skin_attack.png` | 512×512 | 128114 | PNG | #4D556E #5F939F #53718B #3B5066 | 8 / 65 (129) |
| rig_enemy_dew_frog_skin_cast | `props/rig/enemy_dew_frog/rig_enemy_dew_frog_skin_cast.png` | 512×512 | 163849 | PNG | #579BA4 #4D576F #64E1D3 #54718C | 8 / 22 (106) |
| rig_enemy_dew_frog_skin_hurt | `props/rig/enemy_dew_frog/rig_enemy_dew_frog_skin_hurt.png` | 512×512 | 164850 | PNG | #5F95A1 #4C576F #56708C #3B4E64 | 8 / 35 (124) |
| rig_enemy_dew_frog_skin_ko | `props/rig/enemy_dew_frog/rig_enemy_dew_frog_skin_ko.png` | 512×512 | 103998 | PNG | #4D5C6F #668E97 #577589 #3A4B5F | 9 / 30 (116) |
| rig_enemy_dew_frog_skin_victory | `props/rig/enemy_dew_frog/rig_enemy_dew_frog_skin_victory.png` | 512×512 | 169258 | PNG | #6598A5 #566F8D #4F566F #553254 | 8 / 25 (113) |
| rig_enemy_ember_fox_skin | `props/rig/enemy_ember_fox/rig_enemy_ember_fox_skin.png` | 512×512 | 163512 | PNG | #5C3635 #9B5C52 #6F4B49 #E05A30 | 8 / 30 (122) |
| rig_enemy_ember_fox_skin_attack | `props/rig/enemy_ember_fox/rig_enemy_ember_fox_skin_attack.png` | 512×512 | 130555 | PNG | #593534 #9B5A51 #6F4B48 #E35B2F | 11 / 26 (133) |
| rig_enemy_ember_fox_skin_cast | `props/rig/enemy_ember_fox/rig_enemy_ember_fox_skin_cast.png` | 512×512 | 184082 | PNG | #5A3535 #9C5C54 #6E4B49 #E15B30 | 10 / 30 (116) |
| rig_enemy_ember_fox_skin_hurt | `props/rig/enemy_ember_fox/rig_enemy_ember_fox_skin_hurt.png` | 512×512 | 175811 | PNG | #5A3635 #9B5C52 #6E4B49 #E15B30 | 9 / 30 (129) |
| rig_enemy_ember_fox_skin_ko | `props/rig/enemy_ember_fox/rig_enemy_ember_fox_skin_ko.png` | 512×512 | 120327 | PNG | #9B5E54 #6F4A49 #583736 #994D3A | 14 / 41 (112) |
| rig_enemy_ember_fox_skin_victory | `props/rig/enemy_ember_fox/rig_enemy_ember_fox_skin_victory.png` | 512×512 | 183205 | PNG | #5D3636 #9C5D52 #6F4B49 #DD5D33 | 9 / 32 (111) |
| rig_enemy_ember_idol_skin | `props/rig/enemy_ember_idol/rig_enemy_ember_idol_skin.png` | 480×756 | 327797 | PNG | #EC9F65 #AC684D #D7744D #FDCD6E | 10 / 16 (83) |
| rig_enemy_ember_idol_skin_attack | `props/rig/enemy_ember_idol/rig_enemy_ember_idol_skin_attack.png` | 985×758 | 623305 | PNG | #E89C67 #AE6A4E #F8D3A1 #FDECCC | 10 / 12 (12) |
| rig_enemy_ember_idol_skin_cast | `props/rig/enemy_ember_idol/rig_enemy_ember_idol_skin_cast.png` | 709×783 | 486047 | PNG | #EBA067 #AD694E #FDE498 #D67650 | 9 / 14 (66) |
| rig_enemy_ember_idol_skin_hurt | `props/rig/enemy_ember_idol/rig_enemy_ember_idol_skin_hurt.png` | 568×657 | 347645 | PNG | #EBA26A #AC674D #D4744E #683323 | 9 / 14 (107) |
| rig_enemy_ember_idol_skin_ko | `props/rig/enemy_ember_idol/rig_enemy_ember_idol_skin_ko.png` | 569×524 | 304242 | PNG | #E9A26C #AB674D #D2744E #6A3322 | 10 / 16 (137) |
| rig_enemy_ember_idol_skin_victory | `props/rig/enemy_ember_idol/rig_enemy_ember_idol_skin_victory.png` | 701×801 | 473151 | PNG | #EB9F67 #AC684E #D9744D #9C4F34 | 9 / 17 (70) |
| rig_enemy_forest_wolf_skin | `props/rig/enemy_forest_wolf/rig_enemy_forest_wolf_skin.png` | 512×512 | 160771 | PNG | #5D4A71 #715789 #4A395B #8C6C9C | 13 / 50 (120) |
| rig_enemy_forest_wolf_skin_attack | `props/rig/enemy_forest_wolf/rig_enemy_forest_wolf_skin_attack.png` | 512×512 | 166226 | PNG | #5C4A70 #71578A #4A395B #8D6C9C | 17 / 55 (124) |
| rig_enemy_forest_wolf_skin_cast | `props/rig/enemy_forest_wolf/rig_enemy_forest_wolf_skin_cast.png` | 512×512 | 180068 | PNG | #5E4A70 #725789 #4B395C #90669E | 13 / 48 (107) |
| rig_enemy_forest_wolf_skin_hurt | `props/rig/enemy_forest_wolf/rig_enemy_forest_wolf_skin_hurt.png` | 512×512 | 137837 | PNG | #71548B #5E4873 #4B385D #8F6A9F | 17 / 53 (101) |
| rig_enemy_forest_wolf_skin_ko | `props/rig/enemy_forest_wolf/rig_enemy_forest_wolf_skin_ko.png` | 512×512 | 113577 | PNG | #604A73 #735788 #4A395B #8D6B98 | 14 / 41 (98) |
| rig_enemy_forest_wolf_skin_victory | `props/rig/enemy_forest_wolf/rig_enemy_forest_wolf_skin_victory.png` | 512×512 | 164064 | PNG | #614A72 #4C395C #745687 #8D6A99 | 15 / 60 (98) |
| rig_enemy_gale_sparrow_skin | `props/rig/enemy_gale_sparrow/rig_enemy_gale_sparrow_skin.png` | 512×512 | 217891 | PNG | #916C63 #6D5353 #E2A137 #D49B5B | 3 / 9 (109) |
| rig_enemy_gale_sparrow_skin_attack | `props/rig/enemy_gale_sparrow/rig_enemy_gale_sparrow_skin_attack.png` | 512×512 | 180855 | PNG | #926D64 #6E5351 #523433 #E2A136 | 5 / 12 (98) |
| rig_enemy_gale_sparrow_skin_cast | `props/rig/enemy_gale_sparrow/rig_enemy_gale_sparrow_skin_cast.png` | 512×512 | 236375 | PNG | #936C63 #6D5255 #D89D56 #E4A239 | 4 / 9 (79) |
| rig_enemy_gale_sparrow_skin_hurt | `props/rig/enemy_gale_sparrow/rig_enemy_gale_sparrow_skin_hurt.png` | 512×512 | 227398 | PNG | #926D64 #6D5353 #E3A237 #513435 | 4 / 14 (72) |
| rig_enemy_gale_sparrow_skin_ko | `props/rig/enemy_gale_sparrow/rig_enemy_gale_sparrow_skin_ko.png` | 512×512 | 136073 | PNG | #916F68 #6D5456 #DAA354 #AC8770 | 4 / 12 (69) |
| rig_enemy_gale_sparrow_skin_victory | `props/rig/enemy_gale_sparrow/rig_enemy_gale_sparrow_skin_victory.png` | 512×512 | 234152 | PNG | #936D64 #6D5354 #D9A057 #AE876E | 4 / 10 (65) |
| rig_enemy_lava_newt_skin | `props/rig/enemy_lava_newt/rig_enemy_lava_newt_skin.png` | 512×512 | 151230 | PNG | #5D272D #963533 #010001 #A04E4F | 11 / 32 (229) |
| rig_enemy_lava_newt_skin_attack | `props/rig/enemy_lava_newt/rig_enemy_lava_newt_skin_attack.png` | 512×512 | 148458 | PNG | #5E292E #953534 #9F4E4F #613348 | 11 / 31 (233) |
| rig_enemy_lava_newt_skin_cast | `props/rig/enemy_lava_newt/rig_enemy_lava_newt_skin_cast.png` | 512×512 | 188866 | PNG | #5F272D #983333 #A04F54 #9E2C4D | 12 / 38 (242) |
| rig_enemy_lava_newt_skin_hurt | `props/rig/enemy_lava_newt/rig_enemy_lava_newt_skin_hurt.png` | 512×512 | 180146 | PNG | #5E282D #963533 #9F4F53 #E4582D | 11 / 34 (242) |
| rig_enemy_lava_newt_skin_ko | `props/rig/enemy_lava_newt/rig_enemy_lava_newt_skin_ko.png` | 512×512 | 117757 | PNG | #5C2B2C #913731 #9D5252 #6F4C53 | 12 / 45 (176) |
| rig_enemy_lava_newt_skin_victory | `props/rig/enemy_lava_newt/rig_enemy_lava_newt_skin_victory.png` | 512×512 | 183390 | PNG | #5D2A2E #963531 #9E5253 #DF552A | 10 / 40 (201) |
| rig_enemy_magma_drake_p2_skin | `props/rig/enemy_magma_drake_p2/rig_enemy_magma_drake_p2_skin.png` | 1024×1024 | 779955 | PNG | #5A2027 #020101 #9A212A #9E555A | 15 / 58 (172) |
| rig_enemy_magma_drake_p2_skin_attack | `props/rig/enemy_magma_drake_p2/rig_enemy_magma_drake_p2_skin_attack.png` | 1024×1024 | 733198 | PNG | #5A2429 #9B262B #010000 #9C5458 | 14 / 48 (202) |
| rig_enemy_magma_drake_p2_skin_cast | `props/rig/enemy_magma_drake_p2/rig_enemy_magma_drake_p2_skin_cast.png` | 1024×1024 | 648145 | PNG | #5B2429 #9B262C #010000 #DD2924 | 14 / 44 (184) |
| rig_enemy_magma_drake_p2_skin_hurt | `props/rig/enemy_magma_drake_p2/rig_enemy_magma_drake_p2_skin_hurt.png` | 1024×1024 | 728265 | PNG | #5B242B #9A272F #010000 #9D5357 | 17 / 56 (185) |
| rig_enemy_magma_drake_p2_skin_ko | `props/rig/enemy_magma_drake_p2/rig_enemy_magma_drake_p2_skin_ko.png` | 1024×1024 | 465874 | PNG | #582429 #020101 #982E31 #9F5651 | 21 / 68 (146) |
| rig_enemy_magma_drake_p2_skin_victory | `props/rig/enemy_magma_drake_p2/rig_enemy_magma_drake_p2_skin_victory.png` | 1024×1024 | 667125 | PNG | #5B272C #9B292E #9C5458 #010000 | 12 / 65 (174) |
| rig_enemy_magma_drake_skin | `props/rig/enemy_magma_drake/rig_enemy_magma_drake_skin.png` | 1024×1024 | 695425 | PNG | #5B2128 #9B252E #020001 #9E5256 | 19 / 70 (136) |
| rig_enemy_magma_drake_skin_attack | `props/rig/enemy_magma_drake/rig_enemy_magma_drake_skin_attack.png` | 1024×1024 | 657199 | PNG | #5A2229 #9B272E #010000 #9E5253 | 22 / 56 (180) |
| rig_enemy_magma_drake_skin_cast | `props/rig/enemy_magma_drake/rig_enemy_magma_drake_skin_cast.png` | 1024×1024 | 694707 | PNG | #5B1F26 #9B222B #010000 #DA2928 | 17 / 69 (174) |
| rig_enemy_magma_drake_skin_hurt | `props/rig/enemy_magma_drake/rig_enemy_magma_drake_skin_hurt.png` | 1024×1024 | 706777 | PNG | #5C252B #9B2A30 #9D5454 #000000 | 17 / 66 (172) |
| rig_enemy_magma_drake_skin_ko | `props/rig/enemy_magma_drake/rig_enemy_magma_drake_skin_ko.png` | 1024×1024 | 465874 | PNG | #582429 #020101 #982E31 #9F5651 | 21 / 68 (146) |
| rig_enemy_magma_drake_skin_victory | `props/rig/enemy_magma_drake/rig_enemy_magma_drake_skin_victory.png` | 1024×1024 | 760438 | PNG | #5B2229 #9C272D #010001 #9E5454 | 23 / 79 (172) |
| rig_enemy_mimic_forest_skin | `props/rig/enemy_mimic_forest/rig_enemy_mimic_forest_skin.png` | 512×512 | 233201 | PNG | #523130 #98644F #030102 #6B4B36 | 6 / 17 (177) |
| rig_enemy_mimic_forest_skin_attack | `props/rig/enemy_mimic_forest/rig_enemy_mimic_forest_skin_attack.png` | 512×512 | 211914 | PNG | #53302F #9A634F #020101 #6C4C35 | 6 / 23 (181) |
| rig_enemy_mimic_forest_skin_cast | `props/rig/enemy_mimic_forest/rig_enemy_mimic_forest_skin_cast.png` | 512×512 | 268685 | PNG | #562F30 #9B5E52 #020101 #6E4A36 | 5 / 20 (169) |
| rig_enemy_mimic_forest_skin_hurt | `props/rig/enemy_mimic_forest/rig_enemy_mimic_forest_skin_hurt.png` | 512×512 | 252920 | PNG | #53322F #99644F #030202 #6C4B35 | 6 / 24 (183) |
| rig_enemy_mimic_forest_skin_ko | `props/rig/enemy_mimic_forest/rig_enemy_mimic_forest_skin_ko.png` | 512×512 | 214404 | PNG | #52322C #030202 #99654F #6D4A34 | 5 / 18 (197) |
| rig_enemy_mimic_forest_skin_victory | `props/rig/enemy_mimic_forest/rig_enemy_mimic_forest_skin_victory.png` | 512×512 | 262391 | PNG | #53312C #040202 #9A634F #6E4A33 | 6 / 23 (184) |
| rig_enemy_mimic_mountain_skin | `props/rig/enemy_mimic_mountain/rig_enemy_mimic_mountain_skin.png` | 512×512 | 210415 | PNG | #573448 #522E37 #030203 #6C4B58 | 13 / 37 (175) |
| rig_enemy_mimic_mountain_skin_attack | `props/rig/enemy_mimic_mountain/rig_enemy_mimic_mountain_skin_attack.png` | 512×512 | 191197 | PNG | #040203 #502E37 #573448 #6A4D58 | 12 / 42 (199) |
| rig_enemy_mimic_mountain_skin_cast | `props/rig/enemy_mimic_mountain/rig_enemy_mimic_mountain_skin_cast.png` | 512×512 | 246305 | PNG | #583448 #532E37 #040203 #6C4B58 | 13 / 54 (181) |
| rig_enemy_mimic_mountain_skin_hurt | `props/rig/enemy_mimic_mountain/rig_enemy_mimic_mountain_skin_hurt.png` | 512×512 | 223412 | PNG | #573548 #522F37 #6B4B59 #030203 | 12 / 39 (180) |
| rig_enemy_mimic_mountain_skin_ko | `props/rig/enemy_mimic_mountain/rig_enemy_mimic_mountain_skin_ko.png` | 512×512 | 188786 | PNG | #694C57 #030203 #4F3038 #523846 | 9 / 41 (182) |
| rig_enemy_mimic_mountain_skin_victory | `props/rig/enemy_mimic_mountain/rig_enemy_mimic_mountain_skin_victory.png` | 512×512 | 235063 | PNG | #512E37 #563548 #040304 #6B4C59 | 13 / 43 (215) |
| rig_enemy_mossling_skin | `props/rig/enemy_mossling/rig_enemy_mossling_skin.png` | 512×512 | 221236 | PNG | #605633 #020201 #9F9254 #70634C | 9 / 20 (58) |
| rig_enemy_mossling_skin_attack | `props/rig/enemy_mossling/rig_enemy_mossling_skin_attack.png` | 512×512 | 210209 | PNG | #5E5531 #020201 #A19256 #70614C | 8 / 27 (87) |
| rig_enemy_mossling_skin_cast | `props/rig/enemy_mossling/rig_enemy_mossling_skin_cast.png` | 512×512 | 232036 | PNG | #5F5532 #020201 #966A57 #A49158 | 8 / 16 (46) |
| rig_enemy_mossling_skin_hurt | `props/rig/enemy_mossling/rig_enemy_mossling_skin_hurt.png` | 512×512 | 212961 | PNG | #605731 #020101 #A29553 #9D9933 | 8 / 20 (61) |
| rig_enemy_mossling_skin_ko | `props/rig/enemy_mossling/rig_enemy_mossling_skin_ko.png` | 512×512 | 185652 | PNG | #615632 #9F9433 #6F5D49 #010101 | 12 / 22 (106) |
| rig_enemy_mossling_skin_victory | `props/rig/enemy_mossling/rig_enemy_mossling_skin_victory.png` | 512×512 | 242714 | PNG | #605531 #030302 #A29532 #4A362E | 9 / 38 (108) |
| rig_enemy_old_treant_p2_skin | `props/rig/enemy_old_treant_p2/rig_enemy_old_treant_p2_skin.png` | 1024×1024 | 756919 | PNG | #552F2D #9E6053 #6A4C2E #010000 | 6 / 16 (123) |
| rig_enemy_old_treant_p2_skin_attack | `props/rig/enemy_old_treant_p2/rig_enemy_old_treant_p2_skin_attack.png` | 1024×1024 | 723335 | PNG | #522F2F #020101 #9D6155 #684C2F | 6 / 24 (149) |
| rig_enemy_old_treant_p2_skin_cast | `props/rig/enemy_old_treant_p2/rig_enemy_old_treant_p2_skin_cast.png` | 1024×1024 | 684740 | PNG | #532F30 #9B6056 #010001 #684D2F | 6 / 17 (113) |
| rig_enemy_old_treant_p2_skin_hurt | `props/rig/enemy_old_treant_p2/rig_enemy_old_treant_p2_skin_hurt.png` | 1024×1024 | 692118 | PNG | #562F2E #9D5F53 #6C4C2E #010000 | 6 / 17 (108) |
| rig_enemy_old_treant_p2_skin_ko | `props/rig/enemy_old_treant_p2/rig_enemy_old_treant_p2_skin_ko.png` | 1024×1024 | 463163 | PNG | #4B362E #010101 #624B34 #926C54 | 4 / 22 (115) |
| rig_enemy_old_treant_p2_skin_victory | `props/rig/enemy_old_treant_p2/rig_enemy_old_treant_p2_skin_victory.png` | 1024×1024 | 693957 | PNG | #562E30 #9C5A54 #010000 #98255E | 9 / 24 (144) |
| rig_enemy_old_treant_skin | `props/rig/enemy_old_treant/rig_enemy_old_treant_skin.png` | 1024×1024 | 640242 | PNG | #50342C #694B32 #9B644E #010101 | 7 / 19 (138) |
| rig_enemy_old_treant_skin_attack | `props/rig/enemy_old_treant/rig_enemy_old_treant_skin_attack.png` | 1024×1024 | 581415 | PNG | #4E352F #956956 #644B34 #6C544B | 6 / 33 (130) |
| rig_enemy_old_treant_skin_cast | `props/rig/enemy_old_treant/rig_enemy_old_treant_skin_cast.png` | 1024×1024 | 566021 | PNG | #51322C #9A634F #694A33 #010101 | 9 / 31 (122) |
| rig_enemy_old_treant_skin_hurt | `props/rig/enemy_old_treant/rig_enemy_old_treant_skin_hurt.png` | 1024×1024 | 586836 | PNG | #4D352E #634C33 #956951 #010101 | 8 / 39 (148) |
| rig_enemy_old_treant_skin_ko | `props/rig/enemy_old_treant/rig_enemy_old_treant_skin_ko.png` | 1024×1024 | 463163 | PNG | #4B362E #010101 #624B34 #926C54 | 4 / 22 (115) |
| rig_enemy_old_treant_skin_victory | `props/rig/enemy_old_treant/rig_enemy_old_treant_skin_victory.png` | 1024×1024 | 655711 | PNG | #4F352E #664B34 #976751 #010101 | 7 / 33 (113) |
| rig_enemy_ore_golem_skin | `props/rig/enemy_ore_golem/rig_enemy_ore_golem_skin.png` | 512×512 | 252055 | PNG | #5B2A2D #5F2B4D #040203 #9F4931 | 23 / 77 (216) |
| rig_enemy_ore_golem_skin_attack | `props/rig/enemy_ore_golem/rig_enemy_ore_golem_skin_attack.png` | 512×512 | 205529 | PNG | #582A2E #040203 #5C2C4C #9B5257 | 37 / 90 (203) |
| rig_enemy_ore_golem_skin_cast | `props/rig/enemy_ore_golem/rig_enemy_ore_golem_skin_cast.png` | 512×512 | 263262 | PNG | #5B2B2E #612C4B #030202 #9D4832 | 28 / 87 (213) |
| rig_enemy_ore_golem_skin_hurt | `props/rig/enemy_ore_golem/rig_enemy_ore_golem_skin_hurt.png` | 512×512 | 234114 | PNG | #592B2E #030202 #5F2C4A #9C4833 | 30 / 108 (197) |
| rig_enemy_ore_golem_skin_ko | `props/rig/enemy_ore_golem/rig_enemy_ore_golem_skin_ko.png` | 512×512 | 152564 | PNG | #543235 #030202 #985854 #563448 | 29 / 65 (170) |
| rig_enemy_ore_golem_skin_victory | `props/rig/enemy_ore_golem/rig_enemy_ore_golem_skin_victory.png` | 512×512 | 235390 | PNG | #5A2E31 #5F2F4B #030203 #9F5450 | 28 / 88 (226) |
| rig_enemy_rock_beetle_skin | `props/rig/enemy_rock_beetle/rig_enemy_rock_beetle_skin.png` | 512×512 | 205388 | PNG | #695560 #030203 #926769 #4C3136 | 11 / 40 (136) |
| rig_enemy_rock_beetle_skin_attack | `props/rig/enemy_rock_beetle/rig_enemy_rock_beetle_skin_attack.png` | 512×512 | 161162 | PNG | #685560 #020202 #4B3237 #92686A | 11 / 27 (136) |
| rig_enemy_rock_beetle_skin_cast | `props/rig/enemy_rock_beetle/rig_enemy_rock_beetle_skin_cast.png` | 512×512 | 224556 | PNG | #68525E #040303 #4C3237 #533549 | 15 / 59 (144) |
| rig_enemy_rock_beetle_skin_hurt | `props/rig/enemy_rock_beetle/rig_enemy_rock_beetle_skin_hurt.png` | 512×512 | 225667 | PNG | #68535E #040304 #4C3238 #91686B | 13 / 55 (135) |
| rig_enemy_rock_beetle_skin_ko | `props/rig/enemy_rock_beetle/rig_enemy_rock_beetle_skin_ko.png` | 512×512 | 130961 | PNG | #685560 #020101 #916869 #4B3438 | 12 / 24 (126) |
| rig_enemy_rock_beetle_skin_victory | `props/rig/enemy_rock_beetle/rig_enemy_rock_beetle_skin_victory.png` | 512×512 | 222253 | PNG | #67535E #040304 #4D3846 #4C3438 | 16 / 49 (145) |
| rig_enemy_rune_wisp_skin | `props/rig/enemy_rune_wisp/rig_enemy_rune_wisp_skin.png` | 638×732 | 381744 | PNG | #FAD798 #F4C689 #FDF0C6 #FDE8B8 | — |
| rig_enemy_rune_wisp_skin_attack | `props/rig/enemy_rune_wisp/rig_enemy_rune_wisp_skin_attack.png` | 980×672 | 509570 | PNG | #FAD698 #F8DAA4 #F4C78A #D8A36C | — |
| rig_enemy_rune_wisp_skin_cast | `props/rig/enemy_rune_wisp/rig_enemy_rune_wisp_skin_cast.png` | 802×886 | 429945 | PNG | #FBD698 #FDE2A5 #F4C78A #D8A06A | — |
| rig_enemy_rune_wisp_skin_hurt | `props/rig/enemy_rune_wisp/rig_enemy_rune_wisp_skin_hurt.png` | 988×585 | 405619 | PNG | #F8D59A #E2AC72 #EDB486 #F8F0CD | — |
| rig_enemy_rune_wisp_skin_ko | `props/rig/enemy_rune_wisp/rig_enemy_rune_wisp_skin_ko.png` | 985×447 | 354424 | PNG | #FAD698 #FDE3A9 #F6D29A #F3C68A | — |
| rig_enemy_rune_wisp_skin_victory | `props/rig/enemy_rune_wisp/rig_enemy_rune_wisp_skin_victory.png` | 810×812 | 553061 | PNG | #FBD799 #DFAA71 #F3C68A #FCE8B7 | — |
| rig_enemy_shadow_priest_skin | `props/rig/enemy_shadow_priest/rig_enemy_shadow_priest_skin.png` | 529×827 | 462304 | PNG | #984B9F #5D2961 #0C0307 #51252A | 13 / 101 (185) |
| rig_enemy_shadow_priest_skin_attack | `props/rig/enemy_shadow_priest/rig_enemy_shadow_priest_skin_attack.png` | 738×708 | 475263 | PNG | #9B4DA1 #5D2861 #080204 #793A87 | 14 / 95 (171) |
| rig_enemy_shadow_priest_skin_cast | `props/rig/enemy_shadow_priest/rig_enemy_shadow_priest_skin_cast.png` | 700×846 | 568588 | PNG | #994BA0 #5D2960 #0A0206 #A06753 | 11 / 113 (170) |
| rig_enemy_shadow_priest_skin_hurt | `props/rig/enemy_shadow_priest/rig_enemy_shadow_priest_skin_hurt.png` | 698×662 | 409606 | PNG | #994BA0 #5E2963 #080204 #A06753 | 18 / 130 (209) |
| rig_enemy_shadow_priest_skin_ko | `props/rig/enemy_shadow_priest/rig_enemy_shadow_priest_skin_ko.png` | 839×496 | 376865 | PNG | #9C4FA0 #56292D #090305 #996150 | 13 / 46 (131) |
| rig_enemy_shadow_priest_skin_victory | `props/rig/enemy_shadow_priest/rig_enemy_shadow_priest_skin_victory.png` | 590×767 | 464835 | PNG | #9B4CA2 #5E2960 #0B0306 #A06752 | 16 / 108 (224) |
| rig_enemy_snow_goat_skin | `props/rig/enemy_snow_goat/rig_enemy_snow_goat_skin.png` | 512×512 | 198159 | PNG | #5D5569 #9B95A9 #706F8B #DDDDE3 | 2 / 5 (24) |
| rig_enemy_snow_goat_skin_attack | `props/rig/enemy_snow_goat/rig_enemy_snow_goat_skin_attack.png` | 512×512 | 155764 | PNG | #5C5569 #9C95AB #706E8B #DDDCE2 | 4 / 17 (28) |
| rig_enemy_snow_goat_skin_cast | `props/rig/enemy_snow_goat/rig_enemy_snow_goat_skin_cast.png` | 512×512 | 225328 | PNG | #5C566B #9995AC #6F6F8C #D9DCE4 | 4 / 12 (27) |
| rig_enemy_snow_goat_skin_hurt | `props/rig/enemy_snow_goat/rig_enemy_snow_goat_skin_hurt.png` | 512×512 | 191610 | PNG | #5D566A #9C96AA #706F8B #DCDBE1 | 2 / 9 (23) |
| rig_enemy_snow_goat_skin_ko | `props/rig/enemy_snow_goat/rig_enemy_snow_goat_skin_ko.png` | 512×512 | 155609 | PNG | #5E5668 #9B95A6 #6F6F89 #E0E0E4 | 4 / 11 (48) |
| rig_enemy_snow_goat_skin_victory | `props/rig/enemy_snow_goat/rig_enemy_snow_goat_skin_victory.png` | 512×512 | 221687 | PNG | #5D5567 #9C96A6 #6F708A #DEDDE1 | 2 / 10 (33) |
| rig_enemy_stone_sentinel_skin | `props/rig/enemy_stone_sentinel/rig_enemy_stone_sentinel_skin.png` | 720×734 | 448326 | PNG | #EECB9F #F9D7A8 #DDB48A #A99256 | 1 / 1 (1) |
| rig_enemy_stone_sentinel_skin_attack | `props/rig/enemy_stone_sentinel/rig_enemy_stone_sentinel_skin_attack.png` | 992×650 | 428545 | PNG | #F5D2A5 #CB9E74 #DDB48C #AD905A | — |
| rig_enemy_stone_sentinel_skin_cast | `props/rig/enemy_stone_sentinel/rig_enemy_stone_sentinel_skin_cast.png` | 750×763 | 427618 | PNG | #F9D7A9 #AB9257 #DEB489 #EAC598 | — |
| rig_enemy_stone_sentinel_skin_hurt | `props/rig/enemy_stone_sentinel/rig_enemy_stone_sentinel_skin_hurt.png` | 723×775 | 475041 | PNG | #F3D0A3 #DCB38A #AA9157 #CA9F73 | 2 / 2 (1) |
| rig_enemy_stone_sentinel_skin_ko | `props/rig/enemy_stone_sentinel/rig_enemy_stone_sentinel_skin_ko.png` | 900×642 | 401456 | PNG | #F8D6A8 #DDB48C #AC9158 #EAC699 | — |
| rig_enemy_stone_sentinel_skin_victory | `props/rig/enemy_stone_sentinel/rig_enemy_stone_sentinel_skin_victory.png` | 788×868 | 460082 | PNG | #F4D1A4 #DDB48B #AB9258 #CA9D73 | — |
| rig_enemy_thorn_sprout_skin | `props/rig/enemy_thorn_sprout/rig_enemy_thorn_sprout_skin.png` | 512×512 | 205471 | PNG | #5B5D2E #979730 #010101 #70654D | 14 / 68 (125) |
| rig_enemy_thorn_sprout_skin_attack | `props/rig/enemy_thorn_sprout/rig_enemy_thorn_sprout_skin_attack.png` | 512×512 | 187843 | PNG | #5A5B2E #999A31 #020101 #503031 | 20 / 63 (145) |
| rig_enemy_thorn_sprout_skin_cast | `props/rig/enemy_thorn_sprout/rig_enemy_thorn_sprout_skin_cast.png` | 512×512 | 227530 | PNG | #5D5D30 #989B33 #6E574D #975F5D | 11 / 65 (111) |
| rig_enemy_thorn_sprout_skin_hurt | `props/rig/enemy_thorn_sprout/rig_enemy_thorn_sprout_skin_hurt.png` | 512×512 | 192811 | PNG | #5C5E2E #969632 #010101 #6F624D | 14 / 52 (121) |
| rig_enemy_thorn_sprout_skin_ko | `props/rig/enemy_thorn_sprout/rig_enemy_thorn_sprout_skin_ko.png` | 512×512 | 151978 | PNG | #605F31 #999735 #020101 #6F654C | 20 / 65 (108) |
| rig_enemy_thorn_sprout_skin_victory | `props/rig/enemy_thorn_sprout/rig_enemy_thorn_sprout_skin_victory.png` | 512×512 | 195234 | PNG | #5C5C2F #9B9932 #958E48 #4F3130 | 19 / 95 (101) |
| rig_enemy_thunder_ram_skin | `props/rig/enemy_thunder_ram/rig_enemy_thunder_ram_skin.png` | 512×512 | 291099 | PNG | #4D354E #664C67 #070507 #91698E | 18 / 114 (153) |
| rig_enemy_thunder_ram_skin_attack | `props/rig/enemy_thunder_ram/rig_enemy_thunder_ram_skin_attack.png` | 512×512 | 203670 | PNG | #4C364D #654C67 #040304 #985E33 | 26 / 84 (125) |
| rig_enemy_thunder_ram_skin_cast | `props/rig/enemy_thunder_ram/rig_enemy_thunder_ram_skin_cast.png` | 512×512 | 313354 | PNG | #4C354D #654C67 #080608 #93688E | 21 / 120 (168) |
| rig_enemy_thunder_ram_skin_hurt | `props/rig/enemy_thunder_ram/rig_enemy_thunder_ram_skin_hurt.png` | 512×512 | 279813 | PNG | #4C364E #654C67 #070507 #91688D | 19 / 111 (145) |
| rig_enemy_thunder_ram_skin_ko | `props/rig/enemy_thunder_ram/rig_enemy_thunder_ram_skin_ko.png` | 512×512 | 177426 | PNG | #4A3651 #644B6A #020102 #9F6C4F | 19 / 58 (141) |
| rig_enemy_thunder_ram_skin_victory | `props/rig/enemy_thunder_ram/rig_enemy_thunder_ram_skin_victory.png` | 512×512 | 289675 | PNG | #4C3553 #634A6B #050405 #8F6994 | 20 / 153 (148) |
| rig_enemy_tide_wraith_skin | `props/rig/enemy_tide_wraith/rig_enemy_tide_wraith_skin.png` | 716×828 | 624676 | PNG | #546763 #6C8F95 #95AF9F #95A477 | 1 / 1 (1) |
| rig_enemy_tide_wraith_skin_attack | `props/rig/enemy_tide_wraith/rig_enemy_tide_wraith_skin_attack.png` | 919×775 | 601768 | PNG | #93B1AA #6D9196 #566561 #96A276 | 12 / 1 (2) |
| rig_enemy_tide_wraith_skin_cast | `props/rig/enemy_tide_wraith/rig_enemy_tide_wraith_skin_cast.png` | 754×897 | 669030 | PNG | #6E969C #92B1A8 #A3D0CE #576863 | — |
| rig_enemy_tide_wraith_skin_hurt | `props/rig/enemy_tide_wraith/rig_enemy_tide_wraith_skin_hurt.png` | 742×800 | 608818 | PNG | #6C8F94 #94AFA2 #556662 #94A477 | 10 / 10 (1) |
| rig_enemy_tide_wraith_skin_ko | `props/rig/enemy_tide_wraith/rig_enemy_tide_wraith_skin_ko.png` | 880×553 | 488750 | PNG | #94B2A9 #536460 #6E9196 #94A577 | 10 / 10 (3) |
| rig_enemy_tide_wraith_skin_victory | `props/rig/enemy_tide_wraith/rig_enemy_tide_wraith_skin_victory.png` | 777×918 | 699974 | PNG | #6D9095 #95AEA0 #58665E #94A377 | 10 / 8 (2) |
| rig_enemy_wolf_alpha_skin | `props/rig/enemy_wolf_alpha/rig_enemy_wolf_alpha_skin.png` | 512×512 | 185907 | PNG | #4E355F #634A74 #72558A #91699A | 13 / 40 (77) |
| rig_enemy_wolf_alpha_skin_attack | `props/rig/enemy_wolf_alpha/rig_enemy_wolf_alpha_skin_attack.png` | 512×512 | 166239 | PNG | #4D345D #634A73 #72558A #906B99 | 17 / 47 (99) |
| rig_enemy_wolf_alpha_skin_cast | `props/rig/enemy_wolf_alpha/rig_enemy_wolf_alpha_skin_cast.png` | 512×512 | 191168 | PNG | #503460 #96669E #72538A #634974 | 13 / 38 (72) |
| rig_enemy_wolf_alpha_skin_hurt | `props/rig/enemy_wolf_alpha/rig_enemy_wolf_alpha_skin_hurt.png` | 512×512 | 182112 | PNG | #4D355E #624973 #71558A #906B9A | 16 / 35 (80) |
| rig_enemy_wolf_alpha_skin_ko | `props/rig/enemy_wolf_alpha/rig_enemy_wolf_alpha_skin_ko.png` | 512×512 | 143314 | PNG | #49375A #5E4970 #3A2C48 #705788 | 15 / 37 (98) |
| rig_enemy_wolf_alpha_skin_victory | `props/rig/enemy_wolf_alpha/rig_enemy_wolf_alpha_skin_victory.png` | 512×512 | 198717 | PNG | #4D355E #624A72 #715488 #916A96 | 15 / 47 (87) |
| rig_fish_betta_skin | `props/rig/fish_betta/rig_fish_betta_skin.png` | 840×683 | 530960 | PNG | #DA6360 #E799A7 #DCA2C7 #A03845 | 10 / 18 (60) |
| rig_fish_betta_skin_attack | `props/rig/fish_betta/rig_fish_betta_skin_attack.png` | 991×592 | 526089 | PNG | #E799A7 #DA6362 #DDA2C7 #9F3847 | 10 / 16 (46) |
| rig_fish_betta_skin_cast | `props/rig/fish_betta/rig_fish_betta_skin_cast.png` | 810×828 | 610368 | PNG | #EA9CA5 #DC6764 #DEA4C7 #AF5062 | 9 / 15 (51) |
| rig_fish_betta_skin_hurt | `props/rig/fish_betta/rig_fish_betta_skin_hurt.png` | 902×716 | 577020 | PNG | #DC645C #E998A2 #DBA3CC #A23230 | 9 / 16 (185) |
| rig_fish_betta_skin_ko | `props/rig/fish_betta/rig_fish_betta_skin_ko.png` | 915×668 | 585275 | PNG | #DC625B #DDA3CD #E796A3 #A1322F | 9 / 18 (191) |
| rig_fish_betta_skin_move1 | `props/rig/fish_betta/rig_fish_betta_skin_move1.png` | 890×720 | 558103 | PNG | #DEA2D0 #E05E61 #EB94A7 #8F322C | 10 / 19 (123) |
| rig_fish_betta_skin_move2 | `props/rig/fish_betta/rig_fish_betta_skin_move2.png` | 931×706 | 590383 | PNG | #E5605D #EE99A6 #DDA3D1 #91322C | 10 / 18 (101) |
| rig_fish_betta_skin_move3 | `props/rig/fish_betta/rig_fish_betta_skin_move3.png` | 906×735 | 596107 | PNG | #E35F5F #E1A4D2 #EE96A6 #91332D | 10 / 16 (104) |
| rig_fish_betta_skin_victory | `props/rig/fish_betta/rig_fish_betta_skin_victory.png` | 872×851 | 649407 | PNG | #DE625A #E696A3 #E0A6CD #A43432 | 9 / 14 (165) |
| rig_fish_pufferfish_skin | `props/rig/fish_pufferfish/rig_fish_pufferfish_skin.png` | 904×611 | 518921 | PNG | #F6D8A0 #FBCA5E #ECB051 #FDEEC6 | 13 / 29 (93) |
| rig_fish_pufferfish_skin_attack | `props/rig/fish_pufferfish/rig_fish_pufferfish_skin_attack.png` | 966×610 | 575653 | PNG | #F7D89F #FCCA5E #EAAF53 #FDEFC7 | 13 / 20 (64) |
| rig_fish_pufferfish_skin_cast | `props/rig/fish_pufferfish/rig_fish_pufferfish_skin_cast.png` | 903×874 | 640107 | PNG | #F8DBA1 #FACA63 #EAAE52 #FDEFC9 | 12 / 19 (64) |
| rig_fish_pufferfish_skin_hurt | `props/rig/fish_pufferfish/rig_fish_pufferfish_skin_hurt.png` | 951×660 | 569160 | PNG | #F6D69F #FBC95D #EDB151 #945526 | 13 / 20 (61) |
| rig_fish_pufferfish_skin_ko | `props/rig/fish_pufferfish/rig_fish_pufferfish_skin_ko.png` | 928×579 | 489181 | PNG | #FADEA8 #F0B14D #FDF0CB #F9C763 | 13 / 22 (71) |
| rig_fish_pufferfish_skin_victory | `props/rig/fish_pufferfish/rig_fish_pufferfish_skin_victory.png` | 918×805 | 574445 | PNG | #F6D69E #FBC95F #EDB04F #FDEFC9 | 14 / 19 (65) |
| rig_octopus_eyes_angry | `props/rig/octopus/rig_octopus_eyes_angry.png` | 268×125 | 25778 | PNG | #863C22 #030101 #65321F #874227 | 11 / 13 (8) |
| rig_octopus_eyes_closed | `props/rig/octopus/rig_octopus_eyes_closed.png` | 268×55 | 7328 | PNG | #853D22 #783A23 #E3D9D5 #906656 | 12 / 12 (1) |
| rig_octopus_eyes_dizzy | `props/rig/octopus/rig_octopus_eyes_dizzy.png` | 242×88 | 20683 | PNG | #884328 #763A23 #843C22 #E2D8D2 | — |
| rig_octopus_eyes_half | `props/rig/octopus/rig_octopus_eyes_half.png` | 268×104 | 22643 | PNG | #863D22 #F09271 #361B13 #64301E | — |
| rig_octopus_eyes_happy | `props/rig/octopus/rig_octopus_eyes_happy.png` | 244×59 | 8539 | PNG | #863C22 #894126 #743A24 #E6DBD7 | — |
| rig_octopus_eyes_hurt | `props/rig/octopus/rig_octopus_eyes_hurt.png` | 243×95 | 14511 | PNG | #884226 #853D22 #743A23 #E4DBD7 | — |
| rig_octopus_eyes_open | `props/rig/octopus/rig_octopus_eyes_open.png` | 275×121 | 36930 | PNG | #5A271B #592013 #F49774 #F9A585 | — |
| rig_octopus_mouth_cry | `props/rig/octopus/rig_octopus_mouth_cry.png` | 94×57 | 10896 | PNG | #EB916E #682816 #6B2C1A #853921 | 2 / 2 (87) |
| rig_octopus_mouth_grit | `props/rig/octopus/rig_octopus_mouth_grit.png` | 94×58 | 11740 | PNG | #FEF5E8 #DFB29A #9A6654 #692A1A | 2 / 2 (99) |
| rig_octopus_mouth_neutral | `props/rig/octopus/rig_octopus_mouth_neutral.png` | 87×59 | 6781 | PNG | #F4926B #F59775 #561607 #F9A485 | — |
| rig_octopus_mouth_open | `props/rig/octopus/rig_octopus_mouth_open.png` | 60×74 | 9049 | PNG | #D56C57 #682817 #4A1A0C #F18D69 | 2 / 3 (164) |
| rig_octopus_mouth_smile | `props/rig/octopus/rig_octopus_mouth_smile.png` | 94×64 | 11841 | PNG | #853921 #6A2A1A #D67154 #672716 | 2 / 3 (94) |
| rig_octopus_skin | `props/rig/octopus/rig_octopus_skin.png` | 912×793 | 580575 | PNG | #F4926B #F38766 #5B2419 #D66E54 | 15 / 33 (322) |
| rig_pig_boar_skin | `props/rig/pig_boar/rig_pig_boar_skin.png` | 943×819 | 715971 | PNG | #DF8D65 #CD7754 #AA6448 #683326 | 27 / 104 (74) |
| rig_pig_boar_skin_attack | `props/rig/pig_boar/rig_pig_boar_skin_attack.png` | 985×730 | 686702 | PNG | #DD8C64 #CB7754 #AA6448 #683325 | 31 / 73 (82) |
| rig_pig_boar_skin_cast | `props/rig/pig_boar/rig_pig_boar_skin_cast.png` | 829×858 | 643700 | PNG | #DD8D65 #683124 #A96449 #CE7755 | 20 / 67 (104) |
| rig_pig_boar_skin_hurt | `props/rig/pig_boar/rig_pig_boar_skin_hurt.png` | 924×784 | 696046 | PNG | #DF8E66 #CC7754 #673325 #AA6449 | 34 / 69 (82) |
| rig_pig_boar_skin_ko | `props/rig/pig_boar/rig_pig_boar_skin_ko.png` | 855×773 | 669908 | PNG | #DF8D66 #653123 #A96448 #CE7655 | 31 / 96 (74) |
| rig_pig_boar_skin_victory | `props/rig/pig_boar/rig_pig_boar_skin_victory.png` | 764×769 | 572572 | PNG | #DF8E67 #CD7755 #A96449 #683225 | 12 / 65 (107) |
| rig_pig_crystal_skin | `props/rig/pig_crystal/rig_pig_crystal_skin.png` | 815×824 | 604222 | PNG | #DDEBF0 #AFD6F0 #95AFDD #6762A4 | 6 / 8 (113) |
| rig_pig_crystal_skin_attack | `props/rig/pig_crystal/rig_pig_crystal_skin_attack.png` | 894×703 | 602117 | PNG | #DCECF2 #ABD4EF #92AFDE #6461A1 | 7 / 10 (95) |
| rig_pig_crystal_skin_cast | `props/rig/pig_crystal/rig_pig_crystal_skin_cast.png` | 819×919 | 611413 | PNG | #DDECF1 #ADD2EE #94AFDD #6564A4 | 7 / 11 (111) |
| rig_pig_crystal_skin_hurt | `props/rig/pig_crystal/rig_pig_crystal_skin_hurt.png` | 791×787 | 587111 | PNG | #DEECF1 #AFD6F0 #95AFDD #6863A3 | 7 / 10 (95) |
| rig_pig_crystal_skin_ko | `props/rig/pig_crystal/rig_pig_crystal_skin_ko.png` | 778×717 | 560470 | PNG | #DEECF0 #AED5F0 #96AFDD #6864A3 | 7 / 11 (100) |
| rig_pig_crystal_skin_victory | `props/rig/pig_crystal/rig_pig_crystal_skin_victory.png` | 788×866 | 578438 | PNG | #DEEDF0 #ADD4EF #95AEDC #6864A2 | 7 / 12 (83) |
| rig_pig_dragon_skin | `props/rig/pig_dragon/rig_pig_dragon_skin.png` | 876×814 | 673790 | PNG | #FBB04D #F19B34 #FDCB65 #6B2E0D | 17 / 48 (104) |
| rig_pig_dragon_skin_attack | `props/rig/pig_dragon/rig_pig_dragon_skin_attack.png` | 940×770 | 692883 | PNG | #FBB04C #EF9833 #FDCA62 #6B2D0D | 16 / 46 (112) |
| rig_pig_dragon_skin_cast | `props/rig/pig_dragon/rig_pig_dragon_skin_cast.png` | 831×948 | 686332 | PNG | #FAB04E #EF9733 #FDCA63 #6C2D0D | 13 / 43 (124) |
| rig_pig_dragon_skin_hurt | `props/rig/pig_dragon/rig_pig_dragon_skin_hurt.png` | 930×876 | 717186 | PNG | #FAB04E #F09833 #FCCA64 #6E2D0D | 15 / 46 (115) |
| rig_pig_dragon_skin_ko | `props/rig/pig_dragon/rig_pig_dragon_skin_ko.png` | 916×821 | 698764 | PNG | #FBB04E #F09833 #FCC963 #6C2C0D | 12 / 28 (105) |
| rig_pig_dragon_skin_victory | `props/rig/pig_dragon/rig_pig_dragon_skin_victory.png` | 912×843 | 697798 | PNG | #FBB04D #EF9834 #FDCA65 #6E2D0D | 13 / 48 (111) |
| rig_pig_galaxy_skin | `props/rig/pig_galaxy/rig_pig_galaxy_skin.png` | 953×729 | 757709 | PNG | #F2A2A2 #FBD5C9 #FCD1AE #A395E1 | 8 / 39 (42) |
| rig_pig_galaxy_skin_attack | `props/rig/pig_galaxy/rig_pig_galaxy_skin_attack.png` | 991×746 | 807995 | PNG | #F1A1A2 #FBD5C8 #FCD2AC #A495E0 | 6 / 26 (33) |
| rig_pig_galaxy_skin_cast | `props/rig/pig_galaxy/rig_pig_galaxy_skin_cast.png` | 898×793 | 713286 | PNG | #F1A1A2 #FBD5C9 #FBD0B0 #A495E1 | 8 / 47 (62) |
| rig_pig_galaxy_skin_hurt | `props/rig/pig_galaxy/rig_pig_galaxy_skin_hurt.png` | 977×709 | 745123 | PNG | #F2A2A2 #FBD3C7 #FBCFB1 #A397DF | 10 / 39 (53) |
| rig_pig_galaxy_skin_ko | `props/rig/pig_galaxy/rig_pig_galaxy_skin_ko.png` | 908×688 | 731074 | PNG | #F2A3A3 #FBD3C7 #FBD0B0 #DA9ED4 | 36 / 83 (44) |
| rig_pig_galaxy_skin_victory | `props/rig/pig_galaxy/rig_pig_galaxy_skin_victory.png` | 925×759 | 768656 | PNG | #F2A2A2 #FCD3C7 #FBCFB0 #A496E0 | 12 / 40 (62) |
| rig_pig_hedgehog_skin | `props/rig/pig_hedgehog/rig_pig_hedgehog_skin.png` | 919×748 | 668223 | PNG | #FDD9C8 #FDCDB6 #A7532F #FAA794 | 11 / 43 (130) |
| rig_pig_hedgehog_skin_attack | `props/rig/pig_hedgehog/rig_pig_hedgehog_skin_attack.png` | 953×714 | 715898 | PNG | #FDD9C7 #A7532F #FCCDB6 #F9A994 | 9 / 39 (87) |
| rig_pig_hedgehog_skin_cast | `props/rig/pig_hedgehog/rig_pig_hedgehog_skin_cast.png` | 872×865 | 683051 | PNG | #FDDBCA #F9A995 #FCCCB5 #A75330 | 10 / 42 (92) |
| rig_pig_hedgehog_skin_hurt | `props/rig/pig_hedgehog/rig_pig_hedgehog_skin_hurt.png` | 992×782 | 702599 | PNG | #FCDAC9 #A7532F #FCCCB5 #FAA793 | 11 / 45 (101) |
| rig_pig_hedgehog_skin_ko | `props/rig/pig_hedgehog/rig_pig_hedgehog_skin_ko.png` | 868×732 | 684310 | PNG | #FDD9C7 #FCCDB7 #A45230 #F9A693 | 12 / 58 (87) |
| rig_pig_hedgehog_skin_victory | `props/rig/pig_hedgehog/rig_pig_hedgehog_skin_victory.png` | 933×829 | 691870 | PNG | #FDD9C7 #FCCCB6 #F9A693 #A65230 | 10 / 42 (121) |
| rig_pig_knight_skin | `props/rig/pig_knight/rig_pig_knight_skin.png` | 766×826 | 660310 | PNG | #FAA89A #E2E1DF #989EAA #575763 | 13 / 51 (182) |
| rig_pig_knight_skin_attack | `props/rig/pig_knight/rig_pig_knight_skin_attack.png` | 881×762 | 668800 | PNG | #FAA99A #E2E0DE #979CA8 #585662 | 12 / 70 (161) |
| rig_pig_knight_skin_cast | `props/rig/pig_knight/rig_pig_knight_skin_cast.png` | 753×943 | 669925 | PNG | #FAA899 #E1E1E1 #969CA9 #585763 | 18 / 69 (178) |
| rig_pig_knight_skin_hurt | `props/rig/pig_knight/rig_pig_knight_skin_hurt.png` | 822×802 | 599019 | PNG | #F6A895 #A0A2A8 #E1DDD8 #625E68 | 39 / 76 (35) |
| rig_pig_knight_skin_ko | `props/rig/pig_knight/rig_pig_knight_skin_ko.png` | 782×772 | 561560 | PNG | #F7AB99 #A0A3AA #E2DCD6 #625D68 | 41 / 76 (31) |
| rig_pig_knight_skin_victory | `props/rig/pig_knight/rig_pig_knight_skin_victory.png` | 765×876 | 613913 | PNG | #F7AA98 #A0A3A9 #E3DDD6 #625E68 | 45 / 58 (40) |
| rig_pig_ninja_skin | `props/rig/pig_ninja/rig_pig_ninja_skin.png` | 934×808 | 822388 | PNG | #5D505B #582824 #090606 #453A47 | 49 / 551 (118) |
| rig_pig_ninja_skin_attack | `props/rig/pig_ninja/rig_pig_ninja_skin_attack.png` | 986×761 | 821478 | PNG | #5E505A #582723 #080506 #463A47 | 40 / 290 (97) |
| rig_pig_ninja_skin_cast | `props/rig/pig_ninja/rig_pig_ninja_skin_cast.png` | 848×945 | 769241 | PNG | #5D4F5A #572925 #050404 #453A47 | 22 / 166 (108) |
| rig_pig_ninja_skin_hurt | `props/rig/pig_ninja/rig_pig_ninja_skin_hurt.png` | 848×886 | 753523 | PNG | #5D4F59 #572824 #060404 #936B64 | 54 / 189 (111) |
| rig_pig_ninja_skin_ko | `props/rig/pig_ninja/rig_pig_ninja_skin_ko.png` | 841×787 | 803822 | PNG | #5F515C #582823 #F1A792 #0B0707 | 32 / 169 (110) |
| rig_pig_ninja_skin_victory | `props/rig/pig_ninja/rig_pig_ninja_skin_victory.png` | 922×915 | 816979 | PNG | #5D4F5A #562823 #050304 #F1A993 | 48 / 170 (114) |
| rig_pig_phoenix_skin | `props/rig/pig_phoenix/rig_pig_phoenix_skin.png` | 968×685 | 728015 | PNG | #FAA45C #FDCD69 #E75B2D #DA3228 | 16 / 34 (32) |
| rig_pig_phoenix_skin_attack | `props/rig/pig_phoenix/rig_pig_phoenix_skin_attack.png` | 992×769 | 817355 | PNG | #FAA35B #E55F2F #FDCD6A #F79435 | 21 / 60 (29) |
| rig_pig_phoenix_skin_cast | `props/rig/pig_phoenix/rig_pig_phoenix_skin_cast.png` | 804×840 | 741757 | PNG | #FAA15F #FDCD6D #E65830 #FCE390 | 10 / 36 (45) |
| rig_pig_phoenix_skin_hurt | `props/rig/pig_phoenix/rig_pig_phoenix_skin_hurt.png` | 826×620 | 557339 | PNG | #F9A25D #FCCE6D #E55D2F #FCDD8C | 12 / 38 (38) |
| rig_pig_phoenix_skin_ko | `props/rig/pig_phoenix/rig_pig_phoenix_skin_ko.png` | 774×530 | 471645 | PNG | #F9A05E #FCCC6B #E55C2F #F9AA90 | 17 / 58 (37) |
| rig_pig_phoenix_skin_victory | `props/rig/pig_phoenix/rig_pig_phoenix_skin_victory.png` | 938×756 | 758354 | PNG | #FAA35C #FCCE6B #E85B2E #FCDF8D | 14 / 34 (57) |
| rig_pig_pirate_skin | `props/rig/pig_pirate/rig_pig_pirate_skin.png` | 730×817 | 705942 | PNG | #F8AB9A #593021 #6D4738 #925130 | 13 / 70 (150) |
| rig_pig_pirate_skin_attack | `props/rig/pig_pirate/rig_pig_pirate_skin_attack.png` | 833×750 | 741814 | PNG | #F8AC9B #592F21 #6D4838 #FAC8B0 | 13 / 62 (127) |
| rig_pig_pirate_skin_cast | `props/rig/pig_pirate/rig_pig_pirate_skin_cast.png` | 610×893 | 629557 | PNG | #F6AB9A #592F21 #FAC8B2 #6C4738 | 10 / 39 (113) |
| rig_pig_pirate_skin_hurt | `props/rig/pig_pirate/rig_pig_pirate_skin_hurt.png` | 711×791 | 672221 | PNG | #F8AC9B #593021 #6D4637 #935130 | 12 / 47 (168) |
| rig_pig_pirate_skin_ko | `props/rig/pig_pirate/rig_pig_pirate_skin_ko.png` | 721×805 | 715742 | PNG | #F8AC9B #592F21 #6C4535 #945030 | 12 / 71 (140) |
| rig_pig_pirate_skin_victory | `props/rig/pig_pirate/rig_pig_pirate_skin_victory.png` | 581×866 | 621669 | PNG | #F7AA99 #F9CAB1 #5A2F22 #6C4738 | 10 / 41 (108) |
| rig_pig_poseidon_skin | `props/rig/pig_poseidon/rig_pig_poseidon_skin.png` | 970×760 | 772520 | PNG | #F6A89A #FAC7B2 #A7CFAC #F2E1DB | 13 / 42 (57) |
| rig_pig_poseidon_skin_attack | `props/rig/pig_poseidon/rig_pig_poseidon_skin_attack.png` | 984×727 | 703044 | PNG | #F6AA9C #FAC6B1 #F2E1DA #9C6456 | 11 / 38 (57) |
| rig_pig_poseidon_skin_cast | `props/rig/pig_poseidon/rig_pig_poseidon_skin_cast.png` | 739×946 | 705755 | PNG | #F5A99A #F2E1DB #FBC6B3 #A6CEAD | 18 / 45 (58) |
| rig_pig_poseidon_skin_hurt | `props/rig/pig_poseidon/rig_pig_poseidon_skin_hurt.png` | 854×847 | 700172 | PNG | #F6A99B #ECE2DE #FBC6B4 #A5CEAC | 24 / 55 (59) |
| rig_pig_poseidon_skin_ko | `props/rig/pig_poseidon/rig_pig_poseidon_skin_ko.png` | 729×764 | 632263 | PNG | #F5AA9C #FBC6B3 #A8D0AE #F2E0D8 | 21 / 67 (57) |
| rig_pig_poseidon_skin_victory | `props/rig/pig_poseidon/rig_pig_poseidon_skin_victory.png` | 742×945 | 726318 | PNG | #F5A799 #FBC7B4 #F3E2DB #A6CFAD | 19 / 55 (52) |
| rig_pig_robot_skin | `props/rig/pig_robot/rig_pig_robot_skin.png` | 951×789 | 915696 | PNG | #AC9497 #D0AEA7 #615459 #E9C9B7 | 12 / 58 (118) |
| rig_pig_robot_skin_attack | `props/rig/pig_robot/rig_pig_robot_skin_attack.png` | 991×713 | 855825 | PNG | #AA9395 #D0AEA4 #63565A #EBCAB6 | 12 / 32 (119) |
| rig_pig_robot_skin_cast | `props/rig/pig_robot/rig_pig_robot_skin_cast.png` | 847×945 | 866559 | PNG | #A89192 #D1ADA3 #65575B #EFCCB4 | 12 / 38 (126) |
| rig_pig_robot_skin_hurt | `props/rig/pig_robot/rig_pig_robot_skin_hurt.png` | 978×904 | 874200 | PNG | #AA9496 #D4AEA3 #645659 #EDCAB4 | 14 / 52 (109) |
| rig_pig_robot_skin_ko | `props/rig/pig_robot/rig_pig_robot_skin_ko.png` | 815×753 | 770188 | PNG | #AA9396 #D3ADA4 #615356 #EECBB5 | 12 / 54 (118) |
| rig_pig_robot_skin_victory | `props/rig/pig_robot/rig_pig_robot_skin_victory.png` | 828×781 | 794344 | PNG | #AA9295 #D3ADA3 #EDCAB5 #64565A | 12 / 31 (102) |
| rig_pig_samurai_skin | `props/rig/pig_samurai/rig_pig_samurai_skin.png` | 677×717 | 619521 | PNG | #5B2215 #A02F1D #F9AC99 #D64E2E | 13 / 47 (124) |
| rig_pig_samurai_skin_attack | `props/rig/pig_samurai/rig_pig_samurai_skin_attack.png` | 991×710 | 700783 | PNG | #5C2315 #9E2F1D #F9AC99 #E69468 | 10 / 31 (107) |
| rig_pig_samurai_skin_cast | `props/rig/pig_samurai/rig_pig_samurai_skin_cast.png` | 682×766 | 563828 | PNG | #5E2316 #9F2F1E #F8AC9A #DB6F5D | 12 / 37 (138) |
| rig_pig_samurai_skin_hurt | `props/rig/pig_samurai/rig_pig_samurai_skin_hurt.png` | 724×705 | 627659 | PNG | #5C2215 #9F2F1D #F8AC99 #DE6F5A | 13 / 38 (110) |
| rig_pig_samurai_skin_ko | `props/rig/pig_samurai/rig_pig_samurai_skin_ko.png` | 692×663 | 575557 | PNG | #5B2115 #A02F1E #F8AD9A #E06E59 | 13 / 58 (115) |
| rig_pig_samurai_skin_victory | `props/rig/pig_samurai/rig_pig_samurai_skin_victory.png` | 689×733 | 608597 | PNG | #5B2316 #F9AD9A #9E2F1E #EA916C | 12 / 40 (140) |
| rig_pig_sunflower_skin | `props/rig/pig_sunflower/rig_pig_sunflower_skin.png` | 809×821 | 729545 | PNG | #FAA89C #F7A618 #A24E10 #FCC3B5 | 27 / 69 (68) |
| rig_pig_sunflower_skin_attack | `props/rig/pig_sunflower/rig_pig_sunflower_skin_attack.png` | 901×811 | 754348 | PNG | #FAAA9D #F7A517 #FCC3B6 #A14E12 | 14 / 60 (86) |
| rig_pig_sunflower_skin_cast | `props/rig/pig_sunflower/rig_pig_sunflower_skin_cast.png` | 791×917 | 744097 | PNG | #F9A79B #F7A617 #FCC4B7 #A24E13 | 24 / 60 (88) |
| rig_pig_sunflower_skin_hurt | `props/rig/pig_sunflower/rig_pig_sunflower_skin_hurt.png` | 894×780 | 707454 | PNG | #FAA99C #F7A617 #FCC3B6 #A14E12 | 20 / 55 (90) |
| rig_pig_sunflower_skin_ko | `props/rig/pig_sunflower/rig_pig_sunflower_skin_ko.png` | 804×764 | 673521 | PNG | #F9AA9D #F8A818 #A24E13 #FDC62F | 13 / 70 (73) |
| rig_pig_sunflower_skin_victory | `props/rig/pig_sunflower/rig_pig_sunflower_skin_victory.png` | 816×814 | 697098 | PNG | #FAAB9E #F8A617 #FCC4B5 #A04E14 | 13 / 64 (93) |
| rig_pig_thienlong_skin | `props/rig/pig_thienlong/rig_pig_thienlong_skin.png` | 981×766 | 777129 | PNG | #FCE5D5 #F8D0AC #F6AA96 #ECA35A | 24 / 39 (24) |
| rig_pig_thienlong_skin_attack | `props/rig/pig_thienlong/rig_pig_thienlong_skin_attack.png` | 875×776 | 726632 | PNG | #FCE4D3 #F5D0AC #F3AA94 #EAA05E | 29 / 41 (28) |
| rig_pig_thienlong_skin_cast | `props/rig/pig_thienlong/rig_pig_thienlong_skin_cast.png` | 953×843 | 760573 | PNG | #FCE6D5 #F6D0AB #F4AD96 #E9A15E | 8 / 30 (24) |
| rig_pig_thienlong_skin_hurt | `props/rig/pig_thienlong/rig_pig_thienlong_skin_hurt.png` | 989×776 | 769595 | PNG | #FBE5D5 #F7D1AC #F5AA95 #EBA25C | 15 / 37 (31) |
| rig_pig_thienlong_skin_ko | `props/rig/pig_thienlong/rig_pig_thienlong_skin_ko.png` | 862×723 | 695290 | PNG | #FCE4D3 #F8D0AC #F5A995 #ECA35B | 29 / 72 (21) |
| rig_pig_thienlong_skin_victory | `props/rig/pig_thienlong/rig_pig_thienlong_skin_victory.png` | 836×783 | 697551 | PNG | #FCE4D3 #F6D0AC #F5A994 #EBA15D | 14 / 34 (34) |
| rig_pig_thienlong_skin_windup | `props/rig/pig_thienlong/rig_pig_thienlong_skin_windup.png` | 921×940 | 775648 | PNG | #FBE4D3 #F4CFAE #F3AA92 #E9A15E | 12 / 36 (27) |
| rig_pig_tiger_skin | `props/rig/pig_tiger/rig_pig_tiger_skin.png` | 875×707 | 634140 | PNG | #F9AD56 #FDC45D #F9ECE4 #632E1E | 11 / 24 (122) |
| rig_pig_tiger_skin_attack | `props/rig/pig_tiger/rig_pig_tiger_skin_attack.png` | 902×651 | 647235 | PNG | #F8AC56 #FDC55D #622C1D #F0A794 | 11 / 24 (142) |
| rig_pig_tiger_skin_cast | `props/rig/pig_tiger/rig_pig_tiger_skin_cast.png` | 798×890 | 649987 | PNG | #F8AB59 #FDC55E #F9EEE5 #612A1C | 11 / 21 (133) |
| rig_pig_tiger_skin_hurt | `props/rig/pig_tiger/rig_pig_tiger_skin_hurt.png` | 983×734 | 697796 | PNG | #F8AB57 #FDC45C #612D1D #F1A491 | 11 / 18 (121) |
| rig_pig_tiger_skin_ko | `props/rig/pig_tiger/rig_pig_tiger_skin_ko.png` | 792×738 | 651992 | PNG | #F8AA5C #FCC660 #612B1C #F4A08C | 11 / 30 (120) |
| rig_pig_tiger_skin_victory | `props/rig/pig_tiger/rig_pig_tiger_skin_victory.png` | 891×846 | 681263 | PNG | #F9AA58 #FDC65F #FAF0E8 #66291D | 12 / 20 (106) |
| rig_pig_turtle_skin | `props/rig/pig_turtle/rig_pig_turtle_skin.png` | 920×780 | 762265 | PNG | #F8D0B2 #FCE5CC #F3AD95 #95A949 | 11 / 36 (49) |
| rig_pig_turtle_skin_attack | `props/rig/pig_turtle/rig_pig_turtle_skin_attack.png` | 991×764 | 774364 | PNG | #F8CFB1 #FCE4CB #F3AD95 #95A949 | 12 / 33 (73) |
| rig_pig_turtle_skin_cast | `props/rig/pig_turtle/rig_pig_turtle_skin_cast.png` | 897×916 | 735046 | PNG | #FCE6CD #F9CEB2 #F4AE96 #DE9273 | 11 / 28 (65) |
| rig_pig_turtle_skin_hurt | `props/rig/pig_turtle/rig_pig_turtle_skin_hurt.png` | 961×828 | 761655 | PNG | #F8D0B2 #FBE5CD #F2AD95 #97A74A | 13 / 34 (51) |
| rig_pig_turtle_skin_ko | `props/rig/pig_turtle/rig_pig_turtle_skin_ko.png` | 859×714 | 685034 | PNG | #F9CFB2 #FCE4CB #F2AD95 #616027 | 12 / 41 (68) |
| rig_pig_turtle_skin_victory | `props/rig/pig_turtle/rig_pig_turtle_skin_victory.png` | 878×946 | 753120 | PNG | #FCE5CC #F8CEB1 #F4AD95 #DF9173 | 12 / 27 (75) |
| rig_pig_unicorn_skin | `props/rig/pig_unicorn/rig_pig_unicorn_skin.png` | 856×718 | 577725 | PNG | #F9ADA4 #FACAAF #010000 #F9E3D5 | 26 / 42 (56) |
| rig_pig_unicorn_skin_attack | `props/rig/pig_unicorn/rig_pig_unicorn_skin_attack.png` | 990×673 | 634077 | PNG | #F9ABA2 #FACBB2 #FADDCF #90342F | 18 / 41 (55) |
| rig_pig_unicorn_skin_cast | `props/rig/pig_unicorn/rig_pig_unicorn_skin_cast.png` | 808×945 | 668937 | PNG | #F8ACA2 #FACBB0 #000000 #F9DFD1 | 19 / 63 (72) |
| rig_pig_unicorn_skin_hurt | `props/rig/pig_unicorn/rig_pig_unicorn_skin_hurt.png` | 751×803 | 578046 | PNG | #F9AAA3 #FBC9B3 #FADACD #A35357 | 26 / 62 (86) |
| rig_pig_unicorn_skin_ko | `props/rig/pig_unicorn/rig_pig_unicorn_skin_ko.png` | 882×629 | 573402 | PNG | #F9AAA3 #FACBB1 #622821 #FBDBCB | 11 / 60 (51) |
| rig_pig_unicorn_skin_victory | `props/rig/pig_unicorn/rig_pig_unicorn_skin_victory.png` | 872×788 | 648888 | PNG | #F9ABA3 #FACAB1 #FBD9CB #A35457 | 19 / 60 (55) |
| rig_pig_valkyrie_skin | `props/rig/pig_valkyrie/rig_pig_valkyrie_skin.png` | 740×682 | 562817 | PNG | #F9AA9A #F6CDAA #642E17 #94522D | 14 / 42 (106) |
| rig_pig_valkyrie_skin_attack | `props/rig/pig_valkyrie/rig_pig_valkyrie_skin_attack.png` | 991×670 | 571219 | PNG | #F8AA9A #642D17 #F5CEAC #95522C | 11 / 45 (85) |
| rig_pig_valkyrie_skin_cast | `props/rig/pig_valkyrie/rig_pig_valkyrie_skin_cast.png` | 678×820 | 594906 | PNG | #F8AA9B #F6CDAC #642D18 #94522E | 12 / 46 (94) |
| rig_pig_valkyrie_skin_hurt | `props/rig/pig_valkyrie/rig_pig_valkyrie_skin_hurt.png` | 816×728 | 624343 | PNG | #F8AC9B #F7CDAB #95532C #652E17 | 14 / 33 (97) |
| rig_pig_valkyrie_skin_ko | `props/rig/pig_valkyrie/rig_pig_valkyrie_skin_ko.png` | 694×540 | 453455 | PNG | #F8AA9A #F7CCAC #92512D #692F19 | 10 / 33 (85) |
| rig_pig_valkyrie_skin_victory | `props/rig/pig_valkyrie/rig_pig_valkyrie_skin_victory.png` | 776×786 | 636936 | PNG | #F9AB9A #F8CCAB #95522D #662E18 | 11 / 35 (100) |
| rig_pig_vampire_skin | `props/rig/pig_vampire/rig_pig_vampire_skin.png` | 832×672 | 589860 | PNG | #CAAAC9 #B18FB3 #5B292C #603847 | 16 / 129 (122) |
| rig_pig_vampire_skin_attack | `props/rig/pig_vampire/rig_pig_vampire_skin_attack.png` | 985×568 | 630803 | PNG | #CCACC9 #643948 #552A31 #B08EB2 | 11 / 82 (169) |
| rig_pig_vampire_skin_cast | `props/rig/pig_vampire/rig_pig_vampire_skin_cast.png` | 822×923 | 735051 | PNG | #CCACCA #B08FB4 #5C282B #A1302E | 14 / 66 (163) |
| rig_pig_vampire_skin_hurt | `props/rig/pig_vampire/rig_pig_vampire_skin_hurt.png` | 708×810 | 605266 | PNG | #CBAAC9 #AF8EB4 #57282F #603747 | 15 / 135 (138) |
| rig_pig_vampire_skin_ko | `props/rig/pig_vampire/rig_pig_vampire_skin_ko.png` | 872×645 | 582437 | PNG | #CBABCA #B08FB4 #58282D #5E3849 | 16 / 77 (157) |
| rig_pig_vampire_skin_victory | `props/rig/pig_vampire/rig_pig_vampire_skin_victory.png` | 923×742 | 680895 | PNG | #CCACC9 #B190B4 #A0302E #5F282C | 14 / 50 (152) |


### 4.1 Bảng rig sinh ra từ JSON hiện hành


`at` là vị trí bind tuyệt đối trong canvas rig; offset gắn = `at − parent.at`. Pivot trên ảnh thật dùng tỉ lệ của `box` nhân với kích thước texture. `skin` không có pivot ảnh duy nhất; bảng xương và danh sách vùng bind ghi các điểm điều khiển. `z` theo JSON, thiếu là 0. Variant slot cùng một bone nhưng có thể khác hộp và pivot. Danh sách gồm cả rig được đăng ký nhưng chưa tìm thấy đường vào gameplay.



#### Rig `enemy_ancient_guardian`

6 xương, 0 chain, 7 texture khai báo, 25 clip, `res=2`. `feel={"tempo":0.85,"weight":0.9,"breath":{"ms":2600,"bone":"body","sy":0.016,"y":0},"root":{"rot":0.45,"squash":0.45}}`. Springs `[{"bone":"head","stiff":170,"damp":11,"gain":0.45,"gainY":0.3,"max":7}]`. Grid `[32,28]`, soft `12`, vùng bind `["body","root","head"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| body | xương | — | — | root | -1, 0 (Δ -1.00, 0.00) | 0 |
| head | xương | — | — | body | 12.9, -242.8 (Δ 13.90, -242.80) | 0 |
| eyes | xương | — | — | head | 33, -334.5 (Δ 20.10, -91.70) | 0 |
| mouth | xương | — | — | head | 33, -297.7 (Δ 20.10, -54.90) | 0 |
| tail | xương | — | — | body | -157.2, -197 (Δ -156.20, -197.00) | 0 |
| skin | skin | 752×797 | mesh | weights | [-188.5,-395.5,376,398.5] | 0 |
| skin | skin_attack | 992×717 | mesh | weights | [-248,-355.5,496,358.5] | 0 |
| skin | skin_cast | 702×846 | mesh | weights | [-175.5,-420,351,423] | 0 |
| skin | skin_hurt | 770×765 | mesh | weights | [-192.5,-380,385,382.5] | 0 |
| skin | skin_victory | 771×805 | mesh | weights | [-193,-399.5,385.5,402.5] | 0 |
| skin | skin_ko | 815×643 | mesh | weights | [-203.5,-318.5,407.5,321.5] | 0 |
| skin | skin_windup | 834×829 | mesh | weights | [-208,-411.5,417,414.5] | 0 |


#### Rig `enemy_bramble_boar`

6 xương, 0 chain, 6 texture khai báo, 25 clip, `res=1`. `feel={"tempo":1.1,"weight":0.55,"breath":{"ms":2600,"bone":"body","sy":0.016,"y":0},"root":{"rot":0.45,"squash":0.45}}`. Springs `[{"bone":"head","stiff":170,"damp":11,"gain":0.45,"gainY":0.3,"max":7}]`. Grid `[32,28]`, soft `12`, vùng bind `["body","root"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| body | xương | — | — | root | -1, 0 (Δ -1.00, 0.00) | 0 |
| head | xương | — | — | body | 64, -157 (Δ 65.00, -157.00) | 0 |
| eyes | xương | — | — | head | 90, -131 (Δ 26.00, 26.00) | 0 |
| mouth | xương | — | — | head | 115, -98 (Δ 51.00, 59.00) | 0 |
| tail | xương | — | — | body | -186, -146 (Δ -185.00, -146.00) | 0 |
| skin | skin | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_attack | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_cast | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_hurt | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_victory | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_ko | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |


#### Rig `enemy_cliff_hawk`

6 xương, 0 chain, 9 texture khai báo, 25 clip, `res=1`. `feel={"tempo":1.1,"weight":0.55,"breath":{"ms":2600,"bone":"body","sy":0.016,"y":0},"root":{"rot":0.45,"squash":0.45}}`. Springs `[{"bone":"head","stiff":170,"damp":11,"gain":0.45,"gainY":0.3,"max":7}]`. Grid `[32,28]`, soft `12`, vùng bind `["body","root"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| body | xương | — | — | root | -1, 0 (Δ -1.00, 0.00) | 0 |
| head | xương | — | — | body | 74, -270 (Δ 75.00, -270.00) | 0 |
| eyes | xương | — | — | head | 97, -257 (Δ 23.00, 13.00) | 0 |
| mouth | xương | — | — | head | 110, -240 (Δ 36.00, 30.00) | 0 |
| tail | xương | — | — | body | -195, -151 (Δ -194.00, -151.00) | 0 |
| skin | skin | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_attack | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_cast | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_hurt | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_victory | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_ko | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_move1 | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_move2 | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_move3 | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |


#### Rig `enemy_dew_frog`

6 xương, 0 chain, 6 texture khai báo, 25 clip, `res=1`. `feel={"tempo":1.1,"weight":0.55,"breath":{"ms":2600,"bone":"body","sy":0.016,"y":0},"root":{"rot":0.45,"squash":0.45}}`. Springs `[{"bone":"head","stiff":170,"damp":11,"gain":0.45,"gainY":0.3,"max":7}]`. Grid `[32,28]`, soft `12`, vùng bind `["body","root"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| body | xương | — | — | root | -1, 0 (Δ -1.00, 0.00) | 0 |
| head | xương | — | — | body | 65, -204 (Δ 66.00, -204.00) | 0 |
| eyes | xương | — | — | head | 46, -187 (Δ -19.00, 17.00) | 0 |
| mouth | xương | — | — | head | 84, -157 (Δ 19.00, 47.00) | 0 |
| tail | xương | — | — | body | -172, -70 (Δ -171.00, -70.00) | 0 |
| skin | skin | 512×512 | mesh | weights | [-255,-492,512,512] | 0 |
| skin | skin_attack | 512×512 | mesh | weights | [-255,-492,512,512] | 0 |
| skin | skin_cast | 512×512 | mesh | weights | [-255,-492,512,512] | 0 |
| skin | skin_hurt | 512×512 | mesh | weights | [-255,-492,512,512] | 0 |
| skin | skin_victory | 512×512 | mesh | weights | [-255,-492,512,512] | 0 |
| skin | skin_ko | 512×512 | mesh | weights | [-255,-492,512,512] | 0 |


#### Rig `enemy_ember_fox`

6 xương, 0 chain, 6 texture khai báo, 25 clip, `res=1`. `feel={"tempo":1.1,"weight":0.55,"breath":{"ms":2600,"bone":"body","sy":0.016,"y":0},"root":{"rot":0.45,"squash":0.45}}`. Springs `[{"bone":"head","stiff":170,"damp":11,"gain":0.45,"gainY":0.3,"max":7}]`. Grid `[32,28]`, soft `12`, vùng bind `["body","root"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| body | xương | — | — | root | -0.5, 0 (Δ -0.50, 0.00) | 0 |
| head | xương | — | — | body | 118, -157 (Δ 118.50, -157.00) | 0 |
| eyes | xương | — | — | head | 144, -123 (Δ 26.00, 34.00) | 0 |
| mouth | xương | — | — | head | 167, -98 (Δ 49.00, 59.00) | 0 |
| tail | xương | — | — | body | -61, -191 (Δ -60.50, -191.00) | 0 |
| skin | skin | 512×512 | mesh | weights | [-240,-492,512,512] | 0 |
| skin | skin_attack | 512×512 | mesh | weights | [-240,-492,512,512] | 0 |
| skin | skin_cast | 512×512 | mesh | weights | [-240,-492,512,512] | 0 |
| skin | skin_hurt | 512×512 | mesh | weights | [-240,-492,512,512] | 0 |
| skin | skin_victory | 512×512 | mesh | weights | [-240,-492,512,512] | 0 |
| skin | skin_ko | 512×512 | mesh | weights | [-240,-492,512,512] | 0 |


#### Rig `enemy_ember_idol`

6 xương, 0 chain, 6 texture khai báo, 25 clip, `res=2`. `feel={"tempo":0.85,"weight":0.9,"breath":{"ms":2600,"bone":"body","sy":0.016,"y":0},"root":{"rot":0.45,"squash":0.45}}`. Springs `[{"bone":"head","stiff":170,"damp":11,"gain":0.45,"gainY":0.3,"max":7}]`. Grid `[32,28]`, soft `12`, vùng bind `["body","root","head"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| body | xương | — | — | root | -0.5, 0 (Δ -0.50, 0.00) | 0 |
| head | xương | — | — | body | 5.9, -21.7 (Δ 6.40, -21.70) | 0 |
| eyes | xương | — | — | head | 31.5, -138.5 (Δ 25.60, -116.80) | 0 |
| mouth | xương | — | — | head | 31.5, -91.6 (Δ 25.60, -69.90) | 0 |
| tail | xương | — | — | body | -99.2, -187.5 (Δ -98.70, -187.50) | 0 |
| skin | skin | 480×756 | mesh | weights | [-120,-375.5,240,378] | 0 |
| skin | skin_attack | 985×758 | mesh | weights | [-246,-376,492.5,379] | 0 |
| skin | skin_cast | 709×783 | mesh | weights | [-178,-389,354.5,391.5] | 0 |
| skin | skin_hurt | 568×657 | mesh | weights | [-142.5,-326,284,328.5] | 0 |
| skin | skin_victory | 701×801 | mesh | weights | [-176,-398,350.5,400.5] | 0 |
| skin | skin_ko | 569×524 | mesh | weights | [-143,-259.5,284.5,262] | 0 |


#### Rig `enemy_forest_wolf`

6 xương, 0 chain, 6 texture khai báo, 25 clip, `res=1`. `feel={"tempo":1.1,"weight":0.55,"breath":{"ms":2600,"bone":"body","sy":0.016,"y":0},"root":{"rot":0.45,"squash":0.45}}`. Springs `[{"bone":"head","stiff":170,"damp":11,"gain":0.45,"gainY":0.3,"max":7}]`. Grid `[32,28]`, soft `12`, vùng bind `["body","root","head"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| body | xương | — | — | root | -0.5, 0 (Δ -0.50, 0.00) | 0 |
| head | xương | — | — | body | 106.2, -141.4 (Δ 106.70, -141.40) | 0 |
| eyes | xương | — | — | head | 124.5, -225 (Δ 18.30, -83.60) | 0 |
| mouth | xương | — | — | head | 124.5, -191.4 (Δ 18.30, -50.00) | 0 |
| tail | xương | — | — | body | -142.9, -160 (Δ -142.40, -160.00) | 0 |
| skin | skin | 512×512 | mesh | weights | [-245,-492,512,512] | 0 |
| skin | skin_attack | 512×512 | mesh | weights | [-245,-492,512,512] | 0 |
| skin | skin_cast | 512×512 | mesh | weights | [-245,-492,512,512] | 0 |
| skin | skin_hurt | 512×512 | mesh | weights | [-250,-492,512,512] | 0 |
| skin | skin_victory | 512×512 | mesh | weights | [-245,-492,512,512] | 0 |
| skin | skin_ko | 512×512 | mesh | weights | [-245,-492,512,512] | 0 |


#### Rig `enemy_gale_sparrow`

6 xương, 0 chain, 6 texture khai báo, 25 clip, `res=1`. `feel={"tempo":1.1,"weight":0.55,"breath":{"ms":2600,"bone":"body","sy":0.016,"y":0},"root":{"rot":0.45,"squash":0.45}}`. Springs `[{"bone":"head","stiff":170,"damp":11,"gain":0.45,"gainY":0.3,"max":7}]`. Grid `[32,28]`, soft `12`, vùng bind `["body","root"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| body | xương | — | — | root | -0.5, 0 (Δ -0.50, 0.00) | 0 |
| head | xương | — | — | body | 51, -287 (Δ 51.50, -287.00) | 0 |
| eyes | xương | — | — | head | 87, -254 (Δ 36.00, 33.00) | 0 |
| mouth | xương | — | — | head | 102, -230 (Δ 51.00, 57.00) | 0 |
| tail | xương | — | — | body | -205, -159 (Δ -204.50, -159.00) | 0 |
| skin | skin | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_attack | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_cast | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_hurt | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_victory | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_ko | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |


#### Rig `enemy_lava_newt`

6 xương, 0 chain, 6 texture khai báo, 25 clip, `res=1`. `feel={"tempo":1.1,"weight":0.55,"breath":{"ms":2600,"bone":"body","sy":0.016,"y":0},"root":{"rot":0.45,"squash":0.45}}`. Springs `[{"bone":"head","stiff":170,"damp":11,"gain":0.45,"gainY":0.3,"max":7}]`. Grid `[32,28]`, soft `12`, vùng bind `["body","root"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| body | xương | — | — | root | -1, 0 (Δ -1.00, 0.00) | 0 |
| head | xương | — | — | body | 166, -111 (Δ 167.00, -111.00) | 0 |
| eyes | xương | — | — | head | 171, -113 (Δ 5.00, -2.00) | 0 |
| mouth | xương | — | — | head | 202, -75 (Δ 36.00, 36.00) | 0 |
| tail | xương | — | — | body | -187, -164 (Δ -186.00, -164.00) | 0 |
| skin | skin | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_attack | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_cast | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_hurt | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_victory | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_ko | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |


#### Rig `enemy_magma_drake`

6 xương, 0 chain, 6 texture khai báo, 25 clip, `res=1.3569`. `feel={"tempo":1.1,"weight":0.55,"breath":{"ms":2600,"bone":"body","sy":0.016,"y":0},"root":{"rot":0.45,"squash":0.45}}`. Springs `[{"bone":"head","stiff":170,"damp":11,"gain":0.45,"gainY":0.3,"max":7}]`. Grid `[32,28]`, soft `12`, vùng bind `["body","root"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| body | xương | — | — | root | -0.5, 0 (Δ -0.50, 0.00) | 0 |
| head | xương | — | — | body | 197.5, -288.9 (Δ 198.00, -288.90) | 0 |
| eyes | xương | — | — | head | 248.4, -274.2 (Δ 50.90, 14.70) | 0 |
| mouth | xương | — | — | head | 248.4, -249.1 (Δ 50.90, 39.80) | 0 |
| tail | xương | — | — | body | -317.6, -181.3 (Δ -317.10, -181.30) | 0 |
| skin | skin | 1024×1024 | mesh | weights | [-368.5,-707.5,754.7,754.7] | 0 |
| skin | skin_attack | 1024×1024 | mesh | weights | [-368.5,-707.5,754.7,754.7] | 0 |
| skin | skin_cast | 1024×1024 | mesh | weights | [-368.5,-707.5,754.7,754.7] | 0 |
| skin | skin_hurt | 1024×1024 | mesh | weights | [-368.5,-707.5,754.7,754.7] | 0 |
| skin | skin_victory | 1024×1024 | mesh | weights | [-368.5,-707.5,754.7,754.7] | 0 |
| skin | skin_ko | 1024×1024 | mesh | weights | [-368.5,-707.5,754.7,754.7] | 0 |


#### Rig `enemy_magma_drake_p2`

6 xương, 0 chain, 6 texture khai báo, 25 clip, `res=1.3569`. `feel={"tempo":1.1,"weight":0.55,"breath":{"ms":2600,"bone":"body","sy":0.016,"y":0},"root":{"rot":0.45,"squash":0.45}}`. Springs `[{"bone":"head","stiff":170,"damp":11,"gain":0.45,"gainY":0.3,"max":7}]`. Grid `[32,28]`, soft `12`, vùng bind `["body","root"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| body | xương | — | — | root | -0.5, 0 (Δ -0.50, 0.00) | 0 |
| head | xương | — | — | body | 195.3, -311 (Δ 195.80, -311.00) | 0 |
| eyes | xương | — | — | head | 248.4, -283 (Δ 53.10, 28.00) | 0 |
| mouth | xương | — | — | head | 248.4, -255 (Δ 53.10, 56.00) | 0 |
| tail | xương | — | — | body | -317.6, -191.6 (Δ -317.10, -191.60) | 0 |
| skin | skin | 1024×1024 | mesh | weights | [-368.5,-707.5,754.7,754.7] | 0 |
| skin | skin_attack | 1024×1024 | mesh | weights | [-368.5,-707.5,754.7,754.7] | 0 |
| skin | skin_cast | 1024×1024 | mesh | weights | [-368.5,-707.5,754.7,754.7] | 0 |
| skin | skin_hurt | 1024×1024 | mesh | weights | [-368.5,-707.5,754.7,754.7] | 0 |
| skin | skin_victory | 1024×1024 | mesh | weights | [-368.5,-707.5,754.7,754.7] | 0 |
| skin | skin_ko | 1024×1024 | mesh | weights | [-368.5,-707.5,754.7,754.7] | 0 |


#### Rig `enemy_mimic_forest`

6 xương, 0 chain, 6 texture khai báo, 25 clip, `res=1`. `feel={"tempo":1.1,"weight":0.55,"breath":{"ms":2600,"bone":"body","sy":0.016,"y":0},"root":{"rot":0.45,"squash":0.45}}`. Springs `[{"bone":"head","stiff":170,"damp":11,"gain":0.45,"gainY":0.3,"max":7}]`. Grid `[32,28]`, soft `12`, vùng bind `["body","root"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| body | xương | — | — | root | -1, 0 (Δ -1.00, 0.00) | 0 |
| head | xương | — | — | body | 13, -236 (Δ 14.00, -236.00) | 0 |
| eyes | xương | — | — | head | 51, -178 (Δ 38.00, 58.00) | 0 |
| mouth | xương | — | — | head | 77, -153 (Δ 64.00, 83.00) | 0 |
| tail | xương | — | — | body | -179, -57 (Δ -178.00, -57.00) | 0 |
| skin | skin | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_attack | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_cast | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_hurt | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_victory | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_ko | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |


#### Rig `enemy_mimic_mountain`

6 xương, 0 chain, 6 texture khai báo, 25 clip, `res=1`. `feel={"tempo":1.1,"weight":0.55,"breath":{"ms":2600,"bone":"body","sy":0.016,"y":0},"root":{"rot":0.45,"squash":0.45}}`. Springs `[{"bone":"head","stiff":170,"damp":11,"gain":0.45,"gainY":0.3,"max":7}]`. Grid `[32,28]`, soft `12`, vùng bind `["body","root"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| body | xương | — | — | root | -1, 0 (Δ -1.00, 0.00) | 0 |
| head | xương | — | — | body | 4, -262 (Δ 5.00, -262.00) | 0 |
| eyes | xương | — | — | head | 72, -164 (Δ 68.00, 98.00) | 0 |
| mouth | xương | — | — | head | 64, -130 (Δ 60.00, 132.00) | 0 |
| tail | xương | — | — | body | -166, -182 (Δ -165.00, -182.00) | 0 |
| skin | skin | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_attack | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_cast | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_hurt | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_victory | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_ko | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |


#### Rig `enemy_mossling`

6 xương, 0 chain, 6 texture khai báo, 25 clip, `res=1`. `feel={"tempo":0.95,"weight":0.35,"breath":{"ms":2600,"bone":"body","sy":0.016,"y":0},"root":{"rot":0.45,"squash":0.45}}`. Springs `[{"bone":"head","stiff":170,"damp":11,"gain":0.45,"gainY":0.3,"max":7}]`. Grid `[32,28]`, soft `12`, vùng bind `["body"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| body | xương | — | — | root | -1, 0 (Δ -1.00, 0.00) | 0 |
| head | xương | — | — | body | -13, -210 (Δ -12.00, -210.00) | 0 |
| eyes | xương | — | — | head | 64, -175 (Δ 77.00, 35.00) | 0 |
| mouth | xương | — | — | head | 19, -108 (Δ 32.00, 102.00) | 0 |
| tail | xương | — | — | body | -141, -121 (Δ -140.00, -121.00) | 0 |
| skin | skin | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_attack | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_cast | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_hurt | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_victory | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_ko | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |


#### Rig `enemy_old_treant`

6 xương, 0 chain, 6 texture khai báo, 25 clip, `res=1.3569`. `feel={"tempo":0.85,"weight":0.9,"breath":{"ms":2600,"bone":"body","sy":0.016,"y":0},"root":{"rot":0.45,"squash":0.45}}`. Springs `[{"bone":"head","stiff":170,"damp":11,"gain":0.45,"gainY":0.3,"max":7}]`. Grid `[32,28]`, soft `12`, vùng bind `["body","root"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| body | xương | — | — | root | -0.5, 0 (Δ -0.50, 0.00) | 0 |
| head | xương | — | — | body | 95, -290 (Δ 95.50, -290.00) | 0 |
| eyes | xương | — | — | head | 112, -300 (Δ 17.00, -10.00) | 0 |
| mouth | xương | — | — | head | 112, -272 (Δ 17.00, 18.00) | 0 |
| tail | xương | — | — | body | -137, -216.5 (Δ -136.50, -216.50) | 0 |
| skin | skin | 1024×1024 | mesh | weights | [-359.7,-707.5,754.7,754.7] | 0 |
| skin | skin_attack | 1024×1024 | mesh | weights | [-263.8,-707.5,754.7,754.7] | 0 |
| skin | skin_cast | 1024×1024 | mesh | weights | [-372.9,-707.5,754.7,754.7] | 0 |
| skin | skin_hurt | 1024×1024 | mesh | weights | [-395.8,-707.5,754.7,754.7] | 0 |
| skin | skin_victory | 1024×1024 | mesh | weights | [-367.8,-707.5,754.7,754.7] | 0 |
| skin | skin_ko | 1024×1024 | mesh | weights | [-368.5,-707.5,754.7,754.7] | 0 |


#### Rig `enemy_old_treant_p2`

6 xương, 0 chain, 6 texture khai báo, 25 clip, `res=1.3569`. `feel={"tempo":0.85,"weight":0.9,"breath":{"ms":2600,"bone":"body","sy":0.016,"y":0},"root":{"rot":0.45,"squash":0.45}}`. Springs `[{"bone":"head","stiff":170,"damp":11,"gain":0.45,"gainY":0.3,"max":7}]`. Grid `[32,28]`, soft `12`, vùng bind `["body","root"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| body | xương | — | — | root | -0.5, 0 (Δ -0.50, 0.00) | 0 |
| head | xương | — | — | body | 95, -290 (Δ 95.50, -290.00) | 0 |
| eyes | xương | — | — | head | 112, -300 (Δ 17.00, -10.00) | 0 |
| mouth | xương | — | — | head | 112, -272 (Δ 17.00, 18.00) | 0 |
| tail | xương | — | — | body | -137, -216.5 (Δ -136.50, -216.50) | 0 |
| skin | skin | 1024×1024 | mesh | weights | [-375.1,-707.5,754.7,754.7] | 0 |
| skin | skin_attack | 1024×1024 | mesh | weights | [-278.6,-707.5,754.7,754.7] | 0 |
| skin | skin_cast | 1024×1024 | mesh | weights | [-380.3,-707.5,754.7,754.7] | 0 |
| skin | skin_hurt | 1024×1024 | mesh | weights | [-397.2,-707.5,754.7,754.7] | 0 |
| skin | skin_victory | 1024×1024 | mesh | weights | [-379.6,-707.5,754.7,754.7] | 0 |
| skin | skin_ko | 1024×1024 | mesh | weights | [-368.5,-707.5,754.7,754.7] | 0 |


#### Rig `enemy_ore_golem`

6 xương, 0 chain, 6 texture khai báo, 25 clip, `res=1`. `feel={"tempo":0.85,"weight":0.9,"breath":{"ms":2600,"bone":"body","sy":0.016,"y":0},"root":{"rot":0.45,"squash":0.45}}`. Springs `[{"bone":"head","stiff":170,"damp":11,"gain":0.45,"gainY":0.3,"max":7}]`. Grid `[32,28]`, soft `12`, vùng bind `["body","root"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| body | xương | — | — | root | -0.5, 0 (Δ -0.50, 0.00) | 0 |
| head | xương | — | — | body | 90, -320 (Δ 90.50, -320.00) | 0 |
| eyes | xương | — | — | head | 108, -315 (Δ 18.00, 5.00) | 0 |
| mouth | xương | — | — | head | 113, -289 (Δ 23.00, 31.00) | 0 |
| tail | xương | — | — | body | -187, -143 (Δ -186.50, -143.00) | 0 |
| skin | skin | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_attack | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_cast | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_hurt | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_victory | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_ko | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |


#### Rig `enemy_rock_beetle`

6 xương, 0 chain, 6 texture khai báo, 25 clip, `res=1`. `feel={"tempo":1.1,"weight":0.55,"breath":{"ms":2600,"bone":"body","sy":0.016,"y":0},"root":{"rot":0.45,"squash":0.45}}`. Springs `[{"bone":"head","stiff":170,"damp":11,"gain":0.45,"gainY":0.3,"max":7}]`. Grid `[32,28]`, soft `12`, vùng bind `["body","root"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| body | xương | — | — | root | -0.5, 0 (Δ -0.50, 0.00) | 0 |
| head | xương | — | — | body | 151, -93 (Δ 151.50, -93.00) | 0 |
| eyes | xương | — | — | head | 159, -77 (Δ 8.00, 16.00) | 0 |
| mouth | xương | — | — | head | 197, -62 (Δ 46.00, 31.00) | 0 |
| tail | xương | — | — | body | -179, -93 (Δ -178.50, -93.00) | 0 |
| skin | skin | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_attack | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_cast | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_hurt | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_victory | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_ko | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |


#### Rig `enemy_rune_wisp`

6 xương, 0 chain, 6 texture khai báo, 25 clip, `res=2`. `feel={"tempo":0.95,"weight":0.35,"breath":{"ms":2600,"bone":"body","sy":0.016,"y":0},"root":{"rot":0.45,"squash":0.45}}`. Springs `[{"bone":"head","stiff":170,"damp":11,"gain":0.45,"gainY":0.3,"max":7}]`. Grid `[32,28]`, soft `12`, vùng bind `["body","head"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| body | xương | — | — | root | -1, 0 (Δ -1.00, 0.00) | 0 |
| head | xương | — | — | body | 40.9, -51 (Δ 41.90, -51.00) | 0 |
| eyes | xương | — | — | head | 69.5, -181.5 (Δ 28.60, -130.50) | 0 |
| mouth | xương | — | — | head | 69.5, -129.1 (Δ 28.60, -78.10) | 0 |
| tail | xương | — | — | body | -133.7, -180.5 (Δ -132.70, -180.50) | 0 |
| skin | skin | 638×732 | mesh | weights | [-160,-363,319,366] | 0 |
| skin | skin_attack | 980×672 | mesh | weights | [-245,-333,490,336] | 0 |
| skin | skin_cast | 802×886 | mesh | weights | [-201,-440,401,443] | 0 |
| skin | skin_hurt | 988×585 | mesh | weights | [-247,-290,494,292.5] | 0 |
| skin | skin_victory | 810×812 | mesh | weights | [-202,-403,405,406] | 0 |
| skin | skin_ko | 985×447 | mesh | weights | [-246,-221,492.5,223.5] | 0 |


#### Rig `enemy_shadow_priest`

6 xương, 0 chain, 6 texture khai báo, 25 clip, `res=2`. `feel={"tempo":0.95,"weight":0.35,"breath":{"ms":2600,"bone":"body","sy":0.016,"y":0},"root":{"rot":0.45,"squash":0.45}}`. Springs `[{"bone":"head","stiff":170,"damp":11,"gain":0.45,"gainY":0.3,"max":7}]`. Grid `[32,28]`, soft `12`, vùng bind `["body","head"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| body | xương | — | — | root | -0.5, 0 (Δ -0.50, 0.00) | 0 |
| head | xương | — | — | body | 21, -173.1 (Δ 21.50, -173.10) | 0 |
| eyes | xương | — | — | head | 42, -269 (Δ 21.00, -95.90) | 0 |
| mouth | xương | — | — | head | 42, -230.5 (Δ 21.00, -57.40) | 0 |
| tail | xương | — | — | body | -110.1, -204.5 (Δ -109.60, -204.50) | 0 |
| skin | skin | 529×827 | mesh | weights | [-132,-410.5,264.5,413.5] | 0 |
| skin | skin_attack | 738×708 | mesh | weights | [-184,-351,369,354] | 0 |
| skin | skin_cast | 700×846 | mesh | weights | [-175,-420,350,423] | 0 |
| skin | skin_hurt | 698×662 | mesh | weights | [-174.5,-328,349,331] | 0 |
| skin | skin_victory | 590×767 | mesh | weights | [-148,-380.5,295,383.5] | 0 |
| skin | skin_ko | 839×496 | mesh | weights | [-210,-245.5,419.5,248] | 0 |


#### Rig `enemy_snow_goat`

6 xương, 0 chain, 6 texture khai báo, 25 clip, `res=1`. `feel={"tempo":1.1,"weight":0.55,"breath":{"ms":2600,"bone":"body","sy":0.016,"y":0},"root":{"rot":0.45,"squash":0.45}}`. Springs `[{"bone":"head","stiff":170,"damp":11,"gain":0.45,"gainY":0.3,"max":7}]`. Grid `[32,28]`, soft `12`, vùng bind `["body","root"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| body | xương | — | — | root | -0.5, 0 (Δ -0.50, 0.00) | 0 |
| head | xương | — | — | body | 114, -152 (Δ 114.50, -152.00) | 0 |
| eyes | xương | — | — | head | 133, -131 (Δ 19.00, 21.00) | 0 |
| mouth | xương | — | — | head | 140, -100 (Δ 26.00, 52.00) | 0 |
| tail | xương | — | — | body | -172, -200 (Δ -171.50, -200.00) | 0 |
| skin | skin | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_attack | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_cast | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_hurt | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_victory | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_ko | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |


#### Rig `enemy_stone_sentinel`

6 xương, 0 chain, 6 texture khai báo, 25 clip, `res=2`. `feel={"tempo":0.85,"weight":0.9,"breath":{"ms":2600,"bone":"body","sy":0.016,"y":0},"root":{"rot":0.45,"squash":0.45}}`. Springs `[{"bone":"head","stiff":170,"damp":11,"gain":0.45,"gainY":0.3,"max":7}]`. Grid `[32,28]`, soft `12`, vùng bind `["body","root","head"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| body | xương | — | — | root | -0.5, 0 (Δ -0.50, 0.00) | 0 |
| head | xương | — | — | body | -6.8, -108.9 (Δ -6.30, -108.90) | 0 |
| eyes | xương | — | — | head | 17.5, -220 (Δ 24.30, -111.10) | 0 |
| mouth | xương | — | — | head | 17.5, -175.4 (Δ 24.30, -66.50) | 0 |
| tail | xương | — | — | body | -149.6, -183.5 (Δ -149.10, -183.50) | 0 |
| skin | skin | 720×734 | mesh | weights | [-180,-364,360,367] | 0 |
| skin | skin_attack | 992×650 | mesh | weights | [-248,-322,496,325] | 0 |
| skin | skin_cast | 750×763 | mesh | weights | [-188,-379,375,381.5] | 0 |
| skin | skin_hurt | 723×775 | mesh | weights | [-180.5,-384.5,361.5,387.5] | 0 |
| skin | skin_victory | 788×868 | mesh | weights | [-197,-431.5,394,434] | 0 |
| skin | skin_ko | 900×642 | mesh | weights | [-225,-318,450,321] | 0 |


#### Rig `enemy_thorn_sprout`

6 xương, 0 chain, 6 texture khai báo, 25 clip, `res=1`. `feel={"tempo":0.95,"weight":0.35,"breath":{"ms":2600,"bone":"body","sy":0.016,"y":0},"root":{"rot":0.45,"squash":0.45}}`. Springs `[{"bone":"head","stiff":170,"damp":11,"gain":0.45,"gainY":0.3,"max":7}]`. Grid `[32,28]`, soft `12`, vùng bind `["body"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| body | xương | — | — | root | -1, 0 (Δ -1.00, 0.00) | 0 |
| head | xương | — | — | body | 0, -236 (Δ 1.00, -236.00) | 0 |
| eyes | xương | — | — | head | 58, -172 (Δ 58.00, 64.00) | 0 |
| mouth | xương | — | — | head | 58, -114 (Δ 58.00, 122.00) | 0 |
| tail | xương | — | — | body | -179, -121 (Δ -178.00, -121.00) | 0 |
| skin | skin | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_attack | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_cast | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_hurt | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_victory | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_ko | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |


#### Rig `enemy_thunder_ram`

6 xương, 0 chain, 6 texture khai báo, 25 clip, `res=1`. `feel={"tempo":1.1,"weight":0.55,"breath":{"ms":2600,"bone":"body","sy":0.016,"y":0},"root":{"rot":0.45,"squash":0.45}}`. Springs `[{"bone":"head","stiff":170,"damp":11,"gain":0.45,"gainY":0.3,"max":7}]`. Grid `[32,28]`, soft `12`, vùng bind `["body","root"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| body | xương | — | — | root | -1, 0 (Δ -1.00, 0.00) | 0 |
| head | xương | — | — | body | 113, -287 (Δ 114.00, -287.00) | 0 |
| eyes | xương | — | — | head | 151, -256 (Δ 38.00, 31.00) | 0 |
| mouth | xương | — | — | head | 166, -210 (Δ 53.00, 77.00) | 0 |
| tail | xương | — | — | body | -210, -180 (Δ -209.00, -180.00) | 0 |
| skin | skin | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_attack | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_cast | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_hurt | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_victory | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |
| skin | skin_ko | 512×512 | mesh | weights | [-256,-492,512,512] | 0 |


#### Rig `enemy_tide_wraith`

6 xương, 0 chain, 6 texture khai báo, 25 clip, `res=2`. `feel={"tempo":0.95,"weight":0.35,"breath":{"ms":2600,"bone":"body","sy":0.016,"y":0},"root":{"rot":0.45,"squash":0.45}}`. Springs `[{"bone":"head","stiff":170,"damp":11,"gain":0.45,"gainY":0.3,"max":7}]`. Grid `[32,28]`, soft `12`, vùng bind `["body","head"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| body | xương | — | — | root | -0.5, 0 (Δ -0.50, 0.00) | 0 |
| head | xương | — | — | body | 30.2, -105.8 (Δ 30.70, -105.80) | 0 |
| eyes | xương | — | — | head | 57.5, -230.5 (Δ 27.30, -124.70) | 0 |
| mouth | xương | — | — | head | 57.5, -180.4 (Δ 27.30, -74.60) | 0 |
| tail | xương | — | — | body | -150.4, -204.5 (Δ -149.90, -204.50) | 0 |
| skin | skin | 716×828 | mesh | weights | [-179,-411,358,414] | 0 |
| skin | skin_attack | 919×775 | mesh | weights | [-230,-385,459.5,387.5] | 0 |
| skin | skin_cast | 754×897 | mesh | weights | [-188,-446,377,448.5] | 0 |
| skin | skin_hurt | 742×800 | mesh | weights | [-186,-397.5,371,400] | 0 |
| skin | skin_victory | 777×918 | mesh | weights | [-195,-456,388.5,459] | 0 |
| skin | skin_ko | 880×553 | mesh | weights | [-220,-274,440,276.5] | 0 |


#### Rig `enemy_wolf_alpha`

6 xương, 0 chain, 6 texture khai báo, 25 clip, `res=1`. `feel={"tempo":1.1,"weight":0.55,"breath":{"ms":2600,"bone":"body","sy":0.016,"y":0},"root":{"rot":0.45,"squash":0.45}}`. Springs `[{"bone":"head","stiff":170,"damp":11,"gain":0.45,"gainY":0.3,"max":7}]`. Grid `[32,28]`, soft `12`, vùng bind `["body","root"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| body | xương | — | — | root | -0.5, 0 (Δ -0.50, 0.00) | 0 |
| head | xương | — | — | body | 139, -217 (Δ 139.50, -217.00) | 0 |
| eyes | xương | — | — | head | 162, -200 (Δ 23.00, 17.00) | 0 |
| mouth | xương | — | — | head | 171, -166 (Δ 32.00, 51.00) | 0 |
| tail | xương | — | — | body | -194, -70 (Δ -193.50, -70.00) | 0 |
| skin | skin | 512×512 | mesh | weights | [-245,-492,512,512] | 0 |
| skin | skin_attack | 512×512 | mesh | weights | [-245,-492,512,512] | 0 |
| skin | skin_cast | 512×512 | mesh | weights | [-245,-492,512,512] | 0 |
| skin | skin_hurt | 512×512 | mesh | weights | [-245,-492,512,512] | 0 |
| skin | skin_victory | 512×512 | mesh | weights | [-245,-492,512,512] | 0 |
| skin | skin_ko | 512×512 | mesh | weights | [-245,-492,512,512] | 0 |


#### Rig `fish_betta`

6 xương, 0 chain, 9 texture khai báo, 25 clip, `res=2`. `feel={"tempo":1.15,"weight":0.2,"breath":{"ms":1600,"bone":"body","sy":0.016,"y":0},"root":{"rot":0.45,"squash":0.45}}`. Springs `[{"bone":"head","stiff":170,"damp":11,"gain":0.45,"gainY":0.3,"max":7}]`. Grid `[32,28]`, soft `12`, vùng bind `["body","head"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| body | xương | — | — | root | -1, 0 (Δ -1.00, 0.00) | 0 |
| head | xương | — | — | body | 137.5, -77.4 (Δ 138.50, -77.40) | 0 |
| eyes | xương | — | — | head | 160, -180 (Δ 22.50, -102.60) | 0 |
| mouth | xương | — | — | head | 178.7, -138.8 (Δ 41.20, -61.40) | 0 |
| tail | xương | — | — | body | -175.7, -173.5 (Δ -174.70, -173.50) | 0 |
| skin | skin | 840×683 | mesh | weights | [-210.5,-338,420,341.5] | 0 |
| skin | skin_attack | 991×592 | mesh | weights | [-248,-292,495.5,296] | 0 |
| skin | skin_cast | 810×828 | mesh | weights | [-202.5,-410.5,405,414] | 0 |
| skin | skin_hurt | 902×716 | mesh | weights | [-226,-354,451,358] | 0 |
| skin | skin_victory | 872×851 | mesh | weights | [-218,-422,436,425.5] | 0 |
| skin | skin_ko | 915×668 | mesh | weights | [-228.5,-330,457.5,334] | 0 |
| skin | skin_move1 | 890×720 | mesh | weights | [-233.5,-370,445,360] | 0 |
| skin | skin_move2 | 931×706 | mesh | weights | [-255.5,-343,465.5,353] | 0 |
| skin | skin_move3 | 906×735 | mesh | weights | [-242.5,-350,453,367.5] | 0 |


#### Rig `fish_pufferfish`

6 xương, 0 chain, 6 texture khai báo, 25 clip, `res=2`. `feel={"tempo":1.15,"weight":0.2,"breath":{"ms":1600,"bone":"body","sy":0.016,"y":0},"root":{"rot":0.45,"squash":0.45}}`. Springs `[{"bone":"head","stiff":170,"damp":11,"gain":0.45,"gainY":0.3,"max":7}]`. Grid `[32,28]`, soft `12`, vùng bind `["body","head"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| body | xương | — | — | root | -0.5, 0 (Δ -0.50, 0.00) | 0 |
| head | xương | — | — | body | 99.9, -90.8 (Δ 100.40, -90.80) | 0 |
| eyes | xương | — | — | head | 124, -201 (Δ 24.10, -110.20) | 0 |
| mouth | xương | — | — | head | 144.1, -156.7 (Δ 44.20, -65.90) | 0 |
| tail | xương | — | — | body | -188.2, -151.5 (Δ -187.70, -151.50) | 0 |
| skin | skin | 904×611 | mesh | weights | [-226,-303,452,305.5] | 0 |
| skin | skin_attack | 966×610 | mesh | weights | [-241.5,-302,483,305] | 0 |
| skin | skin_cast | 903×874 | mesh | weights | [-226,-434.5,451.5,437] | 0 |
| skin | skin_hurt | 951×660 | mesh | weights | [-238,-327,475.5,330] | 0 |
| skin | skin_victory | 918×805 | mesh | weights | [-230,-399.5,459,402.5] | 0 |
| skin | skin_ko | 928×579 | mesh | weights | [-232,-286.5,464,289.5] | 0 |


#### Rig `octopus`

5 xương, 6 chain, 13 texture khai báo, 19 clip, `res=2`. `feel={"tempo":0.95,"weight":0.35,"breath":{"ms":2600,"bone":"mantle","sy":0.045,"y":0},"blink":{"slot":"eyes","closed":"closed","half":"half","every":[2600,6000]},"root":{"rot":0.3,"squash":0.2}}`. Springs `[{"bone":"mantle","stiff":140,"damp":8,"gain":0.6,"gainY":0.5,"max":14}]`. Grid `[32,28]`, soft `12`, vùng bind `["float","arm_b1","arm_b2","arm_f1","arm_f2","arm_f3","arm_f4","mantle"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| float | xương | — | — | root | 0, -162 (Δ 0.00, -162.00) | 0 |
| mantle | xương | — | — | float | -6, -147 (Δ -6.00, 15.00) | 10 |
| mouth | mouth_neutral | 87×59 | 43.00, 31.00 | mantle | 39, -216 (Δ 45.00, -69.00) | 13 |
| mouth | mouth_open | 60×74 | 30.00, 31.00 | mantle | 39, -216 (Δ 45.00, -69.00) | 13 |
| mouth | mouth_smile | 94×64 | 47.00, 31.00 | mantle | 39, -216 (Δ 45.00, -69.00) | 13 |
| mouth | mouth_grit | 94×58 | 47.00, 31.00 | mantle | 39, -216 (Δ 45.00, -69.00) | 13 |
| mouth | mouth_cry | 94×57 | 47.00, 31.00 | mantle | 39, -216 (Δ 45.00, -69.00) | 13 |
| eyes | eyes_open | 275×121 | 141.00, 59.00 | mantle | 34, -234 (Δ 40.00, -87.00) | 14 |
| eyes | eyes_half | 268×104 | 137.00, 52.00 | mantle | 34, -234 (Δ 40.00, -87.00) | 14 |
| eyes | eyes_closed | 268×55 | 137.00, 19.00 | mantle | 34, -234 (Δ 40.00, -87.00) | 14 |
| eyes | eyes_angry | 268×125 | 137.00, 58.00 | mantle | 34, -234 (Δ 40.00, -87.00) | 14 |
| eyes | eyes_hurt | 243×95 | 120.00, 48.00 | mantle | 34, -234 (Δ 40.00, -87.00) | 14 |
| eyes | eyes_dizzy | 242×88 | 124.00, 53.00 | mantle | 34, -234 (Δ 40.00, -87.00) | 14 |
| eyes | eyes_happy | 244×59 | 125.00, 42.00 | mantle | 34, -234 (Δ 40.00, -87.00) | 14 |
| skin | skin | 912×793 | mesh | weights | [-228,-395,456,396.5] | 0 |
| arm_b1 | chain logic | — | đầu chuỗi | mantle | [-86,-162]; 140 px / 10 đoạn | 6 |
| arm_b2 | chain logic | — | đầu chuỗi | mantle | [96,-177]; 130 px / 10 đoạn | 6 |
| arm_f1 | chain logic | — | đầu chuỗi | mantle | [-61,-124]; 150 px / 10 đoạn | 12 |
| arm_f2 | chain logic | — | đầu chuỗi | mantle | [-1,-114]; 145 px / 10 đoạn | 12 |
| arm_f3 | chain logic | — | đầu chuỗi | mantle | [29,-120]; 120 px / 10 đoạn | 12 |
| arm_f4 | chain logic | — | đầu chuỗi | mantle | [74,-137]; 150 px / 10 đoạn | 12 |


#### Rig `pig_boar`

6 xương, 0 chain, 6 texture khai báo, 25 clip, `res=2`. `feel={"tempo":1.1,"weight":0.55,"breath":{"ms":2600,"bone":"body","sy":0.016,"y":0},"root":{"rot":0.45,"squash":0.45}}`. Springs `[{"bone":"head","stiff":170,"damp":11,"gain":0.45,"gainY":0.3,"max":7}]`. Grid `[32,28]`, soft `12`, vùng bind `["body","root","head"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| body | xương | — | — | root | -0.5, 0 (Δ -0.50, 0.00) | 0 |
| head | xương | — | — | body | 92, -89.4 (Δ 92.50, -89.40) | 0 |
| eyes | xương | — | — | head | 124, -235.5 (Δ 32.00, -146.10) | 0 |
| mouth | xương | — | — | head | 124, -176.9 (Δ 32.00, -87.50) | 0 |
| tail | xương | — | — | body | -196.6, -204.5 (Δ -196.10, -204.50) | 0 |
| skin | skin | 943×819 | mesh | weights | [-235.5,-406.5,471.5,409.5] | 0 |
| skin | skin_attack | 985×730 | mesh | weights | [-247,-362,492.5,365] | 0 |
| skin | skin_cast | 829×858 | mesh | weights | [-207.5,-426,414.5,429] | 0 |
| skin | skin_hurt | 924×784 | mesh | weights | [-231.5,-389.5,462,392] | 0 |
| skin | skin_victory | 764×769 | mesh | weights | [-191,-382,382,384.5] | 0 |
| skin | skin_ko | 855×773 | mesh | weights | [-213.5,-384,427.5,386.5] | 0 |


#### Rig `pig_crystal`

6 xương, 0 chain, 6 texture khai báo, 25 clip, `res=2`. `feel={"tempo":1.1,"weight":0.38,"breath":{"ms":2600,"bone":"body","sy":0.016,"y":0},"root":{"rot":0.45,"squash":0.45}}`. Springs `[{"bone":"head","stiff":170,"damp":11,"gain":0.45,"gainY":0.3,"max":7}]`. Grid `[32,28]`, soft `12`, vùng bind `["body","root","head"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| body | xương | — | — | root | -0.5, 0 (Δ -0.50, 0.00) | 0 |
| head | xương | — | — | body | 78.6, -108.5 (Δ 79.10, -108.50) | 0 |
| eyes | xương | — | — | head | 105, -229 (Δ 26.40, -120.50) | 0 |
| mouth | xương | — | — | head | 105, -180.6 (Δ 26.40, -72.10) | 0 |
| tail | xương | — | — | body | -169.8, -204.5 (Δ -169.30, -204.50) | 0 |
| skin | skin | 815×824 | mesh | weights | [-203.5,-409.5,407.5,412] | 0 |
| skin | skin_attack | 894×703 | mesh | weights | [-223.5,-348.5,447,351.5] | 0 |
| skin | skin_cast | 819×919 | mesh | weights | [-205,-456.5,409.5,459.5] | 0 |
| skin | skin_hurt | 791×787 | mesh | weights | [-197.5,-391,395.5,393.5] | 0 |
| skin | skin_victory | 788×866 | mesh | weights | [-197,-430.5,394,433] | 0 |
| skin | skin_ko | 778×717 | mesh | weights | [-195,-356,389,358.5] | 0 |


#### Rig `pig_dragon`

6 xương, 0 chain, 6 texture khai báo, 25 clip, `res=2`. `feel={"tempo":1.1,"weight":0.55,"breath":{"ms":2600,"bone":"body","sy":0.016,"y":0},"root":{"rot":0.45,"squash":0.45}}`. Springs `[{"bone":"head","stiff":170,"damp":11,"gain":0.45,"gainY":0.3,"max":7}]`. Grid `[32,28]`, soft `12`, vùng bind `["body","root","head"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| body | xương | — | — | root | -0.5, 0 (Δ -0.50, 0.00) | 0 |
| head | xương | — | — | body | 100.6, -108.6 (Δ 101.10, -108.60) | 0 |
| eyes | xương | — | — | head | 126.5, -227 (Δ 25.90, -118.40) | 0 |
| mouth | xương | — | — | head | 126.5, -179.5 (Δ 25.90, -70.90) | 0 |
| tail | xương | — | — | body | -182.4, -204.5 (Δ -181.90, -204.50) | 0 |
| skin | skin | 876×814 | mesh | weights | [-219,-404,438,407] | 0 |
| skin | skin_attack | 940×770 | mesh | weights | [-235,-381,470,385] | 0 |
| skin | skin_cast | 831×948 | mesh | weights | [-207.5,-470,415.5,474] | 0 |
| skin | skin_hurt | 930×876 | mesh | weights | [-233,-434,465,438] | 0 |
| skin | skin_victory | 912×843 | mesh | weights | [-228,-418,456,421.5] | 0 |
| skin | skin_ko | 916×821 | mesh | weights | [-229.5,-407.5,458,410.5] | 0 |


#### Rig `pig_galaxy`

6 xương, 0 chain, 6 texture khai báo, 25 clip, `res=2`. `feel={"tempo":1.1,"weight":0.38,"breath":{"ms":2600,"bone":"body","sy":0.016,"y":0},"root":{"rot":0.45,"squash":0.45}}`. Springs `[{"bone":"head","stiff":170,"damp":11,"gain":0.45,"gainY":0.3,"max":7}]`. Grid `[32,28]`, soft `12`, vùng bind `["body","root","head"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| body | xương | — | — | root | 1, 0 (Δ 1.00, 0.00) | 0 |
| head | xương | — | — | body | 103.2, -68.2 (Δ 102.20, -68.20) | 0 |
| eyes | xương | — | — | head | 134.5, -211 (Δ 31.30, -142.80) | 0 |
| mouth | xương | — | — | head | 134.5, -153.7 (Δ 31.30, -85.50) | 0 |
| tail | xương | — | — | body | -196.4, -180 (Δ -197.40, -180.00) | 0 |
| skin | skin | 953×729 | mesh | weights | [-238,-361,476.5,364.5] | 0 |
| skin | skin_attack | 991×746 | mesh | weights | [-247.5,-369,495.5,373] | 0 |
| skin | skin_cast | 898×793 | mesh | weights | [-225,-392.5,449,396.5] | 0 |
| skin | skin_hurt | 977×709 | mesh | weights | [-244.5,-350.5,488.5,354.5] | 0 |
| skin | skin_victory | 925×759 | mesh | weights | [-232,-376,462.5,379.5] | 0 |
| skin | skin_ko | 908×688 | mesh | weights | [-227,-340.5,454,344] | 0 |


#### Rig `pig_hedgehog`

6 xương, 0 chain, 6 texture khai báo, 25 clip, `res=2`. `feel={"tempo":1.1,"weight":0.55,"breath":{"ms":2600,"bone":"body","sy":0.016,"y":0},"root":{"rot":0.45,"squash":0.45}}`. Springs `[{"bone":"head","stiff":170,"damp":11,"gain":0.45,"gainY":0.3,"max":7}]`. Grid `[32,28]`, soft `12`, vùng bind `["body","root","head"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| body | xương | — | — | root | -1, 0 (Δ -1.00, 0.00) | 0 |
| head | xương | — | — | body | 98.3, -100.5 (Δ 99.30, -100.50) | 0 |
| eyes | xương | — | — | head | 125.5, -224.5 (Δ 27.20, -124.00) | 0 |
| mouth | xương | — | — | head | 125.5, -174.7 (Δ 27.20, -74.20) | 0 |
| tail | xương | — | — | body | -191.7, -185.5 (Δ -190.70, -185.50) | 0 |
| skin | skin | 919×748 | mesh | weights | [-230,-370.5,459.5,374] | 0 |
| skin | skin_attack | 953×714 | mesh | weights | [-238.5,-353,476.5,357] | 0 |
| skin | skin_cast | 872×865 | mesh | weights | [-218,-428.5,436,432.5] | 0 |
| skin | skin_hurt | 992×782 | mesh | weights | [-248,-387,496,391] | 0 |
| skin | skin_victory | 933×829 | mesh | weights | [-234,-410.5,466.5,414.5] | 0 |
| skin | skin_ko | 868×732 | mesh | weights | [-217,-362,434,366] | 0 |


#### Rig `pig_knight`

6 xương, 0 chain, 6 texture khai báo, 25 clip, `res=2`. `feel={"tempo":0.9,"weight":0.72,"breath":{"ms":2600,"bone":"body","sy":0.016,"y":0},"root":{"rot":0.45,"squash":0.45}}`. Springs `[{"bone":"head","stiff":170,"damp":11,"gain":0.45,"gainY":0.3,"max":7}]`. Grid `[32,28]`, soft `12`, vùng bind `["body","root","head"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| body | xương | — | — | root | -1, 0 (Δ -1.00, 0.00) | 0 |
| head | xương | — | — | body | 83.3, -128.9 (Δ 84.30, -128.90) | 0 |
| eyes | xương | — | — | head | 105.5, -230.5 (Δ 22.20, -101.60) | 0 |
| mouth | xương | — | — | head | 105.5, -189.7 (Δ 22.20, -60.80) | 0 |
| tail | xương | — | — | body | -164, -204.5 (Δ -163.00, -204.50) | 0 |
| skin | skin | 766×826 | mesh | weights | [-192,-410.5,383,413] | 0 |
| skin | skin_attack | 881×762 | mesh | weights | [-221,-378,440.5,381] | 0 |
| skin | skin_cast | 753×943 | mesh | weights | [-189,-469,376.5,471.5] | 0 |
| skin | skin_hurt | 822×802 | mesh | weights | [-206,-398,411,401] | 0 |
| skin | skin_victory | 765×876 | mesh | weights | [-191.5,-435,382.5,438] | 0 |
| skin | skin_ko | 782×772 | mesh | weights | [-196,-383,391,386] | 0 |


#### Rig `pig_ninja`

6 xương, 0 chain, 6 texture khai báo, 25 clip, `res=2`. `feel={"tempo":1.1,"weight":0.38,"breath":{"ms":2600,"bone":"body","sy":0.016,"y":0},"root":{"rot":0.45,"squash":0.45}}`. Springs `[{"bone":"head","stiff":170,"damp":11,"gain":0.45,"gainY":0.3,"max":7}]`. Grid `[32,28]`, soft `12`, vùng bind `["body","root","head"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| body | xương | — | — | root | -0.5, 0 (Δ -0.50, 0.00) | 0 |
| head | xương | — | — | body | 104.1, -150 (Δ 104.60, -150.00) | 0 |
| eyes | xương | — | — | head | 130, -268.5 (Δ 25.90, -118.50) | 0 |
| mouth | xương | — | — | head | 130, -220.9 (Δ 25.90, -70.90) | 0 |
| tail | xương | — | — | body | -195, -200 (Δ -194.50, -200.00) | 0 |
| skin | skin | 934×808 | mesh | weights | [-233.5,-401,467,404] | 0 |
| skin | skin_attack | 986×761 | mesh | weights | [-247,-378,493,380.5] | 0 |
| skin | skin_cast | 848×945 | mesh | weights | [-212,-470,424,472.5] | 0 |
| skin | skin_hurt | 848×886 | mesh | weights | [-212.5,-440,424,443] | 0 |
| skin | skin_victory | 922×915 | mesh | weights | [-231,-455,461,457.5] | 0 |
| skin | skin_ko | 841×787 | mesh | weights | [-210.5,-390.5,420.5,393.5] | 0 |


#### Rig `pig_phoenix`

6 xương, 0 chain, 6 texture khai báo, 25 clip, `res=2`. `feel={"tempo":1.1,"weight":0.38,"breath":{"ms":2600,"bone":"body","sy":0.016,"y":0},"root":{"rot":0.45,"squash":0.45}}`. Springs `[{"bone":"head","stiff":170,"damp":11,"gain":0.45,"gainY":0.3,"max":7}]`. Grid `[32,28]`, soft `12`, vùng bind `["body","root","head"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| body | xương | — | — | root | -1, 0 (Δ -1.00, 0.00) | 0 |
| head | xương | — | — | body | 138.1, -75.1 (Δ 139.10, -75.10) | 0 |
| eyes | xương | — | — | head | 164, -193.5 (Δ 25.90, -118.40) | 0 |
| mouth | xương | — | — | head | 164, -146 (Δ 25.90, -70.90) | 0 |
| tail | xương | — | — | body | -202.6, -172.5 (Δ -201.60, -172.50) | 0 |
| skin | skin | 968×685 | mesh | weights | [-242.5,-339.5,484,342.5] | 0 |
| skin | skin_attack | 992×769 | mesh | weights | [-248,-382,496,384.5] | 0 |
| skin | skin_cast | 804×840 | mesh | weights | [-201,-417.5,402,420] | 0 |
| skin | skin_hurt | 826×620 | mesh | weights | [-207,-307,413,310] | 0 |
| skin | skin_victory | 938×756 | mesh | weights | [-235,-375,469,378] | 0 |
| skin | skin_ko | 774×530 | mesh | weights | [-194,-262,387,265] | 0 |


#### Rig `pig_pirate`

6 xương, 0 chain, 6 texture khai báo, 25 clip, `res=2`. `feel={"tempo":1.1,"weight":0.55,"breath":{"ms":2600,"bone":"body","sy":0.016,"y":0},"root":{"rot":0.45,"squash":0.45}}`. Springs `[{"bone":"head","stiff":170,"damp":11,"gain":0.45,"gainY":0.3,"max":7}]`. Grid `[32,28]`, soft `12`, vùng bind `["body","root","head"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| body | xương | — | — | root | -0.5, 0 (Δ -0.50, 0.00) | 0 |
| head | xương | — | — | body | 72.3, -103.9 (Δ 72.80, -103.90) | 0 |
| eyes | xương | — | — | head | 95, -207.5 (Δ 22.70, -103.60) | 0 |
| mouth | xương | — | — | head | 95, -165.9 (Δ 22.70, -62.00) | 0 |
| tail | xương | — | — | body | -152.1, -204.5 (Δ -151.60, -204.50) | 0 |
| skin | skin | 730×817 | mesh | weights | [-182.5,-405.5,365,408.5] | 0 |
| skin | skin_attack | 833×750 | mesh | weights | [-209,-372,416.5,375] | 0 |
| skin | skin_cast | 610×893 | mesh | weights | [-153,-443.5,305,446.5] | 0 |
| skin | skin_hurt | 711×791 | mesh | weights | [-178,-392.5,355.5,395.5] | 0 |
| skin | skin_victory | 581×866 | mesh | weights | [-145.5,-430.5,290.5,433] | 0 |
| skin | skin_ko | 721×805 | mesh | weights | [-180.5,-399.5,360.5,402.5] | 0 |


#### Rig `pig_poseidon`

6 xương, 0 chain, 6 texture khai báo, 25 clip, `res=2`. `feel={"tempo":0.9,"weight":0.72,"breath":{"ms":2600,"bone":"body","sy":0.016,"y":0},"root":{"rot":0.45,"squash":0.45}}`. Springs `[{"bone":"head","stiff":170,"damp":11,"gain":0.45,"gainY":0.3,"max":7}]`. Grid `[32,28]`, soft `12`, vùng bind `["body","root","head"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| body | xương | — | — | root | -1, 0 (Δ -1.00, 0.00) | 0 |
| head | xương | — | — | body | 40.6, -117.1 (Δ 41.60, -117.10) | 0 |
| eyes | xương | — | — | head | 66.5, -235.5 (Δ 25.90, -118.40) | 0 |
| mouth | xương | — | — | head | 66.5, -188 (Δ 25.90, -70.90) | 0 |
| tail | xương | — | — | body | -202.6, -191.5 (Δ -201.60, -191.50) | 0 |
| skin | skin | 970×760 | mesh | weights | [-243,-377,485,380] | 0 |
| skin | skin_attack | 984×727 | mesh | weights | [-246,-361,492,363.5] | 0 |
| skin | skin_cast | 739×946 | mesh | weights | [-185,-470,369.5,473] | 0 |
| skin | skin_hurt | 854×847 | mesh | weights | [-214,-420.5,427,423.5] | 0 |
| skin | skin_victory | 742×945 | mesh | weights | [-186,-470,371,472.5] | 0 |
| skin | skin_ko | 729×764 | mesh | weights | [-183,-379,364.5,382] | 0 |


#### Rig `pig_robot`

6 xương, 0 chain, 6 texture khai báo, 25 clip, `res=2`. `feel={"tempo":0.9,"weight":0.72,"breath":{"ms":2600,"bone":"body","sy":0.016,"y":0},"root":{"rot":0.45,"squash":0.45}}`. Springs `[{"bone":"head","stiff":170,"damp":11,"gain":0.45,"gainY":0.3,"max":7}]`. Grid `[32,28]`, soft `12`, vùng bind `["body","root","head"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| body | xương | — | — | root | -0.5, 0 (Δ -0.50, 0.00) | 0 |
| head | xương | — | — | body | 94.6, -80.5 (Δ 95.10, -80.50) | 0 |
| eyes | xương | — | — | head | 127, -228.5 (Δ 32.40, -148.00) | 0 |
| mouth | xương | — | — | head | 127, -169.1 (Δ 32.40, -88.60) | 0 |
| tail | xương | — | — | body | -198.3, -195 (Δ -197.80, -195.00) | 0 |
| skin | skin | 951×789 | mesh | weights | [-238,-392,475.5,394.5] | 0 |
| skin | skin_attack | 991×713 | mesh | weights | [-248,-354,495.5,356.5] | 0 |
| skin | skin_cast | 847×945 | mesh | weights | [-212,-470,423.5,472.5] | 0 |
| skin | skin_hurt | 978×904 | mesh | weights | [-245,-449,489,452] | 0 |
| skin | skin_victory | 828×781 | mesh | weights | [-207.5,-388,414,390.5] | 0 |
| skin | skin_ko | 815×753 | mesh | weights | [-204,-374,407.5,376.5] | 0 |


#### Rig `pig_samurai`

6 xương, 0 chain, 6 texture khai báo, 25 clip, `res=2`. `feel={"tempo":0.9,"weight":0.72,"breath":{"ms":2600,"bone":"body","sy":0.016,"y":0},"root":{"rot":0.45,"squash":0.45}}`. Springs `[{"bone":"head","stiff":170,"damp":11,"gain":0.45,"gainY":0.3,"max":7}]`. Grid `[32,28]`, soft `12`, vùng bind `["body","root","head"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| body | xương | — | — | root | -1, 0 (Δ -1.00, 0.00) | 0 |
| head | xương | — | — | body | 70.7, -132.2 (Δ 71.70, -132.20) | 0 |
| eyes | xương | — | — | head | 90.5, -222.5 (Δ 19.80, -90.30) | 0 |
| mouth | xương | — | — | head | 90.5, -186.2 (Δ 19.80, -54.00) | 0 |
| tail | xương | — | — | body | -141.3, -182.5 (Δ -140.30, -182.50) | 0 |
| skin | skin | 677×717 | mesh | weights | [-170,-355.5,338.5,358.5] | 0 |
| skin | skin_attack | 991×710 | mesh | weights | [-248,-352,495.5,355] | 0 |
| skin | skin_cast | 682×766 | mesh | weights | [-170.5,-380,341,383] | 0 |
| skin | skin_hurt | 724×705 | mesh | weights | [-182,-350,362,352.5] | 0 |
| skin | skin_victory | 689×733 | mesh | weights | [-173,-364,344.5,366.5] | 0 |
| skin | skin_ko | 692×663 | mesh | weights | [-173,-328.5,346,331.5] | 0 |


#### Rig `pig_sunflower`

6 xương, 0 chain, 6 texture khai báo, 25 clip, `res=2`. `feel={"tempo":1.1,"weight":0.38,"breath":{"ms":2600,"bone":"body","sy":0.016,"y":0},"root":{"rot":0.45,"squash":0.45}}`. Springs `[{"bone":"head","stiff":170,"damp":11,"gain":0.45,"gainY":0.3,"max":7}]`. Grid `[32,28]`, soft `12`, vùng bind `["body","root","head"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| body | xương | — | — | root | -1, 0 (Δ -1.00, 0.00) | 0 |
| head | xương | — | — | body | 50.8, -72.2 (Δ 51.80, -72.20) | 0 |
| eyes | xương | — | — | head | 81, -210 (Δ 30.20, -137.80) | 0 |
| mouth | xương | — | — | head | 81, -154.7 (Δ 30.20, -82.50) | 0 |
| tail | xương | — | — | body | -169, -204.5 (Δ -168.00, -204.50) | 0 |
| skin | skin | 809×821 | mesh | weights | [-202.5,-407.5,404.5,410.5] | 0 |
| skin | skin_attack | 901×811 | mesh | weights | [-225.5,-403,450.5,405.5] | 0 |
| skin | skin_cast | 791×917 | mesh | weights | [-198,-456,395.5,458.5] | 0 |
| skin | skin_hurt | 894×780 | mesh | weights | [-223.5,-387.5,447,390] | 0 |
| skin | skin_victory | 816×814 | mesh | weights | [-204,-404,408,407] | 0 |
| skin | skin_ko | 804×764 | mesh | weights | [-201,-379.5,402,382] | 0 |


#### Rig `pig_thienlong`

6 xương, 0 chain, 7 texture khai báo, 25 clip, `res=2`. `feel={"tempo":1.1,"weight":0.55,"breath":{"ms":2600,"bone":"body","sy":0.016,"y":0},"root":{"rot":0.45,"squash":0.45}}`. Springs `[{"bone":"head","stiff":170,"damp":11,"gain":0.45,"gainY":0.3,"max":7}]`. Grid `[32,28]`, soft `12`, vùng bind `["body","root","head"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| body | xương | — | — | root | -1, 0 (Δ -1.00, 0.00) | 0 |
| head | xương | — | — | body | 115.1, -97.8 (Δ 116.10, -97.80) | 0 |
| eyes | xương | — | — | head | 144.5, -232 (Δ 29.40, -134.20) | 0 |
| mouth | xương | — | — | head | 144.5, -178.1 (Δ 29.40, -80.30) | 0 |
| tail | xương | — | — | body | -205.1, -189 (Δ -204.10, -189.00) | 0 |
| skin | skin | 981×766 | mesh | weights | [-246,-380,490.5,383] | 0 |
| skin | skin_attack | 875×776 | mesh | weights | [-218.5,-385,437.5,388] | 0 |
| skin | skin_cast | 953×843 | mesh | weights | [-238.5,-419,476.5,421.5] | 0 |
| skin | skin_hurt | 989×776 | mesh | weights | [-247.5,-385,494.5,388] | 0 |
| skin | skin_victory | 836×783 | mesh | weights | [-209.5,-389,418,391.5] | 0 |
| skin | skin_ko | 862×723 | mesh | weights | [-216,-358.5,431,361.5] | 0 |
| skin | skin_windup | 921×940 | mesh | weights | [-229.5,-467,460.5,470] | 0 |


#### Rig `pig_tiger`

6 xương, 0 chain, 6 texture khai báo, 25 clip, `res=2`. `feel={"tempo":1.1,"weight":0.55,"breath":{"ms":2600,"bone":"body","sy":0.016,"y":0},"root":{"rot":0.45,"squash":0.45}}`. Springs `[{"bone":"head","stiff":170,"damp":11,"gain":0.45,"gainY":0.3,"max":7}]`. Grid `[32,28]`, soft `12`, vùng bind `["body","root","head"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| body | xương | — | — | root | -1, 0 (Δ -1.00, 0.00) | 0 |
| head | xương | — | — | body | 89.1, -99.2 (Δ 90.10, -99.20) | 0 |
| eyes | xương | — | — | head | 117, -226.5 (Δ 27.90, -127.30) | 0 |
| mouth | xương | — | — | head | 117, -175.4 (Δ 27.90, -76.20) | 0 |
| tail | xương | — | — | body | -184.1, -174.5 (Δ -183.10, -174.50) | 0 |
| skin | skin | 875×707 | mesh | weights | [-220,-350.5,437.5,353.5] | 0 |
| skin | skin_attack | 902×651 | mesh | weights | [-225.5,-322.5,451,325.5] | 0 |
| skin | skin_cast | 798×890 | mesh | weights | [-200,-442,399,445] | 0 |
| skin | skin_hurt | 983×734 | mesh | weights | [-246,-364,491.5,367] | 0 |
| skin | skin_victory | 891×846 | mesh | weights | [-222.5,-420,445.5,423] | 0 |
| skin | skin_ko | 792×738 | mesh | weights | [-198,-366.5,396,369] | 0 |


#### Rig `pig_turtle`

6 xương, 0 chain, 6 texture khai báo, 25 clip, `res=2`. `feel={"tempo":0.85,"weight":0.9,"breath":{"ms":2600,"bone":"body","sy":0.016,"y":0},"root":{"rot":0.45,"squash":0.45}}`. Springs `[{"bone":"head","stiff":170,"damp":11,"gain":0.45,"gainY":0.3,"max":7}]`. Grid `[32,28]`, soft `12`, vùng bind `["body","root","head"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| body | xương | — | — | root | -1, 0 (Δ -1.00, 0.00) | 0 |
| head | xương | — | — | body | 95.8, -100.3 (Δ 96.80, -100.30) | 0 |
| eyes | xương | — | — | head | 124.5, -231.5 (Δ 28.70, -131.20) | 0 |
| mouth | xương | — | — | head | 124.5, -178.8 (Δ 28.70, -78.50) | 0 |
| tail | xương | — | — | body | -192.5, -193 (Δ -191.50, -193.00) | 0 |
| skin | skin | 920×780 | mesh | weights | [-230.5,-387.5,460,390] | 0 |
| skin | skin_attack | 991×764 | mesh | weights | [-248,-379.5,495.5,382] | 0 |
| skin | skin_cast | 897×916 | mesh | weights | [-224.5,-455.5,448.5,458] | 0 |
| skin | skin_hurt | 961×828 | mesh | weights | [-239.5,-411.5,480.5,414] | 0 |
| skin | skin_victory | 878×946 | mesh | weights | [-220,-470,439,473] | 0 |
| skin | skin_ko | 859×714 | mesh | weights | [-215,-354,429.5,357] | 0 |


#### Rig `pig_unicorn`

6 xương, 0 chain, 6 texture khai báo, 25 clip, `res=2`. `feel={"tempo":1.1,"weight":0.38,"breath":{"ms":2600,"bone":"body","sy":0.016,"y":0},"root":{"rot":0.45,"squash":0.45}}`. Springs `[{"bone":"head","stiff":170,"damp":11,"gain":0.45,"gainY":0.3,"max":7}]`. Grid `[32,28]`, soft `12`, vùng bind `["body","root","head"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| body | xương | — | — | root | -0.5, 0 (Δ -0.50, 0.00) | 0 |
| head | xương | — | — | body | 106, -82.9 (Δ 106.50, -82.90) | 0 |
| eyes | xương | — | — | head | 129.5, -190 (Δ 23.50, -107.10) | 0 |
| mouth | xương | — | — | head | 129.5, -147 (Δ 23.50, -64.10) | 0 |
| tail | xương | — | — | body | -178.2, -179.5 (Δ -177.70, -179.50) | 0 |
| skin | skin | 856×718 | mesh | weights | [-214,-356,428,359] | 0 |
| skin | skin_attack | 990×673 | mesh | weights | [-248,-334,495,336.5] | 0 |
| skin | skin_cast | 808×945 | mesh | weights | [-202,-470,404,472.5] | 0 |
| skin | skin_hurt | 751×803 | mesh | weights | [-188,-399,375.5,401.5] | 0 |
| skin | skin_victory | 872×788 | mesh | weights | [-218,-391,436,394] | 0 |
| skin | skin_ko | 882×629 | mesh | weights | [-221,-312,441,314.5] | 0 |


#### Rig `pig_valkyrie`

6 xương, 0 chain, 6 texture khai báo, 25 clip, `res=2`. `feel={"tempo":1.1,"weight":0.55,"breath":{"ms":2600,"bone":"body","sy":0.016,"y":0},"root":{"rot":0.45,"squash":0.45}}`. Springs `[{"bone":"head","stiff":170,"damp":11,"gain":0.45,"gainY":0.3,"max":7}]`. Grid `[32,28]`, soft `12`, vùng bind `["body","root","head"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| body | xương | — | — | root | -1, 0 (Δ -1.00, 0.00) | 0 |
| head | xương | — | — | body | 45.7, -89.7 (Δ 46.70, -89.70) | 0 |
| eyes | xương | — | — | head | 65.5, -180 (Δ 19.80, -90.30) | 0 |
| mouth | xương | — | — | head | 65.5, -143.8 (Δ 19.80, -54.10) | 0 |
| tail | xương | — | — | body | -154.7, -171.5 (Δ -153.70, -171.50) | 0 |
| skin | skin | 740×682 | mesh | weights | [-185.5,-338,370,341] | 0 |
| skin | skin_attack | 991×670 | mesh | weights | [-247.5,-332,495.5,335] | 0 |
| skin | skin_cast | 678×820 | mesh | weights | [-169.5,-407,339,410] | 0 |
| skin | skin_hurt | 816×728 | mesh | weights | [-204,-361,408,364] | 0 |
| skin | skin_victory | 776×786 | mesh | weights | [-194.5,-390,388,393] | 0 |
| skin | skin_ko | 694×540 | mesh | weights | [-174,-267,347,270] | 0 |


#### Rig `pig_vampire`

6 xương, 0 chain, 6 texture khai báo, 25 clip, `res=2`. `feel={"tempo":1.1,"weight":0.55,"breath":{"ms":2600,"bone":"body","sy":0.016,"y":0},"root":{"rot":0.45,"squash":0.45}}`. Springs `[{"bone":"head","stiff":170,"damp":11,"gain":0.45,"gainY":0.3,"max":7}]`. Grid `[32,28]`, soft `12`, vùng bind `["body","root","head"]`.

| Bone/chain | Ảnh | Texture px | Pivot texture px | Cha / binding | Bind / offset | z |
| --- | --- | --- | --- | --- | --- | --- |
| root | xương | — | — | — | 0, 0 (Δ 0.00, 0.00) | 0 |
| body | xương | — | — | root | -0.5, 0 (Δ -0.50, 0.00) | 0 |
| head | xương | — | — | body | 68.1, -121.2 (Δ 68.60, -121.20) | 0 |
| eyes | xương | — | — | head | 90.5, -223.5 (Δ 22.40, -102.30) | 0 |
| mouth | xương | — | — | head | 90.5, -182.4 (Δ 22.40, -61.20) | 0 |
| tail | xương | — | — | body | -174.8, -165.5 (Δ -174.30, -165.50) | 0 |
| skin | skin | 832×672 | mesh | weights | [-208,-333,416,336] | 0 |
| skin | skin_attack | 985×568 | mesh | weights | [-245.5,-281.5,492.5,284] | 0 |
| skin | skin_cast | 822×923 | mesh | weights | [-206,-458.5,411,461.5] | 0 |
| skin | skin_hurt | 708×810 | mesh | weights | [-177.5,-402.5,354,405] | 0 |
| skin | skin_victory | 923×742 | mesh | weights | [-231,-368.5,461.5,371] | 0 |
| skin | skin_ko | 872×645 | mesh | weights | [-217.5,-319.5,436,322.5] | 0 |


### 5.1 Hành động theo từng art combat


`C` = clip trực tiếp. `R→…` = rig có fallback. `F` = body motion chung và đổi ảnh nếu pose tương ứng có file. `Ảnh idle` = pha/chuyển động chung có chạy và thiếu ảnh riêng. `move` ghi khả năng của rig, xem mục 5 để biết đòn đánh có gọi clip này hay không. Chờ lượt dùng idle / marker cho mọi đơn vị. Lao và về chỗ dùng body motion với melee đủ điều kiện; **CHƯA CÓ** clip chân đồng bộ cho đường chạy này. Victory có cue tự động cho bên người chơi khi thắng; phía địch có thể có art/clip dữ liệu nhưng **CHƯA CÓ** cue thắng tự động tương đương. Guard được gọi khi có sự kiện guard, không ngụ ý AI địch đều có nhánh tự chọn guard.


| Tên / art | idle | attack | cast | hurt | ko | victory | guard | move |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Bạch Tuộc Vực Thẳm / `enemy_abyss_kraken` | F | Ảnh idle | Ảnh idle | Ảnh idle | Ảnh idle | Ảnh idle | CHƯA CÓ clip riêng | CHƯA CÓ clip riêng |
| Hộ Pháp Cổ Đại / `enemy_ancient_guardian` | C | C | C | C | C | C | C | C |
| Heo Rừng Gai / `enemy_bramble_boar` | C | C | C | C | C | C | C | C |
| Hồn Nước Mặn / `enemy_brine_wraith` | F | Ảnh idle | Ảnh idle | Ảnh idle | Ảnh idle | Ảnh idle | CHƯA CÓ clip riêng | CHƯA CÓ clip riêng |
| Ưng Vách Đá / `enemy_cliff_hawk` | C | C | C | C | C | C | C | C |
| Lươn San Hô / `enemy_coral_eel` | F | Ảnh idle | Ảnh idle | Ảnh idle | Ảnh idle | Ảnh idle | CHƯA CÓ clip riêng | CHƯA CÓ clip riêng |
| Ếch Sương / `enemy_dew_frog` | C | C | C | C | C | C | C | C |
| Sứa Trôi / `enemy_drift_jelly` | F | Ảnh idle | Ảnh idle | Ảnh idle | Ảnh idle | Ảnh idle | CHƯA CÓ clip riêng | CHƯA CÓ clip riêng |
| Cáo Lửa / `enemy_ember_fox` | C | C | C | C | C | C | C | C |
| Tượng Lửa / `enemy_ember_idol` | C | C | C | C | C | C | C | C |
| Sói Đêm / `enemy_forest_wolf` | C | C | C | C | C | C | C | C |
| Chim Sẻ Sấm / `enemy_gale_sparrow` | C | C | C | C | C | C | C | C |
| Kỳ Nhông Dung Nham / `enemy_lava_newt` | C | C | C | C | C | C | C | C |
| Rồng Dung Nham / `enemy_magma_drake` | C | C | C | C | C | C | C | C |
| Rồng Dung Nham (pha 2) / `enemy_magma_drake_p2` | C | C | C | C | C | C | C | C |
| Rương Giả / `enemy_mimic` | F | Ảnh idle | Ảnh idle | Ảnh idle | Ảnh idle | Ảnh idle | CHƯA CÓ clip riêng | CHƯA CÓ clip riêng |
| Rương Giả / `enemy_mimic_forest` | C | C | C | C | C | C | C | C |
| Rương Giả / `enemy_mimic_mountain` | C | C | C | C | C | C | C | C |
| Rêu Con / `enemy_mossling` | C | C | C | C | C | C | C | C |
| Cổ Thụ Giận Dữ / `enemy_old_treant` | C | C | C | C | C | C | C | C |
| Cổ Thụ Giận Dữ (pha 2) / `enemy_old_treant_p2` | C | C | C | C | C | C | C | C |
| Người Đá Quặng / `enemy_ore_golem` | C | C | C | C | C | C | C | C |
| Cua Rạn / `enemy_reef_crab` | F | Ảnh idle | Ảnh idle | Ảnh idle | Ảnh idle | Ảnh idle | CHƯA CÓ clip riêng | CHƯA CÓ clip riêng |
| Bọ Giáp Thép / `enemy_rock_beetle` | C | C | C | C | C | C | C | C |
| Hồn Rune / `enemy_rune_wisp` | C | C | C | C | C | C | C | C |
| Mòng Biển Muối / `enemy_salt_gull` | F | Ảnh idle | Ảnh idle | Ảnh idle | Ảnh idle | Ảnh idle | CHƯA CÓ clip riêng | CHƯA CÓ clip riêng |
| Thầy Tế Bóng Tối / `enemy_shadow_priest` | C | C | C | C | C | C | C | C |
| Hiệp Sĩ Vỏ Ốc / `enemy_shell_knight` | F | Ảnh idle | Ảnh idle | Ảnh idle | Ảnh idle | Ảnh idle | CHƯA CÓ clip riêng | CHƯA CÓ clip riêng |
| Dê Tuyết / `enemy_snow_goat` | C | C | C | C | C | C | C | C |
| Lính Gác Đá / `enemy_stone_sentinel` | C | C | C | C | C | C | C | C |
| Mầm Gai / `enemy_thorn_sprout` | C | C | C | C | C | C | C | C |
| Cừu Sừng Sấm / `enemy_thunder_ram` | C | C | C | C | C | C | C | C |
| Hồn Ma Thủy Triều / `enemy_tide_wraith` | C | C | C | C | C | C | C | C |
| Sói Đầu Đàn / `enemy_wolf_alpha` | C | C | C | C | C | C | C | C |
| Cá Betta Lụa / `fish_betta` | C | C | C | C | C | C | C | C |
| Cá Nóc / `fish_pufferfish` | C | C | C | C | C | C | C | C |
| Heo Rừng / `pig_boar` | C | C | C | C | C | C | C | C |
| Heo Pha Lê / `pig_crystal` | C | C | C | C | C | C | C | C |
| Heo Rồng / `pig_dragon` | C | C | C | C | C | C | C | C |
| Heo Ngân Hà / `pig_galaxy` | C | C | C | C | C | C | C | C |
| Heo Nhím / `pig_hedgehog` | C | C | C | C | C | C | C | C |
| Heo Hiệp Sĩ / `pig_knight` | C | C | C | C | C | C | C | C |
| Heo Ninja / `pig_ninja` | C | C | C | C | C | C | C | C |
| Heo Phượng Hoàng / `pig_phoenix` | C | C | C | C | C | C | C | C |
| Heo Cướp Biển / `pig_pirate` | C | C | C | C | C | C | C | C |
| Heo Poseidon / `pig_poseidon` | C | C | C | C | C | C | C | C |
| Heo Robot / `pig_robot` | C | C | C | C | C | C | C | C |
| Heo Samurai / `pig_samurai` | C | C | C | C | C | C | C | C |
| Heo Sấm / `pig_storm` | F | Ảnh idle | Ảnh idle | Ảnh idle | Ảnh idle | Ảnh idle | CHƯA CÓ clip riêng | CHƯA CÓ clip riêng |
| Heo Hướng Dương / `pig_sunflower` | C | C | C | C | C | C | C | C |
| Heo Thần Thoại / `pig_thienlong` | C | C | C | C | C | C | C | C |
| Heo Hổ / `pig_tiger` | C | C | C | C | C | C | C | C |
| Heo Rùa / `pig_turtle` | C | C | C | C | C | C | C | C |
| Heo Kỳ Lân / `pig_unicorn` | C | C | C | C | C | C | C | C |
| Heo Valkyrie / `pig_valkyrie` | C | C | C | C | C | C | C | C |
| Heo Ma Cà Rồng / `pig_vampire` | C | C | C | C | C | C | C | C |


Bảng giá trị thực của rig (ms clip trước tempo/time warp, rot độ, x/y px rig, sx/sy tỉ lệ). Ký hiệu mỗi ô là `len/fade: min…max theo bone.channel`. Danh sách keyframe đầy đủ có trong JSON.



#### Clip `enemy_ancient_guardian`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2400/160: head.rot 0…1.5 (inOut), body.x 0…0.8 (inOut) | [[0,"rest"]] | {} |
| idle_look | 1600/100: head.rot -3…2 (inOut/out) | [[0,"rest"]] | {} |
| idle_hop | 800/100: body.y -10…0 (inOut/out/in), body.sy 0.94…1.05 (inOut/in/out), body.sx 0.96…1.05 (inOut/in/out) | [[0,"rest"]] | {} |
| move | 560/100: body.y -12…0 (inOut/out/in), body.sy 0.95…1.04 (inOut), body.sx 0.97…1.04 (inOut), body.rot 3…3 () | [[0,"rest"]] | {} |
| attack | 980/100: body.rot -2…5 (inOut/in/out), body.x -4.8…12 (inOut/in/out), body.sx 0.94…1.04 (inOut/in/outBack), body.sy 0.96…1.07 (inOut/in/outBack), head.rot -1.6…5 (inOut/outBack) | [[0,"rest"],[78,"windup"],[300,"attack"],[800,"rest"]] | {} |
| cast | 1100/100: body.y -14…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.12 (inOut/in/outBack), body.sy 0.88…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| hurt | 560/30: body.x -14…0 (out/inOut), body.rot -9…3 (out/inOut), body.sx 0.97…1.08 (out/inOut), body.sy 0.9…1.03 (out/inOut), head.rot -6…3 (inOut) | [[0,"hurt"],[470,"rest"]] | {} |
| hurt_heavy | 780/30: body.x -24…0 (out/inOut), body.rot -13…4 (out/inOut), body.sx 0.96…1.12 (out/inOut), body.sy 0.86…1.04 (out/inOut), head.rot -8…4 (inOut) | [[0,"hurt"],[690,"rest"]] | {} |
| ko | 900/40: body.sy 0.86…1.04 (inOut/out), body.sx 0.98…1.1 (inOut/out), body.x -10…0 (out/inOut) | [[0,"hurt"],[200,"ko"]] | {} |
| victory | 1400/120: body.y -26…0 (inOut/out/in), body.sy 0.92…1.06 (inOut), body.sx 0.95…1.07 (inOut), head.rot -3…3 (inOut) | [[0,"victory"]] | {} |
| guard | 600/100: body.sx 1…1.05 (inOut), body.sy 0.94…1 (inOut), body.x -6…0 (inOut) | [[0,"rest"]] | {} |
| stunned | 1200/100: body.rot -4…4 (inOut), head.rot -3…3 (inOut) | [[0,"hurt"]] | {} |
| buff | 900/100: body.y -12…0 (inOut/out), body.sy 0.94…1.05 (inOut), body.sx 0.96…1.05 (inOut) | [[0,"victory"],[800,"rest"]] | {} |
| dodge | 520/40: body.x -30…0 (inOut/out), body.y -10…0 (inOut/out), body.rot -6…0 (inOut/out) | [[0,"rest"]] | {} |
| g_shoot | 900/100: body.rot -3…3 (inOut/in/out), body.x -8…8 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[340,"attack"],[780,"rest"]] | {} |
| g_breath | 1000/100: body.rot -7…7 (inOut/in/out), body.x -6…6 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_charge | 1000/100: body.rot -6…6 (inOut/in/out), body.x -20…20 (inOut/in/out), body.sx 0.94…1.14 (inOut/in/outBack), body.sy 0.86…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_lash | 900/100: body.rot -10…10 (inOut/in/out), body.x -10…10 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[720,"rest"]] | {} |
| g_roar | 1000/100: body.rot -4…4 (inOut/in/out), body.x -4…4 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), body.y -4…0 (inOut), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[360,"attack"],[880,"rest"]] | {} |
| g_slam | 1100/100: body.y -18…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[600,"attack"],[1000,"rest"]] | {} |
| g_summon_ground | 1100/100: body.y -4…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_summon_sky | 1100/100: body.y -16…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.1 (inOut/in/outBack), body.sy 0.9…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_channel | 1200/100: body.y -8…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.08 (inOut/in/outBack), body.sy 0.92…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[430,"cast"],[1100,"rest"]] | {} |
| g_brace | 900/100: body.sx 1…1.08 (inOut/in/outBack), body.sy 0.92…1 (inOut/in/outBack), body.x -6…0 (inOut/in) | [[0,"rest"]] | {} |
| ultimate | 1600/100: body.y -20…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.16 (inOut/in/outBack), body.sy 0.84…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[820,"attack"],[1500,"rest"]] | {} |


#### Clip `enemy_bramble_boar`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2400/160: head.rot 0…1.5 (inOut), body.x 0…0.8 (inOut) | [[0,"rest"]] | {} |
| idle_look | 1600/100: head.rot -3…2 (inOut/out) | [[0,"rest"]] | {} |
| idle_hop | 800/100: body.y -10…0 (inOut/out/in), body.sy 0.94…1.05 (inOut/in/out), body.sx 0.96…1.05 (inOut/in/out) | [[0,"rest"]] | {} |
| move | 560/100: body.y -12…0 (inOut/out/in), body.sy 0.95…1.04 (inOut), body.sx 0.97…1.04 (inOut), body.rot 3…3 () | [[0,"rest"]] | {} |
| attack | 980/100: body.rot -5…5 (inOut/in/out), body.x -12…12 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[800,"rest"]] | {} |
| cast | 1100/100: body.y -14…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.12 (inOut/in/outBack), body.sy 0.88…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| hurt | 560/30: body.x -14…0 (out/inOut), body.rot -9…3 (out/inOut), body.sx 0.97…1.08 (out/inOut), body.sy 0.9…1.03 (out/inOut), head.rot -6…3 (inOut) | [[0,"hurt"],[470,"rest"]] | {} |
| hurt_heavy | 780/30: body.x -24…0 (out/inOut), body.rot -13…4 (out/inOut), body.sx 0.96…1.12 (out/inOut), body.sy 0.86…1.04 (out/inOut), head.rot -8…4 (inOut) | [[0,"hurt"],[690,"rest"]] | {} |
| ko | 900/40: body.sy 0.86…1.04 (inOut/out), body.sx 0.98…1.1 (inOut/out), body.x -10…0 (out/inOut) | [[0,"hurt"],[200,"ko"]] | {} |
| victory | 1400/120: body.y -26…0 (inOut/out/in), body.sy 0.92…1.06 (inOut), body.sx 0.95…1.07 (inOut), head.rot -3…3 (inOut) | [[0,"victory"]] | {} |
| guard | 600/100: body.sx 1…1.05 (inOut), body.sy 0.94…1 (inOut), body.x -6…0 (inOut) | [[0,"rest"]] | {} |
| stunned | 1200/100: body.rot -4…4 (inOut), head.rot -3…3 (inOut) | [[0,"hurt"]] | {} |
| buff | 900/100: body.y -12…0 (inOut/out), body.sy 0.94…1.05 (inOut), body.sx 0.96…1.05 (inOut) | [[0,"victory"],[800,"rest"]] | {} |
| dodge | 520/40: body.x -30…0 (inOut/out), body.y -10…0 (inOut/out), body.rot -6…0 (inOut/out) | [[0,"rest"]] | {} |
| g_shoot | 900/100: body.rot -3…3 (inOut/in/out), body.x -8…8 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[340,"attack"],[780,"rest"]] | {} |
| g_breath | 1000/100: body.rot -7…7 (inOut/in/out), body.x -6…6 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_charge | 1000/100: body.rot -6…6 (inOut/in/out), body.x -20…20 (inOut/in/out), body.sx 0.94…1.14 (inOut/in/outBack), body.sy 0.86…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_lash | 900/100: body.rot -10…10 (inOut/in/out), body.x -10…10 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[720,"rest"]] | {} |
| g_roar | 1000/100: body.rot -4…4 (inOut/in/out), body.x -4…4 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), body.y -4…0 (inOut), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[360,"attack"],[880,"rest"]] | {} |
| g_slam | 1100/100: body.y -18…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[600,"attack"],[1000,"rest"]] | {} |
| g_summon_ground | 1100/100: body.y -4…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_summon_sky | 1100/100: body.y -16…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.1 (inOut/in/outBack), body.sy 0.9…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_channel | 1200/100: body.y -8…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.08 (inOut/in/outBack), body.sy 0.92…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[430,"cast"],[1100,"rest"]] | {} |
| g_brace | 900/100: body.sx 1…1.08 (inOut/in/outBack), body.sy 0.92…1 (inOut/in/outBack), body.x -6…0 (inOut/in) | [[0,"rest"]] | {} |
| ultimate | 1600/100: body.y -20…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.16 (inOut/in/outBack), body.sy 0.84…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[820,"attack"],[1500,"rest"]] | {} |


#### Clip `enemy_cliff_hawk`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2400/160: head.rot 0…1.5 (inOut), body.x 0…0.8 (inOut) | [[0,"rest"]] | {} |
| idle_look | 1600/100: head.rot -3…2 (inOut/out) | [[0,"rest"]] | {} |
| idle_hop | 800/100: body.y -10…0 (inOut/out/in), body.sy 0.94…1.05 (inOut/in/out), body.sx 0.96…1.05 (inOut/in/out) | [[0,"rest"]] | {} |
| move | 560/100: root.y -37…-23 (inOut), root.rot -1…1 (inOut) | [[0,"move1"],[140,"move2"],[280,"move3"],[420,"move2"]] | {} |
| attack | 980/100: body.rot -5…5 (inOut/in/out), body.x -12…12 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[800,"rest"]] | {} |
| cast | 1100/100: body.y -14…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.12 (inOut/in/outBack), body.sy 0.88…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| hurt | 560/30: body.x -14…0 (out/inOut), body.rot -9…3 (out/inOut), body.sx 0.97…1.08 (out/inOut), body.sy 0.9…1.03 (out/inOut), head.rot -6…3 (inOut) | [[0,"hurt"],[470,"rest"]] | {} |
| hurt_heavy | 780/30: body.x -24…0 (out/inOut), body.rot -13…4 (out/inOut), body.sx 0.96…1.12 (out/inOut), body.sy 0.86…1.04 (out/inOut), head.rot -8…4 (inOut) | [[0,"hurt"],[690,"rest"]] | {} |
| ko | 900/40: body.sy 0.86…1.04 (inOut/out), body.sx 0.98…1.1 (inOut/out), body.x -10…0 (out/inOut) | [[0,"hurt"],[200,"ko"]] | {} |
| victory | 1400/120: body.y -26…0 (inOut/out/in), body.sy 0.92…1.06 (inOut), body.sx 0.95…1.07 (inOut), head.rot -3…3 (inOut) | [[0,"victory"]] | {} |
| guard | 600/100: body.sx 1…1.05 (inOut), body.sy 0.94…1 (inOut), body.x -6…0 (inOut) | [[0,"rest"]] | {} |
| stunned | 1200/100: body.rot -4…4 (inOut), head.rot -3…3 (inOut) | [[0,"hurt"]] | {} |
| buff | 900/100: body.y -12…0 (inOut/out), body.sy 0.94…1.05 (inOut), body.sx 0.96…1.05 (inOut) | [[0,"victory"],[800,"rest"]] | {} |
| dodge | 520/40: body.x -30…0 (inOut/out), body.y -10…0 (inOut/out), body.rot -6…0 (inOut/out) | [[0,"rest"]] | {} |
| g_shoot | 900/100: body.rot -3…3 (inOut/in/out), body.x -8…8 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[340,"attack"],[780,"rest"]] | {} |
| g_breath | 1000/100: body.rot -7…7 (inOut/in/out), body.x -6…6 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_charge | 1000/100: body.rot -6…6 (inOut/in/out), body.x -20…20 (inOut/in/out), body.sx 0.94…1.14 (inOut/in/outBack), body.sy 0.86…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_lash | 900/100: body.rot -10…10 (inOut/in/out), body.x -10…10 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[720,"rest"]] | {} |
| g_roar | 1000/100: body.rot -4…4 (inOut/in/out), body.x -4…4 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), body.y -4…0 (inOut), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[360,"attack"],[880,"rest"]] | {} |
| g_slam | 1100/100: body.y -18…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[600,"attack"],[1000,"rest"]] | {} |
| g_summon_ground | 1100/100: body.y -4…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_summon_sky | 1100/100: body.y -16…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.1 (inOut/in/outBack), body.sy 0.9…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_channel | 1200/100: body.y -8…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.08 (inOut/in/outBack), body.sy 0.92…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[430,"cast"],[1100,"rest"]] | {} |
| g_brace | 900/100: body.sx 1…1.08 (inOut/in/outBack), body.sy 0.92…1 (inOut/in/outBack), body.x -6…0 (inOut/in) | [[0,"rest"]] | {} |
| ultimate | 1600/100: body.y -20…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.16 (inOut/in/outBack), body.sy 0.84…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[820,"attack"],[1500,"rest"]] | {} |


#### Clip `enemy_dew_frog`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2400/160: head.rot 0…1.5 (inOut), body.x 0…0.8 (inOut) | [[0,"rest"]] | {} |
| idle_look | 1600/100: head.rot -3…2 (inOut/out) | [[0,"rest"]] | {} |
| idle_hop | 800/100: body.y -10…0 (inOut/out/in), body.sy 0.94…1.05 (inOut/in/out), body.sx 0.96…1.05 (inOut/in/out) | [[0,"rest"]] | {} |
| move | 560/100: body.y -12…0 (inOut/out/in), body.sy 0.95…1.04 (inOut), body.sx 0.97…1.04 (inOut), body.rot 3…3 () | [[0,"rest"]] | {} |
| attack | 980/100: body.rot -5…5 (inOut/in/out), body.x -12…12 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[800,"rest"]] | {} |
| cast | 1100/100: body.y -14…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.12 (inOut/in/outBack), body.sy 0.88…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| hurt | 560/30: body.x -14…0 (out/inOut), body.rot -9…3 (out/inOut), body.sx 0.97…1.08 (out/inOut), body.sy 0.9…1.03 (out/inOut), head.rot -6…3 (inOut) | [[0,"hurt"],[470,"rest"]] | {} |
| hurt_heavy | 780/30: body.x -24…0 (out/inOut), body.rot -13…4 (out/inOut), body.sx 0.96…1.12 (out/inOut), body.sy 0.86…1.04 (out/inOut), head.rot -8…4 (inOut) | [[0,"hurt"],[690,"rest"]] | {} |
| ko | 900/40: body.sy 0.86…1.04 (inOut/out), body.sx 0.98…1.1 (inOut/out), body.x -10…0 (out/inOut) | [[0,"hurt"],[200,"ko"]] | {} |
| victory | 1400/120: body.y -26…0 (inOut/out/in), body.sy 0.92…1.06 (inOut), body.sx 0.95…1.07 (inOut), head.rot -3…3 (inOut) | [[0,"victory"]] | {} |
| guard | 600/100: body.sx 1…1.05 (inOut), body.sy 0.94…1 (inOut), body.x -6…0 (inOut) | [[0,"rest"]] | {} |
| stunned | 1200/100: body.rot -4…4 (inOut), head.rot -3…3 (inOut) | [[0,"hurt"]] | {} |
| buff | 900/100: body.y -12…0 (inOut/out), body.sy 0.94…1.05 (inOut), body.sx 0.96…1.05 (inOut) | [[0,"victory"],[800,"rest"]] | {} |
| dodge | 520/40: body.x -30…0 (inOut/out), body.y -10…0 (inOut/out), body.rot -6…0 (inOut/out) | [[0,"rest"]] | {} |
| g_shoot | 900/100: body.rot -3…3 (inOut/in/out), body.x -8…8 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[340,"attack"],[780,"rest"]] | {} |
| g_breath | 1000/100: body.rot -7…7 (inOut/in/out), body.x -6…6 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_charge | 1000/100: body.rot -6…6 (inOut/in/out), body.x -20…20 (inOut/in/out), body.sx 0.94…1.14 (inOut/in/outBack), body.sy 0.86…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_lash | 900/100: body.rot -10…10 (inOut/in/out), body.x -10…10 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[720,"rest"]] | {} |
| g_roar | 1000/100: body.rot -4…4 (inOut/in/out), body.x -4…4 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), body.y -4…0 (inOut), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[360,"attack"],[880,"rest"]] | {} |
| g_slam | 1100/100: body.y -18…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[600,"attack"],[1000,"rest"]] | {} |
| g_summon_ground | 1100/100: body.y -4…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_summon_sky | 1100/100: body.y -16…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.1 (inOut/in/outBack), body.sy 0.9…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_channel | 1200/100: body.y -8…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.08 (inOut/in/outBack), body.sy 0.92…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[430,"cast"],[1100,"rest"]] | {} |
| g_brace | 900/100: body.sx 1…1.08 (inOut/in/outBack), body.sy 0.92…1 (inOut/in/outBack), body.x -6…0 (inOut/in) | [[0,"rest"]] | {} |
| ultimate | 1600/100: body.y -20…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.16 (inOut/in/outBack), body.sy 0.84…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[820,"attack"],[1500,"rest"]] | {} |


#### Clip `enemy_ember_fox`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2400/160: head.rot 0…1.5 (inOut), body.x 0…0.8 (inOut) | [[0,"rest"]] | {} |
| idle_look | 1600/100: head.rot -3…2 (inOut/out) | [[0,"rest"]] | {} |
| idle_hop | 800/100: body.y -10…0 (inOut/out/in), body.sy 0.94…1.05 (inOut/in/out), body.sx 0.96…1.05 (inOut/in/out) | [[0,"rest"]] | {} |
| move | 560/100: body.y -12…0 (inOut/out/in), body.sy 0.95…1.04 (inOut), body.sx 0.97…1.04 (inOut), body.rot 3…3 () | [[0,"rest"]] | {} |
| attack | 980/100: body.rot -5…5 (inOut/in/out), body.x -12…12 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[800,"rest"]] | {} |
| cast | 1100/100: body.y -14…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.12 (inOut/in/outBack), body.sy 0.88…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| hurt | 560/30: body.x -14…0 (out/inOut), body.rot -9…3 (out/inOut), body.sx 0.97…1.08 (out/inOut), body.sy 0.9…1.03 (out/inOut), head.rot -6…3 (inOut) | [[0,"hurt"],[470,"rest"]] | {} |
| hurt_heavy | 780/30: body.x -24…0 (out/inOut), body.rot -13…4 (out/inOut), body.sx 0.96…1.12 (out/inOut), body.sy 0.86…1.04 (out/inOut), head.rot -8…4 (inOut) | [[0,"hurt"],[690,"rest"]] | {} |
| ko | 900/40: body.sy 0.86…1.04 (inOut/out), body.sx 0.98…1.1 (inOut/out), body.x -10…0 (out/inOut) | [[0,"hurt"],[200,"ko"]] | {} |
| victory | 1400/120: body.y -26…0 (inOut/out/in), body.sy 0.92…1.06 (inOut), body.sx 0.95…1.07 (inOut), head.rot -3…3 (inOut) | [[0,"victory"]] | {} |
| guard | 600/100: body.sx 1…1.05 (inOut), body.sy 0.94…1 (inOut), body.x -6…0 (inOut) | [[0,"rest"]] | {} |
| stunned | 1200/100: body.rot -4…4 (inOut), head.rot -3…3 (inOut) | [[0,"hurt"]] | {} |
| buff | 900/100: body.y -12…0 (inOut/out), body.sy 0.94…1.05 (inOut), body.sx 0.96…1.05 (inOut) | [[0,"victory"],[800,"rest"]] | {} |
| dodge | 520/40: body.x -30…0 (inOut/out), body.y -10…0 (inOut/out), body.rot -6…0 (inOut/out) | [[0,"rest"]] | {} |
| g_shoot | 900/100: body.rot -3…3 (inOut/in/out), body.x -8…8 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[340,"attack"],[780,"rest"]] | {} |
| g_breath | 1000/100: body.rot -7…7 (inOut/in/out), body.x -6…6 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_charge | 1000/100: body.rot -6…6 (inOut/in/out), body.x -20…20 (inOut/in/out), body.sx 0.94…1.14 (inOut/in/outBack), body.sy 0.86…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_lash | 900/100: body.rot -10…10 (inOut/in/out), body.x -10…10 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[720,"rest"]] | {} |
| g_roar | 1000/100: body.rot -4…4 (inOut/in/out), body.x -4…4 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), body.y -4…0 (inOut), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[360,"attack"],[880,"rest"]] | {} |
| g_slam | 1100/100: body.y -18…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[600,"attack"],[1000,"rest"]] | {} |
| g_summon_ground | 1100/100: body.y -4…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_summon_sky | 1100/100: body.y -16…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.1 (inOut/in/outBack), body.sy 0.9…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_channel | 1200/100: body.y -8…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.08 (inOut/in/outBack), body.sy 0.92…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[430,"cast"],[1100,"rest"]] | {} |
| g_brace | 900/100: body.sx 1…1.08 (inOut/in/outBack), body.sy 0.92…1 (inOut/in/outBack), body.x -6…0 (inOut/in) | [[0,"rest"]] | {} |
| ultimate | 1600/100: body.y -20…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.16 (inOut/in/outBack), body.sy 0.84…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[820,"attack"],[1500,"rest"]] | {} |


#### Clip `enemy_ember_idol`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2400/160: head.rot 0…1.5 (inOut), body.x 0…0.8 (inOut) | [[0,"rest"]] | {} |
| idle_look | 1600/100: head.rot -3…2 (inOut/out) | [[0,"rest"]] | {} |
| idle_hop | 800/100: body.y -10…0 (inOut/out/in), body.sy 0.94…1.05 (inOut/in/out), body.sx 0.96…1.05 (inOut/in/out) | [[0,"rest"]] | {} |
| move | 560/100: body.y -12…0 (inOut/out/in), body.sy 0.95…1.04 (inOut), body.sx 0.97…1.04 (inOut), body.rot 3…3 () | [[0,"rest"]] | {} |
| attack | 980/100: body.rot -5…5 (inOut/in/out), body.x -12…12 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[800,"rest"]] | {} |
| cast | 1100/100: body.y -14…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.12 (inOut/in/outBack), body.sy 0.88…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| hurt | 560/30: body.x -14…0 (out/inOut), body.rot -9…3 (out/inOut), body.sx 0.97…1.08 (out/inOut), body.sy 0.9…1.03 (out/inOut), head.rot -6…3 (inOut) | [[0,"hurt"],[470,"rest"]] | {} |
| hurt_heavy | 780/30: body.x -24…0 (out/inOut), body.rot -13…4 (out/inOut), body.sx 0.96…1.12 (out/inOut), body.sy 0.86…1.04 (out/inOut), head.rot -8…4 (inOut) | [[0,"hurt"],[690,"rest"]] | {} |
| ko | 900/40: body.sy 0.86…1.04 (inOut/out), body.sx 0.98…1.1 (inOut/out), body.x -10…0 (out/inOut) | [[0,"hurt"],[200,"ko"]] | {} |
| victory | 1400/120: body.y -26…0 (inOut/out/in), body.sy 0.92…1.06 (inOut), body.sx 0.95…1.07 (inOut), head.rot -3…3 (inOut) | [[0,"victory"]] | {} |
| guard | 600/100: body.sx 1…1.05 (inOut), body.sy 0.94…1 (inOut), body.x -6…0 (inOut) | [[0,"rest"]] | {} |
| stunned | 1200/100: body.rot -4…4 (inOut), head.rot -3…3 (inOut) | [[0,"hurt"]] | {} |
| buff | 900/100: body.y -12…0 (inOut/out), body.sy 0.94…1.05 (inOut), body.sx 0.96…1.05 (inOut) | [[0,"victory"],[800,"rest"]] | {} |
| dodge | 520/40: body.x -30…0 (inOut/out), body.y -10…0 (inOut/out), body.rot -6…0 (inOut/out) | [[0,"rest"]] | {} |
| g_shoot | 900/100: body.rot -3…3 (inOut/in/out), body.x -8…8 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[340,"attack"],[780,"rest"]] | {} |
| g_breath | 1000/100: body.rot -7…7 (inOut/in/out), body.x -6…6 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_charge | 1000/100: body.rot -6…6 (inOut/in/out), body.x -20…20 (inOut/in/out), body.sx 0.94…1.14 (inOut/in/outBack), body.sy 0.86…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_lash | 900/100: body.rot -10…10 (inOut/in/out), body.x -10…10 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[720,"rest"]] | {} |
| g_roar | 1000/100: body.rot -4…4 (inOut/in/out), body.x -4…4 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), body.y -4…0 (inOut), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[360,"attack"],[880,"rest"]] | {} |
| g_slam | 1100/100: body.y -18…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[600,"attack"],[1000,"rest"]] | {} |
| g_summon_ground | 1100/100: body.y -4…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_summon_sky | 1100/100: body.y -16…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.1 (inOut/in/outBack), body.sy 0.9…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_channel | 1200/100: body.y -8…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.08 (inOut/in/outBack), body.sy 0.92…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[430,"cast"],[1100,"rest"]] | {} |
| g_brace | 900/100: body.sx 1…1.08 (inOut/in/outBack), body.sy 0.92…1 (inOut/in/outBack), body.x -6…0 (inOut/in) | [[0,"rest"]] | {} |
| ultimate | 1600/100: body.y -20…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.16 (inOut/in/outBack), body.sy 0.84…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[820,"attack"],[1500,"rest"]] | {} |


#### Clip `enemy_forest_wolf`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2400/160: head.rot 0…1.5 (inOut), body.x 0…0.8 (inOut) | [[0,"rest"]] | {} |
| idle_look | 1600/100: head.rot -3…2 (inOut/out) | [[0,"rest"]] | {} |
| idle_hop | 800/100: body.y -10…0 (inOut/out/in), body.sy 0.94…1.05 (inOut/in/out), body.sx 0.96…1.05 (inOut/in/out) | [[0,"rest"]] | {} |
| move | 560/100: body.y -12…0 (inOut/out/in), body.sy 0.95…1.04 (inOut), body.sx 0.97…1.04 (inOut), body.rot 3…3 () | [[0,"rest"]] | {} |
| attack | 980/100: body.rot -5…5 (inOut/in/out), body.x -12…12 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[800,"rest"]] | {} |
| cast | 1100/100: body.y -14…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.12 (inOut/in/outBack), body.sy 0.88…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| hurt | 560/30: body.x -14…0 (out/inOut), body.rot -9…3 (out/inOut), body.sx 0.97…1.08 (out/inOut), body.sy 0.9…1.03 (out/inOut), head.rot -6…3 (inOut) | [[0,"hurt"],[470,"rest"]] | {} |
| hurt_heavy | 780/30: body.x -24…0 (out/inOut), body.rot -13…4 (out/inOut), body.sx 0.96…1.12 (out/inOut), body.sy 0.86…1.04 (out/inOut), head.rot -8…4 (inOut) | [[0,"hurt"],[690,"rest"]] | {} |
| ko | 900/40: body.sy 0.86…1.04 (inOut/out), body.sx 0.98…1.1 (inOut/out), body.x -10…0 (out/inOut) | [[0,"hurt"],[200,"ko"]] | {} |
| victory | 1400/120: body.y -26…0 (inOut/out/in), body.sy 0.92…1.06 (inOut), body.sx 0.95…1.07 (inOut), head.rot -3…3 (inOut) | [[0,"victory"]] | {} |
| guard | 600/100: body.sx 1…1.05 (inOut), body.sy 0.94…1 (inOut), body.x -6…0 (inOut) | [[0,"rest"]] | {} |
| stunned | 1200/100: body.rot -4…4 (inOut), head.rot -3…3 (inOut) | [[0,"hurt"]] | {} |
| buff | 900/100: body.y -12…0 (inOut/out), body.sy 0.94…1.05 (inOut), body.sx 0.96…1.05 (inOut) | [[0,"victory"],[800,"rest"]] | {} |
| dodge | 520/40: body.x -30…0 (inOut/out), body.y -10…0 (inOut/out), body.rot -6…0 (inOut/out) | [[0,"rest"]] | {} |
| g_shoot | 900/100: body.rot -3…3 (inOut/in/out), body.x -8…8 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[340,"attack"],[780,"rest"]] | {} |
| g_breath | 1000/100: body.rot -7…7 (inOut/in/out), body.x -6…6 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_charge | 1000/100: body.rot -6…6 (inOut/in/out), body.x -20…20 (inOut/in/out), body.sx 0.94…1.14 (inOut/in/outBack), body.sy 0.86…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_lash | 900/100: body.rot -10…10 (inOut/in/out), body.x -10…10 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[720,"rest"]] | {} |
| g_roar | 1000/100: body.rot -4…4 (inOut/in/out), body.x -4…4 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), body.y -4…0 (inOut), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[360,"attack"],[880,"rest"]] | {} |
| g_slam | 1100/100: body.y -18…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[600,"attack"],[1000,"rest"]] | {} |
| g_summon_ground | 1100/100: body.y -4…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_summon_sky | 1100/100: body.y -16…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.1 (inOut/in/outBack), body.sy 0.9…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_channel | 1200/100: body.y -8…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.08 (inOut/in/outBack), body.sy 0.92…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[430,"cast"],[1100,"rest"]] | {} |
| g_brace | 900/100: body.sx 1…1.08 (inOut/in/outBack), body.sy 0.92…1 (inOut/in/outBack), body.x -6…0 (inOut/in) | [[0,"rest"]] | {} |
| ultimate | 1600/100: body.y -20…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.16 (inOut/in/outBack), body.sy 0.84…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[820,"attack"],[1500,"rest"]] | {} |


#### Clip `enemy_gale_sparrow`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2400/160: head.rot 0…1.5 (inOut), body.x 0…0.8 (inOut) | [[0,"rest"]] | {} |
| idle_look | 1600/100: head.rot -3…2 (inOut/out) | [[0,"rest"]] | {} |
| idle_hop | 800/100: body.y -10…0 (inOut/out/in), body.sy 0.94…1.05 (inOut/in/out), body.sx 0.96…1.05 (inOut/in/out) | [[0,"rest"]] | {} |
| move | 560/100: body.y -12…0 (inOut/out/in), body.sy 0.95…1.04 (inOut), body.sx 0.97…1.04 (inOut), body.rot 3…3 () | [[0,"rest"]] | {} |
| attack | 980/100: body.rot -5…5 (inOut/in/out), body.x -12…12 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[800,"rest"]] | {} |
| cast | 1100/100: body.y -14…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.12 (inOut/in/outBack), body.sy 0.88…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| hurt | 560/30: body.x -14…0 (out/inOut), body.rot -9…3 (out/inOut), body.sx 0.97…1.08 (out/inOut), body.sy 0.9…1.03 (out/inOut), head.rot -6…3 (inOut) | [[0,"hurt"],[470,"rest"]] | {} |
| hurt_heavy | 780/30: body.x -24…0 (out/inOut), body.rot -13…4 (out/inOut), body.sx 0.96…1.12 (out/inOut), body.sy 0.86…1.04 (out/inOut), head.rot -8…4 (inOut) | [[0,"hurt"],[690,"rest"]] | {} |
| ko | 900/40: body.sy 0.86…1.04 (inOut/out), body.sx 0.98…1.1 (inOut/out), body.x -10…0 (out/inOut) | [[0,"hurt"],[200,"ko"]] | {} |
| victory | 1400/120: body.y -26…0 (inOut/out/in), body.sy 0.92…1.06 (inOut), body.sx 0.95…1.07 (inOut), head.rot -3…3 (inOut) | [[0,"victory"]] | {} |
| guard | 600/100: body.sx 1…1.05 (inOut), body.sy 0.94…1 (inOut), body.x -6…0 (inOut) | [[0,"rest"]] | {} |
| stunned | 1200/100: body.rot -4…4 (inOut), head.rot -3…3 (inOut) | [[0,"hurt"]] | {} |
| buff | 900/100: body.y -12…0 (inOut/out), body.sy 0.94…1.05 (inOut), body.sx 0.96…1.05 (inOut) | [[0,"victory"],[800,"rest"]] | {} |
| dodge | 520/40: body.x -30…0 (inOut/out), body.y -10…0 (inOut/out), body.rot -6…0 (inOut/out) | [[0,"rest"]] | {} |
| g_shoot | 900/100: body.rot -3…3 (inOut/in/out), body.x -8…8 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[340,"attack"],[780,"rest"]] | {} |
| g_breath | 1000/100: body.rot -7…7 (inOut/in/out), body.x -6…6 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_charge | 1000/100: body.rot -6…6 (inOut/in/out), body.x -20…20 (inOut/in/out), body.sx 0.94…1.14 (inOut/in/outBack), body.sy 0.86…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_lash | 900/100: body.rot -10…10 (inOut/in/out), body.x -10…10 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[720,"rest"]] | {} |
| g_roar | 1000/100: body.rot -4…4 (inOut/in/out), body.x -4…4 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), body.y -4…0 (inOut), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[360,"attack"],[880,"rest"]] | {} |
| g_slam | 1100/100: body.y -18…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[600,"attack"],[1000,"rest"]] | {} |
| g_summon_ground | 1100/100: body.y -4…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_summon_sky | 1100/100: body.y -16…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.1 (inOut/in/outBack), body.sy 0.9…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_channel | 1200/100: body.y -8…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.08 (inOut/in/outBack), body.sy 0.92…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[430,"cast"],[1100,"rest"]] | {} |
| g_brace | 900/100: body.sx 1…1.08 (inOut/in/outBack), body.sy 0.92…1 (inOut/in/outBack), body.x -6…0 (inOut/in) | [[0,"rest"]] | {} |
| ultimate | 1600/100: body.y -20…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.16 (inOut/in/outBack), body.sy 0.84…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[820,"attack"],[1500,"rest"]] | {} |


#### Clip `enemy_lava_newt`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2400/160: head.rot 0…1.5 (inOut), body.x 0…0.8 (inOut) | [[0,"rest"]] | {} |
| idle_look | 1600/100: head.rot -3…2 (inOut/out) | [[0,"rest"]] | {} |
| idle_hop | 800/100: body.y -10…0 (inOut/out/in), body.sy 0.94…1.05 (inOut/in/out), body.sx 0.96…1.05 (inOut/in/out) | [[0,"rest"]] | {} |
| move | 560/100: body.y -12…0 (inOut/out/in), body.sy 0.95…1.04 (inOut), body.sx 0.97…1.04 (inOut), body.rot 3…3 () | [[0,"rest"]] | {} |
| attack | 980/100: body.rot -5…5 (inOut/in/out), body.x -12…12 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[800,"rest"]] | {} |
| cast | 1100/100: body.y -14…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.12 (inOut/in/outBack), body.sy 0.88…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| hurt | 560/30: body.x -14…0 (out/inOut), body.rot -9…3 (out/inOut), body.sx 0.97…1.08 (out/inOut), body.sy 0.9…1.03 (out/inOut), head.rot -6…3 (inOut) | [[0,"hurt"],[470,"rest"]] | {} |
| hurt_heavy | 780/30: body.x -24…0 (out/inOut), body.rot -13…4 (out/inOut), body.sx 0.96…1.12 (out/inOut), body.sy 0.86…1.04 (out/inOut), head.rot -8…4 (inOut) | [[0,"hurt"],[690,"rest"]] | {} |
| ko | 900/40: body.sy 0.86…1.04 (inOut/out), body.sx 0.98…1.1 (inOut/out), body.x -10…0 (out/inOut) | [[0,"hurt"],[200,"ko"]] | {} |
| victory | 1400/120: body.y -26…0 (inOut/out/in), body.sy 0.92…1.06 (inOut), body.sx 0.95…1.07 (inOut), head.rot -3…3 (inOut) | [[0,"victory"]] | {} |
| guard | 600/100: body.sx 1…1.05 (inOut), body.sy 0.94…1 (inOut), body.x -6…0 (inOut) | [[0,"rest"]] | {} |
| stunned | 1200/100: body.rot -4…4 (inOut), head.rot -3…3 (inOut) | [[0,"hurt"]] | {} |
| buff | 900/100: body.y -12…0 (inOut/out), body.sy 0.94…1.05 (inOut), body.sx 0.96…1.05 (inOut) | [[0,"victory"],[800,"rest"]] | {} |
| dodge | 520/40: body.x -30…0 (inOut/out), body.y -10…0 (inOut/out), body.rot -6…0 (inOut/out) | [[0,"rest"]] | {} |
| g_shoot | 900/100: body.rot -3…3 (inOut/in/out), body.x -8…8 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[340,"attack"],[780,"rest"]] | {} |
| g_breath | 1000/100: body.rot -7…7 (inOut/in/out), body.x -6…6 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_charge | 1000/100: body.rot -6…6 (inOut/in/out), body.x -20…20 (inOut/in/out), body.sx 0.94…1.14 (inOut/in/outBack), body.sy 0.86…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_lash | 900/100: body.rot -10…10 (inOut/in/out), body.x -10…10 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[720,"rest"]] | {} |
| g_roar | 1000/100: body.rot -4…4 (inOut/in/out), body.x -4…4 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), body.y -4…0 (inOut), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[360,"attack"],[880,"rest"]] | {} |
| g_slam | 1100/100: body.y -18…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[600,"attack"],[1000,"rest"]] | {} |
| g_summon_ground | 1100/100: body.y -4…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_summon_sky | 1100/100: body.y -16…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.1 (inOut/in/outBack), body.sy 0.9…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_channel | 1200/100: body.y -8…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.08 (inOut/in/outBack), body.sy 0.92…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[430,"cast"],[1100,"rest"]] | {} |
| g_brace | 900/100: body.sx 1…1.08 (inOut/in/outBack), body.sy 0.92…1 (inOut/in/outBack), body.x -6…0 (inOut/in) | [[0,"rest"]] | {} |
| ultimate | 1600/100: body.y -20…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.16 (inOut/in/outBack), body.sy 0.84…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[820,"attack"],[1500,"rest"]] | {} |


#### Clip `enemy_magma_drake`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2400/160: head.rot 0…1.5 (inOut), body.x 0…0.8 (inOut) | [[0,"rest"]] | {} |
| idle_look | 1600/100: head.rot -3…2 (inOut/out) | [[0,"rest"]] | {} |
| idle_hop | 800/100: body.y -10…0 (inOut/out/in), body.sy 0.94…1.05 (inOut/in/out), body.sx 0.96…1.05 (inOut/in/out) | [[0,"rest"]] | {} |
| move | 560/100: body.y -12…0 (inOut/out/in), body.sy 0.95…1.04 (inOut), body.sx 0.97…1.04 (inOut), body.rot 3…3 () | [[0,"rest"]] | {} |
| attack | 980/100: body.rot -5…5 (inOut/in/out), body.x -12…12 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[800,"rest"]] | {} |
| cast | 1100/100: body.y -14…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.12 (inOut/in/outBack), body.sy 0.88…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| hurt | 560/30: body.x -14…0 (out/inOut), body.rot -9…3 (out/inOut), body.sx 0.97…1.08 (out/inOut), body.sy 0.9…1.03 (out/inOut), head.rot -6…3 (inOut) | [[0,"hurt"],[470,"rest"]] | {} |
| hurt_heavy | 780/30: body.x -24…0 (out/inOut), body.rot -13…4 (out/inOut), body.sx 0.96…1.12 (out/inOut), body.sy 0.86…1.04 (out/inOut), head.rot -8…4 (inOut) | [[0,"hurt"],[690,"rest"]] | {} |
| ko | 900/40: body.sy 0.86…1.04 (inOut/out), body.sx 0.98…1.1 (inOut/out), body.x -10…0 (out/inOut) | [[0,"hurt"],[200,"ko"]] | {} |
| victory | 1400/120: body.y -26…0 (inOut/out/in), body.sy 0.92…1.06 (inOut), body.sx 0.95…1.07 (inOut), head.rot -3…3 (inOut) | [[0,"victory"]] | {} |
| guard | 600/100: body.sx 1…1.05 (inOut), body.sy 0.94…1 (inOut), body.x -6…0 (inOut) | [[0,"rest"]] | {} |
| stunned | 1200/100: body.rot -4…4 (inOut), head.rot -3…3 (inOut) | [[0,"hurt"]] | {} |
| buff | 900/100: body.y -12…0 (inOut/out), body.sy 0.94…1.05 (inOut), body.sx 0.96…1.05 (inOut) | [[0,"victory"],[800,"rest"]] | {} |
| dodge | 520/40: body.x -30…0 (inOut/out), body.y -10…0 (inOut/out), body.rot -6…0 (inOut/out) | [[0,"rest"]] | {} |
| g_shoot | 900/100: body.rot -3…3 (inOut/in/out), body.x -8…8 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[340,"attack"],[780,"rest"]] | {} |
| g_breath | 1000/100: body.rot -7…7 (inOut/in/out), body.x -6…6 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_charge | 1000/100: body.rot -6…6 (inOut/in/out), body.x -20…20 (inOut/in/out), body.sx 0.94…1.14 (inOut/in/outBack), body.sy 0.86…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_lash | 900/100: body.rot -10…10 (inOut/in/out), body.x -10…10 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[720,"rest"]] | {} |
| g_roar | 1000/100: body.rot -4…4 (inOut/in/out), body.x -4…4 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), body.y -4…0 (inOut), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[360,"attack"],[880,"rest"]] | {} |
| g_slam | 1100/100: body.y -18…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[600,"attack"],[1000,"rest"]] | {} |
| g_summon_ground | 1100/100: body.y -4…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_summon_sky | 1100/100: body.y -16…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.1 (inOut/in/outBack), body.sy 0.9…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_channel | 1200/100: body.y -8…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.08 (inOut/in/outBack), body.sy 0.92…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[430,"cast"],[1100,"rest"]] | {} |
| g_brace | 900/100: body.sx 1…1.08 (inOut/in/outBack), body.sy 0.92…1 (inOut/in/outBack), body.x -6…0 (inOut/in) | [[0,"rest"]] | {} |
| ultimate | 1600/100: body.y -20…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.16 (inOut/in/outBack), body.sy 0.84…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[820,"attack"],[1500,"rest"]] | {} |


#### Clip `enemy_magma_drake_p2`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2400/160: head.rot 0…1.5 (inOut), body.x 0…0.8 (inOut) | [[0,"rest"]] | {} |
| idle_look | 1600/100: head.rot -3…2 (inOut/out) | [[0,"rest"]] | {} |
| idle_hop | 800/100: body.y -10…0 (inOut/out/in), body.sy 0.94…1.05 (inOut/in/out), body.sx 0.96…1.05 (inOut/in/out) | [[0,"rest"]] | {} |
| move | 560/100: body.y -12…0 (inOut/out/in), body.sy 0.95…1.04 (inOut), body.sx 0.97…1.04 (inOut), body.rot 3…3 () | [[0,"rest"]] | {} |
| attack | 980/100: body.rot -5…5 (inOut/in/out), body.x -12…12 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[800,"rest"]] | {} |
| cast | 1100/100: body.y -14…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.12 (inOut/in/outBack), body.sy 0.88…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| hurt | 560/30: body.x -14…0 (out/inOut), body.rot -9…3 (out/inOut), body.sx 0.97…1.08 (out/inOut), body.sy 0.9…1.03 (out/inOut), head.rot -6…3 (inOut) | [[0,"hurt"],[470,"rest"]] | {} |
| hurt_heavy | 780/30: body.x -24…0 (out/inOut), body.rot -13…4 (out/inOut), body.sx 0.96…1.12 (out/inOut), body.sy 0.86…1.04 (out/inOut), head.rot -8…4 (inOut) | [[0,"hurt"],[690,"rest"]] | {} |
| ko | 900/40: body.sy 0.86…1.04 (inOut/out), body.sx 0.98…1.1 (inOut/out), body.x -10…0 (out/inOut) | [[0,"hurt"],[200,"ko"]] | {} |
| victory | 1400/120: body.y -26…0 (inOut/out/in), body.sy 0.92…1.06 (inOut), body.sx 0.95…1.07 (inOut), head.rot -3…3 (inOut) | [[0,"victory"]] | {} |
| guard | 600/100: body.sx 1…1.05 (inOut), body.sy 0.94…1 (inOut), body.x -6…0 (inOut) | [[0,"rest"]] | {} |
| stunned | 1200/100: body.rot -4…4 (inOut), head.rot -3…3 (inOut) | [[0,"hurt"]] | {} |
| buff | 900/100: body.y -12…0 (inOut/out), body.sy 0.94…1.05 (inOut), body.sx 0.96…1.05 (inOut) | [[0,"victory"],[800,"rest"]] | {} |
| dodge | 520/40: body.x -30…0 (inOut/out), body.y -10…0 (inOut/out), body.rot -6…0 (inOut/out) | [[0,"rest"]] | {} |
| g_shoot | 900/100: body.rot -3…3 (inOut/in/out), body.x -8…8 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[340,"attack"],[780,"rest"]] | {} |
| g_breath | 1000/100: body.rot -7…7 (inOut/in/out), body.x -6…6 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_charge | 1000/100: body.rot -6…6 (inOut/in/out), body.x -20…20 (inOut/in/out), body.sx 0.94…1.14 (inOut/in/outBack), body.sy 0.86…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_lash | 900/100: body.rot -10…10 (inOut/in/out), body.x -10…10 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[720,"rest"]] | {} |
| g_roar | 1000/100: body.rot -4…4 (inOut/in/out), body.x -4…4 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), body.y -4…0 (inOut), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[360,"attack"],[880,"rest"]] | {} |
| g_slam | 1100/100: body.y -18…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[600,"attack"],[1000,"rest"]] | {} |
| g_summon_ground | 1100/100: body.y -4…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_summon_sky | 1100/100: body.y -16…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.1 (inOut/in/outBack), body.sy 0.9…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_channel | 1200/100: body.y -8…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.08 (inOut/in/outBack), body.sy 0.92…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[430,"cast"],[1100,"rest"]] | {} |
| g_brace | 900/100: body.sx 1…1.08 (inOut/in/outBack), body.sy 0.92…1 (inOut/in/outBack), body.x -6…0 (inOut/in) | [[0,"rest"]] | {} |
| ultimate | 1600/100: body.y -20…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.16 (inOut/in/outBack), body.sy 0.84…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[820,"attack"],[1500,"rest"]] | {} |


#### Clip `enemy_mimic_forest`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2400/160: head.rot 0…1.5 (inOut), body.x 0…0.8 (inOut) | [[0,"rest"]] | {} |
| idle_look | 1600/100: head.rot -3…2 (inOut/out) | [[0,"rest"]] | {} |
| idle_hop | 800/100: body.y -10…0 (inOut/out/in), body.sy 0.94…1.05 (inOut/in/out), body.sx 0.96…1.05 (inOut/in/out) | [[0,"rest"]] | {} |
| move | 560/100: body.y -12…0 (inOut/out/in), body.sy 0.95…1.04 (inOut), body.sx 0.97…1.04 (inOut), body.rot 3…3 () | [[0,"rest"]] | {} |
| attack | 980/100: body.rot -5…5 (inOut/in/out), body.x -12…12 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[800,"rest"]] | {} |
| cast | 1100/100: body.y -14…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.12 (inOut/in/outBack), body.sy 0.88…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| hurt | 560/30: body.x -14…0 (out/inOut), body.rot -9…3 (out/inOut), body.sx 0.97…1.08 (out/inOut), body.sy 0.9…1.03 (out/inOut), head.rot -6…3 (inOut) | [[0,"hurt"],[470,"rest"]] | {} |
| hurt_heavy | 780/30: body.x -24…0 (out/inOut), body.rot -13…4 (out/inOut), body.sx 0.96…1.12 (out/inOut), body.sy 0.86…1.04 (out/inOut), head.rot -8…4 (inOut) | [[0,"hurt"],[690,"rest"]] | {} |
| ko | 900/40: body.sy 0.86…1.04 (inOut/out), body.sx 0.98…1.1 (inOut/out), body.x -10…0 (out/inOut) | [[0,"hurt"],[200,"ko"]] | {} |
| victory | 1400/120: body.y -26…0 (inOut/out/in), body.sy 0.92…1.06 (inOut), body.sx 0.95…1.07 (inOut), head.rot -3…3 (inOut) | [[0,"victory"]] | {} |
| guard | 600/100: body.sx 1…1.05 (inOut), body.sy 0.94…1 (inOut), body.x -6…0 (inOut) | [[0,"rest"]] | {} |
| stunned | 1200/100: body.rot -4…4 (inOut), head.rot -3…3 (inOut) | [[0,"hurt"]] | {} |
| buff | 900/100: body.y -12…0 (inOut/out), body.sy 0.94…1.05 (inOut), body.sx 0.96…1.05 (inOut) | [[0,"victory"],[800,"rest"]] | {} |
| dodge | 520/40: body.x -30…0 (inOut/out), body.y -10…0 (inOut/out), body.rot -6…0 (inOut/out) | [[0,"rest"]] | {} |
| g_shoot | 900/100: body.rot -3…3 (inOut/in/out), body.x -8…8 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[340,"attack"],[780,"rest"]] | {} |
| g_breath | 1000/100: body.rot -7…7 (inOut/in/out), body.x -6…6 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_charge | 1000/100: body.rot -6…6 (inOut/in/out), body.x -20…20 (inOut/in/out), body.sx 0.94…1.14 (inOut/in/outBack), body.sy 0.86…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_lash | 900/100: body.rot -10…10 (inOut/in/out), body.x -10…10 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[720,"rest"]] | {} |
| g_roar | 1000/100: body.rot -4…4 (inOut/in/out), body.x -4…4 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), body.y -4…0 (inOut), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[360,"attack"],[880,"rest"]] | {} |
| g_slam | 1100/100: body.y -18…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[600,"attack"],[1000,"rest"]] | {} |
| g_summon_ground | 1100/100: body.y -4…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_summon_sky | 1100/100: body.y -16…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.1 (inOut/in/outBack), body.sy 0.9…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_channel | 1200/100: body.y -8…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.08 (inOut/in/outBack), body.sy 0.92…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[430,"cast"],[1100,"rest"]] | {} |
| g_brace | 900/100: body.sx 1…1.08 (inOut/in/outBack), body.sy 0.92…1 (inOut/in/outBack), body.x -6…0 (inOut/in) | [[0,"rest"]] | {} |
| ultimate | 1600/100: body.y -20…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.16 (inOut/in/outBack), body.sy 0.84…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[820,"attack"],[1500,"rest"]] | {} |


#### Clip `enemy_mimic_mountain`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2400/160: head.rot 0…1.5 (inOut), body.x 0…0.8 (inOut) | [[0,"rest"]] | {} |
| idle_look | 1600/100: head.rot -3…2 (inOut/out) | [[0,"rest"]] | {} |
| idle_hop | 800/100: body.y -10…0 (inOut/out/in), body.sy 0.94…1.05 (inOut/in/out), body.sx 0.96…1.05 (inOut/in/out) | [[0,"rest"]] | {} |
| move | 560/100: body.y -12…0 (inOut/out/in), body.sy 0.95…1.04 (inOut), body.sx 0.97…1.04 (inOut), body.rot 3…3 () | [[0,"rest"]] | {} |
| attack | 980/100: body.rot -5…5 (inOut/in/out), body.x -12…12 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[800,"rest"]] | {} |
| cast | 1100/100: body.y -14…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.12 (inOut/in/outBack), body.sy 0.88…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| hurt | 560/30: body.x -14…0 (out/inOut), body.rot -9…3 (out/inOut), body.sx 0.97…1.08 (out/inOut), body.sy 0.9…1.03 (out/inOut), head.rot -6…3 (inOut) | [[0,"hurt"],[470,"rest"]] | {} |
| hurt_heavy | 780/30: body.x -24…0 (out/inOut), body.rot -13…4 (out/inOut), body.sx 0.96…1.12 (out/inOut), body.sy 0.86…1.04 (out/inOut), head.rot -8…4 (inOut) | [[0,"hurt"],[690,"rest"]] | {} |
| ko | 900/40: body.sy 0.86…1.04 (inOut/out), body.sx 0.98…1.1 (inOut/out), body.x -10…0 (out/inOut) | [[0,"hurt"],[200,"ko"]] | {} |
| victory | 1400/120: body.y -26…0 (inOut/out/in), body.sy 0.92…1.06 (inOut), body.sx 0.95…1.07 (inOut), head.rot -3…3 (inOut) | [[0,"victory"]] | {} |
| guard | 600/100: body.sx 1…1.05 (inOut), body.sy 0.94…1 (inOut), body.x -6…0 (inOut) | [[0,"rest"]] | {} |
| stunned | 1200/100: body.rot -4…4 (inOut), head.rot -3…3 (inOut) | [[0,"hurt"]] | {} |
| buff | 900/100: body.y -12…0 (inOut/out), body.sy 0.94…1.05 (inOut), body.sx 0.96…1.05 (inOut) | [[0,"victory"],[800,"rest"]] | {} |
| dodge | 520/40: body.x -30…0 (inOut/out), body.y -10…0 (inOut/out), body.rot -6…0 (inOut/out) | [[0,"rest"]] | {} |
| g_shoot | 900/100: body.rot -3…3 (inOut/in/out), body.x -8…8 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[340,"attack"],[780,"rest"]] | {} |
| g_breath | 1000/100: body.rot -7…7 (inOut/in/out), body.x -6…6 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_charge | 1000/100: body.rot -6…6 (inOut/in/out), body.x -20…20 (inOut/in/out), body.sx 0.94…1.14 (inOut/in/outBack), body.sy 0.86…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_lash | 900/100: body.rot -10…10 (inOut/in/out), body.x -10…10 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[720,"rest"]] | {} |
| g_roar | 1000/100: body.rot -4…4 (inOut/in/out), body.x -4…4 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), body.y -4…0 (inOut), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[360,"attack"],[880,"rest"]] | {} |
| g_slam | 1100/100: body.y -18…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[600,"attack"],[1000,"rest"]] | {} |
| g_summon_ground | 1100/100: body.y -4…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_summon_sky | 1100/100: body.y -16…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.1 (inOut/in/outBack), body.sy 0.9…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_channel | 1200/100: body.y -8…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.08 (inOut/in/outBack), body.sy 0.92…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[430,"cast"],[1100,"rest"]] | {} |
| g_brace | 900/100: body.sx 1…1.08 (inOut/in/outBack), body.sy 0.92…1 (inOut/in/outBack), body.x -6…0 (inOut/in) | [[0,"rest"]] | {} |
| ultimate | 1600/100: body.y -20…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.16 (inOut/in/outBack), body.sy 0.84…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[820,"attack"],[1500,"rest"]] | {} |


#### Clip `enemy_mossling`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2400/160: head.rot 0…1.5 (inOut), body.x 0…0.8 (inOut) | [[0,"rest"]] | {} |
| idle_look | 1600/100: head.rot -3…2 (inOut/out) | [[0,"rest"]] | {} |
| idle_hop | 800/100: body.y -10…0 (inOut/out/in), body.sy 0.94…1.05 (inOut/in/out), body.sx 0.96…1.05 (inOut/in/out) | [[0,"rest"]] | {} |
| move | 560/100: body.y -12…0 (inOut/out/in), body.sy 0.95…1.04 (inOut), body.sx 0.97…1.04 (inOut), body.rot 3…3 () | [[0,"rest"]] | {} |
| attack | 980/100: body.rot -5…5 (inOut/in/out), body.x -12…12 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[800,"rest"]] | {} |
| cast | 1100/100: body.y -14…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.12 (inOut/in/outBack), body.sy 0.88…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| hurt | 560/30: body.x -14…0 (out/inOut), body.rot -9…3 (out/inOut), body.sx 0.97…1.08 (out/inOut), body.sy 0.9…1.03 (out/inOut), head.rot -6…3 (inOut) | [[0,"hurt"],[470,"rest"]] | {} |
| hurt_heavy | 780/30: body.x -24…0 (out/inOut), body.rot -13…4 (out/inOut), body.sx 0.96…1.12 (out/inOut), body.sy 0.86…1.04 (out/inOut), head.rot -8…4 (inOut) | [[0,"hurt"],[690,"rest"]] | {} |
| ko | 900/40: body.sy 0.86…1.04 (inOut/out), body.sx 0.98…1.1 (inOut/out), body.x -10…0 (out/inOut) | [[0,"hurt"],[200,"ko"]] | {} |
| victory | 1400/120: body.y -26…0 (inOut/out/in), body.sy 0.92…1.06 (inOut), body.sx 0.95…1.07 (inOut), head.rot -3…3 (inOut) | [[0,"victory"]] | {} |
| guard | 600/100: body.sx 1…1.05 (inOut), body.sy 0.94…1 (inOut), body.x -6…0 (inOut) | [[0,"rest"]] | {} |
| stunned | 1200/100: body.rot -4…4 (inOut), head.rot -3…3 (inOut) | [[0,"hurt"]] | {} |
| buff | 900/100: body.y -12…0 (inOut/out), body.sy 0.94…1.05 (inOut), body.sx 0.96…1.05 (inOut) | [[0,"victory"],[800,"rest"]] | {} |
| dodge | 520/40: body.x -30…0 (inOut/out), body.y -10…0 (inOut/out), body.rot -6…0 (inOut/out) | [[0,"rest"]] | {} |
| g_shoot | 900/100: body.rot -3…3 (inOut/in/out), body.x -8…8 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[340,"attack"],[780,"rest"]] | {} |
| g_breath | 1000/100: body.rot -7…7 (inOut/in/out), body.x -6…6 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_charge | 1000/100: body.rot -6…6 (inOut/in/out), body.x -20…20 (inOut/in/out), body.sx 0.94…1.14 (inOut/in/outBack), body.sy 0.86…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_lash | 900/100: body.rot -10…10 (inOut/in/out), body.x -10…10 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[720,"rest"]] | {} |
| g_roar | 1000/100: body.rot -4…4 (inOut/in/out), body.x -4…4 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), body.y -4…0 (inOut), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[360,"attack"],[880,"rest"]] | {} |
| g_slam | 1100/100: body.y -18…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[600,"attack"],[1000,"rest"]] | {} |
| g_summon_ground | 1100/100: body.y -4…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_summon_sky | 1100/100: body.y -16…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.1 (inOut/in/outBack), body.sy 0.9…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_channel | 1200/100: body.y -8…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.08 (inOut/in/outBack), body.sy 0.92…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[430,"cast"],[1100,"rest"]] | {} |
| g_brace | 900/100: body.sx 1…1.08 (inOut/in/outBack), body.sy 0.92…1 (inOut/in/outBack), body.x -6…0 (inOut/in) | [[0,"rest"]] | {} |
| ultimate | 1600/100: body.y -20…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.16 (inOut/in/outBack), body.sy 0.84…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[820,"attack"],[1500,"rest"]] | {} |


#### Clip `enemy_old_treant`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2400/160: head.rot 0…1.5 (inOut), body.x 0…0.8 (inOut) | [[0,"rest"]] | {} |
| idle_look | 1600/100: head.rot -3…2 (inOut/out) | [[0,"rest"]] | {} |
| idle_hop | 800/100: body.y -10…0 (inOut/out/in), body.sy 0.94…1.05 (inOut/in/out), body.sx 0.96…1.05 (inOut/in/out) | [[0,"rest"]] | {} |
| move | 560/100: body.y -12…0 (inOut/out/in), body.sy 0.95…1.04 (inOut), body.sx 0.97…1.04 (inOut), body.rot 3…3 () | [[0,"rest"]] | {} |
| attack | 980/100: body.rot -5…5 (inOut/in/out), body.x -12…12 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[800,"rest"]] | {} |
| cast | 1100/100: body.y -14…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.12 (inOut/in/outBack), body.sy 0.88…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| hurt | 560/30: body.x -14…0 (out/inOut), body.rot -9…3 (out/inOut), body.sx 0.97…1.08 (out/inOut), body.sy 0.9…1.03 (out/inOut), head.rot -6…3 (inOut) | [[0,"hurt"],[470,"rest"]] | {} |
| hurt_heavy | 780/30: body.x -24…0 (out/inOut), body.rot -13…4 (out/inOut), body.sx 0.96…1.12 (out/inOut), body.sy 0.86…1.04 (out/inOut), head.rot -8…4 (inOut) | [[0,"hurt"],[690,"rest"]] | {} |
| ko | 900/40: body.sy 0.86…1.04 (inOut/out), body.sx 0.98…1.1 (inOut/out), body.x -10…0 (out/inOut) | [[0,"hurt"],[200,"ko"]] | {} |
| victory | 1400/120: body.y -26…0 (inOut/out/in), body.sy 0.92…1.06 (inOut), body.sx 0.95…1.07 (inOut), head.rot -3…3 (inOut) | [[0,"victory"]] | {} |
| guard | 600/100: body.sx 1…1.05 (inOut), body.sy 0.94…1 (inOut), body.x -6…0 (inOut) | [[0,"rest"]] | {} |
| stunned | 1200/100: body.rot -4…4 (inOut), head.rot -3…3 (inOut) | [[0,"hurt"]] | {} |
| buff | 900/100: body.y -12…0 (inOut/out), body.sy 0.94…1.05 (inOut), body.sx 0.96…1.05 (inOut) | [[0,"victory"],[800,"rest"]] | {} |
| dodge | 520/40: body.x -30…0 (inOut/out), body.y -10…0 (inOut/out), body.rot -6…0 (inOut/out) | [[0,"rest"]] | {} |
| g_shoot | 900/100: body.rot -3…3 (inOut/in/out), body.x -8…8 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[340,"attack"],[780,"rest"]] | {} |
| g_breath | 1000/100: body.rot -7…7 (inOut/in/out), body.x -6…6 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_charge | 1000/100: body.rot -6…6 (inOut/in/out), body.x -20…20 (inOut/in/out), body.sx 0.94…1.14 (inOut/in/outBack), body.sy 0.86…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_lash | 900/100: body.rot -10…10 (inOut/in/out), body.x -10…10 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[720,"rest"]] | {} |
| g_roar | 1000/100: body.rot -4…4 (inOut/in/out), body.x -4…4 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), body.y -4…0 (inOut), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[360,"attack"],[880,"rest"]] | {} |
| g_slam | 1100/100: body.y -18…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[600,"attack"],[1000,"rest"]] | {} |
| g_summon_ground | 1100/100: body.y -4…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_summon_sky | 1100/100: body.y -16…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.1 (inOut/in/outBack), body.sy 0.9…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_channel | 1200/100: body.y -8…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.08 (inOut/in/outBack), body.sy 0.92…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[430,"cast"],[1100,"rest"]] | {} |
| g_brace | 900/100: body.sx 1…1.08 (inOut/in/outBack), body.sy 0.92…1 (inOut/in/outBack), body.x -6…0 (inOut/in) | [[0,"rest"]] | {} |
| ultimate | 1600/100: body.y -20…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.16 (inOut/in/outBack), body.sy 0.84…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[820,"attack"],[1500,"rest"]] | {} |


#### Clip `enemy_old_treant_p2`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2400/160: head.rot 0…1.5 (inOut), body.x 0…0.8 (inOut) | [[0,"rest"]] | {} |
| idle_look | 1600/100: head.rot -3…2 (inOut/out) | [[0,"rest"]] | {} |
| idle_hop | 800/100: body.y -10…0 (inOut/out/in), body.sy 0.94…1.05 (inOut/in/out), body.sx 0.96…1.05 (inOut/in/out) | [[0,"rest"]] | {} |
| move | 560/100: body.y -12…0 (inOut/out/in), body.sy 0.95…1.04 (inOut), body.sx 0.97…1.04 (inOut), body.rot 3…3 () | [[0,"rest"]] | {} |
| attack | 980/100: body.rot -5…5 (inOut/in/out), body.x -12…12 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[800,"rest"]] | {} |
| cast | 1100/100: body.y -14…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.12 (inOut/in/outBack), body.sy 0.88…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| hurt | 560/30: body.x -14…0 (out/inOut), body.rot -9…3 (out/inOut), body.sx 0.97…1.08 (out/inOut), body.sy 0.9…1.03 (out/inOut), head.rot -6…3 (inOut) | [[0,"hurt"],[470,"rest"]] | {} |
| hurt_heavy | 780/30: body.x -24…0 (out/inOut), body.rot -13…4 (out/inOut), body.sx 0.96…1.12 (out/inOut), body.sy 0.86…1.04 (out/inOut), head.rot -8…4 (inOut) | [[0,"hurt"],[690,"rest"]] | {} |
| ko | 900/40: body.sy 0.86…1.04 (inOut/out), body.sx 0.98…1.1 (inOut/out), body.x -10…0 (out/inOut) | [[0,"hurt"],[200,"ko"]] | {} |
| victory | 1400/120: body.y -26…0 (inOut/out/in), body.sy 0.92…1.06 (inOut), body.sx 0.95…1.07 (inOut), head.rot -3…3 (inOut) | [[0,"victory"]] | {} |
| guard | 600/100: body.sx 1…1.05 (inOut), body.sy 0.94…1 (inOut), body.x -6…0 (inOut) | [[0,"rest"]] | {} |
| stunned | 1200/100: body.rot -4…4 (inOut), head.rot -3…3 (inOut) | [[0,"hurt"]] | {} |
| buff | 900/100: body.y -12…0 (inOut/out), body.sy 0.94…1.05 (inOut), body.sx 0.96…1.05 (inOut) | [[0,"victory"],[800,"rest"]] | {} |
| dodge | 520/40: body.x -30…0 (inOut/out), body.y -10…0 (inOut/out), body.rot -6…0 (inOut/out) | [[0,"rest"]] | {} |
| g_shoot | 900/100: body.rot -3…3 (inOut/in/out), body.x -8…8 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[340,"attack"],[780,"rest"]] | {} |
| g_breath | 1000/100: body.rot -7…7 (inOut/in/out), body.x -6…6 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_charge | 1000/100: body.rot -6…6 (inOut/in/out), body.x -20…20 (inOut/in/out), body.sx 0.94…1.14 (inOut/in/outBack), body.sy 0.86…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_lash | 900/100: body.rot -10…10 (inOut/in/out), body.x -10…10 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[720,"rest"]] | {} |
| g_roar | 1000/100: body.rot -4…4 (inOut/in/out), body.x -4…4 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), body.y -4…0 (inOut), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[360,"attack"],[880,"rest"]] | {} |
| g_slam | 1100/100: body.y -18…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[600,"attack"],[1000,"rest"]] | {} |
| g_summon_ground | 1100/100: body.y -4…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_summon_sky | 1100/100: body.y -16…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.1 (inOut/in/outBack), body.sy 0.9…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_channel | 1200/100: body.y -8…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.08 (inOut/in/outBack), body.sy 0.92…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[430,"cast"],[1100,"rest"]] | {} |
| g_brace | 900/100: body.sx 1…1.08 (inOut/in/outBack), body.sy 0.92…1 (inOut/in/outBack), body.x -6…0 (inOut/in) | [[0,"rest"]] | {} |
| ultimate | 1600/100: body.y -20…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.16 (inOut/in/outBack), body.sy 0.84…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[820,"attack"],[1500,"rest"]] | {} |


#### Clip `enemy_ore_golem`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2400/160: head.rot 0…1.5 (inOut), body.x 0…0.8 (inOut) | [[0,"rest"]] | {} |
| idle_look | 1600/100: head.rot -3…2 (inOut/out) | [[0,"rest"]] | {} |
| idle_hop | 800/100: body.y -10…0 (inOut/out/in), body.sy 0.94…1.05 (inOut/in/out), body.sx 0.96…1.05 (inOut/in/out) | [[0,"rest"]] | {} |
| move | 560/100: body.y -12…0 (inOut/out/in), body.sy 0.95…1.04 (inOut), body.sx 0.97…1.04 (inOut), body.rot 3…3 () | [[0,"rest"]] | {} |
| attack | 980/100: body.rot -5…5 (inOut/in/out), body.x -12…12 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[800,"rest"]] | {} |
| cast | 1100/100: body.y -14…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.12 (inOut/in/outBack), body.sy 0.88…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| hurt | 560/30: body.x -14…0 (out/inOut), body.rot -9…3 (out/inOut), body.sx 0.97…1.08 (out/inOut), body.sy 0.9…1.03 (out/inOut), head.rot -6…3 (inOut) | [[0,"hurt"],[470,"rest"]] | {} |
| hurt_heavy | 780/30: body.x -24…0 (out/inOut), body.rot -13…4 (out/inOut), body.sx 0.96…1.12 (out/inOut), body.sy 0.86…1.04 (out/inOut), head.rot -8…4 (inOut) | [[0,"hurt"],[690,"rest"]] | {} |
| ko | 900/40: body.sy 0.86…1.04 (inOut/out), body.sx 0.98…1.1 (inOut/out), body.x -10…0 (out/inOut) | [[0,"hurt"],[200,"ko"]] | {} |
| victory | 1400/120: body.y -26…0 (inOut/out/in), body.sy 0.92…1.06 (inOut), body.sx 0.95…1.07 (inOut), head.rot -3…3 (inOut) | [[0,"victory"]] | {} |
| guard | 600/100: body.sx 1…1.05 (inOut), body.sy 0.94…1 (inOut), body.x -6…0 (inOut) | [[0,"rest"]] | {} |
| stunned | 1200/100: body.rot -4…4 (inOut), head.rot -3…3 (inOut) | [[0,"hurt"]] | {} |
| buff | 900/100: body.y -12…0 (inOut/out), body.sy 0.94…1.05 (inOut), body.sx 0.96…1.05 (inOut) | [[0,"victory"],[800,"rest"]] | {} |
| dodge | 520/40: body.x -30…0 (inOut/out), body.y -10…0 (inOut/out), body.rot -6…0 (inOut/out) | [[0,"rest"]] | {} |
| g_shoot | 900/100: body.rot -3…3 (inOut/in/out), body.x -8…8 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[340,"attack"],[780,"rest"]] | {} |
| g_breath | 1000/100: body.rot -7…7 (inOut/in/out), body.x -6…6 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_charge | 1000/100: body.rot -6…6 (inOut/in/out), body.x -20…20 (inOut/in/out), body.sx 0.94…1.14 (inOut/in/outBack), body.sy 0.86…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_lash | 900/100: body.rot -10…10 (inOut/in/out), body.x -10…10 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[720,"rest"]] | {} |
| g_roar | 1000/100: body.rot -4…4 (inOut/in/out), body.x -4…4 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), body.y -4…0 (inOut), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[360,"attack"],[880,"rest"]] | {} |
| g_slam | 1100/100: body.y -18…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[600,"attack"],[1000,"rest"]] | {} |
| g_summon_ground | 1100/100: body.y -4…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_summon_sky | 1100/100: body.y -16…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.1 (inOut/in/outBack), body.sy 0.9…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_channel | 1200/100: body.y -8…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.08 (inOut/in/outBack), body.sy 0.92…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[430,"cast"],[1100,"rest"]] | {} |
| g_brace | 900/100: body.sx 1…1.08 (inOut/in/outBack), body.sy 0.92…1 (inOut/in/outBack), body.x -6…0 (inOut/in) | [[0,"rest"]] | {} |
| ultimate | 1600/100: body.y -20…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.16 (inOut/in/outBack), body.sy 0.84…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[820,"attack"],[1500,"rest"]] | {} |


#### Clip `enemy_rock_beetle`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2400/160: head.rot 0…1.5 (inOut), body.x 0…0.8 (inOut) | [[0,"rest"]] | {} |
| idle_look | 1600/100: head.rot -3…2 (inOut/out) | [[0,"rest"]] | {} |
| idle_hop | 800/100: body.y -10…0 (inOut/out/in), body.sy 0.94…1.05 (inOut/in/out), body.sx 0.96…1.05 (inOut/in/out) | [[0,"rest"]] | {} |
| move | 560/100: body.y -12…0 (inOut/out/in), body.sy 0.95…1.04 (inOut), body.sx 0.97…1.04 (inOut), body.rot 3…3 () | [[0,"rest"]] | {} |
| attack | 980/100: body.rot -5…5 (inOut/in/out), body.x -12…12 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[800,"rest"]] | {} |
| cast | 1100/100: body.y -14…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.12 (inOut/in/outBack), body.sy 0.88…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| hurt | 560/30: body.x -14…0 (out/inOut), body.rot -9…3 (out/inOut), body.sx 0.97…1.08 (out/inOut), body.sy 0.9…1.03 (out/inOut), head.rot -6…3 (inOut) | [[0,"hurt"],[470,"rest"]] | {} |
| hurt_heavy | 780/30: body.x -24…0 (out/inOut), body.rot -13…4 (out/inOut), body.sx 0.96…1.12 (out/inOut), body.sy 0.86…1.04 (out/inOut), head.rot -8…4 (inOut) | [[0,"hurt"],[690,"rest"]] | {} |
| ko | 900/40: body.sy 0.86…1.04 (inOut/out), body.sx 0.98…1.1 (inOut/out), body.x -10…0 (out/inOut) | [[0,"hurt"],[200,"ko"]] | {} |
| victory | 1400/120: body.y -26…0 (inOut/out/in), body.sy 0.92…1.06 (inOut), body.sx 0.95…1.07 (inOut), head.rot -3…3 (inOut) | [[0,"victory"]] | {} |
| guard | 600/100: body.sx 1…1.05 (inOut), body.sy 0.94…1 (inOut), body.x -6…0 (inOut) | [[0,"rest"]] | {} |
| stunned | 1200/100: body.rot -4…4 (inOut), head.rot -3…3 (inOut) | [[0,"hurt"]] | {} |
| buff | 900/100: body.y -12…0 (inOut/out), body.sy 0.94…1.05 (inOut), body.sx 0.96…1.05 (inOut) | [[0,"victory"],[800,"rest"]] | {} |
| dodge | 520/40: body.x -30…0 (inOut/out), body.y -10…0 (inOut/out), body.rot -6…0 (inOut/out) | [[0,"rest"]] | {} |
| g_shoot | 900/100: body.rot -3…3 (inOut/in/out), body.x -8…8 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[340,"attack"],[780,"rest"]] | {} |
| g_breath | 1000/100: body.rot -7…7 (inOut/in/out), body.x -6…6 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_charge | 1000/100: body.rot -6…6 (inOut/in/out), body.x -20…20 (inOut/in/out), body.sx 0.94…1.14 (inOut/in/outBack), body.sy 0.86…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_lash | 900/100: body.rot -10…10 (inOut/in/out), body.x -10…10 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[720,"rest"]] | {} |
| g_roar | 1000/100: body.rot -4…4 (inOut/in/out), body.x -4…4 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), body.y -4…0 (inOut), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[360,"attack"],[880,"rest"]] | {} |
| g_slam | 1100/100: body.y -18…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[600,"attack"],[1000,"rest"]] | {} |
| g_summon_ground | 1100/100: body.y -4…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_summon_sky | 1100/100: body.y -16…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.1 (inOut/in/outBack), body.sy 0.9…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_channel | 1200/100: body.y -8…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.08 (inOut/in/outBack), body.sy 0.92…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[430,"cast"],[1100,"rest"]] | {} |
| g_brace | 900/100: body.sx 1…1.08 (inOut/in/outBack), body.sy 0.92…1 (inOut/in/outBack), body.x -6…0 (inOut/in) | [[0,"rest"]] | {} |
| ultimate | 1600/100: body.y -20…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.16 (inOut/in/outBack), body.sy 0.84…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[820,"attack"],[1500,"rest"]] | {} |


#### Clip `enemy_rune_wisp`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2400/160: head.rot 0…1.5 (inOut), body.x 0…0.8 (inOut) | [[0,"rest"]] | {} |
| idle_look | 1600/100: head.rot -3…2 (inOut/out) | [[0,"rest"]] | {} |
| idle_hop | 800/100: body.y -10…0 (inOut/out/in), body.sy 0.94…1.05 (inOut/in/out), body.sx 0.96…1.05 (inOut/in/out) | [[0,"rest"]] | {} |
| move | 560/100: body.y -12…0 (inOut/out/in), body.sy 0.95…1.04 (inOut), body.sx 0.97…1.04 (inOut), body.rot 3…3 () | [[0,"rest"]] | {} |
| attack | 980/100: body.rot -5…5 (inOut/in/out), body.x -12…12 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[800,"rest"]] | {} |
| cast | 1100/100: body.y -14…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.12 (inOut/in/outBack), body.sy 0.88…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| hurt | 560/30: body.x -14…0 (out/inOut), body.rot -9…3 (out/inOut), body.sx 0.97…1.08 (out/inOut), body.sy 0.9…1.03 (out/inOut), head.rot -6…3 (inOut) | [[0,"hurt"],[470,"rest"]] | {} |
| hurt_heavy | 780/30: body.x -24…0 (out/inOut), body.rot -13…4 (out/inOut), body.sx 0.96…1.12 (out/inOut), body.sy 0.86…1.04 (out/inOut), head.rot -8…4 (inOut) | [[0,"hurt"],[690,"rest"]] | {} |
| ko | 900/40: body.sy 0.86…1.04 (inOut/out), body.sx 0.98…1.1 (inOut/out), body.x -10…0 (out/inOut) | [[0,"hurt"],[200,"ko"]] | {} |
| victory | 1400/120: body.y -26…0 (inOut/out/in), body.sy 0.92…1.06 (inOut), body.sx 0.95…1.07 (inOut), head.rot -3…3 (inOut) | [[0,"victory"]] | {} |
| guard | 600/100: body.sx 1…1.05 (inOut), body.sy 0.94…1 (inOut), body.x -6…0 (inOut) | [[0,"rest"]] | {} |
| stunned | 1200/100: body.rot -4…4 (inOut), head.rot -3…3 (inOut) | [[0,"hurt"]] | {} |
| buff | 900/100: body.y -12…0 (inOut/out), body.sy 0.94…1.05 (inOut), body.sx 0.96…1.05 (inOut) | [[0,"victory"],[800,"rest"]] | {} |
| dodge | 520/40: body.x -30…0 (inOut/out), body.y -10…0 (inOut/out), body.rot -6…0 (inOut/out) | [[0,"rest"]] | {} |
| g_shoot | 900/100: body.rot -3…3 (inOut/in/out), body.x -8…8 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[340,"attack"],[780,"rest"]] | {} |
| g_breath | 1000/100: body.rot -7…7 (inOut/in/out), body.x -6…6 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_charge | 1000/100: body.rot -6…6 (inOut/in/out), body.x -20…20 (inOut/in/out), body.sx 0.94…1.14 (inOut/in/outBack), body.sy 0.86…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_lash | 900/100: body.rot -10…10 (inOut/in/out), body.x -10…10 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[720,"rest"]] | {} |
| g_roar | 1000/100: body.rot -4…4 (inOut/in/out), body.x -4…4 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), body.y -4…0 (inOut), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[360,"attack"],[880,"rest"]] | {} |
| g_slam | 1100/100: body.y -18…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[600,"attack"],[1000,"rest"]] | {} |
| g_summon_ground | 1100/100: body.y -4…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_summon_sky | 1100/100: body.y -16…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.1 (inOut/in/outBack), body.sy 0.9…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_channel | 1200/100: body.y -8…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.08 (inOut/in/outBack), body.sy 0.92…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[430,"cast"],[1100,"rest"]] | {} |
| g_brace | 900/100: body.sx 1…1.08 (inOut/in/outBack), body.sy 0.92…1 (inOut/in/outBack), body.x -6…0 (inOut/in) | [[0,"rest"]] | {} |
| ultimate | 1600/100: body.y -20…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.16 (inOut/in/outBack), body.sy 0.84…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[820,"attack"],[1500,"rest"]] | {} |


#### Clip `enemy_shadow_priest`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2400/160: head.rot 0…1.5 (inOut), body.x 0…0.8 (inOut) | [[0,"rest"]] | {} |
| idle_look | 1600/100: head.rot -3…2 (inOut/out) | [[0,"rest"]] | {} |
| idle_hop | 800/100: body.y -10…0 (inOut/out/in), body.sy 0.94…1.05 (inOut/in/out), body.sx 0.96…1.05 (inOut/in/out) | [[0,"rest"]] | {} |
| move | 560/100: body.y -12…0 (inOut/out/in), body.sy 0.95…1.04 (inOut), body.sx 0.97…1.04 (inOut), body.rot 3…3 () | [[0,"rest"]] | {} |
| attack | 980/100: body.rot -5…5 (inOut/in/out), body.x -12…12 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[800,"rest"]] | {} |
| cast | 1100/100: body.y -14…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.12 (inOut/in/outBack), body.sy 0.88…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| hurt | 560/30: body.x -14…0 (out/inOut), body.rot -9…3 (out/inOut), body.sx 0.97…1.08 (out/inOut), body.sy 0.9…1.03 (out/inOut), head.rot -6…3 (inOut) | [[0,"hurt"],[470,"rest"]] | {} |
| hurt_heavy | 780/30: body.x -24…0 (out/inOut), body.rot -13…4 (out/inOut), body.sx 0.96…1.12 (out/inOut), body.sy 0.86…1.04 (out/inOut), head.rot -8…4 (inOut) | [[0,"hurt"],[690,"rest"]] | {} |
| ko | 900/40: body.sy 0.86…1.04 (inOut/out), body.sx 0.98…1.1 (inOut/out), body.x -10…0 (out/inOut) | [[0,"hurt"],[200,"ko"]] | {} |
| victory | 1400/120: body.y -26…0 (inOut/out/in), body.sy 0.92…1.06 (inOut), body.sx 0.95…1.07 (inOut), head.rot -3…3 (inOut) | [[0,"victory"]] | {} |
| guard | 600/100: body.sx 1…1.05 (inOut), body.sy 0.94…1 (inOut), body.x -6…0 (inOut) | [[0,"rest"]] | {} |
| stunned | 1200/100: body.rot -4…4 (inOut), head.rot -3…3 (inOut) | [[0,"hurt"]] | {} |
| buff | 900/100: body.y -12…0 (inOut/out), body.sy 0.94…1.05 (inOut), body.sx 0.96…1.05 (inOut) | [[0,"victory"],[800,"rest"]] | {} |
| dodge | 520/40: body.x -30…0 (inOut/out), body.y -10…0 (inOut/out), body.rot -6…0 (inOut/out) | [[0,"rest"]] | {} |
| g_shoot | 900/100: body.rot -3…3 (inOut/in/out), body.x -8…8 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[340,"attack"],[780,"rest"]] | {} |
| g_breath | 1000/100: body.rot -7…7 (inOut/in/out), body.x -6…6 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_charge | 1000/100: body.rot -6…6 (inOut/in/out), body.x -20…20 (inOut/in/out), body.sx 0.94…1.14 (inOut/in/outBack), body.sy 0.86…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_lash | 900/100: body.rot -10…10 (inOut/in/out), body.x -10…10 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[720,"rest"]] | {} |
| g_roar | 1000/100: body.rot -4…4 (inOut/in/out), body.x -4…4 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), body.y -4…0 (inOut), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[360,"attack"],[880,"rest"]] | {} |
| g_slam | 1100/100: body.y -18…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[600,"attack"],[1000,"rest"]] | {} |
| g_summon_ground | 1100/100: body.y -4…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_summon_sky | 1100/100: body.y -16…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.1 (inOut/in/outBack), body.sy 0.9…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_channel | 1200/100: body.y -8…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.08 (inOut/in/outBack), body.sy 0.92…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[430,"cast"],[1100,"rest"]] | {} |
| g_brace | 900/100: body.sx 1…1.08 (inOut/in/outBack), body.sy 0.92…1 (inOut/in/outBack), body.x -6…0 (inOut/in) | [[0,"rest"]] | {} |
| ultimate | 1600/100: body.y -20…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.16 (inOut/in/outBack), body.sy 0.84…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[820,"attack"],[1500,"rest"]] | {} |


#### Clip `enemy_snow_goat`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2400/160: head.rot 0…1.5 (inOut), body.x 0…0.8 (inOut) | [[0,"rest"]] | {} |
| idle_look | 1600/100: head.rot -3…2 (inOut/out) | [[0,"rest"]] | {} |
| idle_hop | 800/100: body.y -10…0 (inOut/out/in), body.sy 0.94…1.05 (inOut/in/out), body.sx 0.96…1.05 (inOut/in/out) | [[0,"rest"]] | {} |
| move | 560/100: body.y -12…0 (inOut/out/in), body.sy 0.95…1.04 (inOut), body.sx 0.97…1.04 (inOut), body.rot 3…3 () | [[0,"rest"]] | {} |
| attack | 980/100: body.rot -5…5 (inOut/in/out), body.x -12…12 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[800,"rest"]] | {} |
| cast | 1100/100: body.y -14…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.12 (inOut/in/outBack), body.sy 0.88…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| hurt | 560/30: body.x -14…0 (out/inOut), body.rot -9…3 (out/inOut), body.sx 0.97…1.08 (out/inOut), body.sy 0.9…1.03 (out/inOut), head.rot -6…3 (inOut) | [[0,"hurt"],[470,"rest"]] | {} |
| hurt_heavy | 780/30: body.x -24…0 (out/inOut), body.rot -13…4 (out/inOut), body.sx 0.96…1.12 (out/inOut), body.sy 0.86…1.04 (out/inOut), head.rot -8…4 (inOut) | [[0,"hurt"],[690,"rest"]] | {} |
| ko | 900/40: body.sy 0.86…1.04 (inOut/out), body.sx 0.98…1.1 (inOut/out), body.x -10…0 (out/inOut) | [[0,"hurt"],[200,"ko"]] | {} |
| victory | 1400/120: body.y -26…0 (inOut/out/in), body.sy 0.92…1.06 (inOut), body.sx 0.95…1.07 (inOut), head.rot -3…3 (inOut) | [[0,"victory"]] | {} |
| guard | 600/100: body.sx 1…1.05 (inOut), body.sy 0.94…1 (inOut), body.x -6…0 (inOut) | [[0,"rest"]] | {} |
| stunned | 1200/100: body.rot -4…4 (inOut), head.rot -3…3 (inOut) | [[0,"hurt"]] | {} |
| buff | 900/100: body.y -12…0 (inOut/out), body.sy 0.94…1.05 (inOut), body.sx 0.96…1.05 (inOut) | [[0,"victory"],[800,"rest"]] | {} |
| dodge | 520/40: body.x -30…0 (inOut/out), body.y -10…0 (inOut/out), body.rot -6…0 (inOut/out) | [[0,"rest"]] | {} |
| g_shoot | 900/100: body.rot -3…3 (inOut/in/out), body.x -8…8 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[340,"attack"],[780,"rest"]] | {} |
| g_breath | 1000/100: body.rot -7…7 (inOut/in/out), body.x -6…6 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_charge | 1000/100: body.rot -6…6 (inOut/in/out), body.x -20…20 (inOut/in/out), body.sx 0.94…1.14 (inOut/in/outBack), body.sy 0.86…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_lash | 900/100: body.rot -10…10 (inOut/in/out), body.x -10…10 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[720,"rest"]] | {} |
| g_roar | 1000/100: body.rot -4…4 (inOut/in/out), body.x -4…4 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), body.y -4…0 (inOut), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[360,"attack"],[880,"rest"]] | {} |
| g_slam | 1100/100: body.y -18…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[600,"attack"],[1000,"rest"]] | {} |
| g_summon_ground | 1100/100: body.y -4…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_summon_sky | 1100/100: body.y -16…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.1 (inOut/in/outBack), body.sy 0.9…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_channel | 1200/100: body.y -8…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.08 (inOut/in/outBack), body.sy 0.92…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[430,"cast"],[1100,"rest"]] | {} |
| g_brace | 900/100: body.sx 1…1.08 (inOut/in/outBack), body.sy 0.92…1 (inOut/in/outBack), body.x -6…0 (inOut/in) | [[0,"rest"]] | {} |
| ultimate | 1600/100: body.y -20…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.16 (inOut/in/outBack), body.sy 0.84…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[820,"attack"],[1500,"rest"]] | {} |


#### Clip `enemy_stone_sentinel`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2400/160: head.rot 0…1.5 (inOut), body.x 0…0.8 (inOut) | [[0,"rest"]] | {} |
| idle_look | 1600/100: head.rot -3…2 (inOut/out) | [[0,"rest"]] | {} |
| idle_hop | 800/100: body.y -10…0 (inOut/out/in), body.sy 0.94…1.05 (inOut/in/out), body.sx 0.96…1.05 (inOut/in/out) | [[0,"rest"]] | {} |
| move | 560/100: body.y -12…0 (inOut/out/in), body.sy 0.95…1.04 (inOut), body.sx 0.97…1.04 (inOut), body.rot 3…3 () | [[0,"rest"]] | {} |
| attack | 980/100: body.rot -5…5 (inOut/in/out), body.x -12…12 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[800,"rest"]] | {} |
| cast | 1100/100: body.y -14…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.12 (inOut/in/outBack), body.sy 0.88…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| hurt | 560/30: body.x -14…0 (out/inOut), body.rot -9…3 (out/inOut), body.sx 0.97…1.08 (out/inOut), body.sy 0.9…1.03 (out/inOut), head.rot -6…3 (inOut) | [[0,"hurt"],[470,"rest"]] | {} |
| hurt_heavy | 780/30: body.x -24…0 (out/inOut), body.rot -13…4 (out/inOut), body.sx 0.96…1.12 (out/inOut), body.sy 0.86…1.04 (out/inOut), head.rot -8…4 (inOut) | [[0,"hurt"],[690,"rest"]] | {} |
| ko | 900/40: body.sy 0.86…1.04 (inOut/out), body.sx 0.98…1.1 (inOut/out), body.x -10…0 (out/inOut) | [[0,"hurt"],[200,"ko"]] | {} |
| victory | 1400/120: body.y -26…0 (inOut/out/in), body.sy 0.92…1.06 (inOut), body.sx 0.95…1.07 (inOut), head.rot -3…3 (inOut) | [[0,"victory"]] | {} |
| guard | 600/100: body.sx 1…1.05 (inOut), body.sy 0.94…1 (inOut), body.x -6…0 (inOut) | [[0,"rest"]] | {} |
| stunned | 1200/100: body.rot -4…4 (inOut), head.rot -3…3 (inOut) | [[0,"hurt"]] | {} |
| buff | 900/100: body.y -12…0 (inOut/out), body.sy 0.94…1.05 (inOut), body.sx 0.96…1.05 (inOut) | [[0,"victory"],[800,"rest"]] | {} |
| dodge | 520/40: body.x -30…0 (inOut/out), body.y -10…0 (inOut/out), body.rot -6…0 (inOut/out) | [[0,"rest"]] | {} |
| g_shoot | 900/100: body.rot -3…3 (inOut/in/out), body.x -8…8 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[340,"attack"],[780,"rest"]] | {} |
| g_breath | 1000/100: body.rot -7…7 (inOut/in/out), body.x -6…6 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_charge | 1000/100: body.rot -6…6 (inOut/in/out), body.x -20…20 (inOut/in/out), body.sx 0.94…1.14 (inOut/in/outBack), body.sy 0.86…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_lash | 900/100: body.rot -10…10 (inOut/in/out), body.x -10…10 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[720,"rest"]] | {} |
| g_roar | 1000/100: body.rot -4…4 (inOut/in/out), body.x -4…4 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), body.y -4…0 (inOut), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[360,"attack"],[880,"rest"]] | {} |
| g_slam | 1100/100: body.y -18…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[600,"attack"],[1000,"rest"]] | {} |
| g_summon_ground | 1100/100: body.y -4…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_summon_sky | 1100/100: body.y -16…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.1 (inOut/in/outBack), body.sy 0.9…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_channel | 1200/100: body.y -8…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.08 (inOut/in/outBack), body.sy 0.92…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[430,"cast"],[1100,"rest"]] | {} |
| g_brace | 900/100: body.sx 1…1.08 (inOut/in/outBack), body.sy 0.92…1 (inOut/in/outBack), body.x -6…0 (inOut/in) | [[0,"rest"]] | {} |
| ultimate | 1600/100: body.y -20…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.16 (inOut/in/outBack), body.sy 0.84…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[820,"attack"],[1500,"rest"]] | {} |


#### Clip `enemy_thorn_sprout`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2400/160: head.rot 0…1.5 (inOut), body.x 0…0.8 (inOut) | [[0,"rest"]] | {} |
| idle_look | 1600/100: head.rot -3…2 (inOut/out) | [[0,"rest"]] | {} |
| idle_hop | 800/100: body.y -10…0 (inOut/out/in), body.sy 0.94…1.05 (inOut/in/out), body.sx 0.96…1.05 (inOut/in/out) | [[0,"rest"]] | {} |
| move | 560/100: body.y -12…0 (inOut/out/in), body.sy 0.95…1.04 (inOut), body.sx 0.97…1.04 (inOut), body.rot 3…3 () | [[0,"rest"]] | {} |
| attack | 980/100: body.rot -5…5 (inOut/in/out), body.x -12…12 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[800,"rest"]] | {} |
| cast | 1100/100: body.y -14…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.12 (inOut/in/outBack), body.sy 0.88…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| hurt | 560/30: body.x -14…0 (out/inOut), body.rot -9…3 (out/inOut), body.sx 0.97…1.08 (out/inOut), body.sy 0.9…1.03 (out/inOut), head.rot -6…3 (inOut) | [[0,"hurt"],[470,"rest"]] | {} |
| hurt_heavy | 780/30: body.x -24…0 (out/inOut), body.rot -13…4 (out/inOut), body.sx 0.96…1.12 (out/inOut), body.sy 0.86…1.04 (out/inOut), head.rot -8…4 (inOut) | [[0,"hurt"],[690,"rest"]] | {} |
| ko | 900/40: body.sy 0.86…1.04 (inOut/out), body.sx 0.98…1.1 (inOut/out), body.x -10…0 (out/inOut) | [[0,"hurt"],[200,"ko"]] | {} |
| victory | 1400/120: body.y -26…0 (inOut/out/in), body.sy 0.92…1.06 (inOut), body.sx 0.95…1.07 (inOut), head.rot -3…3 (inOut) | [[0,"victory"]] | {} |
| guard | 600/100: body.sx 1…1.05 (inOut), body.sy 0.94…1 (inOut), body.x -6…0 (inOut) | [[0,"rest"]] | {} |
| stunned | 1200/100: body.rot -4…4 (inOut), head.rot -3…3 (inOut) | [[0,"hurt"]] | {} |
| buff | 900/100: body.y -12…0 (inOut/out), body.sy 0.94…1.05 (inOut), body.sx 0.96…1.05 (inOut) | [[0,"victory"],[800,"rest"]] | {} |
| dodge | 520/40: body.x -30…0 (inOut/out), body.y -10…0 (inOut/out), body.rot -6…0 (inOut/out) | [[0,"rest"]] | {} |
| g_shoot | 900/100: body.rot -3…3 (inOut/in/out), body.x -8…8 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[340,"attack"],[780,"rest"]] | {} |
| g_breath | 1000/100: body.rot -7…7 (inOut/in/out), body.x -6…6 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_charge | 1000/100: body.rot -6…6 (inOut/in/out), body.x -20…20 (inOut/in/out), body.sx 0.94…1.14 (inOut/in/outBack), body.sy 0.86…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_lash | 900/100: body.rot -10…10 (inOut/in/out), body.x -10…10 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[720,"rest"]] | {} |
| g_roar | 1000/100: body.rot -4…4 (inOut/in/out), body.x -4…4 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), body.y -4…0 (inOut), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[360,"attack"],[880,"rest"]] | {} |
| g_slam | 1100/100: body.y -18…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[600,"attack"],[1000,"rest"]] | {} |
| g_summon_ground | 1100/100: body.y -4…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_summon_sky | 1100/100: body.y -16…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.1 (inOut/in/outBack), body.sy 0.9…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_channel | 1200/100: body.y -8…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.08 (inOut/in/outBack), body.sy 0.92…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[430,"cast"],[1100,"rest"]] | {} |
| g_brace | 900/100: body.sx 1…1.08 (inOut/in/outBack), body.sy 0.92…1 (inOut/in/outBack), body.x -6…0 (inOut/in) | [[0,"rest"]] | {} |
| ultimate | 1600/100: body.y -20…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.16 (inOut/in/outBack), body.sy 0.84…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[820,"attack"],[1500,"rest"]] | {} |


#### Clip `enemy_thunder_ram`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2400/160: head.rot 0…1.5 (inOut), body.x 0…0.8 (inOut) | [[0,"rest"]] | {} |
| idle_look | 1600/100: head.rot -3…2 (inOut/out) | [[0,"rest"]] | {} |
| idle_hop | 800/100: body.y -10…0 (inOut/out/in), body.sy 0.94…1.05 (inOut/in/out), body.sx 0.96…1.05 (inOut/in/out) | [[0,"rest"]] | {} |
| move | 560/100: body.y -12…0 (inOut/out/in), body.sy 0.95…1.04 (inOut), body.sx 0.97…1.04 (inOut), body.rot 3…3 () | [[0,"rest"]] | {} |
| attack | 980/100: body.rot -5…5 (inOut/in/out), body.x -12…12 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[800,"rest"]] | {} |
| cast | 1100/100: body.y -14…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.12 (inOut/in/outBack), body.sy 0.88…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| hurt | 560/30: body.x -14…0 (out/inOut), body.rot -9…3 (out/inOut), body.sx 0.97…1.08 (out/inOut), body.sy 0.9…1.03 (out/inOut), head.rot -6…3 (inOut) | [[0,"hurt"],[470,"rest"]] | {} |
| hurt_heavy | 780/30: body.x -24…0 (out/inOut), body.rot -13…4 (out/inOut), body.sx 0.96…1.12 (out/inOut), body.sy 0.86…1.04 (out/inOut), head.rot -8…4 (inOut) | [[0,"hurt"],[690,"rest"]] | {} |
| ko | 900/40: body.sy 0.86…1.04 (inOut/out), body.sx 0.98…1.1 (inOut/out), body.x -10…0 (out/inOut) | [[0,"hurt"],[200,"ko"]] | {} |
| victory | 1400/120: body.y -26…0 (inOut/out/in), body.sy 0.92…1.06 (inOut), body.sx 0.95…1.07 (inOut), head.rot -3…3 (inOut) | [[0,"victory"]] | {} |
| guard | 600/100: body.sx 1…1.05 (inOut), body.sy 0.94…1 (inOut), body.x -6…0 (inOut) | [[0,"rest"]] | {} |
| stunned | 1200/100: body.rot -4…4 (inOut), head.rot -3…3 (inOut) | [[0,"hurt"]] | {} |
| buff | 900/100: body.y -12…0 (inOut/out), body.sy 0.94…1.05 (inOut), body.sx 0.96…1.05 (inOut) | [[0,"victory"],[800,"rest"]] | {} |
| dodge | 520/40: body.x -30…0 (inOut/out), body.y -10…0 (inOut/out), body.rot -6…0 (inOut/out) | [[0,"rest"]] | {} |
| g_shoot | 900/100: body.rot -3…3 (inOut/in/out), body.x -8…8 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[340,"attack"],[780,"rest"]] | {} |
| g_breath | 1000/100: body.rot -7…7 (inOut/in/out), body.x -6…6 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_charge | 1000/100: body.rot -6…6 (inOut/in/out), body.x -20…20 (inOut/in/out), body.sx 0.94…1.14 (inOut/in/outBack), body.sy 0.86…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_lash | 900/100: body.rot -10…10 (inOut/in/out), body.x -10…10 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[720,"rest"]] | {} |
| g_roar | 1000/100: body.rot -4…4 (inOut/in/out), body.x -4…4 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), body.y -4…0 (inOut), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[360,"attack"],[880,"rest"]] | {} |
| g_slam | 1100/100: body.y -18…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[600,"attack"],[1000,"rest"]] | {} |
| g_summon_ground | 1100/100: body.y -4…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_summon_sky | 1100/100: body.y -16…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.1 (inOut/in/outBack), body.sy 0.9…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_channel | 1200/100: body.y -8…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.08 (inOut/in/outBack), body.sy 0.92…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[430,"cast"],[1100,"rest"]] | {} |
| g_brace | 900/100: body.sx 1…1.08 (inOut/in/outBack), body.sy 0.92…1 (inOut/in/outBack), body.x -6…0 (inOut/in) | [[0,"rest"]] | {} |
| ultimate | 1600/100: body.y -20…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.16 (inOut/in/outBack), body.sy 0.84…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[820,"attack"],[1500,"rest"]] | {} |


#### Clip `enemy_tide_wraith`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2400/160: head.rot 0…1.5 (inOut), body.x 0…0.8 (inOut) | [[0,"rest"]] | {} |
| idle_look | 1600/100: head.rot -3…2 (inOut/out) | [[0,"rest"]] | {} |
| idle_hop | 800/100: body.y -10…0 (inOut/out/in), body.sy 0.94…1.05 (inOut/in/out), body.sx 0.96…1.05 (inOut/in/out) | [[0,"rest"]] | {} |
| move | 560/100: body.y -12…0 (inOut/out/in), body.sy 0.95…1.04 (inOut), body.sx 0.97…1.04 (inOut), body.rot 3…3 () | [[0,"rest"]] | {} |
| attack | 980/100: body.rot -5…5 (inOut/in/out), body.x -12…12 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[800,"rest"]] | {} |
| cast | 1100/100: body.y -14…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.12 (inOut/in/outBack), body.sy 0.88…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| hurt | 560/30: body.x -14…0 (out/inOut), body.rot -9…3 (out/inOut), body.sx 0.97…1.08 (out/inOut), body.sy 0.9…1.03 (out/inOut), head.rot -6…3 (inOut) | [[0,"hurt"],[470,"rest"]] | {} |
| hurt_heavy | 780/30: body.x -24…0 (out/inOut), body.rot -13…4 (out/inOut), body.sx 0.96…1.12 (out/inOut), body.sy 0.86…1.04 (out/inOut), head.rot -8…4 (inOut) | [[0,"hurt"],[690,"rest"]] | {} |
| ko | 900/40: body.sy 0.86…1.04 (inOut/out), body.sx 0.98…1.1 (inOut/out), body.x -10…0 (out/inOut) | [[0,"hurt"],[200,"ko"]] | {} |
| victory | 1400/120: body.y -26…0 (inOut/out/in), body.sy 0.92…1.06 (inOut), body.sx 0.95…1.07 (inOut), head.rot -3…3 (inOut) | [[0,"victory"]] | {} |
| guard | 600/100: body.sx 1…1.05 (inOut), body.sy 0.94…1 (inOut), body.x -6…0 (inOut) | [[0,"rest"]] | {} |
| stunned | 1200/100: body.rot -4…4 (inOut), head.rot -3…3 (inOut) | [[0,"hurt"]] | {} |
| buff | 900/100: body.y -12…0 (inOut/out), body.sy 0.94…1.05 (inOut), body.sx 0.96…1.05 (inOut) | [[0,"victory"],[800,"rest"]] | {} |
| dodge | 520/40: body.x -30…0 (inOut/out), body.y -10…0 (inOut/out), body.rot -6…0 (inOut/out) | [[0,"rest"]] | {} |
| g_shoot | 900/100: body.rot -3…3 (inOut/in/out), body.x -8…8 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[340,"attack"],[780,"rest"]] | {} |
| g_breath | 1000/100: body.rot -7…7 (inOut/in/out), body.x -6…6 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_charge | 1000/100: body.rot -6…6 (inOut/in/out), body.x -20…20 (inOut/in/out), body.sx 0.94…1.14 (inOut/in/outBack), body.sy 0.86…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_lash | 900/100: body.rot -10…10 (inOut/in/out), body.x -10…10 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[720,"rest"]] | {} |
| g_roar | 1000/100: body.rot -4…4 (inOut/in/out), body.x -4…4 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), body.y -4…0 (inOut), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[360,"attack"],[880,"rest"]] | {} |
| g_slam | 1100/100: body.y -18…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[600,"attack"],[1000,"rest"]] | {} |
| g_summon_ground | 1100/100: body.y -4…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_summon_sky | 1100/100: body.y -16…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.1 (inOut/in/outBack), body.sy 0.9…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_channel | 1200/100: body.y -8…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.08 (inOut/in/outBack), body.sy 0.92…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[430,"cast"],[1100,"rest"]] | {} |
| g_brace | 900/100: body.sx 1…1.08 (inOut/in/outBack), body.sy 0.92…1 (inOut/in/outBack), body.x -6…0 (inOut/in) | [[0,"rest"]] | {} |
| ultimate | 1600/100: body.y -20…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.16 (inOut/in/outBack), body.sy 0.84…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[820,"attack"],[1500,"rest"]] | {} |


#### Clip `enemy_wolf_alpha`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2400/160: head.rot 0…1.5 (inOut), body.x 0…0.8 (inOut) | [[0,"rest"]] | {} |
| idle_look | 1600/100: head.rot -3…2 (inOut/out) | [[0,"rest"]] | {} |
| idle_hop | 800/100: body.y -10…0 (inOut/out/in), body.sy 0.94…1.05 (inOut/in/out), body.sx 0.96…1.05 (inOut/in/out) | [[0,"rest"]] | {} |
| move | 560/100: body.y -12…0 (inOut/out/in), body.sy 0.95…1.04 (inOut), body.sx 0.97…1.04 (inOut), body.rot 3…3 () | [[0,"rest"]] | {} |
| attack | 980/100: body.rot -5…5 (inOut/in/out), body.x -12…12 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[800,"rest"]] | {} |
| cast | 1100/100: body.y -14…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.12 (inOut/in/outBack), body.sy 0.88…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| hurt | 560/30: body.x -14…0 (out/inOut), body.rot -9…3 (out/inOut), body.sx 0.97…1.08 (out/inOut), body.sy 0.9…1.03 (out/inOut), head.rot -6…3 (inOut) | [[0,"hurt"],[470,"rest"]] | {} |
| hurt_heavy | 780/30: body.x -24…0 (out/inOut), body.rot -13…4 (out/inOut), body.sx 0.96…1.12 (out/inOut), body.sy 0.86…1.04 (out/inOut), head.rot -8…4 (inOut) | [[0,"hurt"],[690,"rest"]] | {} |
| ko | 900/40: body.sy 0.86…1.04 (inOut/out), body.sx 0.98…1.1 (inOut/out), body.x -10…0 (out/inOut) | [[0,"hurt"],[200,"ko"]] | {} |
| victory | 1400/120: body.y -26…0 (inOut/out/in), body.sy 0.92…1.06 (inOut), body.sx 0.95…1.07 (inOut), head.rot -3…3 (inOut) | [[0,"victory"]] | {} |
| guard | 600/100: body.sx 1…1.05 (inOut), body.sy 0.94…1 (inOut), body.x -6…0 (inOut) | [[0,"rest"]] | {} |
| stunned | 1200/100: body.rot -4…4 (inOut), head.rot -3…3 (inOut) | [[0,"hurt"]] | {} |
| buff | 900/100: body.y -12…0 (inOut/out), body.sy 0.94…1.05 (inOut), body.sx 0.96…1.05 (inOut) | [[0,"victory"],[800,"rest"]] | {} |
| dodge | 520/40: body.x -30…0 (inOut/out), body.y -10…0 (inOut/out), body.rot -6…0 (inOut/out) | [[0,"rest"]] | {} |
| g_shoot | 900/100: body.rot -3…3 (inOut/in/out), body.x -8…8 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[340,"attack"],[780,"rest"]] | {} |
| g_breath | 1000/100: body.rot -7…7 (inOut/in/out), body.x -6…6 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_charge | 1000/100: body.rot -6…6 (inOut/in/out), body.x -20…20 (inOut/in/out), body.sx 0.94…1.14 (inOut/in/outBack), body.sy 0.86…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_lash | 900/100: body.rot -10…10 (inOut/in/out), body.x -10…10 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[720,"rest"]] | {} |
| g_roar | 1000/100: body.rot -4…4 (inOut/in/out), body.x -4…4 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), body.y -4…0 (inOut), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[360,"attack"],[880,"rest"]] | {} |
| g_slam | 1100/100: body.y -18…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[600,"attack"],[1000,"rest"]] | {} |
| g_summon_ground | 1100/100: body.y -4…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_summon_sky | 1100/100: body.y -16…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.1 (inOut/in/outBack), body.sy 0.9…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_channel | 1200/100: body.y -8…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.08 (inOut/in/outBack), body.sy 0.92…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[430,"cast"],[1100,"rest"]] | {} |
| g_brace | 900/100: body.sx 1…1.08 (inOut/in/outBack), body.sy 0.92…1 (inOut/in/outBack), body.x -6…0 (inOut/in) | [[0,"rest"]] | {} |
| ultimate | 1600/100: body.y -20…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.16 (inOut/in/outBack), body.sy 0.84…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[820,"attack"],[1500,"rest"]] | {} |


#### Clip `fish_betta`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2400/160: head.rot 0…1.5 (inOut), body.x 0…0.8 (inOut) | [[0,"rest"]] | {} |
| idle_look | 1600/100: head.rot -3…2 (inOut/out) | [[0,"rest"]] | {} |
| idle_hop | 800/100: body.y -10…0 (inOut/out/in), body.sy 0.94…1.05 (inOut/in/out), body.sx 0.96…1.05 (inOut/in/out) | [[0,"rest"]] | {} |
| move | 560/100: root.y -4…4 (inOut), root.rot -2.5…2.5 (inOut) | [[0,"move1"],[140,"move2"],[280,"move3"],[420,"move2"]] | {} |
| attack | 980/100: body.rot -5…5 (inOut/in/out), body.x -12…12 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[800,"rest"]] | {} |
| cast | 1100/100: body.y -14…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.12 (inOut/in/outBack), body.sy 0.88…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| hurt | 560/30: body.x -14…0 (out/inOut), body.rot -9…3 (out/inOut), body.sx 0.97…1.08 (out/inOut), body.sy 0.9…1.03 (out/inOut), head.rot -6…3 (inOut) | [[0,"hurt"],[470,"rest"]] | {} |
| hurt_heavy | 780/30: body.x -24…0 (out/inOut), body.rot -13…4 (out/inOut), body.sx 0.96…1.12 (out/inOut), body.sy 0.86…1.04 (out/inOut), head.rot -8…4 (inOut) | [[0,"hurt"],[690,"rest"]] | {} |
| ko | 900/40: body.sy 0.86…1.04 (inOut/out), body.sx 0.98…1.1 (inOut/out), body.x -10…0 (out/inOut) | [[0,"hurt"],[200,"ko"]] | {} |
| victory | 1400/120: body.y -26…0 (inOut/out/in), body.sy 0.92…1.06 (inOut), body.sx 0.95…1.07 (inOut), head.rot -3…3 (inOut) | [[0,"victory"]] | {} |
| guard | 600/100: body.sx 1…1.05 (inOut), body.sy 0.94…1 (inOut), body.x -6…0 (inOut) | [[0,"rest"]] | {} |
| stunned | 1200/100: body.rot -4…4 (inOut), head.rot -3…3 (inOut) | [[0,"hurt"]] | {} |
| buff | 900/100: body.y -12…0 (inOut/out), body.sy 0.94…1.05 (inOut), body.sx 0.96…1.05 (inOut) | [[0,"victory"],[800,"rest"]] | {} |
| dodge | 520/40: body.x -30…0 (inOut/out), body.y -10…0 (inOut/out), body.rot -6…0 (inOut/out) | [[0,"rest"]] | {} |
| g_shoot | 900/100: body.rot -3…3 (inOut/in/out), body.x -8…8 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[340,"attack"],[780,"rest"]] | {} |
| g_breath | 1000/100: body.rot -7…7 (inOut/in/out), body.x -6…6 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_charge | 1000/100: body.rot -6…6 (inOut/in/out), body.x -20…20 (inOut/in/out), body.sx 0.94…1.14 (inOut/in/outBack), body.sy 0.86…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_lash | 900/100: body.rot -10…10 (inOut/in/out), body.x -10…10 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[720,"rest"]] | {} |
| g_roar | 1000/100: body.rot -4…4 (inOut/in/out), body.x -4…4 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), body.y -4…0 (inOut), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[360,"attack"],[880,"rest"]] | {} |
| g_slam | 1100/100: body.y -18…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[600,"attack"],[1000,"rest"]] | {} |
| g_summon_ground | 1100/100: body.y -4…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_summon_sky | 1100/100: body.y -16…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.1 (inOut/in/outBack), body.sy 0.9…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_channel | 1200/100: body.y -8…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.08 (inOut/in/outBack), body.sy 0.92…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[430,"cast"],[1100,"rest"]] | {} |
| g_brace | 900/100: body.sx 1…1.08 (inOut/in/outBack), body.sy 0.92…1 (inOut/in/outBack), body.x -6…0 (inOut/in) | [[0,"rest"]] | {} |
| ultimate | 1600/100: body.y -20…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.16 (inOut/in/outBack), body.sy 0.84…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[820,"attack"],[1500,"rest"]] | {} |


#### Clip `fish_pufferfish`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2400/160: head.rot 0…1.5 (inOut), body.x 0…0.8 (inOut) | [[0,"rest"]] | {} |
| idle_look | 1600/100: head.rot -3…2 (inOut/out) | [[0,"rest"]] | {} |
| idle_hop | 800/100: body.y -10…0 (inOut/out/in), body.sy 0.94…1.05 (inOut/in/out), body.sx 0.96…1.05 (inOut/in/out) | [[0,"rest"]] | {} |
| move | 560/100: body.y -12…0 (inOut/out/in), body.sy 0.95…1.04 (inOut), body.sx 0.97…1.04 (inOut), body.rot 3…3 () | [[0,"rest"]] | {} |
| attack | 980/100: body.rot -5…5 (inOut/in/out), body.x -12…12 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[800,"rest"]] | {} |
| cast | 1100/100: body.y -14…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.12 (inOut/in/outBack), body.sy 0.88…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| hurt | 560/30: body.x -14…0 (out/inOut), body.rot -9…3 (out/inOut), body.sx 0.97…1.08 (out/inOut), body.sy 0.9…1.03 (out/inOut), head.rot -6…3 (inOut) | [[0,"hurt"],[470,"rest"]] | {} |
| hurt_heavy | 780/30: body.x -24…0 (out/inOut), body.rot -13…4 (out/inOut), body.sx 0.96…1.12 (out/inOut), body.sy 0.86…1.04 (out/inOut), head.rot -8…4 (inOut) | [[0,"hurt"],[690,"rest"]] | {} |
| ko | 900/40: body.sy 0.86…1.04 (inOut/out), body.sx 0.98…1.1 (inOut/out), body.x -10…0 (out/inOut) | [[0,"hurt"],[200,"ko"]] | {} |
| victory | 1400/120: body.y -26…0 (inOut/out/in), body.sy 0.92…1.06 (inOut), body.sx 0.95…1.07 (inOut), head.rot -3…3 (inOut) | [[0,"victory"]] | {} |
| guard | 600/100: body.sx 1…1.05 (inOut), body.sy 0.94…1 (inOut), body.x -6…0 (inOut) | [[0,"rest"]] | {} |
| stunned | 1200/100: body.rot -4…4 (inOut), head.rot -3…3 (inOut) | [[0,"hurt"]] | {} |
| buff | 900/100: body.y -12…0 (inOut/out), body.sy 0.94…1.05 (inOut), body.sx 0.96…1.05 (inOut) | [[0,"victory"],[800,"rest"]] | {} |
| dodge | 520/40: body.x -30…0 (inOut/out), body.y -10…0 (inOut/out), body.rot -6…0 (inOut/out) | [[0,"rest"]] | {} |
| g_shoot | 900/100: body.rot -3…3 (inOut/in/out), body.x -8…8 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[340,"attack"],[780,"rest"]] | {} |
| g_breath | 1000/100: body.rot -7…7 (inOut/in/out), body.x -6…6 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_charge | 1000/100: body.rot -6…6 (inOut/in/out), body.x -20…20 (inOut/in/out), body.sx 0.94…1.14 (inOut/in/outBack), body.sy 0.86…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_lash | 900/100: body.rot -10…10 (inOut/in/out), body.x -10…10 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[720,"rest"]] | {} |
| g_roar | 1000/100: body.rot -4…4 (inOut/in/out), body.x -4…4 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), body.y -4…0 (inOut), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[360,"attack"],[880,"rest"]] | {} |
| g_slam | 1100/100: body.y -18…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[600,"attack"],[1000,"rest"]] | {} |
| g_summon_ground | 1100/100: body.y -4…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_summon_sky | 1100/100: body.y -16…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.1 (inOut/in/outBack), body.sy 0.9…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_channel | 1200/100: body.y -8…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.08 (inOut/in/outBack), body.sy 0.92…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[430,"cast"],[1100,"rest"]] | {} |
| g_brace | 900/100: body.sx 1…1.08 (inOut/in/outBack), body.sy 0.92…1 (inOut/in/outBack), body.x -6…0 (inOut/in) | [[0,"rest"]] | {} |
| ultimate | 1600/100: body.y -20…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.16 (inOut/in/outBack), body.sy 0.84…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[820,"attack"],[1500,"rest"]] | {} |


#### Clip `octopus`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2600/240: float.y -9…0 (inOut), mantle.rot -1.75…1.75 (inOut), arm_f1.sy 1…1.09 (inOut), arm_f4.sy 1…1.09 (inOut) | [] | {} |
| idle_wave | 2200/220: arm_f4.rot -42.75…0 (inOut), arm_f4.sy 0.685…1 (inOut), mantle.rot -3.5…0 (inOut) | [] | {"arm_f4":{"amp":23.8,"speed":2.2}} |
| idle_stretch | 1900/220: mantle.sy 1…1.098 (inOut/outElastic), mantle.sx 0.944…1 (inOut/outElastic), float.y -10…0 (inOut), arm_f1.sy 0.685…1 (inOut), arm_f2.sy 0.685…1 (inOut), arm_f3.sy 0.685…1 (inOut), arm_f4.sy 0.685…1 (inOut) | [] | {} |
| move | 1000/200: mantle.sy 0.916…1.084 (in/out), mantle.sx 0.93…1.07 (in/out), mantle.rot 4.2…5.6 (inOut), float.y -14…0 (out/inOut), arm_f1.rot -13.5…13.5 (in/out), arm_f1.sy 0.685…1.09 (inOut), arm_f2.rot -9…9 (in/out), arm_f2.sy 0.685…1.09 (inOut), arm_f3.rot -9…9 (in/out), arm_f3.sy 0.685…1.09 (inOut), arm_f4.rot -13.5…13.5 (in/out), arm_f4.sy 0.685…1.09 (inOut), arm_b1.rot -9.6…9.6 (in/out), arm_b2.rot -9.6…9.6 (in/out) | [] | {"arm_f1":{"amp":12.6,"speed":1},"arm_f2":{"amp":12.6,"speed":1.05},"arm_f3":{"amp":12.6,"speed":0.95},"arm_f4":{"amp":12.6,"speed":1.1}} |
| attack | 1040/100: mantle.rot -9.8…8.4 (out/in), mantle.sy 0.93…1.056 (inOut/in/outElastic), float.y -10…4 (out/in/outBack), float.x -8…6 (inOut/in/out), arm_f4.rot -49.5…15.3 (out/in), arm_f4.sy 0.37…1.54 (inOut/in/out), arm_f3.rot -18…9 (out/in), arm_f1.rot 0…8.1 (out/inOut), arm_f2.rot 0…5.4 (out/inOut) | [] | {"arm_f4":{"amp":7,"speed":2.5}} |
| cast | 1320/140: mantle.sy 0.902…1.098 (inOut/in/out), mantle.sx 0.944…1.084 (inOut/in/out), float.y -22…0 (inOut/in/out), arm_f1.rot -7.2…27 (inOut/in/out), arm_f1.sy 0.64…1.27 (inOut/in/out), arm_f2.rot -5.4…18 (inOut/in/out), arm_f2.sy 0.64…1.27 (inOut/in/out), arm_f3.rot -18…5.4 (inOut/in/out), arm_f3.sy 0.64…1.27 (inOut/in/out), arm_f4.rot -27…7.2 (inOut/in/out), arm_f4.sy 0.64…1.27 (inOut/in/out), arm_b1.rot -4…20 (inOut/in/out), arm_b2.rot -20…4 (inOut/in/out) | [] | {"arm_f1":{"amp":15.4,"speed":1.6},"arm_f2":{"amp":15.4,"speed":1.7},"arm_f3":{"amp":15.4,"speed":1.65},"arm_f4":{"amp":15.4,"speed":1.75}} |
| hurt | 660/40: mantle.sy 0.86…1 (inOut/outElastic), mantle.sx 1…1.098 (inOut/outElastic), mantle.rot -8.4…2.1 (out/inOut), float.x -6…0 (out/inOut), arm_f1.sy 1…1.405 (inOut/out), arm_f2.sy 1…1.54 (inOut/out), arm_f3.sy 1…1.54 (inOut/out), arm_f4.sy 1…1.405 (inOut/out) | [] | {"arm_f1":{"amp":16.8,"speed":4},"arm_f2":{"amp":15.4,"speed":4.2},"arm_f3":{"amp":15.4,"speed":3.9},"arm_f4":{"amp":16.8,"speed":4.1}} |
| hurt_heavy | 920/30: mantle.sy 0.804…1 (inOut/outElastic), mantle.sx 1…1.14 (inOut/outElastic), mantle.rot -14…3.5 (out/inOut), float.y -18…4 (out/in/outBack), float.x -10…0 (out/inOut), arm_f1.sy 1…1.63 (inOut/out), arm_f1.rot -9…0 (inOut/out), arm_f2.sy 1…1.72 (inOut/out), arm_f3.sy 1…1.72 (inOut/out), arm_f4.sy 1…1.63 (inOut/out), arm_f4.rot 0…9 (inOut/out) | [] | {"arm_f1":{"amp":19.6,"speed":4.5},"arm_f2":{"amp":18.2,"speed":4.6},"arm_f3":{"amp":18.2,"speed":4.4},"arm_f4":{"amp":19.6,"speed":4.5}} |
| ko | 1300/60: float.y -10…62 (in/outBack), mantle.rot -5.6…16.8 (inOut/in/outBack), mantle.sy 0.86…1 (inOut/outBack), mantle.sx 1…1.084 (inOut/outBack), arm_f1.rot 0…19.8 (inOut/outBack), arm_f1.sy 0.64…1 (inOut), arm_f2.rot 0…27 (inOut/outBack), arm_f2.sy 0.64…1 (inOut), arm_f3.rot -27…0 (inOut/outBack), arm_f3.sy 0.64…1 (inOut), arm_f4.rot -19.8…0 (inOut/outBack), arm_f4.sy 0.64…1 (inOut), arm_b1.rot 0…16 (inOut/outBack), arm_b2.rot -16…0 (inOut/outBack) | [] | {"arm_f1":{"amp":1.4,"speed":0.3},"arm_f2":{"amp":1.4,"speed":0.3},"arm_f3":{"amp":1.4,"speed":0.3},"arm_f4":{"amp":1.4,"speed":0.3},"arm_b1":{"amp":1.4,"speed":0.3},"arm_b2":{"amp":1.4,"speed":0.3}} |
| victory | 1200/220: float.y -30…4 (out/in/outBack), mantle.sy 0.93…1.07 (inOut/out/outElastic), mantle.rot -4.2…4.2 (inOut), arm_f1.rot 0…31.5 (inOut), arm_f1.sy 0.73…1 (inOut), arm_f4.rot -31.5…0 (inOut), arm_f4.sy 0.73…1 (inOut), arm_f2.rot 0…7.2 (inOut), arm_f3.rot -7.2…0 (inOut) | [] | {"arm_f1":{"amp":18.2,"speed":2},"arm_f4":{"amp":18.2,"speed":2.1}} |
| guard | 620/90: float.y 0…10 (out/inOut), mantle.rot 0…5.6 (out/inOut), mantle.sy 0.944…1 (inOut), arm_f3.rot -22.5…0 (out/inOut), arm_f3.sy 1…1.63 (inOut), arm_f4.rot -18…0 (out/inOut), arm_f4.sy 1…1.63 (inOut), arm_f2.sy 1…1.45 (inOut) | [] | {} |
| stunned | 1800/240: mantle.rot -5.6…5.6 (inOut), float.y -4…4 (inOut) | [] | {} |
| buff | 880/140: mantle.sy 1…1.084 (inOut/outElastic), float.y -14…0 (out/inOut), arm_f1.rot 0…13.5 (inOut), arm_f4.rot -13.5…0 (inOut) | [] | {} |
| dodge | 620/60: float.y -26…0 (out/inOut), float.x -14…0 (out/inOut), mantle.sy 0.944…1.098 (inOut/out/outElastic) | [] | {"arm_f1":{"amp":18.2,"speed":3},"arm_f4":{"amp":18.2,"speed":3}} |
| g_shoot | 1000/110: mantle.sy 0.846…1.112 (inOut/in/out), mantle.sx 0.944…1.112 (inOut/in/out), mantle.rot -7…5.6 (inOut/in/out), float.x -14…0 (inOut/out), arm_f1.rot -6.3…13.5 (inOut/out), arm_f2.rot -4.5…9 (inOut/out), arm_f3.rot -9…4.5 (inOut/out), arm_f4.rot -13.5…6.3 (inOut/out) | [] | {} |
| g_lash | 1200/110: arm_f1.rot -27…22.5 (inOut/in/out), arm_f2.rot -22.5…18 (inOut/in/out), arm_f3.rot -18…13.5 (inOut/in/out), arm_f4.rot -13.5…9 (inOut/in/out), mantle.rot -7…8.4 (inOut/in/out), float.x 0…10 (inOut/out) | [] | {"arm_f1":{"amp":14,"speed":2},"arm_f2":{"amp":14,"speed":2},"arm_f3":{"amp":14,"speed":2},"arm_f4":{"amp":14,"speed":2}} |
| g_channel | 1300/160: float.y -16…0 (inOut/out), mantle.sy 0.972…1.07 (inOut/out), arm_f1.sy 0.82…1.36 (inOut/out), arm_f2.sy 0.82…1.36 (inOut/out), arm_f3.sy 0.82…1.36 (inOut/out), arm_f4.sy 0.82…1.36 (inOut/out) | [] | {} |
| g_roar | 1200/110: mantle.sy 1…1.168 (inOut/in/out), mantle.sx 1…1.112 (inOut), arm_f1.rot 0…27 (inOut/in/out), arm_f1.sy 0.685…1 (inOut), arm_f2.rot 0…16.2 (inOut/in/out), arm_f2.sy 0.685…1 (inOut), arm_f3.rot -16.2…0 (inOut/in/out), arm_f3.sy 0.685…1 (inOut), arm_f4.rot -27…0 (inOut/in/out), arm_f4.sy 0.685…1 (inOut) | [] | {} |
| ultimate | 1900/140: arm_f1.rot -13.5…31.5 (inOut/out), arm_f1.sy 0.64…1.36 (inOut/out), arm_f2.rot -9…22.5 (inOut/out), arm_f2.sy 0.64…1.36 (inOut/out), arm_f3.rot -22.5…9 (inOut/out), arm_f3.sy 0.64…1.36 (inOut/out), arm_f4.rot -31.5…13.5 (inOut/out), arm_f4.sy 0.64…1.36 (inOut/out), arm_b1.rot -4…24 (inOut/out), arm_b2.rot -24…4 (inOut/out), mantle.sy 0.86…1.126 (inOut/in/out), mantle.sx 0.93…1.126 (inOut), float.y -36…6 (inOut/in/out) | [] | {"arm_f1":{"amp":18.2,"speed":2.5},"arm_f2":{"amp":18.2,"speed":2.5},"arm_f3":{"amp":18.2,"speed":2.5},"arm_f4":{"amp":18.2,"speed":2.5}} |


#### Clip `pig_boar`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2400/160: head.rot 0…1.5 (inOut), body.x 0…0.8 (inOut) | [[0,"rest"]] | {} |
| idle_look | 1600/100: head.rot -3…2 (inOut/out) | [[0,"rest"]] | {} |
| idle_hop | 800/100: body.y -10…0 (inOut/out/in), body.sy 0.94…1.05 (inOut/in/out), body.sx 0.96…1.05 (inOut/in/out) | [[0,"rest"]] | {} |
| move | 560/100: body.y -12…0 (inOut/out/in), body.sy 0.95…1.04 (inOut), body.sx 0.97…1.04 (inOut), body.rot 3…3 () | [[0,"rest"]] | {} |
| attack | 980/100: body.rot -5…5 (inOut/in/out), body.x -12…12 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[800,"rest"]] | {} |
| cast | 1100/100: body.y -14…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.12 (inOut/in/outBack), body.sy 0.88…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| hurt | 560/30: body.x -14…0 (out/inOut), body.rot -9…3 (out/inOut), body.sx 0.97…1.08 (out/inOut), body.sy 0.9…1.03 (out/inOut), head.rot -6…3 (inOut) | [[0,"hurt"],[470,"rest"]] | {} |
| hurt_heavy | 780/30: body.x -24…0 (out/inOut), body.rot -13…4 (out/inOut), body.sx 0.96…1.12 (out/inOut), body.sy 0.86…1.04 (out/inOut), head.rot -8…4 (inOut) | [[0,"hurt"],[690,"rest"]] | {} |
| ko | 900/40: body.sy 0.86…1.04 (inOut/out), body.sx 0.98…1.1 (inOut/out), body.x -10…0 (out/inOut) | [[0,"hurt"],[200,"ko"]] | {} |
| victory | 1400/120: body.y -26…0 (inOut/out/in), body.sy 0.92…1.06 (inOut), body.sx 0.95…1.07 (inOut), head.rot -3…3 (inOut) | [[0,"victory"]] | {} |
| guard | 600/100: body.sx 1…1.05 (inOut), body.sy 0.94…1 (inOut), body.x -6…0 (inOut) | [[0,"rest"]] | {} |
| stunned | 1200/100: body.rot -4…4 (inOut), head.rot -3…3 (inOut) | [[0,"hurt"]] | {} |
| buff | 900/100: body.y -12…0 (inOut/out), body.sy 0.94…1.05 (inOut), body.sx 0.96…1.05 (inOut) | [[0,"victory"],[800,"rest"]] | {} |
| dodge | 520/40: body.x -30…0 (inOut/out), body.y -10…0 (inOut/out), body.rot -6…0 (inOut/out) | [[0,"rest"]] | {} |
| g_shoot | 900/100: body.rot -3…3 (inOut/in/out), body.x -8…8 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[340,"attack"],[780,"rest"]] | {} |
| g_breath | 1000/100: body.rot -7…7 (inOut/in/out), body.x -6…6 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_charge | 1000/100: body.rot -6…6 (inOut/in/out), body.x -20…20 (inOut/in/out), body.sx 0.94…1.14 (inOut/in/outBack), body.sy 0.86…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_lash | 900/100: body.rot -10…10 (inOut/in/out), body.x -10…10 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[720,"rest"]] | {} |
| g_roar | 1000/100: body.rot -4…4 (inOut/in/out), body.x -4…4 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), body.y -4…0 (inOut), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[360,"attack"],[880,"rest"]] | {} |
| g_slam | 1100/100: body.y -18…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[600,"attack"],[1000,"rest"]] | {} |
| g_summon_ground | 1100/100: body.y -4…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_summon_sky | 1100/100: body.y -16…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.1 (inOut/in/outBack), body.sy 0.9…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_channel | 1200/100: body.y -8…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.08 (inOut/in/outBack), body.sy 0.92…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[430,"cast"],[1100,"rest"]] | {} |
| g_brace | 900/100: body.sx 1…1.08 (inOut/in/outBack), body.sy 0.92…1 (inOut/in/outBack), body.x -6…0 (inOut/in) | [[0,"rest"]] | {} |
| ultimate | 1600/100: body.y -20…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.16 (inOut/in/outBack), body.sy 0.84…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[820,"attack"],[1500,"rest"]] | {} |


#### Clip `pig_crystal`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2400/160: head.rot 0…1.5 (inOut), body.x 0…0.8 (inOut) | [[0,"rest"]] | {} |
| idle_look | 1600/100: head.rot -3…2 (inOut/out) | [[0,"rest"]] | {} |
| idle_hop | 800/100: body.y -10…0 (inOut/out/in), body.sy 0.94…1.05 (inOut/in/out), body.sx 0.96…1.05 (inOut/in/out) | [[0,"rest"]] | {} |
| move | 560/100: body.y -12…0 (inOut/out/in), body.sy 0.95…1.04 (inOut), body.sx 0.97…1.04 (inOut), body.rot 3…3 () | [[0,"rest"]] | {} |
| attack | 980/100: body.rot -5…5 (inOut/in/out), body.x -12…12 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[800,"rest"]] | {} |
| cast | 1100/100: body.y -14…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.12 (inOut/in/outBack), body.sy 0.88…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| hurt | 560/30: body.x -14…0 (out/inOut), body.rot -9…3 (out/inOut), body.sx 0.97…1.08 (out/inOut), body.sy 0.9…1.03 (out/inOut), head.rot -6…3 (inOut) | [[0,"hurt"],[470,"rest"]] | {} |
| hurt_heavy | 780/30: body.x -24…0 (out/inOut), body.rot -13…4 (out/inOut), body.sx 0.96…1.12 (out/inOut), body.sy 0.86…1.04 (out/inOut), head.rot -8…4 (inOut) | [[0,"hurt"],[690,"rest"]] | {} |
| ko | 900/40: body.sy 0.86…1.04 (inOut/out), body.sx 0.98…1.1 (inOut/out), body.x -10…0 (out/inOut) | [[0,"hurt"],[200,"ko"]] | {} |
| victory | 1400/120: body.y -26…0 (inOut/out/in), body.sy 0.92…1.06 (inOut), body.sx 0.95…1.07 (inOut), head.rot -3…3 (inOut) | [[0,"victory"]] | {} |
| guard | 600/100: body.sx 1…1.05 (inOut), body.sy 0.94…1 (inOut), body.x -6…0 (inOut) | [[0,"rest"]] | {} |
| stunned | 1200/100: body.rot -4…4 (inOut), head.rot -3…3 (inOut) | [[0,"hurt"]] | {} |
| buff | 900/100: body.y -12…0 (inOut/out), body.sy 0.94…1.05 (inOut), body.sx 0.96…1.05 (inOut) | [[0,"victory"],[800,"rest"]] | {} |
| dodge | 520/40: body.x -30…0 (inOut/out), body.y -10…0 (inOut/out), body.rot -6…0 (inOut/out) | [[0,"rest"]] | {} |
| g_shoot | 900/100: body.rot -3…3 (inOut/in/out), body.x -8…8 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[340,"attack"],[780,"rest"]] | {} |
| g_breath | 1000/100: body.rot -7…7 (inOut/in/out), body.x -6…6 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_charge | 1000/100: body.rot -6…6 (inOut/in/out), body.x -20…20 (inOut/in/out), body.sx 0.94…1.14 (inOut/in/outBack), body.sy 0.86…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_lash | 900/100: body.rot -10…10 (inOut/in/out), body.x -10…10 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[720,"rest"]] | {} |
| g_roar | 1000/100: body.rot -4…4 (inOut/in/out), body.x -4…4 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), body.y -4…0 (inOut), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[360,"attack"],[880,"rest"]] | {} |
| g_slam | 1100/100: body.y -18…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[600,"attack"],[1000,"rest"]] | {} |
| g_summon_ground | 1100/100: body.y -4…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_summon_sky | 1100/100: body.y -16…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.1 (inOut/in/outBack), body.sy 0.9…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_channel | 1200/100: body.y -8…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.08 (inOut/in/outBack), body.sy 0.92…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[430,"cast"],[1100,"rest"]] | {} |
| g_brace | 900/100: body.sx 1…1.08 (inOut/in/outBack), body.sy 0.92…1 (inOut/in/outBack), body.x -6…0 (inOut/in) | [[0,"rest"]] | {} |
| ultimate | 1600/100: body.y -20…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.16 (inOut/in/outBack), body.sy 0.84…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[820,"attack"],[1500,"rest"]] | {} |


#### Clip `pig_dragon`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2400/160: head.rot 0…1.5 (inOut), body.x 0…0.8 (inOut) | [[0,"rest"]] | {} |
| idle_look | 1600/100: head.rot -3…2 (inOut/out) | [[0,"rest"]] | {} |
| idle_hop | 800/100: body.y -10…0 (inOut/out/in), body.sy 0.94…1.05 (inOut/in/out), body.sx 0.96…1.05 (inOut/in/out) | [[0,"rest"]] | {} |
| move | 560/100: body.y -12…0 (inOut/out/in), body.sy 0.95…1.04 (inOut), body.sx 0.97…1.04 (inOut), body.rot 3…3 () | [[0,"rest"]] | {} |
| attack | 980/100: body.rot -5…5 (inOut/in/out), body.x -12…12 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[800,"rest"]] | {} |
| cast | 1100/100: body.y -14…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.12 (inOut/in/outBack), body.sy 0.88…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| hurt | 560/30: body.x -14…0 (out/inOut), body.rot -9…3 (out/inOut), body.sx 0.97…1.08 (out/inOut), body.sy 0.9…1.03 (out/inOut), head.rot -6…3 (inOut) | [[0,"hurt"],[470,"rest"]] | {} |
| hurt_heavy | 780/30: body.x -24…0 (out/inOut), body.rot -13…4 (out/inOut), body.sx 0.96…1.12 (out/inOut), body.sy 0.86…1.04 (out/inOut), head.rot -8…4 (inOut) | [[0,"hurt"],[690,"rest"]] | {} |
| ko | 900/40: body.sy 0.86…1.04 (inOut/out), body.sx 0.98…1.1 (inOut/out), body.x -10…0 (out/inOut) | [[0,"hurt"],[200,"ko"]] | {} |
| victory | 1400/120: body.y -26…0 (inOut/out/in), body.sy 0.92…1.06 (inOut), body.sx 0.95…1.07 (inOut), head.rot -3…3 (inOut) | [[0,"victory"]] | {} |
| guard | 600/100: body.sx 1…1.05 (inOut), body.sy 0.94…1 (inOut), body.x -6…0 (inOut) | [[0,"rest"]] | {} |
| stunned | 1200/100: body.rot -4…4 (inOut), head.rot -3…3 (inOut) | [[0,"hurt"]] | {} |
| buff | 900/100: body.y -12…0 (inOut/out), body.sy 0.94…1.05 (inOut), body.sx 0.96…1.05 (inOut) | [[0,"victory"],[800,"rest"]] | {} |
| dodge | 520/40: body.x -30…0 (inOut/out), body.y -10…0 (inOut/out), body.rot -6…0 (inOut/out) | [[0,"rest"]] | {} |
| g_shoot | 900/100: body.rot -3…3 (inOut/in/out), body.x -8…8 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[340,"attack"],[780,"rest"]] | {} |
| g_breath | 1000/100: body.rot -7…7 (inOut/in/out), body.x -6…6 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_charge | 1000/100: body.rot -6…6 (inOut/in/out), body.x -20…20 (inOut/in/out), body.sx 0.94…1.14 (inOut/in/outBack), body.sy 0.86…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_lash | 900/100: body.rot -10…10 (inOut/in/out), body.x -10…10 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[720,"rest"]] | {} |
| g_roar | 1000/100: body.rot -4…4 (inOut/in/out), body.x -4…4 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), body.y -4…0 (inOut), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[360,"attack"],[880,"rest"]] | {} |
| g_slam | 1100/100: body.y -18…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[600,"attack"],[1000,"rest"]] | {} |
| g_summon_ground | 1100/100: body.y -4…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_summon_sky | 1100/100: body.y -16…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.1 (inOut/in/outBack), body.sy 0.9…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_channel | 1200/100: body.y -8…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.08 (inOut/in/outBack), body.sy 0.92…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[430,"cast"],[1100,"rest"]] | {} |
| g_brace | 900/100: body.sx 1…1.08 (inOut/in/outBack), body.sy 0.92…1 (inOut/in/outBack), body.x -6…0 (inOut/in) | [[0,"rest"]] | {} |
| ultimate | 1600/100: body.y -20…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.16 (inOut/in/outBack), body.sy 0.84…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[820,"attack"],[1500,"rest"]] | {} |


#### Clip `pig_galaxy`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2400/160: head.rot 0…1.5 (inOut), body.x 0…0.8 (inOut) | [[0,"rest"]] | {} |
| idle_look | 1600/100: head.rot -3…2 (inOut/out) | [[0,"rest"]] | {} |
| idle_hop | 800/100: body.y -10…0 (inOut/out/in), body.sy 0.94…1.05 (inOut/in/out), body.sx 0.96…1.05 (inOut/in/out) | [[0,"rest"]] | {} |
| move | 560/100: body.y -12…0 (inOut/out/in), body.sy 0.95…1.04 (inOut), body.sx 0.97…1.04 (inOut), body.rot 3…3 () | [[0,"rest"]] | {} |
| attack | 980/100: body.rot -5…5 (inOut/in/out), body.x -12…12 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[800,"rest"]] | {} |
| cast | 1100/100: body.y -14…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.12 (inOut/in/outBack), body.sy 0.88…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| hurt | 560/30: body.x -14…0 (out/inOut), body.rot -9…3 (out/inOut), body.sx 0.97…1.08 (out/inOut), body.sy 0.9…1.03 (out/inOut), head.rot -6…3 (inOut) | [[0,"hurt"],[470,"rest"]] | {} |
| hurt_heavy | 780/30: body.x -24…0 (out/inOut), body.rot -13…4 (out/inOut), body.sx 0.96…1.12 (out/inOut), body.sy 0.86…1.04 (out/inOut), head.rot -8…4 (inOut) | [[0,"hurt"],[690,"rest"]] | {} |
| ko | 900/40: body.sy 0.86…1.04 (inOut/out), body.sx 0.98…1.1 (inOut/out), body.x -10…0 (out/inOut) | [[0,"hurt"],[200,"ko"]] | {} |
| victory | 1400/120: body.y -26…0 (inOut/out/in), body.sy 0.92…1.06 (inOut), body.sx 0.95…1.07 (inOut), head.rot -3…3 (inOut) | [[0,"victory"]] | {} |
| guard | 600/100: body.sx 1…1.05 (inOut), body.sy 0.94…1 (inOut), body.x -6…0 (inOut) | [[0,"rest"]] | {} |
| stunned | 1200/100: body.rot -4…4 (inOut), head.rot -3…3 (inOut) | [[0,"hurt"]] | {} |
| buff | 900/100: body.y -12…0 (inOut/out), body.sy 0.94…1.05 (inOut), body.sx 0.96…1.05 (inOut) | [[0,"victory"],[800,"rest"]] | {} |
| dodge | 520/40: body.x -30…0 (inOut/out), body.y -10…0 (inOut/out), body.rot -6…0 (inOut/out) | [[0,"rest"]] | {} |
| g_shoot | 900/100: body.rot -3…3 (inOut/in/out), body.x -8…8 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[340,"attack"],[780,"rest"]] | {} |
| g_breath | 1000/100: body.rot -7…7 (inOut/in/out), body.x -6…6 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_charge | 1000/100: body.rot -6…6 (inOut/in/out), body.x -20…20 (inOut/in/out), body.sx 0.94…1.14 (inOut/in/outBack), body.sy 0.86…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_lash | 900/100: body.rot -10…10 (inOut/in/out), body.x -10…10 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[720,"rest"]] | {} |
| g_roar | 1000/100: body.rot -4…4 (inOut/in/out), body.x -4…4 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), body.y -4…0 (inOut), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[360,"attack"],[880,"rest"]] | {} |
| g_slam | 1100/100: body.y -18…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[600,"attack"],[1000,"rest"]] | {} |
| g_summon_ground | 1100/100: body.y -4…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_summon_sky | 1100/100: body.y -16…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.1 (inOut/in/outBack), body.sy 0.9…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_channel | 1200/100: body.y -8…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.08 (inOut/in/outBack), body.sy 0.92…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[430,"cast"],[1100,"rest"]] | {} |
| g_brace | 900/100: body.sx 1…1.08 (inOut/in/outBack), body.sy 0.92…1 (inOut/in/outBack), body.x -6…0 (inOut/in) | [[0,"rest"]] | {} |
| ultimate | 1600/100: body.y -20…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.16 (inOut/in/outBack), body.sy 0.84…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[820,"attack"],[1500,"rest"]] | {} |


#### Clip `pig_hedgehog`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2400/160: head.rot 0…1.5 (inOut), body.x 0…0.8 (inOut) | [[0,"rest"]] | {} |
| idle_look | 1600/100: head.rot -3…2 (inOut/out) | [[0,"rest"]] | {} |
| idle_hop | 800/100: body.y -10…0 (inOut/out/in), body.sy 0.94…1.05 (inOut/in/out), body.sx 0.96…1.05 (inOut/in/out) | [[0,"rest"]] | {} |
| move | 560/100: body.y -12…0 (inOut/out/in), body.sy 0.95…1.04 (inOut), body.sx 0.97…1.04 (inOut), body.rot 3…3 () | [[0,"rest"]] | {} |
| attack | 980/100: body.rot -5…5 (inOut/in/out), body.x -12…12 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[800,"rest"]] | {} |
| cast | 1100/100: body.y -14…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.12 (inOut/in/outBack), body.sy 0.88…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| hurt | 560/30: body.x -14…0 (out/inOut), body.rot -9…3 (out/inOut), body.sx 0.97…1.08 (out/inOut), body.sy 0.9…1.03 (out/inOut), head.rot -6…3 (inOut) | [[0,"hurt"],[470,"rest"]] | {} |
| hurt_heavy | 780/30: body.x -24…0 (out/inOut), body.rot -13…4 (out/inOut), body.sx 0.96…1.12 (out/inOut), body.sy 0.86…1.04 (out/inOut), head.rot -8…4 (inOut) | [[0,"hurt"],[690,"rest"]] | {} |
| ko | 900/40: body.sy 0.86…1.04 (inOut/out), body.sx 0.98…1.1 (inOut/out), body.x -10…0 (out/inOut) | [[0,"hurt"],[200,"ko"]] | {} |
| victory | 1400/120: body.y -26…0 (inOut/out/in), body.sy 0.92…1.06 (inOut), body.sx 0.95…1.07 (inOut), head.rot -3…3 (inOut) | [[0,"victory"]] | {} |
| guard | 600/100: body.sx 1…1.05 (inOut), body.sy 0.94…1 (inOut), body.x -6…0 (inOut) | [[0,"rest"]] | {} |
| stunned | 1200/100: body.rot -4…4 (inOut), head.rot -3…3 (inOut) | [[0,"hurt"]] | {} |
| buff | 900/100: body.y -12…0 (inOut/out), body.sy 0.94…1.05 (inOut), body.sx 0.96…1.05 (inOut) | [[0,"victory"],[800,"rest"]] | {} |
| dodge | 520/40: body.x -30…0 (inOut/out), body.y -10…0 (inOut/out), body.rot -6…0 (inOut/out) | [[0,"rest"]] | {} |
| g_shoot | 900/100: body.rot -3…3 (inOut/in/out), body.x -8…8 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[340,"attack"],[780,"rest"]] | {} |
| g_breath | 1000/100: body.rot -7…7 (inOut/in/out), body.x -6…6 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_charge | 1000/100: body.rot -6…6 (inOut/in/out), body.x -20…20 (inOut/in/out), body.sx 0.94…1.14 (inOut/in/outBack), body.sy 0.86…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_lash | 900/100: body.rot -10…10 (inOut/in/out), body.x -10…10 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[720,"rest"]] | {} |
| g_roar | 1000/100: body.rot -4…4 (inOut/in/out), body.x -4…4 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), body.y -4…0 (inOut), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[360,"attack"],[880,"rest"]] | {} |
| g_slam | 1100/100: body.y -18…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[600,"attack"],[1000,"rest"]] | {} |
| g_summon_ground | 1100/100: body.y -4…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_summon_sky | 1100/100: body.y -16…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.1 (inOut/in/outBack), body.sy 0.9…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_channel | 1200/100: body.y -8…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.08 (inOut/in/outBack), body.sy 0.92…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[430,"cast"],[1100,"rest"]] | {} |
| g_brace | 900/100: body.sx 1…1.08 (inOut/in/outBack), body.sy 0.92…1 (inOut/in/outBack), body.x -6…0 (inOut/in) | [[0,"rest"]] | {} |
| ultimate | 1600/100: body.y -20…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.16 (inOut/in/outBack), body.sy 0.84…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[820,"attack"],[1500,"rest"]] | {} |


#### Clip `pig_knight`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2400/160: head.rot 0…1.5 (inOut), body.x 0…0.8 (inOut) | [[0,"rest"]] | {} |
| idle_look | 1600/100: head.rot -3…2 (inOut/out) | [[0,"rest"]] | {} |
| idle_hop | 800/100: body.y -10…0 (inOut/out/in), body.sy 0.94…1.05 (inOut/in/out), body.sx 0.96…1.05 (inOut/in/out) | [[0,"rest"]] | {} |
| move | 560/100: body.y -12…0 (inOut/out/in), body.sy 0.95…1.04 (inOut), body.sx 0.97…1.04 (inOut), body.rot 3…3 () | [[0,"rest"]] | {} |
| attack | 980/100: body.rot -5…5 (inOut/in/out), body.x -12…12 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[800,"rest"]] | {} |
| cast | 1100/100: body.y -14…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.12 (inOut/in/outBack), body.sy 0.88…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| hurt | 560/30: body.x -14…0 (out/inOut), body.rot -9…3 (out/inOut), body.sx 0.97…1.08 (out/inOut), body.sy 0.9…1.03 (out/inOut), head.rot -6…3 (inOut) | [[0,"hurt"],[470,"rest"]] | {} |
| hurt_heavy | 780/30: body.x -24…0 (out/inOut), body.rot -13…4 (out/inOut), body.sx 0.96…1.12 (out/inOut), body.sy 0.86…1.04 (out/inOut), head.rot -8…4 (inOut) | [[0,"hurt"],[690,"rest"]] | {} |
| ko | 900/40: body.sy 0.86…1.04 (inOut/out), body.sx 0.98…1.1 (inOut/out), body.x -10…0 (out/inOut) | [[0,"hurt"],[200,"ko"]] | {} |
| victory | 1400/120: body.y -26…0 (inOut/out/in), body.sy 0.92…1.06 (inOut), body.sx 0.95…1.07 (inOut), head.rot -3…3 (inOut) | [[0,"victory"]] | {} |
| guard | 600/100: body.sx 1…1.05 (inOut), body.sy 0.94…1 (inOut), body.x -6…0 (inOut) | [[0,"rest"]] | {} |
| stunned | 1200/100: body.rot -4…4 (inOut), head.rot -3…3 (inOut) | [[0,"hurt"]] | {} |
| buff | 900/100: body.y -12…0 (inOut/out), body.sy 0.94…1.05 (inOut), body.sx 0.96…1.05 (inOut) | [[0,"victory"],[800,"rest"]] | {} |
| dodge | 520/40: body.x -30…0 (inOut/out), body.y -10…0 (inOut/out), body.rot -6…0 (inOut/out) | [[0,"rest"]] | {} |
| g_shoot | 900/100: body.rot -3…3 (inOut/in/out), body.x -8…8 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[340,"attack"],[780,"rest"]] | {} |
| g_breath | 1000/100: body.rot -7…7 (inOut/in/out), body.x -6…6 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_charge | 1000/100: body.rot -6…6 (inOut/in/out), body.x -20…20 (inOut/in/out), body.sx 0.94…1.14 (inOut/in/outBack), body.sy 0.86…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_lash | 900/100: body.rot -10…10 (inOut/in/out), body.x -10…10 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[720,"rest"]] | {} |
| g_roar | 1000/100: body.rot -4…4 (inOut/in/out), body.x -4…4 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), body.y -4…0 (inOut), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[360,"attack"],[880,"rest"]] | {} |
| g_slam | 1100/100: body.y -18…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[600,"attack"],[1000,"rest"]] | {} |
| g_summon_ground | 1100/100: body.y -4…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_summon_sky | 1100/100: body.y -16…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.1 (inOut/in/outBack), body.sy 0.9…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_channel | 1200/100: body.y -8…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.08 (inOut/in/outBack), body.sy 0.92…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[430,"cast"],[1100,"rest"]] | {} |
| g_brace | 900/100: body.sx 1…1.08 (inOut/in/outBack), body.sy 0.92…1 (inOut/in/outBack), body.x -6…0 (inOut/in) | [[0,"rest"]] | {} |
| ultimate | 1600/100: body.y -20…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.16 (inOut/in/outBack), body.sy 0.84…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[820,"attack"],[1500,"rest"]] | {} |


#### Clip `pig_ninja`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2400/160: head.rot 0…1.5 (inOut), body.x 0…0.8 (inOut) | [[0,"rest"]] | {} |
| idle_look | 1600/100: head.rot -3…2 (inOut/out) | [[0,"rest"]] | {} |
| idle_hop | 800/100: body.y -10…0 (inOut/out/in), body.sy 0.94…1.05 (inOut/in/out), body.sx 0.96…1.05 (inOut/in/out) | [[0,"rest"]] | {} |
| move | 560/100: body.y -12…0 (inOut/out/in), body.sy 0.95…1.04 (inOut), body.sx 0.97…1.04 (inOut), body.rot 3…3 () | [[0,"rest"]] | {} |
| attack | 980/100: body.rot -5…5 (inOut/in/out), body.x -12…12 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[800,"rest"]] | {} |
| cast | 1100/100: body.y -14…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.12 (inOut/in/outBack), body.sy 0.88…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| hurt | 560/30: body.x -14…0 (out/inOut), body.rot -9…3 (out/inOut), body.sx 0.97…1.08 (out/inOut), body.sy 0.9…1.03 (out/inOut), head.rot -6…3 (inOut) | [[0,"hurt"],[470,"rest"]] | {} |
| hurt_heavy | 780/30: body.x -24…0 (out/inOut), body.rot -13…4 (out/inOut), body.sx 0.96…1.12 (out/inOut), body.sy 0.86…1.04 (out/inOut), head.rot -8…4 (inOut) | [[0,"hurt"],[690,"rest"]] | {} |
| ko | 900/40: body.sy 0.86…1.04 (inOut/out), body.sx 0.98…1.1 (inOut/out), body.x -10…0 (out/inOut) | [[0,"hurt"],[200,"ko"]] | {} |
| victory | 1400/120: body.y -26…0 (inOut/out/in), body.sy 0.92…1.06 (inOut), body.sx 0.95…1.07 (inOut), head.rot -3…3 (inOut) | [[0,"victory"]] | {} |
| guard | 600/100: body.sx 1…1.05 (inOut), body.sy 0.94…1 (inOut), body.x -6…0 (inOut) | [[0,"rest"]] | {} |
| stunned | 1200/100: body.rot -4…4 (inOut), head.rot -3…3 (inOut) | [[0,"hurt"]] | {} |
| buff | 900/100: body.y -12…0 (inOut/out), body.sy 0.94…1.05 (inOut), body.sx 0.96…1.05 (inOut) | [[0,"victory"],[800,"rest"]] | {} |
| dodge | 520/40: body.x -30…0 (inOut/out), body.y -10…0 (inOut/out), body.rot -6…0 (inOut/out) | [[0,"rest"]] | {} |
| g_shoot | 900/100: body.rot -3…3 (inOut/in/out), body.x -8…8 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[340,"attack"],[780,"rest"]] | {} |
| g_breath | 1000/100: body.rot -7…7 (inOut/in/out), body.x -6…6 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_charge | 1000/100: body.rot -6…6 (inOut/in/out), body.x -20…20 (inOut/in/out), body.sx 0.94…1.14 (inOut/in/outBack), body.sy 0.86…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_lash | 900/100: body.rot -10…10 (inOut/in/out), body.x -10…10 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[720,"rest"]] | {} |
| g_roar | 1000/100: body.rot -4…4 (inOut/in/out), body.x -4…4 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), body.y -4…0 (inOut), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[360,"attack"],[880,"rest"]] | {} |
| g_slam | 1100/100: body.y -18…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[600,"attack"],[1000,"rest"]] | {} |
| g_summon_ground | 1100/100: body.y -4…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_summon_sky | 1100/100: body.y -16…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.1 (inOut/in/outBack), body.sy 0.9…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_channel | 1200/100: body.y -8…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.08 (inOut/in/outBack), body.sy 0.92…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[430,"cast"],[1100,"rest"]] | {} |
| g_brace | 900/100: body.sx 1…1.08 (inOut/in/outBack), body.sy 0.92…1 (inOut/in/outBack), body.x -6…0 (inOut/in) | [[0,"rest"]] | {} |
| ultimate | 1600/100: body.y -20…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.16 (inOut/in/outBack), body.sy 0.84…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[820,"attack"],[1500,"rest"]] | {} |


#### Clip `pig_phoenix`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2400/160: head.rot 0…1.5 (inOut), body.x 0…0.8 (inOut) | [[0,"rest"]] | {} |
| idle_look | 1600/100: head.rot -3…2 (inOut/out) | [[0,"rest"]] | {} |
| idle_hop | 800/100: body.y -10…0 (inOut/out/in), body.sy 0.94…1.05 (inOut/in/out), body.sx 0.96…1.05 (inOut/in/out) | [[0,"rest"]] | {} |
| move | 560/100: body.y -12…0 (inOut/out/in), body.sy 0.95…1.04 (inOut), body.sx 0.97…1.04 (inOut), body.rot 3…3 () | [[0,"rest"]] | {} |
| attack | 980/100: body.rot -5…5 (inOut/in/out), body.x -12…12 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[800,"rest"]] | {} |
| cast | 1100/100: body.y -14…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.12 (inOut/in/outBack), body.sy 0.88…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| hurt | 560/30: body.x -14…0 (out/inOut), body.rot -9…3 (out/inOut), body.sx 0.97…1.08 (out/inOut), body.sy 0.9…1.03 (out/inOut), head.rot -6…3 (inOut) | [[0,"hurt"],[470,"rest"]] | {} |
| hurt_heavy | 780/30: body.x -24…0 (out/inOut), body.rot -13…4 (out/inOut), body.sx 0.96…1.12 (out/inOut), body.sy 0.86…1.04 (out/inOut), head.rot -8…4 (inOut) | [[0,"hurt"],[690,"rest"]] | {} |
| ko | 900/40: body.sy 0.86…1.04 (inOut/out), body.sx 0.98…1.1 (inOut/out), body.x -10…0 (out/inOut) | [[0,"hurt"],[200,"ko"]] | {} |
| victory | 1400/120: body.y -26…0 (inOut/out/in), body.sy 0.92…1.06 (inOut), body.sx 0.95…1.07 (inOut), head.rot -3…3 (inOut) | [[0,"victory"]] | {} |
| guard | 600/100: body.sx 1…1.05 (inOut), body.sy 0.94…1 (inOut), body.x -6…0 (inOut) | [[0,"rest"]] | {} |
| stunned | 1200/100: body.rot -4…4 (inOut), head.rot -3…3 (inOut) | [[0,"hurt"]] | {} |
| buff | 900/100: body.y -12…0 (inOut/out), body.sy 0.94…1.05 (inOut), body.sx 0.96…1.05 (inOut) | [[0,"victory"],[800,"rest"]] | {} |
| dodge | 520/40: body.x -30…0 (inOut/out), body.y -10…0 (inOut/out), body.rot -6…0 (inOut/out) | [[0,"rest"]] | {} |
| g_shoot | 900/100: body.rot -3…3 (inOut/in/out), body.x -8…8 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[340,"attack"],[780,"rest"]] | {} |
| g_breath | 1000/100: body.rot -7…7 (inOut/in/out), body.x -6…6 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_charge | 1000/100: body.rot -6…6 (inOut/in/out), body.x -20…20 (inOut/in/out), body.sx 0.94…1.14 (inOut/in/outBack), body.sy 0.86…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_lash | 900/100: body.rot -10…10 (inOut/in/out), body.x -10…10 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[720,"rest"]] | {} |
| g_roar | 1000/100: body.rot -4…4 (inOut/in/out), body.x -4…4 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), body.y -4…0 (inOut), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[360,"attack"],[880,"rest"]] | {} |
| g_slam | 1100/100: body.y -18…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[600,"attack"],[1000,"rest"]] | {} |
| g_summon_ground | 1100/100: body.y -4…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_summon_sky | 1100/100: body.y -16…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.1 (inOut/in/outBack), body.sy 0.9…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_channel | 1200/100: body.y -8…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.08 (inOut/in/outBack), body.sy 0.92…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[430,"cast"],[1100,"rest"]] | {} |
| g_brace | 900/100: body.sx 1…1.08 (inOut/in/outBack), body.sy 0.92…1 (inOut/in/outBack), body.x -6…0 (inOut/in) | [[0,"rest"]] | {} |
| ultimate | 1600/100: body.y -20…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.16 (inOut/in/outBack), body.sy 0.84…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[820,"attack"],[1500,"rest"]] | {} |


#### Clip `pig_pirate`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2400/160: head.rot 0…1.5 (inOut), body.x 0…0.8 (inOut) | [[0,"rest"]] | {} |
| idle_look | 1600/100: head.rot -3…2 (inOut/out) | [[0,"rest"]] | {} |
| idle_hop | 800/100: body.y -10…0 (inOut/out/in), body.sy 0.94…1.05 (inOut/in/out), body.sx 0.96…1.05 (inOut/in/out) | [[0,"rest"]] | {} |
| move | 560/100: body.y -12…0 (inOut/out/in), body.sy 0.95…1.04 (inOut), body.sx 0.97…1.04 (inOut), body.rot 3…3 () | [[0,"rest"]] | {} |
| attack | 980/100: body.rot -5…5 (inOut/in/out), body.x -12…12 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[800,"rest"]] | {} |
| cast | 1100/100: body.y -14…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.12 (inOut/in/outBack), body.sy 0.88…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| hurt | 560/30: body.x -14…0 (out/inOut), body.rot -9…3 (out/inOut), body.sx 0.97…1.08 (out/inOut), body.sy 0.9…1.03 (out/inOut), head.rot -6…3 (inOut) | [[0,"hurt"],[470,"rest"]] | {} |
| hurt_heavy | 780/30: body.x -24…0 (out/inOut), body.rot -13…4 (out/inOut), body.sx 0.96…1.12 (out/inOut), body.sy 0.86…1.04 (out/inOut), head.rot -8…4 (inOut) | [[0,"hurt"],[690,"rest"]] | {} |
| ko | 900/40: body.sy 0.86…1.04 (inOut/out), body.sx 0.98…1.1 (inOut/out), body.x -10…0 (out/inOut) | [[0,"hurt"],[200,"ko"]] | {} |
| victory | 1400/120: body.y -26…0 (inOut/out/in), body.sy 0.92…1.06 (inOut), body.sx 0.95…1.07 (inOut), head.rot -3…3 (inOut) | [[0,"victory"]] | {} |
| guard | 600/100: body.sx 1…1.05 (inOut), body.sy 0.94…1 (inOut), body.x -6…0 (inOut) | [[0,"rest"]] | {} |
| stunned | 1200/100: body.rot -4…4 (inOut), head.rot -3…3 (inOut) | [[0,"hurt"]] | {} |
| buff | 900/100: body.y -12…0 (inOut/out), body.sy 0.94…1.05 (inOut), body.sx 0.96…1.05 (inOut) | [[0,"victory"],[800,"rest"]] | {} |
| dodge | 520/40: body.x -30…0 (inOut/out), body.y -10…0 (inOut/out), body.rot -6…0 (inOut/out) | [[0,"rest"]] | {} |
| g_shoot | 900/100: body.rot -3…3 (inOut/in/out), body.x -8…8 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[340,"attack"],[780,"rest"]] | {} |
| g_breath | 1000/100: body.rot -7…7 (inOut/in/out), body.x -6…6 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_charge | 1000/100: body.rot -6…6 (inOut/in/out), body.x -20…20 (inOut/in/out), body.sx 0.94…1.14 (inOut/in/outBack), body.sy 0.86…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_lash | 900/100: body.rot -10…10 (inOut/in/out), body.x -10…10 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[720,"rest"]] | {} |
| g_roar | 1000/100: body.rot -4…4 (inOut/in/out), body.x -4…4 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), body.y -4…0 (inOut), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[360,"attack"],[880,"rest"]] | {} |
| g_slam | 1100/100: body.y -18…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[600,"attack"],[1000,"rest"]] | {} |
| g_summon_ground | 1100/100: body.y -4…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_summon_sky | 1100/100: body.y -16…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.1 (inOut/in/outBack), body.sy 0.9…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_channel | 1200/100: body.y -8…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.08 (inOut/in/outBack), body.sy 0.92…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[430,"cast"],[1100,"rest"]] | {} |
| g_brace | 900/100: body.sx 1…1.08 (inOut/in/outBack), body.sy 0.92…1 (inOut/in/outBack), body.x -6…0 (inOut/in) | [[0,"rest"]] | {} |
| ultimate | 1600/100: body.y -20…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.16 (inOut/in/outBack), body.sy 0.84…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[820,"attack"],[1500,"rest"]] | {} |


#### Clip `pig_poseidon`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2400/160: head.rot 0…1.5 (inOut), body.x 0…0.8 (inOut) | [[0,"rest"]] | {} |
| idle_look | 1600/100: head.rot -3…2 (inOut/out) | [[0,"rest"]] | {} |
| idle_hop | 800/100: body.y -10…0 (inOut/out/in), body.sy 0.94…1.05 (inOut/in/out), body.sx 0.96…1.05 (inOut/in/out) | [[0,"rest"]] | {} |
| move | 560/100: body.y -12…0 (inOut/out/in), body.sy 0.95…1.04 (inOut), body.sx 0.97…1.04 (inOut), body.rot 3…3 () | [[0,"rest"]] | {} |
| attack | 980/100: body.rot -5…5 (inOut/in/out), body.x -12…12 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[800,"rest"]] | {} |
| cast | 1100/100: body.y -14…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.12 (inOut/in/outBack), body.sy 0.88…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| hurt | 560/30: body.x -14…0 (out/inOut), body.rot -9…3 (out/inOut), body.sx 0.97…1.08 (out/inOut), body.sy 0.9…1.03 (out/inOut), head.rot -6…3 (inOut) | [[0,"hurt"],[470,"rest"]] | {} |
| hurt_heavy | 780/30: body.x -24…0 (out/inOut), body.rot -13…4 (out/inOut), body.sx 0.96…1.12 (out/inOut), body.sy 0.86…1.04 (out/inOut), head.rot -8…4 (inOut) | [[0,"hurt"],[690,"rest"]] | {} |
| ko | 900/40: body.sy 0.86…1.04 (inOut/out), body.sx 0.98…1.1 (inOut/out), body.x -10…0 (out/inOut) | [[0,"hurt"],[200,"ko"]] | {} |
| victory | 1400/120: body.y -26…0 (inOut/out/in), body.sy 0.92…1.06 (inOut), body.sx 0.95…1.07 (inOut), head.rot -3…3 (inOut) | [[0,"victory"]] | {} |
| guard | 600/100: body.sx 1…1.05 (inOut), body.sy 0.94…1 (inOut), body.x -6…0 (inOut) | [[0,"rest"]] | {} |
| stunned | 1200/100: body.rot -4…4 (inOut), head.rot -3…3 (inOut) | [[0,"hurt"]] | {} |
| buff | 900/100: body.y -12…0 (inOut/out), body.sy 0.94…1.05 (inOut), body.sx 0.96…1.05 (inOut) | [[0,"victory"],[800,"rest"]] | {} |
| dodge | 520/40: body.x -30…0 (inOut/out), body.y -10…0 (inOut/out), body.rot -6…0 (inOut/out) | [[0,"rest"]] | {} |
| g_shoot | 900/100: body.rot -3…3 (inOut/in/out), body.x -8…8 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[340,"attack"],[780,"rest"]] | {} |
| g_breath | 1000/100: body.rot -7…7 (inOut/in/out), body.x -6…6 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_charge | 1000/100: body.rot -6…6 (inOut/in/out), body.x -20…20 (inOut/in/out), body.sx 0.94…1.14 (inOut/in/outBack), body.sy 0.86…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_lash | 900/100: body.rot -10…10 (inOut/in/out), body.x -10…10 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[720,"rest"]] | {} |
| g_roar | 1000/100: body.rot -4…4 (inOut/in/out), body.x -4…4 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), body.y -4…0 (inOut), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[360,"attack"],[880,"rest"]] | {} |
| g_slam | 1100/100: body.y -18…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[600,"attack"],[1000,"rest"]] | {} |
| g_summon_ground | 1100/100: body.y -4…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_summon_sky | 1100/100: body.y -16…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.1 (inOut/in/outBack), body.sy 0.9…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_channel | 1200/100: body.y -8…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.08 (inOut/in/outBack), body.sy 0.92…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[430,"cast"],[1100,"rest"]] | {} |
| g_brace | 900/100: body.sx 1…1.08 (inOut/in/outBack), body.sy 0.92…1 (inOut/in/outBack), body.x -6…0 (inOut/in) | [[0,"rest"]] | {} |
| ultimate | 1600/100: body.y -20…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.16 (inOut/in/outBack), body.sy 0.84…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[820,"attack"],[1500,"rest"]] | {} |


#### Clip `pig_robot`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2400/160: head.rot 0…1.5 (inOut), body.x 0…0.8 (inOut) | [[0,"rest"]] | {} |
| idle_look | 1600/100: head.rot -3…2 (inOut/out) | [[0,"rest"]] | {} |
| idle_hop | 800/100: body.y -10…0 (inOut/out/in), body.sy 0.94…1.05 (inOut/in/out), body.sx 0.96…1.05 (inOut/in/out) | [[0,"rest"]] | {} |
| move | 560/100: body.y -12…0 (inOut/out/in), body.sy 0.95…1.04 (inOut), body.sx 0.97…1.04 (inOut), body.rot 3…3 () | [[0,"rest"]] | {} |
| attack | 980/100: body.rot -5…5 (inOut/in/out), body.x -12…12 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[800,"rest"]] | {} |
| cast | 1100/100: body.y -14…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.12 (inOut/in/outBack), body.sy 0.88…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| hurt | 560/30: body.x -14…0 (out/inOut), body.rot -9…3 (out/inOut), body.sx 0.97…1.08 (out/inOut), body.sy 0.9…1.03 (out/inOut), head.rot -6…3 (inOut) | [[0,"hurt"],[470,"rest"]] | {} |
| hurt_heavy | 780/30: body.x -24…0 (out/inOut), body.rot -13…4 (out/inOut), body.sx 0.96…1.12 (out/inOut), body.sy 0.86…1.04 (out/inOut), head.rot -8…4 (inOut) | [[0,"hurt"],[690,"rest"]] | {} |
| ko | 900/40: body.sy 0.86…1.04 (inOut/out), body.sx 0.98…1.1 (inOut/out), body.x -10…0 (out/inOut) | [[0,"hurt"],[200,"ko"]] | {} |
| victory | 1400/120: body.y -26…0 (inOut/out/in), body.sy 0.92…1.06 (inOut), body.sx 0.95…1.07 (inOut), head.rot -3…3 (inOut) | [[0,"victory"]] | {} |
| guard | 600/100: body.sx 1…1.05 (inOut), body.sy 0.94…1 (inOut), body.x -6…0 (inOut) | [[0,"rest"]] | {} |
| stunned | 1200/100: body.rot -4…4 (inOut), head.rot -3…3 (inOut) | [[0,"hurt"]] | {} |
| buff | 900/100: body.y -12…0 (inOut/out), body.sy 0.94…1.05 (inOut), body.sx 0.96…1.05 (inOut) | [[0,"victory"],[800,"rest"]] | {} |
| dodge | 520/40: body.x -30…0 (inOut/out), body.y -10…0 (inOut/out), body.rot -6…0 (inOut/out) | [[0,"rest"]] | {} |
| g_shoot | 900/100: body.rot -3…3 (inOut/in/out), body.x -8…8 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[340,"attack"],[780,"rest"]] | {} |
| g_breath | 1000/100: body.rot -7…7 (inOut/in/out), body.x -6…6 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_charge | 1000/100: body.rot -6…6 (inOut/in/out), body.x -20…20 (inOut/in/out), body.sx 0.94…1.14 (inOut/in/outBack), body.sy 0.86…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_lash | 900/100: body.rot -10…10 (inOut/in/out), body.x -10…10 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[720,"rest"]] | {} |
| g_roar | 1000/100: body.rot -4…4 (inOut/in/out), body.x -4…4 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), body.y -4…0 (inOut), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[360,"attack"],[880,"rest"]] | {} |
| g_slam | 1100/100: body.y -18…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[600,"attack"],[1000,"rest"]] | {} |
| g_summon_ground | 1100/100: body.y -4…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_summon_sky | 1100/100: body.y -16…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.1 (inOut/in/outBack), body.sy 0.9…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_channel | 1200/100: body.y -8…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.08 (inOut/in/outBack), body.sy 0.92…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[430,"cast"],[1100,"rest"]] | {} |
| g_brace | 900/100: body.sx 1…1.08 (inOut/in/outBack), body.sy 0.92…1 (inOut/in/outBack), body.x -6…0 (inOut/in) | [[0,"rest"]] | {} |
| ultimate | 1600/100: body.y -20…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.16 (inOut/in/outBack), body.sy 0.84…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[820,"attack"],[1500,"rest"]] | {} |


#### Clip `pig_samurai`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2400/160: head.rot 0…1.5 (inOut), body.x 0…0.8 (inOut) | [[0,"rest"]] | {} |
| idle_look | 1600/100: head.rot -3…2 (inOut/out) | [[0,"rest"]] | {} |
| idle_hop | 800/100: body.y -10…0 (inOut/out/in), body.sy 0.94…1.05 (inOut/in/out), body.sx 0.96…1.05 (inOut/in/out) | [[0,"rest"]] | {} |
| move | 560/100: body.y -12…0 (inOut/out/in), body.sy 0.95…1.04 (inOut), body.sx 0.97…1.04 (inOut), body.rot 3…3 () | [[0,"rest"]] | {} |
| attack | 980/100: body.rot -5…5 (inOut/in/out), body.x -12…12 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[800,"rest"]] | {} |
| cast | 1100/100: body.y -14…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.12 (inOut/in/outBack), body.sy 0.88…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| hurt | 560/30: body.x -14…0 (out/inOut), body.rot -9…3 (out/inOut), body.sx 0.97…1.08 (out/inOut), body.sy 0.9…1.03 (out/inOut), head.rot -6…3 (inOut) | [[0,"hurt"],[470,"rest"]] | {} |
| hurt_heavy | 780/30: body.x -24…0 (out/inOut), body.rot -13…4 (out/inOut), body.sx 0.96…1.12 (out/inOut), body.sy 0.86…1.04 (out/inOut), head.rot -8…4 (inOut) | [[0,"hurt"],[690,"rest"]] | {} |
| ko | 900/40: body.sy 0.86…1.04 (inOut/out), body.sx 0.98…1.1 (inOut/out), body.x -10…0 (out/inOut) | [[0,"hurt"],[200,"ko"]] | {} |
| victory | 1400/120: body.y -26…0 (inOut/out/in), body.sy 0.92…1.06 (inOut), body.sx 0.95…1.07 (inOut), head.rot -3…3 (inOut) | [[0,"victory"]] | {} |
| guard | 600/100: body.sx 1…1.05 (inOut), body.sy 0.94…1 (inOut), body.x -6…0 (inOut) | [[0,"rest"]] | {} |
| stunned | 1200/100: body.rot -4…4 (inOut), head.rot -3…3 (inOut) | [[0,"hurt"]] | {} |
| buff | 900/100: body.y -12…0 (inOut/out), body.sy 0.94…1.05 (inOut), body.sx 0.96…1.05 (inOut) | [[0,"victory"],[800,"rest"]] | {} |
| dodge | 520/40: body.x -30…0 (inOut/out), body.y -10…0 (inOut/out), body.rot -6…0 (inOut/out) | [[0,"rest"]] | {} |
| g_shoot | 900/100: body.rot -3…3 (inOut/in/out), body.x -8…8 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[340,"attack"],[780,"rest"]] | {} |
| g_breath | 1000/100: body.rot -7…7 (inOut/in/out), body.x -6…6 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_charge | 1000/100: body.rot -6…6 (inOut/in/out), body.x -20…20 (inOut/in/out), body.sx 0.94…1.14 (inOut/in/outBack), body.sy 0.86…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_lash | 900/100: body.rot -10…10 (inOut/in/out), body.x -10…10 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[720,"rest"]] | {} |
| g_roar | 1000/100: body.rot -4…4 (inOut/in/out), body.x -4…4 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), body.y -4…0 (inOut), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[360,"attack"],[880,"rest"]] | {} |
| g_slam | 1100/100: body.y -18…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[600,"attack"],[1000,"rest"]] | {} |
| g_summon_ground | 1100/100: body.y -4…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_summon_sky | 1100/100: body.y -16…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.1 (inOut/in/outBack), body.sy 0.9…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_channel | 1200/100: body.y -8…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.08 (inOut/in/outBack), body.sy 0.92…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[430,"cast"],[1100,"rest"]] | {} |
| g_brace | 900/100: body.sx 1…1.08 (inOut/in/outBack), body.sy 0.92…1 (inOut/in/outBack), body.x -6…0 (inOut/in) | [[0,"rest"]] | {} |
| ultimate | 1600/100: body.y -20…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.16 (inOut/in/outBack), body.sy 0.84…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[820,"attack"],[1500,"rest"]] | {} |


#### Clip `pig_sunflower`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2400/160: head.rot 0…1.5 (inOut), body.x 0…0.8 (inOut) | [[0,"rest"]] | {} |
| idle_look | 1600/100: head.rot -3…2 (inOut/out) | [[0,"rest"]] | {} |
| idle_hop | 800/100: body.y -10…0 (inOut/out/in), body.sy 0.94…1.05 (inOut/in/out), body.sx 0.96…1.05 (inOut/in/out) | [[0,"rest"]] | {} |
| move | 560/100: body.y -12…0 (inOut/out/in), body.sy 0.95…1.04 (inOut), body.sx 0.97…1.04 (inOut), body.rot 3…3 () | [[0,"rest"]] | {} |
| attack | 980/100: body.rot -5…5 (inOut/in/out), body.x -12…12 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[800,"rest"]] | {} |
| cast | 1100/100: body.y -14…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.12 (inOut/in/outBack), body.sy 0.88…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| hurt | 560/30: body.x -14…0 (out/inOut), body.rot -9…3 (out/inOut), body.sx 0.97…1.08 (out/inOut), body.sy 0.9…1.03 (out/inOut), head.rot -6…3 (inOut) | [[0,"hurt"],[470,"rest"]] | {} |
| hurt_heavy | 780/30: body.x -24…0 (out/inOut), body.rot -13…4 (out/inOut), body.sx 0.96…1.12 (out/inOut), body.sy 0.86…1.04 (out/inOut), head.rot -8…4 (inOut) | [[0,"hurt"],[690,"rest"]] | {} |
| ko | 900/40: body.sy 0.86…1.04 (inOut/out), body.sx 0.98…1.1 (inOut/out), body.x -10…0 (out/inOut) | [[0,"hurt"],[200,"ko"]] | {} |
| victory | 1400/120: body.y -26…0 (inOut/out/in), body.sy 0.92…1.06 (inOut), body.sx 0.95…1.07 (inOut), head.rot -3…3 (inOut) | [[0,"victory"]] | {} |
| guard | 600/100: body.sx 1…1.05 (inOut), body.sy 0.94…1 (inOut), body.x -6…0 (inOut) | [[0,"rest"]] | {} |
| stunned | 1200/100: body.rot -4…4 (inOut), head.rot -3…3 (inOut) | [[0,"hurt"]] | {} |
| buff | 900/100: body.y -12…0 (inOut/out), body.sy 0.94…1.05 (inOut), body.sx 0.96…1.05 (inOut) | [[0,"victory"],[800,"rest"]] | {} |
| dodge | 520/40: body.x -30…0 (inOut/out), body.y -10…0 (inOut/out), body.rot -6…0 (inOut/out) | [[0,"rest"]] | {} |
| g_shoot | 900/100: body.rot -3…3 (inOut/in/out), body.x -8…8 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[340,"attack"],[780,"rest"]] | {} |
| g_breath | 1000/100: body.rot -7…7 (inOut/in/out), body.x -6…6 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_charge | 1000/100: body.rot -6…6 (inOut/in/out), body.x -20…20 (inOut/in/out), body.sx 0.94…1.14 (inOut/in/outBack), body.sy 0.86…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_lash | 900/100: body.rot -10…10 (inOut/in/out), body.x -10…10 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[720,"rest"]] | {} |
| g_roar | 1000/100: body.rot -4…4 (inOut/in/out), body.x -4…4 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), body.y -4…0 (inOut), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[360,"attack"],[880,"rest"]] | {} |
| g_slam | 1100/100: body.y -18…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[600,"attack"],[1000,"rest"]] | {} |
| g_summon_ground | 1100/100: body.y -4…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_summon_sky | 1100/100: body.y -16…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.1 (inOut/in/outBack), body.sy 0.9…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_channel | 1200/100: body.y -8…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.08 (inOut/in/outBack), body.sy 0.92…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[430,"cast"],[1100,"rest"]] | {} |
| g_brace | 900/100: body.sx 1…1.08 (inOut/in/outBack), body.sy 0.92…1 (inOut/in/outBack), body.x -6…0 (inOut/in) | [[0,"rest"]] | {} |
| ultimate | 1600/100: body.y -20…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.16 (inOut/in/outBack), body.sy 0.84…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[820,"attack"],[1500,"rest"]] | {} |


#### Clip `pig_thienlong`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2400/160: head.rot 0…1.5 (inOut), body.x 0…0.8 (inOut) | [[0,"rest"]] | {} |
| idle_look | 1600/100: head.rot -3…2 (inOut/out) | [[0,"rest"]] | {} |
| idle_hop | 800/100: body.y -10…0 (inOut/out/in), body.sy 0.94…1.05 (inOut/in/out), body.sx 0.96…1.05 (inOut/in/out) | [[0,"rest"]] | {} |
| move | 560/100: body.y -12…0 (inOut/out/in), body.sy 0.95…1.04 (inOut), body.sx 0.97…1.04 (inOut), body.rot 3…3 () | [[0,"rest"]] | {} |
| attack | 980/100: body.rot -2…5 (inOut/in/out), body.x -4.8…12 (inOut/in/out), body.sx 0.94…1.04 (inOut/in/outBack), body.sy 0.96…1.07 (inOut/in/outBack), head.rot -1.6…5 (inOut/outBack) | [[0,"rest"],[78,"windup"],[300,"attack"],[800,"rest"]] | {} |
| cast | 1100/100: body.y -14…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.12 (inOut/in/outBack), body.sy 0.88…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| hurt | 560/30: body.x -14…0 (out/inOut), body.rot -9…3 (out/inOut), body.sx 0.97…1.08 (out/inOut), body.sy 0.9…1.03 (out/inOut), head.rot -6…3 (inOut) | [[0,"hurt"],[470,"rest"]] | {} |
| hurt_heavy | 780/30: body.x -24…0 (out/inOut), body.rot -13…4 (out/inOut), body.sx 0.96…1.12 (out/inOut), body.sy 0.86…1.04 (out/inOut), head.rot -8…4 (inOut) | [[0,"hurt"],[690,"rest"]] | {} |
| ko | 900/40: body.sy 0.86…1.04 (inOut/out), body.sx 0.98…1.1 (inOut/out), body.x -10…0 (out/inOut) | [[0,"hurt"],[200,"ko"]] | {} |
| victory | 1400/120: body.y -26…0 (inOut/out/in), body.sy 0.92…1.06 (inOut), body.sx 0.95…1.07 (inOut), head.rot -3…3 (inOut) | [[0,"victory"]] | {} |
| guard | 600/100: body.sx 1…1.05 (inOut), body.sy 0.94…1 (inOut), body.x -6…0 (inOut) | [[0,"rest"]] | {} |
| stunned | 1200/100: body.rot -4…4 (inOut), head.rot -3…3 (inOut) | [[0,"hurt"]] | {} |
| buff | 900/100: body.y -12…0 (inOut/out), body.sy 0.94…1.05 (inOut), body.sx 0.96…1.05 (inOut) | [[0,"victory"],[800,"rest"]] | {} |
| dodge | 520/40: body.x -30…0 (inOut/out), body.y -10…0 (inOut/out), body.rot -6…0 (inOut/out) | [[0,"rest"]] | {} |
| g_shoot | 900/100: body.rot -3…3 (inOut/in/out), body.x -8…8 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[340,"attack"],[780,"rest"]] | {} |
| g_breath | 1000/100: body.rot -7…7 (inOut/in/out), body.x -6…6 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_charge | 1000/100: body.rot -6…6 (inOut/in/out), body.x -20…20 (inOut/in/out), body.sx 0.94…1.14 (inOut/in/outBack), body.sy 0.86…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_lash | 900/100: body.rot -10…10 (inOut/in/out), body.x -10…10 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[720,"rest"]] | {} |
| g_roar | 1000/100: body.rot -4…4 (inOut/in/out), body.x -4…4 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), body.y -4…0 (inOut), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[360,"attack"],[880,"rest"]] | {} |
| g_slam | 1100/100: body.y -18…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[600,"attack"],[1000,"rest"]] | {} |
| g_summon_ground | 1100/100: body.y -4…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_summon_sky | 1100/100: body.y -16…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.1 (inOut/in/outBack), body.sy 0.9…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_channel | 1200/100: body.y -8…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.08 (inOut/in/outBack), body.sy 0.92…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[430,"cast"],[1100,"rest"]] | {} |
| g_brace | 900/100: body.sx 1…1.08 (inOut/in/outBack), body.sy 0.92…1 (inOut/in/outBack), body.x -6…0 (inOut/in) | [[0,"rest"]] | {} |
| ultimate | 1600/100: body.y -20…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.16 (inOut/in/outBack), body.sy 0.84…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[820,"attack"],[1500,"rest"]] | {} |


#### Clip `pig_tiger`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2400/160: head.rot 0…1.5 (inOut), body.x 0…0.8 (inOut) | [[0,"rest"]] | {} |
| idle_look | 1600/100: head.rot -3…2 (inOut/out) | [[0,"rest"]] | {} |
| idle_hop | 800/100: body.y -10…0 (inOut/out/in), body.sy 0.94…1.05 (inOut/in/out), body.sx 0.96…1.05 (inOut/in/out) | [[0,"rest"]] | {} |
| move | 560/100: body.y -12…0 (inOut/out/in), body.sy 0.95…1.04 (inOut), body.sx 0.97…1.04 (inOut), body.rot 3…3 () | [[0,"rest"]] | {} |
| attack | 980/100: body.rot -5…5 (inOut/in/out), body.x -12…12 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[800,"rest"]] | {} |
| cast | 1100/100: body.y -14…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.12 (inOut/in/outBack), body.sy 0.88…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| hurt | 560/30: body.x -14…0 (out/inOut), body.rot -9…3 (out/inOut), body.sx 0.97…1.08 (out/inOut), body.sy 0.9…1.03 (out/inOut), head.rot -6…3 (inOut) | [[0,"hurt"],[470,"rest"]] | {} |
| hurt_heavy | 780/30: body.x -24…0 (out/inOut), body.rot -13…4 (out/inOut), body.sx 0.96…1.12 (out/inOut), body.sy 0.86…1.04 (out/inOut), head.rot -8…4 (inOut) | [[0,"hurt"],[690,"rest"]] | {} |
| ko | 900/40: body.sy 0.86…1.04 (inOut/out), body.sx 0.98…1.1 (inOut/out), body.x -10…0 (out/inOut) | [[0,"hurt"],[200,"ko"]] | {} |
| victory | 1400/120: body.y -26…0 (inOut/out/in), body.sy 0.92…1.06 (inOut), body.sx 0.95…1.07 (inOut), head.rot -3…3 (inOut) | [[0,"victory"]] | {} |
| guard | 600/100: body.sx 1…1.05 (inOut), body.sy 0.94…1 (inOut), body.x -6…0 (inOut) | [[0,"rest"]] | {} |
| stunned | 1200/100: body.rot -4…4 (inOut), head.rot -3…3 (inOut) | [[0,"hurt"]] | {} |
| buff | 900/100: body.y -12…0 (inOut/out), body.sy 0.94…1.05 (inOut), body.sx 0.96…1.05 (inOut) | [[0,"victory"],[800,"rest"]] | {} |
| dodge | 520/40: body.x -30…0 (inOut/out), body.y -10…0 (inOut/out), body.rot -6…0 (inOut/out) | [[0,"rest"]] | {} |
| g_shoot | 900/100: body.rot -3…3 (inOut/in/out), body.x -8…8 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[340,"attack"],[780,"rest"]] | {} |
| g_breath | 1000/100: body.rot -7…7 (inOut/in/out), body.x -6…6 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_charge | 1000/100: body.rot -6…6 (inOut/in/out), body.x -20…20 (inOut/in/out), body.sx 0.94…1.14 (inOut/in/outBack), body.sy 0.86…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_lash | 900/100: body.rot -10…10 (inOut/in/out), body.x -10…10 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[720,"rest"]] | {} |
| g_roar | 1000/100: body.rot -4…4 (inOut/in/out), body.x -4…4 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), body.y -4…0 (inOut), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[360,"attack"],[880,"rest"]] | {} |
| g_slam | 1100/100: body.y -18…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[600,"attack"],[1000,"rest"]] | {} |
| g_summon_ground | 1100/100: body.y -4…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_summon_sky | 1100/100: body.y -16…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.1 (inOut/in/outBack), body.sy 0.9…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_channel | 1200/100: body.y -8…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.08 (inOut/in/outBack), body.sy 0.92…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[430,"cast"],[1100,"rest"]] | {} |
| g_brace | 900/100: body.sx 1…1.08 (inOut/in/outBack), body.sy 0.92…1 (inOut/in/outBack), body.x -6…0 (inOut/in) | [[0,"rest"]] | {} |
| ultimate | 1600/100: body.y -20…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.16 (inOut/in/outBack), body.sy 0.84…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[820,"attack"],[1500,"rest"]] | {} |


#### Clip `pig_turtle`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2400/160: head.rot 0…1.5 (inOut), body.x 0…0.8 (inOut) | [[0,"rest"]] | {} |
| idle_look | 1600/100: head.rot -3…2 (inOut/out) | [[0,"rest"]] | {} |
| idle_hop | 800/100: body.y -10…0 (inOut/out/in), body.sy 0.94…1.05 (inOut/in/out), body.sx 0.96…1.05 (inOut/in/out) | [[0,"rest"]] | {} |
| move | 560/100: body.y -12…0 (inOut/out/in), body.sy 0.95…1.04 (inOut), body.sx 0.97…1.04 (inOut), body.rot 3…3 () | [[0,"rest"]] | {} |
| attack | 980/100: body.rot -5…5 (inOut/in/out), body.x -12…12 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[800,"rest"]] | {} |
| cast | 1100/100: body.y -14…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.12 (inOut/in/outBack), body.sy 0.88…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| hurt | 560/30: body.x -14…0 (out/inOut), body.rot -9…3 (out/inOut), body.sx 0.97…1.08 (out/inOut), body.sy 0.9…1.03 (out/inOut), head.rot -6…3 (inOut) | [[0,"hurt"],[470,"rest"]] | {} |
| hurt_heavy | 780/30: body.x -24…0 (out/inOut), body.rot -13…4 (out/inOut), body.sx 0.96…1.12 (out/inOut), body.sy 0.86…1.04 (out/inOut), head.rot -8…4 (inOut) | [[0,"hurt"],[690,"rest"]] | {} |
| ko | 900/40: body.sy 0.86…1.04 (inOut/out), body.sx 0.98…1.1 (inOut/out), body.x -10…0 (out/inOut) | [[0,"hurt"],[200,"ko"]] | {} |
| victory | 1400/120: body.y -26…0 (inOut/out/in), body.sy 0.92…1.06 (inOut), body.sx 0.95…1.07 (inOut), head.rot -3…3 (inOut) | [[0,"victory"]] | {} |
| guard | 600/100: body.sx 1…1.05 (inOut), body.sy 0.94…1 (inOut), body.x -6…0 (inOut) | [[0,"rest"]] | {} |
| stunned | 1200/100: body.rot -4…4 (inOut), head.rot -3…3 (inOut) | [[0,"hurt"]] | {} |
| buff | 900/100: body.y -12…0 (inOut/out), body.sy 0.94…1.05 (inOut), body.sx 0.96…1.05 (inOut) | [[0,"victory"],[800,"rest"]] | {} |
| dodge | 520/40: body.x -30…0 (inOut/out), body.y -10…0 (inOut/out), body.rot -6…0 (inOut/out) | [[0,"rest"]] | {} |
| g_shoot | 900/100: body.rot -3…3 (inOut/in/out), body.x -8…8 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[340,"attack"],[780,"rest"]] | {} |
| g_breath | 1000/100: body.rot -7…7 (inOut/in/out), body.x -6…6 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_charge | 1000/100: body.rot -6…6 (inOut/in/out), body.x -20…20 (inOut/in/out), body.sx 0.94…1.14 (inOut/in/outBack), body.sy 0.86…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_lash | 900/100: body.rot -10…10 (inOut/in/out), body.x -10…10 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[720,"rest"]] | {} |
| g_roar | 1000/100: body.rot -4…4 (inOut/in/out), body.x -4…4 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), body.y -4…0 (inOut), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[360,"attack"],[880,"rest"]] | {} |
| g_slam | 1100/100: body.y -18…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[600,"attack"],[1000,"rest"]] | {} |
| g_summon_ground | 1100/100: body.y -4…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_summon_sky | 1100/100: body.y -16…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.1 (inOut/in/outBack), body.sy 0.9…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_channel | 1200/100: body.y -8…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.08 (inOut/in/outBack), body.sy 0.92…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[430,"cast"],[1100,"rest"]] | {} |
| g_brace | 900/100: body.sx 1…1.08 (inOut/in/outBack), body.sy 0.92…1 (inOut/in/outBack), body.x -6…0 (inOut/in) | [[0,"rest"]] | {} |
| ultimate | 1600/100: body.y -20…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.16 (inOut/in/outBack), body.sy 0.84…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[820,"attack"],[1500,"rest"]] | {} |


#### Clip `pig_unicorn`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2400/160: head.rot 0…1.5 (inOut), body.x 0…0.8 (inOut) | [[0,"rest"]] | {} |
| idle_look | 1600/100: head.rot -3…2 (inOut/out) | [[0,"rest"]] | {} |
| idle_hop | 800/100: body.y -10…0 (inOut/out/in), body.sy 0.94…1.05 (inOut/in/out), body.sx 0.96…1.05 (inOut/in/out) | [[0,"rest"]] | {} |
| move | 560/100: body.y -12…0 (inOut/out/in), body.sy 0.95…1.04 (inOut), body.sx 0.97…1.04 (inOut), body.rot 3…3 () | [[0,"rest"]] | {} |
| attack | 980/100: body.rot -5…5 (inOut/in/out), body.x -12…12 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[800,"rest"]] | {} |
| cast | 1100/100: body.y -14…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.12 (inOut/in/outBack), body.sy 0.88…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| hurt | 560/30: body.x -14…0 (out/inOut), body.rot -9…3 (out/inOut), body.sx 0.97…1.08 (out/inOut), body.sy 0.9…1.03 (out/inOut), head.rot -6…3 (inOut) | [[0,"hurt"],[470,"rest"]] | {} |
| hurt_heavy | 780/30: body.x -24…0 (out/inOut), body.rot -13…4 (out/inOut), body.sx 0.96…1.12 (out/inOut), body.sy 0.86…1.04 (out/inOut), head.rot -8…4 (inOut) | [[0,"hurt"],[690,"rest"]] | {} |
| ko | 900/40: body.sy 0.86…1.04 (inOut/out), body.sx 0.98…1.1 (inOut/out), body.x -10…0 (out/inOut) | [[0,"hurt"],[200,"ko"]] | {} |
| victory | 1400/120: body.y -26…0 (inOut/out/in), body.sy 0.92…1.06 (inOut), body.sx 0.95…1.07 (inOut), head.rot -3…3 (inOut) | [[0,"victory"]] | {} |
| guard | 600/100: body.sx 1…1.05 (inOut), body.sy 0.94…1 (inOut), body.x -6…0 (inOut) | [[0,"rest"]] | {} |
| stunned | 1200/100: body.rot -4…4 (inOut), head.rot -3…3 (inOut) | [[0,"hurt"]] | {} |
| buff | 900/100: body.y -12…0 (inOut/out), body.sy 0.94…1.05 (inOut), body.sx 0.96…1.05 (inOut) | [[0,"victory"],[800,"rest"]] | {} |
| dodge | 520/40: body.x -30…0 (inOut/out), body.y -10…0 (inOut/out), body.rot -6…0 (inOut/out) | [[0,"rest"]] | {} |
| g_shoot | 900/100: body.rot -3…3 (inOut/in/out), body.x -8…8 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[340,"attack"],[780,"rest"]] | {} |
| g_breath | 1000/100: body.rot -7…7 (inOut/in/out), body.x -6…6 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_charge | 1000/100: body.rot -6…6 (inOut/in/out), body.x -20…20 (inOut/in/out), body.sx 0.94…1.14 (inOut/in/outBack), body.sy 0.86…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_lash | 900/100: body.rot -10…10 (inOut/in/out), body.x -10…10 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[720,"rest"]] | {} |
| g_roar | 1000/100: body.rot -4…4 (inOut/in/out), body.x -4…4 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), body.y -4…0 (inOut), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[360,"attack"],[880,"rest"]] | {} |
| g_slam | 1100/100: body.y -18…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[600,"attack"],[1000,"rest"]] | {} |
| g_summon_ground | 1100/100: body.y -4…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_summon_sky | 1100/100: body.y -16…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.1 (inOut/in/outBack), body.sy 0.9…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_channel | 1200/100: body.y -8…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.08 (inOut/in/outBack), body.sy 0.92…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[430,"cast"],[1100,"rest"]] | {} |
| g_brace | 900/100: body.sx 1…1.08 (inOut/in/outBack), body.sy 0.92…1 (inOut/in/outBack), body.x -6…0 (inOut/in) | [[0,"rest"]] | {} |
| ultimate | 1600/100: body.y -20…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.16 (inOut/in/outBack), body.sy 0.84…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[820,"attack"],[1500,"rest"]] | {} |


#### Clip `pig_valkyrie`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2400/160: head.rot 0…1.5 (inOut), body.x 0…0.8 (inOut) | [[0,"rest"]] | {} |
| idle_look | 1600/100: head.rot -3…2 (inOut/out) | [[0,"rest"]] | {} |
| idle_hop | 800/100: body.y -10…0 (inOut/out/in), body.sy 0.94…1.05 (inOut/in/out), body.sx 0.96…1.05 (inOut/in/out) | [[0,"rest"]] | {} |
| move | 560/100: body.y -12…0 (inOut/out/in), body.sy 0.95…1.04 (inOut), body.sx 0.97…1.04 (inOut), body.rot 3…3 () | [[0,"rest"]] | {} |
| attack | 980/100: body.rot -5…5 (inOut/in/out), body.x -12…12 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[800,"rest"]] | {} |
| cast | 1100/100: body.y -14…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.12 (inOut/in/outBack), body.sy 0.88…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| hurt | 560/30: body.x -14…0 (out/inOut), body.rot -9…3 (out/inOut), body.sx 0.97…1.08 (out/inOut), body.sy 0.9…1.03 (out/inOut), head.rot -6…3 (inOut) | [[0,"hurt"],[470,"rest"]] | {} |
| hurt_heavy | 780/30: body.x -24…0 (out/inOut), body.rot -13…4 (out/inOut), body.sx 0.96…1.12 (out/inOut), body.sy 0.86…1.04 (out/inOut), head.rot -8…4 (inOut) | [[0,"hurt"],[690,"rest"]] | {} |
| ko | 900/40: body.sy 0.86…1.04 (inOut/out), body.sx 0.98…1.1 (inOut/out), body.x -10…0 (out/inOut) | [[0,"hurt"],[200,"ko"]] | {} |
| victory | 1400/120: body.y -26…0 (inOut/out/in), body.sy 0.92…1.06 (inOut), body.sx 0.95…1.07 (inOut), head.rot -3…3 (inOut) | [[0,"victory"]] | {} |
| guard | 600/100: body.sx 1…1.05 (inOut), body.sy 0.94…1 (inOut), body.x -6…0 (inOut) | [[0,"rest"]] | {} |
| stunned | 1200/100: body.rot -4…4 (inOut), head.rot -3…3 (inOut) | [[0,"hurt"]] | {} |
| buff | 900/100: body.y -12…0 (inOut/out), body.sy 0.94…1.05 (inOut), body.sx 0.96…1.05 (inOut) | [[0,"victory"],[800,"rest"]] | {} |
| dodge | 520/40: body.x -30…0 (inOut/out), body.y -10…0 (inOut/out), body.rot -6…0 (inOut/out) | [[0,"rest"]] | {} |
| g_shoot | 900/100: body.rot -3…3 (inOut/in/out), body.x -8…8 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[340,"attack"],[780,"rest"]] | {} |
| g_breath | 1000/100: body.rot -7…7 (inOut/in/out), body.x -6…6 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_charge | 1000/100: body.rot -6…6 (inOut/in/out), body.x -20…20 (inOut/in/out), body.sx 0.94…1.14 (inOut/in/outBack), body.sy 0.86…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_lash | 900/100: body.rot -10…10 (inOut/in/out), body.x -10…10 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[720,"rest"]] | {} |
| g_roar | 1000/100: body.rot -4…4 (inOut/in/out), body.x -4…4 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), body.y -4…0 (inOut), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[360,"attack"],[880,"rest"]] | {} |
| g_slam | 1100/100: body.y -18…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[600,"attack"],[1000,"rest"]] | {} |
| g_summon_ground | 1100/100: body.y -4…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_summon_sky | 1100/100: body.y -16…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.1 (inOut/in/outBack), body.sy 0.9…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_channel | 1200/100: body.y -8…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.08 (inOut/in/outBack), body.sy 0.92…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[430,"cast"],[1100,"rest"]] | {} |
| g_brace | 900/100: body.sx 1…1.08 (inOut/in/outBack), body.sy 0.92…1 (inOut/in/outBack), body.x -6…0 (inOut/in) | [[0,"rest"]] | {} |
| ultimate | 1600/100: body.y -20…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.16 (inOut/in/outBack), body.sy 0.84…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[820,"attack"],[1500,"rest"]] | {} |


#### Clip `pig_vampire`

| Clip | Thông số | Pose ảnh (ms) | Waves |
| --- | --- | --- | --- |
| idle | 2400/160: head.rot 0…1.5 (inOut), body.x 0…0.8 (inOut) | [[0,"rest"]] | {} |
| idle_look | 1600/100: head.rot -3…2 (inOut/out) | [[0,"rest"]] | {} |
| idle_hop | 800/100: body.y -10…0 (inOut/out/in), body.sy 0.94…1.05 (inOut/in/out), body.sx 0.96…1.05 (inOut/in/out) | [[0,"rest"]] | {} |
| move | 560/100: body.y -12…0 (inOut/out/in), body.sy 0.95…1.04 (inOut), body.sx 0.97…1.04 (inOut), body.rot 3…3 () | [[0,"rest"]] | {} |
| attack | 980/100: body.rot -5…5 (inOut/in/out), body.x -12…12 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[800,"rest"]] | {} |
| cast | 1100/100: body.y -14…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.12 (inOut/in/outBack), body.sy 0.88…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| hurt | 560/30: body.x -14…0 (out/inOut), body.rot -9…3 (out/inOut), body.sx 0.97…1.08 (out/inOut), body.sy 0.9…1.03 (out/inOut), head.rot -6…3 (inOut) | [[0,"hurt"],[470,"rest"]] | {} |
| hurt_heavy | 780/30: body.x -24…0 (out/inOut), body.rot -13…4 (out/inOut), body.sx 0.96…1.12 (out/inOut), body.sy 0.86…1.04 (out/inOut), head.rot -8…4 (inOut) | [[0,"hurt"],[690,"rest"]] | {} |
| ko | 900/40: body.sy 0.86…1.04 (inOut/out), body.sx 0.98…1.1 (inOut/out), body.x -10…0 (out/inOut) | [[0,"hurt"],[200,"ko"]] | {} |
| victory | 1400/120: body.y -26…0 (inOut/out/in), body.sy 0.92…1.06 (inOut), body.sx 0.95…1.07 (inOut), head.rot -3…3 (inOut) | [[0,"victory"]] | {} |
| guard | 600/100: body.sx 1…1.05 (inOut), body.sy 0.94…1 (inOut), body.x -6…0 (inOut) | [[0,"rest"]] | {} |
| stunned | 1200/100: body.rot -4…4 (inOut), head.rot -3…3 (inOut) | [[0,"hurt"]] | {} |
| buff | 900/100: body.y -12…0 (inOut/out), body.sy 0.94…1.05 (inOut), body.sx 0.96…1.05 (inOut) | [[0,"victory"],[800,"rest"]] | {} |
| dodge | 520/40: body.x -30…0 (inOut/out), body.y -10…0 (inOut/out), body.rot -6…0 (inOut/out) | [[0,"rest"]] | {} |
| g_shoot | 900/100: body.rot -3…3 (inOut/in/out), body.x -8…8 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[340,"attack"],[780,"rest"]] | {} |
| g_breath | 1000/100: body.rot -7…7 (inOut/in/out), body.x -6…6 (inOut/in/out), body.sx 0.94…1.08 (inOut/in/outBack), body.sy 0.92…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_charge | 1000/100: body.rot -6…6 (inOut/in/out), body.x -20…20 (inOut/in/out), body.sx 0.94…1.14 (inOut/in/outBack), body.sy 0.86…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[380,"attack"],[880,"rest"]] | {} |
| g_lash | 900/100: body.rot -10…10 (inOut/in/out), body.x -10…10 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[300,"attack"],[720,"rest"]] | {} |
| g_roar | 1000/100: body.rot -4…4 (inOut/in/out), body.x -4…4 (inOut/in/out), body.sx 0.94…1.1 (inOut/in/outBack), body.sy 0.9…1.07 (inOut/in/outBack), body.y -4…0 (inOut), head.rot -4…5 (inOut/outBack) | [[0,"rest"],[360,"attack"],[880,"rest"]] | {} |
| g_slam | 1100/100: body.y -18…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[600,"attack"],[1000,"rest"]] | {} |
| g_summon_ground | 1100/100: body.y -4…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.14 (inOut/in/outBack), body.sy 0.86…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_summon_sky | 1100/100: body.y -16…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.1 (inOut/in/outBack), body.sy 0.9…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[410,"cast"],[1000,"rest"]] | {} |
| g_channel | 1200/100: body.y -8…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.08 (inOut/in/outBack), body.sy 0.92…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[430,"cast"],[1100,"rest"]] | {} |
| g_brace | 900/100: body.sx 1…1.08 (inOut/in/outBack), body.sy 0.92…1 (inOut/in/outBack), body.x -6…0 (inOut/in) | [[0,"rest"]] | {} |
| ultimate | 1600/100: body.y -20…4 (inOut/in/out), body.rot -3…0 (inOut), body.sx 0.92…1.16 (inOut/in/outBack), body.sy 0.84…1.08 (inOut/in/outBack), head.rot -5…3 (inOut/outBack) | [[0,"rest"],[300,"cast"],[820,"attack"],[1500,"rest"]] | {} |


### 5.2 Nguyên văn idle, attack, hurt của ba rig


**`content/anim/rigs/pig_knight.json:71–83`**

```json
    "idle": {
      "len": 2400,
      "loop": true,
      "fade": 160,
      "marks": {},
      "tracks": {
        "head": { "rot": [[0, 0], [1200, 1.5, "inOut"], [2400, 0, "inOut"]] },
        "body": { "x": [[0, 0], [1200, 0.8, "inOut"], [2400, 0, "inOut"]] }
      },
      "faces": { "pose": [[0, "rest"]] },
      "life": 1,
      "waves": {}
    },
```

**`content/anim/rigs/pig_knight.json:129–146`**

```json
    "attack": {
      "len": 980,
      "loop": false,
      "fade": 100,
      "marks": { "windup": 260, "release": 340, "contact": 560, "recover": 780 },
      "tracks": {
        "body": {
          "rot": [[0, 0], [260, -5, "in"], [340, 4, "out"], [560, 5], [780, 0, "inOut"]],
          "x": [[0, 0], [260, -12, "in"], [340, 9.600000000000001, "out"], [560, 12], [780, 0, "inOut"]],
          "sx": [[0, 1], [260, 1.1, "in"], [340, 0.94, "outBack"], [440, 1], [560, 1.04], [620, 1]],
          "sy": [[0, 1], [260, 0.9, "in"], [340, 1.07, "outBack"], [440, 1], [560, 0.96], [620, 1]]
        },
        "head": { "rot": [[0, 0], [260, -4], [380, 5, "outBack"], [560, 3], [780, 0]] }
      },
      "faces": { "pose": [[0, "rest"], [300, "attack"], [800, "rest"]] },
      "life": 0.3,
      "waves": {}
    },
```

**`content/anim/rigs/pig_knight.json:165–182`**

```json
    "hurt": {
      "len": 560,
      "loop": false,
      "fade": 30,
      "marks": {},
      "tracks": {
        "body": {
          "x": [[0, -14, "out"], [220, -6], [460, 0, "inOut"]],
          "rot": [[0, -9, "out"], [180, 3], [460, 0, "inOut"]],
          "sx": [[0, 1.08, "out"], [160, 0.97], [300, 1]],
          "sy": [[0, 0.9, "out"], [160, 1.03], [300, 1]]
        },
        "head": { "rot": [[0, -6], [200, 3], [460, 0]] }
      },
      "faces": { "pose": [[0, "hurt"], [470, "rest"]] },
      "life": 0.3,
      "waves": {}
    },
```

**`content/anim/rigs/enemy_forest_wolf.json:71–83`**

```json
    "idle": {
      "len": 2400,
      "loop": true,
      "fade": 160,
      "marks": {},
      "tracks": {
        "head": { "rot": [[0, 0], [1200, 1.5, "inOut"], [2400, 0, "inOut"]] },
        "body": { "x": [[0, 0], [1200, 0.8, "inOut"], [2400, 0, "inOut"]] }
      },
      "faces": { "pose": [[0, "rest"]] },
      "life": 1,
      "waves": {}
    },
```

**`content/anim/rigs/enemy_forest_wolf.json:129–146`**

```json
    "attack": {
      "len": 980,
      "loop": false,
      "fade": 100,
      "marks": { "windup": 260, "release": 340, "contact": 560, "recover": 780 },
      "tracks": {
        "body": {
          "rot": [[0, 0], [260, -5, "in"], [340, 4, "out"], [560, 5], [780, 0, "inOut"]],
          "x": [[0, 0], [260, -12, "in"], [340, 9.600000000000001, "out"], [560, 12], [780, 0, "inOut"]],
          "sx": [[0, 1], [260, 1.1, "in"], [340, 0.94, "outBack"], [440, 1], [560, 1.04], [620, 1]],
          "sy": [[0, 1], [260, 0.9, "in"], [340, 1.07, "outBack"], [440, 1], [560, 0.96], [620, 1]]
        },
        "head": { "rot": [[0, 0], [260, -4], [380, 5, "outBack"], [560, 3], [780, 0]] }
      },
      "faces": { "pose": [[0, "rest"], [300, "attack"], [800, "rest"]] },
      "life": 0.3,
      "waves": {}
    },
```

**`content/anim/rigs/enemy_forest_wolf.json:165–182`**

```json
    "hurt": {
      "len": 560,
      "loop": false,
      "fade": 30,
      "marks": {},
      "tracks": {
        "body": {
          "x": [[0, -14, "out"], [220, -6], [460, 0, "inOut"]],
          "rot": [[0, -9, "out"], [180, 3], [460, 0, "inOut"]],
          "sx": [[0, 1.08, "out"], [160, 0.97], [300, 1]],
          "sy": [[0, 0.9, "out"], [160, 1.03], [300, 1]]
        },
        "head": { "rot": [[0, -6], [200, 3], [460, 0]] }
      },
      "faces": { "pose": [[0, "hurt"], [470, "rest"]] },
      "life": 0.3,
      "waves": {}
    },
```

**`content/anim/rigs/enemy_mossling.json:44–56`**

```json
    "idle": {
      "len": 2400,
      "loop": true,
      "fade": 160,
      "marks": {},
      "tracks": {
        "head": { "rot": [[0, 0], [1200, 1.5, "inOut"], [2400, 0, "inOut"]] },
        "body": { "x": [[0, 0], [1200, 0.8, "inOut"], [2400, 0, "inOut"]] }
      },
      "faces": { "pose": [[0, "rest"]] },
      "life": 1,
      "waves": {}
    },
```

**`content/anim/rigs/enemy_mossling.json:102–119`**

```json
    "attack": {
      "len": 980,
      "loop": false,
      "fade": 100,
      "marks": { "windup": 260, "release": 340, "contact": 560, "recover": 780 },
      "tracks": {
        "body": {
          "rot": [[0, 0], [260, -5, "in"], [340, 4, "out"], [560, 5], [780, 0, "inOut"]],
          "x": [[0, 0], [260, -12, "in"], [340, 9.600000000000001, "out"], [560, 12], [780, 0, "inOut"]],
          "sx": [[0, 1], [260, 1.1, "in"], [340, 0.94, "outBack"], [440, 1], [560, 1.04], [620, 1]],
          "sy": [[0, 1], [260, 0.9, "in"], [340, 1.07, "outBack"], [440, 1], [560, 0.96], [620, 1]]
        },
        "head": { "rot": [[0, 0], [260, -4], [380, 5, "outBack"], [560, 3], [780, 0]] }
      },
      "faces": { "pose": [[0, "rest"], [300, "attack"], [800, "rest"]] },
      "life": 0.3,
      "waves": {}
    },
```

**`content/anim/rigs/enemy_mossling.json:138–155`**

```json
    "hurt": {
      "len": 560,
      "loop": false,
      "fade": 30,
      "marks": {},
      "tracks": {
        "body": {
          "x": [[0, -14, "out"], [220, -6], [460, 0, "inOut"]],
          "rot": [[0, -9, "out"], [180, 3], [460, 0, "inOut"]],
          "sx": [[0, 1.08, "out"], [160, 0.97], [300, 1]],
          "sy": [[0, 0.9, "out"], [160, 1.03], [300, 1]]
        },
        "head": { "rot": [[0, -6], [200, 3], [460, 0]] }
      },
      "faces": { "pose": [[0, "hurt"], [470, "rest"]] },
      "life": 0.3,
      "waves": {}
    },
```


### 10.1 Trích nguyên văn mã chạy



#### Vòng lặp Phaser và cấu hình


**`node_modules/phaser/src/dom/RequestAnimationFrame.js:89–148`**

```js
        this.step = function step (time)
        {
            _this.callback(time);

            if (_this.isRunning)
            {
                _this.timeOutID = window.requestAnimationFrame(step);
            }
        };

        /**
         * The SetTimeout step function.
         *
         * Invokes the callback and schedules another call to setTimeout.
         *
         * @name Phaser.DOM.RequestAnimationFrame#stepTimeout
         * @type {function}
         * @since 3.0.0
         */
        this.stepTimeout = function stepTimeout ()
        {
            if (_this.isRunning)
            {
                //  Make the next request before the callback, so that timing is maintained
                _this.timeOutID = window.setTimeout(stepTimeout, _this.delay);
            }

            _this.callback(window.performance.now());
        };
    },

    /**
     * Starts the requestAnimationFrame or setTimeout process running.
     *
     * @method Phaser.DOM.RequestAnimationFrame#start
     * @since 3.0.0
     *
     * @param {FrameRequestCallback} callback - The callback to invoke each step.
     * @param {boolean} forceSetTimeOut - Should it use SetTimeout, even if RAF is available?
     * @param {number} delay - The setTimeout delay rate in ms.
     */
    start: function (callback, forceSetTimeOut, delay)
    {
        if (this.isRunning)
        {
            return;
        }

        this.callback = callback;

        this.isSetTimeOut = forceSetTimeOut;

        this.delay = delay;

        this.isRunning = true;

        this.timeOutID = (forceSetTimeOut) ? window.setTimeout(this.stepTimeout, 0) : window.requestAnimationFrame(this.step);
    },

    /**
```

**`src/areas/farm/scene/config/phaser.ts:11–34`**

```ts
export function phaserConfig(
  parent: HTMLElement,
  layout: FarmLayout,
  scene: Phaser.Scene[],
): Phaser.Types.Core.GameConfig {
  return {
    type: Phaser.AUTO,
    parent,
    width: layout.designSize.width,
    height: layout.designSize.height,
    backgroundColor: FARM_FALLBACK.SKY,
    banner: false,
    audio: { noAudio: true },
    // The photo album (D9) reads the canvas after the frame is drawn, so the drawing buffer must be kept.
    render: { preserveDrawingBuffer: true },
    // The stage size comes from CSS; Phaser must not rewrite the host's width / height.
    scale: { mode: Phaser.Scale.NONE, expandParent: false },
    // By default Phaser also takes mouse / touch presses from `window` whose target is not the canvas, so a press on a DOM
    // button also picked whatever Area object lay under it. Only presses on the canvas itself may reach the scenes.
    input: { windowEvents: false },
    scene,
  };
}

```

**`src/ui/world/fitCamera.ts:1–24`**

```ts
// Fits a scene's camera to its design frame, now and on every resize (spec §10.4): the canvas fills its
// host and the whole frame shows, centred. `onView` gets the visible world rect (wider or taller than the frame).
// With `cover`, the camera may zoom in past the fit (keeping `cover.safe` visible) so the backdrop fills the screen
// without being stretched under the scene's objects.
import * as Phaser from 'phaser';
import { coverCamera, farmCamera, type WorldRect } from '../../systems/layout/camera';

export function fitCamera(
  scene: Phaser.Scene,
  design: { width: number; height: number },
  onView: (view: WorldRect) => void = () => {},
  cover?: { safe: WorldRect; art: WorldRect },
) {
  const apply = () => {
    const { zoom, view } = cover
      ? coverCamera(scene.scale.width, scene.scale.height, design, cover.safe, cover.art)
      : farmCamera(scene.scale.width, scene.scale.height, design.width, design.height);
    scene.cameras.main.setZoom(zoom).centerOn(design.width / 2, design.height / 2);
    onView(view);
  };
  apply();
  scene.scale.on(Phaser.Scale.Events.RESIZE, apply);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => scene.scale.off(Phaser.Scale.Events.RESIZE, apply));
}
```

**`src/areas/adventure/scene/AdventureScene.ts:179–234`**

```ts
  override update(time: number, delta: number) {
    const s = this.deps.read();
    const map = s?.mapId ? MAPS[s.mapId] : undefined;
    if (!s || s.mode !== 'explore' || !map) {
      if (this.map || !this.backdrop.visible || this.texturesChanged || (s?.backdrop ?? '') !== this.backdropId) this.showBackdrop(s);
      this.texturesChanged = false;
      // The air over the painting while a battle is on (decision 063).
      const zoom = fitZoom(this.scale);
      const w = this.scale.width / zoom;
      const h = this.scale.height / zoom;
      const view = { w, h, x: ADVENTURE_DESIGN.width / 2 - w / 2, y: ADVENTURE_DESIGN.height / 2 - h / 2 };
      this.ambient.update(s?.mode === 'battle' ? styleOfBackdrop(s.backdrop) : null, delta, this.deps.reduceMotion(), view);
      return;
    }
    this.ambient.update(null, delta, true, { x: 0, y: 0, w: 0, h: 0 });
    // The area is built again when its corruption changes (its zone just purified).
    if (this.map?.id !== map.id || this.texturesChanged || s.corruption !== this.builtCorruption) this.enterMap(s, map);
    this.texturesChanged = false;
    if (s.placeKey !== this.placeKey) {
      const arrived = this.placeKey !== '';
      this.placeKey = s.placeKey;
      this.mapRenderer.snapCamera();
      this.walker.place(s.pos);
      this.saved = { x: s.pos.x, y: s.pos.y };
      this.exitLock = true;
      this.warp = null;
      // Arriving in another area (a gate or a portal): the area fades in out of the light.
      if (arrived && !this.deps.reduceMotion()) {
        this.arrivedAt = time;
        this.cameras.main.fadeIn(ARRIVE_MS, 255, 255, 255);
      }
    }
    this.walker.setFollowers(s.followers);
    const still = s.paused || this.deps.paused() || this.warp !== null || !this.mapRenderer.ready();
    const dir = still ? { x: 0, y: 0 } : inputVector(this.deps.input.held());
    this.walker.update(dir, delta, this.ground(s, map), s.leader === 'bi' ? 'chr_bi' : 'chr_so', !this.deps.reduceMotion());
    // The party dissolves into the gate's light, or comes out of it.
    const warpK = this.warp ? Math.min(1, (time - this.warp.at) / WARP_MS) : Math.max(0, 1 - (time - this.arrivedAt) / ARRIVE_MS);
    this.mapRenderer.warp(warpK);
    if (this.warp && time - this.warp.at >= WARP_MS) {
      const w = this.warp;
      this.warp = null;
      this.deps.report.exit(w.exitId, w.pos);
    }
    const pos = this.walker.position;
    // Under a cover not found yet: save the spot now, so the hidden place counts at once.
    const under = coverUnder(map, pos);
    if (under && under !== this.coverIn && !s.foundSecrets.includes(under) && !s.paused) this.deps.report.move(pos);
    this.coverIn = under;
    this.mapRenderer.frame(s, this.walker, time, delta);
    this.updateFoe(s, map);
    this.updateFocus(s, map);
    this.updateExit(s, map);
    this.saveNow(s, delta);
  }

```

**`src/areas/farm/scene/scenes/MainFarmScene.ts:225–283`**

```ts
  override update(time: number, delta: number) {
    this.ambient.update(delta);
    this.season.tick(time);
    this.life.update(delta);
    spreadCrowd(this.pigs, delta);
    this.plates.update((id) => this.pigs.get(id)?.plateAnchor() ?? null);
  }

  private sync(snap: FarmSnapshot) {
    const save = snap.save;
    if (!this.sys.isActive()) return;
    this.ambient.sync();
    this.dayClock.update();
    this.season.update();
    this.season.setReduceMotion(this.pigEnv.reduceMotion());
    this.props.sync(this.textures, this.trough, save);
    this.refreshTroughShadow?.();
    const now = this.deps.now();
    this.ordersBadge?.set(save ? readyOrderCount(save, now) : 0);
    const seen = new Set<string>();
    for (const pig of save?.pigs ?? []) {
      seen.add(pig.id);
      const view = pigView(pig, now, this.layout, this.deps.assets);
      if (!this.textures.exists(view.textureId)) this.art.request(view.artId);
      let sprite = this.pigs.get(pig.id);
      if (!sprite) {
        sprite = new PigSprite(this, pig.id, view, this.pigEnv, this.life.add(pig.id));
        this.pigs.set(pig.id, sprite);
      }
      sprite.apply(
        view,
        this.art.anchorsOf(view.artId),
        pig.id === this.bridge.selectedId,
        this.fxAnchor,
      );
    }
    this.plates.sync(new Map((save?.pigs ?? []).map((p) => [p.id, p.name])));
    const pigHomes = (save?.pigs ?? []).map((p) => pigView(p, now, this.layout, this.deps.assets));
    this.gifts.sync(save?.gifts.boxes ?? [], (box) =>
      giftSpot(box.seed, this.layout, {
        obstacles: this.obstacles,
        pigHomes,
        gifts: this.gifts.points(),
      }),
    );
    const reduceMotion = save?.settings.reduceMotion ?? false;
    for (const [id, sprite] of this.pigs) {
      if (seen.has(id)) continue;
      this.pigs.delete(id);
      this.life.remove(id);
      this.leaving.set(id, sprite);
      sprite.leave(reduceMotion, () => this.leaving.delete(id));
    }
    this.art.release(new Set([...this.pigs.values(), ...this.leaving.values()].flatMap((sprite) => (sprite.artId ? [sprite.artId] : []))));
  }

  private readonly fxAnchor = (fx: FxId): AnchorName =>
    this.deps.assets.manifest.fx.find((r) => r.id === fx)?.anchor ?? 'fx_above';
}
```

**`src/areas/aquarium/scene/AquariumScene.ts:140–299`**

```ts
  override update(time: number, delta: number) {
    this.sync(false);
    if (this.deps.reduceMotion()) {
      for (const s of this.swimmers.values()) s.still();
      return;
    }
    const w = this.place.water;
    this.fx.update(time, delta, w);
    this.ambience.update(time, delta, this.weather);
    if (!this.deps.paused()) for (const art of this.deps.catches?.() ?? []) this.leap(art);
    if (this.castReady && time >= this.biteAt) {
      const [lo, hi] = AQUARIUM_VIEW.bite.everyMs;
      this.biteAt = time + lo + this.biteRng.next() * (hi - lo);
      const spot = this.props.bite();
      if (spot) this.fx.bite(spot, w);
    }
    const hooks = { bubble: (x: number, y: number) => this.fx.bubble(x, y, w, 8, 40) };
    const { chaseFactor, eatPx } = AQUARIUM_VIEW.feed;
    for (const [id, s] of this.swimmers) {
      let food = s.appetite > 0 ? this.fx.claim(id, s.m.x, s.m.y) : null;
      if (s.appetite > 0 && !food) s.appetite = 0;
      if (food && this.fx.eat(id, s.m.x, s.m.y, eatPx + s.img.displayWidth * 0.25)) {
        s.appetite -= 1;
        s.gulp(time);
        hooks.bubble(s.m.x + s.facing * s.img.displayWidth * 0.4, s.m.y);
        food = null;
      }
      s.update(time, delta, w, food, chaseFactor, hooks);
      // A hungry fish at the surface nibbles at it.
      if (s.mood === 'hungry' && this.place.surface && s.m.y < w.top + 26 && time >= s.nibbleAt) {
        s.nibbleAt = time + AQUARIUM_VIEW.moments.nibbleMs;
        this.fx.ripple(s.m.x + s.facing * s.img.displayWidth * 0.4, w.top + 4, 44);
      }
    }
  }

  /** The backdrop covers whatever part of the world the screen shows (wide screens see more of its sides). */
  private coverView() {
    const view = this.view;
    const { width, height } = AQUARIUM_VIEW.backdrop;
    const s = Math.max(view.width / width, view.height / height, AQUARIUM_DESIGN.height / height);
    this.backdrop.setDisplaySize(width * s, height * s).setPosition(view.x + view.width / 2, view.y + view.height / 2);
  }

  /** Moves everything to the place of a tank level (on entry, and when the tank is upgraded). */
  private enterPlace(level: number) {
    this.level = level;
    this.place = aquariumPlace(level);
    const p = this.place;
    this.backdrop.setTexture(KEY(p.art, this.textures));
    this.coverView();
    this.props.layout(p, vi.aquarium.scene.places[Math.min(level, vi.aquarium.scene.places.length) - 1] ?? '');
    this.murk.setPosition(p.murk.left, p.murk.top).setSize(p.murk.right - p.murk.left, p.murk.bottom - p.murk.top);
    this.care.calmDown();
    this.eggsShown = -1;
    for (const s of this.swimmers.values()) {
      const at = this.randomSpot(s.rng);
      s.place(at.x, at.y);
    }
  }

  private randomSpot(rng: Rng): { x: number; y: number } {
    const w = this.place.water;
    return { x: w.left + 60 + rng.next() * (w.right - w.left - 120), y: w.top + 30 + rng.next() * (w.bottom - w.top - 60) };
  }

  /** Redraws what changed since the last call (the fish themselves move every frame, but who is there changes rarely). */
  private sync(force: boolean) {
    const state = this.deps.read();
    if (!state) return;
    if (state.level !== this.level) this.enterPlace(state.level);
    this.care.notice(state);
    this.castReady = state.castReady;
    this.weather = state.weather;
    this.ambience.set(this.place, state.night);
    this.sky.update(this.place, this.view, this.scale.height);
    const key = JSON.stringify([
      state.fish.map((f) => [f.id, f.species, Math.round(f.growth / 5), f.sick, f.hunger < 30]),
      Math.round(state.water / 5),
      state.scales,
      state.eggs,
      state.night,
      state.castReady,
      this.level,
    ]);
    if (!force && key === this.shown) return;
    this.shown = key;
    const v = AQUARIUM_VIEW;
    // While a water change plays, its tween owns the murk.
    if (!this.care.murkHeld && !this.tweens.isTweening(this.murk)) this.murk.setAlpha(murkAlpha(state.water));
    this.night.setAlpha(state.night ? 0.32 : 0);
    this.props.show(state);
    // Fish: add the new (from a hatching egg when eggs went), update the known, drop the gone.
    const hatched = this.eggsShown > state.eggs ? [...Array(this.eggsShown - state.eggs).keys()].map((i) => eggSpot(this.place, state.eggs + i)) : [];
    this.eggsShown = state.eggs;
    const ids = new Set(state.fish.map((f) => f.id));
    for (const [id, s] of this.swimmers) {
      if (ids.has(id)) continue;
      s.img.destroy();
      s.icon.destroy();
      this.swimmers.delete(id);
    }
    for (const f of state.fish) {
      let s = this.swimmers.get(f.id);
      const art = FISH[f.species]?.art ?? '';
      if (!s) {
        const rng = mulberry32(hashSeed('swim', f.id));
        const egg = hatched.shift();
        const { x, y } = egg ? { x: egg.x, y: egg.y - 20 } : this.randomSpot(rng);
        if (egg && !this.deps.reduceMotion()) this.moments.hatch(egg.x, egg.y);
        // Plain bounds, not pixel-perfect: a flipped, scaled fish is hard to hit pixel by pixel.
        const img = new FishBody(this, x, y, KEY(art, this.textures), v.depth.fish, art);
        img.hit.on(Phaser.Input.Events.POINTER_DOWN, () => this.touch(f.id));
        const icon = this.add.text(x, y, '', { fontSize: '30px' }).setOrigin(0.5).setDepth(v.depth.badge - 2);
        s = new Swimmer(img, icon, rng, f.species);
        s.fedAt = f.fedAt;
        this.swimmers.set(f.id, s);
      }
      if (s.species !== f.species) {
        s.species = f.species;
        s.img.setTexture(KEY(art, this.textures));
        s.img.useFramesOf(art);
      }
      s.mood = moodOf(f);
      s.hearts = f.hearts;
      s.base = fishScale(f.growth);
      s.img.setTint(f.sick ? v.sickTint : 0xffffff);
      if (this.deps.reduceMotion()) s.still();
      s.icon.setText(fishIcon(f));
    }
  }

  /** A click on a fish: it startles and darts off, hearts float up if it is fond of you, then its card opens. */
  private touch(id: string) {
    if (this.deps.paused()) return;
    const s = this.swimmers.get(id);
    if (s && !this.deps.reduceMotion()) {
      const m = AQUARIUM_VIEW.moments.startle;
      s.hurry(this.time.now, m.factor, m.ms);
      const leg = nextLeg(s.rng, s.m, this.place.water, s.mood);
      s.tx = leg.x;
      s.ty = leg.y;
      if (s.hearts > 0) this.moments.hearts(s.m.x, s.m.y - s.img.displayHeight * 0.5, Math.min(3, s.hearts));
      this.time.delayedCall(m.ms * 0.5, () => !this.deps.paused() && this.deps.onPick({ kind: 'fish', id }));
      return;
    }
    this.deps.onPick({ kind: 'fish', id });
  }

  /** A catch leaps out of the water by the fishing spot and into the bag (the HUD's button at the top right). */
  private leap(art: string) {
    const p = this.place;
    const from = p.surface ? { x: p.dock.x - 60, y: p.water.top + 6 } : { x: p.dock.x, y: p.dock.y + p.dock.height / 2 };
    const bag = { x: this.view.x + this.view.width - 90, y: this.view.y + 50 };
    this.moments.leap(art, from, bag, (x, y) => p.surface && this.fx.ripple(x, y, 120));
  }
}


const moodOf = (f: { sick: boolean; hunger: number }): Mood => (f.sick ? 'sick' : f.hunger < 30 ? 'hungry' : 'calm');
```

**`src/areas/adventure/scene/battle/BattleScene.ts:123–247`**

```ts
  override update() {
    const now = performance.now();
    const dt = Math.min(0.05, this.last ? (now - this.last) / 1000 : 0.016);
    this.last = now;
    const s = this.deps.read();
    if (!s || !s.active) {
      if (this.key) {
        this.key = '';
        this.cues = [];
        this.fx.clear();
      }
      this.units.hideAll();
      this.badges.hideAll();
      this.turn.hide();
      return;
    }
    const base = this.game.canvas.getBoundingClientRect();
    const units = s.units.map((u) => ({ ...u, feet: { x: u.feet.x - base.left, y: u.feet.y - base.top } }));
    this.units.sync(units);
    const p = s.step;
    if (p.key !== this.key) {
      this.key = p.key;
      this.lostAtStep = this.lost;
      this.fx.screen.reset();
      if (p.fresh) this.restart();
      const sides = new Map(units.map((u) => [u.id, u.side] as const));
      this.cues = stepPlan(p, sides, s.reduce).map((c) => ({ ...c, done: false }));
      // A step already under way when it first shows (a reload) skips what is long past.
      const into = now - p.at;
      for (const c of this.cues) if (c.at < into - 250) c.done = true;
      // The pictures its scripts name are asked for now, so they are there when their act plays.
      for (const c of this.cues) if (c.kind === 'act') for (const id of actImages(c.cue.act)) this.want(id);
      this.holdUntil = 0;
    }
    // Slow motion (screenFx.slowMo) stretches the stage's clock: cues, poses, tweens, particles all read it; reduced motion has none.
    this.fx.stage3d?.setMode(s.effects ?? 'full');
    const scale = s.reduce ? 1 : this.fx.screen.timeScale(now);
    this.lost += Math.min(50, now - (this.stageLast || now)) * (1 - scale);
    this.stageLast = now;
    const t = now - this.lost - (p.at - this.lostAtStep);
    // Hit stop: the bodies keep the pose they had, the effects and particles wait.
    const holding = !s.reduce && now < this.holdUntil;
    this.tweens.timeScale = holding ? 0 : scale;
    this.time.timeScale = holding ? 0 : scale;
    this.fx.bursts.pause(holding);
    // The puppets' clock (decision 050) holds with the hit stop and slows with slow motion.
    this.units.puppets.tick(dt * 1000, holding ? 0 : scale);
    // Maps reused between frames (ANIM-107): cleared and refilled instead of allocated per frame.
    const poseAnchors = this.poseAnchors;
    const poseSides = this.poseSides;
    poseAnchors.clear();
    poseSides.clear();
    // A boss that changes its drawing with its phase keeps the old one until the blow that turns it has landed.
    const turning = new Set<string>();
    for (const u of units) {
      for (const later of creatureOf(u.art)?.phases ?? []) for (const id of [`cb_${later}_idle`, ...rigPictures(later)]) this.want(id);
      if (baseArt(u.art) === u.art) continue;
      const look = phaseLook(u.id, u.art, p.motion.marks, t, p.motion.speed);
      u.art = look.art;
      if (look.transforming && !s.reduce) turning.add(u.id);
    }
    for (const u of units) {
      poseAnchors.set(u.id, { side: u.side, art: u.art, feet: u.feet, width: u.width, frozen: !u.down && this.badges.frozenBody(u.statuses), swaying: !u.down && this.badges.swaying(u.statuses), low: u.low === true && !u.down, boss: u.boss === true, rigged: rigOf(u.art) !== null });
      poseSides.set(u.id, u.side);
    }
    for (const u of units) {
      this.want(`cb_${u.art}_idle`);
      this.want(u.art);
      const pose = s.reduce ? null : holding && this.held.has(u.id) ? this.held.get(u.id)! : poseOf(u.id, poseAnchors.get(u.id)!, poseAnchors, p, t, now, poseSides);
      if (!holding) this.held.set(u.id, pose);
      const shown = pose && turning.has(u.id) ? { ...pose, posture: 'victory' as const } : pose;
      const want = turning.has(u.id) && !u.down ? { action: 'victory' as const, key: `${p.key}:transform` } : perfOf(u.id, p, t, pose?.posture ?? 'idle', u.down);
      this.units.apply(u, shown, now, this.badges.tintOf(u.statuses), want);
    }
    const fxAnchors = new Map<string, FxAnchor>(
      units.map((u) => [
        u.id,
        {
          side: u.side,
          width: u.width,
          height: u.height,
          feet: u.feet,
          chest: { x: u.feet.x, y: u.feet.y - u.height * 0.45 },
          // A puppet's head is where its eyes are now (it ducks, rears, is knocked back); a picture's is guessed from its box.
          head: this.units.puppets.head(u.id) ?? { x: u.feet.x + (u.side === 'ally' ? 1 : -1) * u.width * 0.16, y: u.feet.y - u.height * 0.58 },
          picture: this.units.picture(u.id),
          ghosts: () => this.units.ghosts(u.id),
          part: (name: string) => this.units.puppets.anchor(u.id, name),
        },
      ]),
    );
    // The middle of each side, for the acts over a whole row (decision 044 `allyside` / `foeside`).
    for (const side of ['ally', 'enemy'] as const) {
      const row = units.filter((u) => u.side === side);
      if (row.length === 0) continue;
      const x = row.reduce((sum, u) => sum + u.feet.x, 0) / row.length;
      const y = Math.max(...row.map((u) => u.feet.y));
      // As wide as one unit, a little more for a longer row (an effect over a whole row is sized like one on a big unit).
      const span = Math.max(...row.map((u) => u.feet.x + u.width / 2)) - Math.min(...row.map((u) => u.feet.x - u.width / 2));
      const width = Math.max(row.reduce((sum, u) => sum + u.width, 0) / row.length, span * 0.6);
      const height = row.reduce((sum, u) => sum + u.height, 0) / row.length;
      const midY = row.reduce((sum, u) => sum + u.feet.y, 0) / row.length;
      fxAnchors.set(`@${side}`, { side, width, height, feet: { x, y }, mid: { x, y: midY }, chest: { x, y: y - height * 0.45 }, head: { x, y: y - height * 0.58 }, picture: null });
    }
    for (const c of this.cues) {
      if (c.done || c.at > t) continue;
      if (c.kind !== 'sound' && holding) continue;
      c.done = true;
      if (c.kind === 'sound') s.sound?.(c.sound);
      else if (!s.reduce || c.kind === 'still') this.fx.play(c, fxAnchors);
    }
    // The statuses: badges by the head, and the little loops they play while they last.
    for (const cue of this.badges.update(units, fxAnchors, now, s.reduce)) this.loops.push({ at: now + cue.at, cue });
    if (!holding) {
      const due = this.loops.filter((l) => l.at <= now);
      this.loops = this.loops.filter((l) => l.at > now);
      for (const l of due) this.fx.play({ at: 0, kind: 'act', cue: l.cue }, fxAnchors);
    }
    this.fx.update(holding ? 0 : dt * scale, this.scale.width, this.scale.height);
    this.fx.screen.update(now);
    // Whose turn it is, until a step starts playing (ANIM-011).
    const playing = t >= 0 && t <= p.motion.total + 200;
    this.turn.update(playing ? null : (units.find((u) => u.active) ?? null), fxAnchors, now, s.reduce);
  }
}
```


#### Rig, skin, tween, và bộ chọn hành động


**`src/systems/animation/clip.ts:19–49`**

```ts
const c1 = 1.70158;
export const EASE: Readonly<Record<Ease, (t: number) => number>> = {
  linear: (t) => t,
  in: (t) => t * t * t,
  out: (t) => 1 - (1 - t) ** 3,
  inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2),
  outBack: (t) => 1 + (c1 + 1) * (t - 1) ** 3 + c1 * (t - 1) ** 2,
  outElastic: (t) => (t <= 0 ? 0 : t >= 1 ? 1 : 2 ** (-10 * t) * Math.sin(((t * 10 - 0.75) * 2 * Math.PI) / 3) + 1),
  hold: (t) => (t < 1 ? 0 : 1),
};

type Key = readonly [number, number] | readonly [number, number, Ease];

/** The value of a track at `t` ms: before the first key its value, after the last key its value; between, eased by the left key. */
export function sampleTrack(keys: readonly Key[], t: number): number {
  const first = keys[0]!;
  if (t <= first[0]) return first[1];
  for (let i = 1; i < keys.length; i++) {
    const b = keys[i]!;
    if (t > b[0]) continue;
    const a = keys[i - 1]!;
    const span = b[0] - a[0];
    const k = span <= 0 ? 1 : (t - a[0]) / span;
    return a[1] + (b[1] - a[1]) * EASE[a[2] ?? 'inOut'](k);
  }
  return keys[keys.length - 1]![1];
}

/** Where `t` falls inside a clip: looped clips wrap, the others hold their last frame. */
export const clipTime = (clip: Pick<ClipData, 'len' | 'loop'>, t: number) => (clip.loop ? ((t % clip.len) + clip.len) % clip.len : Math.min(Math.max(0, t), clip.len));

```

**`src/systems/animation/life.ts:1–102`**

```ts
// The life under every clip (decision 050): breathing, blinking on a rhythm of its own (never two neighbours in step), and springs that
// let ears, tails, crests and shells lag behind the body and overshoot when it stops (overlap, follow-through). Deterministic: the blink
// schedule comes from a hash of the unit's seed, the springs integrate the dt they are given. Pure.
import type { RigData } from '../../../content/schemas/anim/rig';
import type { LocalPose } from './clip';
import { rest } from './clip';
import type { World } from './skeleton';

/** A stable 32-bit hash of a string (a unit's id → its own phases). */
export const hashOf = (s: string) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7) >>> 0;

/** A number in [0, 1) from a seed and an index (no Math.random: same unit, same life). */
export const noise = (seed: number, i: number) => {
  let h = (seed ^ Math.imul(i + 1, 0x9e3779b1)) >>> 0;
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

/** Breathing: the breath bone swells and rises a little, on the rig's own rhythm, `amount` of it (a clip's `life`). */
export function breathe(rig: RigData, pose: LocalPose, nowMs: number, seed: number, amount: number) {
  if (amount <= 0) return;
  const b = rig.feel.breath;
  const phase = Math.sin(((nowMs / b.ms + noise(seed, 0)) % 1) * Math.PI * 2);
  const l = pose.get(b.bone) ?? rest();
  l.sy *= 1 + b.sy * phase * amount;
  l.sx *= 1 - b.sy * 0.35 * phase * amount;
  l.y += b.y * phase * amount;
  pose.set(b.bone, l);
}

/**
 * The eyes' picture from the blink schedule at `nowMs`: every `every[0]–every[1]` ms (its own spacing each time) a blink of ~150 ms
 * (half – closed – half), and one blink in four is a double. Null when the eyes are open.
 */
export function blinkAt(rig: RigData, nowMs: number, seed: number): string | null {
  const bl = rig.feel.blink;
  if (!bl) return null;
  const [lo, hi] = bl.every;
  // Walk the blinks from a fixed origin: each gap is its own length, so the rhythm never repeats exactly.
  const cycle = (lo + hi) / 2;
  const n = Math.floor(nowMs / cycle);
  for (let k = n - 1; k <= n; k++) {
    const start = k * cycle + noise(seed, k) * (hi - lo) * 0.5;
    const into = nowMs - start;
    const double = noise(seed, k + 7919) < 0.25;
    const len = double ? 380 : 150;
    if (into < 0 || into > len) continue;
    const local = double && into > 190 ? into - 190 : into;
    if (local > 150) return null;
    if (local < 40 || local > 110) return bl.half ?? bl.closed;
    return bl.closed;
  }
  return null;
}

export interface SpringState {
  angle: number;
  vel: number;
  lastX: number;
  lastY: number;
  lastVx: number;
  lastVy: number;
  primed: number;
}

/**
 * Steps the springs one frame and adds their swing (deg) to the pose. Each spring reads its bone's acceleration in the canvas (body and
 * root motion together: a dash, a landing, a knock-back) and swings against it, pulled back by `stiff`, calmed by `damp`.
 */
export function stepSprings(rig: RigData, states: Map<string, SpringState>, worlds: ReadonlyMap<string, World>, dtMs: number, pose: LocalPose) {
  const dt = Math.min(0.05, Math.max(0.001, dtMs / 1000));
  for (const s of rig.springs) {
    const w = worlds.get(s.bone);
    if (!w) continue;
    let st = states.get(s.bone);
    if (!st) {
      st = { angle: 0, vel: 0, lastX: w.x, lastY: w.y, lastVx: 0, lastVy: 0, primed: 0 };
      states.set(s.bone, st);
    }
    const vx = (w.x - st.lastX) / dt;
    const vy = (w.y - st.lastY) / dt;
    // The first two frames have no history: no kick from the jump onto the stage.
    const ax = st.primed >= 2 ? (vx - st.lastVx) / dt : 0;
    const ay = st.primed >= 2 ? (vy - st.lastVy) / dt : 0;
    st.primed++;
    st.lastX = w.x;
    st.lastY = w.y;
    st.lastVx = vx;
    st.lastVy = vy;
    // Under a steady acceleration the bone would settle `gain` deg per 1000 px/s² away from its pose; the spring chases that.
    const target = -(s.gain * ax + s.gainY * ay) / 1000;
    const accel = s.stiff * (target - st.angle) - s.damp * st.vel;
    st.vel += accel * dt;
    st.angle += st.vel * dt;
    if (st.angle > s.max) [st.angle, st.vel] = [s.max, Math.min(0, st.vel)];
    if (st.angle < -s.max) [st.angle, st.vel] = [-s.max, Math.max(0, st.vel)];
    const l = pose.get(s.bone) ?? rest();
    l.rot += st.angle;
    pose.set(s.bone, l);
  }
}
```

**`src/systems/animation/skeleton.ts:1–127`**

```ts
// The skeleton (decision 050): bones carried by their parents (forward kinematics) from a local pose, and chains (tails, fins,
// tentacles, a fish's spine) bent segment by segment. The result is a flat draw list in the rig's canvas (feet at the origin), sorted by
// depth, so a back leg can sit behind the body and the near leg in front of it. Non-uniform scales are carried as a rotation and two
// scales (no skew): a puppet only squashes its leaves and its trunk, where that is invisible. Pure.
import type { BoneData, ChainData, RigData } from '../../../content/schemas/anim/rig';
import { REST, type Local, type LocalPose } from './clip';

/** A bone in the canvas: where its joint is, its turn (rad) and its scales. */
export interface World {
  x: number;
  y: number;
  rot: number;
  sx: number;
  sy: number;
}

export interface DrawnPart {
  kind: 'part';
  /** The bone that carries it and the picture (a key of the rig's `parts`). */
  bone: string;
  part: string;
  x: number;
  y: number;
  rot: number;
  sx: number;
  sy: number;
  z: number;
}

export interface DrawnChain {
  kind: 'chain';
  id: string;
  part: string;
  points: { x: number; y: number }[];
  z: number;
}

export type Drawn = DrawnPart | DrawnChain;

const RAD = Math.PI / 180;

/** Per segment of a chain, the extra bend (deg) the caller adds on top of the rest direction (waves, drag). */
export type ChainBend = (c: ChainData, segment: number) => number;

/**
 * Solves the rig at a local pose. `faces` picks the picture of each face slot (its rest picture otherwise). `root` places the whole
 * body (canvas px, deg). The world of every bone is written to `worlds` (by id) for the springs and the effects anchors, the points of
 * every chain to `chains` (a skin bends along them, a chain without a picture draws nothing itself).
 */
export function solve(
  rig: RigData,
  pose: LocalPose,
  faces: ReadonlyMap<string, string>,
  bend: ChainBend,
  worlds: Map<string, World> = new Map(),
  chains: Map<string, { x: number; y: number }[]> = new Map(),
): Drawn[] {
  worlds.clear();
  chains.clear();
  const drawn: Drawn[] = [];
  const byId = new Map<string, BoneData>(rig.bones.map((b) => [b.id, b]));
  for (const b of rig.bones) {
    const l: Readonly<Local> = pose.get(b.id) ?? REST;
    const parent = b.parent ? worlds.get(b.parent) : undefined;
    const pAt: readonly [number, number] = b.parent ? byId.get(b.parent)!.at : [0, 0];
    // The joint's rest offset from its parent's joint, plus the clip's offset, in the parent's frame.
    const ox = b.at[0] - pAt[0] + l.x;
    const oy = b.at[1] - pAt[1] + l.y;
    let w: World;
    if (!parent) w = { x: ox, y: oy, rot: l.rot * RAD, sx: l.sx, sy: l.sy };
    else {
      const c = Math.cos(parent.rot);
      const s = Math.sin(parent.rot);
      const px = ox * parent.sx;
      const py = oy * parent.sy;
      w = { x: parent.x + px * c - py * s, y: parent.y + px * s + py * c, rot: parent.rot + l.rot * RAD, sx: parent.sx * l.sx, sy: parent.sy * l.sy };
    }
    worlds.set(b.id, w);
    const part = b.slot ? (b.slot.pictures[faces.get(b.slot.name) ?? b.slot.rest] ?? b.slot.pictures[b.slot.rest]) : b.part;
    if (part) drawn.push({ kind: 'part', bone: b.id, part, x: w.x, y: w.y, rot: w.rot, sx: w.sx, sy: w.sy, z: b.z });
  }
  for (const c of rig.chains) {
    const onBone = byId.get(c.parent);
    // A chain on the tip of another chain starts where that one ends, going on in its direction.
    const parent = onBone ? worlds.get(c.parent) : worlds.get(`${c.parent}:tip`);
    if (!parent) continue;
    const l: Readonly<Local> = pose.get(c.id) ?? REST;
    let x = parent.x;
    let y = parent.y;
    if (onBone) {
      const cs = Math.cos(parent.rot);
      const sn = Math.sin(parent.rot);
      const ox = (c.at[0] - onBone.at[0] + l.x) * parent.sx;
      const oy = (c.at[1] - onBone.at[1] + l.y) * parent.sy;
      x += ox * cs - oy * sn;
      y += ox * sn + oy * cs;
    }
    // The whole chain turns with its parent.
    let dir = parent.rot + (c.dir + l.rot) * RAD;
    const step = (c.len * l.sx * (onBone ? Math.abs(parent.sx) : 1)) / c.segments;
    const points = [{ x, y }];
    for (let i = 0; i < c.segments; i++) {
      dir += bend(c, i) * RAD;
      x += Math.cos(dir) * step;
      y += Math.sin(dir) * step;
      points.push({ x, y });
    }
    worlds.set(c.id, { x: points[0]!.x, y: points[0]!.y, rot: dir, sx: l.sx, sy: l.sy });
    worlds.set(`${c.id}:tip`, { x, y, rot: dir, sx: 1, sy: 1 });
    chains.set(c.id, points);
    if (c.part) drawn.push({ kind: 'chain', id: c.id, part: c.part, points, z: c.z });
  }
  // Stable: equal depths keep the rig's order.
  return drawn.map((d, i) => ({ d, i })).sort((a, b) => a.d.z - b.d.z || a.i - b.i).map((e) => e.d);
}

/**
 * The bend of segment `i` of a chain from a travelling wave: the root barely moves, the tip the most (`taper`), the crest running from
 * root to tip. `amp` is the swing at the tip (deg), spread over the segments.
 */
export function waveBend(c: ChainData, i: number, timeS: number, wave: { amp: number; speed: number; phase?: number | undefined; curl?: number | undefined }): number {
  const along = (i + 1) / c.segments;
  const weight = (1 + (c.taper - 1) * along) / c.segments;
  // The weights over all segments add up to ~ (1 + taper) / 2: the curl is spread so that it totals `curl` degrees.
  const curl = ((wave.curl ?? c.curl) * weight * 2) / (1 + c.taper);
  return curl + wave.amp * weight * 2 * Math.sin(2 * Math.PI * wave.speed * timeS - (wave.phase ?? c.wave.phase) * i);
}
```

**`src/systems/animation/warp.ts:1–46`**

```ts
// Lining a clip up with a beat (decision 050): a battle beat says when its action winds up, lets go, lands and is over (step ms); the
// clip says the same moments in its own ms (`marks`). The clip time is a piecewise-linear warp of the beat time through those pairs, so
// the tusk meets the wolf exactly when the number pops, however long the battle made the beat. Pure.
import type { ClipData, Mark } from '../../../content/schemas/anim/rig';
import { MARK_VALUES } from '../../../content/schemas/anim/rig';

/** An action as a battle (or any caller) times it: ms since it started and, optionally, when its marks fall (ms since its start). */
export interface ActionTiming {
  t: number;
  marks?: Partial<Record<Mark | 'end', number>> | undefined;
}

/** The pairs [action ms, clip ms] both sides know, in order (start and end always; a mark only when both have it). */
export function warpPairs(clip: Pick<ClipData, 'len' | 'marks'>, marks: ActionTiming['marks']): [number, number][] {
  const pairs: [number, number][] = [[0, 0]];
  if (marks) {
    for (const m of MARK_VALUES) {
      const a = marks[m];
      const c = clip.marks[m];
      if (a === undefined || c === undefined) continue;
      const last = pairs[pairs.length - 1]!;
      if (a > last[0] && c > last[1]) pairs.push([a, c]);
    }
    const end = marks.end;
    const last = pairs[pairs.length - 1]!;
    if (end !== undefined && end > last[0] && clip.len > last[1]) pairs.push([end, clip.len]);
  }
  return pairs;
}

/**
 * The clip time for an action time. Past the last pair the clip plays on at its own speed (a clip with no marks plays as authored).
 * `tempo` speeds the clip up where nothing pins it (a quick species runs its idle and its recoveries faster).
 */
export function warpTime(clip: Pick<ClipData, 'len' | 'marks'>, a: ActionTiming, tempo = 1): number {
  const pairs = warpPairs(clip, a.marks);
  if (pairs.length === 1) return a.t * tempo;
  for (let i = 1; i < pairs.length; i++) {
    const [a1, c1] = pairs[i]!;
    if (a.t > a1) continue;
    const [a0, c0] = pairs[i - 1]!;
    return c0 + ((a.t - a0) / (a1 - a0)) * (c1 - c0);
  }
  const [aN, cN] = pairs[pairs.length - 1]!;
  return cN + (a.t - aN) * tempo;
}
```

**`src/systems/animation/poseFade.ts:1–38`**

```ts
// How a pose-to-pose skin crossfades from one approved drawing to the next (decision 050, 2026-11-06 (5)). The first change of
// drawing right after a clip starts (stand → fly, run → stand, rest → the hurt drawing) is the biggest jump, so it takes the clip's
// own crossfade time; a change inside a clip takes the clip's `poseFade` (a drawn move cycle: short) or the skin's. The weight eases
// in and out (smoothstep) so the new drawing does not pop at the start or snap at the end.
import type { RigData } from '../../../content/schemas/anim/rig';

/** Crossfade (ms) for a change of drawing that happens `sinceStart` ms after clip `clipName` started. */
export function poseFadeMs(rig: RigData, clipName: string, sinceStart: number): number {
  const clip = rig.clips[clipName];
  const inside = clip?.poseFade ?? rig.skin?.poseFade ?? 0;
  if (!clip || sinceStart >= clip.fade) return inside;
  return Math.max(inside, clip.fade);
}

/** Opacity of the incoming drawing `elapsed` ms into a crossfade of `ms` (0 → 1, eased; 1 when there is no fade). */
export function fadeWeight(elapsed: number, ms: number): number {
  if (ms <= 0) return 1;
  const k = Math.min(1, Math.max(0, elapsed / ms));
  return k * k * (3 - 2 * k);
}

/** The order three drawn in-between frames loop in (the battle move clip, the Aquarium swim, the Cloud bird's wings): 1 → 2 → 3 → 2. */
export const LOOP_FRAME_ORDER = [0, 1, 2, 1] as const;

/** One of the three drawn loop frames (0 = move 1). */
export type LoopFrame = (typeof LOOP_FRAME_ORDER)[number];

/**
 * Which of three looping drawn frames shows at `phase` (one cycle = 2π walks 1 → 2 → 3 → 2): `from` holds, then over the last
 * `fade` share of its quarter `to` dissolves in over it with eased weight `w` (0 = only `from`).
 */
export function loopFrameAt(phase: number, fade: number): { from: LoopFrame; to: LoopFrame; w: number } {
  const turn = phase / (Math.PI * 2);
  const q = (turn - Math.floor(turn)) * 4;
  const i = Math.min(3, Math.floor(q));
  const k = fade <= 0 ? 0 : Math.min(1, Math.max(0, (q - i - (1 - fade)) / fade));
  return { from: LOOP_FRAME_ORDER[i]!, to: LOOP_FRAME_ORDER[(i + 1) % 4]!, w: k * k * (3 - 2 * k) };
}
```

**`src/systems/animation/performer.ts:93–161`**

```ts
  private switchTo(name: string, key: string, now: number) {
    // The body crossfades from exactly where it is (the pose of the last frame, springs included).
    this.from = new Map([...this.pose].map(([k, v]) => [k, { ...v }]));
    const clip = this.rig.clips[name]!;
    this.fadeFrom = now;
    this.fadeLen = this.cur ? clip.fade / this.rig.feel.tempo : 0;
    this.cur = { name, key, clip, since: now };
    if (name === 'idle') this.idleSince = now;
  }

  /** One frame: `dtMs` real ms since the last one, `now` the page clock (ms). */
  update(now: number, want: Want): Frame {
    const dt = this.last < 0 ? 16 : now - this.last;
    this.last = now;
    const wanted = this.clipName(want.action, want.alt);
    let name = wanted;
    let key = `${name}:${want.key ?? ''}`;
    // A long idle now and then plays one of the rig's fidgets (idle_*), then goes back to idling.
    if (name === 'idle' && !want.timing && this.fidgets.length > 0) {
      const f = this.fidget;
      if (f && now - f.at < this.rig.clips[f.name]!.len / this.rig.feel.tempo) [name, key] = [f.name, `fidget:${f.at}`];
      else if (this.cur?.name === 'idle' && now - this.idleSince > 5200 + noise(this.seed, Math.floor(this.idleSince)) * 5200) {
        const pick = this.fidgets[Math.floor(noise(this.seed, Math.floor(now / 997)) * this.fidgets.length)]!;
        this.fidget = { name: pick, at: now };
        [name, key] = [pick, `fidget:${now}`];
      } else this.fidget = null;
    }
    if (!this.cur || this.cur.key !== key) {
      // A one-shot that is over hands back to idle: an idle that follows it keeps its start (no restart of the breath).
      if (name === 'idle' && this.cur?.name === 'idle') this.cur.key = key;
      else this.switchTo(name, key, now);
    }
    const cur = this.cur!;
    const clip = cur.clip;
    const tempo = this.rig.feel.tempo;
    const raw = want.timing && name === wanted ? warpTime(clip, want.timing, tempo) : (now - cur.since) * tempo;
    const t = clipTime(clip, raw);
    if (cur.name !== 'idle' && !clip.loop && !want.timing && raw > clip.len + 60 && want.action !== cur.name) this.switchTo('idle', 'idle:', now);
    sampleClip(clip, t, this.scratch);
    // Crossfade from where the body was.
    const fk = this.fadeLen > 0 ? Math.min(1, (now - this.fadeFrom) / this.fadeLen) : 1;
    if (fk < 1) mixPose(this.from, this.scratch, EASE.inOut(fk), this.pose);
    else {
      this.pose.clear();
      for (const [k2, v] of this.scratch) this.pose.set(k2, { ...v });
    }
    const life = clip.life;
    breathe(this.rig, this.pose, now, this.seed, life);
    stepSprings(this.rig, this.springs, this.worlds, dt, this.pose);
    const faces = sampleFaces(clip, t);
    const eyes = this.rig.feel.blink;
    if (eyes && life > 0.3 && !faces.has(eyes.slot)) {
      const b = blinkAt(this.rig, now, this.seed);
      if (b) faces.set(eyes.slot, b);
    }
    const timeS = now / 1000 + noise(this.seed, 3) * 10;
    const bend = (c: ChainData, i: number) => {
      const own = clip.waves[c.id];
      const wave = own ?? c.wave;
      const k = own ? 1 : Math.max(0.15, life);
      // A chain's `sy` in the clip scales its curl (a tentacle coiling before a lash), its `sx` its length (solve()).
      const coil = this.pose.get(c.id)?.sy ?? 1;
      return waveBend(c, i, timeS, { amp: wave.amp * k, speed: wave.speed, phase: wave.phase, curl: (own?.curl ?? c.curl) * coil });
    };
    const drawn = solve(this.rig, this.pose, faces, bend, this.worlds, this.chains);
    return { drawn, worlds: this.worlds, chains: this.chains, pose: faces.get('pose') ?? 'rest', clip: cur.name, t };
  }

  /** Feeds the root's motion (canvas px) to the springs: a dash or a knock-back of the whole body swings the ears too. */
```

**`src/ui/puppet/puppet.ts:66–205`**

```ts
  constructor(
    private readonly scene: Phaser.Scene,
    readonly rig: RigData,
    unitId: string,
    private readonly want: (id: string) => void,
  ) {
    this.performer = new Performer(rig, unitId);
    this.container = scene.add.container(0, 0).setVisible(false);
    for (const id of rigImages(rig)) want(id);
    // Each picture's origin: the joint of the bone that carries it, inside the picture's box.
    for (const b of rig.bones) {
      const names = b.slot ? Object.values(b.slot.pictures) : b.part ? [b.part] : [];
      for (const n of names) {
        const box = rig.parts[n]!.box;
        this.origin.set(`${b.id}/${n}`, { ox: (b.at[0] - box[0]) / box[2], oy: (b.at[1] - box[1]) / box[3] });
      }
    }
  }

  /** The Container's post-FX, on WebGL. They are added only while a look needs them: a Container drawn through post-FX (even
   *  inactive ones) washes out when it is mirrored, which every enemy is. */
  private get fx(): Phaser.GameObjects.Components.FX | null {
    if (this.scene.game.renderer.type !== Phaser.WEBGL) return null;
    return (this.container as unknown as { postFX?: Phaser.GameObjects.Components.FX }).postFX ?? null;
  }

  /** All its pictures are loaded (until then the caller draws something else). */
  loaded(): boolean {
    if (this.ready) return true;
    this.ready = rigImages(this.rig).every((id) => this.scene.textures.exists(id));
    if (!this.ready) for (const id of rigImages(this.rig)) this.want(id);
    return this.ready;
  }

  private partImage(d: DrawnPart): Phaser.GameObjects.Image {
    const slotKey = `${d.bone}`;
    let img = this.images.get(slotKey);
    const key = this.rig.parts[d.part]!.img;
    if (!img) {
      img = this.scene.add.image(0, 0, key);
      this.container.add(img);
      this.images.set(slotKey, img);
    }
    if (img.texture.key !== key) img.setTexture(key);
    const o = this.origin.get(`${d.bone}/${d.part}`)!;
    img.setOrigin(o.ox, o.oy);
    return img;
  }

  private chainObject(d: DrawnChain): Phaser.GameObjects.Rope | Phaser.GameObjects.Image {
    let obj = this.ropes.get(d.id);
    const key = this.rig.parts[d.part]!.img;
    if (!obj) {
      if (this.scene.game.renderer.type === Phaser.WEBGL) {
        obj = this.scene.add.rope(0, 0, key, undefined, d.points.length as unknown as Phaser.Types.Math.Vector2Like[], true);
      } else obj = this.scene.add.image(0, 0, key).setOrigin(0, 0.5);
      this.container.add(obj);
      this.ropes.set(d.id, obj);
    }
    return obj;
  }

  /** Performs one frame: the action wanted, where the body stands, how it looks. Returns the solved frame. */
  update(now: number, want: Want, place: PuppetPlace, look: PuppetLook = {}): Frame | null {
    if (!this.loaded()) {
      this.container.setVisible(false);
      return null;
    }
    // The root's own travel feeds the springs (in canvas px), so a dash swings the ears.
    const rx = place.x / place.scale;
    const ry = place.y / place.scale;
    if (this.lastRoot) this.performer.nudgeRoot((rx - this.lastRoot.x) * (place.mirrored ? -1 : 1), ry - this.lastRoot.y);
    this.lastRoot = { x: rx, y: ry };
    const f = this.performer.update(now, want);
    this.frame = f;
    const res = this.rig.res;
    const tint = look.gray && look.gray > 0.01 ? grey(look.gray) : (look.tint ?? null);
    for (const d of f.drawn) {
      if (d.kind === 'part') {
        const img = this.partImage(d);
        img.setPosition(d.x, d.y).setRotation(d.rot).setScale(d.sx / res, d.sy / res);
        if (tint !== null) img.setTint(tint);
        else img.clearTint();
      } else {
        const obj = this.chainObject(d);
        if (obj instanceof Phaser.GameObjects.Rope) {
          const pts = obj.points as unknown as { x: number; y: number }[];
          // The strip is as thick as its picture's texture px: the points go in at ×res and the rope is scaled back by 1/res, so its
          // thickness matches the parts around it.
          for (let i = 0; i < pts.length && i < d.points.length; i++) {
            pts[i]!.x = d.points[i]!.x * res;
            pts[i]!.y = d.points[i]!.y * res;
          }
          obj.setScale(1 / res);
          obj.setDirty();
          if (tint !== null) obj.setColors(tint);
          else obj.setColors(0xffffff);
        } else {
          const a = d.points[0]!;
          const b = d.points[d.points.length - 1]!;
          obj.setPosition(a.x, a.y).setRotation(Math.atan2(b.y - a.y, b.x - a.x)).setScale(1 / res);
          if (tint !== null) obj.setTint(tint);
          else obj.clearTint();
        }
      }
    }
    if (this.rig.skin && !this.skin) {
      this.skin = new SkinView(this.scene, this.rig);
      this.container.add(this.skin.object);
    }
    this.skin?.draw(f, tint, now);
    const skinObj = this.skin?.object;
    // Depth order inside the container follows the draw list (the skin at its own depth).
    const order: Phaser.GameObjects.GameObject[] = [];
    const skinZ = this.rig.skin?.z ?? 0;
    let skinPlaced = !skinObj;
    for (const d of f.drawn) {
      if (!skinPlaced && d.z > skinZ) {
        order.push(skinObj!);
        skinPlaced = true;
      }
      const o = d.kind === 'part' ? this.images.get(d.bone) : this.ropes.get(d.id);
      if (o) order.push(o);
    }
    if (!skinPlaced) order.push(skinObj!);
    order.forEach((o, i) => {
      if (this.container.getIndex(o) !== i) this.container.moveTo(o, i);
    });
    const flip = place.mirrored ? -1 : 1;
    this.container
      .setVisible(true)
      .setPosition(place.x, place.y)
      .setScale(place.scale * flip * (place.sx ?? 1), place.scale * (place.sy ?? 1))
      .setAngle(place.rot ?? 0)
      .setDepth(place.depth)
      .setAlpha(place.alpha ?? 1);
    this.applyLook(look);
    return f;
  }

```

**`src/ui/puppet/skinView.ts:38–112`**

```ts
  private view(pose: string): PoseView {
    const known = this.views.get(pose);
    if (known) return known;
    const part = this.rig.parts[this.partOf(pose)]!;
    const group = this.scene.add.container(0, 0);
    let mesh: SkinMesh | null = null;
    if (this.scene.game.renderer.type !== Phaser.WEBGL) {
      const [x, y, w, h] = part.box;
      group.add(this.scene.add.image(x + w / 2, y + h / 2, part.img).setScale(1 / this.rig.res));
    } else {
      mesh = buildSkin(this.rig, 1400, pose)!;
      for (const strip of mesh.strips) {
        const count = Math.ceil(strip.length / 2);
        const rope = this.scene.add.rope(0, 0, part.img, undefined, count as unknown as Phaser.Types.Math.Vector2Like[], true);
        const f = rope.frame;
        for (let k = 0; k < count * 2; k++) {
          const v = strip[Math.min(k, strip.length - 1)]!;
          rope.uv[k * 2] = f.u0 + (f.u1 - f.u0) * mesh.uv[v * 2]!;
          rope.uv[k * 2 + 1] = f.v0 + (f.v1 - f.v0) * mesh.uv[v * 2 + 1]!;
        }
        group.add(rope);
      }
    }
    this.object.add(group);
    const v = { group, mesh, pos: new Float32Array(mesh ? mesh.rest.length : 0), img: part.img };
    this.views.set(pose, v);
    return v;
  }

  private bend(v: PoseView, f: Frame, tint: number | null) {
    if (!v.mesh) {
      for (const o of v.group.list) {
        const img = o as Phaser.GameObjects.Image;
        if (tint !== null) img.setTint(tint);
        else img.clearTint();
      }
      return;
    }
    const pos = deformSkin(v.mesh, f.worlds, f.chains, v.pos);
    v.group.list.forEach((o, b) => {
      const rope = o as Phaser.GameObjects.Rope;
      const strip = v.mesh!.strips[b]!;
      const verts = rope.vertices;
      const n = verts.length / 2;
      for (let k = 0; k < n; k++) {
        const i = strip[Math.min(k, strip.length - 1)]!;
        verts[k * 2] = pos[i * 2]!;
        verts[k * 2 + 1] = pos[i * 2 + 1]!;
      }
      rope.setColors(tint ?? 0xffffff);
    });
  }

  /** Bends the pose the frame shows (and the one it fades from) and tints it (null = as drawn). `now` in ms of the puppet's clock. */
  draw(f: Frame, tint: number | null, now: number) {
    const pose = this.rig.skin!.poses[f.pose] ? f.pose : 'rest';
    if (f.clip !== this.clip) {
      this.clip = f.clip;
      this.clipSince = now;
    }
    if (pose !== this.shown) {
      this.previous = this.shown;
      this.shown = pose;
      this.since = now;
      this.fade = poseFadeMs(this.rig, f.clip, now - this.clipSince);
    }
    const k = this.previous ? fadeWeight(now - this.since, this.fade) : 1;
    const cur = this.view(pose);
    for (const [name, v] of this.views) v.group.setVisible(name === pose || (k < 1 && name === this.previous));
    if (k < 1) this.bend(this.view(this.previous), f, tint);
    this.bend(cur, f, tint);
    cur.group.setAlpha(k);
    this.object.bringToTop(cur.group);
  }

```

**`src/areas/adventure/ui/battlePerf.ts:88–119`**

```ts
export function perfOf(id: string, p: Readonly<PlayingStep>, t: number, posture: PoseArt, down: boolean): Want {
  if (down) return { action: 'ko', key: 'down', timing: { t: 10_000 } };
  let best: { at: number; want: Want } | null = null;
  for (const r of p.motion.reactions) {
    if (r.unit !== id || t < r.at) continue;
    const len = REACT_MS[r.kind];
    if (r.kind !== 'ko' && t > r.at + len) continue;
    if (best && best.at > r.at) continue;
    const timing: ActionTiming = { t: t - r.at, marks: { end: r.kind === 'ko' ? undefined : len } };
    best = { at: r.at, want: { action: REACTION_ACTION[r.kind] ?? 'hurt', key: `${p.key}:r${r.at}`, timing } };
  }
  if (best) return best.want;
  for (const b of p.motion.beats) {
    if (b.actor !== id || !b.pose || t < b.cast || t > b.end + 40) continue;
    const key = `${p.key}:b${b.start}`;
    const into = t - b.cast;
    if (b.pose === 'attack' || b.delivery === 'melee' || b.delivery === 'slam') {
      return { action: 'attack', alt: altOf(b), key, timing: { t: into, marks: { release: b.release - b.cast, contact: b.impact - b.cast, end: b.end - b.cast } } };
    }
    if (b.pose === 'cast' || b.pose === 'support' || b.pose === 'ultimate') {
      const end = b.release + Math.min(CAST_SETTLE_MS, Math.max(1, b.end - b.release));
      // A skill that lands on its targets lines its contact up too (a slam's crash, a lash's crack).
      return { action: b.pose === 'ultimate' ? 'ultimate' : b.pose === 'support' ? 'support' : 'cast', alt: altOf(b), key, timing: { t: into, marks: { release: b.release - b.cast, contact: b.impact - b.cast, end: Math.max(end, b.impact + 1) - b.cast } } };
    }
    if (b.pose === 'guard') return { action: 'guard', key, timing: { t: t - b.start } };
    if (b.pose === 'stunned') return { action: 'stunned', key };
  }
  // A posture a script holds (a victory, a forced pose) plays on the puppet's own clock.
  if (posture !== 'idle') return { action: POSTURE_ACTION[posture], key: `${p.key}:${posture}` };
  if (p.motion.marks.some((m) => m.kind === 'victory' && m.unit === id && t >= m.at)) return { action: 'victory', key: `${p.key}:win` };
  return { action: 'idle' };
}
```

**`src/areas/adventure/ui/battlePose.ts:58–298`**

```ts
export function poseOf(id: string, a: PoseAnchor, anchors: ReadonlyMap<string, PoseAnchor>, p: Readonly<PlayingStep>, t: number, now: number, sidesIn?: ReadonlyMap<string, Side>): BodyPose {
  const plan = bodyOf(a.art);
  const profile = BODY[plan];
  const dir = a.side === 'ally' ? 1 : -1;
  // The idle loop: breathing, or bobbing for the ones that fly or float.
  // A unit near death breathes fast (ANIM-100); every unit has its own phase.
  const idleMs = a.low ? profile.idleMs * 0.6 : profile.idleMs;
  const phase = ((hash(id) >>> 0) % idleMs) / idleMs;
  const cyc = Math.sin(((now / idleMs + phase) % 1) * Math.PI * 2);
  // Set when a beat or a reaction has the body: the small idle movements leave it alone then.
  let busy = false;
  let dx = 0;
  let dy = cyc * profile.bob;
  let rot = plan === 'aquatic' ? cyc * 1.5 : 0;
  let sx = 1 - cyc * 0.012;
  let sy = 1 + cyc * profile.breathe;
  let bright = 1;
  let gray = 0;
  let opacity = 1;
  let glow: number | null = null;
  let tint: number | null = null;
  let posture: PoseArt = 'idle';
  // Bodies that fly or float hover over their shadow; the rest stand on it.
  let air = profile.bob * (1 - cyc);
  if (a.swaying && !a.frozen) {
    // Dizzy: no breathing, a slow lurch side to side (ANIM-050).
    dy = 0;
    sx = 1;
    sy = 1;
    rot = Math.sin(now / 380) * 4;
    dx = Math.sin(now / 760) * 3;
  }
  if (a.frozen) {
    dy = 0;
    rot = 0;
    sx = 1;
    sy = 1;
    air = profile.bob;
  }
  // `sidesIn` is built once per frame by the caller (ANIM-107: no Map per unit per frame); tests may omit it.
  const sides = sidesIn ?? new Map<string, Side>([...anchors].map(([k2, v]) => [k2, v.side]));
  const script = stepScript(p, sides);
  for (const b of p.motion.beats) {
    if (b.actor !== id || !b.pose || t < b.start || t > b.end + 40) continue;
    busy = true;
    // A script that moves its actor plays instead of the default motion of the beat.
    if (script.scripted.has(id) && t >= b.cast) continue;
    const target = anchors.get(b.targets[0] ?? '');
    if (b.pose === 'attack' || b.delivery === 'melee' || b.delivery === 'slam') posture = t >= b.cast && t <= b.impact + 120 ? 'attack' : posture;
    else if (b.pose === 'cast' || b.pose === 'support' || b.pose === 'ultimate') posture = t <= b.release + 160 ? 'cast' : posture;
    if (b.circle && t < b.cast) {
      const k = clamp01((t - b.start) / Math.max(1, b.cast - b.start));
      dy -= (b.pose === 'ultimate' ? 26 : 8) * easeOut(k);
      air += (b.pose === 'ultimate' ? 26 : 8) * easeOut(k);
      bright = Math.max(bright, 1 + 0.25 * Math.sin(k * Math.PI * 3) ** 2);
      glow = lookOf(b.element, b.skillId).glow;
    }
    const wind = clamp01((t - b.cast) / Math.max(1, b.release - b.cast));
    const go = clamp01((t - b.release) / Math.max(1, b.impact - b.release));
    const back = clamp01((t - b.impact - 60) / Math.max(1, b.end - b.impact - 60));
    if ((b.pose === 'attack' && b.delivery === 'melee') || (b.pose === 'ultimate' && b.delivery === 'melee')) {
      // Coil (anticipation), dash to the target, hit and stay a beat, come home with a skid that rings out (follow-through).
      const reach = target ? target.feet.x - a.feet.x - dir * (a.width * 0.32 + target.width * 0.32) : dir * profile.lunge * 16;
      const lift = target ? (target.feet.y - a.feet.y) * 0.9 : 0;
      const sinceHit = clamp01((t - b.impact) / 160);
      if (t < b.release) {
        const coil = easeOutBack(wind);
        dx += -dir * 26 * coil;
        dy += 5 * easeOut(wind);
        sx *= 1 + 0.1 * coil;
        sy *= 1 - 0.11 * coil;
        rot += -dir * 5 * coil;
      } else if (t < b.impact) {
        const e = easeIn(go) * (0.55 + 0.45 * go);
        dx += lerp(-dir * 26, reach, e);
        dy += lift * e - Math.sin(go * Math.PI) * 26 + 5 * (1 - go);
        air += Math.sin(go * Math.PI) * 26;
        // Stretched along the dash, longer the faster it goes.
        sx *= 1.05 + 0.15 * go;
        sy *= 0.97 - 0.1 * go;
        rot += dir * 10 * go;
      } else {
        const e = settle(back);
        // On arrival: a squash that springs back, a push into the target while it holds.
        const punch = (1 - settle(sinceHit)) * (1 - back);
        dx += lerp(reach, 0, e) + dir * 7 * punch * clamp01((t - b.impact) / 30);
        dy += lerp(lift, 0, e) - Math.sin(back * Math.PI) * 18;
        air += Math.sin(back * Math.PI) * 18;
        sx *= 1 + 0.2 * punch;
        sy *= 1 - 0.18 * punch;
        rot += dir * 10 * (1 - e);
        // Landing back home: a small squash that rings out.
        const lx = clamp01((back - 0.8) / 0.2);
        const land = back > 0.8 ? Math.sin(clamp01(lx * 5) * Math.PI * 0.5) * (1 - settle(lx)) : 0;
        sy *= 1 - 0.08 * land;
        sx *= 1 + 0.06 * land;
      }
    } else if (b.delivery === 'slam') {
      // Jump up in place and come down on the impact.
      if (t < b.release) {
        sy *= 1 - 0.1 * wind;
        sx *= 1 + 0.08 * wind;
      } else if (t < b.impact) {
        dy += -Math.sin(go * Math.PI * 0.5) * 90 + go * go * 90;
        air += Math.sin(go * Math.PI * 0.5) * 90 - go * go * 90;
        sy *= 1.08;
        sx *= 0.94;
      } else {
        // The landing squash rings out: it springs past rest and settles.
        const k = 1 - settle(back);
        sy *= 1 - 0.14 * k;
        sx *= 1 + 0.12 * k;
      }
    } else if (b.pose === 'cast' || b.pose === 'support' || b.pose === 'ultimate') {
      // The cast of the body (ANIM-005): draw back, hold, let go, settle - a keyframe track by body plan (a bow for a support skill).
      const end = b.release + Math.min(CAST_SETTLE_MS, Math.max(1, b.end - b.release));
      if (t >= b.cast && t <= end) {
        const tr = trackFor(CAST_TRACKS[b.pose === 'support' ? 'cast_bow' : CAST_BY_BODY[plan]], (t - b.cast) / Math.max(1, end - b.cast), a.width, dir);
        dx += tr.dx;
        dy += tr.dy;
        rot += tr.rot;
        sx *= tr.sx;
        sy *= tr.sy;
        air += Math.max(0, -tr.dy);
      }
      if (t >= b.cast && t < b.release) {
        bright = Math.max(bright, 1 + 0.35 * wind);
        glow = lookOf(b.element, b.skillId).glow;
        if (b.pose === 'ultimate') {
          sx *= 1 + 0.08 * wind;
          sy *= 1 + 0.08 * wind;
        }
      }
      if (b.pose === 'ultimate' && t < b.cast) {
        sx *= 1.1;
        sy *= 1.1;
      }
    } else if (b.pose === 'guard') {
      const k = Math.sin(clamp01((t - b.start) / Math.max(1, b.end - b.start)) * Math.PI);
      sy *= 1 - 0.08 * k;
      sx *= 1 + 0.06 * k;
      dx += -dir * 6 * k;
    } else if (b.pose === 'stunned') {
      // A frozen unit is held still in its ice (ANIM-051): no wobble, no breathing; a stunned one reels.
      const frozen = p.motion.marks.some((m) => m.kind === 'skip' && m.id === 'freeze' && m.unit === id && m.at >= b.start - 1 && m.at <= b.end);
      if (frozen) {
        dy = 0;
        air = profile.bob;
        rot = 0;
        sx = 1;
        sy = 1;
      } else rot += Math.sin((t - b.start) / 45) * 8;
    }
  }
  for (const r of p.motion.reactions) {
    if (r.unit !== id) continue;
    const len = REACT_MS[r.kind];
    const k = (t - r.at) / len;
    if (k >= 0 && (k <= 1 || r.kind === 'ko')) busy = true;
    if (r.kind === 'ko') {
      if (k < 0) continue;
      const e = easeOut(clamp01(k));
      rot += -dir * 14 * e;
      sy *= 1 - 0.14 * e;
      dy += 10 * e;
      gray = Math.max(gray, e);
      // A monster dissolves (it is gone once the fall has played); a friend stays down, half faded (ANIM-103).
      opacity = Math.min(opacity, a.side === 'enemy' ? 1 - e : 1 - 0.5 * e);
      if (a.side === 'enemy') {
        sx *= 1 + (a.boss ? 0.12 : 0.05) * e;
        sy *= 1 + (a.boss ? 0.06 : 0) * e;
      }
      if (k > 0.2) posture = 'ko';
      if (k < 0.15) bright = Math.max(bright, 2.2 - k * 8);
      continue;
    }
    if (k < 0 || k > 1) continue;
    const u = bump(k);
    // A recoil: knocked back fast, then it springs home past rest and rings out.
    const recoil = k < 0.16 ? easeOut(k / 0.16) : 1 - settle((k - 0.16) / 0.84);
    switch (r.kind) {
      case 'hit':
      case 'hit-heavy':
      case 'hit-crit': {
        // Three tiers (ANIM-101): a light hit, a strong one (the element lands well), a critical one.
        const crit = r.kind === 'hit-crit';
        const heavy = r.kind !== 'hit';
        posture = 'hurt';
        dx += -dir * (crit ? 54 : heavy ? 42 : 24) * recoil;
        rot += -dir * (crit ? 22 : heavy ? 17 : 10) * recoil;
        air += heavy ? 10 * Math.max(0, recoil) * (1 - k) : 0;
        dy -= heavy ? 10 * Math.max(0, recoil) * (1 - k) : 0;
        sx *= 1 + 0.05 * u;
        sy *= 1 - (crit ? 0.12 : 0.07) * u;
        dx += Math.sin(k * 60) * (crit ? 5 : 3) * (1 - k);
        if (k < 0.16) bright = Math.max(bright, 2.4 - k * 8);
        break;
      }
      case 'miss':
        dx += -dir * 40 * u;
        rot += -dir * 9 * u;
        dy -= 6 * u;
        air += 6 * u;
        opacity = Math.min(opacity, 1 - 0.25 * u);
        break;
      case 'heal':
        dy -= 10 * u;
        air += 10 * u;
        bright = Math.max(bright, 1 + 0.3 * u);
        glow = 0x9ef0c8;
        break;
      case 'buff':
        dy -= 14 * Math.sin(Math.min(1, k * 2) * Math.PI);
        air += 14 * Math.sin(Math.min(1, k * 2) * Math.PI);
        bright = Math.max(bright, 1 + 0.25 * u);
        glow = 0xbfe8ff;
        break;
      case 'debuff':
        dx += Math.sin(k * 50) * 4 * (1 - k);
        glow = 0x9a6ad6;
        break;
    }
  }
  if (!busy && !a.frozen && !a.swaying) {
    const life = idleLife(id, now, a.low === true);
    dx += life.dx;
    rot += life.rot;
  }
  const acc: MoveAcc = { dx, dy, rot, sx, sy, bright, opacity, glow, tint, posture: null, air };
  addMoves(id, a, anchors, script.moves, t, acc);
  ({ dx, dy, rot, sx, sy, bright, opacity, glow, tint, air } = acc);
  if (acc.posture) posture = acc.posture;
  // Coming in at the start of a battle: the picture flickers in after its light (unless the entrance has a script of its own).
  if (p.enter && t < 0 && !script.moves.some((m) => m.unit === id && m.at < 0)) {
    const into = (t + ENTER_MS) / ENTER_MS - (a.side === 'ally' ? 0.1 : 0.32);
    if (into < 0) opacity = 0;
    else if (into < 0.45) opacity = Math.min(opacity, Math.sin(into * 70) > 0 ? 0.25 + into : 0.05);
    bright = Math.max(bright, into < 0.6 ? 1.8 - into : 1);
  }
  return { dx, dy, rot, sx, sy, bright, gray, opacity, glow, tint, posture, air: Math.max(0, air) };
}
```

**`src/areas/adventure/ui/poseKit.ts:10–33`**

```ts
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const clamp01 = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t);
export const easeOut = (t: number) => 1 - (1 - t) * (1 - t);
export const easeIn = (t: number) => t * t;
export const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
export const hash = (s: string) => [...s].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7);

/** How long each reaction plays (ms). */
export const REACT_MS: Readonly<Record<ReactionKind, number>> = { hit: 520, 'hit-heavy': 700, 'hit-crit': 780, heal: 620, buff: 560, debuff: 620, miss: 480, ko: 640 };

/** A bump that rises fast and settles (0 → 1 → 0 over t ∈ [0, 1]). */
export const bump = (t: number) => (t <= 0 || t >= 1 ? 0 : t < 0.18 ? easeOut(t / 0.18) : 1 - easeInOut((t - 0.18) / 0.82));

/**
 * The small life of a body that is just standing: its weight shifts side to side, now and then (every 4–7 s, its own rhythm) an ear or
 * a tail twitches for half a second, and one near death sways. Each unit has its own phase, so two neighbours are never in step.
 */
export function idleLife(id: string, now: number, low: boolean): { dx: number; rot: number } {
  const h = hash(id) >>> 0;
  const every = 4000 + (h % 3000);
  const into = (now + (h % every)) % every;
  const twitch = into < 500 ? Math.sin((into / 500) * Math.PI * 2) * 3 * (h % 2 === 0 ? 1 : -1) : 0;
  return { dx: Math.sin((now / 2600 + (h % 97) / 97) * Math.PI * 2) * 3, rot: twitch + (low ? Math.sin(now / 260) * 1.6 : 0) };
}
```

**`src/areas/adventure/ui/battleMoves.ts:10–256`**

```ts
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOut = (t: number) => 1 - (1 - t) * (1 - t);
const easeIn = (t: number) => t * t;
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
/** Runs past 1 a little and comes back (a coil that over-winds before it lets go). */
export const easeOutBack = (t: number) => 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2;
/** A damped spring: 0 → 1 with a small overshoot that rings out (a landing, a recoil coming home). */
export const settle = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - Math.exp(-5.5 * t) * Math.cos(t * Math.PI * 2.2));
const clamp01 = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t);
/** How long (ms) a landing squash rings out after a jump or a dash has ended. */
const LAND_MS = 170;

/** A bump that rises fast and settles (0 → 1 → 0 over t ∈ [0, 1]). */
const bump = (t: number) => (t <= 0 || t >= 1 ? 0 : t < 0.18 ? easeOut(t / 0.18) : 1 - easeInOut((t - 0.18) / 0.82));

/** Rises over the first 15 %, holds, falls over the last 15 % (0 → 1 → 0). */
const held = (k: number) => (k <= 0 || k >= 1 ? 0 : k < 0.15 ? k / 0.15 : k > 0.85 ? (1 - k) / 0.15 : 1);

/** What the moves of the scripts (decision 044) add to a body at `t`. */
export interface MoveAcc {
  dx: number;
  dy: number;
  rot: number;
  sx: number;
  sy: number;
  bright: number;
  opacity: number;
  glow: number | null;
  tint: number | null;
  posture: PoseArt | null;
  /** How high the body is off the ground (px): the scripts' lifts and arcs add to it, so the shadow can stay down. */
  air: number;
}

/** Adds the moves of the step's scripts that play on `id` at `t` to `acc` (actor_moves, decision 044). */
export function addMoves(id: string, a: PoseAnchor, anchors: ReadonlyMap<string, PoseAnchor>, moves: readonly BodyMove[], t: number, acc: MoveAcc) {
  const dir = a.side === 'ally' ? 1 : -1;
  let gone: number | null = null;
  let up: number | null = null;
  for (const m of moves) {
    if (m.unit !== id) continue;
    const k = (t - m.at) / Math.max(1, m.dur);
    const act = m.act;
    if (act.do === 'move' && (act.move === 'vanish' || act.move === 'exit_top') && k >= 1) {
      if (act.move === 'vanish') gone = Math.max(gone ?? -Infinity, m.at + m.dur);
      else up = Math.max(up ?? -Infinity, m.at + m.dur);
    }
    if (act.do === 'move' && act.move === 'appear' && k < 0 && (gone === null || t >= gone)) acc.opacity = 0;
    // A jump or a dash lands with a squash that rings out after the move itself has ended (follow-through).
    if (act.do === 'move' && (act.move === 'jump' || act.move === 'dash') && k > 1) {
      const ring = (t - m.at - m.dur) / LAND_MS;
      if (ring < 1) {
        const v = 1 - settle(ring);
        acc.sy *= 1 - 0.12 * v;
        acc.sx *= 1 + 0.1 * v;
      }
    }
    if (k < 0 || k > 1) continue;
    if (act.do === 'pose') {
      acc.posture = act.pose;
      continue;
    }
    // A puppet's body plays the skill's gesture clip itself (decision 050): the whole-body cast tracks would only push it around.
    if (a.rigged && (act.do === 'track' || (act.do === 'move' && act.move.startsWith('cast_')))) continue;
    if (act.do === 'track' || (act.do === 'move' && act.move.startsWith('cast_'))) {
      // Keyframes, written or named (ANIM-005); a track that ends in a full turn is back at rest, so the rest of its turns is dropped.
      const keys = act.do === 'track' ? act.keys : CAST_TRACKS[act.move as CastPreset];
      const p = trackFor(keys, k, a.width, dir);
      acc.dx += p.dx;
      acc.dy += p.dy;
      acc.rot += p.rot;
      acc.sx *= p.sx;
      acc.sy *= p.sy;
      acc.air += Math.max(0, -p.dy);
      continue;
    }
    if (act.do === 'glow') {
      const h = held(k);
      acc.glow = act.color as number;
      acc.bright = Math.max(acc.bright, 1 + ((act.bright ?? 1.35) - 1) * h);
      if (act.tint && h > 0.3) acc.tint = act.color as number;
      continue;
    }
    const to = m.toward ? anchors.get(m.toward) : undefined;
    const reach = to ? to.feet.x - a.feet.x - dir * (a.width * 0.32 + to.width * 0.32) : dir * 60;
    const lift = to ? to.feet.y - a.feet.y : 0;
    const u = bump(k);
    const n = act.n ?? 1;
    if (act.do !== 'move') continue;
    switch (act.move) {
      case 'dash':
      case 'spin_roll': {
        // Out (low, fast, stretched), a punch on arrival that squashes, home with a skid past rest in a low arc.
        const out = clamp01(k / 0.45);
        const back = clamp01((k - 0.55) / 0.45);
        const go = k < 0.45 ? out * out * (0.55 + 0.45 * out) : k < 0.55 ? 1 : 1 - settle(back);
        acc.dx += reach * go;
        const arc = k > 0.55 ? Math.sin(back * Math.PI) * 16 : Math.sin(go * Math.PI) * 8;
        acc.dy += lift * go - arc;
        acc.air += arc;
        if (act.move === 'spin_roll') acc.rot += dir * 720 * easeInOut(k);
        else if (k < 0.45) {
          acc.sx *= 1 + 0.14 * out;
          acc.sy *= 1 - 0.1 * out;
        } else if (k < 0.55) {
          const punch = 1 - (k - 0.45) / 0.1;
          acc.sx *= 1 + 0.18 * punch;
          acc.sy *= 1 - 0.16 * punch;
        }
        break;
      }
      case 'dash_through': {
        const beyond = to ? to.feet.x - a.feet.x + dir * to.width * 0.9 : dir * 200;
        if (k < 0.55) {
          acc.dx += beyond * easeIn(k / 0.55);
          acc.dy += lift * easeIn(k / 0.55);
        } else if (k < 0.7) {
          acc.dx += beyond;
          acc.dy += lift;
          acc.opacity *= 1 - (k - 0.55) / 0.15;
        } else {
          const e = (k - 0.7) / 0.3;
          acc.dx += -dir * 40 * (1 - e);
          acc.opacity *= e;
        }
        break;
      }
      case 'lunge':
        acc.dx += dir * (act.x ?? 30) * u;
        break;
      case 'recoil': {
        // Over-wound, then released towards whatever comes next (the dash that follows starts from home).
        const coil = k < 0.6 ? easeOutBack(k / 0.6) : 1 - easeIn((k - 0.6) / 0.4);
        acc.dx -= dir * (act.x ?? 12) * coil;
        break;
      }
      case 'hop':
        acc.dy -= (act.y ?? 20) * Math.abs(Math.sin(Math.PI * k * n));
        acc.air += (act.y ?? 20) * Math.abs(Math.sin(Math.PI * k * n));
        break;
      case 'jump': {
        // Crouches to push off, rises, falls, and the landing squash rings out after the move (above).
        const h = (act.y ?? 90) * (k < 0.6 ? easeOut(k / 0.6) : 1 - easeIn((k - 0.6) / 0.4));
        acc.dy -= h;
        acc.air += h;
        if (k < 0.12) {
          acc.sy *= 1 - 0.1 * easeOut(k / 0.12);
          acc.sx *= 1 + 0.08 * easeOut(k / 0.12);
        } else if (k < 0.5) {
          acc.sy *= 1.06;
          acc.sx *= 0.96;
        }
        break;
      }
      case 'lift':
        acc.dy -= (act.y ?? 30) * held(k);
        acc.air += (act.y ?? 30) * held(k);
        acc.rot += dir * (act.deg ?? 0) * held(k);
        break;
      case 'knock': {
        // Thrown back fast, then it springs home past rest and rings out.
        const recoil = k < 0.16 ? easeOut(k / 0.16) : 1 - settle((k - 0.16) / 0.84);
        acc.dx -= dir * (act.x ?? 30) * recoil;
        acc.rot -= dir * (act.deg ?? 12) * recoil;
        break;
      }
      case 'spin':
        acc.rot += dir * 360 * n * easeInOut(k);
        break;
      case 'vanish':
        acc.opacity *= 1 - k;
        acc.sx *= 1 - 0.3 * k;
        break;
      case 'appear':
        acc.opacity *= k;
        acc.dx += (act.x ?? 0) * dir * (1 - easeOut(k));
        acc.dy += (act.y ?? 0) * (1 - easeOut(k));
        acc.sx *= act.scale ? lerp(act.scale, 1, easeOut(k)) : 1;
        acc.sy *= act.scale ? lerp(act.scale, 1, easeOut(k)) : 1;
        break;
      case 'exit_top':
        acc.dy -= 760 * easeIn(k);
        acc.air += 760 * easeIn(k);
        break;
      case 'dive': {
        // From above the screen down on the target, then home.
        const down = k < 0.5 ? easeIn(k / 0.5) : 1;
        const home = k > 0.6 ? easeInOut((k - 0.6) / 0.4) : 0;
        acc.dx += reach * down * (1 - home);
        acc.dy += (-760 * (1 - down) + lift * down) * (1 - home);
        acc.air += 760 * (1 - down) * (1 - home);
        acc.rot += dir * 20 * (1 - down);
        break;
      }
      case 'wiggle':
        acc.rot += Math.sin(k * Math.PI * 2 * (act.n ?? 3)) * (act.deg ?? 8) * held(k);
        acc.dx += Math.sin(k * Math.PI * 2 * (act.n ?? 3)) * 4 * held(k);
        break;
      case 'puff_up': {
        const s2 = (act.scale ?? 1.25) - 1;
        acc.sx *= 1 + s2 * held(k);
        acc.sy *= 1 + s2 * held(k);
        break;
      }
      case 'squash': {
        const s2 = 1 - (act.scale ?? 0.85);
        acc.sy *= 1 - s2 * u;
        acc.sx *= 1 + s2 * 0.8 * u;
        break;
      }
      case 'shake':
        acc.dx += Math.sin(k * (act.n ?? 8) * Math.PI * 2) * (act.x ?? 4) * (1 - k);
        break;
      case 'walk_sideways':
        acc.dx += dir * (act.x ?? 40) * Math.sin(Math.PI * k);
        acc.dy -= Math.abs(Math.sin(k * Math.PI * 6)) * 4;
        break;
      case 'rear':
        acc.rot -= dir * (act.deg ?? 12) * held(k);
        acc.dy -= (act.y ?? 10) * held(k);
        acc.air += (act.y ?? 10) * held(k);
        break;
      case 'sink':
        acc.dy += (act.y ?? 12) * held(k);
        break;
      case 'float':
        acc.dy -= (act.y ?? 14) * held(k);
        acc.air += (act.y ?? 14) * held(k);
        break;
      case 'tilt':
        acc.rot += dir * (act.deg ?? 8) * held(k);
        break;
      case 'look': {
        const toward = to ? Math.sign(to.feet.x - a.feet.x) || dir : dir;
        acc.rot += toward * (act.deg ?? 5) * held(k);
        break;
      }
      case 'bounce':
        acc.dy -= (act.y ?? 14) * Math.abs(Math.sin(k * Math.PI * n)) * (1 - k * 0.5);
        acc.air += (act.y ?? 14) * Math.abs(Math.sin(k * Math.PI * n)) * (1 - k * 0.5);
        break;
    }
  }
  // Gone (vanished, or flown off the top) until a later move brings it back.
  if (gone !== null && !moves.some((m) => m.unit === id && m.act.do === 'move' && m.act.move === 'appear' && m.at >= gone! && t >= m.at)) acc.opacity = 0;
  if (up !== null && !moves.some((m) => m.unit === id && m.act.do === 'move' && (m.act.move === 'dive' || m.act.move === 'appear') && m.at >= up! && t >= m.at)) acc.dy -= 760;
}
```

**`src/areas/adventure/scene/battle/battlePuppets.ts:57–69`**

```ts
  draw(u: StageUnit, pose: BodyPose | null, want: Want, look: { bright: number; gray: number; tint: number | null; glow: number | null; glowAlpha: number; opacity: number }, depth: number): boolean {
    const p = this.of(u);
    if (!p || !p.loaded()) return false;
    const fit = Math.min(u.width, u.height) / CANVAS;
    const root = p.rig.feel.root;
    const rot = pose ? pose.rot * root.rot : 0;
    const sx = pose ? 1 + (pose.sx - 1) * root.squash : 1;
    const sy = pose ? 1 + (pose.sy - 1) * root.squash : 1;
    const clock = pose ? this.clock : 0;
    p.update(clock, pose ? want : { action: u.down ? 'ko' : 'idle', key: 'still', timing: { t: u.down ? 10_000 : 0 } }, { x: u.feet.x + (pose?.dx ?? 0), y: u.feet.y + (pose?.dy ?? 0), scale: fit, mirrored: u.mirrored, rot, sx, sy, depth, alpha: look.opacity }, look);
    return true;
  }

```


#### Input, đi bộ, lang thang, bơi và rig rùa


**`src/systems/character/move.ts:12–18`**

```ts
export function inputVector(pressed: ReadonlySet<Control>): Vec {
  return {
    x: (pressed.has('moveRight') ? 1 : 0) - (pressed.has('moveLeft') ? 1 : 0),
    y: (pressed.has('moveDown') ? 1 : 0) - (pressed.has('moveUp') ? 1 : 0),
  };
}

```

**`src/systems/character/move.ts:88–111`**

```ts
export function stepCharacter(
  state: CharacterState,
  dir: Vec,
  dtMs: number,
  speed: number,
  walk: Walkable,
): CharacterState {
  const len = Math.hypot(dir.x, dir.y);
  if (len === 0 || dtMs <= 0) return state.moving ? { ...state, moving: false } : state;
  const dist = (speed * Math.min(dtMs, MAX_DT_MS)) / 1000;
  const steps = Math.max(1, Math.ceil(dist / MAX_STEP_PX));
  const dx = ((dir.x / len) * dist) / steps;
  const dy = ((dir.y / len) * dist) / steps;
  let p: Vec = { x: state.x, y: state.y };
  for (let i = 0; i < steps; i++) {
    const tryX = { x: p.x + dx, y: p.y };
    if (dx !== 0 && canStand(tryX, walk)) p = tryX;
    const tryY = { x: p.x, y: p.y + dy };
    if (dy !== 0 && canStand(tryY, walk)) p = tryY;
  }
  const moved = Math.hypot(p.x - state.x, p.y - state.y) > 1e-6;
  return { x: p.x, y: p.y, facing: facingFor(dir, state.facing), moving: moved };
}

```

**`src/areas/adventure/logic/walkMotion.ts:1–115`**

```ts
// The feel of walking on the map (ANIM-090..093): the party speeds up and slows down instead of jumping between standing and full
// speed, the legs keep up with the ground, the body bobs with each step, the face does not flicker on a diagonal, and the followers
// bob in step with the leader. Pure maths; walker.ts (Phaser) draws it. Presentation only: collisions stay in systems/character.

/** Time constants (ms) of the speed easing: speeding up takes ~120ms to get most of the way, stopping ~90ms. */
export const ACCEL_TAU_MS = 70;
export const DECEL_TAU_MS = 55;
/** Below this share of full speed the party counts as standing. */
export const STILL_BELOW = 0.04;
/** Walking pixels covered by one frame of the 4-frame cycle (one step = two frames): with 260 px/s ≈ 8.7 fps. */
export const FRAME_STRIDE_PX = 30;
export const FPS_MIN = 5;
export const FPS_MAX = 14;
/** The body rises by this many px at the top of a step, squashes by this share when a foot lands. */
export const BOB_PX = 5;
export const SQUASH_SHARE = 0.04;
/** A diagonal must keep pointing at another face for this long before the face turns (ms). */
export const FACING_HOLD_MS = 120;
/** After stopping, the body settles for this long (ms). */
export const SETTLE_MS = 90;
/** Followers fade their bob in and out over this tau (ms) and breathe while standing. */
export const FOLLOWER_EASE_MS = 120;
export const BREATH_PERIOD_MS = 2200;
export const BREATH_SHARE = 0.02;
/** Each follower is this far behind the one before in the step phase (steps). */
export const FOLLOWER_PHASE_LAG = 0.3;

export interface Vec2 {
  x: number;
  y: number;
}

/** Eases `v` (a velocity as a share of full speed, any direction) towards `target`: faster to start than to stop. */
export function approachVelocity(v: Vec2, target: Vec2, dtMs: number): Vec2 {
  if (dtMs <= 0) return v;
  const stopping = target.x === 0 && target.y === 0;
  const k = 1 - Math.exp(-dtMs / (stopping ? DECEL_TAU_MS : ACCEL_TAU_MS));
  const out = { x: v.x + (target.x - v.x) * k, y: v.y + (target.y - v.y) * k };
  return Math.hypot(out.x, out.y) < STILL_BELOW && stopping ? { x: 0, y: 0 } : out;
}

/** The asked direction as a vector of at most unit length (a diagonal is not faster). */
export function unitOf(dir: Vec2): Vec2 {
  const len = Math.hypot(dir.x, dir.y);
  return len === 0 ? { x: 0, y: 0 } : { x: dir.x / len, y: dir.y / len };
}

/** Frames of the walking cycle per second for a speed in px/s: slower walking steps slower, so the feet match the ground. */
export function frameRate(speedPx: number): number {
  return Math.min(FPS_MAX, Math.max(FPS_MIN, speedPx / FRAME_STRIDE_PX));
}

/** 0 when a foot is down, 1 at the top of the step; `steps` counts steps (two frames each). */
export function stepLift(steps: number): number {
  return Math.abs(Math.sin(steps * Math.PI));
}

export interface BodyBob {
  /** Raise the body by this many px. */
  lift: number;
  /** Vertical scale (squash when a foot lands). */
  sy: number;
  /** Rotation in degrees (sway), alternating with each step. */
  rot: number;
}

/** The leader's body for the step phase; walking up or down sways more (it has no side view of the legs). */
export function leaderBob(steps: number, vertical: boolean): BodyBob {
  const lift = stepLift(steps);
  return { lift: lift * BOB_PX, sy: 1 - SQUASH_SHARE * (1 - lift), rot: Math.sin(steps * Math.PI) * (vertical ? 3 : 1.5) };
}

export type Face = 'up' | 'down' | 'left' | 'right';

export interface FaceState {
  shown: Face;
  pending: Face | null;
  pendingMs: number;
}

/**
 * The face to show for the asked direction. A straight move turns the face at once; on a diagonal the axis with the larger part wins,
 * but only after it has held for FACING_HOLD_MS, so the face does not flicker when the two parts are close.
 */
export function pickFace(dir: Vec2, st: FaceState, dtMs: number): FaceState {
  if (dir.x === 0 && dir.y === 0) return st;
  const ax = Math.abs(dir.x);
  const ay = Math.abs(dir.y);
  const horizontal: Face = dir.x > 0 ? 'right' : 'left';
  const vertical: Face = dir.y > 0 ? 'down' : 'up';
  const want: Face = ay === 0 ? horizontal : ax === 0 ? vertical : ax > ay * 1.15 ? horizontal : ay > ax * 1.15 ? vertical : st.shown === horizontal || st.shown === vertical ? st.shown : horizontal;
  if (want === st.shown) return { shown: st.shown, pending: null, pendingMs: 0 };
  if (ax === 0 || ay === 0) return { shown: want, pending: null, pendingMs: 0 };
  const held = st.pending === want ? st.pendingMs + dtMs : dtMs;
  return held >= FACING_HOLD_MS ? { shown: want, pending: null, pendingMs: 0 } : { shown: st.shown, pending: want, pendingMs: held };
}

/** A follower's body: the bob follows the leader's step (a little behind each one before it), fades with `moveK` (0..1) and breathes when standing. */
export function followerBob(steps: number, index: number, moveK: number, clockMs: number): BodyBob {
  const lift = stepLift(steps - index * FOLLOWER_PHASE_LAG);
  const breath = Math.sin((clockMs / BREATH_PERIOD_MS) * Math.PI * 2 + index) * BREATH_SHARE * (1 - moveK);
  return { lift: lift * 6 * moveK, sy: 1 - SQUASH_SHARE * (1 - lift) * moveK + breath, rot: 0 };
}

/** Whether a follower faces left: by where it is heading (`ahead` is the trail point in front of it), keeping `prev` when it hardly moves. */
export function followerFlip(at: Vec2, ahead: Vec2, prev: boolean): boolean {
  const dx = ahead.x - at.x;
  return Math.abs(dx) < 0.5 ? prev : dx < 0;
}

/** A coordinate rounded to a whole screen pixel at this zoom (stops the sprite shimmering against the ground while the camera eases). */
export function snapToPixel(v: number, zoom: number): number {
  const z = zoom > 0 ? zoom : 1;
  return Math.round(v * z) / z;
}
```

**`src/areas/adventure/scene/walker.ts:98–180`**

```ts
  update(dir: Vec, dtMs: number, walk: Walkable, leaderArt: string, bob: boolean) {
    this.clockMs += dtMs;
    // The asked direction becomes a velocity that eases in and out; the collision step gets that direction and a share of the speed.
    this.vel = approachVelocity(this.vel, unitOf(dir), dtMs);
    const share = Math.min(1, Math.hypot(this.vel.x, this.vel.y));
    const was = this.moving;
    const next =
      share > 0
        ? stepCharacter({ x: this.pos.x, y: this.pos.y, facing: this.pos.facing, moving: this.moving }, this.vel, dtMs, AB.explore.speed * share, walk)
        : { ...this.pos, moving: false };
    const covered = Math.hypot(next.x - this.pos.x, next.y - this.pos.y);
    this.moving = next.moving;
    // Against a wall the speed is lost, so the party does not keep pushing.
    if (!this.moving && share > 0) this.vel = { x: 0, y: 0 };
    if (this.moving) this.frames += (frameRate(AB.explore.speed * share) * dtMs) / 1000;
    else if (was) {
      this.frames = 0;
      this.settleMs = 0;
    } else this.settleMs = Math.min(SETTLE_MS, this.settleMs + dtMs);
    this.pos = { x: next.x, y: next.y, facing: next.facing as Facing };
    this.face = pickFace(dir, this.face, dtMs);
    const head = this.trail[0];
    if (covered > 0 && (!head || Math.hypot(this.pos.x - head.x, this.pos.y - head.y) >= 4)) {
      this.trail.unshift({ x: this.pos.x, y: this.pos.y });
      if (this.trail.length > 200) this.trail.length = 200;
    }
    const frame = this.moving ? CYCLE[Math.floor(this.frames) % CYCLE.length]! : 'idle';
    const k = textureKey(leaderArt, `${this.face.shown}_${frame}`);
    this.leader.setTexture(this.scene.textures.exists(k) ? k : FALLBACK_PROP_KEY);
    const ratio = this.leader.height > 0 ? this.leader.width / this.leader.height : 0.66;
    // Two frames make a step (a foot lands on each walk frame); standing, the body settles for a moment.
    const steps = this.frames / 2;
    const vertical = this.face.shown === 'up' || this.face.shown === 'down';
    const body: BodyBob = bob
      ? this.moving
        ? leaderBob(steps, vertical)
        : { lift: 0, sy: 1 - SQUASH_SHARE * 0.5 * (1 - this.settleMs / SETTLE_MS), rot: 0 }
      : { lift: 0, sy: 1, rot: 0 };
    const zoom = this.scene.cameras.main.zoom;
    const px = snapToPixel(this.pos.x, zoom);
    const py = snapToPixel(this.pos.y + 6, zoom);
    this.leader.setDisplaySize(LEADER_HEIGHT * ratio, LEADER_HEIGHT);
    this.leader.setScale(this.leader.scaleX, this.leader.scaleY * body.sy).setAngle(body.rot).setPosition(px, py - body.lift).setDepth(this.pos.y);
    this.drawShadow(0, px, py, LEADER_HEIGHT * ratio * 0.7, body.lift, this.pos.y);
    this.followers.forEach((img, i) => {
      const at = this.pointBehind((i + 1) * GAP);
      const ahead = this.pointBehind(i * GAP + 14);
      this.flips[i] = followerFlip(at, ahead, this.flips[i] ?? false);
      const target = this.moving ? 1 : 0;
      const prev = this.moveK[i] ?? 0;
      const mk = prev + (target - prev) * (1 - Math.exp(-dtMs / FOLLOWER_EASE_MS));
      this.moveK[i] = mk;
      const fb = bob ? followerBob(steps, i, mk, this.clockMs) : { lift: 0, sy: 1, rot: 0 };
      const fx = snapToPixel(at.x, zoom);
      const fy = snapToPixel(at.y + 4, zoom);
      img.setDisplaySize(img.displayWidth, FOLLOWER_HEIGHT);
      img.setScale(img.scaleX, img.scaleY * fb.sy).setPosition(fx, fy - fb.lift).setDepth(at.y - 0.001 * (i + 1));
      img.setFlipX(this.flips[i]!);
      this.drawShadow(i + 1, fx, fy, img.displayWidth * 0.8, fb.lift * 1.5, at.y - 0.001 * (i + 1));
    });
    for (let i = this.followers.length + 1; i < this.shadows.length; i += 1) this.shadows[i]!.setVisible(false);
  }

  /** The shadow stays on the ground; the higher the body, the smaller and fainter it is. */
  private drawShadow(i: number, x: number, y: number, width: number, lift: number, depth: number) {
    const sh = this.shadow(i);
    const k = Math.max(0.6, 1 - lift / 24);
    sh.setVisible(this.shown).setPosition(x, y - 2).setDisplaySize(width * k, width * k * 0.28).setAlpha(k).setDepth(depth - 0.5);
  }

  /** The point `dist` px back along the trail. */
  private pointBehind(dist: number): Vec {
    let left = dist;
    for (let i = 1; i < this.trail.length; i += 1) {
      const a = this.trail[i - 1]!;
      const b = this.trail[i]!;
      const d = Math.hypot(b.x - a.x, b.y - a.y);
      if (d >= left) return { x: a.x + ((b.x - a.x) * left) / Math.max(d, 1e-6), y: a.y + ((b.y - a.y) * left) / Math.max(d, 1e-6) };
      left -= d;
    }
    return this.trail.at(-1) ?? this.pos;
  }

```

**`src/areas/adventure/scene/diorama/party.ts:100–140`**

```ts
  update(pose: PartyPose, dtMs: number, t: number, ground: (x: number, z: number) => number, free: (x: number, z: number) => boolean = () => true) {
    const { leader, share } = pose;
    if (leader.moving) this.frames += (dtMs / 1000) * 8 * Math.max(0.25, share);
    if (!this.leader) return;
    const frame = leader.moving ? CYCLE[Math.floor(this.frames) % 4]! : 'idle';
    const card = this.leaderCards.get(`${leader.face}_${frame}`);
    if (card) setSprite(this.leader, card, LEADER_H);
    const lift = leader.moving ? Math.abs(Math.sin(this.frames * Math.PI * 0.5)) * 0.08 : 0;
    this.stand(this.leader, this.shadows[0]!, leader.x / this.tile, leader.y / this.tile, ground, lift, leader.moving ? 1 : 1 + Math.sin(t * 2.4) * 0.012);
    this.followers.forEach((m, i) => {
      const at = pose.followers[i];
      if (!at) return;
      setSprite(m, this.followerCards[i]!, FOLLOWER_H, leader.moving && leader.x < at.x);
      const hop = leader.moving ? Math.abs(Math.sin(this.frames * Math.PI * 0.5 + i * 0.9)) * 0.1 : 0;
      const [x, z] = [at.x / this.tile, at.y / this.tile];
      const side = this.sideOf(i, x, z, pose, free);
      this.spread[i] = (this.spread[i] ?? 0) + (side - (this.spread[i] ?? 0)) * (1 - Math.exp(-dtMs / 260));
      const sx = x + this.spread[i]!;
      this.stand(m, this.shadows[i + 1]!, free(sx, z) ? sx : x, z, ground, hop, 1 + Math.sin(t * 2.2 + i) * 0.015);
    });
  }

  /**
   * The sideways offset (tiles, at most 0.5) of companion `i`: when the trail runs straight up or down they would stack behind the
   * leader, so they stand to alternate sides. Only drawn: the walker's trail is untouched, and the offset never enters a blocked tile.
   */
  private sideOf(i: number, x: number, z: number, pose: PartyPose, free: (x: number, z: number) => boolean): number {
    const ahead = i === 0 ? { x: pose.leader.x / this.tile, y: pose.leader.y / this.tile } : { x: pose.followers[i - 1]!.x / this.tile, y: pose.followers[i - 1]!.y / this.tile };
    const dx = Math.abs(ahead.x - x);
    const dz = Math.abs(ahead.y - z);
    // 1 when the line to the one ahead is vertical (within about 30 degrees), 0 when it is sideways.
    const vertical = Math.min(1, Math.max(0, (dz / (dx + dz + 1e-3) - 0.6) / 0.25));
    // 1 when the companion stands within about a tile of the leader (it would cover the leader's head or body): it steps aside, away
    // from the leader.
    const lx = pose.leader.x / this.tile;
    const close = Math.min(1, Math.max(0, (1.35 - Math.hypot(lx - x, pose.leader.y / this.tile - z)) / 0.5));
    const side = close > vertical && Math.abs(x - lx) > 0.05 ? Math.sign(x - lx) : i % 2 === 0 ? 1 : -1;
    const want = side * 0.5 * Math.max(vertical, close);
    return [want, -want, 0].find((o) => free(x + o, z)) ?? 0;
  }

```

**`src/areas/adventure/scene/diorama/dioramaRenderer.ts:176–292`**

```ts
    const p = walker.position;
    view.frame({
      dt: delta / 1000,
      snap: this.snap,
      pose: { leader: { x: p.x, y: p.y, face: p.facing, moving: walker.isMoving }, share: walker.isMoving ? 1 : 0, followers: walker.followerSpots() },
    });
    this.snap = false;
    this.copy();
    this.overlay?.update(s, map, p, (px, lift) => this.screenAt(px, lift), fitZoom(this.scene.scale), time, this.deps.reduceMotion());
  }

  private syncState(s: AdventureSceneState, map: AreaMap, view: DioramaView) {
    const foes = view.foes;
    if (!foes) return;
    for (const g of s.groups) foes.setFoe(g.id, { asleep: g.asleep, defeated: g.defeated, golden: !!g.affix?.golden, disguised: g.disguised });
    for (const c of map.chests) foes.setChest(c.id, s.openedChests.includes(c.id));
    view.setDown(s.followers.map((f) => f.down));
  }

  /** Sizes the drawn picture to the screen (at most `SIDE` px on its long side) and the Phaser texture with it. */
  private fit() {
    const W = this.scene.scale.width;
    const H = this.scene.scale.height;
    const k = Math.min(1, SIDE[this.level === 'light' ? 'light' : 'full'] / Math.max(W, H));
    const w = Math.max(2, Math.round(W * k));
    const h = Math.max(2, Math.round(H * k));
    this.stretch = W / w;
    this.img?.setDisplaySize(W, H);
    if (w === this.size.w && h === this.size.h && this.tex) return;
    this.size = { w, h };
    this.view!.setSize(w, h);
    if (this.tex) this.scene.textures.remove(TEXTURE_KEY);
    this.tex = this.scene.textures.createCanvas(TEXTURE_KEY, w, h);
    if (this.img) this.img.setTexture(TEXTURE_KEY).setDisplaySize(W, H);
    else this.img = this.scene.add.image(0, 0, TEXTURE_KEY).setOrigin(0).setScrollFactor(0).setDepth(-1000).setVisible(false);
  }

  /** Copies the finished picture into the Phaser texture (in the same task as the draw: the canvas does not keep its picture). */
  private copy() {
    const ctx = this.tex?.getContext();
    if (!ctx || !this.view || !this.img) return;
    ctx.drawImage(this.view.canvas, 0, 0, this.size.w, this.size.h);
    this.tex!.refresh();
    this.img.setVisible(true);
  }

  private screenAt(px: { x: number; y: number }, lift = 0) {
    const p = this.view?.screenOf(px, lift) ?? { x: 0, y: 0 };
    return { x: p.x * this.stretch, y: p.y * this.stretch };
  }

  screenOf = (px: { x: number; y: number }) => this.screenAt(px);

  overlayScale = (): number | null => fitZoom(this.scene.scale);

  chestHint = (id: string, k: number) => this.view?.hintChest(id, k);

  warp() {
    // Nothing: the screen flash of the teleport covers the party, so the 3D party is not dissolved.
  }

  snapCamera = () => void (this.snap = true);

  /** The camera shows the screen as it is (no zoom, no scroll): what the overlays and the picture stand on. */
  private screenCamera() {
    const cam = this.scene.cameras.main;
    cam.removeBounds();
    cam.setZoom(1).setScroll(0, 0).setBackgroundColor('#000000');
  }

  /** Back from a battle or the camp: the picture shows again; the party is posed from the walker on the next frame. */
  private show() {
    this.hidden = false;
    this.walker.setSpritesVisible(false);
    this.view?.show();
    this.screenCamera();
  }

  hide() {
    this.hidden = true;
    this.view?.hide();
    this.img?.setVisible(false);
    this.overlay?.setVisible(false);
    this.walker.setSpritesVisible(false);
  }

  private clearMap() {
    this.gen += 1;
    this.view?.leave();
    this.overlay?.destroy();
    this.overlay = null;
    this.img?.setVisible(false);
    this.stage = 'idle';
    this.map = null;
    this.key = '';
  }

  leave = () => this.clearMap();

  /** The scene sleeps: all of the GPU's share goes (the view, its canvas and the kit's pictures); waking builds the map again. */
  suspend(): boolean {
    const had = this.stage !== 'idle';
    this.clearMap();
    this.view?.dispose();
    this.view = null;
    this.gate = null;
    disposeKit();
    if (this.tex) this.scene.textures.remove(TEXTURE_KEY);
    this.tex = null;
    this.size = { w: 0, h: 0 };
    this.img?.destroy();
    this.img = null;
    return had;
  }

  dispose = () => void this.suspend();
}
```

**`src/areas/farm/scene/prefabs/PigMover.ts:69–99`**

```ts
  walkTo(to: { x: number; y: number }, speed: number) {
    const pos = this.pos;
    if (!pos || this.reduceMotion()) return;
    this.walk?.stop();
    this.anchored = false;
    this.dest = { ...to };
    this.face(facesLeft(pos.x, to.x, this.facingLeft));
    this.walk = this.scene.tweens.add({
      targets: pos,
      x: to.x,
      y: to.y,
      duration: walkMs(walkDistance(to.x - pos.x, to.y - pos.y)) / Math.max(0.1, speed),
      ease: 'Sine.easeInOut',
      onUpdate: this.onChange,
      onComplete: () => {
        this.walk = null;
        this.anchored = !insideEllipse(this.layout, pos) || this.restState !== 'IDLE';
        this.refresh();
      },
    });
    this.refresh();
  }

  /** Stop where it is (or stay at the walk target it reached). */
  stop() {
    this.walk?.stop();
    this.walk = null;
    if (this.pos) this.dest = { ...this.pos };
    this.refresh();
  }

```

**`src/areas/farm/scene/prefabs/PigMover.ts:161–245`**

```ts
  refresh() {
    const blocked = this.paused() || this.reduceMotion();
    if (this.walk) {
      if (blocked && !this.walk.isPaused()) this.walk.pause();
      else if (!blocked && this.walk.isPaused()) this.walk.resume();
    }
    if (!isAwake(this.restState)) {
      this.onChange(); // the rest pose keeps playing
      return;
    }
    const walking = this.walk !== null && !blocked;
    const still = this.interacting() || this.reduceMotion();
    this.setPose(still ? 'still' : walking ? 'walk' : 'idle');
    this.onChange();
  }

  /** Turn to face left / right: scaleX 1 → 0, flip, 0 → 1 in POSE.turnMs (art standard §2.4). */
  face(left: boolean) {
    if (left === this.facingLeft) return;
    this.turnTween?.stop();
    if (this.reduceMotion()) {
      this.facingLeft = left;
      this.pose.turn = 1;
      this.onChange();
      return;
    }
    const half = FEEDBACK.POSE.turnMs / 2;
    this.turnTween = this.scene.tweens.chain({
      targets: this.pose,
      tweens: [
        {
          turn: 0,
          duration: half,
          onComplete: () => {
            this.facingLeft = left;
          },
        },
        { turn: 1, duration: half },
      ],
      onUpdate: this.onChange,
      onComplete: () => {
        this.pose.turn = 1;
        this.facingLeft = left;
        this.turnTween = null;
        this.onChange();
      },
    });
  }

  /** idle: slow breathing; walk: squash / stretch; still: neutral (an interaction plays). */
  private setPose(kind: PoseKind) {
    if (kind === this.poseKind) return;
    this.poseKind = kind;
    this.poseTween?.stop();
    this.poseTween = null;
    this.pose.bx = 1;
    this.pose.by = 1;
    const P = FEEDBACK.POSE;
    if (kind === 'idle') {
      this.poseTween = this.scene.tweens.add({
        targets: this.pose,
        by: 1 + P.breathe.amount,
        bx: 1 - P.breathe.amount / 2,
        duration: P.breathe.ms,
        delay: hashId(this.pigId) % P.breathe.ms, // pigs do not breathe in unison
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
        onUpdate: this.onChange,
      });
    } else if (kind === 'walk') {
      this.poseTween = this.scene.tweens.add({
        targets: this.pose,
        bx: P.squash.x,
        by: P.squash.y,
        duration: P.squash.ms,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
        onUpdate: this.onChange,
      });
    }
    this.onChange();
  }

```

**`src/areas/farm/scene/state/wander.ts:26–54`**

```ts
export function wanderTarget(
  pigId: string,
  step: number,
  layout: FarmLayout,
  others: readonly { x: number; y: number }[] = [],
): { x: number; y: number } {
  const w = FARM_VIEW.WANDER;
  let best = { x: 0, y: 0 };
  let bestGap = -1;
  for (let i = 0; i < w.tries; i++) {
    const p = ellipsePoint(layout, unit(pigId, step, 10 + i * 2), unit(pigId, step, 11 + i * 2));
    const gap = Math.min(Infinity, ...others.map((o) => Math.hypot(o.x - p.x, o.y - p.y)));
    if (gap >= w.minGapPx) return p;
    if (gap > bestGap) {
      best = p;
      bestGap = gap;
    }
  }
  return best;
}

/** Time to walk `distancePx` at WANDER.speedPx, never shorter than one squash cycle. */
export const walkMs = (distancePx: number): number =>
  Math.max(FARM_VIEW.WANDER.minWalkMs, (distancePx / FARM_VIEW.WANDER.speedPx) * 1000);

/** Walk distance for a move: vertical moves count longer (slower, WANDER.ySpeed). */
export const walkDistance = (dx: number, dy: number): number =>
  Math.hypot(dx, dy / FARM_VIEW.WANDER.ySpeed);

```

**`src/areas/farm/scene/state/pigBrain.ts:246–298`**

```ts
  private free(w: BrainWorld): BrainCommand[] {
    this.step += 1;
    const p = this.personality;
    const moping = mopes(w.care);
    const cooled = w.now - this.lastSocialAt >= PIG_LIFE.social.cooldownMs;
    const socialRoll = lifeRoll(this.pigId, this.step, 2);
    const friend =
      !w.still && cooled && socialRoll < PIG_LIFE.social.chance * p.social ? w.friend() : null;
    const roll = lifeRoll(this.pigId, this.step, 1);
    const choice = freeChoice(p, roll, socialRoll, {
      night: w.night,
      moping,
      friendReady: !!friend,
    });
    if (choice === 'social' && friend) return this.visit(w, friend);
    if (choice === 'wander' && !w.still) return this.wander(w);
    if (choice === 'lookAround') {
      this.set('LOOK_AROUND', PIG_LIFE.idle.lookAroundMs, w.now, null);
      return [{ kind: 'lookAround' }];
    }
    return this.idle(w);
  }

  private visit(w: BrainWorld, friend: { id: string; at: Point }): BrainCommand[] {
    const side = w.pos.x < friend.at.x ? -1 : 1;
    const to = { x: friend.at.x + side * PIG_LIFE.social.sideGapPx, y: friend.at.y };
    this.friendAt = friend.at;
    this.lastSocialAt = w.now;
    this.set('SOCIAL_APPROACH', PIG_LIFE.feed.maxSeekMs, w.now, to);
    return [
      { kind: 'callFriend', id: friend.id },
      { kind: 'walk', to, speed: 1 },
    ];
  }

  private wander(w: BrainWorld): BrainCommand[] {
    this.step += 1;
    const to = w.wanderTo(this.step);
    const speed = traitScale(this.personality.energy) * (mopes(w.care) ? 0.8 : 1);
    this.set('WANDER', PIG_LIFE.feed.maxSeekMs, w.now, to);
    return [{ kind: 'walk', to, speed }];
  }

  private idle(w: BrainWorld): BrainCommand[] {
    const ms = restMs(this.personality, lifeRoll(this.pigId, this.step, 3), mopes(w.care));
    this.set('IDLE', ms, w.now, null);
    return [];
  }

  private roll(salt: number, min: number, max: number): number {
    return min + lifeRoll(this.pigId, this.step, salt) * (max - min);
  }
}
```

**`src/areas/garden/scene/gardenLife.ts:20–93`**

```ts
function along(path: readonly Point[], t: number): Point {
  const legs = path.map((p, i) => [p, path[(i + 1) % path.length]!] as const);
  const lengths = legs.map(([a, b]) => Phaser.Math.Distance.Between(a.x, a.y, b.x, b.y));
  let d = (((t % 1) + 1) % 1) * lengths.reduce((s, n) => s + n, 0);
  for (let i = 0; i < legs.length; i += 1) {
    if (d <= lengths[i]!) {
      const [a, b] = legs[i]!;
      const k = lengths[i]! === 0 ? 0 : d / lengths[i]!;
      return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
    }
    d -= lengths[i]!;
  }
  return path[0]!;
}

export class GardenLife {
  private readonly critters: Critter[] = [];

  constructor(
    private readonly scene: Phaser.Scene,
    private readonly reduceMotion: () => boolean,
  ) {
    const v = GARDEN_VIEW.life;
    v.critters.forEach((c, k) => {
      const at = c.start;
      const p = along(v.path, at);
      const key = scene.textures.exists(textureKey(c.art)) ? textureKey(c.art) : FALLBACK_PROP_KEY;
      const img = scene.add.image(p.x, p.y, key).setOrigin(0.5, 1);
      img.setScale(c.height / (img.height || c.height));
      const groundShadow = scene.add.ellipse(p.x, p.y, c.height * 0.35, c.height * 0.1, 0x655023, 0.22);
      this.critters.push({ img, groundShadow, faceRight: c.faceRight, speed: c.speed, at });
      this.place(this.critters[k]!);
      scene.time.delayedCall(Phaser.Math.Between(400, 2400), () => this.next(this.critters[k]!));
    });
  }

  /** Behind the field on the top path, in front of it elsewhere. */
  private place(c: Critter, groundY = c.img.y) {
    const v = GARDEN_VIEW;
    const depth = groundY < v.life.behindBelowY ? v.depth.plot - 1 : v.depth.building + groundY * 0.01;
    c.img.setDepth(depth);
    c.groundShadow.setPosition(c.img.x, groundY).setDepth(depth - 0.001);
  }

  /** Walk a stretch of the path (either way), then peck or rest, then go on. */
  private next(c: Critter) {
    const v = GARDEN_VIEW.life;
    if (this.reduceMotion() || !this.scene.sys.isActive()) return void this.scene.time.delayedCall(2000, () => this.next(c));
    const step = Phaser.Math.FloatBetween(v.stretch[0], v.stretch[1]) * (Math.random() < 0.7 ? 1 : -1);
    const target = c.at + step;
    const from = along(v.path, c.at);
    const to = along(v.path, target);
    const ms = (Phaser.Math.Distance.Between(from.x, from.y, to.x, to.y) / c.speed) * 1000 + 400;
    const state = { t: c.at };
    this.scene.tweens.add({
      targets: state,
      t: target,
      duration: ms,
      ease: 'Linear',
      onUpdate: () => {
        const prev = { x: c.img.x, y: c.img.y };
        const p = along(v.path, state.t);
        c.img.setPosition(p.x, p.y + Math.abs(Math.sin(state.t * 400)) * -2);
        if (Math.abs(p.x - prev.x) > 0.2) c.img.setFlipX(p.x > prev.x !== c.faceRight);
        this.place(c, p.y);
      },
      onComplete: () => {
        c.at = ((target % 1) + 1) % 1;
        if (Math.random() < v.peckChance) this.scene.tweens.add({ targets: c.img, angle: c.img.flipX === c.faceRight ? -14 : 14, duration: 160, yoyo: true, repeat: 2 });
        this.scene.time.delayedCall(Phaser.Math.Between(v.restMs[0], v.restMs[1]), () => this.next(c));
      },
    });
  }
}
```

**`src/areas/aquarium/scene/fishSwim.ts:22–56`**

```ts
export function steer(m: Motion, tx: number, ty: number, max: number, dtSec: number): Motion {
  const { steer: rate, arrive } = AQUARIUM_VIEW.swim;
  const dx = tx - m.x;
  const dy = ty - m.y;
  const dist = Math.hypot(dx, dy);
  const want = dist < 0.5 ? 0 : dist < arrive ? (max * dist) / arrive : max;
  const wx = dist < 0.5 ? 0 : (dx / dist) * want;
  const wy = dist < 0.5 ? 0 : (dy / dist) * want;
  const k = Math.min(1, rate * dtSec);
  const vx = m.vx + (wx - m.vx) * k;
  const vy = m.vy + (wy - m.vy) * k;
  return { x: m.x + vx * dtSec, y: m.y + vy * dtSec, vx, vy };
}

/** Bend of the body at `u` (0 = tail end, 1 = nose), as a share of the sprite's height. Pure, for the test. */
export const bodyWave = (u: number, phase: number, amount: number): number => bendAt('tail', u, phase, amount);

export type Mood = 'calm' | 'hungry' | 'sick';

/**
 * The next spot to swim to: anywhere across, but only `climb` up or down; a hungry fish stays in the top third, a sick
 * one (and a bottom dweller, `low`) in the bottom half.
 */
export function nextLeg(rng: Rng, at: { y: number }, box: Box, mood: Mood, low = false): { x: number; y: number } {
  const { climb } = AQUARIUM_VIEW.swim;
  const top = box.top + 30;
  const bottom = box.bottom - 30;
  const h = bottom - top;
  const [lo, hi] = mood === 'hungry' ? [top, top + h / 3] : mood === 'sick' || low ? [top + h / 2, bottom] : [top, bottom];
  // A hungry fish goes up to the surface now and then, to nibble at it.
  if (mood === 'hungry' && rng.next() < 0.35) return { x: box.left + 60 + rng.next() * (box.right - box.left - 120), y: box.top + 14 };
  const y = Math.min(hi, Math.max(lo, at.y + (rng.next() * 2 - 1) * climb));
  return { x: box.left + 60 + rng.next() * (box.right - box.left - 120), y };
}

```

**`src/areas/aquarium/scene/fishSwim.ts:149–213`**

```ts
  update(time: number, delta: number, box: Box, food: { x: number; y: number } | null, chase: number, hooks: SwimHooks) {
    const s = AQUARIUM_VIEW.swim;
    const dt = Math.min(delta, 50) / 1000;
    const paddleTime = this.img.usesPaddle ? (time + this.seed / (Math.PI * 2) * PADDLE_DURATION) % PADDLE_DURATION : undefined;
    const kind = this.kind(time);
    const speed = paddleTime === undefined ? s.speed * this.style.speed * kind.speed : paddleSpeed(paddleTime);
    const max = this.topSpeed(time, food ? chase : 1, speed);
    const tx = food ? food.x : this.tx;
    // Food still in the air: wait just under the surface.
    const ty = food ? Math.max(food.y, box.top + 12) : this.ty;
    this.m = steer(this.m, tx, ty, max, dt);
    // Its own up-and-down: a jellyfish rises on a pulse and sinks, a dolphin porpoises, a seahorse bobs.
    const drift = food ? 0 : kind.drift;
    if (drift !== 0) this.m = { ...this.m, y: Math.min(box.bottom - 20, Math.max(box.top + 16, this.m.y + drift * dt)) };
    if (!food && Math.hypot(this.tx - this.m.x, this.ty - this.m.y) < 8 && time >= this.restUntil) {
      if (this.restUntil > 0) {
        const leg = nextLeg(this.rng, this.m, box, this.mood, this.style.low);
        this.tx = leg.x;
        this.ty = leg.y;
        if (this.mood !== 'sick' && this.rng.next() < s.dart.chance * this.style.dart) this.hurry(time, s.dart.factor, s.dart.ms);
      }
      this.restUntil = time + (s.pauseMs[0] + this.rng.next() * (s.pauseMs[1] - s.pauseMs[0])) * this.style.rest;
    }
    this.draw(time, dt, hooks, kind, paddleTime);
  }

  private draw(time: number, dt: number, hooks: SwimHooks, k: ReturnType<typeof kindFrame>, paddleTime: number | undefined) {
    const s = AQUARIUM_VIEW.swim;
    const st = this.style;
    const speed = Math.hypot(this.m.vx, this.m.vy);
    const effort = Math.min(1, speed / Math.max(1, s.speed * this.base));
    // Turning round: the body narrows to a sliver, flips, and widens again.
    const wants: 1 | -1 = this.m.vx > 6 ? 1 : this.m.vx < -6 ? -1 : this.facing;
    if (this.turn === 0 && wants !== this.facing) this.turn = 0.001;
    if (this.turn > 0) {
      const before = this.turn;
      this.turn = Math.min(1, this.turn + (dt * 1000) / s.turnMs);
      if (before < 0.5 && this.turn >= 0.5) this.facing = this.facing === 1 ? -1 : 1;
      if (this.turn >= 1) this.turn = 0;
    }
    // A round body (jellyfish, turtle, boxfish…) does not show a flat side: it only squeezes a little as it turns.
    const narrow = this.turn > 0 && paddleTime === undefined ? (st.narrowTurn ? Math.max(0.12, Math.abs(Math.cos(Math.PI * this.turn))) : 0.85 + 0.15 * Math.abs(Math.cos(Math.PI * this.turn))) : 1;
    // The tail beat: quicker and wider with speed (and while turning); a resting fish just fans. The body bends in a
    // wave and the whole fish rocks a little against its tail.
    const push = Math.max(effort, this.turn > 0 ? 0.8 : 0);
    this.phase += dt * Math.PI * 2 * lerp(s.wagHz[0], s.wagHz[1], push) * st.beat;
    // Only a body that bends rocks against its tail; stiff ones get their own rock (kindFrame).
    const wag = st.bend === 'tail' || st.bend === 'body' ? -Math.sin(this.phase) * lerp(s.wagRad[0], s.wagRad[1], push) * this.facing : 0;
    const bend = lerp(s.bend[0], s.bend[1], push) * st.bendMul;
    const tiltMax = s.tiltMax * st.tilt;
    const tilt = Math.max(-tiltMax, Math.min(tiltMax, Math.atan2(this.m.vy, Math.abs(this.m.vx) + 4) * st.tilt)) * this.facing;
    const beat = st.bend === 'none' ? 0 : Math.sin(this.phase * 2) * s.squash;
    const gulpT = (time - this.gulpAt) / AQUARIUM_VIEW.feed.gulpMs;
    const gulp = gulpT >= 0 && gulpT < 1 ? 1 + 0.16 * Math.sin(Math.PI * gulpT) : 1;
    const bob = Math.sin(time / 700 + this.seed) * s.bobPx * (1 - effort * 0.7);
    const sx = this.base * (1 + beat) * narrow * gulp * k.sx;
    const rock = paddleTime === undefined ? k.rot : paddlePitch(paddleTime / PADDLE_DURATION);
    this.img.pose(this.m.x, this.m.y + bob, this.facing === -1, tilt * 0.8 + wag + rock * this.facing, sx, this.base * (1 - beat * 0.7) * gulp * k.sy, this.phase, bend, st.bend, true, paddleTime);
    this.icon.setPosition(this.m.x, this.m.y + bob - this.img.displayHeight * 0.6);
    if (time >= this.bubbleAt) {
      this.bubbleAt = time + s.bubbleMs[0] + this.rng.next() * (s.bubbleMs[1] - s.bubbleMs[0]);
      hooks.bubble(this.m.x + this.facing * this.img.displayWidth * 0.42, this.m.y - this.img.displayHeight * 0.1);
    }
  }

```

**`src/areas/aquarium/scene/turtlePaddleRig.ts:10–104`**

```ts
const FLIPPERS = [
  {
    name: 'rear', pivot: [44, 64], crop: [9, 55, 50, 31], cell: [196, 0],
    cut: [[6, 59], [37, 59], [45, 63], [54, 67], [53, 74], [40, 89], [6, 89]],
    mask: [[8, 59], [35, 59], [40, 61], [47, 65], [55, 67], [57, 73], [41, 86], [8, 86]],
  },
  {
    name: 'far-front', pivot: [141, 55], crop: [123, 48, 34, 51], cell: [196, 37],
    cut: [[127, 64], [130, 57], [136, 53], [149, 51], [159, 56], [162, 100], [131, 100]],
    mask: [[129, 65], [134, 58], [139, 52], [146, 50], [154, 52], [161, 100], [132, 100], [132, 71]],
  },
  {
    name: 'near-front', pivot: [110, 60], crop: [77, 52, 54, 65], cell: [253, 0],
    cut: [[97, 70], [101, 63], [106, 59], [111, 54], [115, 57], [120, 63], [125, 67], [130, 77], [131, 119], [73, 119], [73, 79], [93, 78]],
    mask: [[99, 70], [101, 64], [106, 59], [110, 54], [114, 53], [118, 56], [122, 62], [128, 67], [131, 78], [129, 94], [112, 119], [75, 119], [77, 96], [94, 78]],
  },
] as const;

const STROKE = [
  // Fraction of cycle, rear, far foreflipper, near foreflipper (degrees).
  [0.00, 4, -17, -26],
  [0.10, 9, -22, -36],
  [0.24, -5, -9, -12],
  [0.41, -14, 21, 29],
  [0.57, -8, 25, 39],
  [0.78, -6, 24, 36],
  [0.91, 0, -7, -9],
  [1.00, 4, -17, -26],
] as const;

function trace(context: CanvasRenderingContext2D, points: readonly Point[]) {
  context.beginPath();
  for (const [x, y] of points) context.lineTo(x, y);
  context.closePath();
}

function prepareAtlas(scene: Phaser.Scene, art: string) {
  if (scene.textures.exists(ATLAS)) return;
  const source = scene.textures.get(art).getSourceImage();
  if (!(source instanceof HTMLImageElement || source instanceof HTMLCanvasElement)) throw new Error('Turtle art must be an image.');
  const atlas = scene.textures.createCanvas(ATLAS, 308, HEIGHT);
  if (!atlas) throw new Error('Cannot create turtle layers.');
  const canvas = atlas.getContext();
  canvas.drawImage(source, 0, 0, WIDTH, HEIGHT);
  canvas.globalCompositeOperation = 'destination-out';
  for (const { cut } of FLIPPERS) {
    trace(canvas, cut);
    canvas.fill();
  }
  canvas.globalCompositeOperation = 'source-over';
  atlas.add('body', 0, 0, 0, WIDTH, HEIGHT);

  for (const { name, crop: [x, y, w, h], cell: [left, top], mask } of FLIPPERS) {
    canvas.save();
    canvas.beginPath();
    canvas.rect(left, top, w, h);
    canvas.clip();
    canvas.translate(left - x, top - y);
    trace(canvas, mask);
    canvas.clip();
    canvas.drawImage(source, 0, 0, WIDTH, HEIGHT);
    canvas.restore();
    atlas.add(name, 0, left, top, w, h);
  }
  atlas.refresh();
}

export class TurtlePaddleRig {
  readonly root: Phaser.GameObjects.Container;
  private readonly limbs: Phaser.GameObjects.Image[];
  private readonly body: Phaser.GameObjects.Image;

  constructor(scene: Phaser.Scene, art: string) {
    prepareAtlas(scene, art);
    this.limbs = FLIPPERS.map(({ name, pivot: [px, py], crop: [x, y, w, h] }) =>
      scene.add.image(px - WIDTH / 2, py - HEIGHT / 2, ATLAS, name).setOrigin((px - x) / w, (py - y) / h));
    this.body = scene.add.image(0, 0, ATLAS, 'body');
    this.root = scene.add.container(0, 0, [...this.limbs, this.body]);
  }

  setTint(colour: number) {
    this.body.setTint(colour);
    for (const limb of this.limbs) limb.setTint(colour);
  }

  animate(elapsed: number) {
    const progress = elapsed / PADDLE_DURATION;
    const next = Math.max(1, STROKE.findIndex(([at]) => at >= progress));
    const from = STROKE[next - 1]!;
    const to = STROKE[next]!;
    const t = (progress - from[0]) / (to[0] - from[0]);
    const ease = t * t * (3 - 2 * t);
    this.limbs.forEach((limb, index) => limb.setAngle(Phaser.Math.Linear(from[index + 1]!, to[index + 1]!, ease)));
  }
}
```

**`src/areas/cloud/scene/cloudBird.ts:69–225`**

```ts
  update(time: number, delta: number) {
    if (this.d.reduceMotion()) {
      // Holding still it shows its plain picture.
      if (this.img.texture.key !== CLOUD_DRESSING_ART.bird && this.scene.textures.exists(CLOUD_DRESSING_ART.bird)) this.img.setTexture(CLOUD_DRESSING_ART.bird);
      this.over?.setVisible(false);
      return;
    }
    if (this.restUntil === 0) {
      this.restSince = time;
      this.restUntil = time + between(CLOUD_VIEW.bird.restMs);
      this.nextPestAt = time + between(CLOUD_VIEW.pest.everyMs);
    }
    this.maybeSpawnPest(time);
    if (this.flight) this.fly(time, delta);
    else this.hover(time);
  }

  /** The tier changed: the caterpillars of the old one go away. */
  clearPests() {
    for (const p of this.pests) {
      p.timer?.remove();
      this.pop(p.img, false);
    }
    this.pests = [];
    if (this.flight?.pest) this.flight.pest = null;
  }

  /** Caterpillars whose flower is gone (picked, wilted, another tier) leave. */
  keepOnly(slots: ReadonlySet<number>) {
    const gone = this.pests.filter((p) => !slots.has(p.slot));
    for (const p of gone) {
      p.timer?.remove();
      this.pop(p.img, false);
    }
    this.pests = this.pests.filter((p) => slots.has(p.slot));
    if (this.flight?.pest && !this.pests.includes(this.flight.pest)) this.flight.pest = null;
  }

  // ---------- behaviour ----------

  /** Resting: a gentle bob and an occasional wing beat; then the next flight. */
  private hover(time: number) {
    const bob = Math.sin(time / 700) * 6;
    const flap = Math.sin(time / 110) > 0.92 ? 0.9 : 1;
    this.img.setPosition(this.rest.x + Math.sin(time / 1300) * 4, this.rest.y + bob).setAngle(Math.sin(time / 1500) * 3);
    const drawn = this.wings(time, CLOUD_VIEW.bird.wingHz.rest);
    this.img.setScale(this.baseScale.x * Math.sign(this.img.scaleX || 1), this.baseScale.y * (drawn ? 1 : flap));
    this.syncOver();
    this.pos = { x: this.img.x, y: this.img.y };
    const pest = this.pests[0];
    // It waits a moment before going, so the caterpillar is seen first.
    if (pest && time > this.restSince + CLOUD_VIEW.pest.noticeMs) return this.flyTo({ x: pest.img.x + 4, y: pest.img.y - 26 }, pest);
    if (time < this.restUntil) return;
    // Now and then: somewhere over the island, or back to the perch.
    const a = CLOUD_VIEW.bird.area;
    const home = Math.random() < 0.35;
    this.flyTo(home ? { x: CLOUD_VIEW.bird.x, y: CLOUD_VIEW.bird.y } : { x: Phaser.Math.Between(a.x0, a.x1), y: Phaser.Math.Between(a.y0, a.y1) }, null);
  }

  /** Shows the wing frame of this moment (`hz` beats a second); false when the drawn frames are not (yet) loaded. */
  private wings(time: number, hz: number): boolean {
    const tex = this.scene.textures;
    if (!CLOUD_BIRD_WINGS.every((k) => tex.exists(k))) return false;
    const at = loopFrameAt((time / 1000) * hz * Math.PI * 2, 0.3);
    if (this.img.texture.key !== CLOUD_BIRD_WINGS[at.from]) this.img.setTexture(CLOUD_BIRD_WINGS[at.from]);
    this.over ??= this.scene.add.image(this.img.x, this.img.y, CLOUD_BIRD_WINGS[at.to]);
    if (this.over.texture.key !== CLOUD_BIRD_WINGS[at.to]) this.over.setTexture(CLOUD_BIRD_WINGS[at.to]);
    this.over.setAlpha(at.w).setVisible(at.w > 0 && at.from !== at.to);
    return true;
  }

  /** The dissolving frame follows the bird exactly (place, turn, flip, size, depth). */
  private syncOver() {
    const o = this.over;
    if (!o?.visible) return;
    o.setPosition(this.img.x, this.img.y).setAngle(this.img.angle).setScale(this.img.scaleX, this.img.scaleY).setDepth(this.img.depth);
  }

  private flyTo(to: Point, pest: Pest | null) {
    const from = { ...this.pos };
    const dist = Phaser.Math.Distance.BetweenPoints(from, to);
    const lift = Math.min(160, 40 + dist * 0.25);
    const ctrl = { x: (from.x + to.x) / 2 + Phaser.Math.Between(-60, 60), y: Math.min(from.y, to.y) - lift };
    this.flight = { from, ctrl, to, t: 0, ms: Math.max(500, (dist / CLOUD_VIEW.bird.speed) * 1000), pest };
  }

  private fly(time: number, delta: number) {
    const f = this.flight!;
    f.t = Math.min(1, f.t + delta / f.ms);
    const e = Phaser.Math.Easing.Sine.InOut(f.t);
    const u = 1 - e;
    const x = u * u * f.from.x + 2 * u * e * f.ctrl.x + e * e * f.to.x;
    const y = u * u * f.from.y + 2 * u * e * f.ctrl.y + e * e * f.to.y;
    // The art faces left: flip when flying right; tilt into the flight; beat the wings fast.
    const facing = x > this.pos.x ? -1 : x < this.pos.x ? 1 : Math.sign(this.img.scaleX || 1);
    this.img.setPosition(x, y).setAngle(Phaser.Math.Clamp((y - this.pos.y) * 1.5, -12, 12));
    const drawn = this.wings(time, CLOUD_VIEW.bird.wingHz.fly);
    this.img.setScale(this.baseScale.x * facing, this.baseScale.y * (drawn || Math.sin(time / 60) <= 0 ? 1 : 0.88));
    this.syncOver();
    this.pos = { x, y };
    if (f.t < 1) return;
    this.flight = null;
    this.rest = { ...f.to };
    this.restSince = time;
    this.restUntil = time + (f.pest ? CLOUD_VIEW.bird.catchMs : between(CLOUD_VIEW.bird.restMs));
    if (f.pest) this.catch(f.pest);
  }

  /** The bird pecks the caterpillar: it pops away and the bird hops. */
  private catch(p: Pest) {
    this.pests = this.pests.filter((q) => q !== p);
    p.timer?.remove();
    const caught = textureKey(CLOUD_PEST_ART.caught);
    if (p.timer && this.scene.textures.exists(caught)) p.img.setTexture(caught);
    this.pop(p.img, true);
    this.scene.tweens.add({ targets: this.img, y: this.img.y - 12, duration: 140, yoyo: true, ease: 'Quad.easeOut' });
  }

  private pop(img: Img, eaten: boolean) {
    this.scene.tweens.killTweensOf(img);
    this.scene.tweens.add({ targets: img, scale: eaten ? 1.4 : 0.6, alpha: 0, duration: eaten ? 220 : 300, ease: 'Quad.easeOut', onComplete: () => img.destroy() });
  }

  private maybeSpawnPest(time: number) {
    if (time < this.nextPestAt) return;
    this.nextPestAt = time + between(CLOUD_VIEW.pest.everyMs);
    if (this.d.busy() || this.pests.length >= CLOUD_VIEW.pest.max) return;
    const spots: PestSpot[] = this.d.flowers().flatMap((p, slot) =>
      p.stage === 'grow' || p.stage === 'ripe' ? [{ slot, x: p.flower.x + 8, y: p.flower.y - p.flower.displayHeight * 0.42 }] : [],
    );
    const free = spots.filter((s) => !this.pests.some((p) => p.slot === s.slot));
    const spot = free[Phaser.Math.Between(0, free.length - 1)];
    if (!spot) return;
    // Drawn art when it is loaded (batch cloud-10-caterpillar), else the small code-drawn blob.
    const key = (pose: keyof typeof CLOUD_PEST_ART) => textureKey(CLOUD_PEST_ART[pose]);
    const drawn = (['a', 'b', 'perch'] as const).every((pose) => this.scene.textures.exists(key(pose)));
    const img = this.scene.add.image(spot.x, spot.y, drawn ? key('perch') : FX_KEYS.pest).setDepth(CLOUD_VIEW.depth.pest).setScale(0).setFlipX(Math.random() < 0.5);
    const k = drawn ? CLOUD_VIEW.pest.artScale : CLOUD_VIEW.pest.scale;
    this.scene.tweens.add({ targets: img, scale: k, duration: 260, ease: 'Back.easeOut' });
    let timer: Phaser.Time.TimerEvent | undefined;
    if (drawn) {
      // It rests a moment, then inches along the stem: the two frames swap (they stay still for "Giảm chuyển động").
      let frame = 0;
      const step = () => {
        if (this.d.reduceMotion()) return;
        frame = 1 - frame;
        img.setTexture(key(frame ? 'b' : 'a'));
      };
      timer = this.scene.time.addEvent({ delay: 420, startAt: -900, loop: true, callback: step });
    } else {
      // It wriggles and inches along the stem.
      this.scene.tweens.add({ targets: img, scaleX: k * 1.12, scaleY: k * 0.9, duration: 380, yoyo: true, repeat: -1, delay: 260, ease: 'Sine.easeInOut' });
    }
    this.scene.tweens.add({ targets: img, x: spot.x + 6, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.pests.push({ slot: spot.slot, img, ...(timer ? { timer } : {}) });
  }
}
```

**`src/areas/plaza/scene/ambientLife.ts:48–106`**

```ts
  update(dtMs: number, random: () => number) {
    const b = PLAZA_AMBIENT.butterflies;
    const dt = dtMs / 1000;
    for (const f of this.list) {
      f.changeIn -= dtMs;
      if (f.changeIn <= 0) {
        f.changeIn = b.headingMs[0] + random() * (b.headingMs[1] - b.headingMs[0]);
        f.turnTo = f.heading + (random() - 0.5) * Math.PI * 1.1;
        f.speed = b.speed[0] + random() * (b.speed[1] - b.speed[0]);
      }
      // Steer back towards the patch's middle when near its edge.
      const { x, y } = f.img;
      const a = this.area;
      const margin = 30;
      if (x < a.x + margin || x > a.x + a.width - margin || y < a.y + margin || y > a.y + a.height - margin) {
        f.turnTo = Math.atan2(a.y + a.height / 2 - y, a.x + a.width / 2 - x);
      }
      let diff = Phaser.Math.Angle.Wrap(f.turnTo - f.heading);
      diff = Phaser.Math.Clamp(diff, -b.turnRate * dt, b.turnRate * dt);
      f.heading += diff;
      // A lazy rise and fall of the speed gives the fluttering rhythm.
      const pace = f.speed * (0.65 + 0.35 * Math.sin(f.phase * 0.7));
      f.img.x += Math.cos(f.heading) * pace * dt;
      f.img.y += Math.sin(f.heading) * pace * dt + Math.sin(f.phase) * 12 * dt;
      f.phase += b.flapHz * dt;
      f.img.setScale(f.baseScale * (0.55 + 0.45 * Math.abs(Math.cos(f.phase))), f.baseScale);
      f.img.setFlipX(Math.cos(f.heading) < 0);
    }
  }

  setVisible(visible: boolean) {
    for (const f of this.list) f.img.setVisible(visible);
  }

  destroy() {
    for (const f of this.list) f.img.destroy();
    this.list.length = 0;
  }
}

export type IdleMove = 'breathe' | 'peck' | 'hop' | 'sway';

/** Starts the idle move of one animal image (origin at its feet). Returns the tween so the scene can stop it. */
export function idleAnimal(scene: Phaser.Scene, img: Phaser.GameObjects.Image, move: IdleMove, random: () => number): Phaser.Tweens.Tween {
  const a = PLAZA_AMBIENT.animals;
  const start = random() * 1600;
  const sx = img.scaleX;
  const sy = img.scaleY;
  switch (move) {
    case 'breathe':
      return scene.tweens.add({ targets: img, scaleY: sy * (1 + a.breathe.scale), scaleX: sx * (1 - a.breathe.scale / 2), duration: a.breathe.ms, delay: start, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    case 'peck':
      return scene.tweens.add({ targets: img, angle: (img.flipX ? -1 : 1) * Phaser.Math.RadToDeg(a.peck.angle), duration: a.peck.ms / 2, delay: start, yoyo: true, repeat: -1, repeatDelay: a.peck.everyMs[0] + random() * (a.peck.everyMs[1] - a.peck.everyMs[0]), ease: 'Quad.easeIn' });
    case 'hop':
      return scene.tweens.add({ targets: img, y: img.y - a.hop.height, duration: a.hop.ms, delay: start, yoyo: true, repeat: -1, repeatDelay: a.hop.everyMs[0] + random() * (a.hop.everyMs[1] - a.hop.everyMs[0]), ease: 'Quad.easeOut' });
    case 'sway':
      return scene.tweens.add({ targets: img, angle: { from: -Phaser.Math.RadToDeg(a.sway.angle), to: Phaser.Math.RadToDeg(a.sway.angle) }, duration: a.sway.ms, delay: start, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }
}
```


### 7.1 Chỗ dùng easing khai báo và các hàm nội suy


Chỉ mục tĩnh gồm trường `ease`/`easing` dạng literal và hàm tên `ease`/`smoothstep`/`settle`/`lerp` trong thư mục renderer, UI thế giới và animation. Tên truyền động qua biến, easing clip JSON, phép nội suy inline và mặc định Phaser được trình bày ở mục 7 và bảng clip.


- **Back.easeOut** · `src/areas/aquarium/scene/aquariumMoments.ts:34`, `src/areas/cloud/scene/cloudBird.ts:207`, `src/areas/farm/scene/fx/pigAnimations.ts:99`, `src/areas/farm/scene/fx/pigAnimations.ts:104`, `src/areas/farm/scene/prefabs/NightSky.ts:93`, `src/ui/world/syringe.ts:93`

- **Bounce.easeOut** · `src/areas/farm/scene/fx/pigAnimations.ts:48`

- **Cubic.easeIn** · `src/areas/farm/scene/fx/SceneEffects.ts:152`, `src/areas/garden/scene/gardenField.ts:225`

- **Cubic.easeOut** · `src/areas/garden/scene/gardenField.ts:229`

- **Linear** · `src/areas/garden/scene/gardenLife.ts:78`

- **Quad.easeIn** · `src/areas/adventure/scene/battle/fxBursts.ts:59`, `src/areas/aquarium/scene/aquariumMoments.ts:65`, `src/areas/farm/scene/prefabs/PigSprite.ts:281`, `src/areas/plaza/scene/ambientLife.ts:100`, `src/ui/world/fertilizerDrone.ts:79`, `src/ui/world/syringe.ts:94`

- **Quad.easeOut** · `src/areas/adventure/scene/battle/fxPlayer.ts:109`, `src/areas/aquarium/scene/aquariumMoments.ts:24`, `src/areas/aquarium/scene/aquariumProps.ts:129`, `src/areas/cloud/scene/cloudBird.ts:184`, `src/areas/cloud/scene/cloudBird.ts:189`, `src/areas/cloud/scene/cloudBuildings.ts:121`, `src/areas/farm/scene/fx/pigAnimations.ts:56`, `src/areas/farm/scene/fx/SceneEffects.ts:155`, `src/areas/farm/scene/prefabs/GiftBoxes.ts:115`, `src/areas/farm/scene/prefabs/LoadingScreen.ts:170`, `src/areas/garden/scene/gardenField.ts:123`, `src/areas/garden/scene/gardenField.ts:191`, `src/areas/garden/scene/GardenScene.ts:165`, `src/areas/plaza/scene/ambientLife.ts:102`, `src/ui/world/syringe.ts:96`

- **Sine.easeIn** · `src/ui/world/fertilizerDrone.ts:103`

- **Sine.easeInOut** · `src/areas/aquarium/scene/aquariumProps.ts:128`, `src/areas/cloud/scene/cloudBird.ts:220`, `src/areas/cloud/scene/cloudBird.ts:222`, `src/areas/cloud/scene/cloudBuildings.ts:129`, `src/areas/cloud/scene/cloudFx.ts:149`, `src/areas/farm/scene/fx/ambient.ts:35`, `src/areas/farm/scene/fx/ambient.ts:45`, `src/areas/farm/scene/fx/pigAnimations.ts:96`, `src/areas/farm/scene/fx/restPoses.ts:38`, `src/areas/farm/scene/fx/restPoses.ts:62`, `src/areas/farm/scene/prefabs/DayNightLayer.ts:132`, `src/areas/farm/scene/prefabs/GiftBoxes.ts:73`, `src/areas/farm/scene/prefabs/LoadingScenery.ts:97`, `src/areas/farm/scene/prefabs/LoadingScenery.ts:213`, `src/areas/farm/scene/prefabs/LoadingScreen.ts:168`, `src/areas/farm/scene/prefabs/NightSky.ts:109`, `src/areas/farm/scene/prefabs/NightSky.ts:136`, `src/areas/farm/scene/prefabs/ObjectDecor.ts:73`, `src/areas/farm/scene/prefabs/ObjectDecor.ts:113`, `src/areas/farm/scene/prefabs/PigMover.ts:81`, `src/areas/farm/scene/prefabs/PigMover.ts:228`, `src/areas/farm/scene/prefabs/PigMover.ts:239`, `src/areas/plaza/scene/ambientLife.ts:98`, `src/areas/plaza/scene/ambientLife.ts:104`, `src/areas/plaza/scene/plazaSigns.ts:54`, `src/ui/world/fertilizerDrone.ts:90`, `src/ui/world/fertilizerDrone.ts:114`, `src/ui/world/skinBackdrop.ts:36`

- **Sine.easeOut** · `src/areas/aquarium/scene/aquariumMoments.ts:58`, `src/areas/aquarium/scene/aquariumMoments.ts:78`, `src/areas/cloud/scene/cloudFlowers.ts:48`, `src/areas/cloud/scene/cloudFlowers.ts:49`, `src/areas/cloud/scene/cloudFlowers.ts:50`, `src/areas/cloud/scene/cloudFx.ts:91`, `src/areas/farm/scene/fx/restPoses.ts:47`, `src/areas/farm/scene/prefabs/GiftBoxes.ts:114`, `src/areas/plaza/scene/PlazaScene.ts:221`

- **cubic-bezier(.2,.8,.3,1)** · `src/areas/adventure/ui/viewKit.ts:165`

- **cubic-bezier(.2,.9,.3,1.2)** · `src/areas/adventure/ui/reportView.ts:155`

- **ease** · `src/areas/adventure/scene/diorama/geo/coverFade.ts:46`, `src/areas/adventure/ui/propMotion.ts:66`, `src/areas/aquarium/scene/turtlePaddleRig.ts:101`

- **ease-out** · `src/areas/adventure/ui/reportView.ts:167`, `src/areas/adventure/ui/reportView.ts:173`, `src/areas/adventure/ui/viewKit.ts:158`

- **easeIn** · `src/areas/adventure/scene/battle/fxActs.ts:42`, `src/areas/adventure/scene/battle/fxCutin.ts:14`, `src/areas/adventure/scene/battle/fxProps.ts:14`, `src/areas/adventure/ui/battleMoves.ts:12`, `src/areas/adventure/ui/poseKit.ts:13`

- **easeInOut** · `src/areas/adventure/scene/battle/vfx3d/effectParts.ts:12`, `src/areas/adventure/ui/battleMoves.ts:13`, `src/areas/adventure/ui/poseKit.ts:14`

- **easeOf** · `src/systems/animation/fxPiece.ts:85`

- **easeOut** · `src/areas/adventure/scene/battle/fxActs.ts:43`, `src/areas/adventure/scene/battle/fxCutin.ts:15`, `src/areas/adventure/scene/battle/fxLines.ts:7`, `src/areas/adventure/scene/battle/fxProps.ts:15`, `src/areas/adventure/scene/battle/screenFx.ts:18`, `src/areas/adventure/scene/battle/vfx3d/effectParts.ts:10`, `src/areas/adventure/scene/secretFx.ts:43`, `src/areas/adventure/ui/battleMoves.ts:11`, `src/areas/adventure/ui/poseKit.ts:12`

- **easeOut3** · `src/areas/adventure/scene/battle/vfx3d/effectParts.ts:11`

- **easeOutBack** · `src/areas/adventure/scene/battle/vfx3d/effectParts.ts:13`, `src/areas/adventure/ui/battleMoves.ts:15`

- **in** · `src/systems/animation/fxPiece.ts:33`, `src/ui/world/worldBursts.ts:120`

- **inBack** · `src/areas/adventure/ui/propMotion.ts:20`

- **inOut** · `src/ui/world/upgradeSequence.ts:67`, `src/ui/world/upgradeSequence.ts:69`

- **inOutQuad** · `src/areas/adventure/ui/castTracks.ts:66`, `src/areas/adventure/ui/castTracks.ts:67`, `src/areas/adventure/ui/castTracks.ts:67`, `src/areas/adventure/ui/castTracks.ts:68`, `src/areas/adventure/ui/castTracks.ts:69`, `src/areas/adventure/ui/castTracks.ts:71`

- **inOutSine** · `src/areas/adventure/ui/propMotion.ts:22`

- **inQuad** · `src/areas/adventure/ui/castTracks.ts:64`, `src/areas/adventure/ui/propMotion.ts:27`

- **lerp** · `src/areas/adventure/scene/diorama/geo/kit/shape.ts:21`, `src/areas/adventure/ui/battleMoves.ts:10`, `src/areas/adventure/ui/poseKit.ts:10`, `src/areas/aquarium/scene/fishSwim.ts:57`, `src/areas/farm/scene/view/pigView.ts:53`, `src/areas/plaza/scene/plazaFxRules.ts:63`

- **linear** · `src/areas/adventure/ui/propMotion.ts:26`, `src/areas/adventure/ui/reportView.ts:145`

- **outBack** · `src/areas/adventure/ui/castTracks.ts:61`, `src/areas/adventure/ui/castTracks.ts:62`, `src/areas/adventure/ui/castTracks.ts:63`, `src/areas/adventure/ui/castTracks.ts:66`, `src/areas/adventure/ui/castTracks.ts:68`, `src/areas/adventure/ui/castTracks.ts:70`

- **outQuad** · `src/areas/adventure/ui/castTracks.ts:61`, `src/areas/adventure/ui/castTracks.ts:62`, `src/areas/adventure/ui/castTracks.ts:63`, `src/areas/adventure/ui/castTracks.ts:64`, `src/areas/adventure/ui/castTracks.ts:64`, `src/areas/adventure/ui/castTracks.ts:66`, `src/areas/adventure/ui/castTracks.ts:67`, `src/areas/adventure/ui/castTracks.ts:68`, `src/areas/adventure/ui/castTracks.ts:69`, `src/areas/adventure/ui/castTracks.ts:69`, `src/areas/adventure/ui/castTracks.ts:70`, `src/areas/adventure/ui/castTracks.ts:71`, `src/areas/adventure/ui/castTracks.ts:71`, `src/areas/adventure/ui/castTracks.ts:71`

- **release** · `src/areas/adventure/scene/battle/vfx3d/fireHits.ts:77`, `src/ui/world/upgradeSequence.ts:56`

- **releaseAll** · `src/ui/world/controlInput.ts:53`

- **settle** · `src/areas/adventure/ui/battleMoves.ts:17`

- **smoothstep** · `src/areas/adventure/scene/diorama/geo/kit/crownTones.ts:9`, `src/areas/farm/scene/fx/seasonFxDepth.ts:42`

- **spring** · `src/areas/adventure/ui/castTracks.ts:57`, `src/areas/adventure/ui/castTracks.ts:66`


### 10.2 Chỉ mục file


<details><summary>Mở danh sách file nguồn và ảnh liên quan</summary>

- `content/anim/rigs/enemy_ancient_guardian.json`
- `content/anim/rigs/enemy_bramble_boar.json`
- `content/anim/rigs/enemy_cliff_hawk.json`
- `content/anim/rigs/enemy_dew_frog.json`
- `content/anim/rigs/enemy_ember_fox.json`
- `content/anim/rigs/enemy_ember_idol.json`
- `content/anim/rigs/enemy_forest_wolf.json`
- `content/anim/rigs/enemy_gale_sparrow.json`
- `content/anim/rigs/enemy_lava_newt.json`
- `content/anim/rigs/enemy_magma_drake.json`
- `content/anim/rigs/enemy_magma_drake_p2.json`
- `content/anim/rigs/enemy_mimic_forest.json`
- `content/anim/rigs/enemy_mimic_mountain.json`
- `content/anim/rigs/enemy_mossling.json`
- `content/anim/rigs/enemy_old_treant.json`
- `content/anim/rigs/enemy_old_treant_p2.json`
- `content/anim/rigs/enemy_ore_golem.json`
- `content/anim/rigs/enemy_rock_beetle.json`
- `content/anim/rigs/enemy_rune_wisp.json`
- `content/anim/rigs/enemy_shadow_priest.json`
- `content/anim/rigs/enemy_snow_goat.json`
- `content/anim/rigs/enemy_stone_sentinel.json`
- `content/anim/rigs/enemy_thorn_sprout.json`
- `content/anim/rigs/enemy_thunder_ram.json`
- `content/anim/rigs/enemy_tide_wraith.json`
- `content/anim/rigs/enemy_wolf_alpha.json`
- `content/anim/rigs/fish_betta.json`
- `content/anim/rigs/fish_pufferfish.json`
- `content/anim/rigs/octopus.json`
- `content/anim/rigs/pig_boar.json`
- `content/anim/rigs/pig_crystal.json`
- `content/anim/rigs/pig_dragon.json`
- `content/anim/rigs/pig_galaxy.json`
- `content/anim/rigs/pig_hedgehog.json`
- `content/anim/rigs/pig_knight.json`
- `content/anim/rigs/pig_ninja.json`
- `content/anim/rigs/pig_phoenix.json`
- `content/anim/rigs/pig_pirate.json`
- `content/anim/rigs/pig_poseidon.json`
- `content/anim/rigs/pig_robot.json`
- `content/anim/rigs/pig_samurai.json`
- `content/anim/rigs/pig_sunflower.json`
- `content/anim/rigs/pig_thienlong.json`
- `content/anim/rigs/pig_tiger.json`
- `content/anim/rigs/pig_turtle.json`
- `content/anim/rigs/pig_unicorn.json`
- `content/anim/rigs/pig_valkyrie.json`
- `content/anim/rigs/pig_vampire.json`
- `public/assets/pigs/base/pig_alchemist.png`
- `public/assets/pigs/base/pig_alchemist_sleep.png`
- `public/assets/pigs/base/pig_alchemist_wake.png`
- `public/assets/pigs/base/pig_alien.png`
- `public/assets/pigs/base/pig_alien_sleep.png`
- `public/assets/pigs/base/pig_alien_wake.png`
- `public/assets/pigs/base/pig_angry.png`
- `public/assets/pigs/base/pig_angry_sleep.png`
- `public/assets/pigs/base/pig_angry_wake.png`
- `public/assets/pigs/base/pig_ao_dai.png`
- `public/assets/pigs/base/pig_ao_dai_sleep.png`
- `public/assets/pigs/base/pig_ao_dai_wake.png`
- `public/assets/pigs/base/pig_astronaut.png`
- `public/assets/pigs/base/pig_astronaut_sleep.png`
- `public/assets/pigs/base/pig_astronaut_wake.png`
- `public/assets/pigs/base/pig_aurora.png`
- `public/assets/pigs/base/pig_aurora_sleep.png`
- `public/assets/pigs/base/pig_aurora_wake.png`
- `public/assets/pigs/base/pig_axolotl.png`
- `public/assets/pigs/base/pig_axolotl_sleep.png`
- `public/assets/pigs/base/pig_axolotl_wake.png`
- `public/assets/pigs/base/pig_banh_chung.png`
- `public/assets/pigs/base/pig_banh_chung_sleep.png`
- `public/assets/pigs/base/pig_banh_chung_wake.png`
- `public/assets/pigs/base/pig_bee.png`
- `public/assets/pigs/base/pig_bee_sleep.png`
- `public/assets/pigs/base/pig_bee_wake.png`
- `public/assets/pigs/base/pig_black.png`
- `public/assets/pigs/base/pig_black_sleep.png`
- `public/assets/pigs/base/pig_black_wake.png`
- `public/assets/pigs/base/pig_boar.png`
- `public/assets/pigs/base/pig_boar_sleep.png`
- `public/assets/pigs/base/pig_boar_wake.png`
- `public/assets/pigs/base/pig_boba.png`
- `public/assets/pigs/base/pig_boba_sleep.png`
- `public/assets/pigs/base/pig_boba_wake.png`
- `public/assets/pigs/base/pig_brown.png`
- `public/assets/pigs/base/pig_brown_sleep.png`
- `public/assets/pigs/base/pig_brown_wake.png`
- `public/assets/pigs/base/pig_buffalo.png`
- `public/assets/pigs/base/pig_buffalo_sleep.png`
- `public/assets/pigs/base/pig_buffalo_wake.png`
- `public/assets/pigs/base/pig_burger.png`
- `public/assets/pigs/base/pig_burger_sleep.png`
- `public/assets/pigs/base/pig_burger_wake.png`
- `public/assets/pigs/base/pig_business.png`
- `public/assets/pigs/base/pig_business_sleep.png`
- `public/assets/pigs/base/pig_business_wake.png`
- `public/assets/pigs/base/pig_chef.png`
- `public/assets/pigs/base/pig_chef_sleep.png`
- `public/assets/pigs/base/pig_chef_wake.png`
- `public/assets/pigs/base/pig_classic.png`
- `public/assets/pigs/base/pig_classic_sleep.png`
- `public/assets/pigs/base/pig_classic_wake.png`
- `public/assets/pigs/base/pig_cloud.png`
- `public/assets/pigs/base/pig_cloud_sleep.png`
- `public/assets/pigs/base/pig_cloud_wake.png`
- `public/assets/pigs/base/pig_coffee.png`
- `public/assets/pigs/base/pig_coffee_sleep.png`
- `public/assets/pigs/base/pig_coffee_wake.png`
- `public/assets/pigs/base/pig_coral.png`
- `public/assets/pigs/base/pig_coral_sleep.png`
- `public/assets/pigs/base/pig_coral_wake.png`
- `public/assets/pigs/base/pig_corn.png`
- `public/assets/pigs/base/pig_corn_sleep.png`
- `public/assets/pigs/base/pig_corn_wake.png`
- `public/assets/pigs/base/pig_crybaby.png`
- `public/assets/pigs/base/pig_crybaby_sleep.png`
- `public/assets/pigs/base/pig_crybaby_wake.png`
- `public/assets/pigs/base/pig_crystal.png`
- `public/assets/pigs/base/pig_crystal_sleep.png`
- `public/assets/pigs/base/pig_crystal_wake.png`
- `public/assets/pigs/base/pig_cyborg.png`
- `public/assets/pigs/base/pig_cyborg_sleep.png`
- `public/assets/pigs/base/pig_cyborg_wake.png`
- `public/assets/pigs/base/pig_deer.png`
- `public/assets/pigs/base/pig_deer_sleep.png`
- `public/assets/pigs/base/pig_deer_wake.png`
- `public/assets/pigs/base/pig_detective.png`
- `public/assets/pigs/base/pig_detective_sleep.png`
- `public/assets/pigs/base/pig_detective_wake.png`
- `public/assets/pigs/base/pig_diver.png`
- `public/assets/pigs/base/pig_diver_sleep.png`
- `public/assets/pigs/base/pig_diver_wake.png`
- `public/assets/pigs/base/pig_donut.png`
- `public/assets/pigs/base/pig_donut_sleep.png`
- `public/assets/pigs/base/pig_donut_wake.png`
- `public/assets/pigs/base/pig_dragon.png`
- `public/assets/pigs/base/pig_dragon_sleep.png`
- `public/assets/pigs/base/pig_dragon_wake.png`
- `public/assets/pigs/base/pig_dragonling.png`
- `public/assets/pigs/base/pig_dragonling_sleep.png`
- `public/assets/pigs/base/pig_dragonling_wake.png`
- `public/assets/pigs/base/pig_fairy.png`
- `public/assets/pigs/base/pig_fairy_sleep.png`
- `public/assets/pigs/base/pig_fairy_wake.png`
- `public/assets/pigs/base/pig_farmer.png`
- `public/assets/pigs/base/pig_farmer_sleep.png`
- `public/assets/pigs/base/pig_farmer_wake.png`
- `public/assets/pigs/base/pig_firefly.png`
- `public/assets/pigs/base/pig_firefly_sleep.png`
- `public/assets/pigs/base/pig_firefly_wake.png`
- `public/assets/pigs/base/pig_fisherman.png`
- `public/assets/pigs/base/pig_fisherman_sleep.png`
- `public/assets/pigs/base/pig_fisherman_wake.png`
- `public/assets/pigs/base/pig_galaxy.png`
- `public/assets/pigs/base/pig_galaxy_sleep.png`
- `public/assets/pigs/base/pig_galaxy_wake.png`
- `public/assets/pigs/base/pig_gardener.png`
- `public/assets/pigs/base/pig_gardener_sleep.png`
- `public/assets/pigs/base/pig_gardener_wake.png`
- `public/assets/pigs/base/pig_ghost.png`
- `public/assets/pigs/base/pig_ghost_sleep.png`
- `public/assets/pigs/base/pig_ghost_wake.png`
- `public/assets/pigs/base/pig_grandpa.png`
- `public/assets/pigs/base/pig_grandpa_sleep.png`
- `public/assets/pigs/base/pig_grandpa_wake.png`
- `public/assets/pigs/base/pig_hedgehog.png`
- `public/assets/pigs/base/pig_hedgehog_sleep.png`
- `public/assets/pigs/base/pig_hedgehog_wake.png`
- `public/assets/pigs/base/pig_hero.png`
- `public/assets/pigs/base/pig_hero_sleep.png`
- `public/assets/pigs/base/pig_hero_wake.png`
- `public/assets/pigs/base/pig_icecream.png`
- `public/assets/pigs/base/pig_icecream_sleep.png`
- `public/assets/pigs/base/pig_icecream_wake.png`
- `public/assets/pigs/base/pig_kitsune.png`
- `public/assets/pigs/base/pig_kitsune_sleep.png`
- `public/assets/pigs/base/pig_kitsune_wake.png`
- `public/assets/pigs/base/pig_knight.png`
- `public/assets/pigs/base/pig_knight_sleep.png`
- `public/assets/pigs/base/pig_knight_wake.png`
- `public/assets/pigs/base/pig_koi.png`
- `public/assets/pigs/base/pig_koi_sleep.png`
- `public/assets/pigs/base/pig_koi_wake.png`
- `public/assets/pigs/base/pig_lan.png`
- `public/assets/pigs/base/pig_lan_sleep.png`
- `public/assets/pigs/base/pig_lan_wake.png`
- `public/assets/pigs/base/pig_lazy.png`
- `public/assets/pigs/base/pig_lazy_sleep.png`
- `public/assets/pigs/base/pig_lazy_wake.png`
- `public/assets/pigs/base/pig_mecha.png`
- `public/assets/pigs/base/pig_mecha_sleep.png`
- `public/assets/pigs/base/pig_mecha_wake.png`
- `public/assets/pigs/base/pig_mermaid.png`
- `public/assets/pigs/base/pig_mermaid_sleep.png`
- `public/assets/pigs/base/pig_mermaid_wake.png`
- `public/assets/pigs/base/pig_mushroom.png`
- `public/assets/pigs/base/pig_mushroom_sleep.png`
- `public/assets/pigs/base/pig_mushroom_wake.png`
- `public/assets/pigs/base/pig_ninja.png`
- `public/assets/pigs/base/pig_ninja_sleep.png`
- `public/assets/pigs/base/pig_ninja_wake.png`
- `public/assets/pigs/base/pig_ong_dia.png`
- `public/assets/pigs/base/pig_ong_dia_sleep.png`
- `public/assets/pigs/base/pig_ong_dia_wake.png`
- `public/assets/pigs/base/pig_oni.png`
- `public/assets/pigs/base/pig_oni_sleep.png`
- `public/assets/pigs/base/pig_oni_wake.png`
- `public/assets/pigs/base/pig_panda.png`
- `public/assets/pigs/base/pig_panda_sleep.png`
- `public/assets/pigs/base/pig_panda_wake.png`
- `public/assets/pigs/base/pig_party.png`
- `public/assets/pigs/base/pig_party_sleep.png`
- `public/assets/pigs/base/pig_party_wake.png`
- `public/assets/pigs/base/pig_pegasus.png`
- `public/assets/pigs/base/pig_pegasus_sleep.png`
- `public/assets/pigs/base/pig_pegasus_wake.png`
- `public/assets/pigs/base/pig_penguin.png`
- `public/assets/pigs/base/pig_penguin_sleep.png`
- `public/assets/pigs/base/pig_penguin_wake.png`
- `public/assets/pigs/base/pig_phoenix.png`
- `public/assets/pigs/base/pig_phoenix_sleep.png`
- `public/assets/pigs/base/pig_phoenix_wake.png`
- `public/assets/pigs/base/pig_pirate.png`
- `public/assets/pigs/base/pig_pirate_sleep.png`
- `public/assets/pigs/base/pig_pirate_wake.png`
- `public/assets/pigs/base/pig_poseidon.png`
- `public/assets/pigs/base/pig_poseidon_sleep.png`
- `public/assets/pigs/base/pig_poseidon_wake.png`
- `public/assets/pigs/base/pig_pumpkin.png`
- `public/assets/pigs/base/pig_pumpkin_sleep.png`
- `public/assets/pigs/base/pig_pumpkin_wake.png`
- `public/assets/pigs/base/pig_rich.png`
- `public/assets/pigs/base/pig_rich_sleep.png`
- `public/assets/pigs/base/pig_rich_wake.png`
- `public/assets/pigs/base/pig_robot.png`
- `public/assets/pigs/base/pig_robot_sleep.png`
- `public/assets/pigs/base/pig_robot_wake.png`
- `public/assets/pigs/base/pig_samurai.png`
- `public/assets/pigs/base/pig_samurai_sleep.png`
- `public/assets/pigs/base/pig_samurai_wake.png`
- `public/assets/pigs/base/pig_sheep.png`
- `public/assets/pigs/base/pig_sheep_sleep.png`
- `public/assets/pigs/base/pig_sheep_wake.png`
- `public/assets/pigs/base/pig_sleepy.png`
- `public/assets/pigs/base/pig_sleepy_sleep.png`
- `public/assets/pigs/base/pig_sleepy_wake.png`
- `public/assets/pigs/base/pig_snowman.png`
- `public/assets/pigs/base/pig_snowman_sleep.png`
- `public/assets/pigs/base/pig_snowman_wake.png`
- `public/assets/pigs/base/pig_spotted.png`
- `public/assets/pigs/base/pig_spotted_sleep.png`
- `public/assets/pigs/base/pig_spotted_wake.png`
- `public/assets/pigs/base/pig_storm.png`
- `public/assets/pigs/base/pig_storm_sleep.png`
- `public/assets/pigs/base/pig_storm_wake.png`
- `public/assets/pigs/base/pig_strawberry.png`
- `public/assets/pigs/base/pig_strawberry_sleep.png`
- `public/assets/pigs/base/pig_strawberry_wake.png`
- `public/assets/pigs/base/pig_sunflower.png`
- `public/assets/pigs/base/pig_sunflower_sleep.png`
- `public/assets/pigs/base/pig_sunflower_wake.png`
- `public/assets/pigs/base/pig_surfer.png`
- `public/assets/pigs/base/pig_surfer_sleep.png`
- `public/assets/pigs/base/pig_surfer_wake.png`
- `public/assets/pigs/base/pig_teacher.png`
- `public/assets/pigs/base/pig_teacher_sleep.png`
- `public/assets/pigs/base/pig_teacher_wake.png`
- `public/assets/pigs/base/pig_tet.png`
- `public/assets/pigs/base/pig_tet_sleep.png`
- `public/assets/pigs/base/pig_tet_wake.png`
- `public/assets/pigs/base/pig_thienlong.png`
- `public/assets/pigs/base/pig_thienlong_sleep.png`
- `public/assets/pigs/base/pig_thienlong_wake.png`
- `public/assets/pigs/base/pig_tiger.png`
- `public/assets/pigs/base/pig_tiger_sleep.png`
- `public/assets/pigs/base/pig_tiger_wake.png`
- `public/assets/pigs/base/pig_turtle.png`
- `public/assets/pigs/base/pig_turtle_sleep.png`
- `public/assets/pigs/base/pig_turtle_wake.png`
- `public/assets/pigs/base/pig_ufo.png`
- `public/assets/pigs/base/pig_ufo_sleep.png`
- `public/assets/pigs/base/pig_ufo_wake.png`
- `public/assets/pigs/base/pig_unicorn.png`
- `public/assets/pigs/base/pig_unicorn_sleep.png`
- `public/assets/pigs/base/pig_unicorn_wake.png`
- `public/assets/pigs/base/pig_valkyrie.png`
- `public/assets/pigs/base/pig_valkyrie_sleep.png`
- `public/assets/pigs/base/pig_valkyrie_wake.png`
- `public/assets/pigs/base/pig_vampire.png`
- `public/assets/pigs/base/pig_vampire_sleep.png`
- `public/assets/pigs/base/pig_vampire_wake.png`
- `public/assets/pigs/base/pig_warbot.png`
- `public/assets/pigs/base/pig_warbot_sleep.png`
- `public/assets/pigs/base/pig_warbot_wake.png`
- `public/assets/pigs/base/pig_watermelon.png`
- `public/assets/pigs/base/pig_watermelon_sleep.png`
- `public/assets/pigs/base/pig_watermelon_wake.png`
- `public/assets/pigs/base/pig_white.png`
- `public/assets/pigs/base/pig_white_sleep.png`
- `public/assets/pigs/base/pig_white_wake.png`
- `public/assets/pigs/base/pig_witch.png`
- `public/assets/pigs/base/pig_witch_sleep.png`
- `public/assets/pigs/base/pig_witch_wake.png`
- `public/assets/pigs/base/pig_zeus.png`
- `public/assets/pigs/base/pig_zeus_sleep.png`
- `public/assets/pigs/base/pig_zeus_wake.png`
- `public/assets/pigs/base/pig_zombie.png`
- `public/assets/pigs/base/pig_zombie_sleep.png`
- `public/assets/pigs/base/pig_zombie_wake.png`
- `public/assets/props/adv_npc_traveler.png`
- `public/assets/props/chr_bi_down_idle.png`
- `public/assets/props/chr_bi_down_walk1.png`
- `public/assets/props/chr_bi_down_walk2.png`
- `public/assets/props/chr_bi_left_idle.png`
- `public/assets/props/chr_bi_left_walk1.png`
- `public/assets/props/chr_bi_left_walk2.png`
- `public/assets/props/chr_bi_right_idle.png`
- `public/assets/props/chr_bi_right_walk1.png`
- `public/assets/props/chr_bi_right_walk2.png`
- `public/assets/props/chr_bi_up_idle.png`
- `public/assets/props/chr_bi_up_walk1.png`
- `public/assets/props/chr_bi_up_walk2.png`
- `public/assets/props/chr_so_down_idle.png`
- `public/assets/props/chr_so_down_walk1.png`
- `public/assets/props/chr_so_down_walk2.png`
- `public/assets/props/chr_so_left_idle.png`
- `public/assets/props/chr_so_left_walk1.png`
- `public/assets/props/chr_so_left_walk2.png`
- `public/assets/props/chr_so_right_idle.png`
- `public/assets/props/chr_so_right_walk1.png`
- `public/assets/props/chr_so_right_walk2.png`
- `public/assets/props/chr_so_up_idle.png`
- `public/assets/props/chr_so_up_walk1.png`
- `public/assets/props/chr_so_up_walk2.png`
- `public/assets/props/combat/cb_enemy_ancient_guardian_attack.png`
- `public/assets/props/combat/cb_enemy_ancient_guardian_cast.png`
- `public/assets/props/combat/cb_enemy_ancient_guardian_hurt.png`
- `public/assets/props/combat/cb_enemy_ancient_guardian_idle.png`
- `public/assets/props/combat/cb_enemy_ancient_guardian_ko.png`
- `public/assets/props/combat/cb_enemy_ancient_guardian_victory.png`
- `public/assets/props/combat/cb_enemy_ancient_guardian_windup.png`
- `public/assets/props/combat/cb_enemy_bramble_boar_attack.png`
- `public/assets/props/combat/cb_enemy_bramble_boar_cast.png`
- `public/assets/props/combat/cb_enemy_bramble_boar_hurt.png`
- `public/assets/props/combat/cb_enemy_bramble_boar_idle.png`
- `public/assets/props/combat/cb_enemy_bramble_boar_ko.png`
- `public/assets/props/combat/cb_enemy_bramble_boar_victory.png`
- `public/assets/props/combat/cb_enemy_cliff_hawk_attack.png`
- `public/assets/props/combat/cb_enemy_cliff_hawk_cast.png`
- `public/assets/props/combat/cb_enemy_cliff_hawk_hurt.png`
- `public/assets/props/combat/cb_enemy_cliff_hawk_idle.png`
- `public/assets/props/combat/cb_enemy_cliff_hawk_ko.png`
- `public/assets/props/combat/cb_enemy_cliff_hawk_move1.png`
- `public/assets/props/combat/cb_enemy_cliff_hawk_move2.png`
- `public/assets/props/combat/cb_enemy_cliff_hawk_move3.png`
- `public/assets/props/combat/cb_enemy_cliff_hawk_victory.png`
- `public/assets/props/combat/cb_enemy_dew_frog_attack.png`
- `public/assets/props/combat/cb_enemy_dew_frog_cast.png`
- `public/assets/props/combat/cb_enemy_dew_frog_hurt.png`
- `public/assets/props/combat/cb_enemy_dew_frog_idle.png`
- `public/assets/props/combat/cb_enemy_dew_frog_ko.png`
- `public/assets/props/combat/cb_enemy_dew_frog_victory.png`
- `public/assets/props/combat/cb_enemy_ember_fox_attack.png`
- `public/assets/props/combat/cb_enemy_ember_fox_cast.png`
- `public/assets/props/combat/cb_enemy_ember_fox_hurt.png`
- `public/assets/props/combat/cb_enemy_ember_fox_idle.png`
- `public/assets/props/combat/cb_enemy_ember_fox_ko.png`
- `public/assets/props/combat/cb_enemy_ember_fox_victory.png`
- `public/assets/props/combat/cb_enemy_ember_idol_attack.png`
- `public/assets/props/combat/cb_enemy_ember_idol_cast.png`
- `public/assets/props/combat/cb_enemy_ember_idol_hurt.png`
- `public/assets/props/combat/cb_enemy_ember_idol_idle.png`
- `public/assets/props/combat/cb_enemy_ember_idol_ko.png`
- `public/assets/props/combat/cb_enemy_ember_idol_victory.png`
- `public/assets/props/combat/cb_enemy_forest_wolf_attack.png`
- `public/assets/props/combat/cb_enemy_forest_wolf_cast.png`
- `public/assets/props/combat/cb_enemy_forest_wolf_hurt.png`
- `public/assets/props/combat/cb_enemy_forest_wolf_idle.png`
- `public/assets/props/combat/cb_enemy_forest_wolf_ko.png`
- `public/assets/props/combat/cb_enemy_forest_wolf_victory.png`
- `public/assets/props/combat/cb_enemy_gale_sparrow_attack.png`
- `public/assets/props/combat/cb_enemy_gale_sparrow_cast.png`
- `public/assets/props/combat/cb_enemy_gale_sparrow_hurt.png`
- `public/assets/props/combat/cb_enemy_gale_sparrow_idle.png`
- `public/assets/props/combat/cb_enemy_gale_sparrow_ko.png`
- `public/assets/props/combat/cb_enemy_gale_sparrow_victory.png`
- `public/assets/props/combat/cb_enemy_lava_newt_attack.png`
- `public/assets/props/combat/cb_enemy_lava_newt_cast.png`
- `public/assets/props/combat/cb_enemy_lava_newt_hurt.png`
- `public/assets/props/combat/cb_enemy_lava_newt_idle.png`
- `public/assets/props/combat/cb_enemy_lava_newt_ko.png`
- `public/assets/props/combat/cb_enemy_lava_newt_victory.png`
- `public/assets/props/combat/cb_enemy_magma_drake_attack.png`
- `public/assets/props/combat/cb_enemy_magma_drake_cast.png`
- `public/assets/props/combat/cb_enemy_magma_drake_hurt.png`
- `public/assets/props/combat/cb_enemy_magma_drake_idle.png`
- `public/assets/props/combat/cb_enemy_magma_drake_ko.png`
- `public/assets/props/combat/cb_enemy_magma_drake_p2_attack.png`
- `public/assets/props/combat/cb_enemy_magma_drake_p2_cast.png`
- `public/assets/props/combat/cb_enemy_magma_drake_p2_hurt.png`
- `public/assets/props/combat/cb_enemy_magma_drake_p2_idle.png`
- `public/assets/props/combat/cb_enemy_magma_drake_p2_ko.png`
- `public/assets/props/combat/cb_enemy_magma_drake_p2_victory.png`
- `public/assets/props/combat/cb_enemy_magma_drake_victory.png`
- `public/assets/props/combat/cb_enemy_mimic_forest_attack.png`
- `public/assets/props/combat/cb_enemy_mimic_forest_cast.png`
- `public/assets/props/combat/cb_enemy_mimic_forest_hurt.png`
- `public/assets/props/combat/cb_enemy_mimic_forest_idle.png`
- `public/assets/props/combat/cb_enemy_mimic_forest_ko.png`
- `public/assets/props/combat/cb_enemy_mimic_forest_victory.png`
- `public/assets/props/combat/cb_enemy_mimic_mountain_attack.png`
- `public/assets/props/combat/cb_enemy_mimic_mountain_cast.png`
- `public/assets/props/combat/cb_enemy_mimic_mountain_hurt.png`
- `public/assets/props/combat/cb_enemy_mimic_mountain_idle.png`
- `public/assets/props/combat/cb_enemy_mimic_mountain_ko.png`
- `public/assets/props/combat/cb_enemy_mimic_mountain_victory.png`
- `public/assets/props/combat/cb_enemy_mossling_attack.png`
- `public/assets/props/combat/cb_enemy_mossling_cast.png`
- `public/assets/props/combat/cb_enemy_mossling_hurt.png`
- `public/assets/props/combat/cb_enemy_mossling_idle.png`
- `public/assets/props/combat/cb_enemy_mossling_ko.png`
- `public/assets/props/combat/cb_enemy_mossling_victory.png`
- `public/assets/props/combat/cb_enemy_old_treant_attack.png`
- `public/assets/props/combat/cb_enemy_old_treant_cast.png`
- `public/assets/props/combat/cb_enemy_old_treant_hurt.png`
- `public/assets/props/combat/cb_enemy_old_treant_idle.png`
- `public/assets/props/combat/cb_enemy_old_treant_ko.png`
- `public/assets/props/combat/cb_enemy_old_treant_p2_attack.png`
- `public/assets/props/combat/cb_enemy_old_treant_p2_cast.png`
- `public/assets/props/combat/cb_enemy_old_treant_p2_hurt.png`
- `public/assets/props/combat/cb_enemy_old_treant_p2_idle.png`
- `public/assets/props/combat/cb_enemy_old_treant_p2_ko.png`
- `public/assets/props/combat/cb_enemy_old_treant_p2_victory.png`
- `public/assets/props/combat/cb_enemy_old_treant_victory.png`
- `public/assets/props/combat/cb_enemy_ore_golem_attack.png`
- `public/assets/props/combat/cb_enemy_ore_golem_cast.png`
- `public/assets/props/combat/cb_enemy_ore_golem_hurt.png`
- `public/assets/props/combat/cb_enemy_ore_golem_idle.png`
- `public/assets/props/combat/cb_enemy_ore_golem_ko.png`
- `public/assets/props/combat/cb_enemy_ore_golem_victory.png`
- `public/assets/props/combat/cb_enemy_rock_beetle_attack.png`
- `public/assets/props/combat/cb_enemy_rock_beetle_cast.png`
- `public/assets/props/combat/cb_enemy_rock_beetle_hurt.png`
- `public/assets/props/combat/cb_enemy_rock_beetle_idle.png`
- `public/assets/props/combat/cb_enemy_rock_beetle_ko.png`
- `public/assets/props/combat/cb_enemy_rock_beetle_victory.png`
- `public/assets/props/combat/cb_enemy_rune_wisp_attack.png`
- `public/assets/props/combat/cb_enemy_rune_wisp_cast.png`
- `public/assets/props/combat/cb_enemy_rune_wisp_hurt.png`
- `public/assets/props/combat/cb_enemy_rune_wisp_idle.png`
- `public/assets/props/combat/cb_enemy_rune_wisp_ko.png`
- `public/assets/props/combat/cb_enemy_rune_wisp_victory.png`
- `public/assets/props/combat/cb_enemy_shadow_priest_attack.png`
- `public/assets/props/combat/cb_enemy_shadow_priest_cast.png`
- `public/assets/props/combat/cb_enemy_shadow_priest_hurt.png`
- `public/assets/props/combat/cb_enemy_shadow_priest_idle.png`
- `public/assets/props/combat/cb_enemy_shadow_priest_ko.png`
- `public/assets/props/combat/cb_enemy_shadow_priest_victory.png`
- `public/assets/props/combat/cb_enemy_snow_goat_attack.png`
- `public/assets/props/combat/cb_enemy_snow_goat_cast.png`
- `public/assets/props/combat/cb_enemy_snow_goat_hurt.png`
- `public/assets/props/combat/cb_enemy_snow_goat_idle.png`
- `public/assets/props/combat/cb_enemy_snow_goat_ko.png`
- `public/assets/props/combat/cb_enemy_snow_goat_victory.png`
- `public/assets/props/combat/cb_enemy_stone_sentinel_attack.png`
- `public/assets/props/combat/cb_enemy_stone_sentinel_cast.png`
- `public/assets/props/combat/cb_enemy_stone_sentinel_hurt.png`
- `public/assets/props/combat/cb_enemy_stone_sentinel_idle.png`
- `public/assets/props/combat/cb_enemy_stone_sentinel_ko.png`
- `public/assets/props/combat/cb_enemy_stone_sentinel_victory.png`
- `public/assets/props/combat/cb_enemy_thorn_sprout_attack.png`
- `public/assets/props/combat/cb_enemy_thorn_sprout_cast.png`
- `public/assets/props/combat/cb_enemy_thorn_sprout_hurt.png`
- `public/assets/props/combat/cb_enemy_thorn_sprout_idle.png`
- `public/assets/props/combat/cb_enemy_thorn_sprout_ko.png`
- `public/assets/props/combat/cb_enemy_thorn_sprout_victory.png`
- `public/assets/props/combat/cb_enemy_thunder_ram_attack.png`
- `public/assets/props/combat/cb_enemy_thunder_ram_cast.png`
- `public/assets/props/combat/cb_enemy_thunder_ram_hurt.png`
- `public/assets/props/combat/cb_enemy_thunder_ram_idle.png`
- `public/assets/props/combat/cb_enemy_thunder_ram_ko.png`
- `public/assets/props/combat/cb_enemy_thunder_ram_victory.png`
- `public/assets/props/combat/cb_enemy_tide_wraith_attack.png`
- `public/assets/props/combat/cb_enemy_tide_wraith_cast.png`
- `public/assets/props/combat/cb_enemy_tide_wraith_hurt.png`
- `public/assets/props/combat/cb_enemy_tide_wraith_idle.png`
- `public/assets/props/combat/cb_enemy_tide_wraith_ko.png`
- `public/assets/props/combat/cb_enemy_tide_wraith_victory.png`
- `public/assets/props/combat/cb_enemy_wolf_alpha_attack.png`
- `public/assets/props/combat/cb_enemy_wolf_alpha_cast.png`
- `public/assets/props/combat/cb_enemy_wolf_alpha_hurt.png`
- `public/assets/props/combat/cb_enemy_wolf_alpha_idle.png`
- `public/assets/props/combat/cb_enemy_wolf_alpha_ko.png`
- `public/assets/props/combat/cb_enemy_wolf_alpha_victory.png`
- `public/assets/props/combat/cb_fish_betta_attack.png`
- `public/assets/props/combat/cb_fish_betta_cast.png`
- `public/assets/props/combat/cb_fish_betta_hurt.png`
- `public/assets/props/combat/cb_fish_betta_idle.png`
- `public/assets/props/combat/cb_fish_betta_ko.png`
- `public/assets/props/combat/cb_fish_betta_move1.png`
- `public/assets/props/combat/cb_fish_betta_move2.png`
- `public/assets/props/combat/cb_fish_betta_move3.png`
- `public/assets/props/combat/cb_fish_betta_victory.png`
- `public/assets/props/combat/cb_fish_pufferfish_attack.png`
- `public/assets/props/combat/cb_fish_pufferfish_cast.png`
- `public/assets/props/combat/cb_fish_pufferfish_hurt.png`
- `public/assets/props/combat/cb_fish_pufferfish_idle.png`
- `public/assets/props/combat/cb_fish_pufferfish_ko.png`
- `public/assets/props/combat/cb_fish_pufferfish_victory.png`
- `public/assets/props/combat/cb_pig_boar_attack.png`
- `public/assets/props/combat/cb_pig_boar_cast.png`
- `public/assets/props/combat/cb_pig_boar_hurt.png`
- `public/assets/props/combat/cb_pig_boar_idle.png`
- `public/assets/props/combat/cb_pig_boar_ko.png`
- `public/assets/props/combat/cb_pig_boar_victory.png`
- `public/assets/props/combat/cb_pig_crystal_attack.png`
- `public/assets/props/combat/cb_pig_crystal_cast.png`
- `public/assets/props/combat/cb_pig_crystal_hurt.png`
- `public/assets/props/combat/cb_pig_crystal_idle.png`
- `public/assets/props/combat/cb_pig_crystal_ko.png`
- `public/assets/props/combat/cb_pig_crystal_victory.png`
- `public/assets/props/combat/cb_pig_dragon_attack.png`
- `public/assets/props/combat/cb_pig_dragon_cast.png`
- `public/assets/props/combat/cb_pig_dragon_hurt.png`
- `public/assets/props/combat/cb_pig_dragon_idle.png`
- `public/assets/props/combat/cb_pig_dragon_ko.png`
- `public/assets/props/combat/cb_pig_dragon_victory.png`
- `public/assets/props/combat/cb_pig_galaxy_attack.png`
- `public/assets/props/combat/cb_pig_galaxy_cast.png`
- `public/assets/props/combat/cb_pig_galaxy_hurt.png`
- `public/assets/props/combat/cb_pig_galaxy_idle.png`
- `public/assets/props/combat/cb_pig_galaxy_ko.png`
- `public/assets/props/combat/cb_pig_galaxy_victory.png`
- `public/assets/props/combat/cb_pig_hedgehog_attack.png`
- `public/assets/props/combat/cb_pig_hedgehog_cast.png`
- `public/assets/props/combat/cb_pig_hedgehog_hurt.png`
- `public/assets/props/combat/cb_pig_hedgehog_idle.png`
- `public/assets/props/combat/cb_pig_hedgehog_ko.png`
- `public/assets/props/combat/cb_pig_hedgehog_victory.png`
- `public/assets/props/combat/cb_pig_knight_attack.png`
- `public/assets/props/combat/cb_pig_knight_cast.png`
- `public/assets/props/combat/cb_pig_knight_hurt.png`
- `public/assets/props/combat/cb_pig_knight_idle.png`
- `public/assets/props/combat/cb_pig_knight_ko.png`
- `public/assets/props/combat/cb_pig_knight_victory.png`
- `public/assets/props/combat/cb_pig_ninja_attack.png`
- `public/assets/props/combat/cb_pig_ninja_cast.png`
- `public/assets/props/combat/cb_pig_ninja_hurt.png`
- `public/assets/props/combat/cb_pig_ninja_idle.png`
- `public/assets/props/combat/cb_pig_ninja_ko.png`
- `public/assets/props/combat/cb_pig_ninja_victory.png`
- `public/assets/props/combat/cb_pig_phoenix_attack.png`
- `public/assets/props/combat/cb_pig_phoenix_cast.png`
- `public/assets/props/combat/cb_pig_phoenix_hurt.png`
- `public/assets/props/combat/cb_pig_phoenix_idle.png`
- `public/assets/props/combat/cb_pig_phoenix_ko.png`
- `public/assets/props/combat/cb_pig_phoenix_victory.png`
- `public/assets/props/combat/cb_pig_pirate_attack.png`
- `public/assets/props/combat/cb_pig_pirate_cast.png`
- `public/assets/props/combat/cb_pig_pirate_hurt.png`
- `public/assets/props/combat/cb_pig_pirate_idle.png`
- `public/assets/props/combat/cb_pig_pirate_ko.png`
- `public/assets/props/combat/cb_pig_pirate_victory.png`
- `public/assets/props/combat/cb_pig_poseidon_attack.png`
- `public/assets/props/combat/cb_pig_poseidon_cast.png`
- `public/assets/props/combat/cb_pig_poseidon_hurt.png`
- `public/assets/props/combat/cb_pig_poseidon_idle.png`
- `public/assets/props/combat/cb_pig_poseidon_ko.png`
- `public/assets/props/combat/cb_pig_poseidon_victory.png`
- `public/assets/props/combat/cb_pig_robot_attack.png`
- `public/assets/props/combat/cb_pig_robot_cast.png`
- `public/assets/props/combat/cb_pig_robot_hurt.png`
- `public/assets/props/combat/cb_pig_robot_idle.png`
- `public/assets/props/combat/cb_pig_robot_ko.png`
- `public/assets/props/combat/cb_pig_robot_victory.png`
- `public/assets/props/combat/cb_pig_samurai_attack.png`
- `public/assets/props/combat/cb_pig_samurai_cast.png`
- `public/assets/props/combat/cb_pig_samurai_hurt.png`
- `public/assets/props/combat/cb_pig_samurai_idle.png`
- `public/assets/props/combat/cb_pig_samurai_ko.png`
- `public/assets/props/combat/cb_pig_samurai_victory.png`
- `public/assets/props/combat/cb_pig_sunflower_attack.png`
- `public/assets/props/combat/cb_pig_sunflower_cast.png`
- `public/assets/props/combat/cb_pig_sunflower_hurt.png`
- `public/assets/props/combat/cb_pig_sunflower_idle.png`
- `public/assets/props/combat/cb_pig_sunflower_ko.png`
- `public/assets/props/combat/cb_pig_sunflower_victory.png`
- `public/assets/props/combat/cb_pig_thienlong_attack.png`
- `public/assets/props/combat/cb_pig_thienlong_cast.png`
- `public/assets/props/combat/cb_pig_thienlong_hurt.png`
- `public/assets/props/combat/cb_pig_thienlong_idle.png`
- `public/assets/props/combat/cb_pig_thienlong_ko.png`
- `public/assets/props/combat/cb_pig_thienlong_victory.png`
- `public/assets/props/combat/cb_pig_thienlong_windup.png`
- `public/assets/props/combat/cb_pig_tiger_attack.png`
- `public/assets/props/combat/cb_pig_tiger_cast.png`
- `public/assets/props/combat/cb_pig_tiger_hurt.png`
- `public/assets/props/combat/cb_pig_tiger_idle.png`
- `public/assets/props/combat/cb_pig_tiger_ko.png`
- `public/assets/props/combat/cb_pig_tiger_victory.png`
- `public/assets/props/combat/cb_pig_turtle_attack.png`
- `public/assets/props/combat/cb_pig_turtle_cast.png`
- `public/assets/props/combat/cb_pig_turtle_hurt.png`
- `public/assets/props/combat/cb_pig_turtle_idle.png`
- `public/assets/props/combat/cb_pig_turtle_ko.png`
- `public/assets/props/combat/cb_pig_turtle_victory.png`
- `public/assets/props/combat/cb_pig_unicorn_attack.png`
- `public/assets/props/combat/cb_pig_unicorn_cast.png`
- `public/assets/props/combat/cb_pig_unicorn_hurt.png`
- `public/assets/props/combat/cb_pig_unicorn_idle.png`
- `public/assets/props/combat/cb_pig_unicorn_ko.png`
- `public/assets/props/combat/cb_pig_unicorn_victory.png`
- `public/assets/props/combat/cb_pig_valkyrie_attack.png`
- `public/assets/props/combat/cb_pig_valkyrie_cast.png`
- `public/assets/props/combat/cb_pig_valkyrie_hurt.png`
- `public/assets/props/combat/cb_pig_valkyrie_idle.png`
- `public/assets/props/combat/cb_pig_valkyrie_ko.png`
- `public/assets/props/combat/cb_pig_valkyrie_victory.png`
- `public/assets/props/combat/cb_pig_vampire_attack.png`
- `public/assets/props/combat/cb_pig_vampire_cast.png`
- `public/assets/props/combat/cb_pig_vampire_hurt.png`
- `public/assets/props/combat/cb_pig_vampire_idle.png`
- `public/assets/props/combat/cb_pig_vampire_ko.png`
- `public/assets/props/combat/cb_pig_vampire_victory.png`
- `public/assets/props/enemy_abyss_kraken.png`
- `public/assets/props/enemy_ancient_guardian.png`
- `public/assets/props/enemy_bramble_boar.png`
- `public/assets/props/enemy_brine_wraith.png`
- `public/assets/props/enemy_cliff_hawk.png`
- `public/assets/props/enemy_coral_eel.png`
- `public/assets/props/enemy_dew_frog.png`
- `public/assets/props/enemy_drift_jelly.png`
- `public/assets/props/enemy_ember_fox.png`
- `public/assets/props/enemy_ember_idol.png`
- `public/assets/props/enemy_forest_wolf.png`
- `public/assets/props/enemy_gale_sparrow.png`
- `public/assets/props/enemy_lava_newt.png`
- `public/assets/props/enemy_magma_drake.png`
- `public/assets/props/enemy_magma_drake_p2.png`
- `public/assets/props/enemy_mimic.png`
- `public/assets/props/enemy_mimic_forest.png`
- `public/assets/props/enemy_mimic_mountain.png`
- `public/assets/props/enemy_mossling.png`
- `public/assets/props/enemy_old_treant.png`
- `public/assets/props/enemy_old_treant_p2.png`
- `public/assets/props/enemy_ore_golem.png`
- `public/assets/props/enemy_reef_crab.png`
- `public/assets/props/enemy_rock_beetle.png`
- `public/assets/props/enemy_rune_wisp.png`
- `public/assets/props/enemy_salt_gull.png`
- `public/assets/props/enemy_shadow_priest.png`
- `public/assets/props/enemy_shell_knight.png`
- `public/assets/props/enemy_snow_goat.png`
- `public/assets/props/enemy_stone_sentinel.png`
- `public/assets/props/enemy_thorn_sprout.png`
- `public/assets/props/enemy_thunder_ram.png`
- `public/assets/props/enemy_tide_wraith.png`
- `public/assets/props/enemy_wolf_alpha.png`
- `public/assets/props/fish_angelfish.png`
- `public/assets/props/fish_arowana.png`
- `public/assets/props/fish_betta.png`
- `public/assets/props/fish_betta_swim1.png`
- `public/assets/props/fish_betta_swim2.png`
- `public/assets/props/fish_betta_swim3.png`
- `public/assets/props/fish_blue_tang.png`
- `public/assets/props/fish_boxfish.png`
- `public/assets/props/fish_butterflyfish.png`
- `public/assets/props/fish_carp.png`
- `public/assets/props/fish_catfish.png`
- `public/assets/props/fish_clownfish.png`
- `public/assets/props/fish_discus.png`
- `public/assets/props/fish_dolphin.png`
- `public/assets/props/fish_dragon_koi.png`
- `public/assets/props/fish_glowfish.png`
- `public/assets/props/fish_goldfish.png`
- `public/assets/props/fish_gourami.png`
- `public/assets/props/fish_guppy.png`
- `public/assets/props/fish_jellyfish.png`
- `public/assets/props/fish_lanternfish.png`
- `public/assets/props/fish_lionfish.png`
- `public/assets/props/fish_loach.png`
- `public/assets/props/fish_manta.png`
- `public/assets/props/fish_molly.png`
- `public/assets/props/fish_moonfish.png`
- `public/assets/props/fish_neon_tetra.png`
- `public/assets/props/fish_octopus.png`
- `public/assets/props/fish_parrotfish.png`
- `public/assets/props/fish_perch.png`
- `public/assets/props/fish_pufferfish.png`
- `public/assets/props/fish_sea_turtle.png`
- `public/assets/props/fish_seahorse.png`
- `public/assets/props/guardian_bloom_sow.png`
- `public/assets/props/guardian_forge_crab.png`
- `public/assets/props/guardian_light_pig.png`
- `public/assets/props/guardian_metal_boar.png`
- `public/assets/props/guardian_octopus.png`
- `public/assets/props/guardian_thunder_pig.png`
- `public/assets/props/guardian_turtle.png`
- `public/assets/props/guardian_void_jelly.png`
- `public/assets/props/guardian_whale.png`
- `public/assets/props/prop_animal_duck.png`
- `public/assets/props/prop_animal_hen_brown.png`
- `public/assets/props/prop_animal_hen_cream.png`
- `public/assets/props/prop_animal_hen_white.png`
- `public/assets/props/prop_animal_llama.png`
- `public/assets/props/prop_animal_pig_a.png`
- `public/assets/props/prop_animal_pig_b.png`
- `public/assets/props/prop_animal_pig_c.png`
- `public/assets/props/prop_animal_pig_d.png`
- `public/assets/props/prop_animal_sheep.png`
- `public/assets/props/prop_butterfly_azure.png`
- `public/assets/props/prop_butterfly_blue.png`
- `public/assets/props/prop_butterfly_orange.png`
- `public/assets/props/prop_butterfly_red.png`
- `public/assets/props/prop_butterfly_violet.png`
- `public/assets/props/prop_butterfly_white.png`
- `public/assets/props/prop_cloud_bird.png`
- `public/assets/props/prop_cloud_caterpillar_a.png`
- `public/assets/props/prop_cloud_caterpillar_b.png`
- `public/assets/props/prop_cloud_caterpillar_caught.png`
- `public/assets/props/prop_cloud_caterpillar_perch.png`
- `public/assets/props/prop_drone_cloud.png`
- `public/assets/props/prop_drone_garden.png`
- `public/assets/props/prop_npc_alchemist.png`
- `public/assets/props/rig/enemy_ancient_guardian/rig_enemy_ancient_guardian_skin.png`
- `public/assets/props/rig/enemy_ancient_guardian/rig_enemy_ancient_guardian_skin_attack.png`
- `public/assets/props/rig/enemy_ancient_guardian/rig_enemy_ancient_guardian_skin_cast.png`
- `public/assets/props/rig/enemy_ancient_guardian/rig_enemy_ancient_guardian_skin_hurt.png`
- `public/assets/props/rig/enemy_ancient_guardian/rig_enemy_ancient_guardian_skin_ko.png`
- `public/assets/props/rig/enemy_ancient_guardian/rig_enemy_ancient_guardian_skin_victory.png`
- `public/assets/props/rig/enemy_ancient_guardian/rig_enemy_ancient_guardian_skin_windup.png`
- `public/assets/props/rig/enemy_bramble_boar/rig_enemy_bramble_boar_skin.png`
- `public/assets/props/rig/enemy_bramble_boar/rig_enemy_bramble_boar_skin_attack.png`
- `public/assets/props/rig/enemy_bramble_boar/rig_enemy_bramble_boar_skin_cast.png`
- `public/assets/props/rig/enemy_bramble_boar/rig_enemy_bramble_boar_skin_hurt.png`
- `public/assets/props/rig/enemy_bramble_boar/rig_enemy_bramble_boar_skin_ko.png`
- `public/assets/props/rig/enemy_bramble_boar/rig_enemy_bramble_boar_skin_victory.png`
- `public/assets/props/rig/enemy_cliff_hawk/rig_enemy_cliff_hawk_skin.png`
- `public/assets/props/rig/enemy_cliff_hawk/rig_enemy_cliff_hawk_skin_attack.png`
- `public/assets/props/rig/enemy_cliff_hawk/rig_enemy_cliff_hawk_skin_cast.png`
- `public/assets/props/rig/enemy_cliff_hawk/rig_enemy_cliff_hawk_skin_hurt.png`
- `public/assets/props/rig/enemy_cliff_hawk/rig_enemy_cliff_hawk_skin_ko.png`
- `public/assets/props/rig/enemy_cliff_hawk/rig_enemy_cliff_hawk_skin_move1.png`
- `public/assets/props/rig/enemy_cliff_hawk/rig_enemy_cliff_hawk_skin_move2.png`
- `public/assets/props/rig/enemy_cliff_hawk/rig_enemy_cliff_hawk_skin_move3.png`
- `public/assets/props/rig/enemy_cliff_hawk/rig_enemy_cliff_hawk_skin_victory.png`
- `public/assets/props/rig/enemy_dew_frog/rig_enemy_dew_frog_skin.png`
- `public/assets/props/rig/enemy_dew_frog/rig_enemy_dew_frog_skin_attack.png`
- `public/assets/props/rig/enemy_dew_frog/rig_enemy_dew_frog_skin_cast.png`
- `public/assets/props/rig/enemy_dew_frog/rig_enemy_dew_frog_skin_hurt.png`
- `public/assets/props/rig/enemy_dew_frog/rig_enemy_dew_frog_skin_ko.png`
- `public/assets/props/rig/enemy_dew_frog/rig_enemy_dew_frog_skin_victory.png`
- `public/assets/props/rig/enemy_ember_fox/rig_enemy_ember_fox_skin.png`
- `public/assets/props/rig/enemy_ember_fox/rig_enemy_ember_fox_skin_attack.png`
- `public/assets/props/rig/enemy_ember_fox/rig_enemy_ember_fox_skin_cast.png`
- `public/assets/props/rig/enemy_ember_fox/rig_enemy_ember_fox_skin_hurt.png`
- `public/assets/props/rig/enemy_ember_fox/rig_enemy_ember_fox_skin_ko.png`
- `public/assets/props/rig/enemy_ember_fox/rig_enemy_ember_fox_skin_victory.png`
- `public/assets/props/rig/enemy_ember_idol/rig_enemy_ember_idol_skin.png`
- `public/assets/props/rig/enemy_ember_idol/rig_enemy_ember_idol_skin_attack.png`
- `public/assets/props/rig/enemy_ember_idol/rig_enemy_ember_idol_skin_cast.png`
- `public/assets/props/rig/enemy_ember_idol/rig_enemy_ember_idol_skin_hurt.png`
- `public/assets/props/rig/enemy_ember_idol/rig_enemy_ember_idol_skin_ko.png`
- `public/assets/props/rig/enemy_ember_idol/rig_enemy_ember_idol_skin_victory.png`
- `public/assets/props/rig/enemy_forest_wolf/rig_enemy_forest_wolf_skin.png`
- `public/assets/props/rig/enemy_forest_wolf/rig_enemy_forest_wolf_skin_attack.png`
- `public/assets/props/rig/enemy_forest_wolf/rig_enemy_forest_wolf_skin_cast.png`
- `public/assets/props/rig/enemy_forest_wolf/rig_enemy_forest_wolf_skin_hurt.png`
- `public/assets/props/rig/enemy_forest_wolf/rig_enemy_forest_wolf_skin_ko.png`
- `public/assets/props/rig/enemy_forest_wolf/rig_enemy_forest_wolf_skin_victory.png`
- `public/assets/props/rig/enemy_gale_sparrow/rig_enemy_gale_sparrow_skin.png`
- `public/assets/props/rig/enemy_gale_sparrow/rig_enemy_gale_sparrow_skin_attack.png`
- `public/assets/props/rig/enemy_gale_sparrow/rig_enemy_gale_sparrow_skin_cast.png`
- `public/assets/props/rig/enemy_gale_sparrow/rig_enemy_gale_sparrow_skin_hurt.png`
- `public/assets/props/rig/enemy_gale_sparrow/rig_enemy_gale_sparrow_skin_ko.png`
- `public/assets/props/rig/enemy_gale_sparrow/rig_enemy_gale_sparrow_skin_victory.png`
- `public/assets/props/rig/enemy_lava_newt/rig_enemy_lava_newt_skin.png`
- `public/assets/props/rig/enemy_lava_newt/rig_enemy_lava_newt_skin_attack.png`
- `public/assets/props/rig/enemy_lava_newt/rig_enemy_lava_newt_skin_cast.png`
- `public/assets/props/rig/enemy_lava_newt/rig_enemy_lava_newt_skin_hurt.png`
- `public/assets/props/rig/enemy_lava_newt/rig_enemy_lava_newt_skin_ko.png`
- `public/assets/props/rig/enemy_lava_newt/rig_enemy_lava_newt_skin_victory.png`
- `public/assets/props/rig/enemy_magma_drake/rig_enemy_magma_drake_skin.png`
- `public/assets/props/rig/enemy_magma_drake/rig_enemy_magma_drake_skin_attack.png`
- `public/assets/props/rig/enemy_magma_drake/rig_enemy_magma_drake_skin_cast.png`
- `public/assets/props/rig/enemy_magma_drake/rig_enemy_magma_drake_skin_hurt.png`
- `public/assets/props/rig/enemy_magma_drake/rig_enemy_magma_drake_skin_ko.png`
- `public/assets/props/rig/enemy_magma_drake/rig_enemy_magma_drake_skin_victory.png`
- `public/assets/props/rig/enemy_magma_drake_p2/rig_enemy_magma_drake_p2_skin.png`
- `public/assets/props/rig/enemy_magma_drake_p2/rig_enemy_magma_drake_p2_skin_attack.png`
- `public/assets/props/rig/enemy_magma_drake_p2/rig_enemy_magma_drake_p2_skin_cast.png`
- `public/assets/props/rig/enemy_magma_drake_p2/rig_enemy_magma_drake_p2_skin_hurt.png`
- `public/assets/props/rig/enemy_magma_drake_p2/rig_enemy_magma_drake_p2_skin_ko.png`
- `public/assets/props/rig/enemy_magma_drake_p2/rig_enemy_magma_drake_p2_skin_victory.png`
- `public/assets/props/rig/enemy_mimic_forest/rig_enemy_mimic_forest_skin.png`
- `public/assets/props/rig/enemy_mimic_forest/rig_enemy_mimic_forest_skin_attack.png`
- `public/assets/props/rig/enemy_mimic_forest/rig_enemy_mimic_forest_skin_cast.png`
- `public/assets/props/rig/enemy_mimic_forest/rig_enemy_mimic_forest_skin_hurt.png`
- `public/assets/props/rig/enemy_mimic_forest/rig_enemy_mimic_forest_skin_ko.png`
- `public/assets/props/rig/enemy_mimic_forest/rig_enemy_mimic_forest_skin_victory.png`
- `public/assets/props/rig/enemy_mimic_mountain/rig_enemy_mimic_mountain_skin.png`
- `public/assets/props/rig/enemy_mimic_mountain/rig_enemy_mimic_mountain_skin_attack.png`
- `public/assets/props/rig/enemy_mimic_mountain/rig_enemy_mimic_mountain_skin_cast.png`
- `public/assets/props/rig/enemy_mimic_mountain/rig_enemy_mimic_mountain_skin_hurt.png`
- `public/assets/props/rig/enemy_mimic_mountain/rig_enemy_mimic_mountain_skin_ko.png`
- `public/assets/props/rig/enemy_mimic_mountain/rig_enemy_mimic_mountain_skin_victory.png`
- `public/assets/props/rig/enemy_mossling/rig_enemy_mossling_skin.png`
- `public/assets/props/rig/enemy_mossling/rig_enemy_mossling_skin_attack.png`
- `public/assets/props/rig/enemy_mossling/rig_enemy_mossling_skin_cast.png`
- `public/assets/props/rig/enemy_mossling/rig_enemy_mossling_skin_hurt.png`
- `public/assets/props/rig/enemy_mossling/rig_enemy_mossling_skin_ko.png`
- `public/assets/props/rig/enemy_mossling/rig_enemy_mossling_skin_victory.png`
- `public/assets/props/rig/enemy_old_treant/rig_enemy_old_treant_skin.png`
- `public/assets/props/rig/enemy_old_treant/rig_enemy_old_treant_skin_attack.png`
- `public/assets/props/rig/enemy_old_treant/rig_enemy_old_treant_skin_cast.png`
- `public/assets/props/rig/enemy_old_treant/rig_enemy_old_treant_skin_hurt.png`
- `public/assets/props/rig/enemy_old_treant/rig_enemy_old_treant_skin_ko.png`
- `public/assets/props/rig/enemy_old_treant/rig_enemy_old_treant_skin_victory.png`
- `public/assets/props/rig/enemy_old_treant_p2/rig_enemy_old_treant_p2_skin.png`
- `public/assets/props/rig/enemy_old_treant_p2/rig_enemy_old_treant_p2_skin_attack.png`
- `public/assets/props/rig/enemy_old_treant_p2/rig_enemy_old_treant_p2_skin_cast.png`
- `public/assets/props/rig/enemy_old_treant_p2/rig_enemy_old_treant_p2_skin_hurt.png`
- `public/assets/props/rig/enemy_old_treant_p2/rig_enemy_old_treant_p2_skin_ko.png`
- `public/assets/props/rig/enemy_old_treant_p2/rig_enemy_old_treant_p2_skin_victory.png`
- `public/assets/props/rig/enemy_ore_golem/rig_enemy_ore_golem_skin.png`
- `public/assets/props/rig/enemy_ore_golem/rig_enemy_ore_golem_skin_attack.png`
- `public/assets/props/rig/enemy_ore_golem/rig_enemy_ore_golem_skin_cast.png`
- `public/assets/props/rig/enemy_ore_golem/rig_enemy_ore_golem_skin_hurt.png`
- `public/assets/props/rig/enemy_ore_golem/rig_enemy_ore_golem_skin_ko.png`
- `public/assets/props/rig/enemy_ore_golem/rig_enemy_ore_golem_skin_victory.png`
- `public/assets/props/rig/enemy_rock_beetle/rig_enemy_rock_beetle_skin.png`
- `public/assets/props/rig/enemy_rock_beetle/rig_enemy_rock_beetle_skin_attack.png`
- `public/assets/props/rig/enemy_rock_beetle/rig_enemy_rock_beetle_skin_cast.png`
- `public/assets/props/rig/enemy_rock_beetle/rig_enemy_rock_beetle_skin_hurt.png`
- `public/assets/props/rig/enemy_rock_beetle/rig_enemy_rock_beetle_skin_ko.png`
- `public/assets/props/rig/enemy_rock_beetle/rig_enemy_rock_beetle_skin_victory.png`
- `public/assets/props/rig/enemy_rune_wisp/rig_enemy_rune_wisp_skin.png`
- `public/assets/props/rig/enemy_rune_wisp/rig_enemy_rune_wisp_skin_attack.png`
- `public/assets/props/rig/enemy_rune_wisp/rig_enemy_rune_wisp_skin_cast.png`
- `public/assets/props/rig/enemy_rune_wisp/rig_enemy_rune_wisp_skin_hurt.png`
- `public/assets/props/rig/enemy_rune_wisp/rig_enemy_rune_wisp_skin_ko.png`
- `public/assets/props/rig/enemy_rune_wisp/rig_enemy_rune_wisp_skin_victory.png`
- `public/assets/props/rig/enemy_shadow_priest/rig_enemy_shadow_priest_skin.png`
- `public/assets/props/rig/enemy_shadow_priest/rig_enemy_shadow_priest_skin_attack.png`
- `public/assets/props/rig/enemy_shadow_priest/rig_enemy_shadow_priest_skin_cast.png`
- `public/assets/props/rig/enemy_shadow_priest/rig_enemy_shadow_priest_skin_hurt.png`
- `public/assets/props/rig/enemy_shadow_priest/rig_enemy_shadow_priest_skin_ko.png`
- `public/assets/props/rig/enemy_shadow_priest/rig_enemy_shadow_priest_skin_victory.png`
- `public/assets/props/rig/enemy_snow_goat/rig_enemy_snow_goat_skin.png`
- `public/assets/props/rig/enemy_snow_goat/rig_enemy_snow_goat_skin_attack.png`
- `public/assets/props/rig/enemy_snow_goat/rig_enemy_snow_goat_skin_cast.png`
- `public/assets/props/rig/enemy_snow_goat/rig_enemy_snow_goat_skin_hurt.png`
- `public/assets/props/rig/enemy_snow_goat/rig_enemy_snow_goat_skin_ko.png`
- `public/assets/props/rig/enemy_snow_goat/rig_enemy_snow_goat_skin_victory.png`
- `public/assets/props/rig/enemy_stone_sentinel/rig_enemy_stone_sentinel_skin.png`
- `public/assets/props/rig/enemy_stone_sentinel/rig_enemy_stone_sentinel_skin_attack.png`
- `public/assets/props/rig/enemy_stone_sentinel/rig_enemy_stone_sentinel_skin_cast.png`
- `public/assets/props/rig/enemy_stone_sentinel/rig_enemy_stone_sentinel_skin_hurt.png`
- `public/assets/props/rig/enemy_stone_sentinel/rig_enemy_stone_sentinel_skin_ko.png`
- `public/assets/props/rig/enemy_stone_sentinel/rig_enemy_stone_sentinel_skin_victory.png`
- `public/assets/props/rig/enemy_thorn_sprout/rig_enemy_thorn_sprout_skin.png`
- `public/assets/props/rig/enemy_thorn_sprout/rig_enemy_thorn_sprout_skin_attack.png`
- `public/assets/props/rig/enemy_thorn_sprout/rig_enemy_thorn_sprout_skin_cast.png`
- `public/assets/props/rig/enemy_thorn_sprout/rig_enemy_thorn_sprout_skin_hurt.png`
- `public/assets/props/rig/enemy_thorn_sprout/rig_enemy_thorn_sprout_skin_ko.png`
- `public/assets/props/rig/enemy_thorn_sprout/rig_enemy_thorn_sprout_skin_victory.png`
- `public/assets/props/rig/enemy_thunder_ram/rig_enemy_thunder_ram_skin.png`
- `public/assets/props/rig/enemy_thunder_ram/rig_enemy_thunder_ram_skin_attack.png`
- `public/assets/props/rig/enemy_thunder_ram/rig_enemy_thunder_ram_skin_cast.png`
- `public/assets/props/rig/enemy_thunder_ram/rig_enemy_thunder_ram_skin_hurt.png`
- `public/assets/props/rig/enemy_thunder_ram/rig_enemy_thunder_ram_skin_ko.png`
- `public/assets/props/rig/enemy_thunder_ram/rig_enemy_thunder_ram_skin_victory.png`
- `public/assets/props/rig/enemy_tide_wraith/rig_enemy_tide_wraith_skin.png`
- `public/assets/props/rig/enemy_tide_wraith/rig_enemy_tide_wraith_skin_attack.png`
- `public/assets/props/rig/enemy_tide_wraith/rig_enemy_tide_wraith_skin_cast.png`
- `public/assets/props/rig/enemy_tide_wraith/rig_enemy_tide_wraith_skin_hurt.png`
- `public/assets/props/rig/enemy_tide_wraith/rig_enemy_tide_wraith_skin_ko.png`
- `public/assets/props/rig/enemy_tide_wraith/rig_enemy_tide_wraith_skin_victory.png`
- `public/assets/props/rig/enemy_wolf_alpha/rig_enemy_wolf_alpha_skin.png`
- `public/assets/props/rig/enemy_wolf_alpha/rig_enemy_wolf_alpha_skin_attack.png`
- `public/assets/props/rig/enemy_wolf_alpha/rig_enemy_wolf_alpha_skin_cast.png`
- `public/assets/props/rig/enemy_wolf_alpha/rig_enemy_wolf_alpha_skin_hurt.png`
- `public/assets/props/rig/enemy_wolf_alpha/rig_enemy_wolf_alpha_skin_ko.png`
- `public/assets/props/rig/enemy_wolf_alpha/rig_enemy_wolf_alpha_skin_victory.png`
- `public/assets/props/rig/fish_betta/rig_fish_betta_skin.png`
- `public/assets/props/rig/fish_betta/rig_fish_betta_skin_attack.png`
- `public/assets/props/rig/fish_betta/rig_fish_betta_skin_cast.png`
- `public/assets/props/rig/fish_betta/rig_fish_betta_skin_hurt.png`
- `public/assets/props/rig/fish_betta/rig_fish_betta_skin_ko.png`
- `public/assets/props/rig/fish_betta/rig_fish_betta_skin_move1.png`
- `public/assets/props/rig/fish_betta/rig_fish_betta_skin_move2.png`
- `public/assets/props/rig/fish_betta/rig_fish_betta_skin_move3.png`
- `public/assets/props/rig/fish_betta/rig_fish_betta_skin_victory.png`
- `public/assets/props/rig/fish_pufferfish/rig_fish_pufferfish_skin.png`
- `public/assets/props/rig/fish_pufferfish/rig_fish_pufferfish_skin_attack.png`
- `public/assets/props/rig/fish_pufferfish/rig_fish_pufferfish_skin_cast.png`
- `public/assets/props/rig/fish_pufferfish/rig_fish_pufferfish_skin_hurt.png`
- `public/assets/props/rig/fish_pufferfish/rig_fish_pufferfish_skin_ko.png`
- `public/assets/props/rig/fish_pufferfish/rig_fish_pufferfish_skin_victory.png`
- `public/assets/props/rig/octopus/rig_octopus_eyes_angry.png`
- `public/assets/props/rig/octopus/rig_octopus_eyes_closed.png`
- `public/assets/props/rig/octopus/rig_octopus_eyes_dizzy.png`
- `public/assets/props/rig/octopus/rig_octopus_eyes_half.png`
- `public/assets/props/rig/octopus/rig_octopus_eyes_happy.png`
- `public/assets/props/rig/octopus/rig_octopus_eyes_hurt.png`
- `public/assets/props/rig/octopus/rig_octopus_eyes_open.png`
- `public/assets/props/rig/octopus/rig_octopus_mouth_cry.png`
- `public/assets/props/rig/octopus/rig_octopus_mouth_grit.png`
- `public/assets/props/rig/octopus/rig_octopus_mouth_neutral.png`
- `public/assets/props/rig/octopus/rig_octopus_mouth_open.png`
- `public/assets/props/rig/octopus/rig_octopus_mouth_smile.png`
- `public/assets/props/rig/octopus/rig_octopus_skin.png`
- `public/assets/props/rig/pig_boar/rig_pig_boar_skin.png`
- `public/assets/props/rig/pig_boar/rig_pig_boar_skin_attack.png`
- `public/assets/props/rig/pig_boar/rig_pig_boar_skin_cast.png`
- `public/assets/props/rig/pig_boar/rig_pig_boar_skin_hurt.png`
- `public/assets/props/rig/pig_boar/rig_pig_boar_skin_ko.png`
- `public/assets/props/rig/pig_boar/rig_pig_boar_skin_victory.png`
- `public/assets/props/rig/pig_crystal/rig_pig_crystal_skin.png`
- `public/assets/props/rig/pig_crystal/rig_pig_crystal_skin_attack.png`
- `public/assets/props/rig/pig_crystal/rig_pig_crystal_skin_cast.png`
- `public/assets/props/rig/pig_crystal/rig_pig_crystal_skin_hurt.png`
- `public/assets/props/rig/pig_crystal/rig_pig_crystal_skin_ko.png`
- `public/assets/props/rig/pig_crystal/rig_pig_crystal_skin_victory.png`
- `public/assets/props/rig/pig_dragon/rig_pig_dragon_skin.png`
- `public/assets/props/rig/pig_dragon/rig_pig_dragon_skin_attack.png`
- `public/assets/props/rig/pig_dragon/rig_pig_dragon_skin_cast.png`
- `public/assets/props/rig/pig_dragon/rig_pig_dragon_skin_hurt.png`
- `public/assets/props/rig/pig_dragon/rig_pig_dragon_skin_ko.png`
- `public/assets/props/rig/pig_dragon/rig_pig_dragon_skin_victory.png`
- `public/assets/props/rig/pig_galaxy/rig_pig_galaxy_skin.png`
- `public/assets/props/rig/pig_galaxy/rig_pig_galaxy_skin_attack.png`
- `public/assets/props/rig/pig_galaxy/rig_pig_galaxy_skin_cast.png`
- `public/assets/props/rig/pig_galaxy/rig_pig_galaxy_skin_hurt.png`
- `public/assets/props/rig/pig_galaxy/rig_pig_galaxy_skin_ko.png`
- `public/assets/props/rig/pig_galaxy/rig_pig_galaxy_skin_victory.png`
- `public/assets/props/rig/pig_hedgehog/rig_pig_hedgehog_skin.png`
- `public/assets/props/rig/pig_hedgehog/rig_pig_hedgehog_skin_attack.png`
- `public/assets/props/rig/pig_hedgehog/rig_pig_hedgehog_skin_cast.png`
- `public/assets/props/rig/pig_hedgehog/rig_pig_hedgehog_skin_hurt.png`
- `public/assets/props/rig/pig_hedgehog/rig_pig_hedgehog_skin_ko.png`
- `public/assets/props/rig/pig_hedgehog/rig_pig_hedgehog_skin_victory.png`
- `public/assets/props/rig/pig_knight/rig_pig_knight_skin.png`
- `public/assets/props/rig/pig_knight/rig_pig_knight_skin_attack.png`
- `public/assets/props/rig/pig_knight/rig_pig_knight_skin_cast.png`
- `public/assets/props/rig/pig_knight/rig_pig_knight_skin_hurt.png`
- `public/assets/props/rig/pig_knight/rig_pig_knight_skin_ko.png`
- `public/assets/props/rig/pig_knight/rig_pig_knight_skin_victory.png`
- `public/assets/props/rig/pig_ninja/rig_pig_ninja_skin.png`
- `public/assets/props/rig/pig_ninja/rig_pig_ninja_skin_attack.png`
- `public/assets/props/rig/pig_ninja/rig_pig_ninja_skin_cast.png`
- `public/assets/props/rig/pig_ninja/rig_pig_ninja_skin_hurt.png`
- `public/assets/props/rig/pig_ninja/rig_pig_ninja_skin_ko.png`
- `public/assets/props/rig/pig_ninja/rig_pig_ninja_skin_victory.png`
- `public/assets/props/rig/pig_phoenix/rig_pig_phoenix_skin.png`
- `public/assets/props/rig/pig_phoenix/rig_pig_phoenix_skin_attack.png`
- `public/assets/props/rig/pig_phoenix/rig_pig_phoenix_skin_cast.png`
- `public/assets/props/rig/pig_phoenix/rig_pig_phoenix_skin_hurt.png`
- `public/assets/props/rig/pig_phoenix/rig_pig_phoenix_skin_ko.png`
- `public/assets/props/rig/pig_phoenix/rig_pig_phoenix_skin_victory.png`
- `public/assets/props/rig/pig_pirate/rig_pig_pirate_skin.png`
- `public/assets/props/rig/pig_pirate/rig_pig_pirate_skin_attack.png`
- `public/assets/props/rig/pig_pirate/rig_pig_pirate_skin_cast.png`
- `public/assets/props/rig/pig_pirate/rig_pig_pirate_skin_hurt.png`
- `public/assets/props/rig/pig_pirate/rig_pig_pirate_skin_ko.png`
- `public/assets/props/rig/pig_pirate/rig_pig_pirate_skin_victory.png`
- `public/assets/props/rig/pig_poseidon/rig_pig_poseidon_skin.png`
- `public/assets/props/rig/pig_poseidon/rig_pig_poseidon_skin_attack.png`
- `public/assets/props/rig/pig_poseidon/rig_pig_poseidon_skin_cast.png`
- `public/assets/props/rig/pig_poseidon/rig_pig_poseidon_skin_hurt.png`
- `public/assets/props/rig/pig_poseidon/rig_pig_poseidon_skin_ko.png`
- `public/assets/props/rig/pig_poseidon/rig_pig_poseidon_skin_victory.png`
- `public/assets/props/rig/pig_robot/rig_pig_robot_skin.png`
- `public/assets/props/rig/pig_robot/rig_pig_robot_skin_attack.png`
- `public/assets/props/rig/pig_robot/rig_pig_robot_skin_cast.png`
- `public/assets/props/rig/pig_robot/rig_pig_robot_skin_hurt.png`
- `public/assets/props/rig/pig_robot/rig_pig_robot_skin_ko.png`
- `public/assets/props/rig/pig_robot/rig_pig_robot_skin_victory.png`
- `public/assets/props/rig/pig_samurai/rig_pig_samurai_skin.png`
- `public/assets/props/rig/pig_samurai/rig_pig_samurai_skin_attack.png`
- `public/assets/props/rig/pig_samurai/rig_pig_samurai_skin_cast.png`
- `public/assets/props/rig/pig_samurai/rig_pig_samurai_skin_hurt.png`
- `public/assets/props/rig/pig_samurai/rig_pig_samurai_skin_ko.png`
- `public/assets/props/rig/pig_samurai/rig_pig_samurai_skin_victory.png`
- `public/assets/props/rig/pig_sunflower/rig_pig_sunflower_skin.png`
- `public/assets/props/rig/pig_sunflower/rig_pig_sunflower_skin_attack.png`
- `public/assets/props/rig/pig_sunflower/rig_pig_sunflower_skin_cast.png`
- `public/assets/props/rig/pig_sunflower/rig_pig_sunflower_skin_hurt.png`
- `public/assets/props/rig/pig_sunflower/rig_pig_sunflower_skin_ko.png`
- `public/assets/props/rig/pig_sunflower/rig_pig_sunflower_skin_victory.png`
- `public/assets/props/rig/pig_thienlong/rig_pig_thienlong_skin.png`
- `public/assets/props/rig/pig_thienlong/rig_pig_thienlong_skin_attack.png`
- `public/assets/props/rig/pig_thienlong/rig_pig_thienlong_skin_cast.png`
- `public/assets/props/rig/pig_thienlong/rig_pig_thienlong_skin_hurt.png`
- `public/assets/props/rig/pig_thienlong/rig_pig_thienlong_skin_ko.png`
- `public/assets/props/rig/pig_thienlong/rig_pig_thienlong_skin_victory.png`
- `public/assets/props/rig/pig_thienlong/rig_pig_thienlong_skin_windup.png`
- `public/assets/props/rig/pig_tiger/rig_pig_tiger_skin.png`
- `public/assets/props/rig/pig_tiger/rig_pig_tiger_skin_attack.png`
- `public/assets/props/rig/pig_tiger/rig_pig_tiger_skin_cast.png`
- `public/assets/props/rig/pig_tiger/rig_pig_tiger_skin_hurt.png`
- `public/assets/props/rig/pig_tiger/rig_pig_tiger_skin_ko.png`
- `public/assets/props/rig/pig_tiger/rig_pig_tiger_skin_victory.png`
- `public/assets/props/rig/pig_turtle/rig_pig_turtle_skin.png`
- `public/assets/props/rig/pig_turtle/rig_pig_turtle_skin_attack.png`
- `public/assets/props/rig/pig_turtle/rig_pig_turtle_skin_cast.png`
- `public/assets/props/rig/pig_turtle/rig_pig_turtle_skin_hurt.png`
- `public/assets/props/rig/pig_turtle/rig_pig_turtle_skin_ko.png`
- `public/assets/props/rig/pig_turtle/rig_pig_turtle_skin_victory.png`
- `public/assets/props/rig/pig_unicorn/rig_pig_unicorn_skin.png`
- `public/assets/props/rig/pig_unicorn/rig_pig_unicorn_skin_attack.png`
- `public/assets/props/rig/pig_unicorn/rig_pig_unicorn_skin_cast.png`
- `public/assets/props/rig/pig_unicorn/rig_pig_unicorn_skin_hurt.png`
- `public/assets/props/rig/pig_unicorn/rig_pig_unicorn_skin_ko.png`
- `public/assets/props/rig/pig_unicorn/rig_pig_unicorn_skin_victory.png`
- `public/assets/props/rig/pig_valkyrie/rig_pig_valkyrie_skin.png`
- `public/assets/props/rig/pig_valkyrie/rig_pig_valkyrie_skin_attack.png`
- `public/assets/props/rig/pig_valkyrie/rig_pig_valkyrie_skin_cast.png`
- `public/assets/props/rig/pig_valkyrie/rig_pig_valkyrie_skin_hurt.png`
- `public/assets/props/rig/pig_valkyrie/rig_pig_valkyrie_skin_ko.png`
- `public/assets/props/rig/pig_valkyrie/rig_pig_valkyrie_skin_victory.png`
- `public/assets/props/rig/pig_vampire/rig_pig_vampire_skin.png`
- `public/assets/props/rig/pig_vampire/rig_pig_vampire_skin_attack.png`
- `public/assets/props/rig/pig_vampire/rig_pig_vampire_skin_cast.png`
- `public/assets/props/rig/pig_vampire/rig_pig_vampire_skin_hurt.png`
- `public/assets/props/rig/pig_vampire/rig_pig_vampire_skin_ko.png`
- `public/assets/props/rig/pig_vampire/rig_pig_vampire_skin_victory.png`
- `src/areas/adventure/logic/actions/battle.ts`
- `src/areas/adventure/logic/actions/camp.ts`
- `src/areas/adventure/logic/actions/explore.ts`
- `src/areas/adventure/logic/actions/growth.ts`
- `src/areas/adventure/logic/actions/kit.ts`
- `src/areas/adventure/logic/actions/rift.ts`
- `src/areas/adventure/logic/actions/run.ts`
- `src/areas/adventure/logic/actions/secrets.ts`
- `src/areas/adventure/logic/actions/start.ts`
- `src/areas/adventure/logic/actions/sweep.ts`
- `src/areas/adventure/logic/actions/trip.ts`
- `src/areas/adventure/logic/actions/workshop.ts`
- `src/areas/adventure/logic/arena.ts`
- `src/areas/adventure/logic/art.ts`
- `src/areas/adventure/logic/battleSim.ts`
- `src/areas/adventure/logic/bonds.ts`
- `src/areas/adventure/logic/config/content.ts`
- `src/areas/adventure/logic/encounter.ts`
- `src/areas/adventure/logic/events.ts`
- `src/areas/adventure/logic/fighters.ts`
- `src/areas/adventure/logic/foeSizes.ts`
- `src/areas/adventure/logic/foes.ts`
- `src/areas/adventure/logic/fog.ts`
- `src/areas/adventure/logic/mapGraph.ts`
- `src/areas/adventure/logic/maps.ts`
- `src/areas/adventure/logic/migrations.ts`
- `src/areas/adventure/logic/progress.ts`
- `src/areas/adventure/logic/rewind.ts`
- `src/areas/adventure/logic/rift.ts`
- `src/areas/adventure/logic/save/lens.ts`
- `src/areas/adventure/logic/scenery.ts`
- `src/areas/adventure/logic/simulate.ts`
- `src/areas/adventure/logic/state.ts`
- `src/areas/adventure/logic/suggest.ts`
- `src/areas/adventure/logic/summary.ts`
- `src/areas/adventure/logic/touch.ts`
- `src/areas/adventure/logic/tree.ts`
- `src/areas/adventure/logic/variants.ts`
- `src/areas/adventure/logic/walkMotion.ts`
- `src/areas/adventure/logic/worldEvents.ts`
- `src/areas/adventure/scene/AdventureScene.ts`
- `src/areas/adventure/scene/battle/BattleScene.ts`
- `src/areas/adventure/scene/battle/battlePuppets.ts`
- `src/areas/adventure/scene/battle/battleUnits.ts`
- `src/areas/adventure/scene/battle/fxActs.ts`
- `src/areas/adventure/scene/battle/fxBursts.ts`
- `src/areas/adventure/scene/battle/fxCutin.ts`
- `src/areas/adventure/scene/battle/fxGhosts.ts`
- `src/areas/adventure/scene/battle/fxLines.ts`
- `src/areas/adventure/scene/battle/fxPlayer.ts`
- `src/areas/adventure/scene/battle/fxProps.ts`
- `src/areas/adventure/scene/battle/fxRibbon.ts`
- `src/areas/adventure/scene/battle/fxRipple.ts`
- `src/areas/adventure/scene/battle/fxStrokes.ts`
- `src/areas/adventure/scene/battle/fxTextures.ts`
- `src/areas/adventure/scene/battle/screenFx.ts`
- `src/areas/adventure/scene/battle/statusBadges.ts`
- `src/areas/adventure/scene/battle/stripTiming.ts`
- `src/areas/adventure/scene/battle/turnMarker.ts`
- `src/areas/adventure/scene/battle/vfx3d/atlas.ts`
- `src/areas/adventure/scene/battle/vfx3d/boonParts.ts`
- `src/areas/adventure/scene/battle/vfx3d/boonSpecial.ts`
- `src/areas/adventure/scene/battle/vfx3d/boonTeam.ts`
- `src/areas/adventure/scene/battle/vfx3d/boonUp.ts`
- `src/areas/adventure/scene/battle/vfx3d/classArea.ts`
- `src/areas/adventure/scene/battle/vfx3d/classCast.ts`
- `src/areas/adventure/scene/battle/vfx3d/classHit.ts`
- `src/areas/adventure/scene/battle/vfx3d/effectParts.ts`
- `src/areas/adventure/scene/battle/vfx3d/effects.ts`
- `src/areas/adventure/scene/battle/vfx3d/fireArea.ts`
- `src/areas/adventure/scene/battle/vfx3d/fireHits.ts`
- `src/areas/adventure/scene/battle/vfx3d/fireUlts.ts`
- `src/areas/adventure/scene/battle/vfx3d/flameParts.ts`
- `src/areas/adventure/scene/battle/vfx3d/frostFx.ts`
- `src/areas/adventure/scene/battle/vfx3d/fxKit.ts`
- `src/areas/adventure/scene/battle/vfx3d/glowExtra.ts`
- `src/areas/adventure/scene/battle/vfx3d/glowFx.ts`
- `src/areas/adventure/scene/battle/vfx3d/glowParts.ts`
- `src/areas/adventure/scene/battle/vfx3d/glsl.ts`
- `src/areas/adventure/scene/battle/vfx3d/guardFx.ts`
- `src/areas/adventure/scene/battle/vfx3d/guardTeam.ts`
- `src/areas/adventure/scene/battle/vfx3d/lines.ts`
- `src/areas/adventure/scene/battle/vfx3d/mendArea.ts`
- `src/areas/adventure/scene/battle/vfx3d/mendFx.ts`
- `src/areas/adventure/scene/battle/vfx3d/phoenixFx.ts`
- `src/areas/adventure/scene/battle/vfx3d/phoenixParts.ts`
- `src/areas/adventure/scene/battle/vfx3d/plantArea.ts`
- `src/areas/adventure/scene/battle/vfx3d/plantHits.ts`
- `src/areas/adventure/scene/battle/vfx3d/plantParts.ts`
- `src/areas/adventure/scene/battle/vfx3d/post3d.ts`
- `src/areas/adventure/scene/battle/vfx3d/quads.ts`
- `src/areas/adventure/scene/battle/vfx3d/riftExtra.ts`
- `src/areas/adventure/scene/battle/vfx3d/riftFx.ts`
- `src/areas/adventure/scene/battle/vfx3d/riftParts.ts`
- `src/areas/adventure/scene/battle/vfx3d/riftUlts.ts`
- `src/areas/adventure/scene/battle/vfx3d/shadeArea.ts`
- `src/areas/adventure/scene/battle/vfx3d/shadeFx.ts`
- `src/areas/adventure/scene/battle/vfx3d/shadeParts.ts`
- `src/areas/adventure/scene/battle/vfx3d/stage3d.ts`
- `src/areas/adventure/scene/battle/vfx3d/steelExtra.ts`
- `src/areas/adventure/scene/battle/vfx3d/steelFist.ts`
- `src/areas/adventure/scene/battle/vfx3d/steelFx.ts`
- `src/areas/adventure/scene/battle/vfx3d/steelParts.ts`
- `src/areas/adventure/scene/battle/vfx3d/steelUlt.ts`
- `src/areas/adventure/scene/battle/vfx3d/stoneExtra.ts`
- `src/areas/adventure/scene/battle/vfx3d/stoneFx.ts`
- `src/areas/adventure/scene/battle/vfx3d/stoneParts.ts`
- `src/areas/adventure/scene/battle/vfx3d/stoneSeal.ts`
- `src/areas/adventure/scene/battle/vfx3d/stormArea.ts`
- `src/areas/adventure/scene/battle/vfx3d/stormFx.ts`
- `src/areas/adventure/scene/battle/vfx3d/stormParts.ts`
- `src/areas/adventure/scene/battle/vfx3d/supportUlts.ts`
- `src/areas/adventure/scene/battle/vfx3d/tridentSea.ts`
- `src/areas/adventure/scene/battle/vfx3d/waterExtra.ts`
- `src/areas/adventure/scene/battle/vfx3d/waterFx.ts`
- `src/areas/adventure/scene/battle/vfx3d/waterParts.ts`
- `src/areas/adventure/scene/battleAmbient.ts`
- `src/areas/adventure/scene/battleAmbientRecipes.ts`
- `src/areas/adventure/scene/battleAmbientTextures.ts`
- `src/areas/adventure/scene/classicRenderer.ts`
- `src/areas/adventure/scene/coverUnder.ts`
- `src/areas/adventure/scene/decals.ts`
- `src/areas/adventure/scene/diorama/artKit.ts`
- `src/areas/adventure/scene/diorama/barriers.ts`
- `src/areas/adventure/scene/diorama/birds.ts`
- `src/areas/adventure/scene/diorama/blockers.ts`
- `src/areas/adventure/scene/diorama/burstDriver.ts`
- `src/areas/adventure/scene/diorama/bursts.ts`
- `src/areas/adventure/scene/diorama/canopyCover.ts`
- `src/areas/adventure/scene/diorama/cards.ts`
- `src/areas/adventure/scene/diorama/contracts.ts`
- `src/areas/adventure/scene/diorama/cracks.ts`
- `src/areas/adventure/scene/diorama/decks.ts`
- `src/areas/adventure/scene/diorama/details.ts`
- `src/areas/adventure/scene/diorama/devGridKey.ts`
- `src/areas/adventure/scene/diorama/dioramaOverlay.ts`
- `src/areas/adventure/scene/diorama/dioramaRenderer.ts`
- `src/areas/adventure/scene/diorama/dioramaView.ts`
- `src/areas/adventure/scene/diorama/disposeTextures.ts`
- `src/areas/adventure/scene/diorama/disposeTree.ts`
- `src/areas/adventure/scene/diorama/dressThings.ts`
- `src/areas/adventure/scene/diorama/dressTrees.ts`
- `src/areas/adventure/scene/diorama/dressing.ts`
- `src/areas/adventure/scene/diorama/extraArt.ts`
- `src/areas/adventure/scene/diorama/field.ts`
- `src/areas/adventure/scene/diorama/foes.ts`
- `src/areas/adventure/scene/diorama/followCam.ts`
- `src/areas/adventure/scene/diorama/geo/blockGrid.ts`
- `src/areas/adventure/scene/diorama/geo/canopyGeo.ts`
- `src/areas/adventure/scene/diorama/geo/canopyLayout.ts`
- `src/areas/adventure/scene/diorama/geo/coverFade.ts`
- `src/areas/adventure/scene/diorama/geo/dressGeo.ts`
- `src/areas/adventure/scene/diorama/geo/instances.ts`
- `src/areas/adventure/scene/diorama/geo/kit/bush.ts`
- `src/areas/adventure/scene/diorama/geo/kit/chest.ts`
- `src/areas/adventure/scene/diorama/geo/kit/crown.ts`
- `src/areas/adventure/scene/diorama/geo/kit/crownTones.ts`
- `src/areas/adventure/scene/diorama/geo/kit/puffs.ts`
- `src/areas/adventure/scene/diorama/geo/kit/rock.ts`
- `src/areas/adventure/scene/diorama/geo/kit/roots.ts`
- `src/areas/adventure/scene/diorama/geo/kit/shape.ts`
- `src/areas/adventure/scene/diorama/geo/kit/small.ts`
- `src/areas/adventure/scene/diorama/geo/kit/tree.ts`
- `src/areas/adventure/scene/diorama/geo/kit/variants.ts`
- `src/areas/adventure/scene/diorama/geo/kit/young.ts`
- `src/areas/adventure/scene/diorama/geo/light.ts`
- `src/areas/adventure/scene/diorama/geo/lilies.ts`
- `src/areas/adventure/scene/diorama/geo/outline.ts`
- `src/areas/adventure/scene/diorama/geo/overlap.ts`
- `src/areas/adventure/scene/diorama/geo/palette.ts`
- `src/areas/adventure/scene/diorama/geo/placeRules.ts`
- `src/areas/adventure/scene/diorama/geo/probe.ts`
- `src/areas/adventure/scene/diorama/geo/puffDepth.ts`
- `src/areas/adventure/scene/diorama/geo/puffShader.ts`
- `src/areas/adventure/scene/diorama/geo/toon.ts`
- `src/areas/adventure/scene/diorama/geo/wind.ts`
- `src/areas/adventure/scene/diorama/gpuProbe.ts`
- `src/areas/adventure/scene/diorama/ground.ts`
- `src/areas/adventure/scene/diorama/groundPaint.ts`
- `src/areas/adventure/scene/diorama/inkPool.ts`
- `src/areas/adventure/scene/diorama/kinds.ts`
- `src/areas/adventure/scene/diorama/landmarkGlow.ts`
- `src/areas/adventure/scene/diorama/life.ts`
- `src/areas/adventure/scene/diorama/look.ts`
- `src/areas/adventure/scene/diorama/marshLife.ts`
- `src/areas/adventure/scene/diorama/mist.ts`
- `src/areas/adventure/scene/diorama/mushrooms.ts`
- `src/areas/adventure/scene/diorama/noise.ts`
- `src/areas/adventure/scene/diorama/occlusionProbe.ts`
- `src/areas/adventure/scene/diorama/party.ts`
- `src/areas/adventure/scene/diorama/plateau.ts`
- `src/areas/adventure/scene/diorama/quality.ts`
- `src/areas/adventure/scene/diorama/spores.ts`
- `src/areas/adventure/scene/diorama/spriteEdge.ts`
- `src/areas/adventure/scene/diorama/spriteLight.ts`
- `src/areas/adventure/scene/diorama/sunShafts.ts`
- `src/areas/adventure/scene/diorama/textures.ts`
- `src/areas/adventure/scene/diorama/viewTypes.ts`
- `src/areas/adventure/scene/diorama/water.ts`
- `src/areas/adventure/scene/diorama/waterfall.ts`
- `src/areas/adventure/scene/foeMarks.ts`
- `src/areas/adventure/scene/foeTouch.ts`
- `src/areas/adventure/scene/mapCamera.ts`
- `src/areas/adventure/scene/mapCliffs.ts`
- `src/areas/adventure/scene/mapCorruption.ts`
- `src/areas/adventure/scene/mapCovers.ts`
- `src/areas/adventure/scene/mapDepth.ts`
- `src/areas/adventure/scene/mapDepthKit.ts`
- `src/areas/adventure/scene/mapGround.ts`
- `src/areas/adventure/scene/mapGroups.ts`
- `src/areas/adventure/scene/mapKit.ts`
- `src/areas/adventure/scene/mapLook.ts`
- `src/areas/adventure/scene/mapRenderer.ts`
- `src/areas/adventure/scene/mapScene.ts`
- `src/areas/adventure/scene/mapScenery.ts`
- `src/areas/adventure/scene/mapVfx.ts`
- `src/areas/adventure/scene/mapView.ts`
- `src/areas/adventure/scene/rendererSwitch.ts`
- `src/areas/adventure/scene/sceneState.ts`
- `src/areas/adventure/scene/secretFx.ts`
- `src/areas/adventure/scene/walker.ts`
- `src/areas/adventure/ui/battleCommand.ts`
- `src/areas/adventure/ui/battleDock.ts`
- `src/areas/adventure/ui/battleField.ts`
- `src/areas/adventure/ui/battleFloaters.ts`
- `src/areas/adventure/ui/battleFxView.ts`
- `src/areas/adventure/ui/battleHud.ts`
- `src/areas/adventure/ui/battleLog.ts`
- `src/areas/adventure/ui/battleMotion.ts`
- `src/areas/adventure/ui/battleMoves.ts`
- `src/areas/adventure/ui/battlePerf.ts`
- `src/areas/adventure/ui/battlePhase.ts`
- `src/areas/adventure/ui/battlePlan.ts`
- `src/areas/adventure/ui/battlePose.ts`
- `src/areas/adventure/ui/battleScript.ts`
- `src/areas/adventure/ui/battleStageVm.ts`
- `src/areas/adventure/ui/battleView.ts`
- `src/areas/adventure/ui/battleVm.ts`
- `src/areas/aquarium/scene/AquariumScene.ts`
- `src/areas/aquarium/scene/aquariumAmbience.ts`
- `src/areas/aquarium/scene/aquariumCare.ts`
- `src/areas/aquarium/scene/aquariumFx.ts`
- `src/areas/aquarium/scene/aquariumFxPlan.ts`
- `src/areas/aquarium/scene/aquariumFxTextures.ts`
- `src/areas/aquarium/scene/aquariumMoments.ts`
- `src/areas/aquarium/scene/aquariumPellets.ts`
- `src/areas/aquarium/scene/aquariumProps.ts`
- `src/areas/aquarium/scene/aquariumView.ts`
- `src/areas/aquarium/scene/aquariumWaterFx.ts`
- `src/areas/aquarium/scene/aquariumWeather.ts`
- `src/areas/aquarium/scene/fishBody.ts`
- `src/areas/aquarium/scene/fishSwim.ts`
- `src/areas/aquarium/scene/swimStyles.ts`
- `src/areas/aquarium/scene/turtlePaddleMotion.ts`
- `src/areas/aquarium/scene/turtlePaddleRig.ts`
- `src/areas/cloud/scene/CloudScene.ts`
- `src/areas/cloud/scene/cloudBird.ts`
- `src/areas/cloud/scene/cloudBuildings.ts`
- `src/areas/cloud/scene/cloudDrone.ts`
- `src/areas/cloud/scene/cloudFlowers.ts`
- `src/areas/cloud/scene/cloudFx.ts`
- `src/areas/cloud/scene/cloudTierBar.ts`
- `src/areas/cloud/scene/cloudView.ts`
- `src/areas/farm/scene/audio/AudioManager.ts`
- `src/areas/farm/scene/audio/audioPort.ts`
- `src/areas/farm/scene/audio/tapSound.ts`
- `src/areas/farm/scene/config/farmView.ts`
- `src/areas/farm/scene/config/feedback.ts`
- `src/areas/farm/scene/config/layout.ts`
- `src/areas/farm/scene/config/loadingScreen.ts`
- `src/areas/farm/scene/config/phaser.ts`
- `src/areas/farm/scene/config/seasonFx.ts`
- `src/areas/farm/scene/config/seasonFxTable.ts`
- `src/areas/farm/scene/config/seasonFxTableWarm.ts`
- `src/areas/farm/scene/farmView.ts`
- `src/areas/farm/scene/feedback/FeedbackDirector.ts`
- `src/areas/farm/scene/feedback/effects.ts`
- `src/areas/farm/scene/feedback/feedbackPlan.ts`
- `src/areas/farm/scene/feedback/feedbackTable.ts`
- `src/areas/farm/scene/feedback/toastText.ts`
- `src/areas/farm/scene/fx/DayNightDirector.ts`
- `src/areas/farm/scene/fx/PigLife.ts`
- `src/areas/farm/scene/fx/SceneEffects.ts`
- `src/areas/farm/scene/fx/SeasonDirector.ts`
- `src/areas/farm/scene/fx/SeasonFxLayer.ts`
- `src/areas/farm/scene/fx/ambient.ts`
- `src/areas/farm/scene/fx/burstPlayer.ts`
- `src/areas/farm/scene/fx/burstRecipes.ts`
- `src/areas/farm/scene/fx/burstTextures.ts`
- `src/areas/farm/scene/fx/pigAnimations.ts`
- `src/areas/farm/scene/fx/restPoses.ts`
- `src/areas/farm/scene/fx/seasonFxDepth.ts`
- `src/areas/farm/scene/fx/seasonFxRules.ts`
- `src/areas/farm/scene/fx/seasonFxShapes.ts`
- `src/areas/farm/scene/prefabs/Backdrop.ts`
- `src/areas/farm/scene/prefabs/DayNightLayer.ts`
- `src/areas/farm/scene/prefabs/FarmProps.ts`
- `src/areas/farm/scene/prefabs/GiftBoxes.ts`
- `src/areas/farm/scene/prefabs/LoadingScenery.ts`
- `src/areas/farm/scene/prefabs/LoadingScreen.ts`
- `src/areas/farm/scene/prefabs/Nameplates.ts`
- `src/areas/farm/scene/prefabs/NightSky.ts`
- `src/areas/farm/scene/prefabs/ObjectDecor.ts`
- `src/areas/farm/scene/prefabs/PigArt.ts`
- `src/areas/farm/scene/prefabs/PigMover.ts`
- `src/areas/farm/scene/prefabs/PigOverlays.ts`
- `src/areas/farm/scene/prefabs/PigSprite.ts`
- `src/areas/farm/scene/prefabs/SickTint.ts`
- `src/areas/farm/scene/prefabs/crowd.ts`
- `src/areas/farm/scene/prefabs/loadingIcons.ts`
- `src/areas/farm/scene/prefabs/pigEnv.ts`
- `src/areas/farm/scene/scenes/BootScene.ts`
- `src/areas/farm/scene/scenes/MainFarmScene.ts`
- `src/areas/farm/scene/scenes/PreloadScene.ts`
- `src/areas/farm/scene/scenes/farmPick.ts`
- `src/areas/farm/scene/state/brainWorld.ts`
- `src/areas/farm/scene/state/pigBrain.ts`
- `src/areas/farm/scene/state/pigVisualState.ts`
- `src/areas/farm/scene/state/seasonClock.ts`
- `src/areas/farm/scene/state/sleepCycle.ts`
- `src/areas/farm/scene/state/wander.ts`
- `src/areas/farm/scene/view/ambientMotion.ts`
- `src/areas/farm/scene/view/backdropPaint.ts`
- `src/areas/farm/scene/view/farmArt.ts`
- `src/areas/farm/scene/view/farmCamera.ts`
- `src/areas/farm/scene/view/giftPlacement.ts`
- `src/areas/farm/scene/view/nameplateLayout.ts`
- `src/areas/farm/scene/view/overlayLayout.ts`
- `src/areas/farm/scene/view/pigView.ts`
- `src/areas/farm/scene/view/sceneLayout.ts`
- `src/areas/farm/scene/view/skyPaint.ts`
- `src/areas/farm/scene/view/textureKeys.ts`
- `src/areas/garden/scene/GardenScene.ts`
- `src/areas/garden/scene/gardenDrone.ts`
- `src/areas/garden/scene/gardenField.ts`
- `src/areas/garden/scene/gardenFx.ts`
- `src/areas/garden/scene/gardenLife.ts`
- `src/areas/garden/scene/gardenSkin.ts`
- `src/areas/garden/scene/gardenView.ts`
- `src/areas/plaza/scene/GroundPainter.ts`
- `src/areas/plaza/scene/PlazaAmbient.ts`
- `src/areas/plaza/scene/PlazaLight.ts`
- `src/areas/plaza/scene/PlazaScene.ts`
- `src/areas/plaza/scene/ambientConfig.ts`
- `src/areas/plaza/scene/ambientLife.ts`
- `src/areas/plaza/scene/ambientSky.ts`
- `src/areas/plaza/scene/plazaFxRules.ts`
- `src/areas/plaza/scene/plazaParticles.ts`
- `src/areas/plaza/scene/plazaSigns.ts`
- `src/areas/plaza/scene/plazaView.ts`
- `src/systems/animation/clip.ts`
- `src/systems/animation/fxPiece.ts`
- `src/systems/animation/index.ts`
- `src/systems/animation/life.ts`
- `src/systems/animation/performer.ts`
- `src/systems/animation/plantBend.ts`
- `src/systems/animation/poseFade.ts`
- `src/systems/animation/rankAtmosphere.ts`
- `src/systems/animation/rankScenery.ts`
- `src/systems/animation/rigs.ts`
- `src/systems/animation/skeleton.ts`
- `src/systems/animation/skin.ts`
- `src/systems/animation/upgradeFx.ts`
- `src/systems/animation/warp.ts`
- `src/systems/character/index.ts`
- `src/systems/character/interact.ts`
- `src/systems/character/move.ts`
- `src/systems/character/types.ts`
- `src/systems/combat/ai.ts`
- `src/systems/combat/auto.ts`
- `src/systems/combat/combatant.ts`
- `src/systems/combat/context.ts`
- `src/systems/combat/engine.ts`
- `src/systems/combat/index.ts`
- `src/systems/combat/resolve.ts`
- `src/systems/combat/rules.ts`
- `src/systems/combat/stats.ts`
- `src/systems/combat/types.ts`
- `src/systems/creature/advance.ts`
- `src/systems/creature/growth.ts`
- `src/systems/creature/mood.ts`
- `src/systems/creature/needs.ts`
- `src/systems/creature/sleep.ts`
- `src/systems/creature/types.ts`
- `src/ui/puppet/puppet.ts`
- `src/ui/puppet/skinView.ts`
- `src/ui/world/bentPlant.ts`
- `src/ui/world/codeStall.ts`
- `src/ui/world/contactShadow.ts`
- `src/ui/world/controlInput.ts`
- `src/ui/world/fertilizerDrone.ts`
- `src/ui/world/fitCamera.ts`
- `src/ui/world/fxLevel.ts`
- `src/ui/world/fxTextures.ts`
- `src/ui/world/gamepadInput.ts`
- `src/ui/world/harvestCursor.ts`
- `src/ui/world/host.ts`
- `src/ui/world/keySettings.ts`
- `src/ui/world/keys.ts`
- `src/ui/world/nameTip.ts`
- `src/ui/world/opaqueSize.ts`
- `src/ui/world/piecePlayer.ts`
- `src/ui/world/plantFoot.ts`
- `src/ui/world/plotShadow.ts`
- `src/ui/world/rankAtmosphere.ts`
- `src/ui/world/rankLook.ts`
- `src/ui/world/rankScenery.ts`
- `src/ui/world/sideMenuVm.ts`
- `src/ui/world/signText.ts`
- `src/ui/world/skinBackdrop.ts`
- `src/ui/world/skinForgeVm.ts`
- `src/ui/world/softTextures.ts`
- `src/ui/world/syringe.ts`
- `src/ui/world/tierUpgradeVm.ts`
- `src/ui/world/upgradeBurst.ts`
- `src/ui/world/upgradeSequence.ts`
- `src/ui/world/worldBursts.ts`

</details>
