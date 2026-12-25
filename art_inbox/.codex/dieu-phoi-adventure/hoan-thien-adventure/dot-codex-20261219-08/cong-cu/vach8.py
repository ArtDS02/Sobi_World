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
p=R/'kiem/cat-D-nui.json';data=read(p)
g0=Image.open(read(I)['B/map_mountain_foot']['file']).convert('RGBA')
screen=ImageOps.fit(g0,(1400,800),Image.Resampling.LANCZOS).crop((130,170,1210,610))
for j,labels in enumerate([['dau_trai','doan_c','dau_phai'],['doan_a','doan_c','doan_b']]):
 mask=Image.new('RGBA',screen.size)
 for i,n in enumerate(labels):
  k='D/nui/stone__vach_'+n
  im=Image.open(data[k]['file'])
  mask.alpha_composite(im,(50+i*309,205*j))
 base=np.asarray(mask.getchannel('A'))>127
 print(labels, int((~base[205*j+120:205*j+198,180:900]).sum()))
 screen.alpha_composite(mask)
screen.convert('RGB').save(R/'kiem/vach.jpg',quality=94)