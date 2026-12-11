# src/areas/farm — Sobi Farm (Area đầu tiên)

- `index.ts` — module Area đăng ký với `core/area-registry` (manifest ở `content/farm/area.json`).
- `logic/` — luật và hành động của nông trại (thuần, có test): mô phỏng `advanceWorld`, lai giống, máng, đơn hàng, quà, 21 action.
- `scene/` — Phaser: cảnh nông trại, prefab, FX, phản hồi (FeedbackDirector).
- `ui/` — màn hình DOM và view-model của Farm.
- `store.ts` — gắn Farm vào game store.

Area không import Area khác (guard: `npm run guard`).

GĐ2: mô phỏng theo lát (`core/simulation`), sức khỏe/chết (`logic/mortality.ts`), giá xuất chuồng (`logic/pricing.ts`), tóm tắt vắng nhà (`logic/summary.ts`), máng có cấp (`logic/troughLevel.ts`), dọn phân (`logic/actions/cleanManure.ts`). Số liệu ở `content/farm/balance.json` và `content/shared/{time,health,valuation,quality}.json` (Admin → Số liệu).

GĐ3: Farm chơi bằng click (không có nhân vật; spec §4). Về Sảnh bằng nút "Ra Sảnh" ở HUD (`ui/components/topBar.ts`, bộ HUD tím dùng chung của các Area — decision 031); `stage.ts` nối hook `onEnter/onExit` với canvas; phím I/C/menu ở `ui/hotkeys.ts`.

GĐ7: tính trạng / phả hệ / vận may của heo (`logic/heredity.ts`, `logic/breedingSim.ts`, `logic/codexText.ts`), UI `ui/heredityVm.ts` + `ui/heredityViews.ts` (chip tính trạng, Phả hệ, bảng Nhà lai giống). Luật ở `src/systems/breeding`.

### Rig thí điểm

Heo Hiệp Sĩ dùng atlas cutout và động tác đi theo quãng đường. `scene/prefabs/FarmCutout.ts` nối hình, điểm chọn và các clip chăm sóc với `PigMover`. Số liệu và ảnh nghiệm thu nằm trong `PILOT_CUTOUT_RIG.md` ở gốc repo.
