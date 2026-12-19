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
import numpy as np
def verify(keys,suffix):
 profiles=read(Path('src/areas/adventure/ui/battleDrawings.json'));plan=read(R/'tran/thu-nhan.json');allrows=read(R/'tran/duyet.json')
 results={};cards=[]
 for k in keys:
  ref=l['H/'+k];path=Path(ref['ket_qua'])
  assert path.is_file() and sha(path)==ref['sha256']
  im=Image.open(path);assert im.mode=='RGBA'
  ax=np.asarray(im)[:,:,3]
  y,x=np.where(ax>128);bb=im.getbbox()
  assert tuple(im.getchannel('A').point([0]*129+[255]*127).getbbox())==(x.min(),y.min(),x.max()+1,y.max()+1)
  cards.append((k,im.crop(bb)))
  pts={}
  for row in frames(k):
   if 'diem_phat' not in row:continue
   px,py=row['diem_phat']
   src=pic(k,row['file']);w,h=src.size;al=src.getchannel('A')
   y,x=np.nonzero(np.asarray(al)>128)
   d2=int(((x-px)**2+(y-py)**2).min())
   assert 0<=px<w and 0<=py<h and d2*10000<=36*w*w
   phase,_,act=row['hanh_dong'].rpartition('_')
   art='enemy_'+k+('_'+phase if phase and phase!='p1' else '')
   if art in profiles:assert profiles[art]['clips'][act][row['o']-1][1:]==[px,py]
   pts[row['file']]=[px,py,d2]
  results[k]=dict(master=str(path),sha=sha(path),bbox=bb,co=im.size,diem=pts,du_cong=k in plan['du_cong'],san='enemy_'+k in profiles)
  if len(cards)==27 or k==keys[-1]:
   panel(cards,9,R/'tran'/('master-'+suffix+'-'+str(len(results))+'.jpg'),149,('#492337','#fff2db'))
   cards=[]
 save(R/'tran'/('master-'+suffix+'.json'),results)
 print(len(keys),sum(len(v['diem']) for v in results.values()))
if __name__=='__main__':verify(list(db) if '--du' in sys.argv else ['mossling'],'du' if '--du' in sys.argv else 'mau')