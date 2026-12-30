# CHUẨN MAP 2D NHIỀU LỚP — SOBI ADVENTURE
## Phiên bản 1.3 — 2026-12-23 · changelog cuối file

**Áp dụng cho mọi map Adventure dựng bằng bộ vẽ 2D nhiều lớp, từ nay về sau.** Mẫu chuẩn là **Rừng Sâu**
(`map_forest_deep`, commit `2f0eb155` → `9c20d412`). Chủ dự án nhận bố cục, phối cảnh, màu và nước (2026-12-01), rồi nhận
bản cuối U7 (2026-12-05). Map sau không được kém Rừng Sâu ở bất kỳ mục nào dưới đây.

Đọc cùng (thứ tự ưu tiên khi trái nhau: decision > file này > hai file sau):
- `docs/maps/MAP_2D_LESSONS.md`: cách vẽ và ghép (tông, chỗ đứng, ánh sáng, soát) và nhật ký mọi lỗi đã gặp. Đọc **toàn bộ**
  trước mọi việc.
- `docs/maps/MAP_SCENE_STANDARD.md` §8: thước 10 điểm (dùng chung với diorama; Khối §8.1 không áp cho map 2D).
- Decision 094 (map 2D nhiều lớp), 095 (Rừng Sâu: maps.json là nguồn bố cục).

---

# 1. LUẬT CỨNG (sai một luật = map chưa xong, bất kể điểm)
1. **Gameplay không đổi.** `content/adventure/maps.json` là nguồn bố cục và va chạm duy nhất (ô 40 px, `walkableOf` +
   `stepCharacter`). Gói 2D chỉ để vẽ. Quái, nhãn, rương, cổng, lối ra, portal, khu che lấy từ trạng thái game mỗi khung,
   không nướng vào gói. Không đổi id, số lượng, loại, hành vi đối tượng.
2. **Camera chỉ đi trong phạm vi map.** Khung chạm mép map thì dừng theo chiều đó. **Cấm** dựng cảnh ngoài rìa bằng kéo
   dãn mép hay lặp asset. HUD được đè lên mép map. Chỉ khi khung hình lớn hơn cả map (màn rất rộng) mới canh giữa map
   và lấp phần dư bằng màu nền tối dịu, có dải chuyển mềm ≥ 48 px vào tranh (`logic/map2d/edge.ts`, `edgeFill.ts`).
3. **Cả đội luôn trong khung, cả thân.** Ở mọi chỗ đi tới được, không người nào của đội (trưởng + đồ đệ) bị mép khung
   cắt. Đứng sát hàng đi được cao nhất thì hình đội trưởng được giữ dưới mép tranh (`walker.keepBelow`); chỗ đứng và luật
   đi không đổi.
4. **Mọi mặt nước đều chuyển động**: suối, ao, hồ, thác, kể cả thùy nhỏ. Thác có hướng chảy riêng (xuống), nhanh hơn
   suối, có bọt ở chân và nối liền với suối. Cầu, lá sen, đá, bờ không trôi theo nước.
5. **Luôn thấy đội.** Vật đang che đội thì mờ đi; nhiều vật chồng lên cùng một người thì mờ thêm để tổng che chỉ bằng một
   vật (`stackedAlpha`). Ở 8 chỗ rậm nhất, cả đội nhận ra được trong khung 800 px.
6. **Chữ trên map nguyên vẹn.** Nhãn nổi nằm trong phần tranh đang thấy, không bị mép cắt, không nằm dưới nút HUD
   (`logic/map2d/words.ts`).
7. **HUD không làm giật khung.** Đi lại chỉ được vẽ lại mảnh HUD đổi (`data-parts`, `src/ui/dom.ts`). Không thêm lớp HUD
   khám phá nào dựng lại cả khối mỗi khi một dòng chữ đổi.
8. **Art**: mọi asset đặt lên map qua `scripts/art/map2d/tone.py`. Thiếu art thì dùng tạm ảnh game hiện có (qua tông) và
   ghi `docs/ASSET_TODO.md`. Bản quyền: decision 048 (không tên, hình gợi bên thứ ba).
9. **Save**: không đụng save thật hay `%APPDATA%\SobiWorld Dev`. Mọi lượt kiểm chạy trên thư mục tạm (`UNIN_USER_DATA`).
   Save cũ phải còn chơi được sau khi terrain đổi (người đứng ô chặn được dời về ô tới được gần nhất).
10. **Cờ dev** (`import.meta.env.DEV && ?dev && ?m2d`) cho tới khi có decision đưa vào bản đóng gói. JS build không chứa
    `m2d` / `art_inbox`. Gói lỗi thì lùi về classic, có `console.warn`.
11. **Mã**: `logic/` thuần (không DOM, `Date.now`, `Math.random`, `URLSearchParams`); mỗi file ≤ 300 dòng tính cả dòng
    cuối (guard); `npm run check` xanh trước mỗi commit; không có tên file `.png` trong comment của `src/`.
12. **Bản đồ lớn liền mạch** (chủ dự án yêu cầu 2026-12-05). Mọi map mặt đất có chỗ trên lưới chung
    `docs/maps/atlas/world_atlas.json`; hai map kề nhau chung một cạnh, lối ra hai bên **trùng ô trên lưới chung**, sông,
    dung nham, vách chạy tiếp qua mép. Map mới được xếp vào đại bản đồ (`scripts/art/map2d/atlas.py`, kiểm
    `npx tsx scripts/maps/atlasCheck.ts --draft`) **trước** khi làm sơ đồ. Map dưới đất là tầng riêng, không xếp chung lưới.

13. **Cỡ quái theo bậc**, lấy từ `content/adventure/balance.json` (decision 090): Thường 2,2 · Tinh Anh 2,85 · Biến Dị 3,65 ·
    Trùm Phụ 4,75 · Trùm và Kỳ Dị 7,5 ô. Không ghi số tay trong hồ sơ cảnh.
14. **Nhìn sao đi vậy.** Vật chắn, cổng phủ hết bề ngang phần đường **trong tranh**, không chỉ số ô của lối ra. Ô game chặn thì
    tranh hoặc vật phải cho thấy là chặn; khu che phủ hết bãi trống bên dưới và liền với rừng quanh nó.

15. **Chặn thì phải thấy, trông trống thì phải đi được.** Chỗ đi trong game lấy từ `content/adventure/walk.json` (ô 10 px, cắt
    theo tranh: chân cây chứ không phải tán, mặt cầu đi được trọn bề rộng). `terrain` trong `maps.json` chỉ còn là bản
    quy hoạch. Đổi `terrain`, cổng, lính gác, vật hay gói map thì chạy lại `walkPlugs.py` → `walkGrid.py` → `walkAudit.py`
    (`scripts/maps/`), rồi mở ảnh chồng xem đỏ (chặn mà trống), xanh (đi được mà có vật), lam nhạt (phần cổng, lính gác giữ).
    Riêng dời một vật rời trong Admin › Bản đồ › Adventure thì công cụ tự cắt lại lưới quanh vật đó.
16. **Quái còn sống là vật chắn** theo cỡ chân vẽ (`logic/foeBody.ts`), kể cả đang ngủ; hạ rồi thì mở. Phần lối lính gác giữ
    ngoài thân nó phải mọc tinh thể tha hóa (`scene/map2d/guardLine.ts`). `adventureWalkers.test.ts` đi thử cả 41 map.

# 2. HÌNH ẢNH ĐẠT CHUẨN (mức Rừng Sâu)
| Mục | Mức phải đạt | Cách làm (chi tiết) |
|---|---|---|
| Mặt đất | một tranh liền, vẽ một lần; không ô lặp, không đoạn viền ghép | LESSONS §1 |
| Tông | mọi vật cùng tông với nền của chính map; quái và đội nổi khỏi nền | LESSONS §2, `tone.py` |
| Chỗ đứng | không sinh vật bị cây, rễ, đá đè; chân trên đất đi được; đo bằng pixel | LESSONS §3, `place.py` |
| Ánh sáng | nắng trên-trái: vật có mặt sáng / tối, bóng bao hết đế, dính vào vật | LESSONS §4 |
| Không khí | đủ sáng để đọc đường; đốm nắng chỉ dưới tán; không mảng cam trên đất trống | LESSONS §4 |
| Phối cảnh | nhìn chéo từ trên như Rừng Sâu; sắp theo điểm chân; đi sau thân cây thì cây che, đi trước thì không | LESSONS §1, §6b |
| Nước | trượt theo dòng + vệt sáng dài thưa + gợn; thác có vệt riêng và bọt | `scripts/art/map2d/README.md` (Nước suối chảy) |
| Vật có trạng thái | rương, cổng, lối ra, portal, khu ẩn có đủ ảnh từng trạng thái, khớp trạng thái game | `objects.py`, `objects_report.py` |

# 3. HỢP ĐỒNG MAP (viết trước khi code, mỗi map một bản)
Mỗi map mới có một design (`docs/agent-loop/<task>/design*.md`) gồm:
- **VẬT MỐC** và **ĐIỂM NHẤN** riêng của map (để các map không giống nhau).
- **PHẢI THẤY**: 4–6 điều kiểm được bằng ảnh hoặc số (nước chảy hướng nào, cái gì sáng, khu ẩn ở đâu, lối chính đi đâu).
- **KHÔNG ĐƯỢC** riêng của map, cộng với 6 điều cấm chung: khối tối mép cứng không nguồn; vật chính bị cắt ở điểm
  duyệt; vật che đội mà không mờ; đổi đối tượng; tên / hình gợi IP; đụng save thật.
- **NƯỚC**: liệt kê **mọi** mặt nước trong tranh và hướng chảy từng đoạn (`walk.water_flow.segments`). Không có mặt nước
  nào bị bỏ sót.
- **ĐIỂM DUYỆT** tính từ maps.json + gói, không đặt tay: xuất phát; sau / trước thân cây lớn; trong khu che; mỗi cổng
  đóng / mở; lối ra khóa / mở; portal tắt / bật; vật mốc + NPC; cầu chính; toàn cảnh; và **8 chỗ rậm** (ô đi được có nhiều
  pixel vật lớp 2–3 nhất trong bán kính 3 ô, cách nhau ≥ 6 ô).
- **Đếm đối tượng** của map (nhóm quái, rương, cổng, lối ra, portal, suối, NPC, lore, vật mốc, khu che) để so với gói.

# 4. NGHIỆM THU (số do script in; reviewer kiểm; đạt hết mới chấm điểm)
| # | Mục | Ngưỡng |
|---|---|---|
| N1 | Kiểm mã | `npm run check` xanh; guard không cảnh báo mới; mỗi file ≤ 300 dòng |
| N2 | Đếm đối tượng | trên map 2D = maps.json; quái lệch ≤ 0,5 ô so với `groupPosition` |
| N3 | Đường đi | từ spawn tới được mọi nhóm, lối ra, portal, NPC, lore, vật mốc, khu ẩn; khu sau cổng đóng không tới được; `mapIssues` = 0; walk check của `export.py` 0 hỏng |
| N4 | Trạng thái vật | đổi trạng thái thì ảnh đổi `diffCell` ≥ 0,05 (rương ≥ 0,03); tải lại vẫn đúng; tắt cờ thì classic thấy cùng trạng thái |
| N5 | Save | đi 5 s, chờ 3,5 s: vị trí trong file save trùng đội ± 1 px; đóng cửa sổ thì ghi đúng (Electron) |
| N6 | Camera | ở 1600 × 900, đội đứng 4 mép + 4 góc (đi tới bằng phím): khoảng hở giữa khung và tranh 0 px mọi phía |
| N7 | Màn rộng | 3200 × 900: phần dư lệch màu nền ≤ 4/255; hai cột liền kề nhảy sáng ≤ 0,04 |
| N8 | Đội trong khung | 8 điểm mép / góc + 2 ca màn rộng + hàng đi được cao nhất: cả thân mọi người 0 px ra ngoài (đo khung thân, đội trưởng theo ảnh vẽ thật) |
| N9 | Nước | hai khung cách 250 ms, đội đứng yên: suối `diffCell` ≥ 0,02, thác ≥ 0,05; hướng đo cos ≥ 0,9 với hướng khai; ngoài mặt nạ 0 px khác; bờ / đá / cỏ trong dải nở ≤ 20 % mức đổi của lõi nước; dải ≥ 12 khung không giật khi lặp vòng |
| N10 | Che đội | dải ≥ 12 khung đi vào khu che và qua sau thân cây: mờ dần, không chớp; 8 chỗ rậm: không ai bị vật còn đục che quá nửa thân |
| N11 | Chữ | nhãn nổi nằm trọn trong phần tranh đang thấy, không chạm nút HUD (đo với nút thật trên trang) |
| N12 | Ảnh xám | xuất phát, cầu chính, toàn cảnh: đường đi tách khỏi vùng chặn |
| N13 | FPS trình duyệt | RTX 2060 `ANIM_GPU=high`, 1600 × 900: ≥ 60 fps và khung chậm nhất ≤ 25 ms ở mọi điểm duyệt, lúc đứng và lúc bắt đầu đi; chạy riêng ≥ 5 lượt, báo mọi lượt; GPU tích hợp (`low`) ≥ 30 fps |
| N14 | FPS Electron | cắm sạc (`PowerLineStatus` Online) và CPU bình thường (vòng node khoảng 1,4–2 s; > 3 s thì không đo, ghi lại); ngưỡng như N13 |
| N15 | Dựng map | ≤ 1,5 s (GPU rời) / ≤ 4 s (tích hợp); vào / ra map 6 lần, `m2dTextures` sau `leave` = 0 |
| N16 | Không cờ | không có `Map2dRenderer`; classic không đổi ngoài chỗ terrain đổi |

Ngoại lệ đã có: một khung 48,5 ms trong **lượt chạy đủ bộ dài** của Rừng Sâu (nghi dọn bộ nhớ, chạy riêng vẫn đạt), chủ
dự án chấp nhận ngày 2026-12-05. Map sau gặp lại thì báo kèm trace (`M2D_TRACE=1`), không tự coi là đạt.

**Điểm** (§8 của thước): ĐẠT khi tổng > 7,5, không tiêu chí nào < 1, TC2 ≥ 1,5, N1–N16 đạt. Chấm **đúng chữ** của thước:
TC5 = 1 chỉ khi thiếu ≤ 10 % ngân sách ở một điểm; vượt nhiều hơn là "dưới ngân sách rõ". Chỉ xem ảnh tĩnh thì TC3 tối đa
1,5. Điểm của chủ dự án ở cổng là điểm cuối.

# 5. QUY TRÌNH MỘT MAP MỚI
Chạy bằng `/agent-loop` (quy trình `docs/AGENT_LOOP.md`). Mỗi bước có ⛳ chờ chủ dự án duyệt rồi mới sang bước sau.
0. **Báo chủ dự án trước, chưa làm gì khác** (chủ dự án yêu cầu 2026-12-05). Muốn làm map mới thì dừng lại báo:
   tên map, vật mốc và điểm nhấn, danh sách ảnh cần (tranh nền, vật rời, quái, vật có trạng thái) kèm prompt theo
   LESSONS §1–§4. Chủ dự án cho Codex tạo ảnh phù hợp trước. Chỉ khi ảnh đã về (`art_inbox/.codex/…`) mới sang bước 1.
   Không tự vẽ, không dùng tạm ảnh map khác để bắt đầu dựng map mới.
1. **Art**, theo thứ tự (decision 102):
   a. Sơ đồ khối chỉ có địa hình ⛳ → tranh nền liền (≤ 3 lượt vẽ) ⛳.
   b. **Ảnh hướng dẫn**: `mock_guide.py <map> --plan <ke-hoach.json> --out <thư mục>`. Quái đúng cỡ `balance.json`, khối màu
      cho vật chắn, cổng, cầu, khu che, rương; ô game chặn mà nền trông đi được được tô để họa sĩ lấp kín.
      Làm nhiều map một lượt: bỏ `--plan` (tự dựng từ `maps.json`), viết ý tưởng vào `mocks/ideas.json`, rồi
      `mock_brief.py --out <mau-hoan-thien>` xuất đề bài từng map và bảng vật có sẵn theo khu; duyệt cả bộ một lần ở cuối.
   c. **Mẫu hoàn thiện**: họa sĩ vẽ tiếp lên tranh nền theo ảnh hướng dẫn và bảng trang trí từng khu ⛳. Chưa duyệt mẫu
      thì không vẽ vật rời nào.
   d. **Danh sách vật rời** tách từ mẫu: tên, cỡ theo ô, chỗ đặt, lớp, trạng thái, dùng chung được với map nào.
   e. Vẽ vật rời (không cắt từ mẫu) → đồng bộ tông → xếp theo mẫu → tô khối, bóng.
      Xếp bằng `mocks/<map>.json` (khu và vật riêng của map; phần chung của khu ở `mocks/regions.json`) →
      `follow_mock.py <map>` → `repack.py` xem ảnh ghép → `repack.py --built --apply --whole` đưa vào gói web.
   f. **So với mẫu**: ảnh ghép và mẫu đặt cạnh nhau, cùng cỡ. Khác về bố cục, độ dày, màu hay cỡ thì sửa trước khi gửi ⛳.
2. **Gói**: hồ sơ cảnh `scripts/art/map2d/scenes/<map>.json` (vùng đi vẽ theo tranh, nước và hướng chảy, cầu, cổng, khu
   ẩn) → `export.py` (walk check 0 hỏng) → `objects_report.py` (mọi đối tượng × trạng thái) → trang thử `tools/map2d/`.
3. **Terrain**: `terrain.py` so tranh với maps.json, xuất ảnh đối chiếu ⛳ → `--write` → test tới được + save cũ.
4. **Trong game** (chia đơn vị nhỏ, mỗi đơn vị một việc thấy được): bộ vẽ tĩnh trong `RendererSwitch` → quái, nhãn, gợi ý
   → nước → trạng thái vật + khu che → camera, mép, chữ → Electron + FPS + nghiệm thu đủ N1–N16 ⛳ chủ dự án đi thử.
   Không gom nhiều việc vào đơn vị cuối (U5i của Rừng Sâu quá to).
5. Sau mỗi đơn vị: checker → reviewer (ngưỡng > 7,5) → tối đa 3 vòng sửa → commit. Cuối map: tổng kết vào
   `docs/agent-loop/LESSONS.md`, `docs/PROGRESS.md`; lỗi mới vào LESSONS §6 ngay trong lượt.

# 6. BẰNG CHỨNG VÀ CÁCH ĐO (bắt buộc, rút từ lỗi đã gặp)
- Mọi lệnh đo có `--gpu`. Đọc dòng `GPU adapter` đầu log trước khi tin số; thấy `SwiftShader` là lượt hỏng, để riêng,
  không tính.
- FPS: kiểm `PowerLineStatus` và vòng CPU **trước** mỗi lượt; Electron chạy pin bị khóa 30 fps dù CPU bình thường.
- Muốn biết bản sửa có tác dụng: **bật / tắt bản sửa xen giữa trên cùng máy**, không chỉ so với số cũ. Có khung chậm thì
  bắt trace ngay vòng đầu, không đoán theo lần trước.
- Ảnh mép, chỗ rậm: đội **đi tới bằng phím**; hook `place()` có thể xếp đồ đệ lên chỗ không đi được. Đo khung thân,
  không chỉ điểm chân.
- Chuyển động: nộp ảnh thường + dải khung + ảnh hiệu khung + phơi sáng dài. Số đạt mà mắt không thấy chảy là chưa đạt.
- Chụp lại sau lần sửa cuối. Sửa mã sau khi chụp thì chụp lại.
- Reviewer phải xem **mọi** ảnh được giao; Chỉ đạo ghép contact sheet và tự xem phần reviewer bỏ sót trước khi nhận điểm.
- Không hạ ngưỡng trong script để có PASS. Coder đổi ngưỡng thì báo; Chỉ đạo quyết và ghi STATE.
- Lệnh chính:
  `py scripts/art/map2d/export.py --scene scripts/art/map2d/scenes/<map>.json --out art_inbox/.codex/map-2d/<gói>`;
  dev server `UNIN_USER_DATA=<tạm> npx vite --port 5197 --strictPort`;
  `ANIM_GPU=high npx tsx scripts/maps/map2dMapLook.ts --base "http://localhost:<cổng>/?dev&m2d" --userData <tạm> --out <thư mục> --maps <a,b>`
  (thêm `--noFps` khi chạy nhiều lượt cùng lúc);
  `ANIM_GPU=high npx tsx scripts/maps/map2dDeep.ts --gpu --userData <tạm> --out <thư mục> [--steps a,b]`;
  Electron `ANIM_GPU=high npx tsx scripts/maps/map2dElectronDeep.ts --out <thư mục> --userData <tạm> --steps perf`.
  `map2dDeep.ts` hiện gắn với Rừng Sâu; map mới thì tách phần riêng của map (điểm duyệt, mặt nước, cổng) thành tham số.

# 7. LỖI ĐÃ GẶP — DANH SÁCH SOÁT NHANH
Chi tiết và nguyên nhân: LESSONS §6. Trước khi gửi chủ dự án, trả lời "không" cho từng câu:
- Mặt đất có ô lặp, đoạn viền ghép, mảng đa giác không?
- Có vật lệch tông, bóng tách khỏi vật, vật thiếu mặt tối, sinh vật bị đè không?
- Có quái xanh lá đứng trong cỏ, quái mất mặt dữ, lõi tha hóa thành viên ngọc không?
- Khu ẩn mở ra có thiếu vật (rương) không? Mỗi trạng thái của vật đã có ảnh trong game chưa?
- Mép map có dải tối, vạch kẻ, cảnh bị kéo dãn không? Camera có cuộn quá mép không?
- Có mặt nước nào đứng yên không (thác, thùy ao)? Nhìn ảnh thường có thấy chảy không?
- Đội có bị tán che gần hết ở chỗ nhiều tán chồng không? Có ai bị mép khung cắt (kể cả tóc) không?
- Nhãn có bị cắt hay nằm dưới nút HUD không?
- Bắt đầu đi có khung > 25 ms không? Lượt đo có đúng GPU, cắm sạc, CPU bình thường không?

# CHANGELOG
- **1.4 — 2026-12-26**: luật 15 (chỗ chặn phải thấy được, lưới `walk.json`), luật 16 (quái chắn đường).
- **1.0 — 2026-12-05**: bản đầu, rút từ Rừng Sâu 2D (U5a–U7) sau khi chủ dự án nhận bản cuối.
- **1.1 — 2026-12-05**: §5 bước 0: báo chủ dự án để Codex tạo ảnh trước khi làm map mới.
- **1.2 — 2026-12-05**: luật 12: mọi map mặt đất nối khớp trên đại bản đồ (`docs/maps/atlas/`).
- **1.3 — 2026-12-23**: §5 bước 1: mẫu hoàn thiện được duyệt trước khi vẽ vật rời; luật 13 cỡ quái, luật 14 chắn kín lối (decision 102).
