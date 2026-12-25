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
from moc7 import validate
from PIL import Image
import numpy as np
validate()
d=R/'map/map_coast_cove'
p=d/'so-do.png';z=read(d/'b1.json');old=sha(p)
assert not (d/'so-do-b1.png').exists() and old==z['guide']
a=np.array(Image.open(p));y,x=np.indices(a.shape[:2]);mask=(((x-415)/29)**2+((y-1007)/13)**2<1)
assert (a[mask]==[211,151,113]).all()
p.rename(d/'so-do-b1.png');a[mask]=[191,132,96];Image.fromarray(a).save(p)
after=np.array(Image.open(p));after[(after==[191,132,96]).all(2)]=[211,151,113]
assert (after==np.array(Image.open(d/'so-do-b1.png'))).all()
z.update(guide=sha(p),A1=dict(goc=old,px=int(mask.sum()),lech=0,vi_tri='x12–13 y31 theo A1, vị trí lối hầm. Cát ẩm, không đổi lưới.'))
save(d/'b1.json',z)
b=d/'B2.txt';write(b,b.read_text('utf-8-sig').replace('quanh x12 y31','quanh x12–13 y31, vệt nâu nhạt ở đây là cát ẩm phẳng dành cho lối hầm đặt sau, không vẽ hầm'))
Image.open(p).resize((768,432)).save(d/'hom.png')