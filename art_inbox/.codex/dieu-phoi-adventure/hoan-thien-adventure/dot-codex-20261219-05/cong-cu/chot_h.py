import sys
from pathlib import Path
R=Path('art_inbox/.codex/dieu-phoi-adventure/hoan-thien-adventure/dot-codex-20261219-05').resolve()
sys.path.insert(0,str(R/'cong-cu'))
sys.path.insert(1,str(R.parent/'dot-codex-20261219-02/cong-cu'))
from chung import *
P=H/'dot-codex-20261219-04'
G=R/'kiem/cong-kiem.json'
T=H/'TRANG-THAI.md'
AUTH='chủ ủy quyền 2026-12-19 (dựa trên kết quả kiểm của Codex)'
from moc5 import capnhat
m=read(R/'tran/master-du.json');s=read(S);gs=read(G)
assert len(m)==81 and sum(len(v['diem']) for v in m.values())==1312
assert not any(g['cong']=='G3-H' for g in gs)
for j,(k,v) in enumerate(m.items()):
 key='H/'+k;fkey='F/'+k
 matched=v['du_cong'];active=s[fkey]['trang_thai']=='đã tích hợp'
 proof=['tran/master-du.json#'+k,f'tran/master-du-{27*(1+j//27)}.jpg']
 if active:proof.append('tran/'+('mau' if k=='mossling' else 'chinh')+'/kiem-anh.json')
 gs.append(gate(key,v['master'],'P3','dat',[v['sha'],len(v['diem'])],'Đúng SHA MASTER, hộp alpha trùng PIL/NumPy. Từng điểm cách thân ≤6% cạnh.',proof))
 h=gate(key,v['master'],'G3-H','dat' if matched else 'chua_kiem',dict(master=v['co'],diem=len(v['diem']),da_kiem_san=active),'Dùng MASTER làm đối chiếu, kiểm theo bộ trận và các điểm phát thực',proof)
 if matched:
  h['nguon_duyet']=AUTH
  s[key].update(trang_thai='đã tích hợp' if active else 'đã duyệt',nguon_duyet=AUTH,nguoi_kiem='Codex')
 else:s[key]['trang_thai']='đang làm'
 s[key]['bang_chung'].append(R.name+'/'+proof[0]+' · MASTER gốc làm tham chiếu, '+('điểm phát chạy trong trận' if active else 'chưa có nghiệm thu cảnh chơi'))
 gs.append(h)
save(G,gs);save(S,s)
capnhat('Dừng nhánh map B4 · Chân Núi U9 3/3 trượt B3a vì vân xiên lặp cả ba lần. Bãi 0, Vịnh 0. M5 0/3, chưa mở B3b hay lô map. G3 · 32 loài đã tích hợp, 78 bộ qua T9. Đã nhận hi sinh Kỵ Sĩ lượt 2/3. Còn 3 bộ mở cờ. H đã so 81 MASTER và 1.312 điểm phát. Tiếp theo kiểm gói mở rộng.',[R/'tran/master-du.json'])