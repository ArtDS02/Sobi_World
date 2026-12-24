# map2d-song-dong — 41 map 2D Adventure sống động hơn (decision 103)

Thước: `docs/maps/MAP_SCENE_STANDARD.md` §8, ngưỡng > 7,5 và TC2 ≥ 1,5; luật cứng `docs/maps/MAP_2D_STANDARD.md` §1.
Không giới hạn số vòng (chủ dự án). Đọc `docs/maps/MAP_2D_LESSONS.md` trước khi đụng map.

## A. Phần chung
- Gói sống `P = art_inbox/.codex/dieu-phoi-adventure/hoan-thien-adventure/dot-codex-20261220-09/map_*/web`.
- Ba phần làm song song trên cùng cây (nguồn art ngoài git nên không dùng worktree). **Chỉ sửa file trong phần của mình.**
- `R = art_inbox/agent-loop/map2d-song-dong`. Ảnh trước khi sửa: `R/truoc/`.
- Hợp đồng dữ liệu giữa các phần:
  - `maps.json`: `groups[].face`, `chests[].face` = 'left' | 'right' (thiếu = right). `groups[].guard = {cells: [[x,y]…], of: [id…]}`.
  - Gói `scene.json`: `monsters[].shadow/sx/sy` giữ nguyên nghĩa. Ảnh bóng là RGBA: màu = sắc bóng của khu (sáng vừa, không đen), alpha = độ
    đậm, game vẽ bằng blend **MULTIPLY**. Mới, tùy chọn: `shadowTint: [r,g,b]`; `glows: [{x,y,r,rgb:[r,g,b],kind:'lamp'|'crystal'|'fire'|'lava'|'portal'}]`
    (px game, nguồn sáng tại chỗ để game cho phập phồng nhẹ). Gói cũ thiếu hai trường vẫn chạy.
- KHÔNG ĐƯỢC: khối tối mép cứng không nguồn; vật chính bị cắt; che đội mà không mờ; hình gợi IP; đụng save thật hay `%APPDATA%\SobiWorld Dev`;
  sửa file Codex viết (`mau-hoan-thien/_vat/<khu>/`, `TIEN-DO-VAT.md`); nhiễu làm mất lối đi.
- Lệnh dài chạy song song các phần độc lập; script kiểm xong trong khoảng 1 phút.

## B1. Quái canh, vị trí, số lượng, hướng (dữ liệu + luật)
Đích số quái: `round(6 + ô đi được × 0,0095)`, kẹp 10–22, lệch ≤ 2; không tính nhóm có `when` hay `disguise`.
PHẢI THẤY (đo bằng test `adventureGuards.test.ts`, chế độ duyệt 41 map và bản phát hành 18 map):
1. Mọi rương `gold`, `silver`: với các ô canh đóng, không tới được từ spawn và mọi điểm đến; với quái canh đã hạ thì tới được. 0 ngoại lệ.
2. Rương `hidden` tới được mà không qua cổng phép và không nằm dưới khu che: như #1.
3. Lối `lock: 'guardian'` có kẻ canh (elite / boss) đứng trước, giữ kín lối; riêng trùm có thể giữ chỗ cũ nếu lối vào chỗ trùm đã bắt đi qua nó.
4. Bề rộng mỗi con giữ ≤ thường 3 / Tinh Anh 4 / Biến Dị 5 / Trùm Phụ 6 / Trùm 9 ô, ô canh liền nhau và quái đứng giữa; rộng hơn thì thêm con.
5. Đường chính (`ZONES[].maps` nối nhau) không bị chặn bởi subboss / special. Không ô canh nào trùm lên điểm đến, spawn, portal, cổng, vật; cách điểm
   đến ≥ 2 ô. Không nhóm canh nào có `when`, `sleep`, `disguise`.
6. Số quái thấy cùng lúc đúng đích trên mọi map; hai nhóm không cùng canh một lối cách nhau ≥ 4 ô; không quái nào cách điểm đến < 4 ô.
7. `face`: quái ở nửa trái quay phải, nửa phải quay trái; quái canh quay về phía người chơi tới (lối dọc thì theo tâm map). Rương quay về phía đường tới.
8. `mapIssues` = 0; id cũ còn đủ (`adventure-saved-ids.json` chỉ thêm); save cũ đứng trong ô canh vẫn đi ra được.
9. Bản mô phỏng `npm run sim:adventure` không xấu đi rõ (báo số trước / sau).
Rừng Sâu (`map_forest_deep`): giữ nguyên chỗ mọi nhóm không canh; chỉ dời / thêm nhóm canh và thêm cho đủ số.

## B2. Bóng và ánh sáng (Python, `scripts/art/map2d/`)
PHẢI THẤY:
1. Bóng quái: mỗi chân có mảng tiếp xúc đậm **bao quanh** chân (thấy cả phía trước và hai bên), cộng một vùng mềm bao trọn mọi chân và gầm; không lệch hẳn sang một bên,
   không là vệt dẹt dưới chân. Rộng hơn dải chân 8–25 % mỗi bên.
2. Quái bay / lơ lửng (danh sách theo loài, khai trong hồ sơ asset): bóng nhỏ, nhạt, tách khỏi thân.
3. Building, đá, cây, vật mốc, rương, cổng, NPC: viền bóng ôm quanh cả chân đế, rồi mới đổ xuống phải.
4. Màu bóng = nền dưới nó nhân sắc bóng của khu; không còn một màu (30,24,40) cho mọi map. Độ đậm và độ mềm theo khu (nắng gắt: đậm, gọn; u ám / đêm: nhạt, mềm).
5. Bảng ánh sáng theo khu, có chỗ cho từng map ghi đè: màu nắng, màu vùng tối, độ tương phản, `grade.sun/shade`, `shading`. Khu đêm / hang / u ám không có nắng vàng. Hướng sáng: trên-trái.
6. Nguồn sáng tại chỗ (đèn, dung nham, pha lê, lửa, cổng) hắt màu lên vật và đất gần đó; xuất `glows`.
7. Chiều sâu: vật ở phía sau nhạt, dịu hơn; phía trước đậm, rõ hơn; vật đứng khuất sau vật lớn tối hơn một chút ở phần bị khuất. Nhẹ tay: lối đi vẫn đọc được ngay.
8. Quái và rương theo `face` từ `maps.json`: lật **trước** khi tô khối và làm bóng.
9. Chạy lại ra đúng kết quả cũ (không cộng dồn).

## B3. Hiệu ứng và nhịp (TypeScript, `src/areas/adventure/scene/map2d/`, `logic/map2d/`)
Bài học từ nước / dung nham đã được khen: cho chính nét vẽ chuyển động, mép mềm, lặp không giật, không dán hình lên trên.
PHẢI THẤY (đo bằng dải khung trong game, `?dev&m2d`, chế độ duyệt):
1. Cổng dịch chuyển: bật = xoáy sáng trong vòng đá, hạt bị hút vào; tắt = ánh mờ gần như đứng yên. Khớp lòng vòng đá, không tràn.
2. Cổng phép chặn lối: màn năng lượng theo nguyên tố (8 nguyên tố), biến mất khi mở; `look: 'crack'` không có hiệu ứng lộ bí mật.
3. Suối hồi: gợn tròn + đốm sáng; đã dùng thì tắt. Bệ câu đố: chưa thắp = nhịp mờ, đã thắp = sáng theo nguyên tố, hạt bay lên. Vòng tròn phép / shrine: rune sáng lần lượt.
4. Biển, hồ: bọt vỗ bờ, lấp lánh. Dung nham: hơi nóng, tàn lửa, phập phồng. Mây khu Đỉnh Giông Tố: trôi + chớp trong mây (không chớp cả màn hình, không quá 3 lần / giây).
5. Không khí theo khu: bụi cát, lá, đom đóm / đốm sáng, sương trôi, đốm tím vùng tha hóa. Thưa; không che đội hay lối.
6. `glows` phập phồng nhẹ, mỗi nguồn một nhịp.
7. Quái: chu kỳ 2–3,2 giây, cao thấp 5–6 % (Trùm, Trùm Phụ, Kỳ Dị 2–3 %), chân đứng yên một chỗ, lệch nhịp nhau; ngủ: chậm 4–5 giây. Quái bay lơ lửng 4–8 px, bóng co giãn theo.
8. Bóng quái vẽ MULTIPLY; quái không có ảnh nướng sẵn thì bóng elip mềm theo `shadowTint`, và lật theo `face`. Quái lớn vẫn hiện nguyên thân.
9. Chỉ vẽ phần trong khung nhìn; giảm chuyển động (`reduceMotion`) thì đứng yên; `hold()` của script dừng được. RTX 3050, 1600×900: ≥ 60 fps ở mọi map.
10. `logic/` thuần; mỗi file ≤ 300 dòng; không rò `m2d:` texture sau `leave`; ra vào map không lỗi.

## C. Nghiệm thu
- Pilot: `map_coast_beach` (nắng biển), `map_mountain_peak` (dung nham), `map_sleepless_shade` (u ám). Đạt rồi mới xuất 41 map.
- Cả bộ: mỗi map có ảnh toàn cảnh, 2 ảnh gần, 1 dải khung. Lỗi map nào sửa map đó và soát lại, đến khi 41/41 đạt.
- `npm run check` xanh; `map2dPackCheck.ts` 41/41 cả hai chế độ; `map2dMapLook.ts` 41 map không lỗi trang.
