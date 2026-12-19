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
import numpy as np
verify()
st=read(S);cat=read(I);logs=read(L);gates=read(G);ok=[]
for k,v in cat.items():
 if not k.startswith('I/') or v['nguon']!='mới' or v.get('xuat'):continue
 src=Path(v['file']);assert sha(src)==v['sha']
 im=Image.open(src)
 if im.width<1600 or im.height<900 or (im.mode=='RGBA' and im.getchannel('A').getextrema()!=(255,255)):
  print('Lỗi cứng',k,im.size);continue
 out=ImageOps.fit(im.convert('RGB'),(1600,900),Image.Resampling.LANCZOS)
 p=R/'xuat'/f'{k}.png';p.parent.mkdir(exist_ok=True,parents=True)
 if not p.exists():out.save(p)
 assert Image.open(p).tobytes()==out.tobytes()
 parts={'tron':(0,0,1600,900),'san_heo':(250,420,750,680),'san_quai':(780,420,1380,680),'sau_trum':(780,180,1350,560),'tien_canh':(0,700,1600,900)}
 vals={}
 for name,rect in parts.items():
  a=out.crop(rect);y=np.asarray(a.convert('L'))
  vals[name]=[round(float(z),1) for z in (y.mean(),y.std(),np.asarray(a.convert('HSV'))[:,:,1].mean())]
 check=R/'kiem'/(k[2:]+'.jpg');out.resize((800,450),Image.Resampling.LANCZOS).save(check,quality=95)
 print(k,vals)
 v.update(xuat=ref(p),sha_xuat=sha(p));st[k].update(toan_bo='đã xuất nền trận 1600 × 900')
 gates.append(gate(k,ref(p),'A2','dat',dict(goc=im.size,khung=out.size,do_sang_do_lech_bao_hoa=vals),'1600 × 900 RGB, không phóng, không kéo méo',[ref(check)]));ok.append(k)
if ok:save(G,gates);mark('A2 · Nền trận 1600 × 900 '+', '.join(ok),st,logs,cat)