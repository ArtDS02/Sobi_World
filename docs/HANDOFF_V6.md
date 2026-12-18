# Bàn giao Sobi World · từ pilot/cutout-rig đến V6 R4

**Đọc trước khi nhập nhánh.** Mốc R3 là `pilot/cutout-rig` tại `c022f6f9`. Mốc R4 là `v6-r4` tại `bcd7a071`, kế thừa R3 và thêm 5 commit. Nếu nhánh đích đã có R3, phần cần đối chiếu là `c022f6f9..bcd7a071`. Nếu đã có R4 thì không cần nhập riêng R3.

**Nếu AI nhận nhánh chỉ làm gameplay, art hoặc rig**, đọc mục 1–3 và tiếp tục việc của nhánh đích. Nhóm VFX đang làm L1 riêng. Việc nhập nhánh không đồng nghĩa với việc nhận làm lại L1.

## 1. Trạng thái cần giữ

| Phạm vi | Đã có | Việc còn lại |
|---|---|---|
| Trận đang chơi | 134 kỹ năng hiện hành. Các khóa V6 chỉ dùng trong Xưởng. | Chưa gắn V6 cho sinh vật hay thay dữ liệu chiến đấu. |
| Thiết kế V6 | 256 kỹ năng dự kiến gồm 123 giữ nguyên, 122 mới và 11 phương án thay thế. | 11 phương án thay thế vẫn dùng ID riêng để so sánh với chiêu cũ. |
| Xưởng V6 | 133 mẫu gồm 122 mới và 11 thay thế. Tổng 259 khóa gồm 133 bản chính, 72 `_plus`, 12 `_tell`, 42 `_proc`. | Đích phụ, điều kiện, lượt báo và phát tác là tình huống thử do người xem chọn. |
| V6 R4 | Cả 259 khóa có lớp dàn dựng chung. 6 mẫu, 13 khóa đã dựng lại phần hình. | 127 mẫu, 246 khóa còn dùng phần hình R3. |

**G1 đã được chủ dự án duyệt theo [quyết định 094](decisions/094-v6-r4-dan-dung-va-bo-phan-da-duyet.md).** Đây là duyệt hướng triển khai qua sáu mẫu. Điểm 7,0–9,0 là điểm review mẫu. Dòng “chờ G1” trong ghi chú cũ đã lỗi thời. [Quyết định 093](decisions/093-v6-skill-preview.md) vẫn áp dụng về phạm vi. Với cách dựng, ưu tiên 094.

## 2. Nhập vào nhánh đang làm

Đọc [AGENTS.md](../AGENTS.md) và hướng dẫn của nhánh đích. Trước khi ghép, kiểm tra thay đổi chưa commit và xác nhận đúng nhánh đích. Có thể đọc tài liệu từ nhánh nguồn mà chưa cần đổi nhánh.

```sh
git status -sb
git fetch origin
git branch -r --list origin/pilot/cutout-rig origin/v6-r4
git log --oneline HEAD..origin/v6-r4
git diff --stat HEAD...origin/v6-r4
```

Dùng `origin/v6-r4` khi cần R4 và đã thấy nhánh này trên remote. Nếu chỉ có `origin/pilot/cutout-rig`, đó là bản R3. Trong cùng kho local có thể đối chiếu trực tiếp với `v6-r4`. Khi đã được giao tích hợp, ghép nhánh nguồn vào nhánh đích theo quy trình của nhánh đích. Không cần lấy riêng từng commit R4.

| Mốc | Nội dung cần giữ khi xử lý xung đột |
|---|---|
| `1c2a98b7`, `9d8d5af2` | [Chuẩn chuyển động sinh vật](animation/CREATURE_MOTION_STANDARD.md), [pilot Heo Hiệp Sĩ và Heo Rừng](../PILOT_CUTOUT_RIG.md), [audit](../AUDIT_CREATURES.md). Có thay đổi ở Farm, Aquarium, Adventure và rig. |
| `7e123f75` | [10 chiến binh dưới nước](decisions/092-sinh-vat-duoi-nuoc-adventure.md) đã tích hợp. Đối chiếu fish, lineages, battle_fx, atlas và đường chuyển giữa idle với pose. Các con này dùng kỹ năng hiện hành. |
| `c022f6f9` | Thư viện R3, schema, Xưởng, timeline, script chụp và kiểm thử. Giữ thay đổi ở BattleScene, Stage3d, đăng ký hiệu ứng và bộ chọn V6. |
| `96a5feca`, `5374b121` | Dàn dựng chung, phân bậc hỗ trợ T4s, màu theo hệ phụ, điều chỉnh chớp và phản ứng. Giữ cả hai commit. |
| `78a35d36` | Cache Vite theo cổng khi chụp hoặc đo FPS song song. |
| `2281fbf9`, `bcd7a071` | Sáu mẫu R4, ảnh review, quyết định 094 và kế hoạch 14 lô. |

Nếu nhánh đích cũng sửa combat, đối chiếu từng phần trong `tools/admin/v6Lab.ts`, `tools/admin/battleLab.ts`, `content/schemas/adventure/` và `src/areas/adventure/scene/battle/`. Giữ cả các đăng ký hiệu ứng của nhánh đích và phần đăng ký đè R4 ở cuối [v6/index.ts](../src/areas/adventure/scene/battle/vfx3d/v6/index.ts). Khi ghép dữ liệu, phân biệt thay đổi gameplay của 10 chiến binh với V6 dùng riêng ở Xưởng.

**Khác biệt giữa các máy.** `AUDIT_CREATURES.zip` 216,49 MiB được giữ tại máy gốc và bỏ qua trong Git. Dùng lịch sử từ `c022f6f9`, tránh nhập lại lịch sử cũ kết thúc ở `a985ea4c` chứa ZIP. `art_inbox/` cũng nằm ngoài Git. File HTML, MP4 và ảnh R3 trong đó không đi theo pull. Ảnh R4 đã có trong [thư mục r4](animation/vfx3d/v6/r4/). Không dùng HTML R3 để nghiệm thu R4.

## 3. Kiểm tra sau khi ghép

Tại thư mục gốc, cài phụ thuộc theo lockfile nếu là bản clone mới. Chạy `npm run admin`, mở `#/battle-lab`, chọn **VFX V6** trong Xưởng animation trận. So một khóa R4 và một khóa chưa dựng lại ở cùng đội hình. Chọn lại **Dùng kỹ năng đã chọn** để kiểm tra trận cũ.

```sh
npx vitest run tests/unit/v6Animation.test.ts tests/unit/v6Stage.test.ts tests/unit/cutoutRig.test.ts
npm run typecheck
npm run guard
npm run assets:check
npm run test
```

Tại mốc R4, 21 test trong ba file trên đã qua. R3 chưa có `v6Stage.test.ts`. Theo [nhật ký kiểm tra](agent-loop/v6-r4/STATE.md), lint toàn kho có sẵn 24 lỗi ở `audit_tools/battle.ts`, `run.mts` và `stage.ts`. Nếu `npm run check` dừng ở lint, kiểm tra riêng các bước sau và đối chiếu lỗi mới.

Chụp thử bằng Chrome hoặc Edge với Playwright. Chọn thư mục đầu ra mới cho mỗi lần so sánh. `--abs` tính từ lúc bắt đầu chiêu, `--at` tính từ lúc trúng.

```sh
npx tsx scripts/animation/shots.ts v6_043,v6_043_plus --gpu --abs 550,900,1450,1810,1930,2050,2320,2800,3300 --out art_inbox/v6-handoff/shot-01
npx tsx scripts/animation/fps.ts v6_043_plus,v6_120
```

Với 043, kiểm tra hai hướng, một và ba đích. Mây tụ tại chỗ trên hàng địch. Sét xuống từng ô tại 1810, 1930, 2050 ms với ba đích. Nhánh tiêu Ướt thêm vòng điện ở ô đầu. Kiểm tra toàn bộ bốn pha ở tốc độ 1×, sau đó mới tua chậm để xem điểm trúng, độ che đích và đuôi hiệu ứng. Muốn tái tạo ảnh đối chiếu R3, chạy bản `c022f6f9` riêng. [v6Shots.ts](../scripts/animation/v6Shots.ts) ghi vào thư mục mang tên `r3` kể cả khi chạy trên code mới hơn.

## 4. Nếu được giao làm tiếp R4

Đọc [kế hoạch và tiến độ](agent-loop/v6-r4/STATE.md) → [thiết kế R4](agent-loop/v6-r4/design.md) → [chuẩn animation §7](SKILL_ANIMATION_STANDARD.md) → [hồ sơ từng chiêu](animation/vfx3d/v6/README.md) và [điểm review](animation/vfx3d/SCORES.md). Cập nhật theo commit mới hơn nếu có người đã nhận lô.

| ID | Mẫu đã dựng lại | Khóa ngoài bản chính | File trong [v6/r4](../src/areas/adventure/scene/battle/vfx3d/v6/r4/) |
|---|---|---|---|
| 001 | Phân Thân Bóng Đêm | `_proc` | `inkTwin.ts` |
| 005 | Thảm Lửa Cuộn | `_plus` | `fireCarpet.ts` |
| 037 | Đảo Đón Bình Minh | `_plus` | `dawnIsle.ts` |
| 043 | Bão Điện Đại Dương | `_plus` | `oceanStorm.ts` |
| 120 | Đại Hồng Chung Rạn Vỡ | `_tell`, `_plus` | `crackedBell.ts` |
| 126 | Chém Thép | `_plus` | `steelSlash.ts` |

**L1 đang được lập trình trên máy nguồn** theo cập nhật ở STATE sau `bcd7a071`. Bản thiết kế `design-L1.md`, `design-L2.md` và code L1 đang làm chưa có trong commit bàn giao này. Kiểm tra STATE và lịch sử mới nhất trước khi nhận việc để tránh trùng.

| Nhóm đang triển khai | Khóa V6 | Cổng chụp đã phân |
|---|---|---|
| L1a | 038, 038_plus, 039 | 5301 |
| L1b | 040, 042 | 5311 |
| L1c | 041, 041_plus | 5321 |

L2 gồm 044–050. Sau L2 gửi chủ dự án bảng so sánh R3/R4 trước khi tiếp tục. L3–L14 đã chia theo hệ trong STATE.

- Giữ thời gian phát từ [V6_TRACKS](../content/schemas/adventure/v6.ts). Bốn pha gồm tụ lực, thi triển, bùng nổ hoặc cao trào hỗ trợ, giảm dần. Tách lượt báo và lượt xả. Nhánh phát tác chạy khi có sự kiện tương ứng.
- [v6Lab.ts](../tools/admin/v6Lab.ts) dựng kịch bản xem trước. [v6Stage.ts](../content/schemas/adventure/v6Stage.ts) và [bảng dàn dựng](../content/schemas/adventure/v6StageTables.ts) lo phần chung. Giữ act `vfx3d` đầu tiên và tối đa một hit-stop ở cú cuối. Dừng ở từng cú sẽ làm lệch đồng hồ 3D.
- Dựng phần hình mới trong `v6/r4/` bằng các bộ phận đã duyệt, mỗi file tối đa 300 dòng. Duy trì đường vẽ R3 cho các khóa chưa thay. Giữ hiệu ứng dùng chung, không gán loài hay sửa chuyển động cơ thể trong việc VFX.
- Chấm từng khóa theo §7. Đạt ít nhất 7,0, riêng tuyệt kỹ và phối hợp ít nhất 7,5. Đồng thời đạt ngưỡng mẫu cùng hệ và loại đòn theo STATE, cao hơn bản R3 ít nhất 2 điểm. Kiểm tra cả lúc chạy thật vì ảnh tĩnh không thể hiện được nhịp.
