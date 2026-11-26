# popups-rest — chuyển nhóm popup 07–19 sang khung cozy của UI_POPUP_STANDARD

Thước: rubric "UI / screen"; **đạt = mọi kiểm §chung (C1–C10) + mọi kiểm của đơn vị đều ✅**; một ❌ là trượt đơn vị đó.
Mốc chuẩn: nhóm 01–06 đã duyệt (`docs/ui-popups/_thu/01..06*.jpg`, code `src/styles/core/_popup.scss`, `useCozyFrame`).
Nguồn: research.md, `docs/UI_POPUP_STANDARD.md` (§ ghi tắt "chuẩn §n"), `docs/ui-popups/NHOM_POPUP.md`, decision 048.

## A. Phần chung

- **Chỉ đổi hình thức.** Chữ, số, tên, tab, bộ lọc, nút chức năng, luật, giá, save GIỮ NGUYÊN. Được thêm chuỗi nhãn mới
  (vi + en) nếu bố cục cần; không sửa/đổi tên chuỗi cũ. Không đụng `content/`, `src/core/`, animation/VFX/âm thanh.
- **SCSS:** tách biến `$pu-*` + mixin `cozy-frame`, `cozy-plaque` từ `_popup.scss` sang `src/styles/core/_popupKit.scss`
  (`_popup.scss` `@use` lại, kết quả CSS nhóm 01–06 không đổi). Thêm biến `$pu-action-small: #c9365a`, `$pu-action-small-deep: #9c2a46`
  và mixin nút `pu-btn-primary`, `pu-btn-small`, `pu-btn-ghost`, `pu-btn-go`, `pu-chip`, `pu-card`, `pu-tabs` (gom từ khối đã có).
  Rule mỗi nhóm đặt ở file feature của nhóm, khối `// ---- Cozy frame (group NN)`, chỉ dùng biến/mixin của kit.
- **DLG** (c-dialog): bật bằng `useCozyFrame(body, { closeOnly: true, size })`; dialog dựng qua `kit.open` gắn ở tham số `dress`.
  **WIN** (c-window): thêm `[data-panel=…]` vào danh sách selector khung trong `_popup.scss` + bề rộng theo cỡ.
- Cỡ (chuẩn §1): S 32rem, M 40rem, L 64rem. Cao ≤ 86vh; chỉ thân cuộn, tiêu đề/tab/chân đứng yên.
- **Một nút chính** (nền `action`) mỗi popup; lưới thẻ: mỗi thẻ ≤ 1 nút chính nhỏ (`action-small`). Nhận thưởng = `go`.
  Còn lại là nút phụ (ivory). Nút khóa giữ lý do (`.c-action__reason`).
- TS: mỗi file ≤ 300 dòng. File sát trần (adventureDialogs 281, fishingDialog 296, battleField 288, app 299): **không tăng
  dòng ròng**; cần thêm thì tách hàm sang file mới cạnh nó.
- **Lệnh chụp / đo** (dùng lại, máy chủ thử cổng 5196 như STATE): công cụ ở `art_inbox/agent-loop/popups-rest/tools/`.
  Pilot viết `measure.mjs` xuất `measure(page)` (đọc `.c-dialog__panel` hoặc `.c-window__panel` đang mở, hoặc selector
  truyền vào cho U16–U19) trả JSON: `w`, `bodyScroll`, `xOverflow` (body và panel), `minFontPx` (cỡ chữ nhỏ nhất trên phần tử
  có chữ nhìn thấy), `rootPx`, `primary` (số nút nhìn thấy có nền `rgb(224,68,104)`), `primarySmall` (nền `rgb(201,54,90)`),
  `closeDup` (số nút trong `__bar`/chân có chữ "Đóng"/"Close"), `minHit` (min cạnh nhỏ của button/select/input nhìn thấy),
  `boxes` (toạ độ các selector truyền vào). Mỗi nhóm một script `gNN.mjs` (mẫu `g6.mjs`, chỉ mở/đóng, không xác nhận
  mua/bán): `node art_inbox/agent-loop/popups-rest/tools/gNN.mjs` → ảnh `art_inbox/agent-loop/popups-rest/shots/gNN-*.png`
  + một dòng JSON mỗi ảnh. Mỗi ảnh chụp 2 lần: **1600×900 cỡ chữ thường** và **`-xlarge`: 1280×720, `data-text-size=xlarge`,
  `data-color-mode=easy`** (hàm `stress` của g6). Ảnh "trước" chụp từ commit ad7359a5 cùng script, hậu tố `-before`.
- KHÔNG ĐƯỢC (mọi đơn vị): đổi/xóa selector mà test hoặc runtime bám (research.md "Test bám selector"); mã màu rời trong
  khối cozy mới (chỉ `$pu-*`/token); mascot hay trang trí mới vẽ bằng AI; hình/tên gợi IP bên thứ ba; đổi popup nhóm 01–06.

## §chung — kiểm áp cho MỌI đơn vị (reviewer đọc JSON + ảnh)

C1. Một nút chính: `primary ≤ 1` mỗi ảnh (U07 thẻ, U12 thẻ, U13 không tính `primarySmall`, mỗi thẻ ≤ 1).
C2. Không "Đóng" trùng ✕: `closeDup = 0` (ngoại lệ có chủ đích ghi trong đơn vị: không có).
C3. Chữ: `minFontPx ≥ 0.8 × rootPx` ở cả hai ảnh.
C4. Không cuộn ngang: `xOverflow = 0` (body + panel) ở cả hai ảnh; tab dư chỗ thì cuộn ngang **riêng hàng tab**.
C5. Ảnh `-xlarge` (1280×720, Rất lớn, màu dễ nhìn): panel nằm trọn trong khung, không chữ bị cắt/đè nhìn thấy, ✕ thấy trọn.
C6. Vùng bấm: `minHit ≥ 44` px (trừ ô chữ trong nhãn; `select` đo cả nhãn bọc nó).
C7. Màu/token: `rg "#[0-9a-fA-F]{3,6}" <khối Cozy frame (group NN)>` = 0 dòng; tiêu đề là bảng gỗ (chuẩn §5) trừ khi đơn vị ghi khác.
C8. Selector e2e/runtime giữ: `npm run test:e2e` (hoặc spec liên quan: away, garden, aquarium, live, smoke, world, display,
    plaza, species, adventure) xanh; unit `sideMenu.test.ts` xanh.
C9. TS: `npm run guard` xanh (mọi file ≤ 300 dòng); `npm run check` xanh.
C10. Giữ nội dung: `p.innerText` (bỏ khoảng trắng) của ảnh mới chứa mọi dòng chữ của ảnh `-before` cùng trạng thái
     (chỉ được thiếu chữ "Đóng" đã bỏ; được thêm nhãn mới đã khai trong đơn vị).

## B. Đơn vị (pilot trước)

### §7. U07 (PILOT) — Kho đồ + Cá trong túi: lọc gọn 2 hàng, thẻ đọc được
- Sửa: `S/_inventory.scss`, `_popup.scss` (thêm `inventory` vào WIN), `inventoryScreen.ts`, `inventoryNursery.ts` (chỉ class),
  `tankDialogs.ts` (`openBag` thêm dress), `S/_aquarium.scss` (`.aquarium-dialog__bag`). Kit SCSS + `measure.mjs` làm ở đây.
- Mở: Farm → dock "Kho đồ" (tab Tất cả + một tab khu + gõ "zzz" vào `[data-inventory-search]` cho trạng thái trống);
  Aquarium → dock "Cá trong túi (n)" (save `popups-save.bak` có cá trong túi).
- Bố cục: WIN cỡ L, bảng gỗ "Kho đồ". Đầu cố định 2 hàng: (1) tab khu dạng viên nang; (2) chip loại (cuộn ngang riêng) +
  ô tìm + chọn sắp xếp dồn phải. Dòng tóm tắt thành 1 chip nhỏ. Lưới thẻ ivory `minmax(18rem,1fr)`: ảnh 3.5rem + chip `x số`,
  tên 1rem/700, chip độ hiếm + loại 0.8rem, mô tả 0.875rem ≤ 2 dòng, nút ở chân thẻ. Thẻ: nút đầu (Đổ máng / Ấp) = chính nhỏ,
  "Bán hết" = phụ; thẻ chỉ có "Bán hết" thì nó là chính nhỏ. Trống: hình + câu + "Xóa lọc" (chính).
- Cá trong túi: DLG cỡ L, closeOnly, ô hình = icon túi đang dùng; hàng ivory 2 cột `minmax(26rem,1fr)`: ảnh 3rem · tên ×số ·
  nút "Thả" (chính nhỏ) + bán 1 / bán hết (phụ).
- PHẢI THẤY:
  1. Đầu kho ≤ 2 hàng ở 1600×900: chiều cao `.inventory__head` ≤ 8.5 × rootPx — đo DOM.
  2. Cuộn lưới 600px: `.inventory__head` giữ nguyên `top` (Δ ≤ 1px) — đo DOM trước/sau cuộn.
  3. Mọi thẻ cùng hàng cao bằng nhau, nút chân thẻ thẳng hàng (Δ `top` nút ≤ 2px) — ảnh `g07-inv` + DOM.
  4. Mỗi thẻ `primarySmall ≤ 1`, `primary = 0` trong lưới — đo DOM.
  5. ≥ 3 cột thẻ ở 1600×900, ≥ 2 cột ở `-xlarge` — đo DOM.
  6. Trạng thái trống (`g07-empty`): hình ≥ 5rem, một câu, nút "Xóa lọc" — ảnh.
  7. Cá trong túi: thanh chân không còn "Đóng"; mỗi hàng 1 nút chính nhỏ; ≥ 2 hàng/dòng ở 1600×900 — ảnh `g07-bag` + DOM.
  8. Tab khu 1 hàng ở `-xlarge` (mọi tab cùng `offsetTop`) — DOM.
- KHÔNG ĐỔI: `[data-inventory-search]`, `data-item`, `data-category`, `role=tab`, thứ tự sắp xếp, giá bán, chỗ ương (nursery).

### §8. U08 — Thẻ sinh vật: hai cột, không còn rừng nút hồng
- Sửa: `pigPanel.ts`, `S/_farm.scss` (`[data-screen=farm]` + WIN pig), `_popup.scss` (WIN pig), `heredityViews.ts` (phả hệ:
  dress), `S/_heredity.scss`, `fishDialogs.ts` (`openFish` dress), `S/_aquarium.scss:65-135`.
- Mở: Farm → bấm heo trên canvas (vòng điểm bấm như g6 `pig`); nút "Phả hệ" trong thẻ; Aquarium → bấm một con cá.
- Bố cục heo (WIN pig, cỡ L, khung cozy, **không** bảng gỗ — xem F1): cột trái 18rem: ảnh ≥ 9rem, nút tên ✎, chip;
  cột phải: cảnh báo (`bad-soft`), 5 hàng chỉ số (icon · nhãn · giá trị phải · thanh 0.75rem), thân thiết, tính trạng,
  mục đích (viên nang liền nhau, chọn = viền action + ✓). Chân thẻ: lưới nút đều cột (`repeat(auto-fill,minmax(10rem,1fr))`),
  icon + nhãn ≤ 2 dòng; **"Cho ăn" là nút chính duy nhất**, các nút chăm/thuốc/phối là phụ; "Bán" phụ, đứng cuối, cách 0.75rem.
- Thẻ cá: DLG cỡ L, closeOnly, cùng khuôn hai cột (ảnh + tên + chip trái; chỉ số + nút phải). Phả hệ: DLG cỡ M, closeOnly.
- PHẢI THẤY:
  1. Heo trưởng thành ở 1600×900: `bodyScroll = 0` (không cuộn) — DOM `g08-pig`.
  2. Hai cột: `left` của `.pig-panel__care` ≥ `right` của `.pig-panel__portrait` — DOM.
  3. `primary ≤ 1` trong thẻ heo (đếm cả nút khóa không tính) — DOM; hôm nay ~12 → ≤ 1.
  4. Không nút nào > 2 dòng chữ: chiều cao nút ≤ 2 × line-height + đệm (≤ 3.75 × rootPx) — DOM, cả `-xlarge`.
  5. Thanh chỉ số cao 0.75rem ± 1px, có giá trị số cạnh nhãn — DOM + ảnh.
  6. Heo ốm: cảnh báo có chữ (không chỉ màu), nút Chữa vẫn ghi lý do khi khóa — ảnh `g08-pig-sick` nếu save có, không thì bỏ.
  7. Thẻ cá cỡ L hai cột, `bodyScroll = 0` ở 1600×900 — `g08-fish`.
  8. Phả hệ: không "Đóng"; ô cha mẹ là card ivory — `g08-tree`.
- KHÔNG ĐỔI: thứ tự/điều kiện các hành động (`pigActions`), hộp xác nhận bán, đổi tên, chọn mục đích.

### §9. U09 — Hồ sơ chiến binh: L, tab 1 hàng
- Sửa: `adventureDialogs.ts` (dress `size:'l'`; không tăng dòng ròng — tách `sheetBody` sang `sheetView.ts` nếu cần),
  `sheetTree.ts`, `workshopView.ts` (`growSection` chỉ class), `S/_adventure.scss` ~1481–1956; dời `.adventure-sheet__tabs`
  khỏi khối `--store` sang khối chung (cửa hàng nhóm 04–05 vẫn y hệt).
- Mở: Adventure → Trại → thẻ đồng hành → "Hồ sơ"; chụp đủ 5 tab (`g09-stats|skills|tree|gear|temple`).
- Bố cục: tab viên nang 1 hàng dưới bảng gỗ, đứng yên. Chỉ số: trái chân dung + cấp + thanh KN; phải bảng chỉ số
  (nhãn 1.1rem · giá trị phải tabular). Kỹ năng / trang bị: lưới card ivory 2 cột. Cây kỹ năng: giữ hình cây, card nút.
- PHẢI THẤY:
  1. Panel rộng 64rem ± 1 (1600×900) — DOM `w`.
  2. 5 tab cùng `offsetTop` ở cả hai ảnh (hôm nay xuống 2 hàng) — DOM.
  3. Tab Chỉ số: `bodyScroll = 0` ở 1600×900 — DOM.
  4. Tab Kỹ năng và Trang bị: ≥ 2 cột card ở 1600×900 — DOM.
  5. Chuyển tab không đổi `w` và `top` của bảng gỗ (Δ ≤ 1px) — DOM qua 5 ảnh.
  6. `adventureDialogs.ts` ≤ 281 dòng — `wc -l`.
- KHÔNG ĐỔI: số tab, nhãn tab, nút học/nâng/trang bị và điều kiện của chúng; `.adventure-board__*` không dùng ở đây.

### §10. U10 — NPC + Nhà lai giống: chân dung, bong bóng, chip chủ đề
- Sửa: `guideLayer.ts` (`openNpc`: dress M closeOnly; chủ đề đang chọn thêm `is-active` + `aria-pressed`), `S/_guide.scss`,
  `heredityViews.ts:58` (chỉ class), `S/_heredity.scss` `.breeder*`, `_popup.scss` (WIN breeder, cỡ M). `.npc-button` không đổi.
- Mở: nút chân dung NPC ở Farm và Adventure (cùng builder, 2 ảnh `g10-farm`, `g10-adv`); Menu → "Nhà lai giống".
- Bố cục: bảng gỗ có ô hình = chân dung NPC. Thân: chân dung 6rem trái + bong bóng ivory (đuôi CSS) chứa lời; dưới là
  card "việc nên làm" (nền `reward`); chip chủ đề viên nang phụ, xuống hàng được. Nhà lai giống: tin đồn là card ivory.
- PHẢI THẤY:
  1. Không "Đóng"; `primary = 0` (NPC không có hành động chính) — DOM.
  2. Ô hình bảng gỗ là ảnh NPC (có `img` trong `.c-dialog__badge`) — DOM.
  3. Bấm chủ đề 2: đúng 1 chip `is-active` có ✓, bong bóng đổi chữ, panel không đổi `w` — DOM `g10-topic`.
  4. Hai ảnh Farm/Adventure cùng bố cục (toạ độ bong bóng Δ ≤ 4px), khác chân dung — DOM + ảnh.
  5. Nhà lai giống cỡ M (40rem ± 1), tin đồn mỗi dòng một card — `g10-breeder`.
- KHÔNG ĐỔI: lời NPC, chủ đề, tin đồn, cơ chế nút chân dung.

### §11. U11 — Bộ sưu tập, Thành tích, Lịch sử: dòng dày, dễ quét
- Sửa: `goalsScreens.ts` (chỉ class; dùng `progressBar` của popupParts nếu thay thanh cũ), `historyScreen.ts`,
  `S/_collection.scss`, `S/_achievements.scss`, `S/_history.scss`, `_popup.scss` (WIN collection, achievements, history, cỡ M).
- Mở: topbar/Menu → "Bộ sưu tập", "Thành tích", "Lịch sử" (hoặc bấm số xu).
- PHẢI THẤY:
  1. Mỗi mục thành tích là card ivory cao ≥ 3.5rem: tên 1rem/700 · thanh 0.75rem kèm số "a / b" · chip thưởng — `g11-ach`.
  2. Mục nhận được: nút `go`; đã nhận: chip "✓ Đã nhận" (chữ, không chỉ màu) — ảnh + DOM.
  3. Bộ sưu tập: mốc là card có thanh; lưới sinh vật ô ≥ 4rem, chưa có = bóng mờ + chữ — `g11-col`.
  4. Lịch sử: số tiền căn phải `tabular-nums`, có dấu +/− và màu `good`/`bad` — DOM computed style `g11-hist`.
  5. Cả ba cỡ M (40rem ± 1) — DOM.
- KHÔNG ĐỔI: `.collection` (e2e species), thứ tự mục, điều kiện nhận thưởng.

### §12. U12 — Đơn hàng: thẻ đơn có chip có/cần
- Sửa: `ordersScreen.ts`, `goalsScreens.ts:39` `renderBoard` (dùng `costList` nếu cần), `u/goals/panels.ts` (chỉ class tab),
  `S/_orders.scss`, `_access.scss` (chỉ nếu chế độ dễ nhìn cần), `_popup.scss` (WIN orders, cỡ M).
- Mở: Plaza → "Đơn hàng", chụp tab Sảnh và tab trại (`g12-plaza`, `g12-farm`).
- PHẢI THẤY:
  1. 2 tab viên nang 1 hàng, tab đang mở nền action — ảnh.
  2. Mỗi món cần là chip `c-cost` "có / cần" + ✓ / ! — DOM (`.c-cost` ≥ 1 mỗi thẻ).
  3. Thưởng là viên `reward`; giờ còn lại là chip có icon/chữ — ảnh.
  4. Mỗi thẻ đúng ≤ 1 `primarySmall` ("Giao"); "Đổi đơn" (Ngọc) là phụ — DOM.
  5. Cỡ M, `xOverflow = 0` cả hai tab — DOM.
- KHÔNG ĐỔI: giá đổi đơn, điều kiện giao, chọn heo giao đơn (nhóm 01).

### §13. U13 — Chợ, Thời tiết, Sự kiện, Thông báo, Vắng mặt
- Sửa: `marketScreen.ts`, `S/_market.scss`, `livePanels.ts`, `S/_sky.scss`, `skyLayer.ts` (chỉ màu chip), `guideLayer.ts`
  (`bellView` chỉ class), `S/_guide.scss` `.notices__panel`, `awayDialog.ts` (dress S), `core/_overlays.scss`, `_popup.scss`
  (WIN market, weather, festival, cỡ S).
- Mở: Menu → Chợ / Thời tiết / Sự kiện; chuông thông báo; Vắng mặt: đặt mốc lưu lùi như e2e `away` (hoặc dùng save bak).
- PHẢI THẤY:
  1. Chợ: mỗi mặt hàng 1 hàng `breakdown` (icon 2rem · tên · giá phải, xu hướng ▲/▼ + màu) — không còn đoạn văn; `g13-market`.
  2. Thời tiết: hôm nay / ngày mai là 2 card cạnh nhau ở 1600×900 — DOM (cùng `offsetTop`).
  3. Sự kiện: card sự kiện + thanh/thời gian còn — `g13-fest`.
  4. Thông báo: panel nền `paper`, viền `honey`, mỗi dòng card, nút "Đi" phụ ≥ 44px — `g13-bell` (không bảng gỗ: khung riêng).
  5. Vắng mặt: DLG cozy S; "Vào nông trại" là nút chính duy nhất ở chân; nút đi tới trong card là phụ — DOM `primary = 1`.
  6. Vắng mặt: card theo khu có ảnh khu ≥ 2.5rem và chấm tông kèm chữ "Cần chăm"/"Ổn" — ảnh.
- KHÔNG ĐỔI: `.sky__chip--*`, `[data-screen=festival|weather|merchant]`, `[data-entry]`, chuỗi "Trong lúc bạn vắng mặt".

### §14. U14 — Menu, Cài đặt, Menu tròn
- Sửa: `menuScreen.ts` (thêm icon có sẵn theo id; thiếu icon → chỉ chữ + ghi ASSET_TODO), `S/_world.scss` `.menu-screen`, `.keys`,
  `settingsScreen.ts`, `displaySettings.ts`, `keySettingsView.ts` (chỉ class), `S/_settings.scss`, `S/_sidemenu.scss` (chỉ màu),
  `_popup.scss` (WIN menu, settings, cỡ M).
- Mở: topbar `.topbar__menu`; Menu → "Cài đặt" (cuộn tới phím tắt `[data-section=keys]`); Aquarium `.c-sidemenu__toggle`.
- PHẢI THẤY:
  1. Menu: 12 mục thành lưới ô ivory 3 cột (1600×900), `primary = 0` (hết 12 thanh hồng) — DOM.
  2. Menu: 12 mục thấy trọn, `bodyScroll = 0` ở 1600×900 — DOM.
  3. Cài đặt: mỗi nhóm là card có tiêu đề 1.1rem; lựa chọn nhiều giá trị = viên nang liền, chọn có ✓ — `g14-settings`.
  4. Nút xóa/khôi phục đè dữ liệu là `danger`; các nút khác không có nền action trừ ≤ 1 — DOM.
  5. Menu tròn: màu token (ivory/honey/close), không đổi vị trí (Δ ≤ 2px so `-before`) — DOM `g14-side`.
- KHÔNG ĐỔI: `.menu-screen__item`, `[data-setting]`, `[data-section=access|keys]`, `.keys__message`, chuỗi
  `.is-reduced-motion .c-sidemenu__panel.is-fresh { animation: none; }`.

### §15. U15 — Mini-game Đúng nhịp + Câu cá: thanh bước, một nút to
- Sửa: `rhythmDialog.ts` (dress S closeOnly), `S/_rhythm.scss`, `fishingDialog.ts` (chỉ đổi callback `dress` 1 dòng →
  `useCozyFrame` + giữ lớp `--rod`; ≤ 296 dòng), `fishingScene.ts`/`fishingLog.ts` chỉ class, `S/_aquarium.scss:146-673`.
- Mở: Farm → thẻ ô đất → "🎯 Đúng nhịp"; Aquarium → dock "Câu cá" (chụp: chờ quăng, đang chờ, đang kéo).
- PHẢI THẤY:
  1. Thanh bước Quăng → Chờ → Kéo: 3 viên nang, bước hiện tại nền action, bước xong có ✓ — `g15-wait`.
  2. Đúng một nút to (`.aquarium-rod__go` cao ≥ 3.5rem, nền action) mỗi bước có nút — DOM.
  3. Tỉ lệ cá thu gọn mặc định (`details` đóng) — DOM.
  4. Khung chơi (scene/arena) không bị cắt: `scrollWidth ≤ clientWidth` của khung — DOM.
  5. Đúng nhịp: cozy S, không "Đóng", vạch nhịp nhìn thấy trọn — `g15-rhythm`.
  6. Nhịp/khung hình: bấm giữ `.aquarium-rod__hold` vẫn kéo được (e2e aquarium xanh).
- KHÔNG ĐỔI: `.aquarium-rod__go|__hold`, vòng khung hình, thời gian nhịp, tỉ lệ cá, phím tắt.
- Cỡ: S theo chuẩn; nếu khung chơi hiện rộng hơn 32rem thì giữ bề rộng hiện tại của `--rod` (không bóp khung chơi).

### §16. U16 — Kết quả: câu được/hụt, Đi nhanh/Về Trại, Chiến thắng
- Sửa: `S/_aquarium.scss` `.aquarium-rod__result`, `exploreView.ts` `renderDone` (chỉ class), `reportView.ts` (chỉ class),
  `S/_adventure.scss` khối `.adventure-ui__done`, `.adventure-rift__board`, `.adventure-board`. Dùng mixin `cozy-frame` +
  `cozy-plaque` của kit cho bảng (không đổi thành c-dialog).
- Mở: câu xong 1 lần (được và hụt nếu gặp); Adventure → Đi nhanh / Về Trại; thắng 1 trận (`scripts/capture/adventureShots.ts`).
- PHẢI THẤY:
  1. Tiêu đề cảm xúc trên bảng gỗ, 1.5rem/800 — ảnh `g16-win`.
  2. Phần thưởng là ô icon ≥ 3rem kèm số, xếp lưới — DOM `.adventure-board__item`.
  3. Mỗi thành viên: ảnh · tên · thanh KN 0.75rem + số; lên cấp có chip chữ — ảnh.
  4. Đúng 1 nút chính `.adventure-board__next` / "Câu tiếp" — DOM `primary = 1`.
  5. Câu được: ảnh cá ≥ 6rem giữa card; câu hụt: cùng card, tông trung tính, không màu `bad` — `g16-catch`, `g16-miss`.
  6. Bảng rộng ≤ 32rem + viền (S), `xOverflow = 0` — DOM.
- KHÔNG ĐỔI: `.adventure-ui__done`, `.adventure-board__*`, tia sáng/hiệu ứng có sẵn, thưởng, KN.

### §17. U17 — Trại Phiêu Lưu (KHÔNG khung popup)
- Sửa: chỉ `S/_adventure.scss:176-720` (màu, chữ, nút, chip, thanh). TS không đổi (nếu buộc: chỉ thêm class).
- Mở: Adventure → Trại (`g17-camp`), đo `boxes` của `.adventure-ui__fighter`, `__prep`, `__hub`, `.adventure-ui__fighter-pick`.
- PHẢI THẤY:
  1. Bố cục không đổi: mọi `boxes` Δ ≤ 4px so `-before` (1600×900).
  2. "Lên đường" là nút chính duy nhất (`primary = 1`); chip lọc/vùng là viên nang, chọn = viền action + ✓ — DOM + ảnh.
  3. Card đồng hành nền ivory viền `line`; thanh (HP/KN/khẩu phần) cao 0.75rem — DOM.
  4. C3, C4, C6 đạt; không bảng gỗ, không khung popup — ảnh.
  5. Ảnh `-xlarge` màu dễ nhìn: đồng hành đang chọn vẫn có dấu ✓/viền (không chỉ màu); màu độ hiếm/nguyên tố giữ token cũ.
- KHÔNG ĐỔI: `.adventure-ui__*` (e2e + capture), thứ tự khối, hoạt ảnh.

### §18. U18 — Trong trận (KHÔNG khung popup)
- Sửa: chỉ `S/_adventure.scss:723-1343,1523-1690`. Không đụng `battleField.ts` (288), scene, VFX, HUD decision 062 về vị trí.
- Mở: vào trận bằng `scripts/capture/adventureShots.ts`; chụp lượt chọn kỹ năng chính, phụ, vật phẩm, nhật ký mở.
- PHẢI THẤY:
  1. `boxes` của `.adventure-ui__battle [data-unit]`, khay kỹ năng, thanh lượt, nhật ký Δ ≤ 4px so `-before`.
  2. Nút kỹ năng ≥ 44px, chữ ≥ 0.8rem, nút đang chọn có viền + dấu (không chỉ màu) — DOM + ảnh.
  3. Nhật ký nền ivory/paper, chữ `ink` (tương phản ≥ 4,5) — computed style.
  4. `git diff --stat` không có file trong `src/areas/adventure/scene/`, `**/vfx*`, `docs/SKILL_ANIMATION_STANDARD.md`.
  5. Thanh lượt: ô lượt hiện tại có viền 3px + dấu/chữ, ô khác không — ảnh `g18-turn`; `primary ≤ 1` trong khay.
- KHÔNG ĐỔI: `[data-unit]`, thời gian/animation, vị trí HUD.

### §19. U19 — Lớp phủ nhỏ (tối thiểu)
- Sửa: `S/_adventure.scss` khối mẹo/bong bóng/bản đồ nhỏ (`exploreView.ts:23,74-86` chỉ class nếu cần). Phaser
  (`LoadingScreen.ts`, `foeMarks.ts`): chỉ đổi màu chữ nếu đã có hằng màu dùng chung trong code; không có → để nguyên, ghi báo cáo.
- Mở: Adventure → đi khám phá (`.adventure-explore`): mẹo, bong bóng NPC, bản đồ nhỏ; màn tải khi mở game.
- PHẢI THẤY:
  1. Mẹo + bong bóng: nền ivory, viền `line`, chữ `ink` ≥ 0.8rem — computed style `g19-explore`.
  2. Bản đồ nhỏ viền `honey`, vị trí/kích thước Δ ≤ 2px — DOM.
  3. Không đổi bố cục màn tải (ảnh `g19-load` vs `-before` cùng vị trí chữ/thanh).
  4. Bong bóng không che nhân vật đội quá vị trí cũ: `boxes` bong bóng Δ ≤ 2px so `-before`.
  5. Báo cáo ghi rõ Phaser đổi gì (hoặc "không có hằng màu chung → để nguyên"); `foeMarks.ts` không đổi logic.

## C. Nghiệm thu chung
1. Pilot U07 qua hết C1–C10 + §7 trước khi làm U08; kit SCSS + `measure.mjs` dùng lại nguyên cho U08–U19.
2. Mỗi đơn vị: ảnh mới + `-before` + `-xlarge` trong `shots/`, JSON đo, bảng kiểm ✅/❌ trong báo cáo.
3. Nhóm 01–06: chụp lại `g6.mjs` và 1 popup nhóm 04 sau khi tách kit — `w`, `primary`, `minFontPx` không đổi.
4. Mục mới cần ảnh (icon menu thiếu, hoa văn góc) ghi `docs/ASSET_TODO.md`; khung CSS vẫn đủ dùng khi thiếu ảnh.

## D. Test
- Hồi quy: `npm run check` (unit + guard), e2e liệt kê ở C8.
- Mới `tests/unit/popupCozy.test.ts` (jsdom, đỏ khi bỏ phần sửa): (a) `renderPigPanel` → đúng 1 nút hành động không
  `c-button--ghost` trong `.pig-panel__actions`; (b) thẻ kho: ≤ 1 nút chính mỗi thẻ; (c) `renderMenuScreen` vẫn 12
  `.menu-screen__item`; (d) `openNpc` chọn chủ đề → đúng 1 `.npc__topic.is-active`.

## E. Ngoài phạm vi
Art mới (chỉ ghi ASSET_TODO), mascot, đổi gameplay/save/giá, đổi chuỗi cũ, animation/VFX/âm thanh, popup nhóm 01–06,
đưa `cozy` thành mặc định và xóa kiểu cũ (chuẩn §11 bước 3 — việc sau), đổi Phaser khi không có hằng màu chung.

## F. Cần chủ dự án quyết
1. Thẻ heo hiện không có tiêu đề (WIN pig không header). Chuẩn §5 muốn bảng gỗ cho mọi popup. **Phương án an toàn đang làm:**
   giữ không bảng gỗ, tên heo ở cột trái như cũ. Nếu muốn bảng gỗ mang tên heo → việc nhỏ sau.
2. Nút chính thẻ heo: thiết kế chọn "Cho ăn". Nếu chủ dự án muốn nút khác (vd. Chữa khi heo ốm) → đổi 1 dòng sau.
3. Tiếng Anh chưa có kiểm ảnh riêng (chuẩn §10): coder chụp thêm 1 ảnh en cho U07/U08/U09 nếu Cài đặt có chọn ngôn ngữ; không có → báo.
