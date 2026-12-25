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
p=R/'kiem/cat-D-bien.json'
data=read(p)
g0=Image.open(read(I)['B/map_coast_beach']['file']).convert('RGBA')
ground=ImageOps.fit(g0,(1500,960),Image.Resampling.LANCZOS).crop((160,135,1360,805))
for i,name in enumerate('ab'):
 k='D/bien/bark__co_than_'+name;top='D/bien/foliage__co_tan_'+name
 base=Image.open(data[k]['file']);leaf=Image.open(data[top]['file'])
 cap=np.asarray(base.getchannel('A'))[:60,:]>100
 tx=int(np.median(np.where(cap)[1]))
 x0=388+i*360;y0=599
 def put(key,im,x,y):
  a,b=data[key]['chan'];ground.alpha_composite(im,(x-a,y-b))
 put(k,base,x0,y0)
 ox=tx-data[k]['chan'][0]+(-48 if i==0 else 62)
 oy=-18-data[k]['chan'][1]
 put(top,leaf,x0+ox,y0+oy)
 data[top].update(lech_ghep=[ox,oy],ghep_voi=k)
 data[k].update(lech_ghep=[0,0],ghep_voi=top)
 print(ox,oy)
save(p,data);ground.thumbnail((780,500));ground.convert('RGB').save(R/'kiem/co.jpg',quality=95)
