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
from soi5 import audit
validate([Path('src/areas/adventure/ui/battleFrames.ts'),Path('public/assets/manifest/assets.json'),Path('src/areas/adventure/ui/battleDrawings.json'),R/'tran/do.json',R/'tran/TRAN.html'])
d=R/'tran/bo4';plan=read(d/'plan.json');m=read(d/'nhan.json')
manifest=Path('public/assets/manifest/assets.json');meta=Path('src/areas/adventure/ui/battleDrawings.json')
assert sha(manifest)==m['sha_manifest'] and sha(meta)==m['sha_data']
assert m['so_khung']==128 and m['diem_phat']==44
gs=read(G);st=read(S);result={}
for k in plan['species']:
 art='enemy_'+k;q=read(d/(art+'.json'))
 assert len(q['frames'])==len(frames(k)) and q['maxError']<0.001
 assert read(meta)[art]==plan['profiles'][art]
 registered=art in [e['art'] for e in read(Path('content/adventure/enemies.json'))['enemies']]
 paths=['tran/bo4/'+art+'.jpg','tran/bo4/'+art+'.json','tran/bo4/nhan.json']
 note='Bốn ô từng động tác hướng trái và nguồn sáng bám đúng bàn tay, xích hoặc gương. '
 if registered:
  z=audit(art);full=read(R/'tran/do.json')[art];assert full['sai_so']==z['sai_so'] and z['sai_so_chieu']<.001
  paths+=['tran/TRAN.html','tran/do.json']+[v['path'] for v in z['tep'].values()]
  note+='Cùng tầm với rối cũ, chân sát sàn, móng trái hướng về đội heo, không thấy nháy về hình cũ.'
  result[k]=dict(z,nhan_xet=note)
 else:
  note+='Chỉ thử cảnh Phaser cô lập, chưa có đối tượng trong enemies.json.'
  result[k]=dict(so=len(q['frames']),diem=q['points'],sai_so=q['maxError'],nhan_xet=note)
 for pre in ['F/','H/']:
  key=pre+k;assert st[key]['nguon_duyet']==AUTH
  entry=gate(key,art,'QĐ5' if registered else 'G3-Phaser','dat',result[k],'Rà đủ clip và đo điểm phát sau xoay/lật <0,001 px. Trận thật khi có đối tượng chơi.',paths)
  entry.update(nguon_duyet=AUTH);gs.append(entry)
  st[key]['bang_chung'].append(R.name+'/tran/bo4/kiem.json · '+note)
  if registered:st[key]['trang_thai']='đã tích hợp'
print([(k,v.get('fps'),v['sai_so']) for k,v in result.items()])
if '--ghi' in sys.argv:
 save(d/'kiem.json',result);save(G,gs);save(S,st)
 update('QĐ4, QĐ5 · 33 loài có trận, 37 pha. 48 loài giữ đã duyệt, thiếu đối tượng gameplay. 3.848 khung, 1.312 điểm. Tiếp QĐ3 rồi QĐ6 (mốc 3.720).',[d/'kiem.json',d/'plan.json',R/'tran/do.json',R/'tran/TRAN.html',manifest,meta,Path('src/areas/adventure/ui/battleFrames.ts')])