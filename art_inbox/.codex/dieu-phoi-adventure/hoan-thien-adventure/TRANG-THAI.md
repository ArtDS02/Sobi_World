# Adventure · Đợt 07 · 19/12/2026
- Mốc ui-popup-standard ea5d1fa8ee67405fd2ae6676d224bfe34148a827 trước commit. U8.2 chỉ đọc bc1730b4. Không push.
- M5 0/3. Chờ cấp thêm 1 lượt mỗi ca, lý do trong map/M5.md. G6–7 chưa mở. 81 bộ WebP, 33 dùng thật, 48 dự phòng. Xem dot-codex-20261219-07/BAO-CAO.md.
- [('dừng, chờ chủ', 758), ('khóa theo lệnh chủ', 117), ('đã tích hợp', 66)]

Quyết định của tôi:
1) Dung lượng: chọn C WebP 90. Giữ PNG gốc trong art_inbox. Trước khi thay, chụp trận thật so viền và chi tiết với bản PNG trên ít nhất 5 loài; lỗi thấy rõ thì báo, không thay. Không push, không viết lại lịch sử Git.
2) Chân Núi: trước khi dùng lượt, thử nắn lưới ở hai cổ hẹp trong luật lệch tranh–lưới (ô đi được trông như đá dưới 50%), giữ mép atlas. Nếu vẫn dưới 4,5 ô thì cấp thêm 1 lượt theo đề xuất M5.
3) Mở luôn Bãi Vỏ Sò và Vịnh Đắm Tàu theo cách U9 (chấm lại trước, tối đa 3 lượt mỗi ca), không chờ Chân Núi. Mở lô khi ≥ 2/3 ca đạt.
4) 48 bộ trận chưa có quái trong enemies.json: giữ nguyên, không thêm gameplay.
Xác nhận phạm vi: Đổi định dạng cả 81 bộ, giữ PNG gốc và không thêm gameplay.

BỔ SUNG 2 CHO PROMPT-CODEX-HOAN-THIEN.txt (chủ dự án, 2026-12-19, sau mốc 953696d6)

Giữ nguyên PROMPT-CODEX-HOAN-THIEN.txt và BỔ SUNG 1. Bản này thêm 4 quyết định. Ghi nguyên văn chúng vào TRANG-THAI.md.

======================================================================
QĐ3 — VÂN XIÊN: SO VỚI MẪU RỪNG SÂU, KHÔNG ĐÒI "KHÔNG CÓ VÂN" (chủ giao Claude quyết)
======================================================================
Claude đã đo. Mẫu phong cách đã duyệt tron-bo-adventure\tham-chieu\nen-rung-sau.png CŨNG có kết cấu nét hướng, và đó là đặc trưng của công cụ tạo ảnh.

Phép đo:
- Lấy độ sáng, trừ đi bản Gauss σ = 3 px để chỉ còn kết cấu mịn.
- Tính tensor cấu trúc Sobel trên vùng đất phẳng (gradient lớn mượt < 6, R > G + 15, độ sáng > 110, co biên 8 px).
- Độ nhất hướng = |(Jxx − Jyy, 2Jxy)| / (Jxx + Jyy). Biên độ = RMS gradient.

Kết quả:
| Ảnh | Độ nhất hướng | Biên độ |
|---|---|---|
| Rừng Sâu (mẫu đã duyệt) | 0,538 | 13,60 |
| Chân Núi U9-1 | 0,530 | 21,42 |
| Chân Núi U9-2 | 0,515 | 11,14 |
| Chân Núi U9-3 | 0,487 | 13,44 |

Vì vậy cổng "không vân xiên lặp" ở B3a đang đòi khắt khe hơn cả mẫu chuẩn. Đó là lý do nhánh map kẹt. Chuẩn chỉ yêu cầu "map sau không được kém Rừng Sâu".

Áp dụng:
- Thay mục vân trong B3a bằng phép SO SÁNH với mẫu: đạt khi độ nhất hướng ≤ 0,538 VÀ biên độ ≤ 1,2 × 13,60 = 16,32, cùng phép đo trên.
- Thêm điều kiện soi mắt ở 960 và 1920: vân không nổi hơn Rừng Sâu.
- Tài liệu hóa phép đo thành script trong đợt, kèm kiểm P3 bằng một phép đo khác (ví dụ phổ FFT theo góc).
- Các mục còn lại của B3a giữ nguyên.
- Chấm lại theo B3a mới, KHÔNG tốn lượt: U9-1, U9-2, U9-3 Chân Núi và 16 tranh cũ (10 ca thử + 6 chờ xem).
- Theo số đo, U9-2 và U9-3 đạt phần vân. U9-3 có túi tây tốt nhất. Nếu U9-3 qua đủ B3a mới thì chuyển sang B3b (lưới cuối, terrain, C20–C24, đi thử, save cũ) với 0 lượt mới.
- Chân Núi đạt → làm Bãi, Vịnh theo B4 (chấm lại trước, tối đa 3 lượt U9 mỗi ca nếu chưa đạt). Mở lô khi ≥ 2/3.
- Ghi bài học vào MAP_2D_LESSONS §6: "Cổng thẩm mỹ phải đặt tương đối so với mẫu đã duyệt, đo trên chính mẫu trước khi dùng làm ngưỡng."

======================================================================
QĐ4 — BA BỘ TRẬN CÒN CỜ KỸ THUẬT (Lư Xích, Thầy Tế Bóng Tối, Gương Méo)
======================================================================
- Chủ cho Codex tự quyết cách xử lý trong giới hạn: sửa kỹ thuật trên bản sao, hoặc dùng lượt theo §1A (≤ 3 / ID).
- Không duyệt theo ủy quyền khi cờ còn mở.
- Bộ nào không gỡ được cờ thì giữ hình cũ trong game và ghi "dừng, chờ chủ".

======================================================================
QĐ5 — ẢNH CHỤP TRẬN THẬT TRONG GAME (bắt buộc theo §0.4)
======================================================================
Các ảnh "thử trận" hiện có chỉ là bảng khung dựng bằng script, không phải trận trong game. E2E Adventure không chụp trận.

Với mọi bộ trận đã tích hợp, chụp trong game (dev build, thư mục save tạm, không đụng save thật):
- 1 ảnh lúc nghỉ;
- 1 ảnh lúc tung chiêu, có điểm phát;
- 1 ảnh lúc bị đánh.

Soát từng ảnh:
- cỡ quái so với bản cũ (không nhỏ hoặc to bất thường);
- chân nằm đúng sàn;
- hướng mặt đúng;
- hiệu ứng ra đúng điểm phát;
- không nháy khung khi chuyển hành động;
- FPS trận.

Bộ nào lỗi trong game thì tạm gỡ về hình cũ, sửa, rồi nối lại. Đặt ảnh vào đợt và liệt kê trong báo cáo.

======================================================================
QĐ6 — DUNG LƯỢNG ẢNH: ĐO TRƯỚC, CHƯA PUSH
======================================================================
Hiện trạng: 3.720 PNG bộ trận thêm 944 MB vào public\assets (592 MB → ~1,5 GB) và đã nằm trong 6 commit chưa push.

- Không push. Không viết lại lịch sử Git (không rebase, squash, reset). Việc gộp hay viết lại commit để bỏ 944 MB khỏi lịch sử là quyết định của chủ.
- Lập báo cáo phương án trong đợt (không đổi game), thử trên 3 loài, so ảnh trong trận:
  (a) nén PNG không mất dữ liệu: dung lượng còn lại;
  (b) giảm cỡ khung về đúng cỡ hiển thị lớn nhất × 2. Phải đo hộp hiển thị thật trong trận (u.width / u.height ở battleUnits.ts) ở 1920 × 1080;
  (c) WebP chất lượng 90 nếu Phaser / Electron của dự án nạp được. Kiểm bằng test, không đoán.
- Mỗi phương án ghi: tổng MB cho 3.720 ảnh, thời gian nạp một trận, chênh ảnh (SSIM / ΔE trên vùng thân), ảnh so trong trận.
- Đề xuất một phương án nhưng chưa áp dụng. Chờ chủ chọn.

======================================================================
THỨ TỰ
======================================================================
1. Kiểm mốc 953696d6.
2. QĐ5 (chụp trận thật).
3. QĐ4 (ba bộ còn cờ).
4. QĐ3 (chấm lại map, đi tiếp B3b nếu đạt).
5. QĐ6 (báo cáo dung lượng).
6. Làm tiếp các phần còn lại theo chỉ thị trọn gói.
Báo cáo tiếng Việt theo AGENT_RULES §7; mục "Chủ cần quyết" chỉ gồm QĐ6 và những gì thật sự bị chặn.


## Mốc trước đợt 06
# Adventure · G1–G3 và U9 · dot-codex-20261219-05
Áp dụng Bổ sung 1. Không chờ phiếu. Phiếu chủ về sau được ưu tiên. Chưa đủ §0.
- Mốc ui-popup-standard 0300bf2fa5c377d3a1ebf062b1e622496cf04112 trước commit đợt này. U8.2 chỉ đọc bc1730b4c50431a7c08d767a9abb7539ccf8207b. Kiểm Git và SHA trước khi tiếp tục.
- Dừng nhánh map B4 · Chân Núi U9 3/3 trượt B3a vì vân xiên lặp cả ba lần. Bãi 0, Vịnh 0. M5 0/3, chưa mở B3b hay lô map. G3 có 32 bộ đang chơi, 46 thử riêng và 3 vướng T3/T4. G6 có 8 nền tĩnh, 395 PNG cần nền đích. G7 chưa mở. G8 chưa đủ §0. Không chờ phiếu. Xem dot-codex-20261219-05/BAO-CAO.md trước khi mở lại.
- 356 tệp giữ ngoài. Khóa 13 ngoại lệ và D02–D09, giữ luật D05.
- [('dừng, chờ chủ', 702), ('đã duyệt', 151), ('đã tích hợp', 64), ('đạt kỹ thuật', 13), ('khóa theo lệnh chủ', 11)]
## Quyết định nguyên văn
QUYẾT ĐỊNH 1 — CHỦ ỦY QUYỀN DUYỆT, KHÔNG DỪNG CHỜ PHIẾU NỮA
======================================================================
Lời chủ dự án: "Xem như là tôi duyệt tất cả rồi đi, tôi tin kết quả Codex làm."

Áp dụng:
- Không chờ tệp duyet-*.json nữa. Các trang DUYET-*.html giữ lại để chủ xem lại sau nếu muốn. Nếu sau này có phiếu của chủ, phiếu đó thắng.
- Hạng mục được ghi "đã duyệt" khi đạt đủ cả ba điều:
  (1) qua mọi cổng tự động áp dụng cho nó (T1–T8, M, V, N tùy loại);
  (2) qua kiểm độc lập P3, tức một phép đo khác với phép đo đã dùng;
  (3) Codex soi bằng mắt trên ảnh và đồng ý.
  Khi ghi, đặt nguon_duyet = "chủ ủy quyền 2026-12-19 (dựa trên kết quả kiểm của Codex)", nguoi_kiem = "Codex".
- Hạng mục trượt cổng, "chưa phân xử", hoặc chính Codex đánh "Lỗi" thì KHÔNG được duyệt theo ủy quyền. Xử lý như bình thường: sửa kỹ thuật, dùng lượt theo §1A, hoặc ghi "dừng, chờ chủ".
- T9 (chuyển động) do Codex kết luận thay mắt chủ. Mỗi hành động phải có đủ ba thứ:
  a) số đo bước liền kề và bước quay vòng trong ngưỡng §8 (T6);
  b) dải ảnh 4 ô + onion trên 2 nền, Codex xem và ghi nhận xét ngắn;
  c) không có cờ T3/T4/T5 còn mở.
  Ghi T9 = "dat" với nguoi_kiem = "Codex (chủ ủy quyền)". Không đủ ba thứ thì T9 = "chua_kiem".
- Cách ly 356 tệp ngoài hồ sơ: coi như chủ xác nhận GIỮ NGOÀI GAME. Không xóa, không tích hợp.
- Các điểm duyệt CP1–CP4: không dừng chờ chủ. Đạt điều kiện trên thì đi tiếp.
- CP5 (chơi thử): thay bằng nghiệm thu tự động trong game, gồm e2e Adventure, ảnh chụp từng map và từng bộ trận, FPS, đi thử theo kịch bản (tới mọi lối ra, rương, cổng). Cuối cùng ghi một danh sách ngắn "chủ nên tự chơi thử" (tối đa 10 chỗ rủi ro nhất). Danh sách này không chặn tiến độ.
- Vẫn giữ: không vẽ lại ảnh đã duyệt trước đây, D02–D09, luật D05, 13 lượt ngoại lệ đóng, Cổng Ánh sáng / vòm gỗ / khóa gỗ khóa.

======================================================================
QUYẾT ĐỊNH 2 — ĐỔI CÁCH LÀM TRANH NỀN MAP (chủ giao Claude quyết)
======================================================================
Lời chủ dự án: "tôi cho phép bạn tự quyết." Claude quyết như sau.

Vì sao đổi: cả 3 ca thử dùng hết 10 lượt mà 0 ca đạt. Nguyên nhân là cách làm, không phải số lượt:
- Prompt U8.2 bảo "tô đè ảnh 1 tại chỗ, khớp CHÍNH XÁC từng đường biên" trên một sơ đồ gồm các khối bo tròn. Mô hình chép luôn các khối bo, nên tranh lộ khối và vân một hướng.
- Bề rộng lối đi lại được đo trên chính tranh, sát ngưỡng, nên viền vẽ lấn 1–2 px là trượt.
- Cả hai điểm đều làm NGƯỢC với chuẩn đã duyệt:
  - docs\maps\MAP_2D_LESSONS.md §1 bước 1: sơ đồ "đường mép lượn nhẹ, sân đừng vẽ thành hình chữ nhật".
  - Mẫu prompt Rừng Sâu art_inbox\.codex\map-2d\PROMPT-NEN.md: sơ đồ là "bố cục bắt buộc… không chép đường lượn đều đặn từng pixel", có ảnh tham chiếu phong cách.
  - MAP_2D_STANDARD §1 luật 1 và quy trình bước 2–3: va chạm lấy từ content\adventure\maps.json, vùng đi vẽ theo tranh, terrain.py so tranh với maps.json rồi mới ghi terrain.

Cách làm mới (thay §1B, G4, G5, G6 phần tranh nền, và cổng M2–M4 trong CHUAN-KY-THUAT.md §8.2):

B1. Sơ đồ hướng dẫn "lượn nhẹ" (script, không tốn lượt, không phải art ship):
- Từ hình học U8.2 (đọc từ worktree, không sửa nó) dựng sơ đồ mới:
  - bo mép tự nhiên, có lượn ở thang dưới 1 ô;
  - vùng đi được nới rộng THÊM 0,4 ô về phía vùng chặn để tranh có chỗ dư.
  - Không thu hẹp ô đi được nào. Không đổi liên thông. Không đổi ô lối ra trên lưới atlas. Không đổi ô của rương, cổng, NPC, portal, khu ẩn.
- Màu trong sơ đồ là màu vật liệu (cách của dot-claude-20261217-01\cong-cu\so_do_vat_lieu.py), không phải màu ký hiệu.
- Kiểm script:
  - mọi ô đi được cũ vẫn nằm trong vùng đi được của sơ đồ mới;
  - liên thông giữ nguyên;
  - không còn đoạn biên thẳng dài quá 3 ô;
  - ảnh trước/sau.

B2. Prompt vẽ theo đúng khung PROMPT-NEN.md (bản Rừng Sâu đã duyệt), viết riêng cho từng map:
- Bảng tham chiếu "dùng để làm gì / KHÔNG dùng để làm gì":
  - sơ đồ B1 = bố cục bắt buộc, không chép từng pixel, không lấy màu phẳng;
  - một tranh đã duyệt cùng vùng (hoặc tranh Rừng Sâu chuẩn) = phong cách.
- Bảng màu → vật liệu, bảng tọa độ vùng chính (lối đi rộng ≥ 4,8 ô), mục "Được / Không được vẽ".
- CẤM các cụm "paint in place", "trace", "exactly aligned", "keep every border".
- Tranh chỉ có mặt đất liền, đúng LESSONS §1: không cây, cầu, cổng, rương…

B3. Nghiệm thu tách hai phần:
(a) Tranh (mắt + đo màu), theo LESSONS §5 và các N-cổng nhìn được:
    - không lộ khối bo tròn hay biên thẳng;
    - không vân một hướng lặp khắp tranh;
    - đá/đất không mang màu ký hiệu (trần cam 1% chỉ cho đất đá; cát xét bằng mắt);
    - lối đi nhìn ra là lối đi;
    - nước, nham liền mạch.
(b) Lưới chơi (gameplay):
    - dựng hồ sơ cảnh scripts\art\map2d\scenes\<map>.json với vùng đi vẽ theo tranh;
    - chạy terrain.py so tranh với maps.json, ra ảnh đối chiếu;
    - lưới cuối phải đạt: lối chính ≥ 4,5 ô; C20–C24; lối ra trùng ô atlas; mọi đối tượng trên ô tới được; atlasCheck không lỗi mới; test tới được; save cũ còn chơi được (người đứng ô chặn dời về ô tới được gần nhất).
    - Lệch giữa tranh và lưới: không ô đi được nào có hơn 50% diện tích trông như vùng chặn, và không ô chặn nào trên lối chính trông như đi được.
    - Bề rộng đo trên LƯỚI CUỐI, không đo trên pixel tranh. Ngưỡng 4,5 ô không nới.
- Chỉ ghi terrain vào content\adventure\maps.json ở bước tích hợp G7, mỗi lần một map, theo MAP_2D_STANDARD.

B4. Lượt cho cách làm mới:
- Chấm lại trước, không tốn lượt: các tranh đã có của Bãi, Vịnh, Chân Núi và các tranh "chờ xem", theo B3. Tranh nào đạt thì dùng luôn.
- Ca mẫu: Chân Núi, tối đa 3 lượt mới. Mỗi lượt chỉ đổi một điều so với lượt trước, ghi sổ trước khi dùng.
- Chân Núi đạt → Bãi và Vịnh, mỗi ca tối đa 3 lượt mới (nếu chưa đạt ở bước chấm lại).
- Chân Núi hết 3 lượt mà chưa đạt → dừng nhánh map, ghi rõ lỗi lặp lại, báo trong TRANG-THAI.md. Không tự mở thêm.
- Mở lô khi ≥ 2/3 ca đạt theo B3. Thử 1 map trước (P2). Mỗi map tối đa 3 lượt theo cách mới.
- Ghi trong so-luot.json:
  - lượt cách mới tính thành chuỗi riêng "U9" cho từng ID;
  - lượt U8.2 cũ giữ nguyên lịch sử, không xóa, không đặt lại;
  - tổng số lượt dùng từ bổ sung này phải báo ở cuối mỗi phiên.

B5. Ghi bài học vào docs\maps\MAP_2D_LESSONS.md §6 ngay trong phiên:
- "Không bảo mô hình tô đè/khớp chính xác sơ đồ khối; sơ đồ phải lượn nhẹ và có dư; bề rộng đo trên lưới cuối, không trên pixel tranh."
- Kèm số liệu 3 ca U8.2 (10 lượt, 0 đạt).

Vẫn giữ:
- Map đã duyệt hoặc đang khóa (Đỉnh Giông Trôi, Bìa Rừng, Đầm Sương, Cổng Tàn Tích, Đỉnh Dung Nham và các map phụ thuộc) không vẽ lại, không đổi lưới.
- Đảo Mai Rùa mới duyệt phong cách. Thung Lũng Không Ngủ giữ.
- Không sửa worktree U8.2. Không merge hay push.

## SHA-256
518d52828316dd6b8ec33cf1b79db149894693c423b068c4284d14cae7f4c56e  duyet/DUYET-CP3-04.html
d475480727e3b75a9bbf4eb9d041bb51f4720b7ba72e2eee4cda646a56f57986  so-trang-thai.json
debe895d59cae6cd096c8fb0e4ceed3f096f0a83d3a043fece9b710adfbb3157  so-luot.json
36f8d3e79bb1792e4b4baaf53d35cd2722b545c5c35b4fc93a7c92047c6833bb  dot-codex-20261219-02/kiem/cong-kiem.json
b62eb3e67c6705ac10c7280f8452da47506d0748430b462ada24c8bf272f951d  ../dot-20261216-01/SO-CONG-VIEC.json
b3b8358f8fe5ec54457d90fe4c3fcf467c014b37433699a32b4e25c5d7c169f9  ../PROMPT-CODEX-HOAN-THIEN.txt
4b84c757572c6fe4eb118bdaf9ca8eb34b74da2c2cb5457d7fb93983c91e07a6  ../dot-codex-20261219-01/kiem/tep.tsv
bd7dd65640deff425857d95bf36750b5ef94c1fe434ab8ab9e64282fbc33d188  dot-codex-20261219-02/kiem/moc.json
c3c06077f4a2e8cbd648ab9a57fe73e8d1dca2b3e94b53cb1bb98946fa90d30b  duyet/DUYET-CACH-LY.html
8189e454b8264b7e89d62c965f00ed5163bff32bb1a83ba414ea3328e048d67c  duyet/DUYET-CP3.html
4e6721d1d8fb17ef6b50f58bf63da8941f8ad6701f467832713a722be8ad7449  duyet/DUYET-CP4.html
ecad35d8916178b066d8bb40f863560af8a5138740e6f2a76f186c58bbe408a6  duyet/DUYET-T9.html
c3b2ed288a257e7a58df250851056952457c487c20526918892e6b256461b07e  dot-codex-20261219-02/BAO-CAO.md
5a45a2c51bca8ae40d2816e132d95731b642a780bfb059b171f7ceb822f07fda  ../../../../docs/maps/MAP_2D_LESSONS.md
8913cab0c3a26249dd16d6d0b648d1f2a348ba9843768f8ae95ac200ac976852  dot-codex-20261219-02/kiem/u6.json
365199f2ca37d4dd466c6a092cd20ca50634cb581b1d91f22e8bb784676afa35  dot-codex-20261219-02/kiem/trang.json
be870f586c705dffa818b7ab07fda7a978998d1216822e82eb3359ad0ddc50f4  dot-codex-20261219-02/tran/phan-loai.tsv
4a191b992ad5d26a256b689c68bb9168a51042e20309ebc98bceb3405a44cba2  dot-codex-20261219-02/kiem/cach-ly-goi.json
29e52ff33b542f54ca1dc8a348066b9dd0c0f9cc75cce95cec0de26d7c678284  dot-codex-20261219-02/kiem/cp3-goi.json
a247a1e9d162db188249db45a541c933861f77710f55722c4ff6a57e7bcf418f  dot-codex-20261219-02/kiem/cp4-goi.json
8537af016083f933c90887a3fdb61e5484fb35be57c26c981affc9c0aea5528f  dot-codex-20261219-02/kiem/t9-goi.json
d207d65c3e91ff415fe1691dc4bb36e27342c5d3ccec6a69057db91348ed27c5  dot-codex-20261219-03/BAO-CAO.md
f168011f092e2a32b1cafc8c26cda5e27038e5cc460300fdb969f981d9a38347  dot-codex-20261219-03/cong-cu/tiep.py
7c0b5f289925ea06d628c7072037b01a793bddd45b920b0106f80fea3cd7a815  dot-codex-20261219-03/cong-cu/xuat_tran.py
6af1405f99cabaaef6424981810a05f365abd9de94a5d6f033000e4f3d4179d9  dot-codex-20261219-03/kiem/cong-kiem.json
ee3b08d078d88e7d57c491f127f4fc09a147e4188f0080bc51aa6cc4b78bdb06  dot-codex-20261219-03/kiem/moc.json
44136fa355b3678a1146ad16f7e8649e94fb4fc21fe77e8310c060f61caaff8a  dot-codex-20261219-03/kiem/phieu.json
88a540777ab4ec19b6f1f03fdd910fe0087e1587a3e21f1b67f8c5242c02d775  dot-codex-20261219-03/kiem/thu-mot.json
5288a8a1ed1525826c55144ba3cab1aff99b349b3d458f1a576b41df5199a9ab  dot-codex-20261219-03/kiem/thu-xuat.json
bf5ef6740a4da5d58a542a338575cad0db2b6c7c30eff410eb47bd70868d4a73  dot-codex-20261219-03/map/m5.json
6ca2d276895a6aa36fe0e22f5e4bad6613b72da994879d3fac8dc27e85fbe4bf  dot-codex-20261219-03/map/M5.md
a7670be5641bd5d594cd4e4594c6a7dd33320c11296a0bab4a35fb0e5f31c26c  dot-codex-20261219-03/tran/cho-t9.json
a1f236a53cd7b5e1d6255ae652ca2b5994185bdef48f014299bcdd106a6d1d03  ../dot-codex-20261219-01/cong-cu/neo.py
d923e6e1e80f9befca251f9675ff11cb3b75c6bb83c070f1f909a0dbbd935f01  ../dot-20261216-01/M0/xuat_tran.py
f8a18f73dc5e29241ab9603be593bd0b28a72e15855438854d596fcc6317dc97  dot-codex-20261219-04/BAO-CAO.md
4a099b77aca5f2e18f82308a8c3abb9728454852c5961a5a8e2e39c209276d9b  dot-codex-20261219-04/cong-cu/do.py
1f27a287bd17384569eefe96143d9725e56abaed3230b5f194e42c3841cc0948  dot-codex-20261219-04/cong-cu/dot4.py
bf3b5a33608a5b9e7101095d80c6faa37a121ffa958a6a4c2e4eb8752af502c6  dot-codex-20261219-04/cong-cu/nhan_thu.py
e48d3e3c5ec862fc4d3ef5ff29cd7de6a3338834ab1fde1f429e1184b16764b2  dot-codex-20261219-04/cong-cu/nhap.py
2c83d41c4582d570e6066acf2811760e7989dd2f9fe3b36d2ff77b3702b83803  dot-codex-20261219-04/cong-cu/sau.py
87727002b4c5e9dbafdcaeaddc02f5db3114fbe6f8c899bd0d7e19242944c963  dot-codex-20261219-04/cong-cu/truoc.py
8288e6c41a905e6ae60bf3d26c44b6d6ffc6fb2643d06d5c95990f6ab2a60dab  dot-codex-20261219-04/cong-cu/xem.py
e2161f54e95bd38c248421d7efd7ac2e34b1776b6b2b50cf476298967a2a36e5  dot-codex-20261219-04/kiem/cong-kiem.json
ca3b4df6141ba8bf32e0b73d2c1ef8dcfd3391f325b1d21cd2a4fad716380e3f  dot-codex-20261219-04/kiem/cp3-04-goi.json
5a26dd447cf69fe7fa340251a6c0fc8299557a95eba0543947eed4b11039b0da  dot-codex-20261219-04/kiem/moc.json
44136fa355b3678a1146ad16f7e8649e94fb4fc21fe77e8310c060f61caaff8a  dot-codex-20261219-04/kiem/phieu.json
27f6965380b021a9b5b937221e79723f7485ee9b487e34b91627bb25adbcf9c4  dot-codex-20261219-04/map/m5.json
5a07d1d409f4942c015498c84922c648fcef741b4fa2fbff308efc0d3e9a2fdf  dot-codex-20261219-04/map/map_coast_cove/BRIEF.md
5771eba693eec14bfa0bd3e03ca14bfffea35fd88ba3aafd386185bca0740657  dot-codex-20261219-04/map/map_coast_cove/do.json
08804e96a789f9da201953b2f5b908f6bfc63972e09f02f0a2cac59f8cce91b9  dot-codex-20261219-04/map/map_coast_cove/goc/U82-4.png
d472ad7438828bea2eee28b8808dc98028ff077b5138078114d2488b164ccb50  dot-codex-20261219-04/map/map_coast_cove/hoc-sang.png
537748713a13c78670e24b56379655a9056456b80d5295dc865f577977feb941  dot-codex-20261219-04/map/map_coast_cove/hoc-toi.png
66e0f6048a2daa871af269fc63a714e1315b7090d735d00cc605b7a9b494b478  dot-codex-20261219-04/map/map_coast_cove/kiem-hoc.json
981dcbe1840d3cd61590d2242ea58c68c697a26411b4dd10e7e8c63f7483a4d9  dot-codex-20261219-04/map/map_coast_cove/kiem-lab-lat.json
c4b59ccc4199e688cb45cbc0b48c50d88b4d6bd48d53d8666e7e22219885f244  dot-codex-20261219-04/map/map_coast_cove/prompt.json
352f5b74f6f5ddaa5fa23e19058f7002e9cd901cfed2a90dedf0fb85fe0208d7  dot-codex-20261219-04/map/map_coast_cove/sau-luot.json
95ce6d4bc930f83a043ebc5bf2ffd2636d92fecee5deedfb348c7ee7c99a58ab  dot-codex-20261219-04/map/map_coast_cove/sau.png
d83443bd7f722d9fcf229fd00e9755cb7f4c3060ef7207467769dd374ad8c25b  dot-codex-20261219-04/map/map_coast_cove/soi-sang.jpg
b553bac12729d9450c9f91a3b8f5605e9217f1421ee850c2eb1859836ea05151  dot-codex-20261219-04/map/map_coast_cove/soi-toi.jpg
cffa0b86f92bc0f6cd98f91efaa1b52f587723aa75444a5c02c36bca08a77f7f  dot-codex-20261219-04/map/map_coast_cove/truoc.json
ec056fc272d54e7bb4497eaf52b8ac0ce12fbfde338da85e4c4a55492a96f66a  dot-codex-20261219-04/map/map_coast_cove/va-cham.png
f6b8aa4ba81dfd4a06941b3f29d9f781689826a619aa15add1b432d51a52ea87  dot-codex-20261219-04/map/map_coast_cove/vat-lieu.json
6c67037a07505da678b124e358ebb43eeea138a3cfc451d973f9feccac9d7fe7  dot-codex-20261219-04/map/map_coast_cove/xam.png
e5fc9e980d7b7a1dc5e4606bc58078c1a23a1205ef6c7792eaa4bad28ed80a73  dot-codex-20261219-04/map/map_mountain_foot/BRIEF.md
d0756af9d0cdc4a333213016aba31a3fd83d8fd0131508981bde40c86a8153ab  dot-codex-20261219-04/map/map_mountain_foot/do.json
3ff4697c45e61eabcfef7bf0d521ae2ae637175a39f00d404a9e350442e7fc39  dot-codex-20261219-04/map/map_mountain_foot/goc/U82-3.png
0eb1bd0d6fad6ec306211d95437dc82414becd2d35c37c7b18f7f6f0e667a804  dot-codex-20261219-04/map/map_mountain_foot/kiem-lab-lat.json
3fa37c7a630f538fd23380767d1f74a7763e1280b75b6a1585765e6a405869a9  dot-codex-20261219-04/map/map_mountain_foot/prompt.json
09c00664d94f2685e54db755d6db33e43283307676435bef22e3c5b09abb4e80  dot-codex-20261219-04/map/map_mountain_foot/sau-luot.json
c0b6fec211c1194b62262ec79fcd7750332302f8721ff0a617b427034d95aa43  dot-codex-20261219-04/map/map_mountain_foot/sau.png
a855f1a84e005a271aed2f4700e546ecb5fd228c2adff7520589479525c44883  dot-codex-20261219-04/map/map_mountain_foot/soi-sang.jpg
7829549648fbc76a2ff51cee67c14bfd5b543b2e7ac973f91beaeebae6ffd9e1  dot-codex-20261219-04/map/map_mountain_foot/soi-toi.jpg
e0592e67958be6c1842d944631d3cecff1a993751c7b48eaa494ed688fd04dcc  dot-codex-20261219-04/map/map_mountain_foot/truoc.json
0f4d839cef72213236fb971514c21337f9e1d79806ce267b4c29db4ea05e90ac  dot-codex-20261219-04/map/map_mountain_foot/va-cham.png
5778327459b6c264ea3c132a88bd6e708d829464b6a07387b972870eb6f6a58a  dot-codex-20261219-04/map/map_mountain_foot/vat-lieu.json
6a18465b37cacfa854fda4e30f0dc437ee5f0da1e8eb3b3a4946fc8b9646f554  dot-codex-20261219-04/map/map_mountain_foot/xam.png
ac9c5c6cae640a93318828b9e5d2a9bcf64dac749dc3e7cd2659f98ec6e28620  dot-codex-20261219-04/tran/thu-meo.json
f65432d77baf2bb8613893081c85672fd5d541cd282a9e4fd55a903c851c56b1  dot-codex-20261219-04/tran/thu-nhan.json
bb1bc4b9ac3298e406594110ff43d0781e4cf0197b43270e3c356c53d58452da  ../PROMPT-CODEX-HOAN-THIEN-BO-SUNG-1.txt
1633b6e223c149a4af368a43228d1d8b3cdad82409fe1662891e553a905a1061  dot-codex-20261219-05/kiem/cong-kiem.json
1896d5475d24ab08badf4472bfff50003297a4234782fa7aae43e60fedd437c4  dot-codex-20261219-05/kiem/moc.json
07bd0ea48946b40b497e7270d396ec5ee6ca505ba28112725ed2cefd98e08857  dot-codex-20261219-05/tran/duyet.json
e3c5bc9973c1854806cab12be6c05b28f140cfc87db57002fb2632e26ffcd7f0  dot-codex-20261219-05/tran/t9.json
3e7bb5bc1254c177286bef92188b031f456121e5696d66a7c965b365665eb6e6  dot-codex-20261219-05/tran/da-nhan.json
13e8a7ca07aa2ac5b3d72477568ffbe3c5e9db08e5649000c1fe14e4cfc0e30a  dot-codex-20261219-05/tran/thu-nhan.json
4b7e0aea54abe8c95c6afb1d031597c4e93d3b79ad1ec20e8319e4d4c919bb51  ../../sobi-monsters/ket-qua/08/soot_cat/cat/soot_cat_corr_idle_1.png
3fef6370cd04b479b132a3354d97e7079b293cdad7b3e0174b4406688625c2ec  ../../sobi-monsters/ket-qua/08/soot_cat/cat/soot_cat_corr_idle_2.png
ac779120abac5dd12c62bc544c7a3005147bd940617062193d34b93017b075ae  ../../sobi-monsters/ket-qua/08/soot_cat/cat/soot_cat_corr_idle_3.png
e062d46679b6ffc0f001641ea5dd01febd2778396aa33258e3d71e3421240b34  ../../sobi-monsters/ket-qua/08/soot_cat/cat/soot_cat_corr_idle_4.png
ac64936b15b9d264efb6e4627a1fecadff44892cdb67b2699ba9c1281a8676f1  dot-codex-20261219-05/tran/mau/nhan.json
b83c695679e5533d717822204d320df7f8a4caf7f4ee620a4a3e5d53dfda1e10  dot-codex-20261219-05/map/B4.md
ff632410b0d8b435a2b05471b04453b74472e43a44735590eb3308b386be1218  dot-codex-20261219-05/map/cong-kiem.json
d03beafc6ebfff9401414c441faa4054286b3c692f293861428c09c2f66881c7  dot-codex-20261219-05/tran/mau/kiem-anh.json
6dd8cf83d44df1fd533405aea9eaa582ac73910b3f01e84469ab3ac07abec904  ../../../../public/assets/manifest/assets.json
5df41872eff60ededf3a9b3964c4faca51ec80e68c6c2b762ba9e84a38dd4ee4  ../../../../src/areas/adventure/ui/battleDrawings.json
64f4aa52162a3afcca6ba7b20595d1c4637f54b3699c2fe4bc605ec929c60b84  dot-codex-20261219-05/tran/chan.json
1df4791c64ec8b729b3cf715b62654c2f9b061911b025dc33a4be4657b81a830  dot-codex-20261219-05/tran/chinh/kiem-anh.json
194358051deca5413133a0690e556c37b9117e5d0f177f189023c26355a5fdd2  dot-codex-20261219-05/tran/dark_lamp_knight/sacrifice-2/dark_lamp_knight_corr_sacrifice_sheet-2.png
58cf16887c1251810c69ed6243d249ac711ef5db86f42fb6d813dbc3f82292d1  dot-codex-20261219-05/tran/dark_lamp_knight/sacrifice-2/do.json
4c6dc0a969ddf653b9491eaf14dd4b5508ca0a6bd7088bff9167d104d50b8078  ../../sobi-monsters/ket-qua/08/dark_lamp_knight/ho-so-khung.json
5260de7155960abcacb6c31e4d566d5dee516437ebbd22848f5ecb66378d7092  dot-codex-20261219-05/tran/dark_lamp_knight/sacrifice-2/da-nhan.json
993b2812ca1703b4b64a076eeb4554407d34e1978d48c9206f0484e2b4573127  ../../sobi-monsters/ket-qua/08/dark_lamp_knight/cat/dark_lamp_knight_corr_sacrifice_1.png
570384a35dea74558839329c262d1b86d13b39d8bf050f1c5c45179b0f89faad  ../../sobi-monsters/ket-qua/08/dark_lamp_knight/cat/dark_lamp_knight_corr_sacrifice_2.png
876163828c6cc19cdd16dfe97b6b27364ebe378efd1a759d15e276b231eee0ae  ../../sobi-monsters/ket-qua/08/dark_lamp_knight/cat/dark_lamp_knight_corr_sacrifice_3.png
5262cacd78bc19e24e1d94762014eb7bca943070a18a017d31ed1b02dd03f499  ../../sobi-monsters/ket-qua/08/dark_lamp_knight/cat/dark_lamp_knight_corr_sacrifice_4.png
dc526fbc8c71a7d0a3c3e830c8a27f01ffac9bac01a5f940e3577b3b06b6cdb7  dot-codex-20261219-05/tran/master-du.json
d61cb7f94b6daa1acb31b96d0aa4c09ec9cdc694bfe5be6ccc9e64b644cc7bb4  dot-codex-20261219-05/tran/mo-rong/kiem-anh.json
1d6a71c3b16feb4318886b324fb7e4b52f71c63bcc60ff627d87dfb06bb0bdba  dot-codex-20261219-05/kiem/phu-thuoc.json
9cb70f73395472bc42bd4f1c8d22710757f6eeaae800f244a17f84d5bb35c074  dot-codex-20261219-05/vat/du.json
396f182a8227575de415283d88b848db38b4200c3c16225f3a4772408aa2c1be  dot-codex-20261219-05/nen/du.json
33d289bd4e6f82585e169847a5e94d8e24c2986de220552fe2a0e9fa1289eaa3  dot-codex-20261219-05/BAO-CAO.md
ba662f6b671ff0ea64547069e3e5d4eb0af5b203cbc3d259ae12ce12e8816260  dot-codex-20261219-05/kiem/pha.json
9eeadc3cf0d9abbf7e5aa635dd8be2a59908d6c5bc9da934ebb81530186ca5df  dot-codex-20261219-05/kiem/ip.json
93c5a08664d1b1b0422ffc5b3cb43b465982213ce483ee55db36ec5177a85fb7  dot-codex-20261219-05/kiem/mn.json
4e7325cd5bee78de47e1a43e1a11489c9ebf72adcc46136c85e8d5407bda60c7  dot-codex-20261219-05/kiem/san.json
adead136aef34ec4e1cdc775743310c7383cc488295ac1c2e9948b682b1c9413  dot-codex-20261219-05/kiem/check-g8.log
d323320f15fca09334b992c0dde18e9166461e465a0c382ce35c69510dbf1eeb  dot-codex-20261219-05/kiem/release.log
698f4f9913b817b9829d1982fd6039388274eeba6baff446e2d5e27a14a8d3e9  dot-codex-20261219-05/kiem/e2e-r2.log
0eeb01663e1acbf5722e07d42ddf3a6050320a4aa3317fad3870aa71dd2debef  ../../../../docs/decisions/097-adventure-khung-va-nen.md
f615fc183f094542066879c59ebf867739e0c82d14493f9215fd2e4b9406d3d2  dot-codex-20261219-06/kiem/cong-kiem.json
31398e1deebb75d2a12cc5b62226a127b14efc8d5e23e062ce5e2ceeda57533f  ../PROMPT-CODEX-HOAN-THIEN-BO-SUNG-2.txt
355d0c9f92f8efc2ea3f1ea7f5639a94c0df31345eebc3764a708663dbb3505f  dot-codex-20261219-06/tran/TRAN.html
58fad96d3450460b590f3c2c6565eb463ece85690b42f4e820018aade6db4cc6  dot-codex-20261219-06/tran/do.json
64f2740d131d5313f2a99a39e381c8d3e85c9ff86f885b79298b69d2d7928da4  dot-codex-20261219-06/kiem/src5.json
e2adbd6802f0208bb075cedca5af442f7a0412adeda735a2a490ccfbf7ee114a  ../../../../src/areas/adventure/scene/battle/BattleScene.ts
fd33f2b0f6de97d79912052a4add275f2a95769f7ebf68b4aa0eead79a2f97e8  ../../../../src/areas/adventure/scene/battle/battleUnits.ts
a5e3e7a437e757bcff34e69a57eaae06415ab4aa9827c703fbfc4d1013a348cc  ../../../../src/areas/adventure/scene/battle/fxActs.ts
8d0f2c6def9ececb5514683204b94973509bc53c26373cf94573b6cca9f33984  ../../../../src/areas/adventure/scene/battle/fxPlayer.ts
b6084b1d126071f925c8783d9bbd35e9207797d356e1ea0aac807b3cd9559b8d  ../../../../src/areas/adventure/scene/battle/vfx3d/boonTeam.ts
b38e2a9b6bd22b0729ec36052fe47b899e9188420c05f0d7e4952f832a16bdcc  ../../../../src/areas/adventure/scene/battle/vfx3d/fireArea.ts
fe780e01b91bc6ddff55438024fc1098cc76900a4914e79566d4400989fcd793  ../../../../src/areas/adventure/scene/battle/vfx3d/fireHits.ts
1d5e3b6a21d0a5c9605f6fdb0b6f4660404b9ca6067cc9c9d69a5fb3dd4211b4  ../../../../src/areas/adventure/scene/battle/vfx3d/frostFx.ts
afe5d3928e7e5a1730c1945829e163102bff495ae31baa69d3f127289753ff1a  ../../../../src/areas/adventure/scene/battle/vfx3d/glowFx.ts
6cf4e62a903029aec006fa716dd499e2d05ddd7b1b5321799aab3967c42df907  ../../../../src/areas/adventure/scene/battle/vfx3d/plantHits.ts
39cfcf34fdd8d7cab0f089ad680ea21f0269545d35d000be5b0fe35701701336  ../../../../src/areas/adventure/scene/battle/vfx3d/stage3d.ts
5df5cbf7da070ed5f40bc5703fe823394268c1436d55e0aaaca8e0ca298d1db3  ../../../../src/areas/adventure/scene/battle/vfx3d/stoneExtra.ts
3dceaa386b4b1432764274b96a53b0f6e820d33cdd4646baa6dc6eb1222fad26  ../../../../src/areas/adventure/scene/battle/vfx3d/stormFx.ts
045b92501a82ef37d64306a7a88d5acca58f94a922ced5390a6e9ca87051fa0b  ../../../../src/areas/adventure/scene/battle/vfx3d/waterFx.ts
b8b906b9846d3ea4c090741fad348c0c2235b620c5043bfc54001ec9058dfa50  ../../../../src/areas/adventure/ui/battleField.ts
d8b2c355705c8306f0cb3d9a7062db5c4d4735226d8130c50c363fb17cdad761  ../../../../src/areas/adventure/ui/battleFrames.ts
d06f0fc77540c688442d5fd9cda795a8f1023dcf5b3d4d8624b78f3363c6e73e  dot-codex-20261219-06/tran/thu-nhan.json
9fff0b9589cfdc826cb6347987dee29f58148cfbe9ce8f533767c8cd3ef0b594  dot-codex-20261219-06/tran/master4.json
a3fec649aebaf496005cf2deb15e9cb8bae691c5da1d1b93e4fcc7d3709f70e0  dot-codex-20261219-06/tran/sua4/ke-hoach.json
c2c1f876dc5909d3e8eed636c6b749e3c46d76ff217d961dc266f339080982d9  dot-codex-20261219-06/tran/sua4/t9.json
2766afef6a8f48e5ad4671a39cf74d2bd96501d471ef85a14703eac2c5a9a438  ../../sobi-monsters/ket-qua/04/chain_censer/cat/chain_censer_corr_cast_3.png
9e4f0a4d0a6be63bb3c0e32e1c22da060c797a51dda29270575ac6de80e1955a  ../../sobi-monsters/ket-qua/04/chain_censer/ho-so-khung.json
073664c5da9fa8e7234c8bc4952947efd920d6be0b03b630048f72f74b40d6fa  ../../sobi-monsters/ket-qua/04/shadow_priest/cat/shadow_priest_corr_cast_3.png
4491337d5c40d5121d4af93a78163aef55ef318c3652d039926694deda7b2d95  ../../sobi-monsters/ket-qua/04/shadow_priest/cat/shadow_priest_corr_hurt_1.png
63b4405d87604f0b94e4a3293334adf88bf96b5183766aec4c71de1b0d8ae04f  ../../sobi-monsters/ket-qua/04/shadow_priest/cat/shadow_priest_corr_hurt_4.png
493c164a00858c9f2965ec648b1396abc5adf2e840034c36f1c420754eb50978  ../../sobi-monsters/ket-qua/04/shadow_priest/cat/shadow_priest_corr_ultimate_4.png
778abb40dfeab28444ea9990d5c6cc699941ffc24ad2376c947f2298c44b0417  ../../sobi-monsters/ket-qua/04/shadow_priest/ho-so-khung.json
1da5ab3c56a448db363a89d0113c96a0cd403972a93abb38bfccf5581db19233  ../../sobi-monsters/ket-qua/10/guard_crooked_mirror/cat/guard_crooked_mirror_corr_hurt_1.png
0c6b6de9b457d08eacc4ca97ee88ab6040270dc60ae46c527b75686a73de222b  ../../sobi-monsters/ket-qua/10/guard_crooked_mirror/cat/guard_crooked_mirror_corr_hurt_3.png
212d831581f068336d9f1d2993215701854d14d85d5fb82d9a43f6eba5e683d7  ../../sobi-monsters/ket-qua/10/guard_crooked_mirror/cat/guard_crooked_mirror_corr_hurt_4.png
42b58cb3e3a329cebfa8b3dbce28076152113826292fb35f05d8475a91de3f3b  dot-codex-20261219-06/tran/bo4/kiem.json
3052a532c822021101eb5c15d69df5d7ad1d1b34d34f30b180ddf12f2d02a584  dot-codex-20261219-06/tran/bo4/plan.json
054b615eae01624beed78bb164c4ca8a95ddc7d62998d6c95d336727e6ad8553  dot-codex-20261219-06/map/so.json
3f8bf9e32a17d0e8f27087b9037aab4b5e85b2eae138281fd1d1afd9953fbd82  dot-codex-20261219-06/map/cham.json
0dd5abc104202d0753ff3315435c40fd310e7506b256670b5c9fa69e57b750fa  ../../../../docs/PROGRESS.md
123a09e3e5a4bf11595126beccc0bf4df32884567ed7d21d46118fc9b9111b47  ../../../../docs/ASSET_TODO.md
10d8503fde1fb4870f5dbe501e47a7000711e0af0bc53f0a18cf0b17b2ed0781  ../../../../docs/decisions/098-adventure-kiem-tranh-va-tran.md
857fbf4ff4fef68bb6fa6163ffc740d4afc85963a34b4ac607502451e8b5f577  dot-codex-20261219-06/map/b3b/ket.json
7b4bc631685784223465c09ccf6b4d7afbac66075d9858c2f3a10704b69af4fd  dot-codex-20261219-06/map/b3b/di.json
0d63e8b64e3a563895476801f1db0159ce0c9948815500cb185d2287c5a76e13  dot-codex-20261219-06/nen/game6/timing.json
97946210dd66836d03a47ed1c6bbcd3668b120a8a33180d9aec1d12ccd814a1a  dot-codex-20261219-06/map/M5.md
7994da1e1130b0411a841d22b2e7ea7c639a24719e8f32ec72fe689f2f668977  dot-codex-20261219-06/nen/QD6.md
aeb36ce51d280a74bc98a0640b34a2f5fe4b39bb4293ba4b8c2a98f401b0fb66  dot-codex-20261219-06/nen/tong.json
9195aaa7ba1478cd1041e896465841320e88af24791ff0be33af9f18fd83ecf7  dot-codex-20261219-06/nen/game6/ssim.json
f37d583e0b9859e5f5d50754677958288325a84323638230ceefe0c0987a30f6  dot-codex-20261219-06/kiem/phu-thuoc.json
bb4a1a815622ce8981cdbe44d4e6d8f8ca8e93c98b78b6f3e027ed959864ae36  dot-codex-20261219-06/kiem/ip.json
2c62b1a8c001ce956f794697a9526e77ee769f62c15935256884749380893856  dot-codex-20261219-06/BAO-CAO.md
6e71895d4c675baee4100fa259db54f002ee6e06f65d71eddfee0e71303bd2ef  dot-codex-20261219-06/kiem/check-g8.log
d323320f15fca09334b992c0dde18e9166461e465a0c382ce35c69510dbf1eeb  dot-codex-20261219-06/kiem/release.log
31bb4a9697148ec99416afe1f634f57ecf281194db6f0a3699736e4fa66f4bc9  dot-codex-20261219-07/kiem/cong-kiem.json
137092db82d2a7e10709dc3f2ebcddba98a280492c147fda54414de37de2fc38  dot-codex-20261219-07/QUYET-DINH.txt
d4654562a14c631a0dc604322abbc929694660322e918b57c42a9ecefe2b778e  dot-codex-20261219-07/nen/nguon.json
874105a67063b636e674259caed146d0cbfc23bca18c15f6d7f64dca4fb3b164  dot-codex-20261219-07/map/nan.json
9b6da5f410caab8d8df60a4e36c1ca5d9bab49a0cfa69246165ae9aac6c5435a  dot-codex-20261219-07/map/map_mountain_foot/U9-4/prompt.json
9abd0062a188a7c03262cb015034f15d3a0086c1ae8052364966ae5c0c967d89  dot-codex-20261219-07/map/map_mountain_foot/U9-4/BRIEF.md
a73ce3502c691c4f2abd8351c43bfcbf60a39c3b976052f34f853daa3b325913  dot-codex-20261219-07/map/map_mountain_foot/b1.json
fb3e068270f664c3e2886215560bfaa05f0fad143bf72a51d41c6077f9d873a8  dot-codex-20261219-07/map/map_mountain_foot/b1-p3.json
b55ac1825dc74f4bceafd84be9c21233a6f8a3b79234a7e890e7eb7dab08c24d  dot-codex-20261219-07/map/map_mountain_foot/so-do.png
2a88130899b26636f3f290e6a3b031451d49812178f0312cee2d2bdb03085fb0  ../../tron-bo-adventure/tham-chieu/nen-rung-sau.png
e49235d61e293a444add1503e3b4bbcc78d91282e867aab6e42e6f5cd9553eef  dot-codex-20261219-07/nen/vien/SO.md
03ff9b45ee73a8774a8f0b5695168bfa2abe5fb3b40434b09327ccf8c29a29e5  dot-codex-20261219-07/nen/vien/ssim.json
41f76a15197a3986ade51b71990db5510ab206948c955423927e9d4fd274e5a1  dot-codex-20261219-07/nen/goi.json
07048f81afb6a5b0f1ba108c76c9319694ad9ff76be4a37df891bce20219f4f3  dot-codex-20261219-07/nen/ket.json
ea5a149164c49ae46c6c29039d30ce321b6a72aaec5ae6eed6f954a226f9c364  dot-codex-20261219-07/map/map_coast_beach/U9-1/prompt.json
6ffb1cd02e11db1cf0a1beba9b8d55fffb2d4013d1fce394be39fedb8c248c2b  dot-codex-20261219-07/map/map_coast_beach/U9-1/BRIEF.md
c1f10fcfa90ff06f1bb16595e2c2020aa185acbbb425ae4edf902c72037c7c53  dot-codex-20261219-07/map/map_coast_beach/b1.json
0163ec9fce68d7036a33e90b9da2aea0c2533fb179b9c9ad531327372b7b2b98  dot-codex-20261219-07/map/map_coast_beach/b1-p3.json
462feb69924cd2269c59d0ccb220c75169027f901c1b6cd89d16f73726c74d0a  dot-codex-20261219-07/map/map_coast_beach/so-do.png
c0fd2b6eace5d5d067d31fe489f6898189657e2c722bee1320c9a2093902d08c  dot-codex-20261219-07/map/map_coast_cove/U9-1/prompt.json
ba3bfd58c3811bbac897eb64ec3d51fc6e5fd94aed289fe29b04128066f06696  dot-codex-20261219-07/map/map_coast_cove/U9-1/BRIEF.md
6605a6ef34a6b892bee118d8c9de30f79d592a51466f7ab7684ae7b8f30aac50  dot-codex-20261219-07/map/map_coast_cove/b1.json
cf10d8e29bd71abe6c6ab11c12dbdf51f61938d67073955de8cea519f8af5a26  dot-codex-20261219-07/map/map_coast_cove/b1-p3.json
c23f8e8ee36c4f5af0ccde165a7ba286551b9abb52ee93789a901539232fb668  dot-codex-20261219-07/map/map_coast_cove/so-do.png
ff9ec27bdac3ea9b9a3c29f69b67ad310007c5b73e3ac9fecc03d38fe52887fc  dot-codex-20261219-07/map/map_mountain_foot/U9-4/goc.png
5c8da0d477b80ace38dfb95f98f39dc7691ccbffc624304c97c6a0d18b74c6bb  dot-codex-20261219-07/map/map_mountain_foot/U9-4/so.json
9e565c09692bcec61f6c16f619d9f4061b4089799a862096daa3dad9bf49b4d7  dot-codex-20261219-07/map/map_mountain_foot/U9-4/qd3.json
302d755936826c0a314dfe14e1f88d9fd6101b7131d7110e99fbf9e5c45ac63d  dot-codex-20261219-07/map/map_mountain_foot/U9-4/toi.jpg
b580057b7857f4fbd5d1cb7a71de342922997543f478d6367ae4a5c3d5e52a6b  dot-codex-20261219-07/map/map_mountain_foot/U9-4/sang.jpg
a670c4da09c78b85ad9a484438a0a2614e35916fe0faed9e9c0c4a3a5424b7dc  dot-codex-20261219-07/map/map_mountain_foot/U9-4/xam.jpg
81eb461bd06560787558ed4d7745114cf2408d6717115172a5398db54ef4c0e6  dot-codex-20261219-07/map/map_mountain_foot/U9-4/-1-960.png
8a423c11fed073d6663aaa0051fe2a7e5fe462b68eadfb31ed17b3692dfeeece  dot-codex-20261219-07/map/map_mountain_foot/U9-4/-1-1920.png
e3f5de57f63210dab447031d576b3dd678aa6a92820c0c013118a3fe7c1c66dd  dot-codex-20261219-07/map/map_mountain_foot/U9-4/b3b/ket.json
26e79a7882bef056153d64eca9f6a0dc6630ec53c67aad01f30e4b6797bc5e9d  dot-codex-20261219-07/map/map_mountain_foot/U9-4/b3b/di.json
90d591a3cf132b77e1013c9e69067cbdfc628918d0c0fedce2f7eb62ca1a80f2  dot-codex-20261219-07/map/map_mountain_foot/U9-4/b3b/atlas.png
ea0beb23aa6acf2f72c7b7cc6f92dafffe2c0d5610fdb94de82ea61e71971c4a  dot-codex-20261219-07/map/map_mountain_foot/U9-4/b3b/game.png
9956e822789a1b18149004907f3972fb00da1ecb95e99d0c7d5f5d3c0422da19  dot-codex-20261219-07/map/map_mountain_foot/U9-4/b3b/luoi.png
7c815f224d17e3bb7faabcee4077891bbeab2ef05820fd2b2362518a73faf839  dot-codex-20261219-07/map/map_mountain_foot/U9-4/b3b/thu-m1.json
0efc2f8dd0fc5d3ce3febad3c8432af2d6462bafa006eb1c2058c5fd616da0c7  dot-codex-20261219-07/map/map_mountain_foot/U9-4/p3.json
5883b94eff74b9e7d34919c1687b22faa65cb8b83105688a3f43baa000fe32ff  dot-codex-20261219-07/map/map_mountain_foot/U9-4/soi.md
d65575dcbe9867a4bc907c40fac39c8c95576df00c120d41a93a25e55bf3dd0d  dot-codex-20261219-07/map/map_coast_beach/U9-1/goc.png
5b19e9bd03568f4c430c497501f73cbb3f9bfcae6e3f7fee74dc4aa1d779ad7b  dot-codex-20261219-07/map/map_coast_beach/U9-1/so.json
ec87ebc3a4d1021b21e39cbedc71b61addd7c9f10d9731078b8ec7c2bc8fd242  dot-codex-20261219-07/map/map_coast_beach/U9-1/qd3.json
ceb78831568102abdeeaf857df1c1d5e21553f6500361d10af5dac942a40ac5c  dot-codex-20261219-07/map/map_coast_beach/U9-1/toi.jpg
f45d871b24cd08e97fc9600697302db30f98dfcd3ca099d7e2466b9c92f073d4  dot-codex-20261219-07/map/map_coast_beach/U9-1/sang.jpg
b8a67a2d8f21aa0cf6ba0866a419d26d0597696b8dca264e13cd381e996355c5  dot-codex-20261219-07/map/map_coast_beach/U9-1/xam.jpg
81feb7a254d1c95a2c1b2fd3b5b690b8857729e4030f546d825b93b142abc0cc  dot-codex-20261219-07/map/map_coast_beach/U9-1/-1-960.png
95d4b41c47fccda3818799af0c2c076e255144b8d3c92885819a526ae5bff5a2  dot-codex-20261219-07/map/map_coast_beach/U9-1/-1-1920.png
55d7691dea125cad5fa4a1a139fcdb75325f341ae72dc1b8f03e9bcbfc8d061e  dot-codex-20261219-07/map/map_coast_beach/U9-1/b3b/ket.json
b1db115175fcf27f3ee41a2c14bddfc46a576271149ecd00f531bfa9b45e76ad  dot-codex-20261219-07/map/map_coast_beach/U9-1/b3b/di.json
088eeaf11e88deb40f26d909704f3fc9c70d60e7a64d5e54c47e069212bb113d  dot-codex-20261219-07/map/map_coast_beach/U9-1/b3b/atlas.png
4c200665c522f0e9ec96c77258210e567460e3af569a4b52527f75ac7cea7f94  dot-codex-20261219-07/map/map_coast_beach/U9-1/b3b/game.png
2f1d374eb4e69814fd71299368d94b85fd4c1c22616e062adf4a96b6459fc534  dot-codex-20261219-07/map/map_coast_beach/U9-1/b3b/luoi.png
8a871fecfda643f55d22aada2c2fcee8f565aea8de65391c44d8471bdd0c4b69  dot-codex-20261219-07/map/map_coast_beach/U9-1/b3b/thu-m1.json
62424ce2baa806ecd5c0d2204efad869ce99b856fe8af5f3480efd2f85bdc682  dot-codex-20261219-07/map/map_coast_beach/U9-1/mep.json
9f3c45b42f61ba809ca52de03a9b3fe856f5396104dde8ccb27ff6d77bfd1e3f  dot-codex-20261219-07/map/map_coast_beach/U9-1/mep.png
c3bd62a941c17e86b797368d7d4a189acafaa473ddfb51018e90c7144afe11c8  dot-codex-20261219-07/map/map_coast_beach/U9-1/soi.md
022d79104fbe79a36c053f668bcef89b32de67450427afb74164b5c0ae1f32c6  dot-codex-20261219-07/map/map_coast_cove/U9-1/goc.png
7ee6ff15ea01a82e1fd2a387c2c7d63f3ca94d3589a01d16213466cfa1cc6e23  dot-codex-20261219-07/map/map_coast_cove/U9-1/so.json
cf7e2d775f2487a2fd16dbcceeed4fab2680826d8083adb9e03e002b8305218e  dot-codex-20261219-07/map/map_coast_cove/U9-1/qd3.json
9fc651f41490b218edca34d3e5064a3f375cbc937a9c64f1c049361d8e517d7b  dot-codex-20261219-07/map/map_coast_cove/U9-1/toi.jpg
42eb25178e4b39645b32b3a956cb2c62d725af3b87ebe4291d33f933f3deec88  dot-codex-20261219-07/map/map_coast_cove/U9-1/sang.jpg
cae7d7b81b26978002bbcd8821ccfca5d9fb1f3df53dba5097786a9c54d09bbe  dot-codex-20261219-07/map/map_coast_cove/U9-1/xam.jpg
4ee44a225af68fd78e07f9c6aa89f7fec90e3b227335e9ea9c04a30a6665833a  dot-codex-20261219-07/map/map_coast_cove/U9-1/-1-960.png
711316c0d628866afcdd207e0df2b64aacb6ddf8bf288c2c829683ad0241cca6  dot-codex-20261219-07/map/map_coast_cove/U9-1/-1-1920.png
9d984825765f2be2bbc388e12088c515cc5617cb6c0aa2f4a44e5d2dbc571962  dot-codex-20261219-07/map/map_coast_cove/U9-1/b3b/ket.json
8eee326ae39a422c2865c2f9a2980ebe18b093460848b2408b61706bb3a053e0  dot-codex-20261219-07/map/map_coast_cove/U9-1/b3b/di.json
04cf06f09d2d111f198ed2b7ceddcbf7c9d8095a7f7cc88024139f40ba09dd3f  dot-codex-20261219-07/map/map_coast_cove/U9-1/b3b/atlas.png
1386a432fb555f57e56d67afda1dfda0778a159b0579e6c0dfe9c1de4d4ca6bf  dot-codex-20261219-07/map/map_coast_cove/U9-1/b3b/game.png
d2ab23736fb492acfc262d5a5998a99bc1e991d5ee082023b00d1e0155716fcc  dot-codex-20261219-07/map/map_coast_cove/U9-1/b3b/luoi.png
c964442da761aac8ebc4cf671caeb09bfa820e9ae4ee535978ca366d6cfddcfa  dot-codex-20261219-07/map/map_coast_cove/U9-1/b3b/thu-m1.json
1d11e0521d665d1eafe793566498e7c23ffdda3533bcf8335a542880c484990b  dot-codex-20261219-07/map/map_coast_cove/U9-1/mep.json
2b0ea060309db5bdbbd991b8f59162e979a3aa5cd3c00580c7c753ad4677be8d  dot-codex-20261219-07/map/map_coast_cove/U9-1/mep.png
139155ee388fe4be1e387a651d5fabfb64572e0a75e5ba5535f8523e2c3e77b2  dot-codex-20261219-07/map/map_coast_cove/U9-1/soi.md
e8813fbd3ad19510750b63b5e0b0284419e648f926c88423e475d89515fc2d03  dot-codex-20261219-07/map/map_coast_beach/U9-2/prompt.json
0481155c9bb9bc7bce11c6154d23a227682a4e922586705fd6f04a33371c95ed  dot-codex-20261219-07/map/map_coast_beach/U9-2/BRIEF.md
01d3f1512cc30e2a8250890f8ee58a66dbeaa76fc9d21ad1fa51c0552e881534  dot-codex-20261219-07/map/map_coast_cove/U9-2/prompt.json
b1590d06f5ae6326e285d97dc34f573e3fcdf2b769aad0f12ab7aa82dce55cde  dot-codex-20261219-07/map/map_coast_cove/U9-2/BRIEF.md
a1fe521c00e34ce3260183170e432258719309b05815e5a6b2d3819d0016e999  dot-codex-20261219-07/map/map_coast_beach/U9-2/goc.png
d10e73e5da21f646a0abe0c2ba46e3775f554432f8bd262a43fdfc6a42e3da46  dot-codex-20261219-07/map/map_coast_beach/U9-2/so.json
b35ed991338f545ef498b4d303f818c84f19df77d6468bd0310aec9134aa8bbc  dot-codex-20261219-07/map/map_coast_beach/U9-2/qd3.json
e4ac34d0b63f64b0215ef46024c627cf7527c13a54f04a92067bcef7c7d49976  dot-codex-20261219-07/map/map_coast_beach/U9-2/toi.jpg
6de350cd3b3b43ff86a2dccae81e442cf5408b6955e5b95aa5868958def3c39b  dot-codex-20261219-07/map/map_coast_beach/U9-2/sang.jpg
44b4debd1fb3cc00d9fadee132c4c26a87adf2ae34cbe5260ecbb053375be0a1  dot-codex-20261219-07/map/map_coast_beach/U9-2/xam.jpg
615046219e77218a8dfd991e3f3bba6d8945bed8bd61b5f9042c15e2020b9c20  dot-codex-20261219-07/map/map_coast_beach/U9-2/-1-960.png
b7e4e1598e245ebf670143d753fe0aff20c953391af642804c1ecce72b3d2779  dot-codex-20261219-07/map/map_coast_beach/U9-2/-1-1920.png
79cbf607f99cd3c5df2615d9eb81c9c58a435d5c0c6a1ee9d2ec7734a7f8a677  dot-codex-20261219-07/map/map_coast_beach/U9-2/soi.md
c78131f5249c62fdfc0cd63e9708313e8b2c69a18609cc048babf1b96d5e9ae0  dot-codex-20261219-07/map/map_coast_beach/U9-3/prompt.json
21fa4ec292ca61ee6d50ac4245daf9a27aa31e41f0a7475b171d749c0378fb66  dot-codex-20261219-07/map/map_coast_beach/U9-3/BRIEF.md
b02e93d9021146f57f50890f50ec72f540a1874e8965377098acac079e4aa52f  dot-codex-20261219-07/map/map_coast_cove/U9-2/goc.png
95f4eb79544ea2103b8cbbb2ef42c1d4927764e28c474248d9d31d146abaf659  dot-codex-20261219-07/map/map_coast_cove/U9-2/so.json
2df8e59a8644218f42637e8f3b41110d42bcf8b7cfce7aaf2f65ec507fb8f4b5  dot-codex-20261219-07/map/map_coast_cove/U9-2/qd3.json
f2577e65b25fd5927d84af40f642483b244fd900bbba823f7a9db176d83d864e  dot-codex-20261219-07/map/map_coast_cove/U9-2/toi.jpg
cbd999d7db1e0e894bc6ff2ac904809b7a6549169129abd36f2753475b8bf735  dot-codex-20261219-07/map/map_coast_cove/U9-2/sang.jpg
27043974a0b61dbe1a51c260b8dc60417497ae94ae03b17446faf01215da0214  dot-codex-20261219-07/map/map_coast_cove/U9-2/xam.jpg
f986ee52f2b5c35f9d8da17e4b4abc5c975cd10d27f766eea2257424c85a578e  dot-codex-20261219-07/map/map_coast_cove/U9-2/-1-960.png
0c498d3877add0b7945a959bf6bffc58a18c6dffb3dcbe80ffeb905b3286480f  dot-codex-20261219-07/map/map_coast_cove/U9-2/-1-1920.png
a81e8b961015fe729e655fb47bbbd5630591b49a470b9e08c53123ec5b674a39  dot-codex-20261219-07/map/map_coast_cove/U9-2/soi.md
868c1a97a8b93b6c847977004d18ef61b052b68bdfd337c7ae762f3b48f77cc9  dot-codex-20261219-07/map/map_coast_cove/U9-3/prompt.json
ae8da94fce92d9cb02bf324d6d69551f0c6c48fafe402839c1dbd0b56787c70c  dot-codex-20261219-07/map/map_coast_cove/U9-3/BRIEF.md
747f5a9f8fbd7f05519eb8850c5fcac4c3724867f33573430db454c0f80d2fb2  dot-codex-20261219-07/map/map_coast_beach/U9-3/goc.png
2ffddea9f9cf5fb1a923a05119df3dd87208846c2d91d60f61de62086fb0afc1  dot-codex-20261219-07/map/map_coast_beach/U9-3/so.json
66276c71c25718ad1c5f6624a4720109ef1ce44a942e735b328cce437e6e9715  dot-codex-20261219-07/map/map_coast_beach/U9-3/qd3.json
63006c1e41a0ebadbafe65f77b35c1a43fac4318c4391684fb095bc2bc2b9bbb  dot-codex-20261219-07/map/map_coast_beach/U9-3/toi.jpg
6893ec5301617873e4fc2d70fcd02eecf8a2b6057c5b5b142ace87b02b8b3087  dot-codex-20261219-07/map/map_coast_beach/U9-3/sang.jpg
1f9ef96dff83e660c36217b348118c0ea2572724840613d76ce1e45224030ebc  dot-codex-20261219-07/map/map_coast_beach/U9-3/xam.jpg
94c13522ac10bd220be520a32f5ddea1266e15dc8c85f84c211fb279ec892f1d  dot-codex-20261219-07/map/map_coast_beach/U9-3/-1-960.png
67f3c1bb6d05025d7171ef4b6e016c19c387b87fa911a160e00452a1a6858e2b  dot-codex-20261219-07/map/map_coast_beach/U9-3/-1-1920.png
bad1f895e323a89856a9170d5b56301d0350e452afea979d279fc5e4450679d0  dot-codex-20261219-07/map/map_coast_beach/U9-3/b3b/ket.json
061043da42574bd79776c60516c47adfcaae3c4070f79431fb0b5e1bde6650da  dot-codex-20261219-07/map/map_coast_beach/U9-3/b3b/di.json
030c0cce65b8abc1f9381e4c8edd142660c76538e86cebb39d57cd226b315842  dot-codex-20261219-07/map/map_coast_beach/U9-3/b3b/atlas.png
7c97bc670a59d3056b40eacbf8bb8961b4e42859f7623ab1500187d235bdf2db  dot-codex-20261219-07/map/map_coast_beach/U9-3/b3b/game.png
887a66fce4289b5e0c823167b579a32cb2b6de4dc2d9215e46ca32d1814ba30c  dot-codex-20261219-07/map/map_coast_beach/U9-3/b3b/luoi.png
4aba21ac725e2644ebe500819ff17dba9fcb25eb464d0caf46ebeff9772254ba  dot-codex-20261219-07/map/map_coast_beach/U9-3/b3b/thu-m1.json
ab76fa8fb174d05b2a1a40afa3cc589bcc0e23aef92e6bf70796e68271637ae4  dot-codex-20261219-07/map/map_coast_beach/U9-3/mep.json
15f70618250efd4c39fd44b89dcc050613fef5006ecc22cc56f48235cdacf691  dot-codex-20261219-07/map/map_coast_beach/U9-3/nan/ket.json
8c13a44f4fde2517d83f69aa239506ec44b5e6cc65609f89cef3b28e737a4950  dot-codex-20261219-07/map/map_coast_beach/U9-3/nan/di.json
baa6ecff0f087a9ad3dbd02669d6b1e52725b4b82fdbd6fa5cd3a16cd3d4c887  dot-codex-20261219-07/map/map_coast_beach/U9-3/nan/luoi.png
2631b0887c778c103ea3a7e1992f9cd3caaba41a53edee808b3ce4359096aa94  dot-codex-20261219-07/map/map_coast_beach/U9-3/nan/thu-m1.json
fefa1e824cd20b5dd8e5008e2b743b9d571471e00d979678d61de6a811481b24  dot-codex-20261219-07/map/map_coast_beach/U9-3/nan/p3.json
dc7e3301f74520470ed1720cb191a62517c09bce5e8e921dacdffee905592216  dot-codex-20261219-07/map/map_coast_beach/U9-3/nan/do.json
662f9958a3250d7caf770c6d69819a3b5f626119ff64a97397fe941937af16b8  dot-codex-20261219-07/map/map_coast_beach/U9-3/nan/sau.png
58e474200df9484394ec464d1b4287098f90e5bf043884749ae0af8e01c7e991  dot-codex-20261219-07/map/map_coast_beach/U9-3/soi.md
5bf4230fc2505bb34bfa54602bcb4a3f3387908539ef6ca9ecc910bf8da17c61  dot-codex-20261219-07/map/map_coast_cove/U9-3/goc.png
4948e7bce85770ab262a08c1f7f41ab15ae16b05faf3aa82ed68104e483e43b1  dot-codex-20261219-07/map/map_coast_cove/U9-3/so.json
896906b4513afa82b8a4e6c7e10ac0673fb9f2c668f482eb2f03cbc18ca307a7  dot-codex-20261219-07/map/map_coast_cove/U9-3/qd3.json
5f565e9cd585205291d096eb1ddee186224564e2d4763f413c5f51788e41269d  dot-codex-20261219-07/map/map_coast_cove/U9-3/toi.jpg
9f70b2aa47987ed0170548d437446cf0f9aa47c5f52571dab1c7272fdd6e9770  dot-codex-20261219-07/map/map_coast_cove/U9-3/sang.jpg
aa74c7dcab94dc54e412c0c7a728a1552d5eb06f7bc0aeee6d681e8fc23479bd  dot-codex-20261219-07/map/map_coast_cove/U9-3/xam.jpg
98ee00eb27ce38269b95d55354a89bdf2f7e09692a4754fd479aca4adced4312  dot-codex-20261219-07/map/map_coast_cove/U9-3/-1-960.png
b472096d0517dd36b8ff85651aadb5431b8f4d3ba7da8088438677c41f0a5e4a  dot-codex-20261219-07/map/map_coast_cove/U9-3/-1-1920.png
b9dffe7c01e892c5e21625eaa1f46498ca8977f32adaa09ea857b38dc1af89be  dot-codex-20261219-07/map/map_coast_cove/U9-3/b3b/ket.json
b617a898b09250e8c38b06e9c441c88b00d40e11f3e222bf384bb8c93954d096  dot-codex-20261219-07/map/map_coast_cove/U9-3/b3b/di.json
a8bef38e143753d53adb4bf2319020965ffa6fb597455e1c5cbab5a387c8a39d  dot-codex-20261219-07/map/map_coast_cove/U9-3/b3b/atlas.png
efef081cde041e7a62c6076c35bf73d40c4c6ecfd3647edaea3825d22fa6a59e  dot-codex-20261219-07/map/map_coast_cove/U9-3/b3b/game.png
3dccf0cb2c78ec91c21952dcd0fea88cf7d3982befb6f7e44eb092a2901afae2  dot-codex-20261219-07/map/map_coast_cove/U9-3/b3b/luoi.png
1b14a91f004fb584980c4bae4db9929f61dc0c7b345f75a728f5e40f36e5ec26  dot-codex-20261219-07/map/map_coast_cove/U9-3/b3b/thu-m1.json
5f664b062f3218e4720380b83fedc60634ed9575049161b420bf126a1c12ef09  dot-codex-20261219-07/map/map_coast_cove/U9-3/mep.json
c2a775100aacba18eb69a70fc8cec51605bb30c11b6168e5d3c07e4781676049  dot-codex-20261219-07/map/map_coast_cove/U9-3/sat/ket.json
73a9e0b3dbc7fff65fc4c5c6b37f4944f51386caed6a5f44c76e2629da908b0d  dot-codex-20261219-07/map/map_coast_cove/U9-3/sat/di.json
7737d1e763fd533ee02c615da80817e18f95b83adb2d8e614aa029518e7ec534  dot-codex-20261219-07/map/map_coast_cove/U9-3/sat/luoi.png
ec8b06db740445d9d96b748aebab9db934edf89626561452dc16c558d24c3ed6  dot-codex-20261219-07/map/map_coast_cove/U9-3/sat/thu-m1.json
40ea5419489e8c9f3df734f1a2c4c2446fac0fe28ec2a6980e141fcaf34c25b4  dot-codex-20261219-07/map/map_coast_cove/U9-3/sat/p3.json
a704f5c0b4acebc496d31b570f256c14a099e7403834f41432d37a51ffb7c33d  dot-codex-20261219-07/map/map_coast_cove/U9-3/sat/do.json
55dcad536030455c4a52dd4cc62bb47ce1e91e608d599ff0a1dd41df54d85e6f  dot-codex-20261219-07/map/map_coast_cove/U9-3/sat/sau.png
451fed716466b3dec3171ff77258555200b4a26ebe5055b83eb6c6841e59f600  dot-codex-20261219-07/map/map_coast_cove/U9-3/sat/co.png
7b51981658b17e50c2bf869fa4c8768e62de0cd830bece0658cfba27c50e41d0  dot-codex-20261219-07/map/map_coast_cove/U9-3/soi.md
d2efc188a539f700b11bcfcefe366287c783e34c8fb15bc038186d9b79a33d84  ../../../../docs/decisions/099-adventure-webp-va-luoi.md
163c2718b9f41a9f2c0ce13d3ff5cc6b2c7db8ea7343848721ecd2c5e12a1616  dot-codex-20261219-07/map/M5.md
f72a84b3ccc363e9539c280e8b083ef22345614915efe39b08f41c6b79540694  dot-codex-20261219-07/BAO-CAO.md
957c75a49f318f2059a06fd41989fc8acfff05781a12d120602b3f3387ef3aff  dot-codex-20261219-07/kiem/phu-thuoc.json
658547ae36e4471854afe62ef4be0409afc6192828a0e04dddf6ffc0f7ead888  dot-codex-20261219-07/kiem/ip.json
24328e2f0075d102a67fab4e4b0e6dabf33377e203c8aaeae30eb90932390e55  dot-codex-20261219-07/kiem/check-g8.log
7251b3403d3546b674e6939eff4985f20e2b120563b7e07abe84f468d5bea3d9  dot-codex-20261219-07/kiem/e2e-schema.log
d323320f15fca09334b992c0dde18e9166461e465a0c382ce35c69510dbf1eeb  dot-codex-20261219-07/kiem/release.log
eaf2cc40b6bc9170a6d08512beeedff9b544f59c92ca755c7d89813dbad7475d  dot-codex-20261219-07/nen/doi-chieu.json
0236205a4b9b9cc2de0c5a8ce58f6a3ef52a50900925975ca24bd4cbfc7ff0ae  dot-codex-20261219-07/nen/sau/ket-qua-6.json
e647c59d0861e3e23a5acc9e46ac6093b169afe507faae7b3042b7b0086a1bdd  ../../../../scripts/assets/check.ts
93e63687f6a0089b8533e8a4a2e6bab6a92f2f3757cdfc221b16ce86b3c0af34  ../../../../src/core/assets/manifestSchema.ts

## Lượt dùng theo ID, chi tiết gốc và phần còn trong so-luot.json
Đợt 07 dùng 7 lượt. Chân Núi U9-4, Bãi U9-1..3, Vịnh U9-1..3. Tổng từ Bổ sung 1 là 11 gồm 10 U9 và 1 Kỵ Sĩ. Hết lượt cả 3 ca, lô chưa mở.
Đợt 06 dùng 0 lượt. Từ Bổ sung 1 dùng 4 lượt (Chân Núi 3, Kỵ Sĩ 1).
Đợt 05 dùng 4 lượt. B/map_mountain_foot U9 1–3 và F/dark_lamp_knight corr_sacrifice_sheet 2/3. Không mở lại 13 ngoại lệ.
- A/map_coast_beach null bổ sung 0
- A/map_coast_cove null bổ sung 0
- A/map_coast_reef null bổ sung 0
- A/map_coast_sunken null bổ sung 0
- A/map_coast_whirl null bổ sung 0
- A/map_darklamp_citadel null bổ sung 0
- A/map_darklamp_clock null bổ sung 0
- A/map_darklamp_fountain null bổ sung 0
- A/map_darklamp_library null bổ sung 0
- A/map_darklamp_lighthouse null bổ sung 0
- A/map_forest_deep null bổ sung 0
- A/map_forest_edge null bổ sung 0
- A/map_forest_falls null bổ sung 0
- A/map_forest_heart null bổ sung 0
- A/map_forest_hollow null bổ sung 0
- A/map_forest_marsh null bổ sung 0
- A/map_mountain_foot null bổ sung 0
- A/map_mountain_mine null bổ sung 0
- A/map_mountain_pass null bổ sung 0
- A/map_mountain_peak null bổ sung 0
- A/map_mountain_tunnels null bổ sung 0
- A/map_ruins_crypt null bổ sung 0
- A/map_ruins_gate null bổ sung 0
- A/map_ruins_hall null bổ sung 0
- A/map_ruins_sanctum null bổ sung 0
- A/map_ruins_workshop null bổ sung 0
- A/map_sleepless_gate null bổ sung 0
- A/map_sleepless_hill null bổ sung 0
- A/map_sleepless_loom null bổ sung 0
- A/map_sleepless_shade null bổ sung 0
- A/map_sleepless_village null bổ sung 0
- A/map_storm_eyrie null bổ sung 0
- A/map_storm_isles null bổ sung 0
- A/map_storm_landing null bổ sung 0
- A/map_storm_nest null bổ sung 0
- A/map_storm_rods null bổ sung 0
- A/map_turtle_crown null bổ sung 0
- A/map_turtle_fossil null bổ sung 0
- A/map_turtle_ridge null bổ sung 0
- A/map_turtle_shore null bổ sung 0
- A/map_turtle_slide null bổ sung 0
- B/map_coast_beach 3 bổ sung 0 · U9 0/3, chưa mở
- B/map_coast_cove 3 bổ sung 0 ngoại lệ 19/12 {'cap': 1, 'dung': 1, 'con': 0, 'ly_do': 'Chỉ giữ đủ bề rộng cát ở đầu túi tây bằng cách thu gờ đá về phía đá. Giữ nguyên hõm và tuyến.'} · U9 0/3, chưa mở
- B/map_coast_reef 1 bổ sung 0
- B/map_coast_sunken 0 bổ sung 0
- B/map_coast_whirl 1 bổ sung 0
- B/map_darklamp_citadel 2 bổ sung 0
- B/map_darklamp_clock 0 bổ sung 0
- B/map_darklamp_fountain 0 bổ sung 0
- B/map_darklamp_library 0 bổ sung 0
- B/map_darklamp_lighthouse 2 bổ sung 0
- B/map_forest_deep null bổ sung 0
- B/map_forest_edge 3 bổ sung 0
- B/map_forest_falls 3 bổ sung 0
- B/map_forest_heart 1 bổ sung 0
- B/map_forest_hollow 0 bổ sung 0
- B/map_forest_marsh 3 bổ sung 0
- B/map_mountain_foot 3 bổ sung 0 · U9 3/3, dừng B4
- B/map_mountain_mine 1 bổ sung 0
- B/map_mountain_pass 0 bổ sung 0
- B/map_mountain_peak null bổ sung 0
- B/map_mountain_tunnels 1 bổ sung 0
- B/map_ruins_crypt 1 bổ sung 0
- B/map_ruins_gate 3 bổ sung 0
- B/map_ruins_hall 1 bổ sung 0
- B/map_ruins_sanctum 0 bổ sung 0
- B/map_ruins_workshop 0 bổ sung 0
- B/map_sleepless_gate 0 bổ sung 0
- B/map_sleepless_hill 0 bổ sung 0
- B/map_sleepless_loom 0 bổ sung 0
- B/map_sleepless_shade 0 bổ sung 0
- B/map_sleepless_village 0 bổ sung 0
- B/map_storm_eyrie 0 bổ sung 0
- B/map_storm_isles 0 bổ sung 0
- B/map_storm_landing 0 bổ sung 0
- B/map_storm_nest 0 bổ sung 0
- B/map_storm_rods 0 bổ sung 0
- B/map_turtle_crown 0 bổ sung 0
- B/map_turtle_fossil 0 bổ sung 0
- B/map_turtle_ridge 0 bổ sung 0
- B/map_turtle_shore 0 bổ sung 0
- B/map_turtle_slide 0 bổ sung 0
- C/dao_mai_rua 3 bổ sung 0
- C/dinh_giong 1 bổ sung 0
- C/hang_xoay_nuoc 3 bổ sung 0
- C/khoang_lang 3 bổ sung 0
- C/thanh_chim 2 bổ sung 0
- C/thanh_den_tat 3 bổ sung 0
- C/the_hollow 1 bổ sung 0
- C/thung_khong_ngu 2 bổ sung 0
- C/xuong_tuong 2 bổ sung 0
- D/bien/accent__rong_kho_a 0 bổ sung 0
- D/bien/accent__san_ho_a 1 bổ sung 0
- D/bien/accent__san_ho_b 1 bổ sung 0
- D/bien/accent__san_ho_c 2 bổ sung 0
- D/bien/accent__vo_so_a 0 bổ sung 0
- D/bien/accent__vo_so_b 0 bổ sung 0
- D/bien/bark__co_than_a 0 bổ sung 0
- D/bien/bark__co_than_b 0 bổ sung 0
- D/bien/foliage__bui_bien_a 0 bổ sung 0
- D/bien/foliage__bui_bien_b 0 bổ sung 0
- D/bien/foliage__bui_bien_c 0 bổ sung 0
- D/bien/foliage__co_tan_a 0 bổ sung 0
- D/bien/foliage__co_tan_b 0 bổ sung 0
- D/bien/foliage__phu_c1_a 0 bổ sung 0
- D/bien/stone__da_bo_a 0 bổ sung 0
- D/bien/stone__da_bo_b 0 bổ sung 0
- D/bien/stone__da_bo_c 0 bổ sung 0
- D/bien/stone__da_ha_a 0 bổ sung 0
- D/bien/stone__da_ha_b 0 bổ sung 0
- D/bien/stone__phu_c2_a 3 bổ sung 0
- D/bien/stone__phu_c3_a 0 bổ sung 0
- D/bien/stone__vat_moc_c1 0 bổ sung 0
- D/bien/stone__vat_moc_c2 2 bổ sung 0
- D/bien/wood__cau_van_doc 2 bổ sung 0
- D/bien/wood__cau_van_goc 1 bổ sung 0
- D/bien/wood__cau_van_ngang 2 bổ sung 0
- D/bien/wood__choi_ca 0 bổ sung 0
- D/bien/wood__coc_cau_van 0 bổ sung 0
- D/bien/wood__go_troi_a 0 bổ sung 0
- D/bien/wood__go_troi_b 0 bổ sung 0
- D/bien/wood__neo 0 bổ sung 0
- D/bien/wood__phao 0 bổ sung 0
- D/bien/wood__thung_hang 0 bổ sung 0
- D/bien/wood__vat_moc_c3 0 bổ sung 0
- D/dao_mai_rua/accent__goi_y_loi_an_dao_mai_rua null bổ sung 0
- D/dao_mai_rua/accent__goi_y_loi_an_dao_mai_rua/png 1 bổ sung 0
- D/dao_mai_rua/bark__re_da_troi_a 1 bổ sung 0
- D/dao_mai_rua/bark__re_da_troi_b 1 bổ sung 0
- D/dao_mai_rua/bark__vat_moc_cay_co_mai_than 3 bổ sung 0
- D/dao_mai_rua/foliage__co_da_a 2 bổ sung 0
- D/dao_mai_rua/foliage__co_da_b 1 bổ sung 0
- D/dao_mai_rua/foliage__vat_moc_cay_co_mai_tan 1 bổ sung 0
- D/dao_mai_rua/loi_khoa_doc null bổ sung 0
- D/dao_mai_rua/loi_khoa_ngang null bổ sung 0
- D/dao_mai_rua/loi_mo_doc null bổ sung 0
- D/dao_mai_rua/loi_mo_ngang null bổ sung 0
- D/dao_mai_rua/magic__suoi_hoi_dao_mai_rua null bổ sung 0
- D/dao_mai_rua/magic__suoi_hoi_dao_mai_rua/png 1 bổ sung 0
- D/dao_mai_rua/moc-1 null bổ sung 0
- D/dao_mai_rua/moc-2 null bổ sung 0
- D/dao_mai_rua/moc-3 null bổ sung 0
- D/dao_mai_rua/moc-4 null bổ sung 0
- D/dao_mai_rua/moc-5 null bổ sung 0
- D/dao_mai_rua/phu null bổ sung 0
- D/dao_mai_rua/sapling__bach_lun_a 1 bổ sung 0
- D/dao_mai_rua/sapling__bach_lun_b 1 bổ sung 0
- D/dao_mai_rua/stone__bia_dao_mai_rua null bổ sung 0
- D/dao_mai_rua/stone__bia_dao_mai_rua/png 1 bổ sung 0
- D/dao_mai_rua/stone__cau_mai_a_lan_can_sau 1 bổ sung 0
- D/dao_mai_rua/stone__cau_mai_a_lan_can_truoc 1 bổ sung 0
- D/dao_mai_rua/stone__cau_mai_a_mat 2 bổ sung 0
- D/dao_mai_rua/stone__cau_mai_b_lan_can_sau 1 bổ sung 0
- D/dao_mai_rua/stone__cau_mai_b_lan_can_truoc 1 bổ sung 0
- D/dao_mai_rua/stone__cau_mai_b_mat 1 bổ sung 0
- D/dao_mai_rua/stone__cot_da_phien_a 1 bổ sung 0
- D/dao_mai_rua/stone__cot_da_phien_b 1 bổ sung 0
- D/dao_mai_rua/stone__da_vay_mai_a 1 bổ sung 0
- D/dao_mai_rua/stone__da_vay_mai_b 2 bổ sung 0
- D/dao_mai_rua/stone__loi_dao_mai_rua_duong_khoa_doc 3 bổ sung 0
- D/dao_mai_rua/stone__loi_dao_mai_rua_duong_khoa_ngang 1 bổ sung 0
- D/dao_mai_rua/stone__loi_dao_mai_rua_duong_mo_doc 1 bổ sung 0
- D/dao_mai_rua/stone__loi_dao_mai_rua_duong_mo_ngang 1 bổ sung 0
- D/dao_mai_rua/stone__phu_dao_mai_rua 2 bổ sung 0
- D/dao_mai_rua/stone__vat_moc_cot_nghieng 1 bổ sung 0
- D/dao_mai_rua/stone__vat_moc_dau_rua 1 bổ sung 0
- D/dao_mai_rua/stone__vat_moc_hoa_thach 2 bổ sung 0
- D/dao_mai_rua/stone__vat_moc_mai_nut 1 bổ sung 0
- D/dao_mai_rua/stone__vay_hoa_thach_a 1 bổ sung 0
- D/dao_mai_rua/stone__vay_hoa_thach_b 1 bổ sung 0
- D/dao_mai_rua/vat-1 null bổ sung 0
- D/dao_mai_rua/vat-2 null bổ sung 0
- D/dao_mai_rua/vat-3 null bổ sung 0
- D/dao_mai_rua/vat-4 null bổ sung 0
- D/dao_mai_rua/vat-5 null bổ sung 0
- D/dao_mai_rua/vat-6 null bổ sung 0
- D/dao_mai_rua/vat-7 null bổ sung 0
- D/dinh_giong/accent__goi_y_loi_an_dinh_giong null bổ sung 0
- D/dinh_giong/accent__goi_y_loi_an_dinh_giong/png 1 bổ sung 0
- D/dinh_giong/foliage__co_gio_a 2 bổ sung 0
- D/dinh_giong/foliage__co_gio_b 2 bổ sung 0
- D/dinh_giong/foliage__vat_moc_to_may 1 bổ sung 0
- D/dinh_giong/loi_khoa_doc null bổ sung 0
- D/dinh_giong/loi_khoa_ngang null bổ sung 0
- D/dinh_giong/loi_mo_doc null bổ sung 0
- D/dinh_giong/loi_mo_ngang null bổ sung 0
- D/dinh_giong/magic__suoi_hoi_dinh_giong null bổ sung 0
- D/dinh_giong/magic__suoi_hoi_dinh_giong/png 1 bổ sung 0
- D/dinh_giong/moc-1 null bổ sung 0
- D/dinh_giong/moc-2 null bổ sung 0
- D/dinh_giong/moc-3 null bổ sung 0
- D/dinh_giong/moc-4 null bổ sung 0
- D/dinh_giong/moc-5 null bổ sung 0
- D/dinh_giong/phu null bổ sung 0
- D/dinh_giong/sapling__thong_gio_a 1 bổ sung 0
- D/dinh_giong/sapling__thong_gio_b 1 bổ sung 0
- D/dinh_giong/stone__bia_dinh_giong null bổ sung 0
- D/dinh_giong/stone__bia_dinh_giong/png 1 bổ sung 0
- D/dinh_giong/stone__cot_thu_loi_a 1 bổ sung 0
- D/dinh_giong/stone__cot_thu_loi_b 1 bổ sung 0
- D/dinh_giong/stone__da_troi_a 1 bổ sung 0
- D/dinh_giong/stone__da_troi_b 1 bổ sung 0
- D/dinh_giong/stone__granit_a 1 bổ sung 0
- D/dinh_giong/stone__granit_b 1 bổ sung 0
- D/dinh_giong/stone__phu_dinh_giong 2 bổ sung 0
- D/dinh_giong/stone__vat_moc_chim_gio 1 bổ sung 0
- D/dinh_giong/stone__vat_moc_neo_xich 1 bổ sung 0
- D/dinh_giong/stone__vat_moc_thu_loi_lon 1 bổ sung 0
- D/dinh_giong/stone__vat_moc_vong_dong 2 bổ sung 0
- D/dinh_giong/vat-1 null bổ sung 0
- D/dinh_giong/vat-2 null bổ sung 0
- D/dinh_giong/vat-3 null bổ sung 0
- D/dinh_giong/vat-4 null bổ sung 0
- D/dinh_giong/vat-5 null bổ sung 0
- D/dinh_giong/vat-6 null bổ sung 0
- D/dinh_giong/vat-7 null bổ sung 0
- D/dinh_giong/wood__cau_day_a_lan_can_sau 1 bổ sung 0
- D/dinh_giong/wood__cau_day_a_lan_can_truoc 2 bổ sung 0
- D/dinh_giong/wood__cau_day_a_mat 1 bổ sung 0
- D/dinh_giong/wood__cau_day_b_day_phai 1 bổ sung 0
- D/dinh_giong/wood__cau_day_b_day_trai 1 bổ sung 0
- D/dinh_giong/wood__cau_day_b_mat 1 bổ sung 0
- D/dinh_giong/wood__cot_co_bac_a 1 bổ sung 0
- D/dinh_giong/wood__cot_co_bac_b 1 bổ sung 0
- D/dinh_giong/wood__loi_dinh_giong_duong_khoa_doc 1 bổ sung 0
- D/dinh_giong/wood__loi_dinh_giong_duong_khoa_ngang 1 bổ sung 0
- D/dinh_giong/wood__loi_dinh_giong_duong_mo_doc 1 bổ sung 0
- D/dinh_giong/wood__loi_dinh_giong_duong_mo_ngang 1 bổ sung 0
- D/hang_xoay_nuoc/accent__goi_y_loi_an_hang_xoay_nuoc 1 bổ sung 0
- D/hang_xoay_nuoc/magic__suoi_hoi_hang_xoay_nuoc 1 bổ sung 0
- D/hang_xoay_nuoc/stone__bia_hang_xoay_nuoc 3 bổ sung 1
- D/hang_xoay_nuoc/stone__da_uot_a 3 bổ sung 1
- D/hang_xoay_nuoc/stone__da_uot_b 3 bổ sung 0
- D/hang_xoay_nuoc/stone__go_da_tron_a 1 bổ sung 0
- D/hang_xoay_nuoc/stone__go_da_tron_b 3 bổ sung 1
- D/hang_xoay_nuoc/stone__loi_hang_xoay_nuoc_khoa_doc 1 bổ sung 0
- D/hang_xoay_nuoc/stone__loi_hang_xoay_nuoc_khoa_doc_vom 1 bổ sung 0
- D/hang_xoay_nuoc/stone__loi_hang_xoay_nuoc_khoa_ngang 3 bổ sung 0
- D/hang_xoay_nuoc/stone__loi_hang_xoay_nuoc_khoa_ngang_vom 3 bổ sung 0
- D/hang_xoay_nuoc/stone__loi_hang_xoay_nuoc_mo_doc 2 bổ sung 0
- D/hang_xoay_nuoc/stone__loi_hang_xoay_nuoc_mo_doc_vom 2 bổ sung 0
- D/hang_xoay_nuoc/stone__loi_hang_xoay_nuoc_mo_ngang 2 bổ sung 0
- D/hang_xoay_nuoc/stone__loi_hang_xoay_nuoc_mo_ngang_vom 2 bổ sung 0
- D/hang_xoay_nuoc/stone__mang_da_a 1 bổ sung 0
- D/hang_xoay_nuoc/stone__mang_da_b 2 bổ sung 0
- D/hang_xoay_nuoc/stone__nhu_ru_a 3 bổ sung 1
- D/hang_xoay_nuoc/stone__nhu_ru_b 3 bổ sung 1
- D/hang_xoay_nuoc/stone__phu_khu_an 3 bổ sung 0
- D/hang_xoay_nuoc/stone__vat_moc_vom_xoay_oc 1 bổ sung 0
- D/mau/bui_a null bổ sung 0
- D/mau/bui_b null bổ sung 0
- D/mau/bui_c null bổ sung 0
- D/mau/cau_lan_can_sau null bổ sung 0
- D/mau/cau_lan_can_truoc null bổ sung 0
- D/mau/cau_mat null bổ sung 0
- D/mau/cay_lon_a_tan null bổ sung 0
- D/mau/cay_lon_a_than null bổ sung 0
- D/mau/cay_lon_b_tan null bổ sung 0
- D/mau/cay_lon_b_than null bổ sung 0
- D/mau/cay_nho_a null bổ sung 0
- D/mau/cay_nho_b null bổ sung 0
- D/mau/cong_cot_phai null bổ sung 0
- D/mau/cong_cot_trai null bổ sung 0
- D/mau/cong_vom null bổ sung 0
- D/mau/da_a null bổ sung 0
- D/mau/da_b null bổ sung 0
- D/mau/da_c null bổ sung 0
- D/mau/goi_y_loi_an null bổ sung 0
- D/mau/hoa_thap_a null bổ sung 0
- D/mau/hoa_thap_b null bổ sung 0
- D/mau/hoa_thap_c null bổ sung 0
- D/mau/kho_vach_phai null bổ sung 0
- D/mau/kho_vach_sau null bổ sung 0
- D/mau/kho_vach_trai null bổ sung 0
- D/mau/la_sen_a null bổ sung 0
- D/mau/la_sen_b null bổ sung 0
- D/mau/lau_say_a null bổ sung 0
- D/mau/lau_say_b null bổ sung 0
- D/mau/phu_khu_an null bổ sung 0
- D/mau/soi_a null bổ sung 0
- D/mau/soi_b null bổ sung 0
- D/nui/foliage__bui_kho_a 0 bổ sung 0
- D/nui/foliage__bui_kho_b 0 bổ sung 0
- D/nui/foliage__bui_kho_c 0 bổ sung 0
- D/nui/magic__tinh_the_quang_a 0 bổ sung 0
- D/nui/magic__tinh_the_quang_b 0 bổ sung 0
- D/nui/magic__tinh_the_quang_c 0 bổ sung 0
- D/nui/sapling__thong_kho_a 0 bổ sung 0
- D/nui/sapling__thong_kho_b 0 bổ sung 0
- D/nui/stone__cau_da_lan_can_sau 0 bổ sung 0
- D/nui/stone__cau_da_lan_can_truoc 0 bổ sung 0
- D/nui/stone__cau_da_mat 0 bổ sung 0
- D/nui/stone__cot_da_a 0 bổ sung 0
- D/nui/stone__cot_da_b 0 bổ sung 0
- D/nui/stone__da_tang_a 0 bổ sung 0
- D/nui/stone__da_tang_b 0 bổ sung 0
- D/nui/stone__da_tang_c 0 bổ sung 0
- D/nui/stone__lo_ren_bo_hoang 1 bổ sung 0
- D/nui/stone__phu_m1_a 0 bổ sung 0
- D/nui/stone__phu_m2_a 0 bổ sung 0
- D/nui/stone__phu_m3_a 0 bổ sung 0
- D/nui/stone__phu_n4_a 0 bổ sung 0
- D/nui/stone__phu_n5_a 3 bổ sung 0
- D/nui/stone__soi_nui_a 0 bổ sung 0
- D/nui/stone__soi_nui_b 0 bổ sung 0
- D/nui/stone__vach_dau_phai 0 bổ sung 0
- D/nui/stone__vach_dau_trai 0 bổ sung 0
- D/nui/stone__vach_doan_a 0 bổ sung 0
- D/nui/stone__vach_doan_b 0 bổ sung 0
- D/nui/stone__vach_doan_c 0 bổ sung 0
- D/nui/stone__vat_moc_m3 0 bổ sung 0
- D/nui/stone__vat_moc_n4 0 bổ sung 0
- D/nui/stone__vat_moc_n5 1 bổ sung 0
- D/nui/wood__cau_go_nui 0 bổ sung 0
- D/nui/wood__khung_chong_ham 1 bổ sung 0
- D/nui/wood__ray_mo_doc 0 bổ sung 0
- D/nui/wood__ray_mo_ngang 0 bổ sung 0
- D/nui/wood__vat_moc_m1 0 bổ sung 0
- D/nui/wood__vat_moc_m2 0 bổ sung 0
- D/nui/wood__xe_gooong 0 bổ sung 0
- D/rung/accent__nam_phat_sang_a 0 bổ sung 0
- D/rung/accent__nam_phat_sang_b 0 bổ sung 0
- D/rung/accent__nam_phat_sang_c 0 bổ sung 0
- D/rung/bark__cay_chet_a 0 bổ sung 0
- D/rung/bark__cay_chet_b 0 bổ sung 0
- D/rung/bark__cay_lon_c_than 3 bổ sung 0
- D/rung/bark__cay_ngap_a 3 bổ sung 0
- D/rung/bark__cay_ngap_b 3 bổ sung 0
- D/rung/bark__re_troi_a 0 bổ sung 0
- D/rung/bark__re_troi_b 0 bổ sung 0
- D/rung/bark__vat_moc_f1 2 bổ sung 0
- D/rung/bark__vat_moc_f3 0 bổ sung 0
- D/rung/bark__vat_moc_n2 0 bổ sung 0
- D/rung/foliage__cay_lon_c_tan 1 bổ sung 0
- D/rung/foliage__co_dam_a 2 bổ sung 0
- D/rung/foliage__co_dam_b 3 bổ sung 0
- D/rung/foliage__co_dam_c 3 bổ sung 1
- D/rung/foliage__phu_f1_a 1 bổ sung 0
- D/rung/foliage__phu_f2_a 2 bổ sung 0
- D/rung/foliage__phu_f3_a 0 bổ sung 0
- D/rung/foliage__phu_n1_a 0 bổ sung 0
- D/rung/foliage__phu_n2_a 0 bổ sung 0
- D/rung/foliage__phu_n3_a 1 bổ sung 0
- D/rung/foliage__vat_moc_f1_tan 1 bổ sung 0
- D/rung/sapling__nam_cao_a 0 bổ sung 0
- D/rung/sapling__nam_cao_b 0 bổ sung 0
- D/rung/sapling__vat_moc_n1 0 bổ sung 0
- D/rung/stone__bac_da_thac 0 bổ sung 0
- D/rung/stone__da_reu_uot_a 0 bổ sung 0
- D/rung/stone__da_reu_uot_b 0 bổ sung 0
- D/rung/stone__da_reu_uot_c 0 bổ sung 0
- D/rung/stone__vat_moc_f2 2 bổ sung 0
- D/rung/wood__cau_ngan 2 bổ sung 0
- D/rung/wood__vat_moc_n3 1 bổ sung 0
- D/tan-tich/foliage__bui_tan_tich_a 1 bổ sung 0
- D/tan-tich/foliage__bui_tan_tich_b 1 bổ sung 0
- D/tan-tich/foliage__bui_tan_tich_c 1 bổ sung 0
- D/tan-tich/foliage__day_leo_tuong_a 3 bổ sung 0
- D/tan-tich/foliage__day_leo_tuong_b 1 bổ sung 0
- D/tan-tich/magic__den_rune_a 1 bổ sung 0
- D/tan-tich/magic__den_rune_b 1 bổ sung 0
- D/tan-tich/magic__vat_moc_r3 0 bổ sung 0
- D/tan-tich/stone__bac_da_a 0 bổ sung 0
- D/tan-tich/stone__bac_da_b 0 bổ sung 0
- D/tan-tich/stone__be_tho 1 bổ sung 0
- D/tan-tich/stone__cot_dung_a 1 bổ sung 0
- D/tan-tich/stone__cot_dung_b 1 bổ sung 0
- D/tan-tich/stone__cot_gay_a 1 bổ sung 0
- D/tan-tich/stone__cot_gay_b 1 bổ sung 0
- D/tan-tich/stone__cot_gay_c 1 bổ sung 0
- D/tan-tich/stone__da_lat_vo_a 1 bổ sung 0
- D/tan-tich/stone__da_lat_vo_b 2 bổ sung 0
- D/tan-tich/stone__da_lat_vo_c 1 bổ sung 0
- D/tan-tich/stone__phu_n6_a 0 bổ sung 0
- D/tan-tich/stone__phu_r1_a 1 bổ sung 0
- D/tan-tich/stone__phu_r2_a 0 bổ sung 0
- D/tan-tich/stone__phu_r3_a 0 bổ sung 0
- D/tan-tich/stone__tuong_dau_phai 1 bổ sung 0
- D/tan-tich/stone__tuong_dau_trai 1 bổ sung 0
- D/tan-tich/stone__tuong_doan_a 3 bổ sung 0
- D/tan-tich/stone__tuong_doan_b 3 bổ sung 0
- D/tan-tich/stone__tuong_doan_c 3 bổ sung 0
- D/tan-tich/stone__tuong_doc_a 2 bổ sung 0
- D/tan-tich/stone__tuong_doc_b 2 bổ sung 0
- D/tan-tich/stone__tuong_nho_a 1 bổ sung 0
- D/tan-tich/stone__tuong_nho_b 1 bổ sung 0
- D/tan-tich/stone__vat_moc_n6 0 bổ sung 0
- D/tan-tich/stone__vat_moc_r1 2 bổ sung 0
- D/tan-tich/stone__vat_moc_r2 0 bổ sung 0
- D/thanh_chim/accent__goi_y_loi_an_thanh_chim 2 bổ sung 0
- D/thanh_chim/foliage__phu_khu_an 1 bổ sung 0
- D/thanh_chim/magic__suoi_hoi_thanh_chim 2 bổ sung 0
- D/thanh_chim/stone__bia_thanh_chim 1 bổ sung 0
- D/thanh_chim/stone__cot_hau_a 2 bổ sung 0
- D/thanh_chim/stone__cot_hau_b 1 bổ sung 0
- D/thanh_chim/stone__loi_thanh_chim_khoa_doc 2 bổ sung 0
- D/thanh_chim/stone__loi_thanh_chim_khoa_doc_vom 2 bổ sung 0
- D/thanh_chim/stone__loi_thanh_chim_khoa_ngang 1 bổ sung 0
- D/thanh_chim/stone__loi_thanh_chim_khoa_ngang_vom 1 bổ sung 0
- D/thanh_chim/stone__loi_thanh_chim_mo_doc 2 bổ sung 0
- D/thanh_chim/stone__loi_thanh_chim_mo_doc_vom 2 bổ sung 0
- D/thanh_chim/stone__loi_thanh_chim_mo_ngang 1 bổ sung 0
- D/thanh_chim/stone__loi_thanh_chim_mo_ngang_vom 1 bổ sung 0
- D/thanh_chim/stone__tuong_chim_a 2 bổ sung 0
- D/thanh_chim/stone__tuong_chim_b 1 bổ sung 0
- D/thanh_chim/stone__tuong_rong_a 1 bổ sung 0
- D/thanh_chim/stone__tuong_rong_b 1 bổ sung 0
- D/thanh_chim/stone__vat_moc_cong_thanh_chim 2 bổ sung 0
- D/thanh_chim/stone__vom_do_a 1 bổ sung 0
- D/thanh_chim/stone__vom_do_b 3 bổ sung 1
- D/thanh_den_tat/accent__goi_y_loi_an_thanh_den_tat 1 bổ sung 0
- D/thanh_den_tat/foliage__phu_khu_an 1 bổ sung 0
- D/thanh_den_tat/magic__den_duong_a_sang 1 bổ sung 0
- D/thanh_den_tat/magic__den_duong_a_tat 1 bổ sung 0
- D/thanh_den_tat/magic__den_duong_b_tat 1 bổ sung 0
- D/thanh_den_tat/magic__suoi_hoi_thanh_den_tat 1 bổ sung 0
- D/thanh_den_tat/stone__bac_them_a 1 bổ sung 0
- D/thanh_den_tat/stone__bac_them_b 1 bổ sung 0
- D/thanh_den_tat/stone__bia_thanh_den_tat 1 bổ sung 0
- D/thanh_den_tat/stone__cau_cong_a_lan_can_sau 2 bổ sung 0
- D/thanh_den_tat/stone__cau_cong_a_lan_can_truoc 2 bổ sung 0
- D/thanh_den_tat/stone__cau_cong_a_mat 2 bổ sung 0
- D/thanh_den_tat/stone__cau_cong_b_lan_can_sau 1 bổ sung 0
- D/thanh_den_tat/stone__cau_cong_b_lan_can_truoc 1 bổ sung 0
- D/thanh_den_tat/stone__cau_cong_b_mat 1 bổ sung 0
- D/thanh_den_tat/stone__cau_cong_c_doc_lan_can_phai 2 bổ sung 0
- D/thanh_den_tat/stone__cau_cong_c_doc_lan_can_trai 2 bổ sung 0
- D/thanh_den_tat/stone__cau_cong_c_doc_mat 2 bổ sung 0
- D/thanh_den_tat/stone__cong_pho_a_cot_phai 1 bổ sung 0
- D/thanh_den_tat/stone__cong_pho_a_cot_trai 1 bổ sung 0
- D/thanh_den_tat/stone__cong_pho_a_vom 1 bổ sung 0
- D/thanh_den_tat/stone__cong_pho_b_cot_phai 1 bổ sung 0
- D/thanh_den_tat/stone__cong_pho_b_cot_trai 1 bổ sung 0
- D/thanh_den_tat/stone__cong_pho_b_vom 1 bổ sung 0
- D/thanh_den_tat/stone__ghe_da_a 2 bổ sung 0
- D/thanh_den_tat/stone__ghe_da_b 1 bổ sung 0
- D/thanh_den_tat/stone__gieng_a 1 bổ sung 0
- D/thanh_den_tat/stone__gieng_b 1 bổ sung 0
- D/thanh_den_tat/stone__loi_thanh_den_tat_khoa_doc 2 bổ sung 0
- D/thanh_den_tat/stone__loi_thanh_den_tat_khoa_doc_vom 2 bổ sung 0
- D/thanh_den_tat/stone__loi_thanh_den_tat_khoa_ngang 1 bổ sung 0
- D/thanh_den_tat/stone__loi_thanh_den_tat_khoa_ngang_vom 1 bổ sung 0
- D/thanh_den_tat/stone__loi_thanh_den_tat_mo_doc 1 bổ sung 0
- D/thanh_den_tat/stone__loi_thanh_den_tat_mo_doc_vom 1 bổ sung 0
- D/thanh_den_tat/stone__loi_thanh_den_tat_mo_ngang 1 bổ sung 0
- D/thanh_den_tat/stone__loi_thanh_den_tat_mo_ngang_vom 1 bổ sung 0
- D/thanh_den_tat/stone__nha_ngoi_a_dau_phai 1 bổ sung 0
- D/thanh_den_tat/stone__nha_ngoi_a_dau_trai 1 bổ sung 0
- D/thanh_den_tat/stone__nha_ngoi_a_giua 1 bổ sung 0
- D/thanh_den_tat/stone__nha_ngoi_b_dau_phai 1 bổ sung 0
- D/thanh_den_tat/stone__nha_ngoi_b_dau_trai 1 bổ sung 0
- D/thanh_den_tat/stone__nha_ngoi_b_giua 1 bổ sung 0
- D/thanh_den_tat/stone__tuong_nho_a 1 bổ sung 0
- D/thanh_den_tat/stone__tuong_nho_b 1 bổ sung 0
- D/thanh_den_tat/stone__vat_moc_chan_thap_den 1 bổ sung 0
- D/thanh_den_tat/stone__vat_moc_cong_thanh_lon 1 bổ sung 0
- D/thanh_den_tat/stone__vat_moc_cua_thu_vien 1 bổ sung 0
- D/thanh_den_tat/stone__vat_moc_dai_phun_can 1 bổ sung 0
- D/thanh_den_tat/stone__vat_moc_thap_dong_ho 1 bổ sung 0
- D/thanh_den_tat/wood__ke_hang_do_a 1 bổ sung 0
- D/thanh_den_tat/wood__ke_hang_do_b 1 bổ sung 0
- D/thanh_den_tat/wood__xe_day_hang_a 1 bổ sung 0
- D/thanh_den_tat/wood__xe_day_hang_b 1 bổ sung 0
- D/thung_khong_ngu/accent__goi_y_loi_an_thung_khong_ngu null bổ sung 0
- D/thung_khong_ngu/loi_khoa_doc null bổ sung 0
- D/thung_khong_ngu/loi_khoa_ngang null bổ sung 0
- D/thung_khong_ngu/loi_mo_doc null bổ sung 0
- D/thung_khong_ngu/loi_mo_ngang null bổ sung 0
- D/thung_khong_ngu/magic__suoi_hoi_thung_khong_ngu null bổ sung 0
- D/thung_khong_ngu/moc-1 null bổ sung 0
- D/thung_khong_ngu/moc-2 null bổ sung 0
- D/thung_khong_ngu/moc-3 null bổ sung 0
- D/thung_khong_ngu/moc-4 null bổ sung 0
- D/thung_khong_ngu/moc-5 null bổ sung 0
- D/thung_khong_ngu/phu null bổ sung 0
- D/thung_khong_ngu/stone__bia_thung_khong_ngu null bổ sung 0
- D/thung_khong_ngu/vat-1 null bổ sung 0
- D/thung_khong_ngu/vat-2 null bổ sung 0
- D/thung_khong_ngu/vat-3 null bổ sung 0
- D/thung_khong_ngu/vat-4 null bổ sung 0
- D/thung_khong_ngu/vat-5 null bổ sung 0
- D/thung_khong_ngu/vat-6 null bổ sung 0
- D/thung_khong_ngu/vat-7 null bổ sung 0
- D/thung_khong_ngu/vat-8 null bổ sung 0
- D/xuong_tuong/accent__goi_y_loi_an_xuong_tuong 1 bổ sung 0
- D/xuong_tuong/magic__suoi_hoi_xuong_tuong 1 bổ sung 0
- D/xuong_tuong/stone__be_duc_bua_a 1 bổ sung 0
- D/xuong_tuong/stone__be_duc_bua_b 1 bổ sung 0
- D/xuong_tuong/stone__bia_xuong_tuong 2 bổ sung 0
- D/xuong_tuong/stone__khoi_chong_a 1 bổ sung 0
- D/xuong_tuong/stone__khoi_chong_b 1 bổ sung 0
- D/xuong_tuong/stone__loi_xuong_tuong_khoa_doc 2 bổ sung 0
- D/xuong_tuong/stone__loi_xuong_tuong_khoa_doc_vom 2 bổ sung 0
- D/xuong_tuong/stone__loi_xuong_tuong_khoa_ngang 1 bổ sung 0
- D/xuong_tuong/stone__loi_xuong_tuong_khoa_ngang_vom 1 bổ sung 0
- D/xuong_tuong/stone__loi_xuong_tuong_mo_doc 1 bổ sung 0
- D/xuong_tuong/stone__loi_xuong_tuong_mo_doc_vom 1 bổ sung 0
- D/xuong_tuong/stone__loi_xuong_tuong_mo_ngang 1 bổ sung 0
- D/xuong_tuong/stone__loi_xuong_tuong_mo_ngang_vom 1 bổ sung 0
- D/xuong_tuong/stone__tuong_gan_xong 2 bổ sung 0
- D/xuong_tuong/stone__tuong_khoi_tho 1 bổ sung 0
- D/xuong_tuong/stone__tuong_nua_deo 1 bổ sung 0
- D/xuong_tuong/stone__vat_moc_tuong_dang_do 1 bổ sung 0
- D/xuong_tuong/wood__gian_giao_a 3 bổ sung 1
- D/xuong_tuong/wood__gian_giao_b 1 bổ sung 0
- D/xuong_tuong/wood__phu_khu_an 1 bổ sung 0
- E/chung/accent__goi_y_loi_an_bien 0 bổ sung 0
- E/chung/accent__goi_y_loi_an_nui 0 bổ sung 0
- E/chung/accent__goi_y_loi_an_rung 1 bổ sung 0
- E/chung/accent__goi_y_loi_an_tan_tich 1 bổ sung 0
- E/chung/foliage__cong_lua_doan_doc 1 bổ sung 0
- E/chung/foliage__cong_lua_doan_ngang 3 bổ sung 0
- E/chung/foliage__cong_lua_mo_doc 2 bổ sung 0
- E/chung/foliage__cong_lua_mo_ngang 3 bổ sung 0
- E/chung/foliage__diem_thao_moc 2 bổ sung 0
- E/chung/foliage__diem_thao_moc_het 1 bổ sung 0
- E/chung/magic__banh_rang_chay 3 bổ sung 0
- E/chung/magic__cong_anh_sang_doan_doc 3 bổ sung 0
- E/chung/magic__cong_anh_sang_doan_ngang 3 bổ sung 1
- E/chung/magic__cong_anh_sang_mo_doc 3 bổ sung 0
- E/chung/magic__cong_anh_sang_mo_ngang 2 bổ sung 0
- E/chung/magic__cong_bong_toi_doan_doc 1 bổ sung 0
- E/chung/magic__cong_bong_toi_doan_ngang 3 bổ sung 0
- E/chung/magic__cong_bong_toi_mo_doc 2 bổ sung 0
- E/chung/magic__cong_bong_toi_mo_ngang 3 bổ sung 0
- E/chung/magic__cong_dich_chuyen_bat 2 bổ sung 0
- E/chung/magic__cong_nuoc_doan_doc 3 bổ sung 0
- E/chung/magic__cong_nuoc_doan_ngang 3 bổ sung 0
- E/chung/magic__cong_nuoc_mo_doc 1 bổ sung 0
- E/chung/magic__cong_nuoc_mo_ngang 3 bổ sung 1
- E/chung/magic__cong_sam_doan_doc 2 bổ sung 0
- E/chung/magic__cong_sam_doan_ngang 1 bổ sung 0
- E/chung/magic__cong_sam_mo_doc 2 bổ sung 0
- E/chung/magic__cong_sam_mo_ngang 1 bổ sung 0
- E/chung/magic__cot_thu_loi_sang 0 bổ sung 0
- E/chung/magic__cot_thu_loi_tat 0 bổ sung 0
- E/chung/magic__lo_lua_chay 0 bổ sung 0
- E/chung/magic__lo_lua_tat 0 bổ sung 0
- E/chung/magic__phien_sang_bat 0 bổ sung 0
- E/chung/magic__ruong_an 1 bổ sung 0
- E/chung/magic__ruong_an_mo 1 bổ sung 0
- E/chung/magic__suoi_hoi_bien 0 bổ sung 0
- E/chung/magic__suoi_hoi_nui 0 bổ sung 0
- E/chung/magic__suoi_hoi_rung 2 bổ sung 0
- E/chung/magic__suoi_hoi_tan_tich 1 bổ sung 0
- E/chung/magic__trai_mo 2 bổ sung 0
- E/chung/sapling__cong_thien_nhien_doan_doc 1 bổ sung 0
- E/chung/sapling__cong_thien_nhien_doan_ngang 3 bổ sung 0
- E/chung/sapling__cong_thien_nhien_mo_doc 2 bổ sung 0
- E/chung/sapling__cong_thien_nhien_mo_ngang 1 bổ sung 0
- E/chung/stone__banh_rang_dung 2 bổ sung 0
- E/chung/stone__bia_bien 0 bổ sung 0
- E/chung/stone__bia_nui 0 bổ sung 0
- E/chung/stone__bia_rung 1 bổ sung 0
- E/chung/stone__bia_tan_tich 1 bổ sung 0
- E/chung/stone__cong_dat_doan_doc 1 bổ sung 0
- E/chung/stone__cong_dat_doan_ngang 2 bổ sung 0
- E/chung/stone__cong_dat_mo_doc 2 bổ sung 0
- E/chung/stone__cong_dat_mo_ngang 1 bổ sung 0
- E/chung/stone__cong_dich_chuyen_tat 3 bổ sung 0
- E/chung/stone__cong_kim_loai_doan_doc 2 bổ sung 0
- E/chung/stone__cong_kim_loai_doan_ngang 1 bổ sung 0
- E/chung/stone__cong_kim_loai_mo_doc 1 bổ sung 0
- E/chung/stone__cong_kim_loai_mo_ngang 1 bổ sung 0
- E/chung/stone__diem_quang 2 bổ sung 0
- E/chung/stone__diem_quang_het 1 bổ sung 0
- E/chung/stone__loi_nui_duong_khoa_doc 0 bổ sung 0
- E/chung/stone__loi_nui_duong_khoa_ngang 0 bổ sung 0
- E/chung/stone__loi_nui_duong_mo_doc 0 bổ sung 0
- E/chung/stone__loi_nui_duong_mo_ngang 0 bổ sung 0
- E/chung/stone__loi_rung_ham_khoa_doc 3 bổ sung 1
- E/chung/stone__loi_rung_ham_khoa_ngang 2 bổ sung 0
- E/chung/stone__loi_rung_ham_mo_doc 3 bổ sung 0
- E/chung/stone__loi_rung_ham_mo_ngang 2 bổ sung 0
- E/chung/stone__loi_tan_tich_bac_khoa_doc 1 bổ sung 0
- E/chung/stone__loi_tan_tich_bac_khoa_ngang 1 bổ sung 0
- E/chung/stone__loi_tan_tich_bac_mo_doc 1 bổ sung 0
- E/chung/stone__loi_tan_tich_bac_mo_ngang 2 bổ sung 0
- E/chung/stone__loi_tan_tich_duong_khoa_doc 1 bổ sung 0
- E/chung/stone__loi_tan_tich_duong_khoa_ngang 1 bổ sung 0
- E/chung/stone__loi_tan_tich_duong_mo_doc 2 bổ sung 0
- E/chung/stone__loi_tan_tich_duong_mo_doc_vom 1 bổ sung 0
- E/chung/stone__loi_tan_tich_duong_mo_ngang 1 bổ sung 0
- E/chung/stone__loi_tan_tich_duong_mo_ngang_vom 1 bổ sung 0
- E/chung/stone__loi_tan_tich_ham_khoa_doc 1 bổ sung 0
- E/chung/stone__loi_tan_tich_ham_khoa_ngang 1 bổ sung 0
- E/chung/stone__loi_tan_tich_ham_mo_doc 2 bổ sung 0
- E/chung/stone__loi_tan_tich_ham_mo_doc_vom 2 bổ sung 0
- E/chung/stone__loi_tan_tich_ham_mo_ngang 1 bổ sung 0
- E/chung/stone__loi_tan_tich_ham_mo_ngang_vom 1 bổ sung 0
- E/chung/stone__phien_sang_tat 0 bổ sung 0
- E/chung/stone__trai_dong 2 bổ sung 0
- E/chung/wood__guong_nuoc_dung 1 bổ sung 0
- E/chung/wood__guong_nuoc_quay 1 bổ sung 0
- E/chung/wood__loi_bien_ben_khoa_doc 0 bổ sung 0
- E/chung/wood__loi_bien_ben_khoa_ngang 0 bổ sung 0
- E/chung/wood__loi_bien_ben_mo_doc 0 bổ sung 0
- E/chung/wood__loi_bien_ben_mo_ngang 0 bổ sung 0
- E/chung/wood__loi_bien_duong_khoa_doc 0 bổ sung 0
- E/chung/wood__loi_bien_duong_khoa_ngang 0 bổ sung 0
- E/chung/wood__loi_bien_duong_mo_doc 0 bổ sung 0
- E/chung/wood__loi_bien_duong_mo_ngang 0 bổ sung 0
- E/chung/wood__loi_nui_ham_khoa_doc 0 bổ sung 0
- E/chung/wood__loi_nui_ham_khoa_ngang 0 bổ sung 0
- E/chung/wood__loi_nui_ham_mo_doc 0 bổ sung 0
- E/chung/wood__loi_nui_ham_mo_ngang 0 bổ sung 0
- E/chung/wood__loi_rung_duong_khoa_doc 1 bổ sung 0
- E/chung/wood__loi_rung_duong_khoa_ngang 1 bổ sung 0
- E/chung/wood__loi_rung_duong_khoa_ngang_vom 1 bổ sung 0
- E/chung/wood__loi_rung_duong_mo_doc 3 bổ sung 1
- E/chung/wood__loi_rung_duong_mo_ngang 1 bổ sung 0
- E/chung/wood__loi_rung_duong_mo_ngang_vom 1 bổ sung 0
- E/chung/wood__ruong_bac 1 bổ sung 0
- E/chung/wood__ruong_bac_mo 1 bổ sung 0
- E/chung/wood__ruong_gia_nguy_trang 1 bổ sung 0
- E/chung/wood__ruong_go 1 bổ sung 0
- E/chung/wood__ruong_go_mo 1 bổ sung 0
- E/chung/wood__ruong_vang 2 bổ sung 0
- E/chung/wood__ruong_vang_mo 2 bổ sung 0
- F/abyss_kraken {"corr_p1_attack_sheet": 1, "corr_p1_cast_sheet": 1, "corr_p1_dodge_sheet": 3, "corr_p1_guard_sheet": 1, "corr_p1_hurt_sheet": 1, "corr_p1_idle_sheet": 1, "corr_p1_intro_sheet": 1, "corr_p1_ko_sheet": 1, "corr_p1_map": 1, "corr_p1_stun_sheet": 1, "corr_p1_ultimate_sheet": 3, "corr_p1_victory_sheet": 2, "corr_p2_attack_sheet": 1, "corr_p2_cast_sheet": 3, "corr_p2_guard_sheet": 1, "corr_p2_hurt_sheet": 1, "corr_p2_idle_sheet": 1, "corr_p2_ko_sheet": 2, "corr_p2_stun_sheet": 1, "corr_p2_transform_sheet": 1, "corr_p2_ultimate_sheet": 1} bổ sung 0
- F/ancient_guardian {"corr_p1_attack_sheet": 1, "corr_p1_cast_sheet": 1, "corr_p1_dodge_sheet": 1, "corr_p1_guard_sheet": 1, "corr_p1_hurt_sheet": 1, "corr_p1_idle_sheet": 1, "corr_p1_intro_sheet": 1, "corr_p1_ko_sheet": 1, "corr_p1_map": 1, "corr_p1_stun_sheet": 1, "corr_p1_ultimate_sheet": 1, "corr_p1_victory_sheet": 2, "corr_p2_attack_sheet": 3, "corr_p2_cast_sheet": 2, "corr_p2_guard_sheet": 2, "corr_p2_hurt_sheet": 1, "corr_p2_idle_sheet": 3, "corr_p2_ko_sheet": 2, "corr_p2_stun_sheet": 1, "corr_p2_transform_sheet": 1, "corr_p2_ultimate_sheet": 1} bổ sung 0
- F/bell_angler {"corr_attack_sheet": 2, "corr_cast_sheet": 1, "corr_dodge_sheet": 1, "corr_guard_sheet": 1, "corr_hurt_sheet": 2, "corr_idle_sheet": 2, "corr_ko_sheet": 2, "corr_master": 1, "corr_stun_sheet": 1, "corr_ultimate_sheet": 1, "corr_victory_sheet": 1, "pure_sheet": 1, "corr_sleep": 1, "corr_prowl": 1, "corr_sacrifice_sheet": 1} bổ sung 0
- F/bell_tortoise {"corr_attack_sheet": 1, "corr_cast_sheet": 1, "corr_dodge_sheet": 2, "corr_guard_sheet": 1, "corr_hurt_sheet": 1, "corr_idle_sheet": 1, "corr_ko_sheet": 1, "corr_master": 3, "corr_prowl_sleep_sheet": 2, "corr_sacrifice_sheet": 1, "corr_stun_sheet": 3, "corr_ultimate_sheet": 1, "corr_victory_sheet": 1, "pure_sheet": 2} bổ sung 0
- F/blind_stormbird {"pure_sheet": 1, "corr_master": 1, "corr_p1_map": 2, "corr_p2_master": 1, "corr_p1_intro_sheet": 1, "corr_p1_idle_sheet": 1, "corr_p1_attack_sheet": 1, "corr_p1_guard_sheet": 1, "corr_p1_cast_sheet": 1, "corr_p1_hurt_sheet": 2, "corr_p1_stun_sheet": 1, "corr_p1_dodge_sheet": 1, "corr_p1_ultimate_sheet": 1, "corr_p1_victory_sheet": 1, "corr_p1_ko_sheet": 1, "corr_p2_transform_sheet": 1, "corr_p2_idle_sheet": 2, "corr_p2_attack_sheet": 2, "corr_p2_guard_sheet": 1, "corr_p2_cast_sheet": 1, "corr_p2_hurt_sheet": 1, "corr_p2_stun_sheet": 2, "corr_p2_ultimate_sheet": 3, "corr_p2_ko_sheet": 1} bổ sung 0
- F/bramble_boar {"corr_idle_sheet": 1, "corr_attack_sheet": 1, "corr_guard_sheet": 2, "corr_stun_sheet": 1, "corr_dodge_sheet": 1, "corr_hurt_sheet": 1, "corr_cast_sheet": 1, "corr_sacrifice_sheet": 1, "corr_victory_sheet": 1, "corr_ultimate_sheet": 1, "corr_ko_sheet": 1} bổ sung 0
- F/brine_wraith {"corr_attack_sheet": 1, "corr_cast_sheet": 1, "corr_dodge_sheet": 1, "corr_guard_sheet": 1, "corr_hurt_sheet": 1, "corr_idle_sheet": 1, "corr_ko_sheet": 1, "corr_prowl_sleep_sheet": 2, "corr_sacrifice_sheet": 2, "corr_stun_sheet": 2, "corr_ultimate_sheet": 3, "corr_victory_sheet": 1} bổ sung 0
- F/cairn_spirit {"corr_attack_sheet": 4, "corr_cast_sheet": 1, "corr_dodge_sheet": 2, "corr_guard_sheet": 2, "corr_hurt_sheet": 2, "corr_idle_sheet": 1, "corr_ko_sheet": 1, "corr_master": 1, "corr_prowl_sleep_sheet": 1, "corr_sacrifice_sheet": 2, "corr_stun_sheet": 1, "corr_ultimate_sheet": 2, "corr_victory_sheet": 2, "pure_sheet": 2} bổ sung 0
- F/chain_censer {"corr_attack_sheet": 1, "corr_cast_sheet": 1, "corr_guard_sheet": 1, "corr_hurt_sheet": 1, "corr_idle_sheet": 2, "corr_master": 3, "corr_stun_sheet": 1, "corr_ultimate_sheet": 2, "pure_sheet": 1, "corr_ko_sheet": 1, "corr_dodge_sheet": 2, "corr_sleep": 1, "corr_prowl": 1, "corr_victory_sheet": 1, "corr_sacrifice_sheet": 2} bổ sung 0
- F/chimera_blackout {"corr_attack_sheet": 3, "corr_cast_sheet": 1, "corr_dodge_sheet": 1, "corr_guard_sheet": 1, "corr_hurt_sheet": 1, "corr_idle_sheet": 1, "corr_ko_sheet": 1, "corr_master": 1, "corr_prowl_sleep_sheet": 1, "corr_stun_sheet": 1, "corr_ultimate_sheet": 2, "corr_victory_sheet": 1} bổ sung 0
- F/chimera_first_wound {"corr_attack_sheet": 1, "corr_cast_sheet": 1, "corr_dodge_sheet": 1, "corr_guard_sheet": 2, "corr_hurt_sheet": 2, "corr_idle_sheet": 1, "corr_ko_sheet": 3, "corr_master": 1, "corr_prowl_sleep_sheet": 1, "corr_sleep": 2, "corr_stun_sheet": 1, "corr_ultimate_sheet": 1, "corr_victory_sheet": 1} bổ sung 0
- F/chimera_forgewing {"corr_attack_sheet": 1, "corr_cast_sheet": 1, "corr_dodge_sheet": 2, "corr_guard_sheet": 1, "corr_hurt_sheet": 1, "corr_idle_sheet": 1, "corr_ko_sheet": 1, "corr_master": 1, "corr_prowl_sleep_sheet": 2, "corr_stun_sheet": 1, "corr_ultimate_sheet": 1, "corr_victory_sheet": 1} bổ sung 0
- F/chimera_hollow_pack {"corr_attack_sheet": 1, "corr_cast_sheet": 1, "corr_dodge_sheet": 1, "corr_guard_sheet": 1, "corr_hurt_sheet": 1, "corr_idle_sheet": 1, "corr_ko_sheet": 1, "corr_master": 1, "corr_prowl_sleep_sheet": 1, "corr_stun_sheet": 1, "corr_ultimate_sheet": 1, "corr_victory_sheet": 1} bổ sung 0
- F/chimera_idol_warden {"corr_attack_sheet": 1, "corr_cast_sheet": 1, "corr_dodge_sheet": 1, "corr_guard_sheet": 1, "corr_hurt_sheet": 1, "corr_idle_sheet": 1, "corr_ko_sheet": 2, "corr_master": 1, "corr_prowl_sleep_sheet": 2, "corr_stun_sheet": 1, "corr_ultimate_sheet": 1, "corr_victory_sheet": 1} bổ sung 0
- F/chimera_nightterror {"corr_attack_sheet": 1, "corr_cast_sheet": 2, "corr_dodge_sheet": 1, "corr_guard_sheet": 1, "corr_hurt_sheet": 2, "corr_idle_sheet": 1, "corr_ko_sheet": 3, "corr_master": 1, "corr_prowl_sleep_sheet": 1, "corr_stun_sheet": 1, "corr_ultimate_sheet": 3, "corr_victory_sheet": 1} bổ sung 0
- F/chimera_quakeback {"corr_attack_sheet": 1, "corr_cast_sheet": 1, "corr_dodge_sheet": 1, "corr_guard_sheet": 1, "corr_hurt_sheet": 1, "corr_idle_sheet": 1, "corr_ko_sheet": 1, "corr_master": 1, "corr_prowl_sleep_sheet": 1, "corr_stun_sheet": 1, "corr_ultimate_sheet": 1, "corr_victory_sheet": 3} bổ sung 0
- F/chimera_tempest {"corr_attack_sheet": 2, "corr_cast_sheet": 1, "corr_dodge_sheet": 1, "corr_guard_sheet": 1, "corr_hurt_sheet": 1, "corr_idle_sheet": 1, "corr_ko_sheet": 1, "corr_master": 1, "corr_prowl_sleep_sheet": 2, "corr_stun_sheet": 1, "corr_ultimate_sheet": 4, "corr_victory_sheet": 1} bổ sung 0
- F/chimera_thornfang {"corr_guard_sheet": 1, "corr_attack_sheet": 1, "corr_idle_sheet": 1, "corr_stun_sheet": 1, "corr_cast_sheet": 1, "corr_dodge_sheet": 1, "corr_ultimate_sheet": 1, "corr_prowl": 1, "corr_sleep": 1, "corr_victory_sheet": 1, "corr_hurt_sheet": 1, "corr_ko_sheet": 1} bổ sung 0
- F/chimera_wreckmaw {"corr_attack_sheet": 2, "corr_cast_sheet": 1, "corr_dodge_sheet": 1, "corr_guard_sheet": 3, "corr_hurt_sheet": 1, "corr_idle_sheet": 1, "corr_ko_sheet": 3, "corr_master": 2, "corr_prowl_sleep_sheet": 3, "corr_stun_sheet": 2, "corr_ultimate_sheet": 1, "corr_victory_sheet": 2} bổ sung 0
- F/cinder_vulture {"corr_master": 2, "pure_sheet": 2, "corr_attack_sheet": 1, "corr_idle_sheet": 1, "corr_cast_sheet": 1, "corr_stun_sheet": 1, "corr_guard_sheet": 3, "corr_hurt_sheet": 2, "corr_ko_sheet": 1, "corr_victory_sheet": 1, "corr_prowl": 1, "corr_sleep": 1, "corr_dodge_sheet": 2, "corr_ultimate_sheet": 1, "corr_sacrifice_sheet": 3} bổ sung 0
- F/cliff_hawk {"corr_guard_sheet": 1, "corr_stun_sheet": 1, "corr_idle_sheet": 1, "corr_cast_sheet": 1, "corr_attack_sheet": 1, "corr_hurt_sheet": 1, "corr_ko_sheet": 1, "corr_ultimate_sheet": 1, "corr_victory_sheet": 1, "corr_dodge_sheet": 1, "corr_sacrifice_sheet": 1} bổ sung 0
- F/cliff_rhino {"corr_attack_sheet": 1, "corr_cast_sheet": 1, "corr_dodge_sheet": 1, "corr_guard_sheet": 1, "corr_hurt_sheet": 1, "corr_idle_sheet": 1, "corr_ko_sheet": 1, "corr_master": 1, "corr_prowl_sleep_sheet": 2, "corr_sacrifice_sheet": 1, "corr_stun_sheet": 1, "corr_ultimate_sheet": 1, "corr_victory_sheet": 1, "pure_sheet": 2} bổ sung 0
- F/cloud_puffer {"corr_attack_sheet": 1, "corr_cast_sheet": 1, "corr_dodge_sheet": 1, "corr_guard_sheet": 1, "corr_hurt_sheet": 1, "corr_idle_sheet": 2, "corr_ko_sheet": 1, "corr_master": 1, "corr_prowl_sleep_sheet": 2, "corr_sacrifice_sheet": 1, "corr_stun_sheet": 2, "corr_ultimate_sheet": 2, "corr_victory_sheet": 1, "pure_sheet": 2} bổ sung 0
- F/concept/D02_vo_chua 3 bổ sung 0
- F/concept/D03_cu_thach_moc_re 1 bổ sung 0
- F/concept/D04_chim_bao_mu 1 bổ sung 0
- F/concept/D05_buom_mat_ngu 3 bổ sung 0
- F/concept/D06_ke_nuot_den 1 bổ sung 0
- F/concept/D07_can_ve_giap_rong 1 bổ sung 0
- F/concept/D08_can_ve_dan_mot_giong 1 bổ sung 0
- F/concept/D09_can_ve_guong_meo 1 bổ sung 0
- F/coral_eel {"corr_attack_sheet": 1, "corr_cast_sheet": 1, "corr_dodge_sheet": 1, "corr_guard_sheet": 1, "corr_hurt_sheet": 1, "corr_idle_sheet": 1, "corr_ko_sheet": 1, "corr_prowl_sleep_sheet": 3, "corr_sacrifice_sheet": 1, "corr_stun_sheet": 1, "corr_ultimate_sheet": 2, "corr_victory_sheet": 1} bổ sung 0
- F/dark_lamp_knight {"corr_attack_sheet": 1, "corr_cast_sheet": 1, "corr_dodge_sheet": 2, "corr_guard_sheet": 2, "corr_hurt_sheet": 1, "corr_idle_sheet": 2, "corr_ko_sheet": 1, "corr_master": 1, "corr_prowl_sleep_sheet": 3, "corr_sacrifice_sheet": 2, "corr_stun_sheet": 3, "corr_ultimate_sheet": 1, "corr_victory_sheet": 2, "pure_sheet": 1} bổ sung 0
- F/dew_frog {"corr_guard_sheet": 1, "corr_cast_sheet": 2, "corr_hurt_sheet": 1, "corr_attack_sheet": 1, "corr_stun_sheet": 1, "corr_idle_sheet": 1, "corr_ultimate_sheet": 1, "corr_ko_sheet": 1, "corr_victory_sheet": 1, "corr_sacrifice_sheet": 1, "corr_dodge_sheet": 1} bổ sung 0
- F/drift_jelly {"corr_attack_sheet": 3, "corr_cast_sheet": 6, "corr_dodge_sheet": 2, "corr_guard_sheet": 2, "corr_hurt_sheet": 1, "corr_idle_sheet": 2, "corr_ko_sheet": 3, "corr_prowl_sleep_sheet": 2, "corr_sacrifice_sheet": 3, "corr_stun_sheet": 3, "corr_ultimate_sheet": 2, "corr_victory_sheet": 1} bổ sung 0
- F/ember_fox {"corr_idle_sheet": 1, "corr_guard_sheet": 1, "corr_stun_sheet": 1, "corr_hurt_sheet": 1, "corr_dodge_sheet": 1, "corr_ultimate_sheet": 1, "corr_attack_sheet": 1, "corr_cast_sheet": 1, "corr_ko_sheet": 1, "corr_victory_sheet": 1, "corr_sacrifice_sheet": 1} bổ sung 0
- F/ember_idol {"corr_attack_sheet": 1, "corr_cast_sheet": 1, "corr_dodge_sheet": 1, "corr_guard_sheet": 1, "corr_hurt_sheet": 1, "corr_idle_sheet": 1, "corr_ko_sheet": 2, "corr_prowl_sleep_sheet": 1, "corr_sacrifice_sheet": 1, "corr_stun_sheet": 1, "corr_ultimate_sheet": 1, "corr_victory_sheet": 1} bổ sung 0
- F/floating_mantis {"corr_attack_sheet": 1, "corr_cast_sheet": 2, "corr_dodge_sheet": 1, "corr_guard_sheet": 1, "corr_hurt_sheet": 1, "corr_idle_sheet": 1, "corr_ko_sheet": 2, "corr_master": 1, "corr_prowl_sleep_sheet": 1, "corr_sacrifice_sheet": 1, "corr_stun_sheet": 1, "corr_ultimate_sheet": 1, "corr_victory_sheet": 2, "pure_sheet": 1} bổ sung 0
- F/forest_wolf {"corr_idle_sheet": 1, "corr_guard_sheet": 1, "corr_attack_sheet": 1, "corr_hurt_sheet": 1, "corr_ko_sheet": 1, "corr_victory_sheet": 1, "corr_dodge_sheet": 1, "corr_ultimate_sheet": 1, "corr_cast_sheet": 1, "corr_stun_sheet": 1, "corr_sacrifice_sheet": 1} bổ sung 0
- F/fossil_snail {"corr_attack_sheet": 1, "corr_cast_sheet": 1, "corr_dodge_sheet": 1, "corr_guard_sheet": 1, "corr_hurt_sheet": 2, "corr_idle_sheet": 1, "corr_ko_sheet": 1, "corr_master": 2, "corr_prowl_sleep_sheet": 1, "corr_sacrifice_sheet": 2, "corr_stun_sheet": 1, "corr_ultimate_sheet": 2, "corr_victory_sheet": 1, "pure_sheet": 2} bổ sung 0
- F/gale_sparrow {"corr_idle_sheet": 1, "corr_guard_sheet": 1, "corr_stun_sheet": 1, "corr_cast_sheet": 1, "corr_attack_sheet": 2, "corr_hurt_sheet": 1, "corr_sacrifice_sheet": 1, "corr_dodge_sheet": 1, "corr_victory_sheet": 1, "corr_ultimate_sheet": 1, "corr_ko_sheet": 1} bổ sung 0
- F/glass_moth {"corr_attack_sheet": 1, "corr_cast_sheet": 1, "corr_dodge_sheet": 1, "corr_guard_sheet": 1, "corr_hurt_sheet": 1, "corr_idle_sheet": 1, "corr_ko_sheet": 1, "corr_master": 1, "corr_prowl_sleep_sheet": 1, "corr_sacrifice_sheet": 1, "corr_stun_sheet": 1, "corr_ultimate_sheet": 1, "corr_victory_sheet": 1, "pure_sheet": 1} bổ sung 0
- F/guard_crooked_mirror {"corr_master": 1, "corr_idle_sheet": 1, "corr_attack_sheet": 2, "corr_guard_sheet": 1, "corr_cast_sheet": 1, "corr_hurt_sheet": 1, "corr_stun_sheet": 1, "corr_dodge_sheet": 1, "corr_ultimate_sheet": 1, "corr_ko_sheet": 1, "corr_victory_sheet": 1, "corr_prowl_sleep_sheet": 1} bổ sung 0
- F/guard_hollow_armor {"corr_master": 1, "corr_idle_sheet": 2, "corr_attack_sheet": 1, "corr_guard_sheet": 1, "corr_cast_sheet": 2, "corr_hurt_sheet": 1, "corr_stun_sheet": 1, "corr_dodge_sheet": 1, "corr_ultimate_sheet": 2, "corr_ko_sheet": 1, "corr_victory_sheet": 1, "corr_prowl_sleep_sheet": 1} bổ sung 0
- F/guard_one_voice {"corr_master": 1, "corr_idle_sheet": 1, "corr_attack_sheet": 1, "corr_guard_sheet": 1, "corr_cast_sheet": 1, "corr_hurt_sheet": 1, "corr_stun_sheet": 1, "corr_dodge_sheet": 1, "corr_ultimate_sheet": 2, "corr_ko_sheet": 1, "corr_victory_sheet": 1, "corr_prowl_sleep_sheet": 1} bổ sung 0
- F/insomnia_bat {"corr_attack_sheet": 2, "corr_cast_sheet": 1, "corr_dodge_sheet": 1, "corr_guard_sheet": 1, "corr_hurt_sheet": 1, "corr_idle_sheet": 2, "corr_ko_sheet": 1, "corr_master": 1, "corr_prowl_sleep_sheet": 2, "corr_sacrifice_sheet": 1, "corr_stun_sheet": 1, "corr_ultimate_sheet": 1, "corr_victory_sheet": 1, "pure_sheet": 1} bổ sung 0
- F/kite_ray {"corr_attack_sheet": 1, "corr_cast_sheet": 2, "corr_dodge_sheet": 1, "corr_guard_sheet": 2, "corr_hurt_sheet": 2, "corr_idle_sheet": 1, "corr_ko_sheet": 1, "corr_master": 1, "corr_prowl_sleep_sheet": 1, "corr_sacrifice_sheet": 1, "corr_stun_sheet": 1, "corr_ultimate_sheet": 1, "corr_victory_sheet": 1, "pure_sheet": 1} bổ sung 0
- F/lamp_eater {"pure_sheet": 1, "corr_master": 1, "corr_p1_map": 1, "corr_p2_master": 1, "corr_p1_intro_sheet": 1, "corr_p1_idle_sheet": 1, "corr_p1_attack_sheet": 1, "corr_p1_guard_sheet": 1, "corr_p1_cast_sheet": 1, "corr_p1_hurt_sheet": 1, "corr_p1_stun_sheet": 1, "corr_p1_dodge_sheet": 1, "corr_p1_ultimate_sheet": 1, "corr_p1_victory_sheet": 1, "corr_p1_ko_sheet": 1, "corr_p2_transform_sheet": 2, "corr_p2_idle_sheet": 2, "corr_p2_attack_sheet": 1, "corr_p2_guard_sheet": 1, "corr_p2_cast_sheet": 1, "corr_p2_hurt_sheet": 1, "corr_p2_stun_sheet": 1, "corr_p2_ultimate_sheet": 2, "corr_p2_ko_sheet": 1} bổ sung 0
- F/lamp_post_stork {"corr_attack_sheet": 2, "corr_cast_sheet": 1, "corr_dodge_sheet": 1, "corr_guard_sheet": 1, "corr_hurt_sheet": 1, "corr_idle_sheet": 1, "corr_ko_sheet": 1, "corr_master": 1, "corr_prowl_sleep_sheet": 2, "corr_sacrifice_sheet": 1, "corr_stun_sheet": 2, "corr_ultimate_sheet": 2, "corr_victory_sheet": 1, "pure_sheet": 1} bổ sung 0
- F/lantern_snail {"corr_attack_sheet": 2, "corr_cast_sheet": 1, "corr_dodge_sheet": 1, "corr_guard_sheet": 1, "corr_hurt_sheet": 2, "corr_idle_sheet": 1, "corr_ko_sheet": 1, "corr_master": 1, "corr_prowl_sleep_sheet": 1, "corr_sacrifice_sheet": 1, "corr_stun_sheet": 1, "corr_ultimate_sheet": 2, "corr_victory_sheet": 1, "pure_sheet": 1} bổ sung 0
- F/lava_newt {"corr_idle_sheet": 1, "corr_attack_sheet": 1, "corr_cast_sheet": 1, "corr_stun_sheet": 1, "corr_guard_sheet": 1, "corr_hurt_sheet": 1, "corr_dodge_sheet": 1, "corr_ultimate_sheet": 1, "corr_ko_sheet": 1, "corr_victory_sheet": 1, "corr_sacrifice_sheet": 1} bổ sung 0
- F/magma_drake {"corr_p1_cast_sheet": 1, "corr_p1_attack_sheet": 1, "corr_p1_guard_sheet": 2, "corr_p1_hurt_sheet": 1, "corr_p1_stun_sheet": 1, "corr_p1_dodge_sheet": 1, "corr_p1_ultimate_sheet": 1, "corr_p1_ko_sheet": 1, "corr_p1_victory_sheet": 1, "corr_p1_idle_sheet": 1, "corr_p1_intro_sheet": 1, "corr_p2_transform_sheet": 1, "corr_p2_idle_sheet": 1, "corr_p2_attack_sheet": 1, "corr_p2_guard_sheet": 1, "corr_p2_cast_sheet": 1, "corr_p2_hurt_sheet": 1, "corr_p2_stun_sheet": 1, "corr_p2_ultimate_sheet": 1, "corr_p2_ko_sheet": 1} bổ sung 0
- F/mimic_coast {"corr_attack_sheet": 1, "corr_cast_sheet": 1, "corr_dodge_sheet": 2, "corr_guard_sheet": 3, "corr_hurt_sheet": 1, "corr_idle_sheet": 1, "corr_ko_sheet": 1, "corr_prowl_sleep_sheet": 2, "corr_stun_sheet": 1, "corr_ultimate_sheet": 1, "corr_victory_sheet": 1} bổ sung 0
- F/mimic_forest {"corr_attack_sheet": 1, "corr_idle_sheet": 1, "corr_guard_sheet": 1, "corr_stun_sheet": 1, "corr_dodge_sheet": 1, "corr_victory_sheet": 1, "corr_cast_sheet": 1, "corr_ko_sheet": 1, "corr_hurt_sheet": 1, "corr_ultimate_sheet": 1} bổ sung 0
- F/mimic_mountain {"corr_attack_sheet": 1, "corr_cast_sheet": 1, "corr_dodge_sheet": 1, "corr_guard_sheet": 1, "corr_hurt_sheet": 2, "corr_idle_sheet": 1, "corr_ko_sheet": 1, "corr_stun_sheet": 1, "corr_ultimate_sheet": 1, "corr_victory_sheet": 1} bổ sung 0
- F/mimic_ruins {"corr_attack_sheet": 1, "corr_cast_sheet": 1, "corr_dodge_sheet": 2, "corr_guard_sheet": 1, "corr_hurt_sheet": 1, "corr_idle_sheet": 1, "corr_ko_sheet": 1, "corr_prowl_sleep_sheet": 1, "corr_stun_sheet": 1, "corr_ultimate_sheet": 2, "corr_victory_sheet": 1} bổ sung 0
- F/mossling {"corr_attack_sheet": 1, "corr_idle_sheet": 1, "corr_guard_sheet": 1, "corr_hurt_sheet": 1, "corr_stun_sheet": 1, "corr_cast_sheet": 1, "corr_dodge_sheet": 1, "corr_ultimate_sheet": 1, "corr_victory_sheet": 2, "corr_ko_sheet": 1, "corr_sacrifice_sheet": 1} bổ sung 0
- F/mushroom_lurker {"corr_attack_sheet": 2, "corr_cast_sheet": 2, "corr_dodge_sheet": 2, "corr_guard_sheet": 1, "corr_hurt_sheet": 1, "corr_idle_sheet": 2, "corr_ko_sheet": 1, "corr_master": 1, "corr_sacrifice_sheet": 1, "corr_sleep": 1, "corr_stun_sheet": 1, "corr_ultimate_sheet": 2, "corr_victory_sheet": 1, "pure_sheet": 2, "corr_prowl": 1} bổ sung 0
- F/nightmare_stag {"corr_attack_sheet": 2, "corr_cast_sheet": 2, "corr_dodge_sheet": 1, "corr_guard_sheet": 1, "corr_hurt_sheet": 1, "corr_idle_sheet": 1, "corr_ko_sheet": 1, "corr_master": 1, "corr_prowl_sleep_sheet": 3, "corr_sacrifice_sheet": 1, "corr_stun_sheet": 1, "corr_ultimate_sheet": 1, "corr_victory_sheet": 2, "pure_sheet": 1} bổ sung 0
- F/old_treant {"corr_p1_attack_sheet": 1, "corr_p1_idle_sheet": 1, "corr_p1_cast_sheet": 1, "corr_p1_stun_sheet": 1, "corr_p1_hurt_sheet": 1, "corr_p1_guard_sheet": 1, "corr_p1_intro_sheet": 1, "corr_p1_dodge_sheet": 1, "corr_p1_ko_sheet": 1, "corr_p1_victory_sheet": 1, "corr_p2_guard_sheet": 1, "corr_p2_transform_sheet": 2, "corr_p1_ultimate_sheet": 2, "corr_p2_idle_sheet": 1, "corr_p2_cast_sheet": 1, "corr_p2_attack_sheet": 2, "corr_p2_ko_sheet": 1, "corr_p2_hurt_sheet": 1, "corr_p2_stun_sheet": 1, "corr_p2_ultimate_sheet": 2} bổ sung 0
- F/ore_golem {"corr_attack_sheet": 1, "corr_cast_sheet": 1, "corr_hurt_sheet": 1, "corr_guard_sheet": 1, "corr_stun_sheet": 1, "corr_idle_sheet": 1, "corr_ko_sheet": 1, "corr_dodge_sheet": 1, "corr_ultimate_sheet": 1, "corr_victory_sheet": 1, "corr_sacrifice_sheet": 1} bổ sung 0
- F/pebble_mole {"corr_attack_sheet": 1, "corr_cast_sheet": 2, "corr_dodge_sheet": 1, "corr_guard_sheet": 1, "corr_hurt_sheet": 1, "corr_idle_sheet": 1, "corr_ko_sheet": 1, "corr_master": 2, "corr_prowl_sleep": 1, "corr_sacrifice_sheet": 1, "corr_stun_sheet": 1, "corr_ultimate_sheet": 1, "corr_victory_sheet": 1, "pure_sheet": 2} bổ sung 0
- F/reef_crab {"corr_attack_sheet": 3, "corr_cast_sheet": 2, "corr_dodge_sheet": 2, "corr_guard_sheet": 1, "corr_hurt_sheet": 1, "corr_idle_sheet": 1, "corr_ko_sheet": 1, "corr_prowl_sleep_sheet": 1, "corr_sacrifice_sheet": 1, "corr_stun_sheet": 1, "corr_ultimate_sheet": 1, "corr_victory_sheet": 3} bổ sung 0
- F/rock_beetle {"corr_attack_sheet": 1, "corr_ultimate_sheet": 1, "corr_dodge_sheet": 1, "corr_ko_sheet": 1, "corr_idle_sheet": 1, "corr_guard_sheet": 1, "corr_hurt_sheet": 1, "corr_sacrifice_sheet": 1, "corr_victory_sheet": 1, "corr_cast_sheet": 1, "corr_stun_sheet": 1} bổ sung 0
- F/rod_crane {"corr_attack_sheet": 1, "corr_cast_sheet": 1, "corr_dodge_sheet": 1, "corr_guard_sheet": 2, "corr_hurt_sheet": 1, "corr_idle_sheet": 1, "corr_ko_sheet": 2, "corr_master": 1, "corr_prowl_sleep_sheet": 2, "corr_sacrifice_sheet": 1, "corr_stun_sheet": 1, "corr_ultimate_sheet": 1, "corr_victory_sheet": 1, "pure_sheet": 1} bổ sung 0
- F/root_crawler {"corr_attack_sheet": 2, "corr_cast_sheet": 2, "corr_dodge_sheet": 1, "corr_guard_sheet": 1, "corr_hurt_sheet": 1, "corr_idle_sheet": 1, "corr_ko_sheet": 1, "corr_master": 1, "corr_prowl_sleep_sheet": 1, "corr_sacrifice_sheet": 3, "corr_stun_sheet": 1, "corr_ultimate_sheet": 3, "corr_victory_sheet": 1, "pure_sheet": 2} bổ sung 0
- F/rooted_colossus {"pure_sheet": 2, "corr_master": 1, "corr_p1_map": 1, "corr_p2_master": 1, "corr_p1_intro_sheet": 1, "corr_p1_idle_sheet": 1, "corr_p1_attack_sheet": 1, "corr_p1_guard_sheet": 1, "corr_p1_cast_sheet": 1, "corr_p1_hurt_sheet": 2, "corr_p1_stun_sheet": 1, "corr_p1_dodge_sheet": 1, "corr_p1_ultimate_sheet": 1, "corr_p1_victory_sheet": 1, "corr_p1_ko_sheet": 1, "corr_p2_transform_sheet": 2, "corr_p2_idle_sheet": 3, "corr_p2_attack_sheet": 1, "corr_p2_guard_sheet": 1, "corr_p2_cast_sheet": 3, "corr_p2_hurt_sheet": 1, "corr_p2_stun_sheet": 1, "corr_p2_ultimate_sheet": 2, "corr_p2_ko_sheet": 1} bổ sung 0
- F/rune_wisp {"corr_attack_sheet": 1, "corr_cast_sheet": 2, "corr_dodge_sheet": 1, "corr_guard_sheet": 1, "corr_hurt_sheet": 1, "corr_idle_sheet": 1, "corr_ko_sheet": 1, "corr_prowl_sleep_sheet": 1, "corr_sacrifice_sheet": 1, "corr_stun_sheet": 1, "corr_ultimate_sheet": 2, "corr_victory_sheet": 1} bổ sung 0
- F/salt_gull {"corr_attack_sheet": 1, "corr_cast_sheet": 1, "corr_dodge_sheet": 1, "corr_guard_sheet": 1, "corr_hurt_sheet": 2, "corr_idle_sheet": 1, "corr_ko_sheet": 1, "corr_prowl_sleep_sheet": 1, "corr_sacrifice_sheet": 1, "corr_stun_sheet": 2, "corr_ultimate_sheet": 3, "corr_victory_sheet": 1} bổ sung 0
- F/shadow_priest {"corr_attack_sheet": 1, "corr_cast_sheet": 2, "corr_dodge_sheet": 1, "corr_guard_sheet": 1, "corr_hurt_sheet": 1, "corr_idle_sheet": 1, "corr_ko_sheet": 2, "corr_prowl_sleep_sheet": 2, "corr_sacrifice_sheet": 1, "corr_stun_sheet": 1, "corr_ultimate_sheet": 2, "corr_victory_sheet": 1} bổ sung 0
- F/shale_lizard {"corr_attack_sheet": 1, "corr_cast_sheet": 1, "corr_dodge_sheet": 1, "corr_guard_sheet": 1, "corr_hurt_sheet": 1, "corr_idle_sheet": 1, "corr_ko_sheet": 1, "corr_master": 3, "corr_prowl_sleep_sheet": 1, "corr_sacrifice_sheet": 2, "corr_stun_sheet": 1, "corr_ultimate_sheet": 1, "corr_victory_sheet": 1, "pure_sheet": 1} bổ sung 0
- F/shell_knight {"corr_attack_sheet": 1, "corr_cast_sheet": 2, "corr_dodge_sheet": 1, "corr_guard_sheet": 1, "corr_hurt_sheet": 1, "corr_idle_sheet": 1, "corr_ko_sheet": 1, "corr_prowl_sleep_sheet": 1, "corr_sacrifice_sheet": 1, "corr_stun_sheet": 2, "corr_ultimate_sheet": 3, "corr_victory_sheet": 1} bổ sung 0
- F/sleepless_moth {"pure_sheet": 3, "corr_master": 3, "corr_p1_map": 1, "corr_p2_master": 2, "corr_p1_intro_sheet": 1, "corr_p1_idle_sheet": 2, "corr_p1_attack_sheet": 1, "corr_p1_guard_sheet": 1, "corr_p1_cast_sheet": 1, "corr_p1_hurt_sheet": 1, "corr_p1_stun_sheet": 1, "corr_p1_dodge_sheet": 1, "corr_p1_ultimate_sheet": 1, "corr_p1_victory_sheet": 1, "corr_p1_ko_sheet": 1, "corr_p2_transform_sheet": 1, "corr_p2_idle_sheet": 1, "corr_p2_attack_sheet": 3, "corr_p2_guard_sheet": 3, "corr_p2_cast_sheet": 1, "corr_p2_hurt_sheet": 3, "corr_p2_stun_sheet": 1, "corr_p2_ultimate_sheet": 3, "corr_p2_ko_sheet": 2, "pure_joyful": 1} bổ sung 0
- F/snow_goat {"corr_guard_sheet": 2, "corr_stun_sheet": 1, "corr_cast_sheet": 1, "corr_hurt_sheet": 2, "corr_idle_sheet": 1, "corr_attack_sheet": 2, "corr_ko_sheet": 1, "corr_dodge_sheet": 1, "corr_ultimate_sheet": 1, "corr_victory_sheet": 1, "corr_sacrifice_sheet": 1} bổ sung 0
- F/soot_cat {"corr_attack_sheet": 1, "corr_cast_sheet": 1, "corr_dodge_sheet": 1, "corr_guard_sheet": 1, "corr_hurt_sheet": 1, "corr_idle_sheet": 3, "corr_ko_sheet": 1, "corr_master": 1, "corr_prowl_sleep_sheet": 1, "corr_sacrifice_sheet": 2, "corr_stun_sheet": 2, "corr_ultimate_sheet": 1, "corr_victory_sheet": 1, "pure_sheet": 1} bổ sung 0
- F/spark_squirrel {"corr_attack_sheet": 1, "corr_cast_sheet": 1, "corr_dodge_sheet": 2, "corr_guard_sheet": 2, "corr_hurt_sheet": 3, "corr_idle_sheet": 1, "corr_ko_sheet": 1, "corr_master": 1, "corr_prowl_sleep_sheet": 2, "corr_sacrifice_sheet": 1, "corr_stun_sheet": 1, "corr_ultimate_sheet": 2, "corr_victory_sheet": 2, "pure_sheet": 2} bổ sung 0
- F/stone_sentinel {"corr_attack_sheet": 1, "corr_cast_sheet": 1, "corr_dodge_sheet": 1, "corr_guard_sheet": 1, "corr_hurt_sheet": 1, "corr_idle_sheet": 1, "corr_ko_sheet": 1, "corr_prowl_sleep_sheet": 1, "corr_sacrifice_sheet": 1, "corr_stun_sheet": 1, "corr_ultimate_sheet": 1, "corr_victory_sheet": 1} bổ sung 0
- F/storm_yak {"corr_attack_sheet": 1, "corr_cast_sheet": 1, "corr_dodge_sheet": 1, "corr_guard_sheet": 1, "corr_hurt_sheet": 1, "corr_idle_sheet": 1, "corr_ko_sheet": 1, "corr_master": 1, "corr_prowl_sleep_sheet": 1, "corr_sacrifice_sheet": 1, "corr_stun_sheet": 1, "corr_ultimate_sheet": 2, "corr_victory_sheet": 2, "pure_sheet": 2} bổ sung 0
- F/thistle_hedgehog {"corr_attack_sheet": 1, "corr_cast_sheet": 1, "corr_dodge_sheet": 1, "corr_guard_sheet": 1, "corr_hurt_sheet": 1, "corr_idle_sheet": 1, "corr_ko_sheet": 1, "corr_master": 1, "corr_prowl_sleep_sheet": 1, "corr_sacrifice_sheet": 1, "corr_stun_sheet": 1, "corr_ultimate_sheet": 1, "corr_victory_sheet": 1, "pure_sheet": 1} bổ sung 0
- F/thorn_sprout {"corr_attack_sheet": 1, "corr_cast_sheet": 1, "corr_guard_sheet": 1, "corr_idle_sheet": 1, "corr_stun_sheet": 1, "corr_hurt_sheet": 1, "corr_dodge_sheet": 1, "corr_ultimate_sheet": 1, "corr_victory_sheet": 2, "corr_ko_sheet": 1, "corr_sacrifice_sheet": 1} bổ sung 0
- F/thunder_ram {"corr_idle_sheet": 1, "corr_hurt_sheet": 1, "corr_cast_sheet": 1, "corr_guard_sheet": 1, "corr_stun_sheet": 2, "corr_attack_sheet": 1, "corr_dodge_sheet": 1, "corr_ultimate_sheet": 1, "corr_ko_sheet": 1, "corr_victory_sheet": 2, "corr_sacrifice_sheet": 1} bổ sung 0
- F/tide_wraith {"corr_attack_sheet": 6, "corr_cast_sheet": 1, "corr_dodge_sheet": 2, "corr_guard_sheet": 1, "corr_hurt_sheet": 1, "corr_idle_sheet": 3, "corr_ko_sheet": 1, "corr_prowl_sleep_sheet": 2, "corr_sacrifice_sheet": 1, "corr_stun_sheet": 3, "corr_ultimate_sheet": 3, "corr_victory_sheet": 2} bổ sung 0
- F/umbra_vessel {"corr_master": 1, "corr_p1_map": 1, "corr_p2_master": 1, "corr_p3_master": 1, "corr_p1_intro_sheet": 1, "corr_p1_idle_sheet": 1, "corr_p1_attack_sheet": 1, "corr_p1_guard_sheet": 1, "corr_p1_cast_sheet": 2, "corr_p1_hurt_sheet": 1, "corr_p1_stun_sheet": 1, "corr_p1_dodge_sheet": 1, "corr_p1_ultimate_sheet": 1, "corr_p1_victory_sheet": 1, "corr_p2_transform_sheet": 1, "corr_p2_idle_sheet": 1, "corr_p2_attack_sheet": 1, "corr_p2_guard_sheet": 1, "corr_p2_cast_sheet": 1, "corr_p2_hurt_sheet": 1, "corr_p2_stun_sheet": 1, "corr_p2_ultimate_sheet": 1, "corr_p3_transform_sheet": 2, "corr_p3_idle_sheet": 1, "corr_p3_attack_sheet": 1, "corr_p3_guard_sheet": 1, "corr_p3_cast_sheet": 1, "corr_p3_hurt_sheet": 1, "corr_p3_stun_sheet": 1, "corr_p3_ultimate_sheet": 1, "corr_p3_ko_sheet": 1} bổ sung 0
- F/void_mite {"corr_attack_sheet": 1, "corr_cast_sheet": 1, "corr_dodge_sheet": 2, "corr_guard_sheet": 1, "corr_hurt_sheet": 1, "corr_idle_sheet": 1, "corr_ko_sheet": 1, "corr_master": 1, "corr_prowl_sleep_sheet": 1, "corr_sacrifice_sheet": 1, "corr_stun_sheet": 1, "corr_ultimate_sheet": 1, "corr_victory_sheet": 1} bổ sung 0
- F/void_stalker {"corr_attack_sheet": 2, "corr_cast_sheet": 1, "corr_dodge_sheet": 1, "corr_guard_sheet": 1, "corr_hurt_sheet": 1, "corr_idle_sheet": 1, "corr_ko_sheet": 2, "corr_master": 1, "corr_prowl_sleep_sheet": 2, "corr_sacrifice_sheet": 2, "corr_stun_sheet": 1, "corr_ultimate_sheet": 2, "corr_victory_sheet": 3} bổ sung 0
- F/web_weaver {"corr_attack_sheet": 3, "corr_cast_sheet": 2, "corr_dodge_sheet": 2, "corr_guard_sheet": 6, "corr_hurt_sheet": 3, "corr_idle_sheet": 1, "corr_ko_sheet": 2, "corr_master": 1, "corr_prowl_sleep_sheet": 2, "corr_sacrifice_sheet": 1, "corr_stun_sheet": 2, "corr_ultimate_sheet": 3, "corr_victory_sheet": 1, "pure_sheet": 1} bổ sung 0
- F/wick_mouse {"corr_attack_sheet": 1, "corr_cast_sheet": 1, "corr_dodge_sheet": 1, "corr_guard_sheet": 1, "corr_hurt_sheet": 1, "corr_idle_sheet": 1, "corr_ko_sheet": 1, "corr_master": 1, "corr_prowl_sleep_sheet": 1, "corr_sacrifice_sheet": 2, "corr_stun_sheet": 1, "corr_ultimate_sheet": 1, "corr_victory_sheet": 1, "pure_sheet": 1} bổ sung 0
- F/wolf_alpha {"corr_attack_sheet": 1, "corr_idle_sheet": 1, "corr_hurt_sheet": 1, "corr_stun_sheet": 1, "corr_sacrifice_sheet": 1, "corr_cast_sheet": 1, "corr_guard_sheet": 1, "corr_dodge_sheet": 1, "corr_victory_sheet": 1, "corr_ultimate_sheet": 1, "corr_ko_sheet": 1} bổ sung 0
- F/yawn_toad {"corr_attack_sheet": 1, "corr_cast_sheet": 1, "corr_dodge_sheet": 1, "corr_guard_sheet": 1, "corr_hurt_sheet": 1, "corr_idle_sheet": 1, "corr_ko_sheet": 2, "corr_master": 1, "corr_prowl_sleep_sheet": 1, "corr_sacrifice_sheet": 1, "corr_stun_sheet": 1, "corr_ultimate_sheet": 2, "corr_victory_sheet": 2, "pure_sheet": 2} bổ sung 0
- G/abyss_kraken 0 bổ sung 0
- G/ancient_guardian 0 bổ sung 0
- G/bell_angler 0 bổ sung 0
- G/bell_tortoise 1 bổ sung 0
- G/blind_stormbird 1 bổ sung 0
- G/bramble_boar null bổ sung 0
- G/brine_wraith 0 bổ sung 0
- G/cairn_spirit 1 bổ sung 0
- G/chain_censer 0 bổ sung 0
- G/chimera_blackout 1 bổ sung 0
- G/chimera_first_wound 2 bổ sung 0
- G/chimera_forgewing 0 bổ sung 0
- G/chimera_hollow_pack 3 bổ sung 1
- G/chimera_idol_warden 0 bổ sung 0
- G/chimera_nightterror 0 bổ sung 0
- G/chimera_quakeback 1 bổ sung 0
- G/chimera_tempest 1 bổ sung 0
- G/chimera_thornfang 1 bổ sung 0
- G/chimera_wreckmaw 0 bổ sung 0
- G/cinder_vulture 0 bổ sung 0
- G/cliff_hawk 0 bổ sung 0
- G/cliff_rhino 1 bổ sung 0
- G/cloud_puffer 1 bổ sung 0
- G/coral_eel 0 bổ sung 0
- G/dark_lamp_knight 1 bổ sung 0
- G/dew_frog null bổ sung 0
- G/drift_jelly 0 bổ sung 0
- G/ember_fox null bổ sung 0
- G/ember_idol 2 bổ sung 0
- G/floating_mantis 1 bổ sung 0
- G/forest_wolf null bổ sung 0
- G/fossil_snail 1 bổ sung 0
- G/gale_sparrow null bổ sung 0
- G/glass_moth 1 bổ sung 0
- G/guard_crooked_mirror 1 bổ sung 0
- G/guard_hollow_armor 2 bổ sung 0
- G/guard_one_voice 2 bổ sung 0
- G/insomnia_bat 0 bổ sung 0
- G/kite_ray 3 bổ sung 0
- G/lamp_eater 1 bổ sung 0
- G/lamp_post_stork 3 bổ sung 0
- G/lantern_snail 0 bổ sung 0
- G/lava_newt 0 bổ sung 0
- G/magma_drake 0 bổ sung 0
- G/mimic_coast 3 bổ sung 0
- G/mimic_forest 0 bổ sung 0
- G/mimic_mountain 0 bổ sung 0
- G/mimic_ruins 0 bổ sung 0
- G/mossling null bổ sung 0
- G/mushroom_lurker 0 bổ sung 0
- G/nightmare_stag 0 bổ sung 0
- G/old_treant null bổ sung 0
- G/ore_golem 0 bổ sung 0
- G/pebble_mole 1 bổ sung 0
- G/reef_crab 0 bổ sung 0
- G/rock_beetle 0 bổ sung 0
- G/rod_crane 1 bổ sung 0
- G/root_crawler 1 bổ sung 0
- G/rooted_colossus 1 bổ sung 0
- G/rune_wisp 1 bổ sung 0
- G/salt_gull 0 bổ sung 0
- G/shadow_priest 0 bổ sung 0
- G/shale_lizard 1 bổ sung 0
- G/shell_knight 0 bổ sung 0
- G/sleepless_moth 0 bổ sung 0
- G/snow_goat 0 bổ sung 0
- G/soot_cat 1 bổ sung 0
- G/spark_squirrel 2 bổ sung 0
- G/stone_sentinel 1 bổ sung 0
- G/storm_yak 1 bổ sung 0
- G/thistle_hedgehog 0 bổ sung 0
- G/thorn_sprout null bổ sung 0
- G/thunder_ram 0 bổ sung 0
- G/tide_wraith 1 bổ sung 0
- G/umbra_vessel 3 bổ sung 0
- G/void_mite 2 bổ sung 0
- G/void_stalker 3 bổ sung 0
- G/web_weaver 0 bổ sung 0
- G/wick_mouse 1 bổ sung 0
- G/wolf_alpha null bổ sung 0
- G/yawn_toad 0 bổ sung 0
- H/abyss_kraken null bổ sung 0
- H/ancient_guardian null bổ sung 0
- H/bell_angler null bổ sung 0
- H/bell_tortoise null bổ sung 0
- H/blind_stormbird 0 bổ sung 0
- H/bramble_boar null bổ sung 0
- H/brine_wraith null bổ sung 0
- H/cairn_spirit null bổ sung 0
- H/chain_censer null bổ sung 0
- H/chimera_blackout null bổ sung 0
- H/chimera_first_wound null bổ sung 0
- H/chimera_forgewing null bổ sung 0
- H/chimera_hollow_pack null bổ sung 0
- H/chimera_idol_warden null bổ sung 0
- H/chimera_nightterror null bổ sung 0
- H/chimera_quakeback null bổ sung 0
- H/chimera_tempest null bổ sung 0
- H/chimera_thornfang null bổ sung 0
- H/chimera_wreckmaw null bổ sung 0
- H/cinder_vulture null bổ sung 0
- H/cliff_hawk null bổ sung 0
- H/cliff_rhino null bổ sung 0
- H/cloud_puffer null bổ sung 0
- H/coral_eel null bổ sung 0
- H/dark_lamp_knight null bổ sung 0
- H/dew_frog null bổ sung 0
- H/drift_jelly null bổ sung 0
- H/ember_fox null bổ sung 0
- H/ember_idol null bổ sung 0
- H/floating_mantis null bổ sung 0
- H/forest_wolf null bổ sung 0
- H/fossil_snail null bổ sung 0
- H/gale_sparrow null bổ sung 0
- H/glass_moth null bổ sung 0
- H/guard_crooked_mirror 0 bổ sung 0
- H/guard_hollow_armor 0 bổ sung 0
- H/guard_one_voice 0 bổ sung 0
- H/insomnia_bat null bổ sung 0
- H/kite_ray null bổ sung 0
- H/lamp_eater 0 bổ sung 0
- H/lamp_post_stork null bổ sung 0
- H/lantern_snail null bổ sung 0
- H/lava_newt null bổ sung 0
- H/magma_drake null bổ sung 0
- H/mimic_coast null bổ sung 0
- H/mimic_forest null bổ sung 0
- H/mimic_mountain null bổ sung 0
- H/mimic_ruins null bổ sung 0
- H/mossling null bổ sung 0
- H/mushroom_lurker null bổ sung 0
- H/nightmare_stag null bổ sung 0
- H/old_treant null bổ sung 0
- H/ore_golem null bổ sung 0
- H/pebble_mole null bổ sung 0
- H/reef_crab null bổ sung 0
- H/rock_beetle null bổ sung 0
- H/rod_crane null bổ sung 0
- H/root_crawler null bổ sung 0
- H/rooted_colossus 0 bổ sung 0
- H/rune_wisp null bổ sung 0
- H/salt_gull null bổ sung 0
- H/shadow_priest null bổ sung 0
- H/shale_lizard null bổ sung 0
- H/shell_knight null bổ sung 0
- H/sleepless_moth 0 bổ sung 0
- H/snow_goat null bổ sung 0
- H/soot_cat null bổ sung 0
- H/spark_squirrel null bổ sung 0
- H/stone_sentinel null bổ sung 0
- H/storm_yak null bổ sung 0
- H/thistle_hedgehog null bổ sung 0
- H/thorn_sprout null bổ sung 0
- H/thunder_ram null bổ sung 0
- H/tide_wraith null bổ sung 0
- H/umbra_vessel 0 bổ sung 0
- H/void_mite null bổ sung 0
- H/void_stalker null bổ sung 0
- H/web_weaver null bổ sung 0
- H/wick_mouse null bổ sung 0
- H/wolf_alpha null bổ sung 0
- H/yawn_toad null bổ sung 0
- I/nen_darklamp_thuong 1 bổ sung 0
- I/nen_darklamp_trum 2 bổ sung 0
- I/nen_hollow_canve 3 bổ sung 0
- I/nen_hollow_trumcuoi 2 bổ sung 0
- I/nen_sleepless_thuong 0 bổ sung 0
- I/nen_sleepless_trum 0 bổ sung 0
- I/nen_storm_thuong 1 bổ sung 0
- I/nen_storm_trum 1 bổ sung 0
- I/nen_turtle_thuong 1 bổ sung 0
- I/nen_turtle_trum 1 bổ sung 0
- J/dao_mai_rua null bổ sung 0
- J/dinh_giong null bổ sung 0
- J/hang_xoay_nuoc null bổ sung 0
- J/map_coast_sunken null bổ sung 0
- J/map_coast_whirl null bổ sung 0
- J/map_darklamp_citadel null bổ sung 0
- J/map_darklamp_clock null bổ sung 0
- J/map_darklamp_fountain null bổ sung 0
- J/map_darklamp_library null bổ sung 0
- J/map_darklamp_lighthouse null bổ sung 0
- J/map_ruins_workshop null bổ sung 0
- J/map_sleepless_gate null bổ sung 0
- J/map_sleepless_hill null bổ sung 0
- J/map_sleepless_loom null bổ sung 0
- J/map_sleepless_shade null bổ sung 0
- J/map_sleepless_village null bổ sung 0
- J/map_storm_eyrie null bổ sung 0
- J/map_storm_isles null bổ sung 0
- J/map_storm_landing null bổ sung 0
- J/map_storm_nest null bổ sung 0
- J/map_storm_rods null bổ sung 0
- J/map_turtle_crown null bổ sung 0
- J/map_turtle_fossil null bổ sung 0
- J/map_turtle_ridge null bổ sung 0
- J/map_turtle_shore null bổ sung 0
- J/map_turtle_slide null bổ sung 0
- J/thanh_chim null bổ sung 0
- J/thanh_den_tat null bổ sung 0
- J/thung_khong_ngu null bổ sung 0
- J/xuong_tuong null bổ sung 0
- K/khoang_lang null bổ sung 0
- K/the_hollow null bổ sung 0
- L/chimera_blackout null bổ sung 0
- L/chimera_first_wound null bổ sung 0
- L/chimera_forgewing null bổ sung 0
- L/chimera_hollow_pack null bổ sung 0
- L/chimera_idol_warden null bổ sung 0
- L/chimera_nightterror null bổ sung 0
- L/chimera_quakeback null bổ sung 0
- L/chimera_tempest null bổ sung 0
- L/chimera_thornfang null bổ sung 0
- L/chimera_wreckmaw null bổ sung 0
- L/guard_crooked_mirror null bổ sung 0
- L/guard_hollow_armor null bổ sung 0
- L/guard_one_voice null bổ sung 0
- L/umbra_vessel null bổ sung 0
- L/void_mite null bổ sung 0
- L/void_stalker null bổ sung 0
- M/cau null bổ sung 0
- M/chung null bổ sung 0
- M/khoa null bổ sung 0
- M/khung null bổ sung 0
- M/nguon null bổ sung 0
- M/nhom null bổ sung 0
- M/thu null bổ sung 0
- M/van null bổ sung 0
- M/vat null bổ sung 0
- M/vung null bổ sung 0
- N/bao-cao null bổ sung 0
- N/so null bổ sung 0
- N/zip null bổ sung 0
