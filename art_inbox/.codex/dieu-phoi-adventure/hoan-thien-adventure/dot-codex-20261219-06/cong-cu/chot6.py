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
from collections import Counter
validate()
st=read(S);gs=read(G);dep=read(B/'kiem/phu-thuoc.json');mn=read(B/'kiem/mn.json')
assert set(st)==set(l) and len(st)==941
assert not any(z['cong']=='G8-06' for z in gs)
foes={x['art'][6:] for x in read(Path('content/adventure/enemies.json'))['enemies']}
assert len(foes)==33
done=read(R/'tran/do.json')
for z in done.values():
 for e in z['tep'].values():assert sha(R/e['path'])==e['sha']
assert len(done)==37
for k,z in mn.items():
 assert sha(Path(z['tep']))==z['sha']
 if z.get('ket_qua'):assert sha(Path(z['ket_qua']))==z['sha_ket_qua']
 if z.get('ban_sao'):assert Path(z['ban_sao']['file']).stat().st_size==z['ban_sao']['bytes']
meta=read(Path('src/areas/adventure/ui/battleDrawings.json'))
manifest={x['id']:x for x in read(Path('public/assets/manifest/assets.json'))['props'] if x['id'].startswith('adv_enemy_')}
points=sum(len(frame)==3 for v in meta.values() for clip in v['clips'].values() for frame in clip)
cells=[frame[0] for v in meta.values() for clip in v['clips'].values() for frame in clip]
assert points==1312 and len(cells)==3848 and set(cells)==set(manifest)
paths=read(R/'nen/mau.json')+read(R/'nen/khac.json')
expected={v['tep'][:-4]:v['sha'] for v in paths}
expected.update({Path(dest).stem:h for source,dest,h in read(R/'tran/bo4/plan.json')['files']})
for name,row in manifest.items():
 f=Path('public/assets')/row['asset'];assert row['status']=='production' and row['asset'].startswith('props/combat/adventure/') and sha(f)==expected[name]
d={}
for k,v in st.items():
 state=v['trang_thai'];name=k.partition('/')[2];why=v.get('ly_do_dung') or dep.get(k,{}).get('ly_do','')
 if state=='đã tích hợp':
  assert name in foes and 'enemy_'+name in done and v['nguon_duyet']==AUTH
  why='Trận thật, đủ ảnh, đã kiểm QĐ5. Xem tran/TRAN.html#enemy_'+name
 elif state=='khóa theo lệnh chủ':
  why=next((x for x in v['bang_chung'] if 'PROMPT-CODEX' in x),'HOAN-THIEN §1A/B · '+why)
  v['lenh_khoa']=why
 elif k.startswith('F/concept/') or k in ('B/map_forest_deep','C/dinh_giong'):
  why='HOAN-THIEN G2, Bổ sung 1 QĐ1 · khóa nhận diện D02–D09' if k.startswith('F/') else 'Bổ sung 1 QĐ2 và sổ gốc · '+v['ten']+' là mẫu khóa, giữ nguyên'
  v.update(trang_thai='khóa theo lệnh chủ',lenh_khoa=why,truoc_khi_khoa=state)
 else:
  if k in mn:
   why='Đã xác minh hồ sơ gốc. Chưa thể chốt bàn giao toàn gói khi B4 chặn map và G7.' if k.startswith('N/') else ('Đã kiểm kỹ thuật, thiếu trận thật cho 48 loài chưa có gameplay.' if k in ['M/khung','M/nhom'] else 'Đã kiểm hồ sơ gốc. B4 chặn đối chiếu cuối trên cảnh đích.')
  elif k.startswith(('F/','H/')):
   assert name not in foes and v['nguon_duyet']==AUTH
   why='Đạt đủ cổng bộ tranh. Không có đối tượng tương ứng trong enemies.json. Đã thử Phaser cô lập, không tự thêm địch.'
  elif k in ['B/map_mountain_foot','A/map_mountain_foot']:why='B4 · Hết 3 lượt. U9-3 qua B3a, trượt B3b tại mép tây và nam. map/M5.md'
  elif k in ['B/map_coast_beach','B/map_coast_cove']:why='B4 · Tranh cũ trượt QĐ3, Chân Núi chưa qua B3b. U9 còn nguyên 3 lượt.'
  elif 'B4' in why or 'trượt B3a vì vân' in why:why='B4 · Chân Núi trượt B3b, chưa mở lô. '+{'A':'Chưa nhận lưới cuối.','B':'Chưa nhận nền/lưới.','D':'Thiếu cảnh đích kiểm lớp và tông.','G':'Thiếu cảnh đích thử dáng đi.','E':'Thiếu nền đích kiểm vật.'}.get(k[0],'Chờ nền và lưới qua cổng.')
  assert why,k
  if state!='dừng, chờ chủ':v['truoc_khi_dung']=state
  v.update(trang_thai='dừng, chờ chủ',ly_do_dung=why)
 d[k]=dict(truoc=state,sau=v['trang_thai'],ly_do=why)
 v['bang_chung'].append(R.name+'/kiem/phu-thuoc.json#'+k)
print(Counter(z['sau'] for z in d.values()))
gs.append(gate('N/so','kiem/phu-thuoc.json','G8-06','dat',dict(so=len(st),pha=len(done),khung=len(cells),diem=points),'Kiểm đủ ID, so SHA 3848 PNG, xác minh điểm phát, giữ phạm vi phê duyệt',['kiem/phu-thuoc.json','tran/do.json','tran/bo4/kiem.json']))
gs.append(gate('N/bao-cao','nen/QD6.md','QĐ6','dat',read(R/'nen/tong.json'),'Đo 3720 ảnh, thử 168 WebP Electron, giữ nguyên game',['nen/game6/timing.json','nen/game6/ssim.json','nen/QD6.md']))
if '--ghi' in sys.argv:
 save(R/'kiem/phu-thuoc.json',d);save(S,st);save(G,gs)
 update('M5 0/3 · B4 dừng tại U9-3 B3b. 33 bộ đã nối (37 pha), 48 bộ chưa có đối tượng. Chờ chủ chọn QĐ6, quyết định mở lượt Chân Núi nếu làm tiếp. Không push. G8 xem BAO-CAO.md.',[R/'kiem/phu-thuoc.json',R/'kiem/ip.json'],'0 lượt. Từ Bổ sung 1 dùng 4 lượt (Chân Núi 3, Kỵ Sĩ 1).')