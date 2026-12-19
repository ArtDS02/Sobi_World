import sys
from pathlib import Path
R=Path('art_inbox/.codex/dieu-phoi-adventure/hoan-thien-adventure/dot-codex-20261219-06').resolve()
sys.path.insert(0,str(R/'cong-cu'))
sys.path.insert(1,str(R.parent/'dot-codex-20261219-02/cong-cu'))
from chung import *
P=H/'dot-codex-20261219-04'
G=R/'kiem/cong-kiem.json'
T=H/'TRANG-THAI.md'
AUTH='chủ ủy quyền 2026-12-19 (dựa trên kết quả kiểm của Codex)'
R=H/'dot-codex-20261219-06';B=H/'dot-codex-20261219-05';G=R/'kiem/cong-kiem.json'
Q=R;R=H/'dot-codex-20261219-07';G=R/'kiem/cong-kiem.json'
sys.path.insert(0,str(R/'cong-cu'))
from moc7 import validate
validate()
for k,name,rocks,areas in [
('map_coast_beach','Bãi Vỏ Sò','rêu nâu đậm và nâu sẫm',"""Lưới 72 × 40 | x sang phải, y xuống từ góc trái trên | vị trí tương đối
Lối chính | cửa tây x0 y15–18 vào bãi cát lớn rồi chếch lên dọc y12–16 đến cửa đông x72 y13–16, nhánh xuống qua giữa bãi tới x52–55 y40 | giữ mỗi lối rộng ít nhất 4,8 ô liên tục, cát sáng chạm cả ba mép
Tây bắc | thềm cát x1–20 y1–13 có vệt gờ thấp, doi x25–33 y6–12, vũng nước nhỏ tại x24 y27 | nối thoáng với bãi lớn phía dưới
Bắc và đông | túi cát x39–50 y1–9, x56–63 y1–7, khối đá thấp x43–64 y16–23 lõm quanh doi cát, nước nhỏ x47 y24 | các túi bất đối xứng, đầu nhọn lệch bên thuôn vào gờ đá, không biến thành ô vuông
Dưới | cát rộng thoáng x1–71 từ y23 xuống bờ biển cong y35, khe nước ở x45–50, dải biển sát mép đông | giữ bờ nước xanh thông suốt như sơ đồ"""),
('map_coast_cove','Vịnh Đắm Tàu','xám than',"""Lưới 64 × 36 | x sang phải, y xuống từ góc trái trên | vị trí tương đối
Lối chính | hai cửa bắc x16–19 và x53–56 chạm mép trên nối bãi lớn phía tây qua dải cát y4–11 và vòng sang cửa đông x64 y15–18 | mỗi lối rộng liên tục ít nhất 4,8 ô
Tây | doi phía trên x2–10 y1, cánh tây x1 y8–13, hõm đá vào tới x10 y21, bãi tây nam xuống x12 y33 | đường tới mũi tây nam vẫn rộng, chừa mặt cát trống quanh x12 y31
Giữa | từ y17 biển lấn sâu vào bãi quanh x31, mũi cát x35–48 vươn xuống y30 | giữ nước liền tới cạnh đáy
Đông | vịnh sâu từ x41 y12 loe ra biển phía dưới, thềm cát riêng x54–63 y25–33 và túi nhỏ x16–22 y29–34 | tách hai túi bằng gờ đá thấp, bờ vát thuôn lệch, tránh hình ô vuông""")]:
 p=R/'map'/k/'B2.txt';assert not p.exists()
 write(p,f"""Vẽ mới tranh mặt đất liền của {name}, bờ biển yên ả trong game Sobi World. Tranh ngang 16:9 phủ kín khung, độ phân giải lớn nhất. Chỉ xuất tranh. Tất cả mô tả và tọa độ là hướng dẫn ngoài tranh.

Tham chiếu | Dùng để làm gì | KHÔNG dùng để làm gì
Ảnh 1 | Bố cục bắt buộc các vùng vật liệu và cách nối giữa chúng | không chép từng pixel, đường cắt, màu phẳng hoặc dạng hình học đều
Ảnh 2 Rừng Sâu | phong cách vẽ tay dịu, hạt nhỏ tinh tế, ánh sáng và cách hòa màu | không lấy bố cục, cây, đường mòn hay màu rừng

Màu sơ đồ | Vật liệu | Đi được
Be nâu và đào nhạt | cát khô màu kem lúa mì ấm dịu, thoáng, gần #e7c38e, thềm cao hơn chỉ sáng nhỉnh hơn | có
{rocks} | đá ven biển xám nâu nguội sẫm, phiến thấp chìm vào cát, vụn nhỏ thưa | không
Xanh lam sẫm | nước biển xanh ngọc trầm trong mát sâu dần ra xa, đường bọt trắng mảnh đứt quãng nơi chạm cát | không

{areas}

Được vẽ mặt cát sạch mịn gần như phẳng, chuyển sắc loang rộng êm như màu nước, chấm hạt li ti rải ngẫu nhiên thưa chỉ ven bờ, nước, gờ đá tự nhiên thấp dưới một ô. Bờ lượn tự do đan xen và tan dần vào cát. Không vân dệt, không nét xiên lặp, không gợn cát song song, không đường biên thẳng, hình chữ nhật bo tròn, góc vuông, nét viền đều hay màu ký hiệu.
Không được vẽ cây, bụi, vật đứng, vỏ sò, xác tàu, cầu, cổng, rương, nhà, cột, tường, bậc xây, đá tảng, sinh vật, nhân vật, bóng vật chưa có, hào quang, đốm sáng, sương, chữ, số, logo, watermark, khung, lưới.
Góc 3/4 từ trên xuống, mặt đất trải phẳng, chỉ gờ thấp lộ mặt phía người xem. Sáng dịu từ trên trái, không chân trời, không đẳng cự. Thu nhỏ ảnh xám vẫn phân biệt rõ cát sáng và vật liệu chặn tối. Nhân vật đặt sau cao 2,45 ô. Thiết kế gốc vẽ tay, không ảnh chụp, không 3D bóng, không pixel art.
""")