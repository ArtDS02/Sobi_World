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
from nen6 import *
from statistics import median
from moc6 import validate
validate()
d=F/'game6';t=read(d/'timing.json');data=read(F/'mau.json')+read(F/'khac.json')
test=read(d/'ssim.json');assert len(data)==3720 and len(set(z['tep'] for z in data))==3720 and len(test)==12
known={z['tep'][:-4]:z for z in data[:168]}
assert {k for k,v in t['verified'] if v==known[k]['side']}==set(known)=={key for tag,_,key,ext,_ in t['seen'] if tag=='c' and ext=='webp'}
for tag,i,key,ext,n in t['seen']:assert n==known[key]['bytes']['oabc'.index(tag)]
assert len(t['log'])==60 and all(len(v['files'])==4 for v in t['log'])
tot=[sum(v['bytes'][j] for v in data) for j in range(4)]
moved=[r for r in data if r['limit']<r['side']]
extra=sum(Path(b).stat().st_size for a,b,h in read(R/'tran/bo4/plan.json')['files'])
print('Mới',extra,'giảm cỡ',len(moved))
lines=['# QĐ6 · Dung lượng ảnh trận','','**Đề xuất C nếu ưu tiên dung lượng phát hành.** Giữ PNG gốc cho sản xuất. WebP 90 giảm 77,70% số byte, có mất chi tiết nhỏ và tăng thời gian nạp. Nếu yêu cầu khớp từng pixel thì A giữ nguyên RGBA. Chưa áp dụng phương án nào. Tối ưu tệp phát hành không làm nhỏ các commit cũ. Không push hay sửa lịch sử.','','## Tổng đã mã hóa và đo trên 3.720 tệp tại 953696d6','','|Phương án|Byte|MB|MiB|Giảm|Nạp trận (ms)|SSIM thấp nhất|ΔE00 TB lớn nhất|','|---|---:|---:|---:|---:|---:|---:|---:|']
labels=['Gốc','A · PNG tối ưu','B · PNG cỡ hộp × 2','C · WebP 90']
names=['Rêu Con','Sói Đêm','Cổ Thụ Giận Dữ']
details=[];summary=[]
for j,tag in enumerate('oabc'):
 ms=[v for v in t['log'] if v['pass'] and v['tag']==tag]
 stat=[z for z in test if z['tag']==tag]
 n=tot[j];tm=median(v['ms'] for v in ms);lo=min(v['SSIM'] for v in stat);hi=max(v['DE'] for v in stat)
 lines.append(f'|{labels[j]}|{n:,}|{n/1e6:.2f}|{n/2**20:.2f}|{(1-n/tot[0]):.2%}|{tm:.1f}|{lo:.5f}|{hi:.3f}|')
 summary.append(dict(k=tag,bytes=n,ms=tm,ssim=lo,de=hi))
 for a,k in enumerate(sample):
  r=next(v for v in stat if v['k']==k)
  times=[v['ms'] for v in ms if v['k']==k]
  imgs=[z for z in data if z['k']==k];sample_bytes=sum(v['bytes'][j] for v in imgs)
  assert len(times)==4 and sha(d/f'{k}-{tag}.png')==r['sha']
  details.append(f"|[{names[a]} · {tag.upper()}](game6/{k}-{tag}.png)|{len(imgs)}|{sample_bytes/2**20:.2f}|{median(times):.1f}|{min(times):.1f}–{max(times):.1f}|{r['n']}|{r['SSIM']:.5f}|{r['DE']:.3f}|{r['p95']:.3f}|")
print(*lines[-4:],sep='\n')
lines.extend(['',f'Phần QĐ4 thêm 128 PNG ({extra/2**20:.2f} MiB) được tách ngoài bảng. Tổng 3.848 PNG hiện là {(tot[0]+extra)/2**20:.2f} MiB. Đơn vị MB = 10⁶ byte, MiB = 2²⁰ byte. Dung lượng là số byte của tệp, không phải kích thước gói cài, VRAM hay Git.','','- A dùng Pillow optimize, mức 9, giữ gốc nếu tệp mới lớn hơn. Kiểm từng byte RGBA sau giải mã trên cả 3.720 ảnh. C dùng WebP chất lượng 90, method 4, alpha trùng trên cả lô. Phaser nạp được đủ 168 texture WebP của ba loài qua Electron.',f'- B lấy trần 2 × max(u.width, u.height) tại 1920 × 1080, giới hạn bằng cỡ gốc, lọc Lanczos, PNG mức 6. 1.536 ảnh có hộp đo thật, {len(moved)} ảnh giảm cỡ. Giữ nguyên 2.184 ảnh của 46 loài chưa có trận ở mốc gốc. Không ngoại suy cỡ từ loài khác. Đây là hộp thiết kế, chuyển động và hệ số riêng của trùm có thể làm hình lớn hơn. Hệ số điểm phát và chân được nhân theo cỡ mới trong máy chủ thử.','- Rêu Con 190,390625 px → 381/512. Sói Đêm 570,71875 px → giữ 512/512. Cổ Thụ 382,390625 px → 765/1024. Hai pha trùm dùng cùng hộp.','','## So trong trận dev 1920 × 1080','','![Gốc, A, B, C từ trái sang phải](game6/so.png)','','|Ảnh gốc cỡ màn hình|Khung|MiB|Trung vị ms|Khoảng ms|Pixel thân|SSIM|ΔE00 TB|P95|','|---|---:|---:|---:|---:|---:|---:|---:|---:|',*details,'','Mỗi lần bắt đầu một trận 1 địch, đợi hình hiện, hàng tải rỗng và hai nhịp trình duyệt. Game nạp bốn ảnh nghỉ khi vào trận. Đo trong phiên Electron đã mở, cache HTTP tắt cho tệp thử, giải phóng texture giữa các lần, cổng cục bộ. Chụp ở lượt khởi động, sau đó đảo thứ tự bốn vòng, 12 lần mỗi phương án. Không tính thời gian mở ứng dụng. Dao động nhỏ chưa đủ kết luận phương án nào nhanh hơn.','','So trên ảnh màn hình cùng ô nghỉ 1, khóa tư thế để giữ tỉ lệ và vị trí. Chiếu alpha gốc theo chiều lật của Phaser, lấy alpha > 240 và co ba pixel, SSIM RGB cửa sổ 7×7 và CIEDE2000 trong vùng đó. A trùng. B hơi mềm trên rêu. C đổi nhẹ tông ở lá và vỏ cây. Không đánh giá mọi tư thế, viền mờ hoặc máy yếu qua ba ảnh này.','','[Số byte 168 ảnh](mau.json) · [3.552 ảnh còn lại](khac.json) · [thời gian và URL thử](game6/timing.json) · [chênh ảnh](game6/ssim.json) · [mã hóa](../cong-cu/nen6.py) · [thử dev](../cong-cu/thu6.mjs)'])
write(F/'QD6.md','\n'.join(lines)+'\n');save(F/'tong.json',summary)