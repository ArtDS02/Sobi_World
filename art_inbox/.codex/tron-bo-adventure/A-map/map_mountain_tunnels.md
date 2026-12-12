# Đường Hầm Cổ (`map_mountain_tunnels`)

Khu **Núi Đá Vọng** · 72 × 40 ô · tha hóa 45% · **map ngầm** (không nằm trên đại bản đồ mặt đất)

Đường Hầm Cổ, MAP NGẦM, khu bí mật của Núi: hầm đá cổ có lò rèn bỏ hoang, lối hẹp nối các phòng. Bánh răng đố (đặt sau). Vật mốc: cửa đá phong ấn.

**Không khí khu:** núi đá xám tím, đá phiến, sỏi, bụi tro mỏng, ánh ấm hắt từ dung nham; khô, gió, không có cỏ xanh tươi.

## Ảnh đính kèm khi vẽ

| File | Lấy gì | KHÔNG lấy gì |
|---|---|---|
| `A-map/so-do/map_mountain_tunnels.png` | **bố cục bắt buộc**: hình và chỗ của từng loại địa hình | không lấy màu phẳng, không chép mép lượn đều |
| `tham-chieu/nen-rung-sau.png` | **chất vẽ đã duyệt**: nét, độ chi tiết, chuyển tiếp mép, bờ nước, gờ đất | không lấy bố cục, không lấy màu nếu khác khu |
| `tham-chieu/nen-tran-mountain.png` | **bảng màu và không khí** của khu (map sáng hơn nền trận, cùng tông) | không lấy góc nhìn (nền trận nhìn ngang), không vẽ tha hóa |

## Bảng màu của sơ đồ (chỉ là ký hiệu)

| Màu | Là gì | Đội đi được? |
|---|---|---|
| vàng nhạt | đất nện: đường chính, lối mòn | được |
| nâu vàng sẫm | nền thường của khu | được |
| xám tím | khối đá núi, sườn đá lởm chởm không đi được (vách cao, cột đá đặt sau thành ảnh riêng) | không |
| cam đỏ | dung nham (chảy chậm, sáng cam đỏ, mép nguội sẫm) | không |

## Mép map và map hàng xóm

Map ngầm: bốn mép là khối đá kín, trừ chỗ lối ra. Không cần khớp với map khác.

## Chỗ phải để phẳng, thoáng (vật đặt sau, không vẽ vào nền)

| Thứ | Ô (cột, hàng) | Yêu cầu trên nền |
|---|---|---|
| lối ra → `map_forest_deep` (tunnel) | 0, 20 (1×2) | miệng hầm: nền đá có hõm tối trong vách, nền trước miệng phẳng |
| lối ra → `map_mountain_mine` (tunnel) | 36, 0 (2×1) | miệng hầm: nền đá có hõm tối trong vách, nền trước miệng phẳng |
| lối ra → `map_ruins_hall` (tunnel) | 71, 24 (1×2) | miệng hầm: nền đá có hõm tối trong vách, nền trước miệng phẳng |
| cổng nguyên tố EARTH | 55, 26 (1×1) | dải đất phẳng đi được; cổng là ảnh riêng |
| cổng nguyên tố METAL | 56, 14 (1×1) | dải đất phẳng đi được; cổng là ảnh riêng |
| khu ẩn (rock) | 10, 20 (14×11) | vẽ đầy đủ nền bên trong dù sau này bị phủ |
| vật mốc: Cửa đá phong ấn | 51, 21 (3×3) | nền phẳng, chừa chỗ |
| sân subboss | quanh 60, 12 (bán kính 3 ô) | phẳng, thoáng; phía trên không có vách cắt đầu |
| sân mutant | quanh 54, 18 (bán kính 2 ô) | phẳng, thoáng; phía trên không có vách cắt đầu |
| cổng dịch chuyển | 4, 21 | nền phẳng |
| suối hồi | 51, 16 | nền phẳng 1 ô quanh |
| bia kể chuyện | 22, 9 | nền phẳng 1 ô quanh |
| vật đố | 50, 19 | nền phẳng 1 ô quanh |

## Xuất

- Tranh gốc tỷ lệ 72:40 (cắt từ ảnh 16:9 nếu công cụ chỉ cho 16:9, không kéo méo), cỡ lớn nhất công cụ cho; phóng về **4608 × 2560** (64 px mỗi ô) theo `CHUAN-CHUNG.md` §3.
- Lưu: `ket-qua/map/map_mountain_tunnels/goc/` (mọi lần), `chon/nen-goc.png`, `chon/nen-4608.png`, `kiem/`, `bao-cao.md`.
- Ảnh kiểm và tự chấm: `CHUAN-CHUNG.md` §4 và §5, thêm `ghep-mep.png` cho từng mép có hàng xóm đã vẽ.
