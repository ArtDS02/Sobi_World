# PROMPT BÀN GIAO CHO CODEX — làm tiếp V6 R4 (animation skill trận Adventure)

> Dán nguyên văn từ dòng "BẮT ĐẦU PROMPT" vào Codex, chạy ở gốc repo `D:\Local\Sobi_World`, nhánh `v6-r4`.

---- BẮT ĐẦU PROMPT ----

Bạn tiếp nhận việc **V6 R4** của game Sobi World (Electron + Vite + TypeScript + Phaser + lớp VFX Three.js). Việc là nâng animation của 133 skill V6 lên chuẩn đã duyệt: **đẹp, sinh động, uy lực**, và mỗi skill phải đủ **bốn pha: tụ lực → thi triển → bùng nổ → giảm dần**, không vội. Trả lời và báo cáo cho chủ dự án bằng **tiếng Việt**, theo mẫu ở `docs/AGENT_RULES.md` §7. Comment trong code viết bằng tiếng Anh.

## 0a. Máy mới (làm một lần)

- `git fetch && git switch v6-r4 && git pull`, rồi `npm ci`.
- Cần Python 3 có Pillow (`python -m pip install pillow`) để chạy `reviewSheet.py` và `frameStats.py`; cần Chrome hoặc Edge (công cụ chụp dùng trình duyệt có sẵn trên máy).
- Kiểm môi trường: `npm run check` phải xanh, trừ lint đỏ sẵn ở `audit_tools/`. Chạy thử `npx tsx scripts/animation/v6Marks.ts v6_043`, rồi chạy lệnh nó in ra với `--out art_inbox/check`. Phải ra 9 ảnh 1600 × 900.
- `art_inbox/` không có trong git, nên ảnh chụp từng vòng của máy cũ không có ở đây. Tóm tắt lỗi và điểm của các skill đang dở nằm trong `STATE.md`, đủ để làm tiếp. Ảnh R3 gốc của 038–050 có trong `docs/animation/vfx3d/v6/r3/`. Với skill chưa làm lại, chụp R3 bằng `npx tsx scripts/animation/v6Shots.ts N N --only=N --branches` **trước khi** đăng ký bản R4 của skill đó.
- FPS: ngưỡng 50 tính trên RTX 3050. Máy khác GPU thì ghi tên adapter trong báo cáo; nếu máy yếu hơn mà dưới 50, báo chủ dự án, không tự cắt hình.

## 0. Đọc trước, theo thứ tự

**Chuẩn làm việc bắt buộc là `docs/animation/V6_R4_STANDARD.md`.** Văn bản này có ngưỡng, bốn pha đo được, yêu cầu theo loại đòn, kỹ thuật vẽ theo từng hệ, danh sách KHÔNG ĐƯỢC, thước tự chấm có mốc hiệu chỉnh, mẫu hợp đồng và danh sách kiểm trước commit. Đọc kỹ toàn bộ trước khi viết dòng code nào. Các mục §4–§6 bên dưới chỉ là tóm tắt; khi khác nhau, theo chuẩn.

1. `docs/animation/V6_R4_STANDARD.md` (đọc hết).
2. `CLAUDE.md` và `docs/AGENT_RULES.md`. Đặc biệt §9 về bản quyền (mọi hình phải là thiết kế gốc) và §10 về animation skill.
3. `docs/SKILL_ANIMATION_STANDARD.md`: §3 (quy tắc hình), §4 (chất liệu từng hệ), §5 (chuẩn code), §6 (cỡ và nhịp), §7 (thước chấm 5 tiêu chí × 0–2).
4. `docs/decisions/094-v6-r4-dan-dung-va-bo-phan-da-duyet.md`: cách làm R4 mà chủ dự án đã duyệt.
5. `docs/agent-loop/v6-r4/design.md` §A, gồm danh sách KHÔNG ĐƯỢC 1–11 dùng cho mọi skill, và §C.
6. `docs/agent-loop/v6-r4/design-L2.md`, **Phụ lục G – KỸ THUẬT VẼ**. Đây là thư viện kỹ thuật đã chứng minh đạt điểm, cùng danh sách kỹ thuật bị cấm.
7. `docs/agent-loop/v6-r4/STATE.md`: mục "Kế hoạch lô" (14 lô theo hệ) và vài dòng cuối của Nhật ký.
8. `docs/animation/vfx3d/SCORES.md`, mục "V6 R4": điểm và chỗ còn yếu của từng skill đã làm.
9. Hồ sơ từng skill ở `docs/animation/vfx3d/v6/v6_NNN.md`: mô tả, PHẢI THẤY, nhịp.

## 1. Trạng thái khi bàn giao (2026-12-19)

**Đã làm lại, đạt ngưỡng, đã commit** (code ở `src/areas/adventure/scene/battle/vfx3d/v6/r4/`, ảnh ở `docs/animation/vfx3d/v6/r4/`):
- 001, 005, 037, 043, 120, 126 (6 skill mẫu)
- 038, 040, 041, 042 (tuyệt kỹ)
- 044, 047, 048 (phối hợp)

**Dưới ngưỡng, chờ chủ dự án quyết** (đã commit bản tốt nhất): 038_plus 7,4; 039 7,2. Không tự sửa tiếp nếu chủ dự án chưa yêu cầu.

**Đang dở ở lô L2** (045, 046, 049, 050): xem mục "BÀN GIAO CHO CODEX" trong `STATE.md`. Bảng ghi vòng, điểm gần nhất, lỗi reviewer còn lại và đường dẫn ảnh. Làm xong 4 skill này trước.

**Chưa làm:** lô L3 → L14, tổng khoảng 115 skill. Danh sách theo số V6 nằm ở `STATE.md` mục "Kế hoạch lô".

## 2. Kiến trúc (không được phá)

- `content/schemas/adventure/v6.ts`: thẻ và nhịp của mọi khóa (`V6_TRACKS`: release / impact / settle / end / hits). **Không đổi nhịp.** Nếu thấy cần đổi thì hỏi chủ dự án.
- `content/schemas/adventure/v6Stage.ts` và `v6StageTables.ts`: lớp dàn dựng chung. Lớp này sinh act kịch bản cho mọi khóa: tư thế, tụ lực theo hệ, tint, rung, chớp, punch, letterbox, cutin, đích nhấc hoặc giật lùi. Các bậc gồm T0 (hỗ trợ), T2, T3, T4, T4s (tuyệt kỹ hỗ trợ: đồng đội chỉ nảy, không bị hất) và tell. Mỗi khóa chỉ có **một** hit-stop, đặt ở cú trúng cuối cùng. Đừng sửa lớp này trừ khi nó sai cho cả một nhóm khóa; nếu sửa thì cập nhật `tests/unit/v6Stage.test.ts`. Màu trong act viết dạng chuỗi `#rrggbb` hoặc `$color`.
- Hiệu ứng làm lại: mỗi skill một file `vfx3d/v6/r4/<tên>.ts` (thêm `<tên>Parts.ts` nếu cần), **≤ 300 dòng mỗi file**. Guard đếm cả dòng cuối, nên giữ ≤ 299. Đăng ký bằng `Object.assign(v6Effects, { v6_NNN, v6_NNN_plus, … })` trong `vfx3d/v6/index.ts`. Khóa chưa làm lại vẫn chạy bản R3 (`v6/paint.ts`, `materials.ts`, `cue.ts`). **Không dùng** ba file này cho bản R4.
- Chuẩn code (§5): hàm thuần theo tuổi `ms`, tua được; không dùng `Math.random()` hay đồng hồ riêng; mốc thời gian lấy từ `V6_TRACKS.get(id)`; cỡ tính theo `env.tall` và bề ngang hàng; số hạt nhân với `env.quality`; khi dọn thì gọi `env.scene.remove(root); disposeTree(root)`. Đích nhiều con lấy theo `env.struck` (đúng thứ tự), mỗi con lệch `v6Gap(track)` ms.
- Test phải giữ xanh: `tests/unit/v6Animation.test.ts` (đủ bốn pha, mây/vật trên trời giữ tại chỗ, tua lại cho kết quả giống nhau, dọn sạch mesh, _plus phải khác cast) và `tests/unit/v6Stage.test.ts`.

## 3. Quy trình cho mỗi skill (hoặc nhóm 2–4 skill cùng hệ)

1. **Hợp đồng trước khi code.** Thêm vào `docs/agent-loop/v6-r4/design-L<n>.md`, mỗi skill ≤ 15 dòng, gồm:
   - hình chủ đạo và **kỹ thuật vẽ** dùng bộ phần đã duyệt nào;
   - các kỹ thuật bị cấm;
   - PHẢI THẤY theo từng mốc ms, có số đo (% bề ngang khung 1600 px, số vật, độ lệch giữa các đích);
   - mốc `--abs` cho mọi nhánh: cast, `_plus`, `_tell`, `_proc`.
2. **Dựng.** Chỉ ghép từ bộ phần đã duyệt (`stormParts`, `waterParts`, `flameParts`, `plantParts`, `stoneParts`, `steelParts`, `glowParts`, `shadeParts`, `riftParts`, `boonParts`) cộng phần chung (`atlas`, `quads`, `lines`, `fxKit`, `glsl`, `effectParts`) và các phần r4 đã đạt (xem §5).
3. **Chụp sau lần sửa cuối**, mỗi vòng vào một thư mục mới. Lấy lệnh chụp với mốc chuẩn bằng `npx tsx scripts/animation/v6Marks.ts v6_NNN,v6_NNN_plus --out art_inbox/agent-loop/v6-r4/<lô>/v<k> --port 5401` rồi chạy đúng lệnh nó in ra. Có thể thêm mốc nhưng không bớt.
   Sau đó ghép sheet: `python -I scripts/animation/reviewSheet.py <thư mục> <thư mục> v6_NNN v6_NNN_plus …`
   Mốc phải phủ đủ bốn pha. Với T4, pha tụ bắt đầu chụp từ 500 ms vì cutin che 0–400 ms.
4. **Đo khách quan:** `python -I scripts/animation/frameStats.py <thư mục> <id…> --t4 <các id T4>` phải thoát 0, tức là không có khung cháy trắng. **Tự soát ảnh ở cỡ đầy đủ**, không kết luận từ ảnh thu nhỏ. So cạnh với sheet R3: với 038–050 dùng `docs/animation/vfx3d/v6/r3/<id>_sheet.jpg` (có trong git); với các khóa khác dùng `art_inbox/.codex/v6-review/r3/<id>_sheet.jpg` (nếu thiếu thì tạo lại bằng `npx tsx scripts/animation/v6Shots.ts N N --branches`, nhưng **chỉ trước khi** đăng ký bản R4 của skill N, vì script này chụp hiệu ứng đang chạy và sẽ ghi đè mốc R3) và với skill r4 đã đạt cùng hệ.
5. **Chấm trung thực theo §8 của `V6_R4_STANDARD.md`** (thước SAS §7 đã hiệu chỉnh, có ảnh mốc từng mức điểm). Mở file và dùng đúng 5 tiêu chí: Đúng mô tả · Đọc được ở cỡ nhỏ · Chuyển động · Chất liệu & màu · Hiệu năng & an toàn. **Ngưỡng ≥ 7,5 cho mọi khóa và ≥ R3 + 2.** Chủ dự án đã từ chối hạ ngưỡng; không đề xuất hạ nữa. Dưới ngưỡng thì sửa. Lỗi về hình xấu thì **đổi kỹ thuật vẽ, không chỉ chỉnh số**. Sau tối đa 3 vòng mà vẫn trượt thì dừng skill đó, commit bản tốt nhất và báo chủ dự án.
6. **Đo FPS** cho skill nặng nhất của mỗi lô: `npx tsx scripts/animation/fps.ts v6_NNN --port 5402`. Yêu cầu ≥ 50 FPS trên RTX 3050; bộ hiện tại chạy khoảng 60.
7. **Trước mỗi commit**, `npm run check` phải xanh. Lint ở `audit_tools/` là đỏ sẵn, không phải lỗi của việc này. Có thể chạy riêng `npm run typecheck`, `npm run lint`, `npm run guard`, `npm run assets:check`, `npm run test`.
8. **Commit** mỗi nhóm đạt một commit: `feat(fx): v6-r4 L<n> - <số> <tên> rebuilt (review x,y)`. Sheet thu về bề ngang 3200 px rồi lưu vào `docs/animation/vfx3d/v6/r4/`. Thêm dòng vào mục V6 R4 trong `SCORES.md` và một dòng vào `STATE.md`. Hết mỗi lô: thêm một mục vào `docs/PROGRESS.md` (✅ / 🧪 / ⚠️ / 👉) và gửi chủ dự án tấm so R3 (trên) / R4 (dưới). **Chỉ push khi chủ dự án yêu cầu.**

## 4. Tiêu chuẩn thẩm mỹ (rút ra từ các lần chủ dự án và reviewer chấm)

- **Hình chủ đạo đủ lớn và có khối.** Đòn T3 trở lên chiếm ≥ 1/3 bề ngang khung. Vật phải có 2–3 tông sơn (đỉnh sáng, hông trung, bóng tối), viền sáng mảnh, mép tan bằng noise. Không dùng hình phẳng tô đặc.
- **Sơn trước, sáng sau.** Thân vật là lớp sơn, không cộng sáng. Chỉ thứ thật sự phát sáng mới cộng sáng, và giữ màu dưới 0,9 nếu muốn giữ màu (bloom chỉ bắt > 0,9).
- **Vật xuất hiện phải hiện hoặc tụ tại chỗ**: lớn dần, đậm dần, nhô từ đất lên. **Không trượt ngang vào.** Mây phải tụ ngay trên đầu hàng địch.
- **Đủ bốn pha, khác hình nhau.** Pha tụ có hạt hút vào và quầng lớn dần. Thi triển giữ tốc độ đoạn cuối. Bùng nổ có cú đập, vòng chấn, mảnh vụn, và cú trúng cuối là lớn nhất. Pha giảm tan so le (khói mảnh, mảnh nảy rồi nằm trên đất, ánh nhạt dần). Không có khung đứng yên. Không để hết đột ngột.
- **Mỗi đích có điểm trúng riêng**, lệch đúng `v6Gap`. Hình của các đích không chồng thành một cụm: co cỡ theo khoảng cách tới đích gần nhất.
- **Không che mục tiêu quá 250 ms.** Lớp 3D luôn vẽ đè lên sprite, nên vật "sau lưng" đội hình phải lùi ra sau và lên cao, để đáy vật nằm trên đầu đích cao nhất. Lửa hay nước ở thân đích ≤ 0,6 × chiều cao đích, ngoài khoảng ±120 ms quanh cú trúng của nó.
- **Không cháy trắng.** Hit-stop đóng băng đồng hồ 3D ở cú trúng cuối (tối đa 220 ms), nên quầng ở cú cuối phải nhỏ và tắt ≤ 100 ms. Nắng hoặc ánh sáng hỗ trợ có alpha ≤ 0,25 và đặt sau lưng đội, để heo luôn giữ đủ màu.
- **Trong khung.** Không có cạnh thẳng hay bị mép khung cắt. Vật trên trời đặt ≤ tall × 1,5–1,7 và đỉnh nằm dưới thanh letterbox của tuyệt kỹ.
- **_plus / _proc phải khác cast rõ ràng**, thấy được ở cỡ 600 px. Không làm khác bằng một chi tiết nhỏ xíu.
- **Hỗ trợ:** nhẹ, ấm, đi lên, không chớp trắng. Mũi tên chỉ số đủ lớn để đọc được, đặt ngoài vùng sáng.
- **Bản quyền (decision 048):** chuông, đảo, thú, rune… đều vẽ bằng code từ hình cơ bản. Nếu dáng có thể gợi một nhân vật có sẵn thì thêm đặc điểm gốc (ví dụ thú mực có tai nhọn, đuôi nét bút, vằn mực).

## 5. Kỹ thuật vẽ: dùng lại phần đã đạt, tránh phần bị cấm

**Đã đạt điểm, nên dùng lại:**
- `oceanStormParts.thunderhead`: mây shader `fbm`, mép ăn mòn, bụng tối, đỉnh bạc. Dùng cho mọi khối mây hoặc tán (043, 8,0).
- `steelSlashParts.steelArc` / `groove`: dải thép sơn có dải phản quang, thon hai đầu. Dùng cho cung chém, quỹ đạo, lưỡi mực (126, 8,0).
- `fireCarpet.ts`: lưỡi `flame` đứng sau thân sơn, chân lửa được thân sơn che. Kèm `fireCarpetParts.wisps` (khói mảnh), `coalHeap`, `foeGuard` (giữ lửa không trùm thân đích) (005, 9,0).
- `dawnIsleParts.terrace` / `lip` / `contours` / `guardArrows` / `rimmedPlus` và `dawnIsleLight.dawnLight` (037, 8,0).
- `crackedBellParts.bronzeBell` / `crackPath` / `stake` và `crackedBellRing.hoop` / `bellShards`: vật tiện tròn bằng lathe, vòng torus có khối, mảnh vỡ rơi (120, 8,5).
- `inkTwinParts.inkPrint`: bóng SDF cộng noise (001).
- `steelFireKit.bounce` / `bounceShadows`: mảnh nảy có bóng.
- Các r4 của L1/L2: `crescentSeal`, `tideBall`, `emberBed`, `springCup`, cùng các file của 038, 041, 048 trong `r4/`.

**Cấm** (đều đã làm trượt điểm):
- dùng nét `lines` gấp khúc làm thân vật;
- đĩa phẳng kiểu icon, ô vuông hay tròn như icon UI;
- vệt kem mờ (quads mềm chồng lên nhau làm thân);
- tấm phẳng nhìn từ cạnh (nghiêng > 45° so với camera);
- khối có cạnh thẳng hoặc hình thoi;
- ngọn lửa rời cắm lên hình;
- nón hoặc phễu đục có cạnh cứng;
- sét mảnh dưới 4 px, hoặc sét cộng sáng trên nền sáng;
- vòng tròn đều nét làm hình chủ đạo;
- dấu cộng hay mũi tên phẳng làm hình chủ đạo.

## 6. Bẫy đã gặp

- Ảnh chụp trắng ngay sau cú cuối thường là do hit-stop giữ đỉnh sáng, không phải chớp màn. Đo độ sáng và bão hòa theo khung để phân biệt.
- Các lần chụp song song phải dùng cổng khác nhau (`--port`). Cache Vite đã tách theo cổng.
- `shots.ts` thỉnh thoảng hết giờ: chạy lại đúng lệnh đó.
- Chiêu của quái (n 51–122) được chụp với phe địch ra đòn. Tuyệt kỹ đứng ở phe ta không biết vị trí phe địch, nên dùng vị trí đối xứng.
- Đổi `v6Stage` sẽ ảnh hưởng mọi khóa cùng bậc: chạy lại cả hai file test và chụp lại một skill mẫu cùng bậc để so.

Bắt đầu bằng việc đọc §0, rồi làm xong 4 skill đang dở của L2 (mục "BÀN GIAO CHO CODEX" trong `STATE.md`), gửi chủ dự án tấm so R3/R4 của L1 + L2 và **chờ duyệt** trước khi sang L3.

---- HẾT PROMPT ----
