# Sơ đồ canh giữ 18 map và quy cách map 2D (bước C)

**Ngày:** 2026-11-28 · **Trạng thái:** bản thảo, **chờ chủ dự án duyệt** (mục 8). Chưa đổi code hay dữ liệu game.

Dựa trên `ADVENTURE_UPDATE_PLAN.md` mục 8, `ENEMY_RANK_PROPOSAL.md`, decision 090 và `maps.json` ngày 2026-11-28.
Sơ đồ chỉ nói **cái gì canh cái gì**. Hình dạng thật của map vẽ khi dựng 2D.

## 1. Ba điều đọc từ game, quyết định cách làm

| # | Dữ kiện | Hệ quả |
|---|---|---|
| F1 | Save ghi "đã hạ" theo `<map>/<nhóm>`, "đã mở" theo id rương | **Không dời nhóm quái sang map khác** và không đổi id. Trong cùng map thì dời vị trí tự do |
| F2 | Mỗi vùng phụ có 2–3 cửa, và có cổng dịch chuyển nằm gần một cửa | Phong ấn phải chặn mọi cửa. Cổng dịch chuyển phải nằm ngoài phong ấn |
| F3 | Đường tới Biển đi qua Thác Rêu và Đầm Sương | Hai vùng này đi xuyên tự do (đã duyệt) |

## 2. Cách phong ấn một vùng phụ: tiền sảnh

Áp cho Thung Nấm, Đèo Gió, Đường Hầm Cổ, Hầm Mộ Rune.

```
cửa chính ──► [ TIỀN SẢNH: cổng dịch chuyển · suối · Trùm Phụ ] ──PHONG ẤN──► [ BÊN TRONG: kho, phòng Kỳ Dị, tài nguyên, bia, câu đố ]
                                                                                    ▲
cửa phụ ──► đóng từ phía ngoài (phong ấn) ─────────────────────────────────────────┘
```

- Trùm Phụ vẫn thuộc đúng map đó (F1), đứng trong tiền sảnh, ngay trước rào phong ấn.
- Rào **nhìn xuyên được**: thấy rương Vàng phía sau (ý tưởng 1).
- Hạ Trùm Phụ: phong ấn vỡ, mọi cửa của vùng mở.
- Cửa phụ chỉ khóa từ phía ngoài. Đứng bên trong luôn đi ra được.

| Vùng phụ | Cửa chính (từ khu của nó) | Cửa bị phong ấn |
|---|---|---|
| Thung Nấm | Bìa Rừng | Thác Rêu |
| Đèo Gió | Chân Núi | Đỉnh Dung Nham, Cổng Tàn Tích |
| Đường Hầm Cổ | Mỏ Quặng | Rừng Sâu, Hành Lang Rune |
| Hầm Mộ Rune | Cổng Tàn Tích | Hành Lang Rune, Điện Phong Ấn |

**Thác Rêu, Đầm Sương, Rạn San Hô:** đi lại tự do. Trùm Phụ canh một **kho** trong map: hốc đá một lối vào, rào nhìn xuyên.

## 3. Sơ đồ từng khu

![Rừng](adventure_blueprint/so-do-rung.png)
![Núi](adventure_blueprint/so-do-nui.png)
![Tàn Tích](adventure_blueprint/so-do-tantich.png)
![Bờ Biển](adventure_blueprint/so-do-bien.png)

- Đường chính không bao giờ buộc hạ Trùm Phụ hay Kỳ Dị. Với sơ đồ trên: Rừng → Núi → Tàn Tích đi hết bằng map
  chính; tới Biển bằng Lõi Rừng → Thác Rêu → Đầm Sương → Bãi Vỏ Sò.
- Phong ấn Thung Nấm đóng một lối đi sớm hiện có (Bìa Rừng → Thung Nấm → Thác Rêu). Sau thay đổi, tới Thác Rêu
  phải qua Rừng Sâu và Lõi Rừng.
- **Trùm Tàn Tích canh cổng Khe Nứt** (Q3): hiện Khe Nứt mở bằng nút, chưa có vật thể trên map. Map 2D của Điện
  Phong Ấn cần thêm một cổng Khe Nứt đứng sau trùm.

## 4. Kỳ Dị

13 nhóm, 6 trong đó là Rương Giả.

- **Phòng kín** một lối vào, Kỳ Dị đứng ở cửa, rương ở trong.
- Khi vắng (chờ đêm hoặc mưa), cửa phòng **vẫn đóng** bằng rào tha hóa. Hạ rồi thì mở vĩnh viễn.
- Rương Giả: khi còn đội lốt, nó chính là "rương" trong phòng. Phần thưởng thật nằm sau nó.
- Bia đá hoặc người đi đường nói giờ xuất hiện, để người chơi không phải đoán (ý tưởng 6).

## 5. Việc phải quyết trước khi dựng

### 5.1 Trùm Phụ Thác Rêu (đổi loài, đã chốt Q10)
Hiện dùng Cổ Thụ Giận Dữ, trùng trùm vùng Rừng.

| Phương án | Cần gì |
|---|---|
| **A (đề xuất): Heo Rừng Gai**, tên riêng "Chúa Gai Thác Rêu" | không vẽ thêm; giữ id nhóm `g_n2_boss` |
| B: biến thể mới có hình riêng | một bộ art mới; làm được sau, thay thế A |

Đổi loài làm đổi chỉ số và kỹ năng của trận này, phải chạy `npm run sim:adventure` khi làm.

### 5.2 Save cũ
| Người chơi đã | Sau cập nhật |
|---|---|
| hạ Trùm Phụ | phong ấn đã vỡ |
| chưa hạ Trùm Phụ | vùng bị phong ấn. Rương đã mở vẫn là đã mở |
| đã hạ Kỳ Dị | phòng đã mở |
| đang đứng trong phần bị phong ấn | đi ra được; vào lại thì phải hạ Trùm Phụ |
| đã bật cổng dịch chuyển của vùng | cổng nằm ở tiền sảnh, dùng bình thường |

## 6. Chỗ đứng theo cỡ quái

Cỡ là √(rộng × cao); bề rộng tối đa = 1,35 × cỡ.

| Bậc | Cỡ (ô) | Rộng thường gặp → tối đa | Khoảng trống tối thiểu (đề xuất) |
|---|---:|---|---|
| Thường | 2,2 | 2,6 → 3,0 | lối rộng 3 |
| Tinh Anh | 2,85 | 3,4 → 3,8 | 6 × 5 |
| Biến Dị | 3,65 | 4,3 → 4,9 | 7 × 5; không đặt ở lối hẹp |
| Trùm Phụ | 4,75 | 5,5 → 6,4 | 10 × 7 |
| Kỳ Dị | 7,5 | 9 → 10,1 | phòng 14 × 10, gồm cả rương |
| Trùm | 7,5 | 9 → 10,1 | sân 16 × 11 |

- Tiền sảnh: khoảng 20 × 12 ô (cổng dịch chuyển, suối, sân Trùm Phụ).
- Đường chính rộng tối thiểu 4 ô (nhân vật cao 2,45 ô).
- Phía trên quái lớn chừa đủ chiều cao hình, để vách hoặc tán cây không cắt đầu. Màn 1600×900 thấy khoảng
  38 × 21 ô (42 px mỗi ô, đo ở bộ 3D); bảng khu vực che góc trên phải.
- Dựng map mới xong thì bỏ 4 giới hạn `reach` của decision 090.

## 7. Quy cách map 2D cho bài thử (X1, X3)

Số trong mục này là **đề xuất để thử**, chốt sau bài thử (bước D).

| Mục | Quy cách |
|---|---|
| Góc nhìn | 3/4 nhìn từ trên xuống như tranh map đang có: thấy mặt trước và một phần mặt trên của vật đứng. Một tranh tổng thể làm chuẩn |
| Hướng sáng | từ trên bên trái (khớp art quái) |
| Lưới | 40 px game mỗi ô |
| Độ phân giải nguồn | 80 px mỗi ô (gấp đôi lưới), đủ cho màn khoảng 2560 px ngang |
| Lớp | 6 lớp như `ADVENTURE_STORY_MAP_PROPOSAL.md` mục 6.1; vật đứng sắp theo vị trí chân |
| Nền trong suốt | vật đứng không vẽ đế đất, không vẽ bóng |
| Hồ sơ asset | điểm chân, số ô chiếm, nhóm chiều cao, kiểu bóng, có lay không |
| Cỡ đội | nhân vật 2,45 ô, heo 1,55 ô (decision 090) |
| Cỡ vật | bụi 1–1,5 ô · đá 1–3 ô · cây nhỏ 3–4 ô · cây lớn 6–8 ô · cổng vòm cao 5–6 ô |

**Bảng màu mốc**, lấy từ nền trận đã vào game. Map sáng hơn nền trận, cùng tông.

| Khu | Trời | Đất |
|---|---|---|
| Rừng | `#726d88` `#5c526b` `#84839e` | `#866a68` `#655052` `#967876` |
| Núi | `#605874` `#8381a5` `#acaacb` | `#5f4f58` `#7b666b` `#8d7578` |
| Biển, Tàn Tích | lấy khi nền trận của khu được duyệt | |

Lớp tha hóa trên map là lớp động riêng (đá tím, vết nứt), không vẽ chết vào nền, để thanh tẩy được.

**Ảnh quái trên map phải to hơn.** Ở 80 px mỗi ô, cỡ 7,5 ô cần hình khoảng 600 px (√ rộng × cao); Cổ Thụ hiện
314 × 238 px, tức bị phóng khoảng 2,2 lần. Quái thường làm Kỳ Dị: 188 px. Đề xuất: công cụ nhập xuất ảnh map cạnh
dài 640 px từ khung gốc (quái nhỏ vẽ 512 px, trùm 1024 px). Quái Biển, Tàn Tích chờ art mới.

### Góc thử (bước D), bổ sung vào `ADVENTURE_STORY_MAP_PROPOSAL.md` mục 9.1
Một góc Rừng Sâu rộng khoảng 1,5 màn: bờ sông và cầu; cụm cây đi được trước và sau; một cổng vòm; một quái sau vật
che; một khu ẩn; **một phong ấn nhìn xuyên được, một quái cỡ 7,5 ô đứng canh, một kho thấy rương sau rào**.
Đạt khi: chủ dự án thấy đẹp hơn bản 2.5D; quái 7,5 ô không bị cắt, không che mất lối; đo được FPS.

**Cần trước khi làm:** tranh chuẩn tổng thể của góc thử và bộ asset thử (Codex vẽ theo bảng trên).

## 8. Cần chủ dự án duyệt

- [ ] Cách phong ấn "tiền sảnh" và cửa chính của 4 vùng phụ (mục 2).
- [ ] Phong ấn Thung Nấm đóng lối đi sớm tới Thác Rêu (mục 3).
- [ ] Kỳ Dị: phòng kín, đóng cả khi nó vắng (mục 4).
- [ ] Trùm Phụ Thác Rêu: phương án A hay B (mục 5.1).
- [ ] Bảng save cũ (mục 5.2).
- [ ] Khoảng trống theo bậc và quy cách bài thử (mục 6, 7), gồm ảnh quái map 640 px.
