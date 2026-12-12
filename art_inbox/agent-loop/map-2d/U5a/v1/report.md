# U5a v1 — báo cáo coder (Chỉ đạo dán từ hand-back; coder không ghi được file)

- Sửa: `scenes/forest_deep.json` (mới, 640 vật + 12 quái; 671 dòng) · `review.py` (mới: tong, soat-bong, đo cầu) · `trialShot.ts` (mới: chụp trang thử, đo vật mốc) · `profiles.py`, `export.py`, `shadows.py` (nhiều cầu qua `decks`, nhiều quái cùng loài qua `species`) · `light.py` (chỉnh màu theo vùng ảnh, export nhanh hơn) · `place.py` (đo `monsters` khi không có `stands`) · `assets/forest.json`, `styles/forest.json` (mẫu vật mốc) · `README.md` (tất cả trong scripts/art/map2d/).
- Ngoài git: `art_inbox/.codex/map-2d/rung-sau-asset/` (33 ảnh), `rung-sau-goi/`. `layout-gen.py` + `feet.json` ở đây chỉ là bản lưu; nguồn đúng là JSON cảnh.
- Tự kiểm: tsc (tsconfig.scripts) 0 · eslint trialShot.ts 0 · vitest tests/unit/map2d 52/52 · parsePack nhận gói (2560×1440, 652 mảnh, 12 quái) · góc thử U2 xuất lại: scene.json bằng, 161 PNG khác 0 · guard: chưa kiểm mã thoát.

## Lệnh
- `py scripts/art/map2d/tone.py --style forest --ground art_inbox/.codex/map-2d/nen-rung-sau/chon/nen-4096.png --assets art_inbox/.codex/map-2d/rung-sau-asset`
- `py scripts/art/map2d/place.py --scene scripts/art/map2d/scenes/forest_deep.json`
- `py scripts/art/map2d/export.py --scene scripts/art/map2d/scenes/forest_deep.json --out art_inbox/.codex/map-2d/rung-sau-goi` (~3 phút)
- `py scripts/art/map2d/review.py --scene scripts/art/map2d/scenes/forest_deep.json --pack art_inbox/.codex/map-2d/rung-sau-goi --out art_inbox/agent-loop/map-2d/U5a/v1`
- Server: `UNIN_USER_DATA="$TEMP\sobi-m2d5" npx vite --port 5197 --strictPort` (đã tắt)
- `ANIM_GPU=high npx tsx scripts/art/map2d/trialShot.ts --out art_inbox/agent-loop/map-2d/U5a/v1 --landmark adv_map_forest_landmark_stone_ring.png --at p11=780,160 --at cau-chinh=1180,860 --at cau-bac=1450,360 --at vom-nam=1750,1250 --at dong=2100,560`

## Hợp đồng §B1
- #1 ✅ tone.py mã 0, 33 file, 0 lỗi
- #2 ✅ export mã 0, cảnh báo chưa có walk.checks (walk.areas là dải đường chính tạm, U5b vẽ)
- #3 ✅ place.py mã 0; 12/12 moved=(0,0), chạm 0,0 %, chân trên đất 100 %; lệch tâm ô nhóm ≤ 0,3 ô; đủ 8 loài
- #4 ✅ cầu chính 100 % (hàng thấp nhất 326/326); cầu bắc 100 % (280/280). Đo trên mặt đi của cầu theo mặt nạ nước, cửa sổ rộng hơn cầu 80 px nguồn mỗi bên
- #5 ✅ 42 ảnh soat-bong/ (gồm 8 quái, 2 mặt cầu). Xem cả bộ trước lần chỉnh cuối; sau đó chỉ xem lại vật mốc và mossling. Hoa, sỏi lớp 1 và phủ khu ẩn lớp 4 không đổ bóng đất (luật cũ)
- #6 ✅ tong-1920.png, tong-960.png đã xem
- Vật mốc ✅ cao 178 px = 19,8 % khung 900 ở P11 (cần ≥ 12,5 %), trial-p11.png
- KHÔNG ĐƯỢC gờ chồng gờ ✅ (không đặt bo_dat_*) · quái xanh trong cỏ ✅ (2 mossling, 2 thorn trên đường / đất)

## Số đo, nợ
- GPU RTX 2060 (ANGLE D3D11, ANIM_GPU=high). FPS chỉ thấy trên HUD ảnh (P11: 73), chưa đo chính thức, chưa đo iGPU, chưa đi thử bằng phím.
- Art tạm, chưa ghi docs/ASSET_TODO.md: vật mốc là ảnh game adv_map_forest_landmark_stone_ring qua tone, 300×357 px nguồn, viền hoạt hình lệch phong cách. Cổng, rương, lối ra, portal, suối, NPC, bia chưa có trong gói (U5e).
- Không dùng nen_*, vien_* (LESSONS §1 cấm), bo_dat_* (gờ rời), phong_an_* (cổng là vật có trạng thái).
- Điểm yếu tự thấy: phủ khu ẩn đọc thành mảng lá phẳng hơi lạnh; tường đá chỉ quây túi bạc; lá sen mờ; lớp sáng chung vẫn phủ lên quái. So với U3b chỉ bằng mắt.

## checker
- typecheck 0 | lint 0 | guard 0 | assets:check 0 | test 0 (217 files, 2738 tests pass; isolated run, no timing flake)
- tone.py --style forest ... : exit 0 (33 files, 0 failing)
- place.py --scene scripts/art/map2d/scenes/forest_deep.json : exit 0
- export.py --scene ... --out art_inbox/.codex/map-2d/rung-sau-goi : exit 0 (652 pieces, 12 monsters; warning: no walk.checks, paths not checked, expected at U5a)
- KẾT QUẢ: XANH

## reviewer (Chỉ đạo dán từ hand-back)
ĐIỂM 6,5 / 10 KHÔNG ĐẠT. TC1 1,5 · TC2 1,5 · TC3 1 · TC4 1 · TC5 1,5. Mọi PHẢI THẤY #1–#6, vật mốc, 2 KHÔNG ĐƯỢC: PASS. Với TC3 = 1, bốn tiêu chí còn lại phải đạt ≥ 7,0.
Lỗi (tọa độ theo tong-1920 nếu không ghi khác):
1. phu_khu_an (1535–1845, 755–955; trial-vom-nam 1095–1510, 475–730; soat-bong/phu_khu_an): tấm lá chữ nhật bo góc, cụm lá lặp đều, ám xanh lạnh, không thân, không bóng đất, đọc như thảm dán. Phá viền, chen tán/bụi khác cỡ quanh mép, kéo tông về tán bên cạnh, thêm bóng dưới-phải; vẫn che kín khu ẩn.
2. Vật mốc tạm (290–400, 50–182; trial-p11 385–535, 66–240; soat-bong stone_ring): viền hoạt hình đậm, rêu xanh nổi, đá xếp đều như icon; bóng một quầng tròn mờ chung, từng cột đá không bám đất. Làm mềm viền, hạ bão hòa rêu, tô sáng/tối theo nắng trên-trái, bóng tiếp đất từng đá; ghi docs/ASSET_TODO.md.
3. Tường túi bắc (780–1105, 5–150; trial-cau-bac 395–825, 5–190; soat-bong kho_vach_*): hai tường bên không khớp góc tường sau (lệch bậc, ba mảnh đè nhau), đầu dưới cụt giữa đất, gần như không có dải bóng phía khuất nắng (MAP_2D_LESSONS §4). Khớp góc, che đầu cụt bằng bụi/đá, thêm bóng chân tường.
4. goi_y_loi_an (1645–1700, 712–745; trial-vom-nam 1245–1320, 410–455): ba lá rời quanh vệt nhạt, bóng nhòe chung, như vật lơ lửng. Đặt sát đất, bỏ hoặc thu bóng khối (bóng chỉ có ở bản pack).
5. Quái chìm: gale_sparrow nâu trên đường nâu (1465–1510, 262–312; trial-dong 990–1050, 297–368) khó thấy ở tong-960 và ảnh xám; mossling (985–1025, 252–310; 775–815, 835–893) và thorn_sprout (1105–1150, 425–475) yếu ở 960. Lớp sáng chung làm quái nhạt (soat-bong quai-gale_sparrow, quai-wolf_alpha, cột phải). Giảm lớp phủ lên quái còn khoảng 1/3 (§4), tăng tách sáng/tối với đất.
6. Ánh sáng so với U3b/v4/m2d_p1_open (tong-1920, trial-cau-chinh, trial-dong): đường/đất trống phẳng, phủ mờ hồng tím, thiếu mảng nắng và bóng tán; bãi trống lớn (150–340, 720–1000; 730–940, 740–900). Tăng tương phản nắng trên-trái / mát dưới-phải, thêm ít vật sát đất ở mép bãi, không lấn đường.
7. (ưu tiên thấp, art cầu đã được nhận) Hai cầu (cau-0, cau-1; 637–855, 530–722; 1072–1238, 170–333): mặt cầu như tấm phẳng đè lên đường, hai đầu không bóng, bóng xuống nước gần như không thấy. Thêm bóng tiếp đất hai đầu, rõ bóng trên nước, che góc bằng đá/cỏ.
8. Lá sen (800–1055, 365–485; trial-cau-chinh 690–1030, 135–295): mờ, phẳng, không viền tiếp nước, như vết bẩn ở 960. Thêm mép tiếp nước nhẹ.
9. Hàng pixel trên cùng có đoạn sẫm đầu cắt thẳng (trial-p11 y 0–1, x 420–760; hàng 0 sáng TB 64 so ~70). Kiểm việc nướng vật tràn khung (bài học "mép gói lộ dải tối").
Còn thiếu bằng chứng (không phải PHẢI THẤY U5a): dải ≥ 12 khung, 8 chỗ rậm, khu ẩn đã mở, FPS iGPU.
