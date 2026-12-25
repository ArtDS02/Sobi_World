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
from statistics import median
from soi5 import ids
m=read(R/'tran/do.json');gs=read(G);st=read(S)
validate()
assert len(m)==36 and len(ids)==36 and all('mep' in m[k]['tep']['idle']['path'] for k in read(R/'kiem/mep.json'))
assert all(st['F/'+k[6:].removesuffix('_p2')]['trang_thai']=='đã tích hợp' for k in m)
assert not any(v['cong']=='QĐ5' for v in gs)
for k,z in m.items():
 key=k[6:].removesuffix('_p2')
 for x in z['tep'].values():assert sha(R/x['path'])==x['sha']
 assert z['sai_so']<.001 and z['sai_so_chieu']<.001 and z['phep_chieu']>0
 note='Ảnh cũ và mới cùng hạng. Hướng trái, '+('giữ khoảng bay so với bóng' if z['bay'] else 'chân trên mặt sân')+'. Thấy động tác và phản ứng. Không thấy chuyển về hình cũ trong dải ghi.'
 if key=='cliff_hawk':note+=' Khi bổ nhào, đầu cánh thoáng qua sau thanh lượt.'
 if key=='tide_wraith':note+=' Thân co tay trong ô nghỉ 2, ô 1 giữ cỡ gốc.'
 if key=='salt_gull':note+=' Cánh khép ở ô 2.'
 entry=gate('F/'+key,k,'QĐ5','dat',dict(z,nhan_xet=note),'Cùng sân dev 1920×1080, ảnh nghỉ, chiêu, bị đánh. Kiểm hình cũ, FPS, nguồn chuyển hệ <0,001 px, quan sát chuyển động qua log.',['tran/TRAN.html','tran/do.json',*[v['path'] for v in z['tep'].values()]])
 entry['nguon_duyet']=AUTH;gs.append(entry)
 for prefix in ('F/','H/'):st[prefix+key]['bang_chung'].append(R.name+'/tran/TRAN.html#'+k+' · '+note)
fps=[v['fps'] for v in m.values()]
print(min(fps),median(fps),max(fps),max(abs(v['chenh_chan']) for v in m.values() if not v['bay']),max(x['sai_so'] for x in m.values()),max(x['sai_so_chieu'] for x in m.values()))
if '--ghi' in sys.argv:
 save(G,gs);save(S,st)
 changed=[Path(z) for z in git('diff','--name-only','--','src/areas/adventure').splitlines()]
 save(R/'kiem/src5.json',{x.as_posix():sha(x) for x in changed})
 update('QĐ5 · 32 bộ, 36 pha, 108 ảnh trận mới + 36 đối chiếu tại tran/TRAN.html. Đã sửa cỡ, bảng máu và nguồn 3D. Tiếp QĐ4, QĐ3, QĐ6.',[R/'tran/TRAN.html',R/'tran/do.json',R/'kiem/src5.json',*changed],'0 lượt.')