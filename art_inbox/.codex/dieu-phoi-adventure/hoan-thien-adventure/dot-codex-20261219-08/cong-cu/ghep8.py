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
from cat8 import *
def fit(data):
 for key,v in data.items():
  if 'cay_mong_' in key and key.endswith('_than'):
   top=data[v['ghep_voi']]
   a=np.asarray(Image.open(v['file']).getchannel('A'))
   tx=int(np.median(np.where(a[:80]>100)[1]))
   top['lech_ghep']=[tx-v['chan'][0],-v['chan'][1]+8]
  if any(token in key for token in ('cau_da_lan_can','cau_mong_a_lan_can','cau_mong_b_lan_can')):
   mat=key.split('_lan_can')[0]+'_mat';v.update(ghep_voi=mat,lech_ghep=[0,round(.40*data[mat]['noi_dung'][1])*(1 if key.endswith('truoc') else -1)],o_chiem=[0,0],bong='khong')
def overview(group):
 p=R/'kiem'/('cat-'+group.replace('/','-')+'.json')
 obj=read(p);fit(obj);save(p,obj);cat=read(I)
 out=R/'xuat'/group
 ks='file lop co_o chan o_chiem nhom_cao bong lay ghep_voi lech_ghep trang_thai'.split()
 def nm(k):return Path(obj[k]['file']).name if k in obj else k.split('/')[-1]+'.png' if k else None
 rows=[dict({name:v[name] for name in ks},file=nm(k),ghep_voi=nm(v['ghep_voi'])) for k,v in obj.items()]
 save(out/'ho-so.json',rows)
 names=[k for k in obj if not (obj[k]['ghep_voi'] and (obj[k]['lop']==3 or 'lan_can' in k or '_khoa_' in k or k.endswith(('_bat','_sang','_chay'))))]
 from PIL import ImageDraw
 def composite(i,ids):
  can=l.get(ids[0],cat[ids[0]])['can'];refkey=can if can.startswith('C/') else 'B/'+can
  bg=ImageOps.fit(Image.open(cat[refkey]['file']).convert('RGBA'),(3200,1800),Image.Resampling.LANCZOS)
  for side in range(2):
   view=bg.copy()
   for j,main in enumerate(ids):
    key=main
    v=obj[key]
    if v['ghep_voi'] in obj and v['trang_thai'] and side:key=v['ghep_voi'];v=obj[key]
    x=j%5*630+336;y=j//5*590+490
    if v['lop'] in [1,3,4]:y-=180
    if v['lop']==4 and side:continue
    def put(k):
     data=obj[k];px,py=data['chan'];dx,dy=data['lech_ghep']
     view.alpha_composite(Image.open(data['file']),(x+dx-px,y+dy-py))
    def hero():
     im=Image.open('public/assets/props/adv_npc_traveler.png').convert('RGBA')
     im=im.crop(im.getchannel('A').getbbox());im.thumbnail((145,186))
     view.alpha_composite(im,(x-im.width//2,y-im.height+(-35 if side==0 else 49)))
    if not side:hero()
    if 'cau_' in key and key.endswith('_mat'):
     root=key[:-4]
     if root+'_lan_can_sau' in obj:put(root+'_lan_can_sau')
     put(key);hero()
     if root+'_lan_can_truoc' in obj:put(root+'_lan_can_truoc')
    else:
     put(key)
     if side:hero()
     if v['ghep_voi'] in obj and obj[v['ghep_voi']]['lop']==3:put(v['ghep_voi'])
   view.resize((1920,1080),Image.Resampling.LANCZOS).convert('RGB').save(out/('tong-ket-%d-%d.jpg'%(i,side)),quality=95)
 for z in range(0,len(names),15):composite(z//15,names[z:z+15])
 print(group,len(rows))
if __name__=='__main__':
 for group in sys.argv[1:]:overview(group)