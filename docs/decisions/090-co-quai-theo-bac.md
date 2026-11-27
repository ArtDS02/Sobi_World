# 090 — Cỡ quái theo bậc và cỡ đội trên map

**Ngày:** 2026-11-28 · **Trạng thái:** Thang cỡ đã được chủ dự án chốt từ ảnh chụp; đã đưa vào game, chờ duyệt trong game.

**Thay:** phần cỡ của 086 (ngoại lệ khổng lồ, số chỉnh tay `giant`, `battleScale`, `mapScale`, `mapReach`) và mục cỡ của bản thảo 089; thay cỡ trong `docs/ENEMY_RANK_PROPOSAL.md` mục 3 và Q1.

## Quyết định
1. **Cỡ theo bậc của nhóm, không theo loài.** Cỡ = √(rộng × cao) của phần hình nhìn thấy. Mốc là Cổ Thụ Giận Dữ.

| | Thường | Tinh Anh | Biến Dị | Trùm Phụ | Trùm | Kỳ Dị |
|---|---:|---:|---:|---:|---:|---:|
| Trong trận (so với heo) | 1,1 | 1,4 | 1,8 | 2,3 | 3,0 | 3,0 |
| Trên map (ô) | 2,2 | 2,85 | 3,65 | 4,75 | 7,5 | 7,5 |

2. **Chỉ con đầu đàn mang cỡ bậc**, quái đi kèm cỡ Thường. Loài `boss: true` luôn cỡ Trùm. Trận không có nhóm trên map (Vết Nứt): con đầu theo loài (`elite` → Tinh Anh, còn lại Thường).
3. **Giới hạn cạnh:** rộng và cao không quá 1,35 lần cỡ bậc; hình quá dài hoặc quá cao bị thu nhỏ cho vừa (chưa duyệt riêng).
4. **Một boss một tỷ lệ thân** qua các pha.
5. **Đội trên map ×1,25:** dẫn đầu 2,45 ô, heo theo sau 1,55 ô; khoảng cách đi theo nới tương ứng. Bộ 2D cổ điển đặt theo đúng số ô này (trước đó nhân vật khoảng 2,9 ô, heo khoảng 1,2 ô, nên ở bộ 2D nhân vật **nhỏ đi một chút**, heo to lên).
6. **Vùng chạm:** Trùm Phụ, Trùm, Kỳ Dị chạm từ 45% bề ngang hình mỗi bên (sâu tối đa 1,5 ô). Rương Giả còn ngụy trang giữ vùng chạm thường. Bốn nhóm có giới hạn riêng (`reach` trong `maps.json`: `g_n1_boss`, `g_n5_boss`, `g_n5_special`, `g_c2_special`) để không chắn rương hay lối; xét lại khi dựng map 2D.

## Cách làm
- Số: `content/adventure/balance.json` → `foes.classes.<bậc>.size` (map), `.battle` (trận), `foes.sizeLimit`.
- Số đo ảnh: `content/adventure/art_extents.json`, sinh bằng `npx tsx scripts/assets/extents.ts` (công cụ nhập quái tự chạy). `tests/unit/adventureFoeSizes.test.ts` đỏ khi file cũ hơn ảnh.
- Tính cỡ: `src/areas/adventure/logic/foeSizes.ts`.

## Còn lại
- Cỡ 7,5 ô chiếm nhiều chỗ trên map cũ (Rồng ở Đỉnh Dung Nham, Kỳ Dị ở Đèo Gió che một phần cầu): xử lý ở sơ đồ 18 map (bước C).
- Nhóm thường có loài gắn tag `elite` làm đầu đàn hiện cỡ Thường, trong khi bảng tên vẫn đeo huy hiệu Tinh Anh.
- Ảnh map của quái thường cao tối đa 192 px, khi làm Kỳ Dị bị phóng to; chưa đánh giá độ nét kỹ.
