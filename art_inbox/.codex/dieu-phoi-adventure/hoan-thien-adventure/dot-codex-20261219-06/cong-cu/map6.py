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
from moc6 import validate,update
from van6 import *
validate();D=M/'b3b'
q=read(D/'ket.json');test=read(D/'di.json');rows=read(M/'cham.json')
lines=['# QĐ3 · Chân Núi, Bãi Vỏ Sò và Vịnh Đắm Tàu','','**M5 đạt 0/3, chưa mở lô.** U9-3 Chân Núi đạt phần tranh nhưng trượt lưới. Dừng B4. Giữ nguyên 3/3 lượt U9 đã dùng của Chân Núi và 0/3 của mỗi ca biển. Không ghi game.','','## B3a · Đo lại trên ảnh gốc','','Độ sáng trung bình RGB. Sobel không chuẩn hóa trên phần dư sau trừ Gauss σ 3. Chọn đất theo QĐ3 bằng Sobel trên Gauss σ 6 rồi co tám lần bốn hướng. Chọn σ 6 vì tái lập đủ cả bốn cặp chuẩn. So ngưỡng trên số chưa làm tròn. FFT dùng ô Hann 24 px, chu kỳ 3–16 px và mômen góc bậc hai, không dùng ngưỡng Sobel cho FFT. RMS phổ U9-3 là 2,57 so với 2,18 của mẫu. Độ tập trung phổ 0,494 so với 0,474, vẫn có vân. Ở hai cỡ, các nét nhỏ không nổi hơn mẫu. Tách biệt với vệt sáng rộng do thay đổi sắc độ của đất.','','[Ảnh so 0–9](soi0.jpg) · [10–19](soi10.jpg) · [đo gốc](so.json) · [kết luận và tọa độ](cham.json) · [mã](../cong-cu/van6.py). Mỗi hàng là toàn cảnh nhỏ, lát 960 và lát 1920 ở đúng cỡ. Cát xét bằng mắt, không áp trần cam.','','|STT|Ảnh|Nhất hướng|RMS|FFT|B3a|','|---:|---|---:|---:|---:|---|']
for i,z in enumerate(rows):
 name='Rừng Sâu' if not i else f'Chân Núi U9-{i}' if i<4 else old[i-4]['ten']+' '+Path(z['tep']).stem
 lines.append(f"|{i}|{name}|{z['huong']:.6f}|{z['bien_do']:.4f}|{z['fft']:.5f}|{z.get('B3a','mẫu')}|")
lines.extend(['','U9-1 vượt RMS. U9-2 qua vân nhưng giữ khối bo ở túi tây. U9-3 có bờ xói, đường đi và nham liền. 16 ảnh cũ không qua đồng thời hai ngưỡng vân. Không sửa tranh đã khóa.','','## B3b · U9-3','','[Hồ sơ cảnh sao](b3b/scripts/art/map2d/scenes/map_mountain_foot.json) · [ảnh so atlas](b3b/atlas.png) · [so game](b3b/game.png) · [trước](b3b/goc.png) · [sau](b3b/luoi.png) · [ô vướng](b3b/soi.png) · [đo lưới](b3b/ket.json) · [đi thử](b3b/di.json).','','Tách đất ở lưới 40 px bằng R > 115, G > 73, R − G > 28, loại nham. Đối chiếu độc lập bằng tổng độ sáng và chênh đỏ/xanh. Vùng đi theo từng dải 10 px, cầu và mép atlas giữ cố định. Chưa ghép vật. terrain.py cho 96 ô mở, 23 ô đóng, đổi 119 ô so với atlas. Không có ô đi vượt 50% chặn sau trừ cầu. Còn 69 ô chặn có đa số màu đất, chưa nhận lưới. Cảnh chỉ dùng hồ sơ tài sản trống để đọc, không áp màu Rừng Sâu.','','- C20 trượt 29 lát cắt. C21 trượt vì tăng một lỗ. C22 và C23 qua trên bản thử, không lệch 27 + 40 + 64 ô biên. C24 trượt cả hai mốc lịch sử. thin5_main = 45.','- Kiểm ngược cho phép mở mọi ô có ≥ 50% đất theo một trong hai cách, kể cả thay nước, vẫn giữ biên atlas. Đây chỉ là cận trên. Đo bằng lấy mẫu 32 px/ô và giao tia với cạnh ô, cả hai đều dưới 4,5 ở bốn lát cố định.','','|Tâm x, y|Góc|32 px/ô|Giao tia|Ô biên|Ô thiếu đất|Tỉ lệ đất 1 / 2|','|---|---:|---:|---:|---|---|---|'])
for z in q['upper']:
 a,b=z['ends'];x,y,angle=z['cut']
 lines.append(f"|{x}, {y}|{angle}|{z['grid']}|{z['chord']:.6f}|{a['x']}, {a['y']}|{b['x']}, {b['y']}|{b['soil']:.4%} / {b['p3']:.4%}|")
lines.extend(['','atlasCheck không thêm lỗi trên bản nháp. Chỉ ghép terrain vào map game hiện tại tạo ba lỗi tại lối tây và bắc vì cửa cũ khác atlas. Không ghi thay đổi này. terrain.py có kiểm màu nước xanh và mục tiêu riêng của Rừng Sâu nên còn cờ None và chest_f2_hidden. Đã kiểm riêng bằng mapIssues và reachableTiles của game.','','Đi theo bốn hướng tới đủ 41 đích gồm lối ra, vị trí vào, cổng, rương và đối tượng tương tác. Đến ô kề khi vật có va chạm. Kiểm hai trạng thái cổng. Dùng settleWalker trong RAM trên 1.774 vị trí game cũ và 2.348 vị trí atlas. Dời 69 và 30 trường hợp, xa nhất 2 ô, 0 lỗi, không đọc save thật. Đây là thử logic trên bản sao. Chưa qua G7 hoặc N1–N16 trong game.','','**Đề xuất khi mở lại** Cho thêm 1 lượt Chân Núi, chỉ sửa độ nở vào phía trong tại 2 cổ hẹp. Giữ mép atlas. Kiểm B1–B3 trước khi chi. Bãi và Vịnh chưa cần cấp thêm.'])
write(M/'M5.md','\n'.join(lines)+'\n')
gs=read(G);log=read(L)
assert not any(z['cong']=='B3b' for z in gs)
proof=['map/M5.md','map/b3b/ket.json','map/b3b/di.json','map/b3b/atlas.png','map/b3b/game.png','map/b3b/soi.png']
for i,z in enumerate(rows[1:],1):
 gs.append(gate(z['id'],z['tep'],'B3b','truot' if i==3 else 'chua_kiem',q['upper'] if i==3 else 'B3a trượt','Lưới 4,5 ô, atlas, C20–C24, đi thử, vị trí cũ',proof))
 if i<=3:
  v=log[z['id']]['U9'][i-1];assert v['sha']==z['sha']
  v['tai_xet_QD3']=dict(B3a=z['B3a'],B3b='truot' if i==3 else 'chua_kiem',tep=R.name+'/map/M5.md')
for j,ok in enumerate(q['checks'],20):
 gs.append(gate(rows[3]['id'],rows[3]['tep'],'C'+str(j),'dat' if ok else 'truot',ok,'U8.2, đo trên lưới cuối',proof))
for tag,value in [('atlasCheck',q['atlasCheck']),('đi thử',41),('save cũ RAM',4122)]:
 gs.append(gate(rows[3]['id'],rows[3]['tep'],tag,'dat',value,'B3b chỉ trên bản sao atlas',proof))
for zone in ['mountain_foot','coast_beach','coast_cove']:
 gs.append(gate('B/map_'+zone,'map/M5.md','M5','truot','0/3','B4 ≥ 2/3, Chân Núi phải đạt trước',proof))
save(G,gs);save(L,log)
update('QĐ3 · U9-3 đạt B3a, trượt B3b tại mép tây và nam. M5 0/3, dừng map B4. QĐ6 chờ chủ chọn, chưa áp dụng. G8 kiểm cuối.',[M/'M5.md',R/'nen/QD6.md',R/'nen/tong.json',R/'nen/game6/ssim.json'])