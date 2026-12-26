# Map 2D nhiều lớp: bài học và danh sách kiểm

**Đọc toàn bộ file này trước khi làm bất cứ việc gì cho một map 2D** (prompt vẽ, ghép, ánh sáng, dựng trong game).
Rút từ Rừng Sâu 2D (bài thử 2026-11-28, dựng trong game U5a–U7). Chủ dự án nhận bản cuối ngày 2026-12-05.
**Tiêu chuẩn và ngưỡng nghiệm thu mọi map 2D sau phải đạt: `docs/maps/MAP_2D_STANDARD.md`.** File này giữ cách vẽ,
ghép và nhật ký lỗi; file chuẩn giữ luật cứng, hợp đồng, số nghiệm thu, quy trình và cách đo.

## 0. Quy tắc cập nhật (bắt buộc)
- Chủ dự án chỉ ra một lỗi, hoặc một lượt làm hỏng: **ngay trong lượt đó** thêm một dòng vào §6 (lỗi → nguyên nhân
  → cách tránh). Nếu thành quy tắc thì sửa luôn §1–§5; nếu đo được thì đưa vào script kiểm.
- Không ghi trạng thái công việc ở đây (việc đó của `docs/PROGRESS.md`).
- Quy tắc nào hết đúng thì sửa hoặc xóa, không để hai quy tắc trái nhau.

## 1. Cách dựng map
**Chuẩn (chủ dự án, 2026-12-01):** Rừng Sâu 2D (commit 2f0eb155 trở đi) là mẫu bố cục, phối cảnh, màu và nước cho **mọi map Sobi Adventure**.

| Lớp | Cách làm |
|---|---|
| Mặt đất | **Một tranh địa hình liền**, vẽ trọn trong một lần. **Cấm ghép từ ô ảnh đất, đoạn viền hay công thức script** (chủ dự án đã bác: chắp vá, xấu) |
| Sát đất | mặt cầu, hoa thấp, sỏi, lá sen: ảnh riêng |
| Vật đứng, trên đầu, lớp phủ khu ẩn | ảnh riêng, sắp theo điểm chân |
| Bóng, ánh sáng, không khí, tha hóa | do game / code tạo, **không vẽ chết vào nền** (tha hóa phải thanh tẩy được) |

Thứ tự làm, mỗi bước chủ dự án duyệt rồi mới sang bước sau (đỡ tốn lượt vẽ):
1. Sơ đồ khối **chỉ có địa hình**: không chữ, không lưới, không vật đứng, đường mép lượn nhẹ. Sân đừng vẽ thành
   hình chữ nhật vuông vức, vì tranh sẽ chép theo. Với U9, thêm 0,4 ô về phía chặn, giữ liên thông, mọi ô đi cũ, ô lối ra và vị trí đối tượng. Kiểm biên thẳng không quá 3 ô.
2. Vẽ nền (mẫu prompt: `art_inbox/.codex/map-2d/PROMPT-NEN.md`). Tối đa 3 lần, hỏng thì vẽ lại cả tấm.
3. Vẽ vật rời, rồi ghép thử bằng script (không tốn lượt vẽ).
4. **Đồng bộ tông** (§2) → xếp chỗ (§3) → tô khối và đổ bóng (§4) → soát (§5).
5. Dáng map cho quái (mẫu: `PROMPT-QUAI-MAP.md`).
6. Dựng trong game bằng dữ liệu thử, không đụng save thật; đo FPS; thử đi sau / trước vật.

Trong prompt: nói rõ tham chiếu nào dùng để làm gì và **không** dùng để làm gì. Không yêu cầu phương pháp nào mà tài
liệu định hướng không yêu cầu. Không đưa ảnh game khác vào prompt hay `asset/` (decision 048).

## 2. Tông màu: mọi asset đặt lên map đều phải qua
- Công cụ: `scripts/art/map2d/tone.py`, hồ sơ từng vùng `scripts/art/map2d/styles/<vùng>.json`.
- Giới hạn là **tỷ lệ so với chính tranh nền của map**, nên dùng lại được cho map sáng hay tối hơn.
- Dáng map của quái: đặt tên `quai/<id>`; loại `creature`, riêng quái thân gỗ `wood_creature` (giới hạn gần vỏ cây).
- Loại asset: `bark` (vỏ, rễ: tối hơn đất), `foliage`, `sapling` (lá + gỗ trong một ảnh), `stone`, `wood`, `magic`
  (giữ phần phát sáng), `accent` (hoa, dấu gợi ý: được nổi hơn một chút), `character` và `pickup` (giữ nguyên: phải
  nổi khỏi nền).
- Asset mới **bắt buộc thêm mẫu tên vào hồ sơ**; thiếu thì script báo lỗi.
- Kiểm (mã thoát 1 nếu có file sai):
  `py scripts/art/map2d/tone.py --style forest --ground <nền.png> --assets <thư mục asset> [--only a.png,b.png]`
- Vùng mới: chép `forest.json`, đổi `shade_tint` theo không khí vùng, chỉnh giới hạn nếu cần, **duyệt trên cảnh đã
  ghép** chứ không chỉ dựa vào số.
- Thứ tự: đồng bộ tông trước, rồi mới tô khối sáng tối. Khi dựng trong game, nướng sẵn kết quả vào ảnh.
- Prompt vẽ asset mới: đính kèm cảnh đã đồng bộ tông làm chuẩn màu.

## 3. Chỗ đứng
- Sinh vật không được bị cây, rễ, đá đè vô lý và không chồng lên nhau. Đo bằng pixel, **không xếp bằng mắt**; chừa
  khoảng hở khoảng 14 px (nguồn 80 px/ô); chân đứng trên đất đi được (bài thử: `ghep-thu/xep_cho.py`).
- Muốn có ca "quái nấp sau vật": chỉ che phần dưới hoặc đuôi, mặt và phần lớn thân phải thấy rõ. Rễ vắt ngang thân
  bị đọc là lỗi.
- Đội đi thành hàng trên đường, cùng hướng.
- Đổi nền thì phải đặt lại cầu, cổng, vật bờ sông theo hình mới; không dùng lại tọa độ của sơ đồ.
- Nền đã vẽ gờ thì không đặt thêm mảnh gờ rời (thành hai lớp). Che gờ bằng bụi, đá.

## 4. Ánh sáng (nắng từ trên bên trái)
Hai phần, **thiếu một là hỏng**: tô khối lên chính vật, và bóng trên đất.

**Trên vật** (bài thử: `ghep-thu/khoi.py`): thân tối dưới tán; tối dần về phía phải theo bề ngang từng hàng; mỗi
nhánh có mép tối dưới-phải và mép ấm trên-trái; tối ở chân. Áp cho mọi vật, sinh vật nhẹ hơn. Vật lật ngang phải tô
**sau khi lật** (hoặc có ảnh riêng), nếu không nắng bị đảo.

**Bóng đất** (bài thử: `ghep-thu/bong.py`), dựng từ **phần đế thật** của vật, luôn chồng lên đế:

| Nhóm | Bóng |
|---|---|
| Cây lớn | bao **cả bộ rễ** (đo tỷ lệ vùng rễ theo chiều cao ảnh: 0,30–0,36), thêm bóng tán ngả dưới-phải |
| Cây nhỏ | vùng bóng rộng hơn gốc nhiều, nếu không gần như không thấy |
| Rào, phong ấn, lan can | đổ theo hình, chân trụ đậm; phép thuật hắt màu xuống đất |
| Vách, tường | dải bóng dọc phía khuất nắng |
| Đá, bụi | ôm theo phần dưới + vũng bóng |
| Sinh vật | vệt đậm sát chân + vệt mềm ngả dưới-phải |
| Cầu | bóng mặt cầu chỉ rơi xuống nước (chặn bằng mặt nạ nước), lan can đổ lên mặt cầu |

**Không khí:** đủ sáng để đọc đường (đừng để thành đêm); một lớp chỉnh chung buộc nền và vật; nắng ấm trên-trái,
tím mát dưới-phải; đốm nắng **chỉ** trong bóng tán; tối rìa nhẹ. Hiệu ứng phủ lên sinh vật yếu hơn (khoảng một phần
ba), nếu không quái chìm. Mỗi vùng có bộ hiệu ứng riêng.

## 5. Soát trước khi gửi chủ dự án
1. `tone.py` không còn file lỗi.
2. Mọi **loại** vật có ảnh cận cảnh trước / sau ở cỡ nguồn (`ghep-thu/soat-bong.py`); xem hết, không chỉ vài chỗ.
   Loại asset mới thì thêm vào danh sách soát.
3. Với từng loại, hỏi: bóng có **bao hết đế** và dính vào vật không? vật có mặt sáng và mặt tối không? tông có chìm
   vào nền không?
4. Không sinh vật nào bị đè (số đo chạm ≤ 1%).
5. Xem toàn cảnh ở 1920 và 960: đọc được đường, đội, quái.
6. Nói rõ phần nào mới thử trên ảnh tĩnh, phần nào chưa kiểm.

## 6. Nhật ký bài học
- Bìa Rừng, 20/12. Dò màu dễ mở thêm cột đi dưới trụ phải khu ẩn. Giữ cột 56, hàng 23–26 làm chân trụ trong cuts của hồ sơ và chạy geoCoverFade cùng walk check. Cửa vào vẫn ở cột 54–55.
- Cổng dài, 20/12. Dùng nhiều đoạn đúng tỉ lệ cho toàn dải chặn và trạng thái mở tương ứng. Một đoạn kéo ngang làm méo tranh, dễ gây hiểu nhầm chỗ đi qua.


- 20/12 · Bìa Rừng. Ô bia (29,27) là ngõ cụt chỉ còn một láng giềng. Khi xuất, bước loại ô cụt của terrain.py có thể biến ô đối tượng thành nước dù walk check xanh. Đối chiếu mapIssues trên bản sao, giữ vị trí bia và nối thêm bờ bên cạnh.
- 20/12 · terrain_report.py có tên rương và cổng cố định của Rừng Sâu. Ngoài Rừng Sâu, đối chiếu thêm từng cổng và từng khu che theo ID thực tế. Không lấy dòng kiểm rương Rừng Sâu làm kết luận cho map khác.

| Lỗi | Nguyên nhân | Cách tránh |
|---|---|---|
| Nền thành mảng đa giác lát hoa văn (3 lượt vẽ hỏng) | prompt tự thêm ô nền lặp và đoạn viền; không đọc tài liệu định hướng | đọc đủ tài liệu trước khi viết prompt; mặt đất là một tranh liền |
| Quái lạc phong cách | dùng thẳng ảnh chiến đấu (nhìn ngang, rực, viền sáng) | dáng map riêng, vẽ theo cảnh đã chỉnh sáng |
| Bóng tách khỏi vật | lật nguyên bóng hình quanh đường chân | dựng bóng từ phần đế thật |
| Bóng cây như dán dưới gốc | chỉ đổ theo dải pixel thấp nhất | bao cả bộ rễ |
| Phong ấn không có bóng | chỉ làm bóng hai chân trụ | bóng đổ theo cả khung |
| Thân, rễ sáng đều dù đất có bóng | mới đổ bóng đất, chưa tô khối vật | làm cả hai phần ở §4 |
| Sói bị rễ đè | đặt tọa độ bằng tay | đo chồng lấp |
| Thân cây quá sáng; sau đó cầu, đá, cổng cũng lệch | asset vẽ riêng nên mỗi cái một tông; sửa lẻ từng loại | đồng bộ tông cho **mọi** asset bằng một bước chung |
| Mặt cầu bị sẫm bẩn | bóng cho mặt nước phủ cả mặt cầu | chặn bóng bằng mặt nạ nước, vẽ cầu sau |
| Vệt chéo đen trên sinh vật | xoay gradient làm lộ góc đen | cắt hình vuông bên trong sau khi xoay |
| Chủ dự án phải chỉ từng chỗ thiếu bóng | chỉ soát vài chỗ | soát đủ mọi loại (§5) |
| Cổ Thụ dáng map sáng hơn cây quanh nó | cảnh chuẩn bị đổi tông sau khi đã gửi prompt quái | **khóa tông cảnh trước, rồi mới gửi prompt vẽ**; đổi cảnh chuẩn thì báo ngay lượt vẽ nào đang dùng bản cũ |
| Quái dáng map kém dữ, dấu tha hóa mờ | prompt dặn tha hóa "dịu hơn", đứng canh không gầm, mà không nêu phải giữ độ đe dọa | dặn giữ mặt dữ và điểm nhận dạng đọc được (trùm: mắt, lõi phải thấy ở 960); chỉ bỏ độ chói và viền sáng |
| Lõi tha hóa của trùm thành viên ngọc cắt mặt đều | prompt chỉ nêu cỡ lõi (8–10% bề ngang), không tả hình | tả cả hình dạng: cụm tinh thể thô, cạnh không đều, mọc từ trong gỗ / đá |
| Cách ghép lớp bị hiểu lệch | suy diễn tài liệu rồi nói như điều đã ghi | phân biệt rõ điều tài liệu ghi và điều suy ra; hỏi khi hai tài liệu khác nhau |
| Khu ẩn mở ra không có rương | bộ xuất lấy danh sách của trạng thái đóng, bỏ mất vật chỉ hiện khi mở | xuất **mọi trạng thái** của từng vật; kiểm từng trạng thái bằng ảnh trong game |
| FPS đo trong khung xem của app ra 1–9 | khung xem bị hãm khung hình | đo FPS bằng Chrome riêng (Playwright, GPU thật) và ghi rõ card, độ phân giải |
| Ảnh kiểm "cỡ màn chơi" phóng to hơn lúc chơi 1,5 lần, nền trông mờ hơn thật | prompt lấy 26,7 × 15 ô từ `M2_PLAN.md` (zoom ×1.5 đã bỏ) | lấy khung nhìn từ `mapCamera.ts` (zoom ×1: màn 1600 × 900 thấy 40 × 22,5 ô), không lấy từ tài liệu cũ |
| Rêu Con tốn 3 lượt vẽ và bị ghi "chặn" vì sáng hơn nền 1 điểm | prompt đặt ngưỡng tông cứng cho ảnh gốc | ngưỡng cho ảnh gốc có dung sai 5% (script chỉnh được); chỉ vẽ lại khi lệch rõ |
| Quái xanh lá chìm khi đứng trên dải cỏ, bụi | cùng sắc với nền cỏ, chỉ mắt và lõi còn nổi | đặt quái xanh lá trên **đất**, không đứng trong dải cỏ hay sát bụi; soát cả hai nền |
| Trong game, mép gói lộ dải tối cứng và bóng cây đen thui | camera của map game chừa chỗ cuộn quá mép cho HUD; gói không vẽ gì ngoài khung, vật lấn ra ngoài khung nướng thành đen | camera dừng ở mép gói; gói ghép thành map thật phải vẽ dư viền cho phần HUD che |
| Mép trên bản đồ có đoạn sẫm cắt thẳng | phần vật tràn ra ngoài khung bị nướng thành đen | kéo dãn pixel trong khung ra mép trước khi nướng; soát mấy hàng pixel ngoài cùng |
| Đường loang đốm cam như vết bẩn | đặt tay mảng nắng và quầng ấm trên đất trống, không có tán nào phía trên | đất trống chỉ nhận ánh sáng từ lớp chỉnh chung theo hướng nắng và bóng của vật thật |
| Vật mốc còn mảnh vụn, mép khuyết, bóng tách chân | hộp tách khối ôm cả dải cỏ; đáy khối chéo nên bóng không dính | mỗi khối giữ một vùng liền, hộp bó sát; đáy chéo thì cắt phẳng (chôn chân); phóng 3× soát từng chân |
| Viền dư trong game có vạch tối kẻ ngang ngay mép tranh, dải viền là khối tối lệch tông | dải mờ 64×1 là lũy thừa của 2 nên Phaser cho lặp texture, bộ lọc trộn đầu đậm vào đầu trong suốt; dải chỉ lặp nền, thiếu cây và vật ở mép | dải mờ không để cỡ lũy thừa 2 (hoặc kẹp texture); viền lấy mép tranh như đã vẽ (đủ vật) rồi kéo dãn; đo cả **đường nối** tranh ↔ viền, không chỉ nhảy sáng trong dải; soát ở màn rộng (3200) vì kéo dãn lộ vệt |
| Đi về mép trên / dưới thấy cảnh ngoài rìa bị kéo dài, lem nhem (chủ dự án chỉ ra) | camera cho cuộn quá mép tranh để chừa HUD, phần ngoài tranh dựng bằng cách kéo dãn mép | **camera chỉ đi trong phạm vi map**: khung chạm mép map thì dừng theo chiều đó; không dựng cảnh ngoài rìa bằng kéo dãn. Chỉ khi khung hình lớn hơn cả map mới lấp phần dư, và lấp bằng màu nền tối dịu, không kéo dãn asset |
| Thác nước đứng yên trong khi suối chảy (chủ dự án chỉ ra) | mặt nạ nước chỉ vẽ dòng suối, bỏ sót thác; vector chảy chỉ theo trục suối nằm ngang | mọi mặt nước trong tranh (suối, ao, thác) đều vào mặt nạ nước; thác có hướng chảy riêng (xuống) và nhanh hơn suối; soát cả map tìm chỗ nước còn đứng yên |
| Thác đã chảy nhưng nhìn bình thường vẫn như đứng yên (U6 v1, 7,5) | vệt thác dùng chung cường độ với suối, dải thác hẹp và tối; số đo hướng đạt mà mắt không thấy | vệt và bọt của thác có cường độ riêng theo độ dài vector chảy; đo mức đổi giữa 2 khung cách 250 ms (thác ≥ 0,05) và xem ảnh thường, không chỉ ảnh phơi sáng dài |
| Vệt nước thành chuỗi hạt hoặc lộ cột thẳng | lấy mẫu dọc vệt thưa hơn ô nhiễu; vệt chạy đúng dọc lưới nhiễu | lấy mẫu dày hơn ô nhiễu, xoay lưới nhiễu lệch khỏi hướng chảy |
| Đội đứng dưới nhiều tán vẫn bị che gần hết dù từng tán đã mờ | độ mờ từng vật cộng dồn: 4 vật, mỗi vật 0,42, che khoảng 89% | nhiều vật chồng lên cùng một thành viên thì mờ thêm để tổng che bằng một vật (`stackedAlpha` trong `logic/map2d/layers.ts`) |
| Ảnh mép map cho thấy đầu đồ đệ bị khung cắt, trong khi chơi thật thì không | hook `place()` xếp đồ đệ lên chỗ không đi được; bước đo chỉ đo điểm chân | chụp mép bằng **đi bộ thật bằng phím**, đo cả khung thân từng người, không chỉ điểm chân |
| Nhãn nổi gần mép map bị khung cắt hoặc bị nút HUD che | camera dừng ở mép nên vật ở mép nằm sát rìa khung | kẹp nhãn trong phần tranh đang thấy và né nút HUD (`logic/map2d/words.ts`); bước edges đo với nút thật trên trang |
| Đứng sát hàng đi được cao nhất thì tóc đội trưởng bị khung cắt | camera dừng ở mép tranh, hình nhân vật cao hơn khoảng đất còn lại phía trên | giữ hình đội trưởng dưới mép tranh (`walker.keepBelow`), chỗ đứng và luật đi không đổi; không cho camera ra ngoài map |
| Ghép các map thành một bản đồ lớn thì lối đi lệch nhau, không thấy liên kết (chủ dự án chỉ ra) | mỗi map được dựng riêng; lối ra chỉ cần "có ở mép", không ai đặt các map lên một lưới chung | xếp mọi map mặt đất lên `docs/maps/atlas/world_atlas.json` trước khi vẽ; lối ra hai bên trùng ô trên lưới chung, sông và vách chạy tiếp; xem `atlas.png` trước khi gửi prompt tranh nền (STANDARD luật 12) |
| Họa sĩ (Codex) dừng ở 20/22 tranh nền map cũ: "lối mép chỉ 1,6 ô", "hầm thắt 0,8 ô", "nước mép nam lệch tranh Rừng Sâu 18 ô" | sơ đồ lấy thẳng terrain gameplay cũ (lối ra 2 ô, hầm 1–2 ô) trong khi chuẩn vẽ đòi đường ≥ 4,5 ô, lệch sơ đồ ≤ 1 ô; không ai đo sơ đồ theo chuẩn vẽ trước khi gửi | trước khi gửi sơ đồ: miệng lối ra ở mép ≥ 5 ô, ô đi được "mỏng" (ngoài mọi hộp 4 × 4) = 0 trên sơ đồ U7 chưa khóa, cầu ≥ 4 ô, nước hai map kề trùng từng ô ở mép chung (kiểm C12–C14 của `newmaps_metrics.py`, bước `widen.py`); nở đường không được ăn mất sông / hồ (giữ ≥ 60 % nước) |
| Sơ đồ sạch mất dung nham dưới cầu tại Chân Núi (39,6–8) | Nhiễu và làm mềm lấn át rạch một ô dù terrain đạt C17 | Kiểm tâm từng ô cầu và nước biên trên cả hai sơ đồ bằng blockout.py, xuất lại với lớp nước và cầu sắc hơn khi cần |
| Sơ đồ U6 qua kiểm nhưng tranh vướng cổ đường ở cổng | Ngưỡng theo tỷ lệ bỏ lọt cổ 1–3 ô và mặt cầu chưa đủ bãi | Đếm cả ô cổng, kiểm hộp 5×5 suốt đường chính, gạch sọc túi 4 ô ở ảnh kiểm và đo hai bãi đầu cầu C15–C17 |
| Nước đúng mép nhưng rời chân thác ở hàng 19 | Kiểm mép không kiểm dòng chảy trong map | C19 đi từ nguồn qua thác và dưới cầu đến ba ô cuối, so đúng cột 38–40 theo tranh Rừng Sâu. Chỉ ảnh atlas thể hiện ngoại lệ ở phía map khóa |
| Rương hốc Bãi Vỏ Sò đi vòng được từ cửa đông | Nở bãi sát tường ngăn cổng | Kiểm lại khả năng tới từng vật trước và sau khi mở cổng, giữ vách giữa cửa đông và hốc rương |
| Thành Chìm đổi số lỗ kín từ 2 lên 3 dù tâm ô không đổi | Nới 84 px xuyên qua dải vách mỏng tại (1905,779) trên sơ đồ 32 px/ô | Đo cả liên thông phần đi được và phần bù theo C21. Thử bờ đối diện rồi kiểm lại C20–C24 |
| Chân Núi hụt bề rộng ở lát (56,875 / 32,875) dù sơ đồ có dự phòng | Ranh đá và sàn cho cận dưới 4,07969 ô theo màu và 4,45469 ô theo biên Lab | U8.2 từng đo các lát trên tranh. Sang U9 đo lối chính ≥ 4,5 ô trên lưới cuối và kiểm diện tích vùng chặn theo từng ô |
| Bãi Vỏ Sò còn vân xiên toàn sân và cờ cam diện rộng dù lối cạnh ao đủ rộng | Đổi màu hướng dẫn không triệt được vân lặp. Dải Hue 20–70° và S > 0,45 cũng bắt màu cát ấm | Theo quyết định chủ dự án ngày 19/12/2026, ngưỡng sắc cam bão hòa ≤ 1% chỉ áp cho nền đất đá như Chân Núi. Với cát biển ở Bãi và Vịnh, soi màu bằng mắt theo ủy quyền, ưu tiên phiếu chủ nếu có. Vẫn kiểm riêng vân lặp, khối bo, mép và bề rộng |
| Vịnh Đắm Tàu có hõm đúng vách nhưng túi tây vẫn hẹp | Các lát chuẩn bỏ qua đầu túi tại (1,25 / 10,5). Mép cát vát sát vách làm giảm bề rộng | Kiểm đầu túi trên lưới cuối và đối chiếu diện tích từng ô với tranh. Phân biệt ô kích hoạt x=12–13 y=31 với đá tối ở vách y=33,25 |
| Chân Núi vẫn có mảng đất vuông bo giữa bên trái dù đã đẩy gờ đá vào trong | Đường bao túi riêng còn đọc thành hình chữ nhật ở x18–163 y333–477. Cờ màu có thể bắt bóng ở mép khác với biên Lab | Soi riêng các túi cô lập trên tranh và ảnh xám. Giữ hai phép đo tách biệt và không tự bỏ cờ màu khi chưa phân xử |
| Vịnh vẫn bị vát đầu túi tây dù prompt đã cho dải cát theo phần trăm | Ở x=1,25 ô, sơ đồ rộng 4,3125 nhưng nét đá hai đầu chỉ để lại cận dưới 3,486 ô theo màu và 3,455 theo Lab | Đo cả phần thu ở chóp thay vì chỉ đo thân túi. Khi xét nới, kiểm lại giới hạn giữ nguyên mép ngoài, tâm ô, cửa và liên thông trước khi duyệt sơ đồ |
| Nước Vịnh ăn sâu vào khối đá phía đông bắc | Điểm (1302,179) px thành nước trong khi hướng dẫn là đá. Cả hai đều không đi được nên biên đi bộ không phát hiện | Đo lệch riêng từng vật liệu, kiểm bằng mảng lân cận và so hai ảnh tại cực trị trước khi kết luận |
| Ba ca U8.2, 10 lượt, 0 đạt (Chân Núi 3, Bãi 3, Vịnh 4) | Sơ đồ khối bo và phép đo tranh sát ngưỡng khiến viền vẽ 1–2 px cũng làm trượt lối | Không bảo mô hình tô đè/khớp chính xác sơ đồ khối; sơ đồ phải lượn nhẹ và có dư; bề rộng đo trên lưới cuối, không trên pixel tranh. |
| Chân Núi U9-1 còn vân xiên trên đất và đá, túi tây còn vuông bo | Nét chéo trên cả hai chất liệu cùng chiều ở 153/155 mẫu sàn và 95/103 mẫu đá. Đo lõi sáng bỏ sót nham tối | Tách chất mặt theo từng mảng loang không hướng, kiểm nham bằng cả lòng đỏ và mắt |
| Chân Núi U9-2 mặt đất mịn hơn nhưng túi trái vẫn ra hình ô ở x14–175 y320–482 | Lớp màu loang chỉ làm dịu vân. Bờ ô vẫn đọc thành bốn cạnh ở ảnh xám | Riêng bờ đất nên có vết xói lõm và chân đá lệch, tránh đường bao bốn cạnh |
| Chân Núi U9-3 bớt ô vuông nhưng vân xiên cùng hướng còn rõ trên nền và đá | Mô tả bờ xói thay được hình túi trái, không đổi sự lặp nét giữa vật liệu. 151/155 mẫu sàn và 91/102 mẫu đá cùng chiều | Xem cả 960, 1920 và ảnh xám, đo sai phân hai hướng trên nhiều vùng để định vị vân trước khi xét lưới |
| Loại tranh vì có vân mà mẫu Rừng Sâu cũng có | Chưa đo mẫu gốc để hiệu chuẩn | Cổng thẩm mỹ phải đặt tương đối so với mẫu đã duyệt, đo trên chính mẫu trước khi dùng làm ngưỡng. |
- Chân Núi U9-4 · Hai cổ cũ đã đủ, nhưng còn 4 lát hẹp dù nới tối đa. Tại (38,125 / 17,125) khoảng px (996,448) chỉ 4 ô, tại (25,875 / 25,375) px (676,663) gần cầu chỉ 4,046875. Phải chừa đất cho cả hai phía nham và đầu cầu.
- Bãi Vỏ Sò U9-1 · Cửa nam (52,39) px (1219,929) chỉ 42,0625% cát, P3 44%. Bọt sóng và nước phủ quá nửa. Atlas báo exitBlocked. Cần kéo cát qua hẳn khung dưới.
- Vịnh Đắm Tàu U9-1 · Mũi giữa co vào làm (47,27) px (1241,719) của g_c3_e rơi trên đá và nước, cả hai phép đo cho 0% cát. Mép (57,0) cũng thiếu. Cần nới bờ phía đông của các mũi cát.
- Bãi Vỏ Sò U9-2 · Vân vùng px (765,483) và toàn bãi nhất hướng 0,546341 vượt 0,538 dù biên độ thấp. Giảm nét kéo dài, chuyển sang chấm loang.
- Vịnh Đắm Tàu U9-2 · Nhất hướng 0,560612 vượt 0,538, xem px (356,384). Cần tản hướng cọ trên cát và soi kỹ túi x416–580 y748–905.
- Bãi Vỏ Sò U9-3 · Tại (46,375 / 22,125) px (1077,520), bờ đá đối diện vũng nhỏ chỉ chừa 2,453125 ô, P3 giao tia 2,467265. 31 phương án giữ ít nhất 6/10 ô nước đều thiếu rộng. Cần rút mũi đá phía trên vũng.
- Vịnh Đắm Tàu U9-3 · Nắn 94 ô trên bản sao, đủ C20–C24 và P3 rộng 4,762208 ô. Ô chặn (34,9) px (901,248) ngay sát lối chính và NPC (34,10) trông 100% như cát. Mở ô này làm mất lỗ chặn duy nhất. Cần thể hiện gờ đá chìm riêng ở đây.

### 2026-12-19 · Nền có mẫu màu và sơ đồ

- Ở Đèo Gió và Thành Chìm, mẫu màu có sông dài khiến tranh đưa cả dòng xanh vào chỗ khe nóng hoặc vũng triều. Khi chọn mẫu, kiểm cả hình mặt nước lẫn màu. Đối chiếu chất liệu trước khi đặt hiệu ứng.
- Ở Vực Sạt Lở, dải nước ngắn còn hai đầu vuông. Ở Thung Nấm, nền đã có đất bắc ngang nước. Kiểm hai đầu dải và chỗ đặt cầu trên tranh gốc trước khi đặt vật rời, tránh đặt hai lần.

### 2026-12-20 · Soát nhiều gói 2D

- Tàn Tích có ô đứng cạnh rương bị bước tỉa đường cụt xóa mất. Kiểm trên terrain đã xuất, giữ khoảng đứng bên cạnh vật và thử đường từ spawn khi cổng đóng lẫn mở. Chạy cả `mapIssues` và kiểm đường của gói.
- Ở 6 map, đường trên đá và mây khó tách khỏi bờ khi xem xám. Làm dịu phần sáng ngoài đường bằng lớp tối rìa, chuyển mềm theo kích thước ô. Đo lại trên ảnh chụp từ camera thật ở từng điểm, gồm cả cầu nếu có. Không dùng một mặt nạ màu đất rừng để kết luận cho cát, mây và đá tối.
- Đo sau khi đã sang Bìa Rừng thấy 157 texture mới, dễ tưởng Rừng Sâu chưa giải phóng. Đếm ngay sau khi tháo gói cũ, trước khi cài gói kế. Tách lượt đo tải khỏi lượt chặn mạng vì Playwright tắt cache khi chặn yêu cầu.
- Đóng cửa sổ ngay sau khi dừng có thể ghi nhầm vị trí trước đó vì cảnh chờ 600 ms. Ở chế độ 2D dev, báo vị trí ngay khi đội dừng. Kiểm lại bằng thư mục tạm, so cả lúc chờ ghi tự động và khi đóng nhanh.
- Gói WebP không đọc trực tiếp được bằng pngjs. Khi đo mặt nạ alpha bằng bộ kiểm cũ, giải mã đúng WebP của gói ra PNG tạm, vẫn nạp WebP trong game.
- Tắt cờ lúc chạy vẫn có thể để lại mã bộ vẽ trong bản phát hành. Chặn cả chỗ tạo bộ chọn và chỗ nạp động bằng `import.meta.env.DEV`, rồi kiểm nội dung JS đã build, kể cả các tệp nạp sau.

### 2026-12-23 · Dọn hình 40 map sau khi Codex dựng
- **Ô chữ nhật đen dưới trùm.** Quầng tối của nhóm tha hóa dùng texture do bộ vẽ cũ tạo; map 2D mở thẳng thì không ai tạo. Lớp nào dùng texture sinh bằng code phải tự gọi hàm tạo (`ensureBlob`). Có test `map2dBlob`.
- **Tấm che khu ẩn là hình chữ nhật** ở Neo Xích, Mai Rùa, Rạn San Hô: thay bằng cụm đá và cây có sẵn, phủ kín khung, mép lởm chởm. Xem từng tấm che gốc trước khi thay: mái ngói sập ở Tàn Tích và tán lá ở các vùng khác vốn đã đạt.
- **Không lát gạch vuông lên ô đi được mà tranh chưa vẽ đường.** Dùng `patches` trong hồ sơ cảnh: sao mảng đất cùng màu gần đó của chính tranh, góc bo tròn, mép có nhiễu. Chọn nguồn theo màu đường xung quanh, nếu không sẽ ra đốm sáng.
- **Cầu, sàn không lấy theo khung bao của cả cụm ô.** Cụm ngoằn ngoèo cho ra sàn khổng lồ. Tách thành hình chữ nhật ít nhất 2 ô mỗi chiều, chỉ trên nước hoặc dung nham, ván lặp theo chiều dài thay vì kéo giãn. Phần rộng 1 ô để đất mọc vào.
- **Thưa vật là lỗi, không phải phong cách.** Rừng Sâu có khoảng 200 vật mỗi triệu điểm ảnh, 40 map kia chỉ 10–39. `enrich.py` phủ ô chặn bằng cây, đá, bụi theo vùng (`styles/enrich.json`), chừa chỗ cho rương, quái, lối ra, vật mốc.
- Mây ở Neo Xích không nằm trọn trong vùng nước đã khoanh, nên cây mọc giữa trời. Nhận mây theo sắc xanh rồi mới rải vật.
- Nhiều bản của cùng một món dùng chung một ảnh (`pic`), để thêm vài trăm vật mà không tăng số ảnh theo số vật.
- Quy trình: `enrich.py` (sửa hồ sơ cảnh) → `repack.py` (xuất, xem ảnh ghép) → `repack.py --built --apply` (đưa vào `web/`) → chụp lại. Muốn chạy lại từ đầu thì lấy hồ sơ gốc trong Git trước, vì tấm che cũ đã bị thay.

### 2026-12-23 · Chủ dự án khoanh 7 chỗ ở Bìa Rừng
- **Dựng map mà không có hình hoàn thiện để theo.** Chỉ có nền và vài dòng mô tả, nên vật rải cho kín chứ không thành cảnh. Vẽ mẫu hoàn thiện, duyệt xong mới tách vật rời (decision 102).
- **572 trong 578 nhóm quái nhỏ hơn chuẩn** (Thường 1,38 thay vì 2,2 ô; Trùm chỉ một phần ba). Nguyên nhân: hồ sơ cảnh ghi tay trường `tiles`. Lấy cỡ từ `balance.json` theo bậc nhóm.
- **Vật chắn lối còn khe hở.** Vật rộng theo số ô của lối ra (2–3 ô) trong khi đường trong tranh rộng 5–8 ô. Đo bề ngang đường trên tranh rồi mới định cỡ vật.
- **Tấm che khu ẩn trông giả**: một tán lá tròn khổng lồ đặt giữa bãi, bãi đất quanh nó vẫn lộ. Che bằng cây cùng loại với rừng kế bên, phủ hết bãi, mép lởm chởm.
- **Tranh nền trông đi được ở 235 ô bị chặn** (Bìa Rừng). `mock_guide.py` đếm và tô các ô này; phải bằng 0 sau khi trang trí.
- **Bãi rộng không có gì để tới.** Mỗi bãi có quái cần một thứ để nhìn hoặc để lấy; rương theo bậc quái canh (decision 092).
- Trang duyệt tự viết luật quay mặt riêng nên nhân vật quay sai so với game. Dùng lại `pickFace`, `frameRate` của game, không chép luật.

### 2026-12-23 · Ghép Bìa Rừng theo mẫu đã duyệt
- Ghép đúng chỗ vẫn chưa giống mẫu: lá xám, đất trống, nước nhạt. Đồng bộ tông kéo lá về màu đất. Đo màu từng vùng (rừng, đường, nước, đất) so với mẫu rồi chỉnh `grade` và `retouch` trong `mocks/<map>.json`; tăng từng ít một, lần đầu quá tay làm đất đỏ, lá rực.
- Tán cây lớn phải được chồng lên nhau. Giữ khoảng cách gốc lớn cho mọi bụi quanh cây làm rừng thưa.
- Cỏ, hoa chỉ mọc ở đất ngoài mặt đường (`road_red`), không rải giữa lối đi.
- Lớp vật chỉ nhận 1–4. Lớp 0 làm game bỏ cả gói và lặng lẽ vẽ bản cổ điển, dù walk check xanh. Sau khi xuất phải chạy `map2dMapLook.ts` và thấy `drawn_by_the_pack` PASS.
- Vật ở mép map dùng `cut`; tự dời vào trong sẽ đè lên quái cạnh lối ra.

### 2026-12-24 · Ghép 39 map theo mẫu
- **Danh sách ngắn, máy điền phần chung.** `mocks/<map>.json` chỉ ghi khu (`region`) và vật riêng của map. `mock_region.py` lấy lối ra, chắn, cổng, câu đố, khu ẩn, cầu, độ phủ từ `mocks/regions.json` và `maps.json`. Sửa lỗi chung ở khu, không sửa từng map.
- **Chạy lại phải ra cùng kết quả.** Cỡ vật mốc từng to dần vì đọc từ hồ sơ cảnh đã sửa. Số gốc giữ cố định ở `mocks/base.json`.
- **Đo phần nhìn thấy của ảnh, không đo khung ảnh.** Mặt cầu có viền trong suốt nên để hở nước hai đầu.
- **Túi đất không có đường vào** phải coi là ô chặn và trồng kín, nếu không người chơi thấy bãi trống tưởng đi được.
- **Mặt không đi được không chỉ là nước.** Dung nham và mây cũng vậy: không trồng cây lên. Mây có vệt nắng vàng giống màu đất, nên chỉ tính là đất phần nối liền với đường đi.
- **Mép đường quyết định map trông xong hay chưa.** Mẫu luôn có cỏ, đá, san hô dọc mép đất và mép nước. Rải một dải riêng ở mép (`reach` 0–0,5), chừa giữa đường.
- **Đất cỏ và mặt đường cùng đi được.** Tách hai sắc bằng ngưỡng tự tính (`two_shades`) rồi mới rải cỏ lên phần cỏ (`on: "grass"`).
- Cầu dọc cần ảnh ván xoay 90 độ. Dùng ván ngang cho cầu dọc nhìn sai hướng đi.
- **Luật nhận màu chỉ bật ở khu cần.** Luật dung nham (đỏ gấp đôi xanh) áp cho mọi khu làm đất đỏ Đảo Mai Rùa và mái cam Thành Đèn Tắt trống trơn. Khai ở khu (`lava`, `clouds`).
- **Vùng xa đường để thoáng.** Phủ dày cả vùng xa làm Đảo Mai Rùa thành bãi đá lặp. Dày ở mép, thưa dần ra xa.
- **Map nối sang map ẩn có hai hồ sơ cảnh.** Ghi chung một nội dung làm bản phát hành lặng lẽ vẽ cổ điển. Chạy `map2dPackCheck.ts` hai lượt (có và không `--review`) sau mỗi lần đưa gói.

### 2026-12-24 · Chủ dự án soát 39 map, 6 lỗi chung (cách sửa chờ duyệt)
- **Bóng chân mỏng, lệch, một màu.** Bóng quái là một vệt dẹt dưới mép chân; cả 40 hồ sơ cảnh dùng chung `shadow_rgb` (30, 24, 40). Bóng phải ôm trọn các chân và lấy màu theo nền của từng map.
- **Khối sáng tối giống nhau ở mọi map.** `shading` chỉ có một bộ màu trong `assets/adventure.json`, không theo khu, không theo nguồn sáng gần đó, không theo trước / sau.
- **Chỉ nước và dung nham chuyển động.** Cổng dịch chuyển, cổng phép, bệ câu đố, suối hồi đều là ảnh tĩnh. Soát map phải đếm cả hiệu ứng, không chỉ đếm vật.
- **Chấm vật rời theo ô dự kiến báo lỗi giả.** 126/246 ảnh bị ghi "chưa đạt" nhưng bộ ghép co giãn đều và chỉnh tông lại. Chấm bằng cỡ, nền và `retouch` của cảnh đang dùng.
- **Cổng mở mà còn trụ giữa lối.** Mô tả cổng sét dài ghi "ba cọc giữ nguyên" nên trụ giữa đứng ngay trên ô đi. Lúc mở, trong lối không được còn gì; hai trạng thái phải cùng bề ngang phần thấy, vì bộ ghép co theo bề ngang đó.
- **Mọi quái quay phải** vì cả 69 ảnh gốc vẽ quay phải và hồ sơ cảnh không khai hướng. Ghép phải chọn hướng theo chỗ đứng, lật trước khi tô khối.
- **Quái đứng không có mục đích.** Quái không chặn đường (decision 091): đo 41 map thì 7/181 rương và 0/96 lối ra không thể tới mà không đi qua vùng chạm của quái. Đặt quái phải đo lối vòng.
- **Nhịp thở có mà không thấy:** cao thấp 3,5 %, một nhịp 4,8–10,4 giây. Chuyển động phải soát bằng mắt trong game ở cỡ thật.

- **Cách đã sửa (decision 103):** đổ bóng **sau** `grade` để không ngả đỏ mận; hồ vẽ nhòe không dùng bóng mép; khu tối vẫn cần bóng
  đậm; quầng sáng cùng sắc với vật, không phủ đĩa xám.
- **Che nhau phải đo bằng hình thật trong game**, không bằng hộp ước lượng: đủ mọi loài trong pool, quái đêm, thân mờ, landmark, mép tán
  vùng ẩn, cộng dồn nhiều vật che. Công cụ `scripts/maps/foeHidden.ts` (ngưỡng 20 %), chạy lại sau mỗi lần xuất gói.
- **Ô đi được theo terrain chưa chắc là đất trong tranh.** Danh sách ô cấm đứng: `scripts/maps/placeFoesPainted.json`; tranh đổi thì
  tạo lại bằng `standing.py`.
- **Trùm không kéo ra góc để canh lối**: hình bị mép map cắt. Trùm ở chỗ xứng tầm, lối ra đã có khóa "hạ Trùm".
- **Ngách sau cổng phải sâu ≥ 3 ô**: ngách 1 ô thì rương luôn đè lên cổng (Tim Rừng, Mỏ Núi).

### 2026-12-24 · Chủ dự án soát lại 41 map sau vòng sửa (decision 105)
- **Sửa sáng tối làm mờ cảnh vật.** Lớp sương xa, giảm tương phản và giảm màu cho hàng sau làm cây, đá, tường nhạt và xám. Map nhỏ, không
  cần sương xa: hàng sau chỉ tối đi 7 %, mọi hàng giữ đủ màu và tương phản. Sửa xong phải so bản trước / sau cạnh nhau bằng mắt **và** bằng
  số (`U8/so.py`: độ đậm màu, tương phản, chi tiết không được thấp hơn bản trước).
- **Game nhích ảnh ở mép map vào 40 px** (`SIDE_ROOM` trong `objectState.ts`). Công cụ phải chừa chỗ ở vị trí game vẽ (`as_drawn` trong
  `follow_mock.py`), không phải vị trí gốc: đá đã che cột đèn lối tây Đèo Núi. Quầng sáng chạm mép map phải mờ dần (`_off_sides` trong
  `objects.py`), nếu không sẽ lộ một cạnh cắt thẳng.
- **Soát cổng, lối ra ở cả hai trạng thái** bằng `scripts/maps/gateLook.ts`; soát đội thú đứng đúng ô đi được bằng `scripts/maps/partyGround.ts`.
- **Bố cục đã được khen thì không rải lại.** Nới khoảng cách rải để "đỡ dày" làm Núi và Bờ Biển trống, đá rời rạc. Bố cục được giữ ở
  `scripts/art/map2d/layouts/<map>.json` (`keep_layout.py`); bộ ghép đặt lại đúng chỗ cũ, chỉ bỏ món chạm quái, rương, cổng.
- **Gió vẽ thành vệt cát nhìn giả.** Gió chỉ nên kể gián tiếp: bóng mây trôi, lá, đốm bụi sáng thưa. Không vẽ vệt gió, hạt cát bay.
- **Khu Giông Tố phải có tia sét thật** đánh từ trời xuống mây, khoảng 3 giây một lần, tránh chỗ đội đứng; chớp trong mây thôi thì không ai thấy.
- **Ảnh heo có 18 % khoảng trống dưới móng.** Neo ở mép dưới ảnh làm đội thú lơ lửng. Neo ở móng (`FOLLOWER_FOOT`), bóng nằm ngay dưới móng.
- **Đội thú phải đứng trên đất đi được cả lúc vừa vào map.** Hàng ban đầu từng là một đường thẳng cố định nên thú đứng trên dung nham.
  Giờ hàng được dò trên ô đi được (`logic/partyTrail.ts`), và thú né mép cầu, mép vực.
- **Nhân vật không nghiêng qua lại khi đi.** Chỉ nhún 2–3 px. Thẻ trên đầu quái chỉ ghi tên, hiện dần.

## 6b. Dựng thử trong game
- Trang thử `tools/map2d/` (`/tools/map2d/trial.html`, chỉ dev): thử gói map trước khi đụng map thật, content hay save.
- Nướng sẵn vào ảnh: tông, khối sáng tối (sau khi lật), lớp chỉnh chung, bóng cố định vào nền. Để riêng: tha hóa, bóng
  phong ấn, bóng quái, ánh sáng phủ, vật đổi trạng thái.
- Vùng đi được vẽ **theo tranh đã vẽ** rồi trừ chân từng vật; xuất ảnh chồng vùng chặn để soát, và kiểm bằng đường
  đi: mỗi khu tới được, khu khóa không tới được.
- Ca phải chụp: sau thân cây, trước thân cây, qua cổng, khu ẩn mở (đủ vật), khu khóa đóng và đã mở.

## 7. Còn mở
- Cây chưa lay.
- Mỗi map mới cần tách phần riêng của Rừng Sâu trong `scripts/maps/map2dDeep.ts` (điểm duyệt, mặt nước, cổng) thành
  tham số.
- GPU tích hợp chưa đo (ngưỡng ≥ 30 fps, `MAP_2D_STANDARD` N13).
- Ảnh nguồn vẫn **ngoài git**; `ho-so.json` chưa có trường bóng và tô khối đủ chi tiết.
- Quái quay trái / phải: vẽ hai bản hay cách khác (nắng đảo khi lật).
- Heo đội và Sobi còn lệch phong cách; art Rừng Sâu là tạm (`docs/ASSET_TODO.md`).
- Độ nét: nguồn vẽ 1672 px phóng 3072; chưa quyết lượt vẽ nét.
- Bản đề xuất `docs/ADVENTURE_STORY_MAP_PROPOSAL.md` §6.6–6.7 chưa cập nhật theo §1.

### Vẽ mẫu cho cả bộ (2026-12-24, soát 30/39 mẫu)
- Khối "lối mở" màu xanh nhạt bị họa sĩ vẽ thành mặt nước ở ba map (Thung Nấm, Rừng Bóng, Thư Viện Chìm). Lượt sau dùng màu không giống nước.
- `mock_guide.py` chỉ tô ô `#`; hốc đi được nhưng tách rời đường chính không được tô nên mẫu để trống (Đường Hầm Cổ 143 ô). Lượt sau phải tô cả hốc này.
- Một đối tượng chỉ gọi bằng **một** tên trong đề bài: Rạn San Hô ghi cả "hàu" lẫn "guồng nước" nên mẫu có cả hai.

### Ba lỗi hình sau khi trả bố cục (2026-12-25)
- Quái cùng màu nền: đo khoảng cách màu quái và nền rồi mới thêm quầng sáng. Quầng phải mờ dần; viền gọn nét nhìn như hình dán.
- Chỉnh màu cầu theo **số đo cạnh nền** (trung vị màu mặt cầu và gạch hai đầu), không theo mắt: hai kiểu mặt cầu lệch hai hướng ngược nhau.
- Hình "lối mở" không đặt vật nằm giữa đường: vật chắn rẽ sang hai bên, lòng lối trống.

### Ô chặn vô hình (chủ dự án chỉ ra, 2026-12-26)
- Ô 40 px chặn cả ô dù tranh chỉ có viên đá ở góc, cầu bị chặn nửa mặt. Va chạm phải cắt theo tranh ở ô nhỏ (`walkGrid.py`).
- Nền vẽ rộng hơn ô cổng, ô lính gác thì hai đầu là tường vô hình: chêm đá thật (`walkPlugs.json`) hoặc mọc tinh thể.
- Lối phải rộng từ 40 px. Khe vừa khít 28–30 px thì phép đo bảo tới được mà người chơi kẹt.
- Đo "tới được" bằng thân người (28 × 14 px), không bằng ô liền nhau: Đèo Núi từng nghẽn ở cổ hẹp dù ô vẫn nối.
