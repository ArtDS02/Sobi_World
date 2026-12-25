# Phương án animation combat cho Sobi Adventure

Tài liệu bàn giao cho Claude Code. Mục tiêu là tạo chuyển động đủ pha cho **mọi quái vật và combat animal có thể tham chiến trong Sobi Adventure**, đưa vòng phép vào Phaser đúng mốc, và kiểm soát dung lượng phát hành cùng bộ nhớ texture. Áp dụng theo từng đợt dựa trên roster hiện hành và các quyết định gameplay đã chốt.

## 1. Kiểm kê phạm vi

- Lấy quái từ **enemies.json**, gồm quái thường, trùm, biến thể và các phase có hình hoặc hành vi riêng. Lấy chiến binh từ dữ liệu loài, cờ tham chiến và dòng Guardian trong game. Đối chiếu nguồn cá và các trường hợp đặc biệt do runtime bổ sung.
- Tại thời điểm soạn, có 33 ID quái trong **enemies.json**, 20 mục loài heo và 2 mục cá trong **lineages.json**. Đây là đầu vào kiểm kê. Tính danh sách thực tế bằng ID gameplay, ID art, phase và manifest production. Một rig có thể được dùng cho nhiều trường hợp và một trùm có thể có nhiều rig.
- Lập bảng theo **ID sinh vật → ID art/phase → hành động → ảnh đã duyệt → pose thiếu → trạng thái ráp và duyệt**. Mỗi ô ghi một trong các trạng thái **có thể dùng**, **cần bổ sung**, **đã ráp**, **đã duyệt** hoặc **không áp dụng theo gameplay**, kèm lý do cho trường hợp cuối.
- Tê Tê Khe Rỗng trong demo là mẫu art Hư Không thử nghiệm. Đưa sinh vật vào roster game cần quyết định riêng về gameplay.

Nguồn kiểm kê gồm [dữ liệu quái](../../../content/adventure/enemies.json), [dòng chiến binh](../../../content/adventure/lineages.json), [loài Farm](../../../content/farm/species.json), [manifest](../../../public/assets/manifest/assets.json) và [dữ liệu rig](../../../content/anim/rigs).

## 2. Cách đọc demo

| Tài liệu hoặc asset | Cách dùng |
| --- | --- |
| [demo-combat-intermediate-roster.html](demo-combat-intermediate-roster.html) | Mẫu duyệt chính. Chọn hệ và hành động. Chiến binh bên trái, quái bên phải trên cùng sân và dùng chung timeline để so hình. |
| **Bản trước / Thêm khung** | Đổi bản ở cùng thời điểm để xem khung mới cải thiện đoạn nào. **Tắt hòa khung** giúp cô lập từng ảnh. Nút ◀/▶ nhảy giữa các mốc pose. |
| **Trình tự khung vẽ** | Dải hình theo thời gian. Mỗi mục chứa cả hai sinh vật. Có thể bấm để nhảy đúng mốc. |
| **Mốc và ảnh nguồn cho Claude Code** | Xem tên pose, thời điểm, ID ảnh production, tên sheet và số ô đang dùng. Với phép có thêm mốc mở vòng, bung chiêu và tác động. |
| [roster-sheets](roster-sheets) và [void-pangolin](void-pangolin) | PNG nguồn của các mẫu. Có cả sheet bổ sung và ảnh vẽ lại các ô sát mép. Giữ cấu trúc đường dẫn tương đối để HTML mở offline đúng. |
| [cast-prelude-template-v6.js](cast-prelude-template-v6.js) | Mẫu tham khảo lớp vòng, VFX nguyên tố, vận sức và tuyệt kỹ. Bản HTML đã bỏ làm mờ riêng từng hạt để tránh khựng. |

Demo phủ **9 hệ, 18 sinh vật, 11 hành động mỗi sinh vật**, tương ứng **99 clip theo cặp**. Tê Tê có 44 khung vẽ chia đều cho 11 hành động và một ảnh idle gốc riêng. 17 sinh vật còn lại có 272 khung bổ sung, ghép với pose production và dùng lại một số tư thế giữa các clip. Khi lập danh sách production, dùng bảng mốc để soi từng clip và đánh dấu các pha còn thiếu. Hai bên trong demo phát cùng hành động để đối chiếu. Trong trận thật, mỗi bên nhận sự kiện riêng từ gameplay.

## 3. Quy chuẩn đủ khung

**Đủ khung nghĩa là đủ tư thế để đọc được từng pha khi tắt VFX ở tốc độ thật.** Mỗi thay đổi quan trọng về hình thể, điểm chịu lực hoặc dáng chạm cần một ảnh thể hiện rõ. Có thể dùng lại pose gốc nếu đúng góc, biểu cảm, điểm tựa và nhịp của pha đó. Ghi rõ ảnh nào dùng lại. Giữ một pose bằng thời lượng hiển thị. Nếu dùng rig hoặc hòa khung để nối, xem lại đoạn nối và vẽ thêm ảnh trung gian ở chỗ bị giật, trượt chân, nhòe hai dáng hoặc đổi hình quá lớn. **25 FPS chỉ là mốc tùy chọn khi xuất bản duyệt**, không quy định số PNG.

| Hành động | Trình tự cần thấy và mốc cần ghi |
| --- | --- |
| **Đứng yên** | Dáng gốc → hít vào hoặc chuyển trọng tâm nhẹ → thở ra → về dáng gốc. Vòng lặp liền ở cả hình và nhịp. |
| **Tấn công** | Sẵn sàng → lấy đà → bung lực → chạm → ghìm đà → hồi. Có hình rõ ở đoạn chuyển từ lấy đà sang bung lực và từ chạm sang ghìm đà. Ghi thời điểm ra đòn, chạm mục tiêu và hồi. |
| **Phòng thủ** | Hạ thân hoặc vào thế che → giữ thế → chịu lực khi đòn đến → nhả thế. Ghi mốc vào thế và mốc chặn do game xác nhận. |
| **Cast phép** | Chuẩn bị → vào thế vận sức → giữ hoặc tụ cao điểm → phóng → hồi. Ghi mốc bắt đầu vận sức, xuất hiện VFX chiêu, tác động, kết thúc và hủy khi bị ngắt. |
| **Bị đau** | Chạm → phản ứng tức thời → giật lùi hoặc chao → chống chân hoặc ghìm thân → hồi. Phản ứng bắt đầu vào sự kiện trúng đòn. |
| **Bị choáng** | Chao người → vào vòng giữ → lặp dao động nhẹ đến hết hiệu lực → thoát choáng. Có pose hoặc mốc rõ ở điểm vào, vòng lặp và điểm thoát. |
| **Né đòn** | Dồn trọng tâm → rời đường đánh → tiếp đất hoặc ổn định độ cao → hồi. Ghi mốc hiện hiệu ứng né theo kết quả trận. |
| **Tuyệt kỹ** | Chuẩn bị → vào thế vận sức và mở vòng → giữ thế/dồn lực → bung → tác động → hồi. Dùng dáng mạnh hơn cast thường. Ghi mốc vận sức, dồn lực, hiệu ứng chiêu, tác động và kết thúc riêng. |
| **Gục** | Mất thăng bằng → hạ thân → chạm đất hoặc mất lực giữ độ cao → giữ pose cuối. Clip giữ trạng thái gục cho đến khi game đổi trạng thái. |
| **Hi sinh** | Chuẩn bị → gom lực → chuyển lực → suy yếu → rời sân. Có mốc chuyển lực và mốc rời sân riêng. Chỉ tích hợp ở sinh vật có hành động hi sinh được gameplay xác nhận. |
| **Ăn mừng** | Lấy đà → bật lên hoặc nâng thân → đỉnh dáng → tiếp đất hoặc ổn định → hồi hoặc giữ dáng cuối theo cảnh. |

### Yêu cầu với ảnh và dữ liệu

- Giữ nhận diện theo pose đã duyệt, nét Sobi Farm, tỷ lệ, góc camera, ánh sáng, trang bị và điểm tựa. Với con bay, bơi hoặc lơ lửng, ghi độ cao hoặc điểm neo thân. Với chân đất, kiểm tra chân trụ. Với thân mềm và cánh, giữ hướng chuyển động và độ trễ giữa các bộ phận.
- Ảnh bàn giao theo brief nguồn và tiêu chuẩn dự án. Chừa lề trong từng ô quanh cánh, đuôi, sừng và vũ khí. Kiểm bounding box alpha, xem ở kích thước lớn và trong game. Ô thiếu hình hoặc bị cắt cần vẽ lại. Giữ riêng ảnh thân và VFX.
- Giữ quy ước ảnh bàn giao của brief. Một số sheet quái thử quay trái, trong khi nhiều rig trận hiện lưu nguồn quay phải và lật quái khi hiển thị. Chuẩn hóa theo đúng loader hiện hành và kiểm neo sau khi lật.
- Mỗi clip lưu ID art/phase, tên hành động, danh sách ảnh theo đúng thứ tự, thời lượng từng ảnh, khung gốc, vùng atlas, offset sau trim, pivot chân/thân, điểm gắn VFX, mốc gameplay, vùng lặp và trạng thái kết thúc. Mốc thời gian sắp tăng dần. Nhiều pose có thể tham chiếu cùng ảnh khi phù hợp.
- Dùng lại pipeline, schema và rig hiện có. Giữ khai báo pose riêng trong nguồn mà công cụ dựng rig đọc được, để tái sinh rig vẫn có đủ pose và nhịp.

[Chuẩn sản xuất asset](../../../asset/ASSET_PRODUCTION_STANDARD_v1.md) · [Combat art](../../../docs/animation/COMBAT_ART_GUIDE.md) · [Pipeline rig](../../../docs/animation/rig/PIPELINE.md) · [Checklist rig](../../../docs/animation/rig/ACCEPTANCE.md)

## 4. Ráp vòng phép vào Phaser

### Đồng bộ bằng sự kiện

1. **Chuẩn bị.** Sinh vật còn ở dáng chờ hoặc chuẩn bị. Sân chưa hiện vòng ngoài, vòng trong, rune, ánh sáng tụ lực hay hạt nguyên tố của lần cast đó.
2. **Vào thế vận sức.** Cùng một mốc đổi pose và mở **toàn bộ vòng phép**. Vòng dưới chân và ánh sáng quanh thân tăng dần từ mốc này. Tuyệt kỹ mở vòng phụ cùng lúc và dâng lực mạnh hơn ở pha sau. Màu và hình VFX theo hệ của chiêu. Dùng màu trung tính khi chiêu không có hệ.
3. **Bung chiêu.** Dừng vòng và ánh sáng vận sức tại **mốc VFX riêng của chiêu bắt đầu hiện**. Với chiêu có đường bay, tách mốc bung khỏi mốc chạm. Tia trúng, tia chặn và số sát thương theo kết quả thật.
4. **Ngắt cast.** Dọn vòng, hạt và ánh sáng khi trạng thái vận sức bị hủy hoặc đơn vị rời sân. Nếu nhịp trận áp dụng tua nhanh hoặc hit-stop, pose và VFX cùng đọc clock của trận. Hỗ trợ chế độ giảm chuyển động qua nhánh sẵn có.

| Mốc trong demo | Cast phép | Tuyệt kỹ |
| --- | ---: | ---: |
| Vào thế và mở vòng | 256 ms | 510 ms |
| Dồn lực mạnh | Theo clip | 1.190 ms |
| Bung chiêu | 950 ms | 1.700 ms |
| Tác động | 1.235 ms | 1.920 ms |

Các số trên là mẫu duyệt. Khi tích hợp, đối chiếu **battleMotion**, **battlePlan**, **battlePerf**, script VFX hiện có và mốc của từng skill. Một số kịch bản bắt đầu VFX ở **cast**, một số chiêu phóng ở **release**. Nhánh vòng phép hiện có trong **battlePlan** phát cue từ đầu beat. Với chiêu được chuyển sang template mới, chỉnh nguồn cue để vòng mở cùng pose vận sức và tránh chạy hai lượt vòng trên cùng một cast. Quy tắc gameplay như sát thương, thời lượng buff và chặn tiếp tục lấy từ hệ thống trận.

### Lớp hình và chi phí vẽ

- Dùng lại hình học vòng chính, vòng trong, vòng phụ và bộ hạt. Dùng cấu hình cho 9 hệ **Kim loại, Thiên nhiên, Nước, Lửa, Đất, Sấm, Bóng tối, Ánh sáng, Hư Không**. Thay màu, ấn và motif theo hệ.
- Vẽ vòng dưới chân. Chia ánh sáng và hạt thành lớp sau/trước thân. Giữ mặt và tư thế chính đọc rõ. Điểm phát chiêu gắn vào miệng, chân, vũ khí hoặc tọa độ trận tùy dữ liệu.
- Dùng pool hạt/tia và giới hạn số hiệu ứng đồng thời. Giảm hoặc bỏ làm mờ trên từng hạt khi gây khựng. Kiểm thử vòng, bóng sáng và VFX chiêu ở trận có nhiều sinh vật cùng lúc.

[Timeline trận](../../../src/areas/adventure/ui/battleMotion.ts) · [Cue VFX](../../../src/areas/adventure/ui/battlePlan.ts) · [Chọn clip và nhịp rig](../../../src/areas/adventure/ui/battlePerf.ts) · [Chuẩn animation kỹ năng](../../../docs/SKILL_ANIMATION_STANDARD.md)

## 5. Tối ưu dung lượng combat

| Mục tiêu | Cách làm |
| --- | --- |
| **Dung lượng trên đĩa và trong bộ cài** | Giữ PNG nguồn trong quy trình art. Thử WebP lossless khi tạo asset phát hành cho pose, rig và VFX có alpha. Số đo mẫu trước đây cho thấy nhóm rig + pose combat khoảng 219,6 MiB PNG có thể còn khoảng 151,3 MiB nếu tỷ lệ mẫu giữ được. Đo sau build để chốt số thực tế. |
| **Giữ nét và alpha** | So với PNG ở kích thước hiển thị trong trận. Kiểm mép trong suốt, nét mảnh, halo, màu và metadata spritesheet. Nếu thử WebP lossy cho nhóm VFX phù hợp, duyệt riêng trước khi áp dụng. |
| **Tránh trùng ảnh trong release** | Giữ ID logic ổn định và đổi đường dẫn manifest qua pipeline. Rà loader, công cụ preview và các đường dẫn đuôi cố định. Khi một nhóm chuyển đổi, build đóng gói định dạng runtime đang dùng. Gộp ảnh giống nhau nếu các tham chiếu và metadata cho phép. |
| **RAM, VRAM và thời gian nạp** | Trim biên trong suốt khi đóng atlas và giữ offset, pivot. Gom atlas theo sinh vật hoặc nhóm trận, có đệm chống lem. Nạp và làm ấm texture của đội hình cùng VFX sắp dùng trước khi phát. Giải phóng atlas riêng của trận theo vòng đời hiện có, lưu ý tài nguyên dùng chung. |
| **Tránh dừng giữa các pose** | Render từ texture đã nạp và vùng atlas đã biết. Dùng cùng ảnh cho các pose giữ. Vòng phép chạy bằng code có thể tái sử dụng theo hệ và mức chiêu. |

**WebP giảm byte trên đĩa.** Với texture RGBA thông thường, bộ nhớ sau giải mã xấp xỉ **rộng × cao × 4 byte**. Một khung 512 × 512 xấp xỉ 1 MiB trước các bản sao khác. Cắt vùng trong suốt và chỉ giữ texture đang dùng giúp giảm phần này. Đo riêng dung lượng asset xuất, thư mục sau đóng gói, bộ cài, thời gian vào trận và mức bộ nhớ khi trận chạy.

[WebP lossless và alpha](https://developers.google.com/speed/webp/docs/compression) · [Texture atlas và vòng đời texture Phaser](https://phaser.io/oss/docs/phaser/concepts/textures)

## 6. Trình tự triển khai và nghiệm thu

1. **Kiểm kê và chọn một cặp thật.** Dùng quái và chiến binh đã có pose production, có Cast phép và có ví dụ Tuyệt kỹ. Ráp thử các đoạn dễ lộ giật gồm lấy đà, chạm, ghìm đà và hồi. Chốt đường nối từ demo đến rig, schema, manifest và cue Phaser.
2. **Duyệt một đại diện mỗi nhóm hình thể trước khi nhân rộng.** Tách đợt theo thú bốn chân, thân cứng, thân mềm, bay, bơi và lơ lửng. Đưa cả các phase trùm vào bảng kiểm. Chốt tên file, thứ tự ô và pose còn thiếu để đặt art.
3. **Kiểm ở Xưởng trận và Electron.** Phát chậm, phát 1×/2×, kéo timeline, tắt/mở VFX. So đúng pha, điểm neo, tỷ lệ, chân trụ, ảnh qua mép, lật hướng, chặn thành công, đánh hụt, bị ngắt, giữ choáng lâu, gục và rời sân nếu các trường hợp đó áp dụng. Kiểm cả tải mới vào trận và các lần vào lại.
4. **Đo bản trước và sau cùng điều kiện.** Ghi kích thước đóng gói, thời gian nạp trận, RAM/VRAM quan sát được và frame time trong cảnh nhiều sinh vật hoặc Tuyệt kỹ. Chạy các kiểm tra build, asset và release của repo. Ghi rõ sinh vật nào đủ 11 hành động theo ma trận gameplay và ô nào còn chờ art hoặc duyệt.

Nguồn bổ sung cho quy chuẩn dựng pose và duyệt từng pha là **E:/AI_Project/render-asset-game/QUY-CHUAN-ANIMATION-DOI-KHANG-2D.md**.
