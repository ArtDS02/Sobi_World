# tools/admin — bảng quản trị Sobi World

Công cụ dev: `npm run admin` → http://localhost:5175/admin.html. Không có trong bản build cho người chơi (ARCHITECTURE §10).
API ghi file ở `scripts/admin/` (plugin Vite, chỉ chạy khi `serve`). Quyết định: A7-1, AD-1, AM-1, **036**.

| Trang | File | Ghi gì |
|---|---|---|
| Tổng quan | `overview.ts` | — (đọc content, save, asset) |
| Người chơi | `users.ts`, `userDetail.ts`, `userTabs.ts`, `userFarm.ts`, `userParts.ts`, `userDraft.ts`, `liveSection.ts` | `save.json` của từng thư mục save (backup trước) |
| Nội dung game | `contentPage.ts` + form `schemaForm.ts` / `schemaModel.ts` / `fieldLabels.ts` / `idNames.ts` | mọi file trong `scripts/admin/contentCatalog.ts`; tên vật phẩm / trang trí / thành tựu vào `src/i18n` |
| Giống heo, Kiểm tra dữ liệu | `pigList.ts`, `editor.ts`, `validation.ts`, `store.ts` | `content/farm/species.json`, manifest |
| Phối giống, Cửa hàng Farm, Bố cục, Mùa, Ngày / Đêm | `breeding*.ts`, `products.ts`, `layout*.ts`, `seasons.ts`, `dayNight*.ts` | file content tương ứng |
| Quản lý map, Mạng map, Map Editor, Thư viện asset, Publish / Lịch sử / Chạy thử / Xem bằng game (Map Builder, decision 047) | `mapPublish.ts` (thuần) + `mapPublishDialog.ts` (API `scripts/admin/mapPublishApi.ts`, `mapPreviewApi.ts`), `mapSimulate.ts`, `mapEditor.ts` (giao diện tối toàn màn hình, `mapEditor.css`, icon `mapEditIcons.ts`) + `mapEditCanvas.ts` (overlay vùng đi, lưới, marker lỗi) + `mapEditInspector.ts` + `mapEditModel.ts` (thuần) + `mapIssues.ts` (thuần, có test: lỗi map tiếng Việt, tên hiển thị, mức độ, ô), `mapAssetsPage.ts` (API `scripts/admin/mapAssets.ts`: `scenery.json`, `en.json`, ảnh + manifest), `mapManage.ts`, `mapNetworkPage.ts` + `mapNetwork.ts` (thuần: cạnh, bố cục, cảnh báo), `mapApi.ts` (API + hộp thoại dùng chung), `mapExits.ts` (lối ra, kết nối), `mapLinks.ts` (thuần: kết nối), `mapSpawns.ts` (điểm xuất hiện), `mapCanvas.ts` (vẽ lưới map; bảng đất ở `mapGround.ts`), `mapModel.ts` (thuần, có test) | bản nháp + ghi chú ở `tools/admin/data/adventure/` (`scripts/admin/mapDrafts.ts`); game không đọc tới khi publish |
| Dữ liệu chiến đấu (Combat Database, `#/combat-db[/animals\|monsters\|skills\|tree\|report]`) | `combatDb.ts` (giao diện, panel chi tiết một lớp, nút "▶ Xem" / "Rig" mở Xưởng animation trận / Rig sinh vật đúng entity qua `presetBattleLab` / `presetRigLab`) + `combatDbModel.ts` (thuần, có test `tests/scripts/adminCombatDb.test.ts`: gom chiến binh, quái, skill từ module content của Adventure + species Farm + cá Aquarium + rig + battle_fx + manifest; chỉ số bằng `deriveStats` / `withClass` của game; filter / sort; báo dữ liệu lệch) + `combatDb.css`; tab Cây kỹ năng `skillTree.ts` + `skillTree.css` (cây class, dòng, kỹ năng quái; nhóm / cấp bậc / bộ lọc lấy từ `src/areas/adventure/ui/skillBookVm.ts` của game) | — (chỉ đọc) |
| Bản đồ khu | `adventureMaps.ts` (`#/adventure-maps/<mapId>`) | `content/adventure/maps.json` (editor cũ, thay ở Map Builder GĐ6) |
| Diorama map (G0, `#/diorama-lab`) | `diorama/` — prototype map 2.5D trên Bìa Rừng (`docs/research/ADVENTURE_MAP_VFX_LESSONS.md` §10–12): địa hình Three.js sinh từ lưới `maps.json` (`field.ts`, `ground.ts`, `details.ts`), nước (`water.ts`), tranh đứng kit + đội + quái + rương (`cards.ts`, `dress.ts`, `party.ts`), ánh sáng / hậu kỳ ngày-chiều-đêm (`look.ts`), đom đóm / lá / bướm (`life.ts`), quái / rương sống động (`creatures.ts`), bụi chân / gợn nước (`bursts.ts`), chim (`birds.ts`), lớp lá / sậy / chim vẽ bằng code (`extraArt.ts`); va chạm theo hình đã vẽ (`walk.ts`); đi bằng WASD theo đúng luật va chạm của game. Chụp duyệt: `scripts/maps/dioramaShots.ts`, `scripts/maps/dioramaWalk.ts` | — (chỉ đọc) |
| Animation trận, Rig sinh vật, Cây đung đưa (nhóm Xưởng hoạt họa) | `battleLab.ts`, `rigLab.ts`, `plantLab.ts` + `plantLabScene.ts` (nút chọn khu Cloud / Garden; xoay cứng cũ cạnh uốn theo thân; thanh trượt chỉ xem thử, "Sao chép số" cho `CLOUD_VIEW.bend` / `GARDEN_VIEW.bend`) | `battle_fx.json` (Animation trận); hai trang kia chỉ đọc |
| Cá bơi (`#/fish-swim-lab`, nhóm Xưởng hoạt họa) | `fishSwimLab.ts`, `fishSwimLab.css`, `fishSwimTrial.ts`, `fishSwimChoreography.ts`, `fishArticulation.ts` (so sánh A/B chuyển động hiện tại với bản thử; cùng ảnh, ba tình huống, đường đi và cử động cục bộ cho các loài có dáng di chuyển đặc thù) | — (chỉ đọc) |
| Rig Rùa Biển Con (`#/fish-swim-lab/fish_sea_turtle`) | Dùng chung `src/areas/aquarium/scene/turtlePaddleRig.ts` với Aquarium để so vòng quạt, thu chân và lướt cạnh bản uốn lưới | — (chỉ đọc) |
| Asset nguồn / Thư viện, Bản desktop, Hướng dẫn | `assets.ts`, `library.ts`, `desktop.ts`, `guide.ts` | ảnh heo + manifest |

Trong mục Cá bơi, Sứa Kẹo Bông, Bạch Tuộc Con và Cá Đuối Ó dùng chung rig với Aquarium. Một bên bơi theo điều hướng của game, bên kia phát đường bơi đã duyệt ở ba chế độ Bơi chậm, Tăng tốc và Đổi hướng. Với nhóm như Cá Vàng, demo so sánh nhịp vẫy đuôi trước và sau khi chỉnh.

Dùng chung (nhóm Thế giới, `.wpage`): `worldUi.css` + `worldUi.ts` (khung trang, panel, filter bar, trạng thái rỗng) và `worldFilters.ts` (thuần, có test: facet chỉ từ dữ liệu có thật, filter lồng nhau, reset giá trị hết hợp lệ). Dùng chung: `richSelect.ts` (dropdown có hình: `<select data-rich>` + `optionHtml(…, { img | swatch | icon, sub })`, select gốc vẫn giữ giá trị và sự kiện `change`), `mapThumb.ts` (ảnh thu nhỏ map, ảnh asset theo id), `guide.ts` + `guideWorld.ts` (hướng dẫn; nút ❔ mở popup `openGuide`, không đổi trang).

Quy tắc:
- Save người chơi chỉ sửa qua `worldEdits.ts` (WorldSave → WorldSave): tiền qua `changeCurrency` (giao dịch ADMIN_ADJUST), kết quả kiểm bằng
  schema thế giới + schema save từng khu + bộ đọc save của game. Sửa riêng Nông trại: `farmEdits.ts` chạy trên `farmOf` / `withFarm`.
- Nội dung: form dựng từ zod schema của game (`z.toJSONSchema`); server (`scripts/admin/contentSave.ts`) kiểm schema, không cho xoá id đã
  phát hành (cả id map / rương / lối ra… của Adventure: `scripts/admin/mapIds.ts`), sinh lại `content/schemas/ids.generated.ts`, nạp lại mọi module content của game; lỗi thì khôi phục mọi file.
- Server admin **không hot-reload** (`vite.admin.config.ts`): trang tự tải lại sau lần lưu của chính nó (`store.ts` `rememberMessage`).
  Sửa code admin thì bấm F5.
- Chữ của admin là tiếng Việt viết thẳng ở đây (công cụ dev, không qua `src/i18n`).
- Test: `tests/scripts/admin*.test.ts`, `tests/unit/adminData.test.ts`.

- `plotLab.ts` + `plotLabScene.ts` — trang "Khuông & cảnh bậc" (`#/plot-lab`): xem một tầng mây / khu đất ở từng bậc nâng cấp và từng mẫu khuông bằng chính code của game (cảnh, chủ đề màu, khung viền, hạt bay), kèm bảng lớp đang hiện và trạng thái ảnh. Chỉ xem, không lưu.
- `areaLayout.ts` + `areaLayoutModel.ts` (thuần, có test) + `areaLayout.css` — trang "Bố cục khu" (`#/area-layout`, decision 057 B5): kéo-thả vị trí ô trồng, công trình, bảng tên, chỗ câu của Sobi Cloud / Garden / Aquarium trên chính ảnh nền của khu; lưu vào `content/<area>/layout.json` qua API nội dung. Farm và Sảnh vẫn dùng "Bố cục cảnh".

## Duyệt Adventure

Chạy `npm run admin` rồi mở [Duyệt Adventure](http://localhost:5175/admin.html#/adventure-review). Cần cây tệp làm việc có các gói WebP đã lưu trong `art_inbox/.codex/dieu-phoi-adventure/hoan-thien-adventure/dot-codex-20261220-09`. Trang này chỉ dùng lúc phát triển, không được đưa vào game phát hành.

- **Bản đồ** có 18 map đã phát hành và 23 map thử nghiệm. Bấm **Chơi thử** để mở thẻ game với đội tạm, không ghi vào save. Có thể dùng trực tiếp `/index.html?dev&m2d&adventureReview=map_darklamp_clock` trên máy chủ dev. Lớp **So khớp lưới** tô xanh ngọc ô chặn thêm, xanh lam nền đi được, tím ô bị vật chặn và vàng mặt đi bổ sung. Dùng WASD, chọn điểm duyệt để nhảy tới vị trí đi được gần nhất, mở vật hoặc bật lưới va chạm và các lớp. Ảnh tại điểm là khung hình lưu từ trình xem 1600 × 900. Ảnh toàn cảnh và ảnh xám ở cuối trang. Kết quả N ghi rõ kiểm nào mới đo trên gói hoặc còn cần kiểm trong game.
- **Sinh vật** có bộ lọc vùng, hạng, hệ và gameplay. Đổi pha trong danh sách hành động. Dùng thanh thời gian, chọn từng ô hoặc bật Cả bộ để xem nối tiếp các hành động. Vòng phép trong trình xem minh họa hệ của loài. Trong game vòng theo hệ chiêu, chiêu vật lý không mở vòng. 33 loài có gameplay thường, 36 loài có gameplay dev, 12 loài chỉ xem hình. Ảnh chụp trận Electron có cho 33 loài đầu.
- **Phiếu** lưu riêng theo map hoặc mã pha và hành động. Đạt, Cần sửa và ghi chú tự lưu qua `GET/POST /__admin/adventure/review` vào `tools/admin/data/adventure-review/feedback.json`. Chờ chữ Đã lưu trước khi đóng. Nút Xuất phiếu tải JSON về máy. API chỉ chạy trên Vite admin khi serve.
- Ví dụ mở trực tiếp [Chân Núi](http://localhost:5175/admin.html#/adventure-review/maps/map_mountain_foot) hoặc [Thầy Tế · Tung phép](http://localhost:5175/admin.html#/adventure-review/species/enemy_shadow_priest/enemy_shadow_priest/cast).
