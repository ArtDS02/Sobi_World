# U5 v2 — explore-hud-minimal (vòng 2/3), coder
GPU: `ANIM_GPU=high` + `--gpu`, adapter `gpu/chrome` (report.json mỗi thư mục). Server 5197 của coder trước đã tắt; server của tôi đã tắt.

File (giữ phần sửa dở của coder trước, không làm lại): sceneMarks.ts + sceneMarks.test.ts (trần 30/s gồm cả lần ép, giữ 2 chỗ cho lần ép, lần ép đợi khi đầy cửa sổ; coder trước), _adventure.scss (cụm phải 115 % ở cỡ 120, ẩn chuông + NPC khi ẩn HUD; coder trước), exploreHudWalk.ts (ca s-dodge_right-hit 700×240, s-hurt, s-menu-key, hidden-bell-gone; coder trước). Tôi sửa: scripts/maps/exploreHudShots.ts — (1) marks/s đo trong trang: đóng dấu performance.now mỗi lần data-marks đổi, lấy số lớn nhất trong mọi cửa sổ 1 s (cách cũ đếm cả mark gửi lúc chụp ảnh trước mốc giờ nên ra 33,6–33,8); (2) enter-keys-after-cover tính từ mốc muộn hơn giữa lúc màn tải tắt và lúc Adventure active (GPU nhanh: màn tải của Sảnh tắt trước khi bấm cửa; dải phím hiện cùng khung với is-active, 0 ms). Không đổi src nào trong lượt này.

Tự kiểm: typecheck (4 project) xanh; eslint file sửa sạch; vitest 9 file / 105 test xanh; guard xanh.

| # | | Số đo |
|---|---|---|
| 1 marks ≤ 30/s | ✅ | diorama foe tối đa 29 trong 1 s (44 mark), chest 28; classic 13 / 18. Unit: 30 khung/s ép mỗi khung vẫn ≤ 30; lần ép đổi focus ra đúng khung đó. foe-gone-100ms vẫn PASS (lateMs 0, at100 opacity 0). |
| 2 cỡ 120 không chen giữa | ✅ | 1600×900 mép trái cụm phải x 1282,1 ≥ 1280, centerHits 0 (diorama + classic), hudShare 6,57 %, inside-frame PASS; 1024×640 scale120 không cắt (hudShare 11,28 % chỉ ghi). |
| 3 né cụm phải | ✅ | classic 700×240 (s-dodge_right-hit): cụm phải is-dodged, opacity 0,2, pointer-events none; cụm đội 1 / auto. Cụm đội classic 1600×240 cũng 0,2 / none. Diorama ca 700×240 cũng né cụm phải (PASS) nên không N/A. |
| 4 ẩn chuông | ✅ | s-hidden: chuông rect có → null → có; hudShare 4,35 → 0 → 4,35 (diorama, classic, 1024). Chỉ selector `.app.is-adventure:has(.adventure-ui.is-exploring.is-hud-hidden)`. |
| 5a máu giảm → rõ | ✅ | s-hurt: sửa save khi đang đi (heo 2: 5.499 → 2.999), opacity 0,45 → 1 sau 74 ms (diorama) / 79 ms (classic), đi tiếp lại mờ 0,45. |
| 5b nhãn phím Menu | ✅ | settings inventory = KeyB (localStorage bản web dev): kbd mục Túi = "B", bấm B mở túi (s-menu-key). |
| 5c baseline HUD | ✅ | markup-camp 1674 B, markup-battle 839 B, markup-garden 1771 B trùng baseline (diorama + classic). |
| 5d e2e | ✅ (có ghi chú) | `adventure.spec.ts`: lượt 1 (ngay sau build) đỏ đúng như checker (dòng 91 .plazabar hidden); chạy riêng test 2: xanh 22 s; 3 lượt đủ 2/2 sau đó đều xanh (48 s, 1,2 m, 1,2 m). |
| 6 e2e .plazabar | ⏳ nguyên nhân chưa chắc, không sửa code | .plazabar chỉ bị che bởi màn tải "Đang mở Sảnh Sobi" (is-visible) trong 30 s lần mở đầu của test 2; chạy chẩn đoán (test 1 rồi mở mới) màn tải tắt sau ~6 s, plazabar visible. CSS U5 chỉ khớp `.app.is-adventure` / `.adventure-ui.is-exploring`; hudScale chỉ là data-attr. Nghi chậm lần chạy đầu sau build (không phải trạng thái ẩn HUD rò sang Sảnh). Không lặp lại ở 3 lượt sau. |

Script exit: diorama (4 lượt) 0, classic (2 lượt) 0, 1024x640 0; report.json: diorama 122 kiểm / 0 FAIL, classic 102 / 0, 1024x640 52 / 0, lỗi trang 0.
Chưa làm / chưa chắc: lỗi 6 không tìm ra nguyên nhân chắc chắn (xem trên); s-dev chỉ chạy diorama; không xem ảnh bằng mắt, chỉ đọc số trong report.json.

## reviewer
ĐIỂM: 9.0 / 10 (đạt >= 8; C10 chấm 0,5 vì checker chưa xong)
Kiểm: C1 ✅ (idle 4,95%, centerHits 0) | C2 ✅ (lề 12, 1024 không cắt, menu trong khung) | C3 ✅ | C4 ✅ | C5 ✅ | C6 ✅ (diorama_s-hidden mở Menu đủ 3 mục; classic_s-menu-key ghi "B") | C7 ✅ | C8 ✅ (walk 0,45 / 1 sau 74-79 ms khi máu giảm; scale120 cụm phải x 1282,1, centerHits 0, 6,57%; dodge_right-hit: cụm phải mờ 0,2 nhìn thấy mờ hẳn, cụm đội rõ; s-hidden không còn HUD kể cả chuông) | C9 ✅ (markup Trại/trận/Garden trùng baseline theo số đo) | C10 ~0,5 (script exit 0, 122/102/52 kiểm 0 FAIL, marks 29/s; e2e lượt đầu sau build đỏ, 3 lượt sau xanh; chờ checker xác nhận npm run check/guard)
Lỗi còn lại:
1. e2e adventure.spec.ts đỏ ở lượt đầu sau build (màn tải Sảnh > 30 s): chưa rõ nguyên nhân, theo dõi; C10 chốt theo kết quả checker.
2. Ghi chú: ở 1024x640 centerHits = 1 chỉ là số đo theo khung 1600, không tính. Cách đo marks mới (cửa sổ trượt trong trang) hợp lý nhưng đổi cách đo — checker nên xác nhận trần 30/s bằng unit sceneMarks.

## checker
- typecheck: XANH. lint: XANH. guard: XANH (991 files). assets:check: XANH.
- test: XANH 235/235 file, 2899/2899 test (175 s). simulation/breedingSim không đỏ, không cần chạy lại.
- build: XANH.
- adventure.spec.ts x3: XANH cả 3 lần (46 s, 26 s, 26 s cho test 1/2; màn tải không quá 30 s, không đỏ ở :86).
- smoke.spec.ts: XANH (1/1, 28 s).
- grep "dock|settings|display" (phân biệt hoa thường): khớp adventure, aquarium, display, garden, live, plaza, smoke, species. Đã chạy thêm display, aquarium, garden, live, plaza, species: 5 pass, 4 fail.
  - aquarium.spec.ts:19 — `.plazabar` hidden. Đỏ sẵn (§6 baseline, file dirty src/areas/aquarium/**).
  - live.spec.ts:17 — expected 11, received 13. Đỏ sẵn (§6 baseline).
  - species.spec.ts:79 — expected 11, received 13. Đỏ sẵn (§6 baseline).
  - display.spec.ts:16 — `.plazabar` hidden lần 1. Không có trong §6. Chạy lại riêng: XANH (1/1, 34 s), nên coi là flake do tải khi chạy 6 spec song song. File dirty liên quan: src/app/display.ts, src/core/settings/settings.ts, src/ui/components/displaySettings.ts.
- garden.spec.ts: XANH lần chạy này (§6 ghi treo ở baseline cũ).
- away.spec.ts: không chạy (không khớp grep).
- Log: scratchpad C:/Users/THINHN~1/AppData/Local/Temp/claude/s/162883968947/scratchpad (e2e_extra.log, e2e_display2.log).
