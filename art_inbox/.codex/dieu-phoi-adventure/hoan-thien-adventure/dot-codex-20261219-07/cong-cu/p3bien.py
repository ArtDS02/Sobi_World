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
from moc7 import validate,update
from van7 import score
from lot import borders,world,neck
from skimage.measure import label,euler_number
import numpy as np
from itertools import groupby
validate()
M=R/'map'
for k in ['map_coast_beach','map_coast_cove']:
 root=M/k;z=read(root/'b1.json');assert z['ok'] and not z['thieu']
 before=np.asarray(Image.open(root/'truoc.png'));after=np.asarray(Image.open(root/'so-do.png'))
 orig=before[:,:,0]>150;wide=after[:,:,0]>150
 assert not (orig&~wide).any()
 for ab,cd in [(orig,wide),(before[:,:,0]<65,after[:,:,0]<65)]:
  assert np.array_equal(ab[[0,-1]],cd[[0,-1]]) and np.array_equal(ab[:,[0,-1]],cd[:,[0,-1]])
 for u0,u1 in [(orig,wide),(before[:,:,0]<65,after[:,:,0]<65)]:
  lab1=label(u0,connectivity=1);lab2=label(u1,connectivity=1)
  assert lab1.max()==lab2.max() and euler_number(u0,connectivity=1)==euler_number(u1,connectivity=1)
  assert all(len(set(lab2[lab1==n])-{0})==1 for n in range(1,lab1.max()+1))
  assert all(len(set(lab1[lab2==n])-{0})==1 for n in range(1,lab2.max()+1))
 actual=np.isin(np.array([list(row) for row in world[k]['terrain']]),list('^c,s.='))
 assert np.array_equal(orig[16::32,16::32],actual) and (wide[16::32,16::32][actual]).all()
 streaks=[]
 for v in [after,after.transpose(1,0,2)]:
  mask=np.any(v[1:]!=v[:-1],axis=-1)
  streaks.append(max(len(list(group)) for row in mask for value,group in groupby(row) if value))
 assert max(streaks)<=96 and neck.c16_main(world[k],neck.core(world[k]['terrain'],5))[0]
 assert not any(y[-1] for y in borders(k))
 p3=dict(streaks=streaks,atlas=borders(k),tam_cu=int(actual.sum()),nuoc=int(lab2.max()),loi=0)
 save(root/'b1-p3.json',p3);print(k,p3)
 # Review existing turns against both fixed limits before starting U9.
 old=[q for q in read(Q/'map/cham.json') if q.get('id')=='B/'+k]
 assert len(old)==(3 if k.endswith('beach') else 4)
 for q in old:assert sha(Q/q['tep'])==q['sha'] and q['huong']>.538 and q['B3a']=='truot'
 save(root/'cham-lai.json',old)
 Image.open(root/'so-do.png').resize((720,400 if k.endswith('beach') else 405)).save(root/'mau.png')