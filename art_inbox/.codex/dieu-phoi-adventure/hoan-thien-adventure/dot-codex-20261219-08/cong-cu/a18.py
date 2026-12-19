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
V=R;R=H/'dot-codex-20261219-08';G=R/'kiem/cong-kiem.json';sys.path.insert(0,str(R/'cong-cu'))
I=R/'danh-muc.json';P8=d/'PROMPT-CODEX-HOAN-THIEN-TOAN-BO.txt'
from so8 import *
verify()
cat=read(I);g=read(G);st=read(S);log=read(L)
flags={
'mountain_pass':'Khe đỏ nhỏ cạnh dòng xanh, kiểm lại chất liệu dung nham và giao đường.',
'coast_sunken':'Dòng dài giống mẫu Rừng Sâu, kiểm vùng vũng triều.',
'forest_hollow':'Dải đất bắc ngang nước gần (580–678,493–565) trên bản gốc, so cầu rời.',
'darklamp_clock':'Kiểm cầu đã có sẵn trên nền.',
'ruins_sanctum':'Bậc tường vuông và khối tách.',
'storm_landing':'Mép vực trái vuông.',
'storm_isles':'Kiểm các đảo bước đã dính nhau.',
'darklamp_fountain':'Kiểm mái nhà ở mép trước khi đặt vật.',
'turtle_ridge':'Mảng nước nhỏ xanh sáng.',
'turtle_fossil':'Góc phải dưới còn vuông.',
'ruins_workshop':'Bốn hốc vuông, so vật che.',
'turtle_slide':'Khe xanh chữ nhật ở cổ hẹp phía dưới.',
'sleepless_hill':'Rìa bắc thẳng dài, nhánh đá sát lõi vuông.',
'storm_eyrie':'Kiểm mép phải quanh túi đường phía tây.',
'turtle_crown':'Kiểm đường vào nhánh trên bên phải và vùng nông.'}
assert len([k for k in cat if k.startswith('B/')])==41
for k,v in cat.items():
 if not k.startswith('B/'):continue
 f=Path(v['file']);assert sha(f)==v['sha']
 with Image.open(f) as im:im.load();size=im.size
 v['xem']=flags.get(k[6:],'')
 if v['nguon']=='mới':
  p=R/'anh'/k/'so.json';z=read(p)
  assert len(log[k]['toan_bo'])==1
  g.append(gate(k,ref(f),'A1','dat',dict(co=size,lech=z['lech'],xem=v['xem']),'PNG đọc được, đủ khung, 1 lượt. So địa hình ở B.',[ref(p),ref(f)]))
assert len(g)==25
save(G,g);mark('A1 · 41/41 nền có ảnh (17 giữ, 24 mới), 15 ghi chú hình học và chất liệu trong danh-muc.json. Chưa nghiệm thu lưới. Tiếp A2 D → E → G → I.',st,log,cat)
